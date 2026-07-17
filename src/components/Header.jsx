export default function Header({ pageTitle }) {
  // Full reload lands back on Explore for free — App.jsx's currentPage
  // state defaults to 'explore', so a fresh mount always starts there.
  function handleLogoClick() {
    window.location.reload()
  }

  return (
    <header className="header">
      <button type="button" className="header__brand" onClick={handleLogoClick} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}>
        <span className="material-symbols-outlined header__icon">terminal</span>
        <span className="header__logo">KoviCut</span>
        {pageTitle && <span className="header__page-title">{pageTitle}</span>}
      </button>
      <div className="header__actions">
        <div className="header__avatar">
          <span className="material-symbols-outlined">account_circle</span>
        </div>
      </div>
    </header>
  )
}
