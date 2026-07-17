// Production entrypoint for platforms that run a persistent Node process
// (Render, Railway, Fly.io, a plain VPS, etc.) rather than Vercel-style
// serverless functions. Mounts the exact same handler api/generate-frame.js
// exports — Vercel would call it directly, this just wraps it in Express —
// and serves the Vite build output (dist/) as static files.
//
// Env vars (GEMINI_API_KEY / OPENAI_API_KEY / AI_PROVIDER) come straight
// from the platform's environment here — no dotenv, no .env.local. Those
// are dev-only (see server/dev-server.js).
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import generateFrame from '../api/generate-frame.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.join(__dirname, '..', 'dist')

const app = express()
app.use(express.json({ limit: '2mb' }))

app.all('/api/generate-frame', (req, res) => {
  generateFrame(req, res)
})

app.use(express.static(distDir))

// SPA fallback — this app has no client-side routes beyond `/` (page
// switching is in-memory React state, not URL-based), but this keeps a
// hard refresh or direct link to `/` working the same way a static host
// would.
app.get('*', (req, res) => {
  res.sendFile(path.join(distDir, 'index.html'))
})

// Render (and most Node hosts) inject PORT — must bind to it, not a
// hardcoded port.
const port = process.env.PORT || 3000
app.listen(port, () => {
  console.log(`[server] listening on port ${port}`)
})
