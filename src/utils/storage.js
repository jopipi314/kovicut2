// MVP-only persistence for the submission build: app state lives in
// localStorage so a reviewer can open the URL and exercise the full
// create -> save -> persist -> delete flow without a backend or database.
//
// TODO(production): replace this module with real API calls once the
// Django + PostgreSQL backend exists. App.jsx is the only caller, so the
// swap is a single-file change — everything else (Maker/Camera/Diary/
// Explore) only ever talks to App.jsx's `frames`/`diaryEntries` state and
// doesn't know or care that it's currently backed by localStorage.

// Bump the :vN suffix whenever mockFrames.js/mockPhotos.js change in a way
// that should reach browsers with old data already saved (e.g. swapping in
// new demo images) — old keys are simply never read again, so stale data
// falls back to the fresh mock set automatically instead of shadowing it.
export const STORAGE_KEYS = {
  FRAMES: 'kovicut:frames:v3',
  DIARY_ENTRIES: 'kovicut:diaryEntries:v2',
}

export function loadState(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : fallback
  } catch (err) {
    console.warn(`[storage] failed to load "${key}", using fallback:`, err)
    return fallback
  }
}

export function saveState(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (err) {
    // Most likely QuotaExceededError — frame/photo previewUrl fields are
    // base64 data URLs and can be a few hundred KB to a few MB each, while
    // localStorage's per-origin quota is only ~5-10MB in most browsers.
    // Fail soft: the app keeps working from in-memory state for the rest of
    // the session, it just won't survive a refresh once the quota is hit.
    // A real backend wouldn't have this ceiling.
    console.warn(`[storage] failed to save "${key}" (quota likely exceeded):`, err)
  }
}
