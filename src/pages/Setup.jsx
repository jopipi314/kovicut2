import { useState } from 'react'
import WindowPanel from '../components/WindowPanel.jsx'
import Button from '../components/Button.jsx'
import ConfirmModal from '../components/ConfirmModal.jsx'

const SETTINGS_ITEMS = [
  // { id: 'notifications', label: '알림 설정', icon: 'notifications' },
  { id: 'privacy', label: '개인정보 처리방침', icon: 'lock' },
  { id: 'language', label: '언어 (한국어)', icon: 'language' },
  { id: 'about', label: 'KoviCut 정보', icon: 'info' },
]

// Submission demo: no real Google SSO. The app starts already "logged in"
// as this demo user, and the login/logout buttons below only flip a local
// mock flag — every page stays reachable either way (no auth guard exists
// anywhere in the app).
const DEMO_USER = {
  nickname: 'Kovi Student',
  email: 'demo@kovicut.app',
  initials: 'KS',
}

export default function Setup() {
  const [isLoggedIn, setIsLoggedIn] = useState(true)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

  return (
    <div className="page-placeholder">
      <WindowPanel title="ACCOUNT.SYS" variant="primary" dots={2}>
        {isLoggedIn ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
            <div
              style={{
                width: 56,
                height: 56,
                flexShrink: 0,
                borderRadius: 'var(--radius-pill)',
                border: '2px solid var(--color-black)',
                background: 'var(--color-primary-container)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span className="font-pixel" style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-on-primary-container)' }}>
                {DEMO_USER.initials}
              </span>
            </div>
            <div>
              <p style={{ margin: 0, fontWeight: 700, fontSize: 16 }}>{DEMO_USER.nickname}</p>
              <p className="font-pixel" style={{ margin: '2px 0 0', fontSize: 10, color: 'var(--color-text-muted)' }}>
                {DEMO_USER.email}
              </p>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)', alignItems: 'center', padding: 'var(--space-sm) 0' }}>
            <p className="page-placeholder__desc" style={{ margin: 0, textAlign: 'center' }}>
              로그인하지 않아도 모든 기능을 체험할 수 있어요.
            </p>
            <Button variant="secondary" fullWidth onClick={() => setIsLoggedIn(true)}>
              <span className="material-symbols-outlined">login</span>
              Google로 로그인 (Mock)
            </Button>
          </div>
        )}
      </WindowPanel>

      <p className="font-pixel" style={{ margin: 0, fontSize: 10, color: 'var(--color-text-muted)', textAlign: 'center' }}>
        &gt;&gt; 제출용 데모에서는 로그인 없이 Demo User로 체험할 수 있어요.
      </p>

      <WindowPanel title="PREFERENCES.SYS" variant="secondary">
        <ul style={{ display: 'flex', flexDirection: 'column' }}>
          {SETTINGS_ITEMS.map((item, i) => (
            <li
              key={item.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-sm)',
                padding: '12px 4px',
                borderBottom: i < SETTINGS_ITEMS.length - 1 ? '1px dotted var(--color-outline-variant)' : 'none',
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--color-secondary)' }}>
                {item.icon}
              </span>
              <span style={{ flex: 1, fontSize: 14 }}>{item.label}</span>
              <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--color-text-muted)' }}>
                chevron_right
              </span>
            </li>
          ))}
        </ul>
      </WindowPanel>

      {isLoggedIn && (
        <Button variant="ghost" fullWidth onClick={() => setShowLogoutConfirm(true)}>
          <span className="material-symbols-outlined">logout</span>
          로그아웃
        </Button>
      )}

      <p className="font-pixel" style={{ textAlign: 'center', fontSize: 10, color: 'var(--color-text-muted)' }}>
        KOVICUT.EXE — VER_4.02
      </p>

      <ConfirmModal
        isOpen={showLogoutConfirm}
        variant="danger"
        title="로그아웃 하시겠습니까?"
        message="로그아웃해도 Demo 모드로 계속 앱을 사용할 수 있어요."
        confirmLabel="로그아웃"
        cancelLabel="취소"
        onConfirm={() => {
          setIsLoggedIn(false)
          setShowLogoutConfirm(false)
        }}
        onCancel={() => setShowLogoutConfirm(false)}
      />
    </div>
  )
}
