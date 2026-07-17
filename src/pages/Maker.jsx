import { useState } from 'react'
import WindowPanel from '../components/WindowPanel.jsx'
import Button from '../components/Button.jsx'
import VisibilityToggle from '../components/VisibilityToggle.jsx'
import ConfirmModal from '../components/ConfirmModal.jsx'
import { frameLayouts } from '../data/mockFrames.js'
import { normalizeFrameImage, FRAME_SAFE_AREA_PADDING_CSS } from '../utils/frameCanvas.js'

const STYLE_PRESETS = ['Retro Pixel', 'Cyber Neon', 'Watercolor', 'Minimal']

async function requestFrameImage({ prompt, layout, style }) {
  const res = await fetch('/api/generate-frame', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, layout, style }),
  })

  if (!res.ok) {
    throw new Error(`generate-frame request failed (${res.status})`)
  }

  const data = await res.json()
  return data.image
}

export default function Maker({ onCreateFrame, onNavigate }) {
  const [layout, setLayout] = useState('4-cut-v')
  const [prompt, setPrompt] = useState('')
  const [style, setStyle] = useState(STYLE_PRESETS[0])
  const [title, setTitle] = useState('')
  const [visibility, setVisibility] = useState('private')
  const [previewUrl, setPreviewUrl] = useState(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generateError, setGenerateError] = useState(null)
  const [showSaved, setShowSaved] = useState(false)
  const activeLayout = frameLayouts.find((l) => l.id === layout)

  async function handleGenerate() {
    setIsGenerating(true)
    setGenerateError(null)
    try {
      const image = await requestFrameImage({ prompt, layout, style })
      // The AI model doesn't reliably return exactly 1181x1748 pixels, so
      // normalize it once here via cover-fit onto the real frame canvas.
      // Everything downstream (this preview, Camera, PNG export) then works
      // with an image that is already the correct ratio — no more relying on
      // CSS object-fit to paper over a size mismatch against the overlay.
      const normalized = await normalizeFrameImage(image)
      setPreviewUrl(normalized)
    } catch (err) {
      setGenerateError('프레임 생성에 실패했어요. 잠시 후 다시 시도해주세요.')
    } finally {
      setIsGenerating(false)
    }
  }

  function handleSave() {
    onCreateFrame({
      id: `frame-${Date.now()}`,
      title: title.trim() || 'Untitled Frame',
      layout,
      style,
      visibility,
      prompt: prompt.trim(),
      previewUrl,
    })
    setShowSaved(true)
  }

  function resetForm() {
    setPrompt('')
    setTitle('')
    setPreviewUrl(null)
  }

  return (
    <div className="page-placeholder">
      <div className="page-placeholder__title">
        <span className="material-symbols-outlined" style={{ verticalAlign: 'middle', marginRight: 8, color: 'var(--color-primary)' }}>
          view_quilt
        </span>
        Layout Selection
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-sm)' }}>
        {frameLayouts.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => setLayout(l.id)}
            className="font-pixel"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
              padding: 8,
              background: 'var(--color-surface-high)',
              border: '2px solid var(--color-black)',
              boxShadow: layout === l.id ? '0 0 0 3px var(--color-primary)' : 'var(--shadow-hard-sm)',
              color: 'var(--color-text)',
            }}
          >
            <span style={{ fontSize: 10, textTransform: 'uppercase' }}>{l.label}</span>
            <span
              style={{
                aspectRatio: '2 / 3',
                background: 'var(--color-surface-lowest)',
                border: '1px solid var(--color-outline-variant)',
              }}
            />
          </button>
        ))}
      </div>

      <WindowPanel title="PROMPT_ENGINE.EXE" variant="secondary">
        <textarea
          className="input font-pixel"
          style={{ height: 96, resize: 'none' }}
          placeholder={'생성하고 싶은 프레임 이미지를 설명해주세요.\n예: 튜브 끼고 바다 서핑하는 아기 흑돼지'}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
      </WindowPanel>

      {/* Style preset picker — temporarily hidden. `style` state still
          defaults to STYLE_PRESETS[0] and is sent as-is to the API. */}
      {/*
      <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
        {STYLE_PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => setStyle(preset)}
            className="font-pixel"
            style={{
              padding: '6px 12px',
              fontSize: 10,
              textTransform: 'uppercase',
              border: '2px solid var(--color-black)',
              background: style === preset ? 'var(--color-primary-container)' : 'var(--color-surface-high)',
              color: style === preset ? 'var(--color-on-primary-container)' : 'var(--color-text)',
              boxShadow: style === preset ? 'var(--shadow-glint)' : 'none',
            }}
          >
            {preset}
          </button>
        ))}
      </div>
      */}

      <Button
        variant="tertiary"
        fullWidth
        onClick={handleGenerate}
        disabled={isGenerating}
        style={{ background: '#ffb4ab', color: '#690005' }}
      >
        <span className={'material-symbols-outlined' + (isGenerating ? ' spin' : '')}>
          {isGenerating ? 'progress_activity' : 'bolt'}
        </span>
        {isGenerating ? '프레임 생성중...' : '프레임 생성하기'}
      </Button>
      {generateError && (
        <p className="font-pixel" style={{ fontSize: 10, color: 'var(--color-error)', textAlign: 'center', margin: 0 }}>
          &gt;&gt; {generateError}
        </p>
      )}

      <div className="page-placeholder__title" style={{ fontSize: 14, marginTop: 'var(--space-sm)' }}>
        Frame Preview — {activeLayout?.label} ({activeLayout?.slots} Photos)
      </div>
      <div
        style={{
          position: 'relative',
          maxWidth: 320,
          margin: '0 auto',
          width: '100%',
          background: 'var(--color-surface-lowest)',
          border: '4px solid var(--color-black)',
          boxShadow: 'var(--shadow-hard-md)',
          aspectRatio: '1181 / 1748',
          overflow: 'hidden',
        }}
      >
        {previewUrl && (
          // previewUrl is already cover-composited onto the exact 1181x1748
          // frame canvas (see handleGenerate), so it fills this container
          // edge-to-edge with no letterboxing — the slot overlay below can
          // safely assume its coordinates line up with the visible image.
          <img
            src={previewUrl}
            alt="생성된 프레임 미리보기"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
            }}
          />
        )}

        {/*
          Slot overlay is a separate absolutely-positioned layer on top of the
          image, positioned relative to the frame container — not baked into
          the image's own background-size. Always rendered (even before
          generation) so the frame stays usable even if the AI ignores the
          layout or comes out dark.
        */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            gap: '1.6%',
            // Matches getSafeArea() in frameCanvas.js exactly, so this
            // preview lines up with what Camera/PNG export actually produce.
            padding: FRAME_SAFE_AREA_PADDING_CSS,
            gridTemplateColumns: ['4-cut-g', '8-cut'].includes(activeLayout?.id) ? '1fr 1fr' : '1fr',
            gridAutoRows: '1fr',
          }}
        >
          {Array.from({ length: activeLayout?.slots ?? 1 }).map((_, i) => (
            <div
              key={i}
              style={{
                // Near-opaque: masks any stray decoration the AI still put in
                // this area despite the prompt, so the slot always reads as a
                // clean white box regardless of what's actually underneath.
                background: 'rgba(255, 255, 255, 0.92)',
                border: '2px dashed rgba(255, 173, 249, 0.9)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--color-on-primary)' }}>
                photo_camera
              </span>
              <span className="font-pixel" style={{ fontSize: 7, color: 'var(--color-on-primary)' }}>
                SLOT {i + 1}
              </span>
            </div>
          ))}
        </div>

        {/*
          KOVICUT wordmark + frame title, mirroring drawFrameLabels() which
          bakes the same two labels into the real PNG export — this preview
          stays truthful to what actually gets saved/downloaded. The AI
          image itself never contains this text (see framePrompt.js's "Text
          rules"); it's rendered here in the app instead.
        */}
        <div style={{ position: 'absolute', top: '3%', left: 0, right: 0, textAlign: 'center', pointerEvents: 'none' }}>
          <span
            className="font-pixel"
            style={{
              fontSize: 14,
              fontWeight: 700,
              color: 'var(--color-primary)',
              WebkitTextStroke: '2px black',
              paintOrder: 'stroke fill',
            }}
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
            {title.trim() || 'Untitled Frame'}
          </span>
        </div>
      </div>

      <WindowPanel title="FRAME_TITLE.EXE" variant="secondary">
        <input
          className="input font-pixel"
          placeholder="프레임 제목을 입력하세요..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </WindowPanel>

      <VisibilityToggle
        value={visibility}
        onChange={setVisibility}
        helperText={visibility === 'private' ? '>> 나만 Camera에서 사용 가능' : '>> 친구들도 Camera에서 사용 가능'}
      />

      <Button variant="primary" fullWidth onClick={handleSave} disabled={!previewUrl}>
        <span className="material-symbols-outlined">save</span>
        프레임 저장하기
      </Button>
      {!previewUrl && (
        <p className="font-pixel" style={{ fontSize: 10, color: 'var(--color-text-muted)', textAlign: 'center', margin: 0 }}>
          &gt;&gt; 먼저 프레임을 생성해주세요
        </p>
      )}

      <ConfirmModal
        isOpen={showSaved}
        title="프레임이 저장되었습니다"
        message="저장된 프레임을 Camera에서 바로 사용할 수 있어요."
        confirmLabel="Camera로 이동"
        cancelLabel="계속 만들기"
        onConfirm={() => {
          setShowSaved(false)
          resetForm()
          onNavigate('camera')
        }}
        onCancel={() => {
          setShowSaved(false)
          resetForm()
        }}
      />
    </div>
  )
}
