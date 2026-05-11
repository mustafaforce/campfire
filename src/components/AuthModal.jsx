import { useState, useEffect } from 'react';
import { useWorldStore } from '../store/worldStore.js';

export default function AuthModal() {
  const { showAuth, setShowAuth, user, signIn, signUp, signOut, avatarColors } = useWorldStore();
  const [mode, setMode] = useState('signIn');

  // OnboardingScreen sets this hint when user picks "Create Account"
  useEffect(() => {
    if (showAuth) {
      const hint = sessionStorage.getItem('campfire-auth-mode');
      if (hint === 'signUp') setMode('signUp');
      sessionStorage.removeItem('campfire-auth-mode');
    }
  }, [showAuth]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [color, setColor] = useState(avatarColors[0]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!showAuth) return null;

  function handleClose() {
    setShowAuth(false);
    setError('');
    setMode('signIn');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email.trim() || !email.includes('@')) { setError('Please enter a valid email'); return; }
    // Backend requires min 8; keep frontend stricter than 4 to avoid round-trip rejection
    if (!password.trim() || password.length < 8) { setError('Password must be at least 8 characters'); return; }

    setLoading(true);
    try {
      let ok;
      if (mode === 'signUp') {
        if (!nickname.trim() || nickname.trim().length < 2) {
          setError('Nickname must be at least 2 characters');
          setLoading(false);
          return;
        }
        ok = await signUp(email.trim(), password, nickname.trim(), color);
      } else {
        ok = await signIn(email.trim(), password);
      }
      if (!ok) {
        setError(mode === 'signIn' ? 'Wrong email or password.' : 'Sign-up failed.');
        setLoading(false);
        return;
      }
      handleClose();
    } finally {
      setLoading(false);
    }
  }

  const isSignedIn = user && user.email;

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 500,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.55)',
        backdropFilter: 'blur(6px)',
      }}
      onClick={handleClose}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: 20,
          padding: '40px 36px',
          width: 440,
          maxWidth: '92vw',
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: 'rgba(0, 0, 0, 0.2) 0px 12px 40px 0px',
          animation: 'fadeInUp 0.35s ease',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {isSignedIn ? (
          /* Signed-in state */
          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 8 }}>
              <button onClick={handleClose} style={{ background: 'none', border: 'none', fontSize: 22, color: '#afafaf', cursor: 'pointer', padding: 4 }}>&times;</button>
            </div>
            <div
              style={{
                width: 64, height: 64, borderRadius: '50%',
                backgroundColor: user.color, margin: '0 auto 12px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 24, fontWeight: 700, color: '#fff',
              }}
            >
              {user.nickname[0].toUpperCase()}
            </div>
            <h2 style={{ margin: '0 0 4px', fontFamily: 'system-ui', fontSize: 22, fontWeight: 700, color: '#000' }}>
              Welcome, {user.nickname}
            </h2>
            <p style={{ margin: '0 0 24px', fontFamily: 'system-ui', fontSize: 14, color: '#4b4b4b' }}>
              {user.email}
            </p>
            <button
              onClick={() => { signOut(); handleClose(); }}
              style={{
                width: '100%', background: '#efefef', border: 'none', borderRadius: 999,
                padding: '14px 20px', fontFamily: 'system-ui', fontSize: 15, fontWeight: 500,
                color: '#000', cursor: 'pointer',
              }}
              onMouseEnter={(e) => (e.target.style.background = '#e2e2e2')}
              onMouseLeave={(e) => (e.target.style.background = '#efefef')}
            >
              Sign Out
            </button>
          </div>
        ) : (
          /* Sign In / Sign Up form */
          <>
            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: 28 }}>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: -28, position: 'relative', zIndex: 1 }}>
                <button onClick={handleClose} style={{ background: 'none', border: 'none', fontSize: 22, color: '#afafaf', cursor: 'pointer', padding: 4 }}>&times;</button>
              </div>
              <div style={{ width: 44, height: 44, borderRadius: '50%', backgroundColor: '#000', margin: '0 auto 10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ color: '#fff', fontSize: 20, fontWeight: 700 }}>C</span>
              </div>
              <h2 style={{ margin: '0 0 4px', fontFamily: 'system-ui', fontSize: 28, fontWeight: 700, color: '#000', lineHeight: 1.23 }}>
                {mode === 'signIn' ? 'Welcome Back' : 'Create Account'}
              </h2>
              <p style={{ margin: 0, fontFamily: 'system-ui', fontSize: 14, color: '#4b4b4b' }}>
                {mode === 'signIn' ? 'Sign in to your Campfire account' : 'Join the conversation around the fire'}
              </p>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', backgroundColor: '#efefef', borderRadius: 999, padding: 3, marginBottom: 24 }}>
              <button
                onClick={() => { setMode('signIn'); setError(''); }}
                style={{
                  flex: 1, padding: '10px 16px', border: 'none', borderRadius: 999,
                  background: mode === 'signIn' ? '#000' : 'transparent',
                  color: mode === 'signIn' ? '#fff' : '#000',
                  fontFamily: 'system-ui', fontSize: 14, fontWeight: 500, cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                Sign In
              </button>
              <button
                onClick={() => { setMode('signUp'); setError(''); }}
                style={{
                  flex: 1, padding: '10px 16px', border: 'none', borderRadius: 999,
                  background: mode === 'signUp' ? '#000' : 'transparent',
                  color: mode === 'signUp' ? '#fff' : '#000',
                  fontFamily: 'system-ui', fontSize: 14, fontWeight: 500, cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                Sign Up
              </button>
            </div>

            {/* Social buttons */}
            <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
              {[
                { label: 'Google', icon: 'G', bg: '#fff', border: '1px solid #d4d4d4' },
                { label: 'GitHub', icon: '⌘', bg: '#24292e', color: '#fff' },
                { label: 'Apple', icon: '', emoji: '🍎', bg: '#000', color: '#fff' },
              ].map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  onClick={() => useWorldStore.getState().addToast(`${btn.label} login coming soon`, 'info')}
                  style={{
                    flex: 1, padding: '10px', backgroundColor: btn.bg, border: btn.border || 'none',
                    borderRadius: 10, color: btn.color || '#000', fontFamily: 'system-ui', fontSize: 20,
                    fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  {btn.icon || btn.emoji}
                </button>
              ))}
            </div>

            {/* Divider */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <div style={{ flex: 1, height: 1, backgroundColor: '#e2e2e2' }} />
              <span style={{ fontFamily: 'system-ui', fontSize: 12, color: '#afafaf' }}>or with email</span>
              <div style={{ flex: 1, height: 1, backgroundColor: '#e2e2e2' }} />
            </div>

            {/* Error */}
            {error && (
              <div style={{ padding: '10px 14px', backgroundColor: '#fef2f2', borderRadius: 10, marginBottom: 16, border: '1px solid #fecaca' }}>
                <span style={{ fontFamily: 'system-ui', fontSize: 13, color: '#dc2626' }}>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontFamily: 'system-ui', fontSize: 13, fontWeight: 600, color: '#000', marginBottom: 6 }}>
                  Email
                </label>
                <input
                  type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com" autoFocus
                  style={{ width: '100%', padding: '12px 14px', border: '1px solid #000', borderRadius: 8, fontFamily: 'system-ui', fontSize: 15, fontWeight: 400, color: '#000', backgroundColor: '#fff', outline: 'none' }}
                />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontFamily: 'system-ui', fontSize: 13, fontWeight: 600, color: '#000', marginBottom: 6 }}>
                  Password
                </label>
                <input
                  type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{ width: '100%', padding: '12px 14px', border: '1px solid #000', borderRadius: 8, fontFamily: 'system-ui', fontSize: 15, fontWeight: 400, color: '#000', backgroundColor: '#fff', outline: 'none' }}
                />
              </div>

              {/* Sign Up extra fields */}
              {mode === 'signUp' && (
                <>
                  <div style={{ marginBottom: 14 }}>
                    <label style={{ display: 'block', fontFamily: 'system-ui', fontSize: 13, fontWeight: 600, color: '#000', marginBottom: 6 }}>
                      Nickname
                    </label>
                    <input
                      type="text" value={nickname} onChange={(e) => setNickname(e.target.value)}
                      placeholder="What should we call you?" maxLength={20}
                      style={{ width: '100%', padding: '12px 14px', border: '1px solid #000', borderRadius: 8, fontFamily: 'system-ui', fontSize: 15, fontWeight: 400, color: '#000', backgroundColor: '#fff', outline: 'none' }}
                    />
                  </div>
                  <div style={{ marginBottom: 20 }}>
                    <label style={{ display: 'block', fontFamily: 'system-ui', fontSize: 13, fontWeight: 600, color: '#000', marginBottom: 8 }}>
                      Your Color
                    </label>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {avatarColors.map((c) => (
                        <button key={c} type="button" onClick={() => setColor(c)}
                          style={{ width: 32, height: 32, borderRadius: '50%', backgroundColor: c, border: color === c ? '3px solid #000' : '3px solid transparent', cursor: 'pointer', transform: color === c ? 'scale(1.15)' : 'scale(1)', transition: 'transform 0.15s ease' }}
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Forgot password (sign in only) */}
              {mode === 'signIn' && (
                <div style={{ textAlign: 'right', marginBottom: 20 }}>
                  <button type="button" onClick={() => useWorldStore.getState().addToast('Password reset coming soon', 'info')}
                    style={{ background: 'none', border: 'none', fontFamily: 'system-ui', fontSize: 13, color: '#4b4b4b', cursor: 'pointer', padding: 0, textDecoration: 'underline' }}>
                    Forgot password?
                  </button>
                </div>
              )}

              <button
                type="submit" disabled={loading}
                style={{
                  width: '100%', background: '#000', border: 'none', borderRadius: 999,
                  padding: '14px 20px', fontFamily: 'system-ui', fontSize: 16, fontWeight: 500,
                  color: '#fff', cursor: loading ? 'wait' : 'pointer', opacity: loading ? 0.7 : 1,
                  transition: 'opacity 0.15s ease',
                }}
              >
                {loading ? 'Please wait...' : mode === 'signIn' ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            {/* Skip link */}
            <p style={{ margin: '16px 0 0', textAlign: 'center' }}>
              <button
                onClick={handleClose}
                style={{ background: 'none', border: 'none', fontFamily: 'system-ui', fontSize: 13, color: '#afafaf', cursor: 'pointer' }}
              >
                Continue without signing in
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
