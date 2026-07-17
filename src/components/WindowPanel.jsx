export default function WindowPanel({ title, variant = 'secondary', dots = 1, children, className = '' }) {
  return (
    <section className={`window-panel ${className}`.trim()}>
      {title && (
        <div className={`window-panel__titlebar window-panel__titlebar--${variant}`}>
          <div className="window-panel__dots">
            {Array.from({ length: dots }).map((_, i) => (
              <span key={i} className="window-panel__dot" />
            ))}
          </div>
          <span className="window-panel__title">{title}</span>
        </div>
      )}
      <div className="window-panel__body">{children}</div>
    </section>
  )
}
