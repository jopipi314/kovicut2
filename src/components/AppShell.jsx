import Header from './Header.jsx'
import BottomNav from './BottomNav.jsx'

export default function AppShell({ pageTitle, currentPage, onNavigate, children }) {
  return (
    <div className="app-shell">
      <Header pageTitle={pageTitle} />
      <main className="app-main">{children}</main>
      <BottomNav currentPage={currentPage} onNavigate={onNavigate} />
    </div>
  )
}
