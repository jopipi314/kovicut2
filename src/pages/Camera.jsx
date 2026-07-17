import { useEffect, useRef, useState } from 'react'
import WindowPanel from '../components/WindowPanel.jsx'
import Button from '../components/Button.jsx'
import VisibilityToggle from '../components/VisibilityToggle.jsx'
import ConfirmModal from '../components/ConfirmModal.jsx'
import { frameLayouts } from '../data/mockFrames.js'
import {
  FRAME_WIDTH,
  FRAME_HEIGHT,
  FRAME_SAFE_AREA_PADDING_CSS,
  loadImage,
  drawImageCover,
  drawFrameLabels,
  getSafeArea,
} from '../utils/frameCanvas.js'

function getSlotCount(frame) {
  return frameLayouts.find((l) => l.id === frame?.layout)?.slots ?? 4
}

// Final export is always exactly FRAME_WIDTH x FRAME_HEIGHT (1181x1748) —
// the same canvas size and cover-fit math the Maker preview already
// normalized the AI image onto, so what you see there matches this 1:1.
async function composeResultImage(frame, photos) {
  const width = FRAME_WIDTH
  const height = FRAME_HEIGHT
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  if (frame?.previewUrl) {
    const bg = await loadImage(frame.previewUrl)
    drawImageCover(ctx, bg, 0, 0, width, height)
  } else {
    ctx.fillStyle = '#2f015d'
    ctx.fillRect(0, 0, width, height)
  }

  // Slots are laid out inside the safe area, never the full canvas — the
  // decorative border/corners/bottom label live outside it, so a photo
  // rect (drawImageCover always fills exactly x,y,w,h, nothing more) can
  // never render over them.
  const safeArea = getSafeArea(width, height)
  const cols = ['4-cut-g', '8-cut'].includes(frame?.layout) ? 2 : 1
  const rows = Math.ceil(photos.length / cols)
  const gap = width * 0.016
  const cellW = (safeArea.width - gap * (cols - 1)) / cols
  const cellH = (safeArea.height - gap * (rows - 1)) / rows

  for (let i = 0; i < photos.length; i++) {
    const col = i % cols
    const row = Math.floor(i / cols)
    const x = safeArea.x + col * (cellW + gap)
    const y = safeArea.y + row * (cellH + gap)

    if (photos[i]) {
      const img = await loadImage(photos[i])
      drawImageCover(ctx, img, x, y, cellW, cellH)
    } else {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)'
      ctx.fillRect(x, y, cellW, cellH)
    }
    ctx.strokeStyle = '#000000'
    ctx.lineWidth = 3
    ctx.strokeRect(x, y, cellW, cellH)
  }

  // KOVICUT wordmark + frame title — the AI never draws this (see
  // framePrompt.js's "Text rules"), the app always owns it.
  await drawFrameLabels(ctx, { title: frame?.title })

  return canvas.toDataURL('image/png')
}

function formatNow() {
  const now = new Date()
  const date = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`
  const time = now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
  return { date, time }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function captureVideoFrame(video) {
  const canvas = document.createElement('canvas')
  canvas.width = video.videoWidth
  canvas.height = video.videoHeight
  const ctx = canvas.getContext('2d')
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.92)
}

export default function Camera({ frames, onSaveEntry, onNavigate }) {
  const [selectedFrameId, setSelectedFrameId] = useState(frames[0]?.id)
  const selectedFrame = frames.find((f) => f.id === selectedFrameId) ?? frames[0]
  const slotCount = getSlotCount(selectedFrame)

  const [photos, setPhotos] = useState(() => Array.from({ length: slotCount }, () => null))
  const [message, setMessage] = useState('')
  const [tags, setTags] = useState('')
  const [visibility, setVisibility] = useState('private')
  const [isProcessing, setIsProcessing] = useState(false)
  const [showSaved, setShowSaved] = useState(false)
  const albumInputRef = useRef(null)

  // Webcam timer-capture flow. capturePhase: 'live' (stream on, waiting for
  // the user to start) | 'shooting' (countdown+capture loop running) | 'done'.
  const [isCaptureOpen, setIsCaptureOpen] = useState(false)
  const [captureError, setCaptureError] = useState(null) // 'unsupported' | 'permission' | null
  const [capturePhase, setCapturePhase] = useState('live')
  const [captureCountdown, setCaptureCountdown] = useState(null)
  const [captureShotIndex, setCaptureShotIndex] = useState(0)
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const cancelCaptureRef = useRef(false)

  // Stopping the track is the only way to actually turn the webcam light
  // off — if the user navigates to another page mid-capture, Camera
  // unmounts and this is the only chance to release it.
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  async function openCapture() {
    setIsCaptureOpen(true)
    setCaptureError(null)
    setCapturePhase('live')
    setCaptureCountdown(null)
    setCaptureShotIndex(0)
    cancelCaptureRef.current = false

    if (!navigator.mediaDevices?.getUserMedia) {
      setCaptureError('unsupported')
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
    } catch {
      setCaptureError('permission')
    }
  }

  function closeCapture() {
    cancelCaptureRef.current = true
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    setIsCaptureOpen(false)
    setCaptureError(null)
    setCapturePhase('live')
    setCaptureCountdown(null)
    setCaptureShotIndex(0)
  }

  async function startShootingSequence() {
    cancelCaptureRef.current = false
    setCapturePhase('shooting')

    for (let i = 0; i < slotCount; i++) {
      for (let count = 3; count >= 1; count--) {
        if (cancelCaptureRef.current) return
        setCaptureCountdown(count)
        await sleep(1000)
      }
      if (cancelCaptureRef.current) return

      setCaptureCountdown(null)
      const dataUrl = captureVideoFrame(videoRef.current)
      setPhotos((prev) => {
        const next = [...prev]
        next[i] = dataUrl
        return next
      })
      setCaptureShotIndex(i + 1)
    }

    if (cancelCaptureRef.current) return
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    setCapturePhase('done')
  }

  async function handleRetakeAll() {
    setPhotos(Array.from({ length: slotCount }, () => null))
    await openCapture()
  }

  function selectFrame(frame) {
    setSelectedFrameId(frame.id)
    setPhotos(Array.from({ length: getSlotCount(frame) }, () => null))
  }

  function readFileToDataUrl(file) {
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.readAsDataURL(file)
    })
  }

  async function handleSlotChange(index, file) {
    if (!file) return
    const dataUrl = await readFileToDataUrl(file)
    setPhotos((prev) => {
      const next = [...prev]
      next[index] = dataUrl
      return next
    })
  }

  async function handleAlbumPick(fileList) {
    const files = Array.from(fileList)
    let cursor = 0
    const next = [...photos]
    for (const file of files) {
      cursor = next.findIndex((p, i) => p === null && i >= cursor)
      if (cursor === -1) break
      next[cursor] = await readFileToDataUrl(file)
      cursor += 1
    }
    setPhotos(next)
  }

  function resetShoot() {
    setPhotos(Array.from({ length: slotCount }, () => null))
    setMessage('')
    setTags('')
  }

  async function handleDownload() {
    setIsProcessing(true)
    const dataUrl = await composeResultImage(selectedFrame, photos)
    const a = document.createElement('a')
    a.href = dataUrl
    a.download = `kovicut_${(selectedFrame?.title ?? 'result').replace(/\s+/g, '_').toLowerCase()}_${Date.now()}.png`
    a.click()
    setIsProcessing(false)
  }

  async function handleSave() {
    setIsProcessing(true)
    const dataUrl = await composeResultImage(selectedFrame, photos)
    const { date, time } = formatNow()
    const parsedTags = tags
      .split(/\s+/)
      .filter(Boolean)
      .map((t) => (t.startsWith('#') ? t : `#${t}`))

    onSaveEntry({
      id: `diary-${Date.now()}`,
      date,
      time,
      memo: message.trim() || '새로운 기억',
      tags: parsedTags.length > 0 ? parsedTags : ['#KoviCut'],
      visibility,
      previewUrl: dataUrl,
    })
    setIsProcessing(false)
    setShowSaved(true)
  }

  return (
    <div className="page-placeholder">
      <WindowPanel title="FRAME_GALLERY.BIN" variant="tertiary">
        <div style={{ display: 'flex', gap: 'var(--space-md)', overflowX: 'auto', paddingBottom: 4 }}>
          {frames.map((frame) => (
            <button
              key={frame.id}
              type="button"
              onClick={() => selectFrame(frame)}
              style={{
                minWidth: 88,
                aspectRatio: '1181 / 1748',
                backgroundColor: 'var(--color-primary-container)',
                backgroundImage: frame.previewUrl ? `url(${frame.previewUrl})` : 'none',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                border: selectedFrameId === frame.id ? '4px solid var(--color-black)' : '2px solid var(--color-black)',
                boxShadow: selectedFrameId === frame.id ? '0 0 0 3px var(--color-primary)' : 'none',
                flexShrink: 0,
              }}
              aria-label={frame.title}
            />
          ))}
        </div>
      </WindowPanel>

      <WindowPanel title="SYNTHESIS_RESULT.RAW" variant="secondary" dots={2}>
        <div
          style={{
            position: 'relative',
            maxWidth: 320,
            margin: '0 auto',
            aspectRatio: '1181 / 1748',
            backgroundColor: 'var(--color-surface-lowest)',
            backgroundImage: selectedFrame?.previewUrl ? `url(${selectedFrame.previewUrl})` : 'none',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            border: '2px solid var(--color-black)',
            display: 'grid',
            gridTemplateColumns: ['4-cut-g', '8-cut'].includes(selectedFrame?.layout) ? '1fr 1fr' : '1fr',
            gridAutoRows: '1fr',
            gap: '1.6%',
            // Matches getSafeArea() exactly — slots never reach the border,
            // corner decoration, or bottom title label.
            padding: FRAME_SAFE_AREA_PADDING_CSS,
          }}
        >
          {photos.map((photo, i) => (
            <label
              key={i}
              style={{
                position: 'relative',
                overflow: 'hidden',
                border: '2px dashed rgba(255, 173, 249, 0.6)',
                background: photo ? 'transparent' : 'rgba(0,0,0,0.25)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
                color: 'var(--color-primary)',
                cursor: 'pointer',
              }}
            >
              <input
                type="file"
                accept="image/*"
                style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }}
                onChange={(e) => handleSlotChange(i, e.target.files[0])}
              />
              {photo ? (
                <img src={photo} alt={`slot-${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <>
                  <span className="material-symbols-outlined">photo_camera</span>
                  <span className="font-pixel" style={{ fontSize: 8 }}>
                    SLOT {String(i + 1).padStart(2, '0')}
                  </span>
                </>
              )}
            </label>
          ))}

          {/* Mirrors drawFrameLabels() in composeResultImage — same text, same placement. */}
          <div style={{ position: 'absolute', top: '3%', left: 0, right: 0, textAlign: 'center', pointerEvents: 'none' }}>
            <span
              className="font-pixel"
              style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-primary)', WebkitTextStroke: '2px black', paintOrder: 'stroke fill' }}
            >
              KOVICUT
            </span>
          </div>
          <div style={{ position: 'absolute', bottom: '1.5%', left: 0, right: 0, textAlign: 'center', pointerEvents: 'none' }}>
            <span
              className="font-pixel"
              style={{
                fontSize: 12,
                fontWeight: 700,
                textTransform: 'uppercase',
                color: '#ffffff',
                WebkitTextStroke: '1.5px black',
                paintOrder: 'stroke fill',
              }}
            >
              {selectedFrame?.title || 'Untitled Frame'}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)', marginTop: 'var(--space-md)' }}>
          <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
            <Button variant="primary" onClick={openCapture} style={{ flex: 1, background: '#ffb4ab', color: '#690005' }}>
              <span className="material-symbols-outlined">timer</span>
              타이머 촬영 시작
            </Button>
            <Button variant="secondary" onClick={() => albumInputRef.current?.click()} style={{ flex: 1 }}>
              <span className="material-symbols-outlined">photo_library</span>
              앨범에서 선택
            </Button>
          </div>
          <input
            ref={albumInputRef}
            type="file"
            accept="image/*"
            multiple
            style={{ display: 'none' }}
            onChange={(e) => handleAlbumPick(e.target.files)}
          />
        </div>
      </WindowPanel>

      <WindowPanel title="MEMORY_METADATA.INF" variant="primary" dots={2}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <label className="font-pixel" style={{ fontSize: 10, color: 'var(--color-tertiary)', textTransform: 'uppercase' }}>
              오늘의 한마디
            </label>
            <input className="input" placeholder="메시지를 입력하세요..." value={message} onChange={(e) => setMessage(e.target.value)} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <label className="font-pixel" style={{ fontSize: 10, color: 'var(--color-tertiary)', textTransform: 'uppercase' }}>
              Tags
            </label>
            <input className="input" placeholder="#제주 #다낭 #친구 #여행" value={tags} onChange={(e) => setTags(e.target.value)} />
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'flex-start' }}>
            <div style={{ flex: 1 }}>
              <VisibilityToggle value={visibility} onChange={setVisibility} />
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleDownload}
              disabled={isProcessing}
              title="PNG 다운로드"
              style={{ background: '#ffb4ab', color: '#690005' }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                download
              </span>
            </Button>
          </div>
          <Button variant="primary" fullWidth onClick={handleSave} disabled={isProcessing}>
            <span className="material-symbols-outlined">save</span>
            사진 저장하기
          </Button>
        </div>
      </WindowPanel>

      <ConfirmModal
        isOpen={showSaved}
        title="사진이 저장되었습니다"
        message="저장된 사진을 Diary에서 확인하시겠습니까?"
        confirmLabel="Diary에서 보기"
        cancelLabel="계속 촬영하기"
        onConfirm={() => {
          setShowSaved(false)
          resetShoot()
          onNavigate('diary')
        }}
        onCancel={() => {
          setShowSaved(false)
          resetShoot()
        }}
      />

      {isCaptureOpen && (
        <div className="confirm-modal__overlay" onClick={capturePhase !== 'shooting' ? closeCapture : undefined}>
          <div style={{ width: '100%', maxWidth: 340 }} onClick={(e) => e.stopPropagation()}>
            <WindowPanel title="CAMERA_CAPTURE.EXE" variant="primary" dots={2}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                {captureError === 'unsupported' && (
                  <>
                    <p className="page-placeholder__desc">
                      이 브라우저에서는 카메라 촬영을 지원하지 않아요. 앨범에서 사진을 선택해주세요.
                    </p>
                    <Button variant="ghost" fullWidth onClick={closeCapture}>
                      닫기
                    </Button>
                  </>
                )}

                {captureError === 'permission' && (
                  <>
                    <p className="page-placeholder__desc">
                      카메라 권한이 필요해요. 브라우저 설정에서 카메라 접근을 허용해주세요.
                    </p>
                    <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                      <Button variant="ghost" fullWidth onClick={closeCapture}>
                        닫기
                      </Button>
                      <Button variant="secondary" fullWidth onClick={openCapture}>
                        다시 시도
                      </Button>
                    </div>
                  </>
                )}

                {!captureError && capturePhase !== 'done' && (
                  <>
                    <div
                      style={{
                        position: 'relative',
                        width: '100%',
                        aspectRatio: '3 / 4',
                        background: '#000',
                        overflow: 'hidden',
                        border: '2px solid var(--color-black)',
                      }}
                    >
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
                      />
                      {captureCountdown != null && (
                        <div
                          style={{
                            position: 'absolute',
                            inset: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: 'rgba(0, 0, 0, 0.35)',
                          }}
                        >
                          <span className="font-pixel" style={{ fontSize: 64, fontWeight: 700, color: '#ffffff' }}>
                            {captureCountdown}
                          </span>
                        </div>
                      )}
                    </div>

                    {capturePhase === 'shooting' && (
                      <p className="font-pixel" style={{ textAlign: 'center', fontSize: 12, color: 'var(--color-primary)', margin: 0 }}>
                        {captureShotIndex} / {slotCount} 촬영 중
                      </p>
                    )}

                    <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                      <Button variant="ghost" fullWidth onClick={closeCapture}>
                        취소
                      </Button>
                      {capturePhase === 'live' && (
                        <Button variant="primary" fullWidth onClick={startShootingSequence}>
                          촬영 시작
                        </Button>
                      )}
                    </div>
                  </>
                )}

                {capturePhase === 'done' && (
                  <>
                    <p className="page-placeholder__desc" style={{ textAlign: 'center' }}>
                      촬영 완료! 🎉
                    </p>
                    <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                      <Button variant="secondary" fullWidth onClick={handleRetakeAll}>
                        다시 촬영
                      </Button>
                      <Button variant="primary" fullWidth onClick={closeCapture}>
                        확인
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </WindowPanel>
          </div>
        </div>
      )}
    </div>
  )
}
