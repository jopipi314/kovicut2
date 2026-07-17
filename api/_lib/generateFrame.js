// Server-only. Never import this from src/ — it reads API keys from
// process.env, which must not be reachable from frontend bundle code.
//
// Keys are read from process.env inside each function (call-time), not
// cached into module-level consts. Local dev loads .env.local via dotenv
// *after* this module is imported (ES module imports are hoisted ahead of
// the importer's own code), so a module-level `const X = process.env.X`
// would permanently capture `undefined`.
import { buildFramePrompt } from './framePrompt.js'

export async function generateFrameImage({ prompt, layout, style }) {
  const provider = process.env.AI_PROVIDER || 'gemini'
  try {
    if (provider === 'openai' && process.env.OPENAI_API_KEY) {
      return await generateWithOpenAI({ prompt, layout, style })
    }
    if (provider === 'gemini' && process.env.GEMINI_API_KEY) {
      return await generateWithGemini({ prompt, layout, style })
    }
  } catch (err) {
    console.error(`[generate-frame] ${provider} call failed, falling back to mock:`, err)
  }
  return generateMockFrame({ prompt, layout })
}

async function generateWithGemini({ prompt, layout, style }) {
  const composedPrompt = buildFramePrompt({ prompt, layout, style })
  const model = 'gemini-2.5-flash-image'

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: composedPrompt }] }],
        // aspectRatio is a best-effort hint — the API doesn't guarantee an
        // exact pixel size, which is why normalizeFrameImage() on the
        // frontend still forces every result onto the real 1181x1748 canvas.
        generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '2:3' } },
      }),
    }
  )

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status} ${await response.text()}`)
  }

  const data = await response.json()
  const base64 = data?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData?.data

  if (!base64) {
    throw new Error('Gemini response did not include image data')
  }

  return { source: 'gemini', image: `data:image/png;base64,${base64}` }
}

async function generateWithOpenAI({ prompt, layout, style }) {
  const composedPrompt = buildFramePrompt({ prompt, layout, style })

  const response = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-image-1',
      prompt: composedPrompt,
      // Portrait size (was square '1024x1024', which guaranteed a square
      // result regardless of the prompt) — closest available size to the
      // 1181:1748 target ratio. normalizeFrameImage() still cover-fits this
      // onto the exact frame canvas afterward.
      size: '1024x1536',
    }),
  })

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status} ${await response.text()}`)
  }

  const data = await response.json()
  const b64 = data?.data?.[0]?.b64_json
  const url = data?.data?.[0]?.url

  if (b64) return { source: 'openai', image: `data:image/png;base64,${b64}` }
  if (url) return { source: 'openai', image: url }
  throw new Error('OpenAI response did not include image data')
}

// No API key configured for the selected provider (or the live call failed) —
// deterministically render a gradient placeholder from the prompt text so the
// UI always has something to show. No text here either — decoration-only,
// same rule as the real AI providers, since the app overlays KOVICUT/title
// text on top regardless of which source produced the background.
function generateMockFrame({ prompt, layout }) {
  const seed = (prompt || `kovicut-${layout ?? 'frame'}`).trim()
  const hash = Array.from(seed).reduce((acc, c) => acc + c.charCodeAt(0), 0)
  const hue1 = hash % 360
  const hue2 = (hue1 + 90) % 360

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="592">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="hsl(${hue1},85%,55%)" />
      <stop offset="100%" stop-color="hsl(${hue2},85%,30%)" />
    </linearGradient>
  </defs>
  <rect width="400" height="592" fill="url(#g)" />
</svg>`

  const base64 = Buffer.from(svg).toString('base64')
  return { source: 'mock', image: `data:image/svg+xml;base64,${base64}` }
}
