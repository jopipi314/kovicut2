export default function TabSwitch({ tabs, activeTab, onChange }) {
  return (
    <div className="tab-switch">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={
            'tab-switch__item' +
            (activeTab === tab.id ? ' tab-switch__item--active' : '')
          }
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
