import { useState } from 'react'
import WindowPanel from '../components/WindowPanel.jsx'
import TabSwitch from '../components/TabSwitch.jsx'
import Button from '../components/Button.jsx'

const TABS = [
  { id: 'photo', label: '사진공유' },
  { id: 'frame', label: '프레임공유' },
]

export default function Explore({ entries, frames }) {
  const [activeTab, setActiveTab] = useState('photo')
  // Explore is a public gallery — an entry with no previewUrl (old data from
  // before real images existed, or a still-in-progress save) would only
  // render as a blank color block, so it's filtered out here rather than
  // shown broken.
  const photoShares = entries.filter((entry) => entry.visibility === 'class' && entry.previewUrl)
  const frameShares = frames.filter((frame) => frame.visibility === 'class' && frame.previewUrl)

  return (
    <div className="page-placeholder">
      <TabSwitch tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'photo' ? (
        photoShares.length === 0 ? (
          <WindowPanel title="EMPTY_RESULT.LOG" variant="tertiary">
            <p className="page-placeholder__desc">아직 공개된 사진이 없어요.</p>
          </WindowPanel>
        ) : (
          photoShares.map((entry) => (
            <WindowPanel key={entry.id} title={`PHOTO_${entry.id}`.toUpperCase()} variant="primary">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                <div
                  style={{
                    aspectRatio: '3 / 4',
                    backgroundColor: 'var(--color-surface-lowest)',
                    backgroundImage: entry.previewUrl ? `url(${entry.previewUrl})` : 'none',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    border: '2px solid var(--color-black)',
                  }}
                />
                <span className="font-pixel" style={{ color: 'var(--color-primary)', fontSize: 12 }}>
                  {entry.date} {entry.time ?? ''}
                </span>
                <div
                  style={{
                    background: 'var(--color-white)',
                    color: 'var(--input-text)',
                    padding: 'var(--space-sm)',
                    border: '2px solid var(--color-black)',
                  }}
                >
                  <p style={{ margin: 0, fontStyle: 'italic', fontSize: 13 }}>"{entry.memo}"</p>
                  <div style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: 4, flexWrap: 'wrap' }}>
                    {entry.tags?.map((tag) => (
                      <span key={tag} className="font-pixel" style={{ fontSize: 10, color: 'var(--color-primary)' }}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </WindowPanel>
          ))
        )
      ) : frameShares.length === 0 ? (
        <WindowPanel title="EMPTY_RESULT.LOG" variant="tertiary">
          <p className="page-placeholder__desc">아직 공개된 프레임이 없어요.</p>
        </WindowPanel>
      ) : (
        frameShares.map((frame) => (
          <WindowPanel key={frame.id} title={`${frame.title}.PNG`.toUpperCase()} variant="secondary">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
              <div
                style={{
                  aspectRatio: '1181 / 1748',
                  backgroundColor: 'var(--color-primary-container)',
                  backgroundImage: frame.previewUrl ? `url(${frame.previewUrl})` : 'none',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  border: '2px solid var(--color-black)',
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button size="sm" variant="secondary">
                  저장
                </Button>
              </div>
              <div
                style={{
                  background: 'var(--color-white)',
                  color: 'var(--input-text)',
                  padding: 'var(--space-sm)',
                  border: '2px solid var(--color-black)',
                }}
              >
                <p className="font-pixel" style={{ margin: 0, fontSize: 13, textTransform: 'uppercase' }}>
                  {frame.title}
                </p>
                <p style={{ margin: '4px 0 0', fontSize: 11, opacity: 0.7 }}>
                  Layout: {frame.layout} · Style: {frame.style}
                </p>
              </div>
            </div>
          </WindowPanel>
        ))
      )}
    </div>
  )
}
