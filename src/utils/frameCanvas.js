// Single source of truth for the frame canvas size and "cover" compositing
// math, shared by Maker (live preview) and Camera (synthesis preview + PNG
// export) so all three always agree on the same 1181x1748 coordinate system.

export const FRAME_WIDTH = 1181
export const FRAME_HEIGHT = 1748

// Asymmetric safe area for photo slots — top/bottom/left/right margins are
// deliberately unequal (not a uniform 10%) because the AI's decorative
// border isn't uniform either: the KOVICUT wordmark + top decoration band
// need more top clearance, the title label at the very bottom needs its own
// clearance, and side decoration needs consistent left/right room. Slot
// rects are computed from this box, never from the full canvas, so a photo
// can never render on top of the border/corner decoration.
export const FRAME_SAFE_AREA = {
  top: 0.16,
  bottom: 0.14,
  left: 0.13,
  right: 0.13,
}

export const FRAME_SAFE_AREA_PADDING_CSS = `${FRAME_SAFE_AREA.top * 100}% ${FRAME_SAFE_AREA.right * 100}% ${FRAME_SAFE_AREA.bottom * 100}% ${FRAME_SAFE_AREA.left * 100}%`

// Pixel rect (for a `width`x`height` canvas) that photo slots must be laid
// out within — everything outside this box is reserved for AI decoration.
export function getSafeArea(width = FRAME_WIDTH, height = FRAME_HEIGHT) {
  const left = width * FRAME_SAFE_AREA.left
  const right = width * FRAME_SAFE_AREA.right
  const top = height * FRAME_SAFE_AREA.top
  const bottom = height * FRAME_SAFE_AREA.bottom
  return { x: left, y: top, width: width - left - right, height: height - top - bottom }
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

// Draws `img` into the target rect using cover semantics: scales up to fully
// fill the rect and crops whatever overflows. Never distorts the aspect
// ratio and never leaves empty letterbox space — this is what keeps an AI
// image of some arbitrary generated size aligned with a fixed-ratio slot
// overlay drawn in the same coordinate space.
export function drawImageCover(ctx, img, x, y, w, h) {
  const scale = Math.max(w / img.width, h / img.height)
  const sw = w / scale
  const sh = h / scale
  const sx = (img.width - sw) / 2
  const sy = (img.height - sh) / 2
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h)
}

// Normalizes a generated image — which the AI provider may return at some
// arbitrary aspect ratio (square, whatever it felt like, etc.) — onto the
// app's fixed FRAME_WIDTH x FRAME_HEIGHT canvas:
//   1. create a 1181x1748 canvas
//   2. load the generated image
//   3. draw it centered, cover-fit (fills edge-to-edge, crops overflow,
//      never stretches/distorts)
//   4. return the result as a PNG data URL
// Call this once right after generation and use the result everywhere
// (Maker preview, Camera preview, PNG export) as the frame's previewUrl —
// nothing downstream needs to deal with the AI's original size again.
export async function normalizeFrameImage(imageUrl) {
  const img = await loadImage(imageUrl)
  const canvas = document.createElement('canvas')
  canvas.width = FRAME_WIDTH
  canvas.height = FRAME_HEIGHT
  const ctx = canvas.getContext('2d')
  drawImageCover(ctx, img, 0, 0, FRAME_WIDTH, FRAME_HEIGHT)
  return canvas.toDataURL('image/png')
}

// Draws the text the AI is explicitly told never to draw (see
// api/_lib/framePrompt.js's "Text rules") — the KOVICUT wordmark near the
// top and the frame title as a bottom label. Both sit inside the ~10%
// outer margin that the slot grid never occupies, so they can't overlap a
// real photo. Awaits document.fonts so canvas text doesn't silently fall
// back to a default font before Courier Prime has finished loading.
export async function drawFrameLabels(ctx, { title } = {}) {
  await Promise.all([
    document.fonts.load('700 40px "Courier Prime"'),
    document.fonts.load('700 32px "Courier Prime"'),
  ])

  ctx.save()
  ctx.font = '700 40px "Courier Prime", monospace'
  ctx.fillStyle = '#ffadf9'
  ctx.strokeStyle = '#000000'
  ctx.lineWidth = 6
  ctx.lineJoin = 'round'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  const logoY = FRAME_HEIGHT * 0.03
  ctx.strokeText('KOVICUT', FRAME_WIDTH / 2, logoY)
  ctx.fillText('KOVICUT', FRAME_WIDTH / 2, logoY)
  ctx.restore()

  const label = (title || '').trim()
  if (label) {
    ctx.save()
    ctx.font = '700 32px "Courier Prime", monospace'
    ctx.fillStyle = '#ffffff'
    ctx.strokeStyle = '#000000'
    ctx.lineWidth = 5
    ctx.lineJoin = 'round'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'bottom'
    const labelY = FRAME_HEIGHT * 0.985
    ctx.strokeText(label.toUpperCase(), FRAME_WIDTH / 2, labelY)
    ctx.fillText(label.toUpperCase(), FRAME_WIDTH / 2, labelY)
    ctx.restore()
  }
}
