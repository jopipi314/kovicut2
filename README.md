# KoviCut

Vite + React photo-frame booth app.

## Running locally

```bash
cp .env.example .env.local   # fill in GEMINI_API_KEY / OPENAI_API_KEY, or leave blank for mock generation
npm install
npm run dev                  # runs the Vite dev server + local API dev server together
```

## Deploying to Render

Render runs a persistent Node process rather than Vercel-style `/api`
serverless functions, so production is served by `server/production.js` — an
Express server that serves the built frontend (`dist/`) and mounts the exact
same `api/generate-frame.js` handler used in dev.

**Render dashboard setup:**
1. New → Web Service → connect this GitHub repo.
2. Build Command: `npm install && npm run build`
3. Start Command: `npm start`
4. Environment variables (Render's dashboard, not a committed file):
   - `GEMINI_API_KEY` and/or `OPENAI_API_KEY`
   - `AI_PROVIDER` (`gemini` or `openai`)
   - Do **not** set `PORT` — Render injects it automatically and
     `server/production.js` already binds to `process.env.PORT`.
5. Deploy. No `vercel.json`/`render.yaml` is required for this setup.

If no API key is set, `/api/generate-frame` still works — it falls back to
the mock gradient generator (see `api/_lib/generateFrame.js`).

## Data persistence (submission MVP)

This build has no backend or database. `frames` and `diaryEntries` (see
`src/App.jsx`) are seeded from `src/data/mockFrames.js` / `mockPhotos.js` on
first load, then persisted to the browser's `localStorage` on every change —
see `src/utils/storage.js`. This lets anyone open the submission URL and
exercise the full create → save → refresh → delete flow with no server
involved.

**Planned for production:** replace `src/utils/storage.js` with real API
calls against a Django + PostgreSQL backend. `App.jsx` is the only file that
touches storage directly — every page (Maker/Camera/Diary/Explore) only ever
reads/writes through `App.jsx`'s state and props, so that swap is contained
to one file.
