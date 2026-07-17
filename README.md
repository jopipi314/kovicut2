# KoviCut

Vite + React photo-frame booth app.

## Running locally

```bash
cp .env.example .env.local   # fill in GEMINI_API_KEY / OPENAI_API_KEY, or leave blank for mock generation
npm install
npm run dev                  # runs the Vite dev server + local API dev server together
```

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
