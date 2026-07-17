// Local-only dev server. Mounts the same handler that Vercel deploys from
// api/generate-frame.js, so behavior matches production. Not used in
// production — the hosting platform serves api/ directly as functions.
import dotenv from 'dotenv'
import express from 'express'
import generateFrame from '../api/generate-frame.js'

dotenv.config({ path: '.env' })
dotenv.config({ path: '.env.local', override: true })

const app = express()
app.use(express.json({ limit: '2mb' }))

// app.all (not app.post): the shared handler does its own method check,
// mirroring how Vercel routes every method to the same function.
app.all('/api/generate-frame', (req, res) => {
  generateFrame(req, res)
})

const port = process.env.API_PORT || 8787
app.listen(port, () => {
  console.log(`[api] dev server ready on http://localhost:${port}`)
})
