const HELPER_TEXT = {
  private: '>> 나만 볼 수 있어요',
  class: '>> 친구들이 Explore에서 볼 수 있어요',
}

export default function VisibilityToggle({ value, onChange, helperText }) {
  return (
    <div className="visibility-toggle">
      <div className="visibility-toggle__track">
        <button
          type="button"
          className={
            'visibility-toggle__option' +
            (value === 'private' ? ' visibility-toggle__option--active' : '')
          }
          onClick={() => onChange('private')}
        >
          Private
        </button>
        <button
          type="button"
          className={
            'visibility-toggle__option' +
            (value === 'class' ? ' visibility-toggle__option--active' : '')
          }
          onClick={() => onChange('class')}
        >
          Class
        </button>
      </div>
      <span className="visibility-toggle__helper">
        {helperText ?? HELPER_TEXT[value]}
      </span>
    </div>
  )
}
