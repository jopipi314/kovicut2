export const NAV_ITEMS = [
  { id: 'explore', label: 'Explore', icon: 'explore' },
  { id: 'maker', label: 'Maker', icon: 'auto_awesome' },
  { id: 'camera', label: 'Camera', icon: 'photo_camera' },
  { id: 'diary', label: 'Diary', icon: 'auto_stories' },
  { id: 'setup', label: 'Setup', icon: 'settings' },
]

export default function BottomNav({ currentPage, onNavigate }) {
  return (
    <nav className="bottom-nav">
      {NAV_ITEMS.map((item) => (
        <button
          key={item.id}
          type="button"
          className={
            'bottom-nav__item' +
            (currentPage === item.id ? ' bottom-nav__item--active' : '')
          }
          onClick={() => onNavigate(item.id)}
        >
          <span
            className="material-symbols-outlined bottom-nav__icon"
            style={currentPage === item.id ? { fontVariationSettings: "'FILL' 1" } : undefined}
          >
            {item.icon}
          </span>
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  )
}
