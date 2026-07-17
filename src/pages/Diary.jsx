import { Component, useEffect, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import WindowPanel from '../components/WindowPanel.jsx'
import TabSwitch from '../components/TabSwitch.jsx'
import Button from '../components/Button.jsx'
import ConfirmModal from '../components/ConfirmModal.jsx'
import { mockLocations } from '../data/mockLocations.js'

// Leaflet's default marker icon URLs are relative paths that break once
// bundled (Vite rewrites/hashes the actual image files) — repoint them at
// the bundler-resolved URLs instead. Runs once at module load.
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

const TABS = [
  { id: 'calendar', label: '달력보기' },
  { id: 'map', label: '지도보기' },
]

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
const HEART_DAYS = new Set([2, 6, 12, 18, 25])
const SELECTED_DAY = 12

// Roughly between Jeju and Da Nang so the initial view (before fitBounds
// kicks in) isn't a jarring jump cut.
const DEFAULT_MAP_CENTER = [24.7, 117.4]
const DEFAULT_MAP_ZOOM = 4

const MY_LOCATION_ICON = L.divIcon({
  className: 'kovicut-my-location-marker',
  html: '<div class="kovicut-my-location-dot"></div>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
})

function FitMapBounds({ points }) {
  const map = useMap()
  useEffect(() => {
    if (points.length === 0) return
    if (points.length === 1) {
      map.setView([points[0].lat, points[0].lng], 10)
      return
    }
    map.fitBounds(
      L.latLngBounds(points.map((p) => [p.lat, p.lng])),
      { padding: [40, 40] }
    )
  }, [map, points])
  return null
}

// The map tab can be hidden (display:none) while calendar is active — a
// Leaflet map that was sized while hidden reports a broken layout once
// shown again unless told to re-measure.
function InvalidateSizeOnShow({ active }) {
  const map = useMap()
  useEffect(() => {
    if (!active) return
    const timer = setTimeout(() => map.invalidateSize(), 100)
    return () => clearTimeout(timer)
  }, [active, map])
  return null
}

// Small icon-only Leaflet control (not a full-width app Button) — added at
// 'topleft' so it stacks directly under the default zoom +/- control, the
// same corner Leaflet already uses for map chrome.
function MyLocationControl({ onClick, loading }) {
  const map = useMap()
  const onClickRef = useRef(onClick)
  const iconRef = useRef(null)
  onClickRef.current = onClick

  useEffect(() => {
    const MyLocationButton = L.Control.extend({
      onAdd() {
        const container = L.DomUtil.create('div', 'leaflet-bar kovicut-my-location-control')
        const button = L.DomUtil.create('a', '', container)
        button.href = '#'
        button.title = '내 위치로 이동'
        const icon = L.DomUtil.create('span', 'material-symbols-outlined', button)
        icon.textContent = 'my_location'
        iconRef.current = icon
        L.DomEvent.disableClickPropagation(container)
        L.DomEvent.on(button, 'click', (e) => {
          L.DomEvent.preventDefault(e)
          onClickRef.current()
        })
        return container
      },
    })
    const control = new MyLocationButton({ position: 'topleft' })
    control.addTo(map)
    return () => control.remove()
  }, [map])

  useEffect(() => {
    if (!iconRef.current) return
    iconRef.current.textContent = loading ? 'progress_activity' : 'my_location'
    iconRef.current.classList.toggle('spin', loading)
  }, [loading])

  return null
}

function MapFallback() {
  return (
    <div
      style={{
        width: '100%',
        height: 360,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--color-surface-low)',
        border: '2px dashed var(--color-outline-variant)',
        padding: 'var(--space-md)',
        textAlign: 'center',
      }}
    >
      <span className="font-pixel" style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
        지도를 불러올 수 없어요. 잠시 후 다시 시도해주세요.
      </span>
    </div>
  )
}

class MapErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    console.error('[Diary] map failed to render:', error)
  }

  render() {
    if (this.state.hasError) return <MapFallback />
    return this.props.children
  }
}

export default function Diary({ entries, onDeleteEntry, onUpdateEntryVisibility }) {
  const [activeTab, setActiveTab] = useState('calendar')
  const [pendingDelete, setPendingDelete] = useState(null)
  const [detailEntryId, setDetailEntryId] = useState(null)
  const [myLocation, setMyLocation] = useState(null)
  const [locationStatus, setLocationStatus] = useState('idle') // 'idle' | 'loading' | 'permission-denied' | 'unsupported'
  const mapRef = useRef(null)

  // Same resolved location used for both the map markers and the detail
  // modal's "위치" row, so they never disagree with each other.
  const entriesWithLocation = entries.map((entry, i) => ({
    entry,
    location: entry.location ?? mockLocations[i % mockLocations.length],
  }))
  const detailEntry = entries.find((e) => e.id === detailEntryId) ?? null
  const detailLocation = entriesWithLocation.find((e) => e.entry.id === detailEntryId)?.location ?? null

  // Only ever called from the "내 위치로 이동" button's onClick — never
  // automatically on tab open, per the requirement.
  function handleUseMyLocation() {
    if (!navigator.geolocation) {
      setLocationStatus('unsupported')
      return
    }
    setLocationStatus('loading')
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords
        setMyLocation({ lat: latitude, lng: longitude })
        setLocationStatus('idle')
        mapRef.current?.setView([latitude, longitude], 15)
      },
      () => {
        setLocationStatus('permission-denied')
      }
    )
  }

  return (
    <div className="page-placeholder">
      <TabSwitch tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'calendar' && (
        <WindowPanel title="AUGUST_2026.LOG" variant="secondary" dots={2}>
          <div
            style={{
              background: 'var(--color-white)',
              color: 'var(--input-text)',
              padding: 'var(--space-md)',
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              gap: 2,
              textAlign: 'center',
            }}
          >
            {WEEKDAYS.map((d) => (
              <span key={d} className="font-pixel" style={{ fontSize: 10, opacity: 0.4, paddingBottom: 6 }}>
                {d}
              </span>
            ))}
            {Array.from({ length: 31 }).map((_, i) => {
              const day = i + 1
              const isSelected = day === SELECTED_DAY
              return (
                <div
                  key={day}
                  className="font-pixel"
                  style={{
                    height: 40,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                    borderRadius: isSelected ? 'var(--radius-md)' : 0,
                    background: isSelected ? 'var(--color-primary-container)' : 'transparent',
                    color: isSelected ? 'var(--color-on-primary-container)' : 'inherit',
                  }}
                >
                  <span>{day}</span>
                  {HEART_DAYS.has(day) && (
                    <span className="material-symbols-outlined" style={{ fontSize: 10, color: 'var(--color-primary-container)' }}>
                      favorite
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        </WindowPanel>
      )}

      {/*
        Always mounted (not conditionally rendered per tab) so the Leaflet
        instance persists across tab switches — only visibility toggles via
        display. That's exactly the situation invalidateSize() exists for:
        a map sized while display:none needs to re-measure once shown again.
      */}
      <div style={{ display: activeTab === 'map' ? 'block' : 'none' }}>
        <WindowPanel title="MAP_VIEWER.EXE" variant="secondary" dots={3}>
          <MapErrorBoundary>
            <MapContainer
              ref={mapRef}
              center={DEFAULT_MAP_CENTER}
              zoom={DEFAULT_MAP_ZOOM}
              style={{ width: '100%', height: 360 }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <FitMapBounds points={entriesWithLocation.map((m) => m.location)} />
              <InvalidateSizeOnShow active={activeTab === 'map'} />
              {entriesWithLocation.map(({ entry, location }) => (
                <Marker key={entry.id} position={[location.lat, location.lng]}>
                  <Popup className="kovicut-leaflet-popup" minWidth={200}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {entry.previewUrl && (
                        <img
                          src={entry.previewUrl}
                          alt={entry.memo}
                          style={{ width: '100%', height: 100, objectFit: 'cover', border: '2px solid #000' }}
                        />
                      )}
                      <p style={{ margin: 0, fontWeight: 700, fontSize: 13 }}>{entry.memo}</p>
                      {entry.tags?.length > 0 && (
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {entry.tags.map((tag) => (
                            <span key={tag} className="font-pixel" style={{ fontSize: 10, color: 'var(--color-primary)' }}>
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="font-pixel" style={{ fontSize: 9, color: 'var(--color-text-muted)' }}>
                          {entry.date}
                        </span>
                        <span
                          className="font-pixel"
                          style={{
                            fontSize: 9,
                            padding: '1px 6px',
                            border: '1px solid #000',
                            color: entry.visibility === 'private' ? 'var(--color-primary)' : 'var(--color-on-primary-container)',
                            background:
                              entry.visibility === 'private' ? 'var(--color-surface-lowest)' : 'var(--color-primary-container)',
                          }}
                        >
                          {entry.visibility === 'private' ? 'PRIVATE' : 'CLASS'}
                        </span>
                      </div>
                      <Button size="sm" variant="primary" fullWidth onClick={() => setDetailEntryId(entry.id)}>
                        상세보기
                      </Button>
                    </div>
                  </Popup>
                </Marker>
              ))}
              {myLocation && (
                <Marker position={[myLocation.lat, myLocation.lng]} icon={MY_LOCATION_ICON}>
                  <Popup className="kovicut-leaflet-popup">현재 위치</Popup>
                </Marker>
              )}
              <MyLocationControl onClick={handleUseMyLocation} loading={locationStatus === 'loading'} />
            </MapContainer>
          </MapErrorBoundary>

          {(locationStatus === 'permission-denied' || locationStatus === 'unsupported') && (
            <p
              className="font-pixel"
              style={{ fontSize: 10, color: 'var(--color-error)', textAlign: 'center', margin: 'var(--space-sm) 0 0' }}
            >
              &gt;&gt;{' '}
              {locationStatus === 'permission-denied'
                ? '위치 권한이 필요해요. 브라우저 설정에서 위치 접근을 허용해주세요.'
                : '이 브라우저에서는 위치 기능을 지원하지 않아요.'}
            </p>
          )}
        </WindowPanel>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
        <span className="material-symbols-outlined" style={{ color: 'var(--color-secondary)' }}>
          list_alt
        </span>
        <h3 className="page-placeholder__title" style={{ fontSize: 16 }}>
          Daily Entries
        </h3>
      </div>

      {entries.length === 0 && (
        <WindowPanel title="EMPTY_LOG.SYS" variant="tertiary">
          <p className="page-placeholder__desc">아직 기록된 항목이 없어요. Camera에서 사진을 저장해보세요.</p>
        </WindowPanel>
      )}

      {entries.map((photo) => (
        <article
          key={photo.id}
          onClick={() => setDetailEntryId(photo.id)}
          style={{
            display: 'flex',
            gap: 'var(--space-md)',
            padding: 'var(--space-sm)',
            background: 'var(--color-surface-high)',
            border: '2px solid var(--color-black)',
            boxShadow: 'var(--shadow-hard-sm)',
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
          }}
        >
          <div
            style={{
              width: 72,
              height: 96,
              flexShrink: 0,
              backgroundColor: 'var(--color-black)',
              backgroundImage: photo.previewUrl ? `url(${photo.previewUrl})` : 'none',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              border: '2px solid var(--color-black)',
            }}
          />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span className="font-pixel" style={{ fontSize: 9, color: 'var(--color-text-muted)' }}>
                  {photo.date}
                </span>
                <span
                  className="font-pixel"
                  style={{
                    fontSize: 9,
                    padding: '1px 6px',
                    border: '1px solid var(--color-black)',
                    color: photo.visibility === 'private' ? 'var(--color-primary)' : 'var(--color-on-primary-container)',
                    background: photo.visibility === 'private' ? 'var(--color-surface-lowest)' : 'var(--color-primary-container)',
                  }}
                >
                  {photo.visibility.toUpperCase()}
                </span>
              </div>
              <p style={{ margin: '0 0 6px', fontWeight: 700, fontSize: 14 }}>{photo.memo}</p>
              <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
                {photo.tags.map((tag) => (
                  <span key={tag} className="font-pixel" style={{ fontSize: 10, color: 'var(--color-primary)' }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-sm)', marginTop: 'var(--space-sm)' }}>
              <Button
                size="sm"
                variant="secondary"
                title="상세보기"
                onClick={(e) => {
                  e.stopPropagation()
                  setDetailEntryId(photo.id)
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                  open_in_full
                </span>
              </Button>
              <Button
                size="sm"
                variant="secondary"
                title={photo.visibility === 'private' ? 'Share with class' : 'Private으로 전환하기'}
                onClick={(e) => {
                  e.stopPropagation()
                  onUpdateEntryVisibility(photo.id, photo.visibility === 'private' ? 'class' : 'private')
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                  {photo.visibility === 'private' ? 'public' : 'lock'}
                </span>
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={(e) => {
                  e.stopPropagation()
                  setPendingDelete(photo.id)
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                  delete
                </span>
              </Button>
            </div>
          </div>
        </article>
      ))}

      {/*
        Detail view — implemented entirely here in Diary.jsx, no AppShell/
        Header/BottomNav involved. Reads live from `entries` by id (not a
        snapshot), so a visibility change made elsewhere while this is open
        (e.g. from the list card) is reflected immediately.
      */}
      {detailEntry && (
        <div className="confirm-modal__overlay" onClick={() => setDetailEntryId(null)}>
          <div
            style={{ width: '100%', maxWidth: 360, maxHeight: '85vh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <WindowPanel title="RECORD_DETAIL.SYS" variant="primary" dots={2}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                <div
                  style={{
                    width: '100%',
                    aspectRatio: '1181 / 1748',
                    backgroundColor: 'var(--color-black)',
                    backgroundImage: detailEntry.previewUrl ? `url(${detailEntry.previewUrl})` : 'none',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    border: '2px solid var(--color-black)',
                  }}
                />

                <p style={{ margin: 0, fontWeight: 700, fontSize: 15 }}>{detailEntry.memo}</p>

                {detailEntry.tags?.length > 0 && (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {detailEntry.tags.map((tag) => (
                      <span key={tag} className="font-pixel" style={{ fontSize: 10, color: 'var(--color-primary)' }}>
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span className="font-pixel" style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>
                      날짜
                    </span>
                    <span className="font-pixel" style={{ fontSize: 10 }}>
                      {detailEntry.date} {detailEntry.time ?? ''}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span className="font-pixel" style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>
                      위치
                    </span>
                    <span className="font-pixel" style={{ fontSize: 10 }}>
                      {detailLocation?.name ?? '-'}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span
                    className="font-pixel"
                    style={{
                      fontSize: 10,
                      padding: '2px 8px',
                      border: '1px solid var(--color-black)',
                      color: detailEntry.visibility === 'private' ? 'var(--color-primary)' : 'var(--color-on-primary-container)',
                      background:
                        detailEntry.visibility === 'private' ? 'var(--color-surface-lowest)' : 'var(--color-primary-container)',
                    }}
                  >
                    {detailEntry.visibility === 'private' ? 'PRIVATE' : 'CLASS'}
                  </span>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      onUpdateEntryVisibility(detailEntry.id, detailEntry.visibility === 'private' ? 'class' : 'private')
                    }
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                      {detailEntry.visibility === 'private' ? 'public' : 'lock'}
                    </span>
                    {detailEntry.visibility === 'private' ? 'Share with class' : 'Private으로 전환'}
                  </Button>
                </div>

                <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                  <Button variant="danger" fullWidth onClick={() => setPendingDelete(detailEntry.id)}>
                    삭제
                  </Button>
                  <Button variant="ghost" fullWidth onClick={() => setDetailEntryId(null)}>
                    닫기
                  </Button>
                </div>
              </div>
            </WindowPanel>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={pendingDelete !== null}
        variant="danger"
        title="이 사진 기록을 삭제하시겠습니까?"
        message="삭제하면 복구할 수 없습니다."
        confirmLabel="삭제"
        cancelLabel="취소"
        onConfirm={() => {
          onDeleteEntry(pendingDelete)
          if (detailEntryId === pendingDelete) setDetailEntryId(null)
          setPendingDelete(null)
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  )
}
