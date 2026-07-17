// Owns the exact wording sent to the image model. Kept separate from
// generateFrame.js so the prompt rules can be tuned without touching the
// Gemini/OpenAI request/response plumbing.
//
// Tuned to fix failure modes seen with earlier prompt versions:
// (1) results came out dark/cyberpunk/scary instead of cute and bright,
// (2) characters/decoration were drawn *inside* the photo slots instead of
// only around them, making the slots unusable for real photos,
// (3) the model drew its own (often garbled, especially Korean) text into
// the image — all text is now owned by the app instead (see
// src/utils/frameCanvas.js's normalizeFrameImage + drawFrameLabels),
// (4) the model drew its OWN white "slot" rectangles, which never lined up
// with the app's precisely-computed CSS/canvas slot grid (two independently
// guessed rectangles never match pixel-for-pixel) — the model must not draw
// slot rectangles at all anymore; it only leaves the center area clear and
// the app draws the actual white slot boxes on top.

const LAYOUT_INSTRUCTIONS = {
  '1-cut': '- Leave one (1) large open, uncluttered center area for a photo. Do not draw a rectangle or border for it.',
  '2-cut': '- Leave two (2) open, uncluttered center areas, stacked vertically, for photos. Do not draw rectangles or borders for them.',
  '4-cut-v':
    '- Leave four (4) open, uncluttered center areas, stacked vertically in a single column, evenly spaced, for photos. Do not draw rectangles or borders for them.',
  '4-cut-g':
    '- Leave four (4) open, uncluttered center areas arranged in a 2x2 grid, for photos. Do not draw rectangles or borders for them.',
  '8-cut':
    '- Leave eight (8) small open, uncluttered center areas arranged in a 2-column by 4-row grid, for photos. Do not draw rectangles or borders for them.',
}

const DEFAULT_LAYOUT_INSTRUCTION =
  '- Leave multiple open, uncluttered center areas, evenly spaced according to the selected layout, for photos. Do not draw rectangles or borders for them.'

export function buildFramePrompt({ prompt, layout, style }) {
  const layoutInstruction = LAYOUT_INSTRUCTIONS[layout] || DEFAULT_LAYOUT_INSTRUCTION
  const resolvedStyle = style || 'Retro Pixel'

  return `Create a cute bright vertical Korean photo booth frame template.

This is not a finished illustration and not a background image.
It is a printable photo frame template for a mobile photo booth app.

Target ratio:
- Vertical postcard ratio, 1181:1748
- The app will resize the final image to 1181 x 1748 px

Theme:
${prompt}

Style:
${resolvedStyle}

Layout:
${layout}

Layout requirements:
${layoutInstruction}

Critical photo slot rules:
- Do NOT draw the photo slot rectangles, boxes, or borders yourself.
- The app draws the actual white photo slot boxes on top of your image afterward, in a precise grid — your own guess at where they go would not line up with it.
- Just leave each center area soft, light, and uncluttered so the app's white slot overlay reads cleanly on top of it.
- Do not place characters, scenery, stickers, patterns, or text inside the center areas reserved for photos.
- The app will place real photos into these areas later.

Text rules (very important):
- Do not include any text.
- Do not draw Korean text.
- Do not draw English text.
- Do not draw logos, titles, captions, labels, or typography.
- Leave all title and label areas blank.
- The app will add KOVICUT, title text, slot labels, and all typography later.
- Create decoration only.

Decoration rules:
- Create outer border, corner stickers, side decorations, and soft background only.
- Do not put text-like shapes anywhere.
- Put decorations only around the outer border, corners, top title area, bottom label area, and side margins.
- Use cute small sticker-like decorations.
- Use friendly travel icons based on the theme.
- Keep characters small and outside the photo slots.
- Use soft pastel colors.
- Make it cheerful, cute, and safe for students.
- Keep all decorative elements fully inside the frame boundary.
- Do not place important decorations near the extreme outer edges.
- Leave safe margins around the border.

For Jeju themes:
- cute tangerine stickers
- cute Dol Hareubang stickers
- Hallasan mountain icon
- small hearts or sparkles
- pastel travel frame mood

For Da Nang or Vietnam themes:
- cute Non La hat character
- coconut coffee character
- lantern stickers
- beach icons
- soft travel mood

Negative rules:
- no horror
- no scary face
- no dark cyberpunk
- no gloomy atmosphere
- no large character in the center
- no character inside the photo slots
- no realistic people
- no copyrighted characters
- no tiny unreadable text
- no full-screen dark background
- no complex scenery inside the slots
- no text of any kind
- no Korean text
- no English text
- no logos or typography
- no slot rectangles, boxes, or borders drawn by you — the app draws those

AI generated frame should be text-free, decoration-only, cute pastel frame background.
All text and photo slots are controlled by the app.`
}
