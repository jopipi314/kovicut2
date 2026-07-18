import { useEffect, useState } from 'react'
import AppShell from './components/AppShell.jsx'
import Explore from './pages/Explore.jsx'
import Maker from './pages/Maker.jsx'
import Camera from './pages/Camera.jsx'
import Diary from './pages/Diary.jsx'
import Setup from './pages/Setup.jsx'
import { mockFrames } from './data/mockFrames.js'
import { mockPhotos } from './data/mockPhotos.js'
import { STORAGE_KEYS, loadState, saveState } from './utils/storage.js'

const PAGE_IDS = ['explore', 'maker', 'camera', 'diary', 'setup']

function getPageFromHash() {
  const page = window.location.hash.replace('#', '')
  return PAGE_IDS.includes(page) ? page : 'explore'
}

export default function App() {
  const [currentPage, setCurrentPage] = useState(() => getPageFromHash())
  // MVP submission build: seeded from localStorage if present, otherwise
  // falls back to the mock data — see src/utils/storage.js for the plan to
  // replace this with a real Django + PostgreSQL backend.
  const [frames, setFrames] = useState(() => loadState(STORAGE_KEYS.FRAMES, mockFrames))
  const [diaryEntries, setDiaryEntries] = useState(() => loadState(STORAGE_KEYS.DIARY_ENTRIES, mockPhotos))

  useEffect(() => {
    const handleHashChange = () => setCurrentPage(getPageFromHash())
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  function navigateTo(page) {
    if (!PAGE_IDS.includes(page)) return
    window.location.hash = page
    setCurrentPage(page)
  }

  // Every mutation (create frame, save/delete/update-visibility diary entry)
  // already flows through setFrames/setDiaryEntries, so persisting here
  // covers all of them uniformly instead of writing to localStorage in each
  // individual handler.
  useEffect(() => {
    saveState(STORAGE_KEYS.FRAMES, frames)
  }, [frames])

  useEffect(() => {
    saveState(STORAGE_KEYS.DIARY_ENTRIES, diaryEntries)
  }, [diaryEntries])

  function handleCreateFrame(frame) {
    setFrames((prev) => [frame, ...prev])
  }

  function handleSaveDiaryEntry(entry) {
    setDiaryEntries((prev) => [entry, ...prev])
  }

  function handleDeleteDiaryEntry(entryId) {
    setDiaryEntries((prev) => prev.filter((entry) => entry.id !== entryId))
  }

  function handleUpdateEntryVisibility(entryId, visibility) {
    setDiaryEntries((prev) =>
      prev.map((entry) => (entry.id === entryId ? { ...entry, visibility } : entry))
    )
  }

  const PAGES = {
    explore: { title: 'Explore', node: <Explore entries={diaryEntries} frames={frames} /> },
    maker: { title: 'Maker', node: <Maker onCreateFrame={handleCreateFrame} onNavigate={navigateTo} /> },
    camera: {
      title: 'Camera',
      node: <Camera frames={frames} onSaveEntry={handleSaveDiaryEntry} onNavigate={navigateTo} />,
    },
    diary: {
      title: 'Diary',
      node: (
        <Diary
          entries={diaryEntries}
          onDeleteEntry={handleDeleteDiaryEntry}
          onUpdateEntryVisibility={handleUpdateEntryVisibility}
        />
      ),
    },
    setup: { title: 'Setup', node: <Setup /> },
  }

  const { title, node } = PAGES[currentPage]

  return (
    <AppShell pageTitle={title} currentPage={currentPage} onNavigate={navigateTo}>
      {node}
    </AppShell>
  )
}
