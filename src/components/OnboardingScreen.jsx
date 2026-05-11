import { useState, useRef, useEffect } from 'react';
import { useWorldStore } from '../store/worldStore.js';
import { getToken } from '../api/client.js';

// Welcome screen. Shown only when there is no signed-in user AND no stored
// token (so returning users with a valid token never flash this).
//
// Offers three paths:
//   - Sign In → opens AuthModal in signIn mode
//   - Sign Up → opens AuthModal in signUp mode (collects nickname + color there)
//   - Browse as guest → quick local nickname only, no email
export default function OnboardingScreen() {
  const { user, avatarColors, setUser, setShowAuth } = useWorldStore();
  const [guestMode, setGuestMode] = useState(false);
  const [nickname, setNickname] = useState('');
  const [shake, setShake] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (guestMode) inputRef.current?.focus();
  }, [guestMode]);

  // Don't render at all if a user exists OR a stored token will hydrate one
  if (user) return null;
  if (getToken()) return null;

  function openAuth(mode) {
    // AuthModal reads showAuth + has its own mode toggle. We just open it.
    setShowAuth(true);
    // Stash desired mode for AuthModal to pick up
    if (mode === 'signUp') sessionStorage.setItem('campfire-auth-mode', 'signUp');
    else sessionStorage.removeItem('campfire-auth-mode');
  }

  function handleGuestSubmit(e) {
    e.preventDefault();
    const trimmed = nickname.trim();
    if (!trimmed || trimmed.length < 2) {
      setShake(true);
      setTimeout(() => setShake(false), 300);
      return;
    }
    // Random color so guest skips the picker
    const color = avatarColors[Math.floor(Math.random() * avatarColors.length)];
    setUser(trimmed, color);
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(8, 8, 16, 0.95)',
        backdropFilter: 'blur(8px)',
      }}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: 16,
          padding: '36px 32px',
          width: 380,
          maxWidth: '90vw',
          boxShadow: 'rgba(0, 0, 0, 0.2) 0px 8px 32px 0px',
          animation: shake ? 'shake 0.3s ease' : 'fadeInUp 0.5s ease',
        }}
      >
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <div style={{ width: 40, height: 40, borderRadius: '50%', backgroundColor: '#000000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#ffffff', fontSize: 20, fontWeight: 700 }}>C</span>
          </div>
          <h1 style={{ margin: 0, fontFamily: 'system-ui', fontSize: 28, fontWeight: 700, color: '#000000', lineHeight: 1.23 }}>
            Campfire
          </h1>
        </div>

        <p style={{ margin: '0 0 24px', fontFamily: 'system-ui', fontSize: 14, color: '#4b4b4b', lineHeight: 1.5 }}>
          A world of conversations. Sign in to chat, or browse as a guest.
        </p>

        {!guestMode ? (
          <>
            {/* Primary actions */}
            <button
              onClick={() => openAuth('signIn')}
              style={{
                width: '100%', background: '#000000', border: 'none', borderRadius: 999,
                padding: '14px 20px', fontFamily: 'system-ui', fontSize: 16, fontWeight: 500,
                color: '#ffffff', cursor: 'pointer', marginBottom: 10,
              }}
              onMouseEnter={(e) => (e.target.style.opacity = '0.85')}
              onMouseLeave={(e) => (e.target.style.opacity = '1')}
            >
              Sign In
            </button>
            <button
              onClick={() => openAuth('signUp')}
              style={{
                width: '100%', background: '#ffffff', border: '1px solid #000000', borderRadius: 999,
                padding: '13px 20px', fontFamily: 'system-ui', fontSize: 16, fontWeight: 500,
                color: '#000000', cursor: 'pointer', marginBottom: 16,
              }}
              onMouseEnter={(e) => { e.target.style.background = '#f3f3f3'; }}
              onMouseLeave={(e) => { e.target.style.background = '#ffffff'; }}
            >
              Create Account
            </button>

            <div style={{ textAlign: 'center', borderTop: '1px solid #e2e2e2', paddingTop: 16 }}>
              <button
                onClick={() => setGuestMode(true)}
                style={{
                  background: 'none', border: 'none', fontFamily: 'system-ui',
                  fontSize: 13, color: '#8a8a9a', cursor: 'pointer', textDecoration: 'underline',
                }}
              >
                Browse as guest (read-only)
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={handleGuestSubmit}>
            <label style={{ display: 'block', fontFamily: 'system-ui', fontSize: 13, fontWeight: 600, color: '#000000', marginBottom: 8 }}>
              Guest Nickname
            </label>
            <input
              ref={inputRef}
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="e.g. Wanderer"
              maxLength={20}
              style={{
                width: '100%', padding: '12px 16px', border: '1px solid #000000',
                borderRadius: 8, fontFamily: 'system-ui', fontSize: 16,
                color: '#000000', backgroundColor: '#ffffff', outline: 'none',
                marginBottom: 16, boxSizing: 'border-box',
              }}
            />
            <button
              type="submit"
              style={{
                width: '100%', background: '#000000', border: 'none', borderRadius: 999,
                padding: '13px 20px', fontFamily: 'system-ui', fontSize: 15, fontWeight: 500,
                color: '#ffffff', cursor: 'pointer', marginBottom: 10,
              }}
            >
              Enter World as Guest
            </button>
            <button
              type="button"
              onClick={() => setGuestMode(false)}
              style={{
                width: '100%', background: 'none', border: 'none',
                fontFamily: 'system-ui', fontSize: 13, color: '#8a8a9a',
                cursor: 'pointer', padding: 6,
              }}
            >
              ← Back
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
