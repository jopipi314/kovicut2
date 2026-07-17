// Vercel-style serverless route: deployed automatically as POST /api/generate-frame.
// The frontend never sees GEMINI_API_KEY / OPENAI_API_KEY — only this server
// process reads them via process.env.
import { generateFrameImage } from './_lib/generateFrame.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  const { prompt, layout, style } = req.body ?? {}

  if (!prompt || typeof prompt !== 'string') {
    res.status(400).json({ error: 'prompt is required' })
    return
  }

  try {
    const result = await generateFrameImage({ prompt, layout, style })
    res.status(200).json(result)
  } catch (err) {
    console.error('[generate-frame] unexpected failure', err)
    res.status(500).json({ error: 'Frame generation failed' })
  }
}
