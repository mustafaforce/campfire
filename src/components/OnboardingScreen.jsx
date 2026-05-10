import { useState, useRef, useEffect } from 'react';
import { useWorldStore } from '../store/worldStore.js';

export default function OnboardingScreen() {
  const { user, avatarColors, setUser } = useWorldStore();
  const [nickname, setNickname] = useState('');
  const [selectedColor, setSelectedColor] = useState(avatarColors[0]);
  const [shake, setShake] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  if (user) return null;

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = nickname.trim();
    if (!trimmed || trimmed.length < 2) {
      setShake(true);
      setTimeout(() => setShake(false), 300);
      return;
    }
    setUser(trimmed, selectedColor);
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
          padding: '40px 36px',
          width: 420,
          maxWidth: '90vw',
          boxShadow: 'rgba(0, 0, 0, 0.2) 0px 8px 32px 0px',
          animation: shake ? 'shake 0.3s ease' : 'fadeInUp 0.5s ease',
        }}
      >
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              backgroundColor: '#000000',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span style={{ color: '#ffffff', fontSize: 20, fontWeight: 700 }}>C</span>
          </div>
          <h1
            style={{
              margin: 0,
              fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
              fontSize: 28,
              fontWeight: 700,
              color: '#000000',
              lineHeight: 1.23,
            }}
          >
            Campfire
          </h1>
        </div>

        <p
          style={{
            margin: '0 0 28px',
            fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
            fontSize: 14,
            fontWeight: 400,
            color: '#4b4b4b',
            lineHeight: 1.5,
          }}
        >
          Welcome to a world of conversations. Pick a name and color to get started.
        </p>

        <form onSubmit={handleSubmit}>
          {/* Nickname input */}
          <div style={{ marginBottom: 20 }}>
            <label
              style={{
                display: 'block',
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 13,
                fontWeight: 600,
                color: '#000000',
                marginBottom: 8,
              }}
            >
              Your Nickname
            </label>
            <input
              ref={inputRef}
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="e.g. Wanderer"
              maxLength={20}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '1px solid #000000',
                borderRadius: 8,
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 16,
                fontWeight: 400,
                color: '#000000',
                backgroundColor: '#ffffff',
                outline: 'none',
                transition: 'box-shadow 0.15s ease',
              }}
              onFocus={(e) => (e.target.style.boxShadow = '0 0 0 2px rgba(0,0,0,0.1)')}
              onBlur={(e) => (e.target.style.boxShadow = 'none')}
            />
          </div>

          {/* Color picker */}
          <div style={{ marginBottom: 28 }}>
            <label
              style={{
                display: 'block',
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 13,
                fontWeight: 600,
                color: '#000000',
                marginBottom: 10,
              }}
            >
              Choose Your Color
            </label>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {avatarColors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    backgroundColor: color,
                    border: selectedColor === color ? '3px solid #000000' : '3px solid transparent',
                    cursor: 'pointer',
                    transition: 'transform 0.15s ease, border-color 0.15s ease',
                    transform: selectedColor === color ? 'scale(1.15)' : 'scale(1)',
                  }}
                />
              ))}
            </div>
          </div>

          {/* Preview */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '14px 16px',
              backgroundColor: '#f3f3f3',
              borderRadius: 12,
              marginBottom: 24,
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                backgroundColor: selectedColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 16,
                fontWeight: 600,
                color: '#ffffff',
                flexShrink: 0,
              }}
            >
              {nickname.trim() ? nickname.trim()[0].toUpperCase() : '?'}
            </div>
            <div>
              <div
                style={{
                  fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                  fontSize: 14,
                  fontWeight: 600,
                  color: '#000000',
                }}
              >
                {nickname.trim() || 'Your nickname'}
              </div>
              <div
                style={{
                  fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                  fontSize: 12,
                  fontWeight: 400,
                  color: '#afafaf',
                }}
              >
                This is how others will see you
              </div>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            style={{
              width: '100%',
              background: '#000000',
              border: 'none',
              borderRadius: 999,
              padding: '14px 20px',
              fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
              fontSize: 16,
              fontWeight: 500,
              color: '#ffffff',
              cursor: 'pointer',
              transition: 'opacity 0.15s ease',
            }}
            onMouseEnter={(e) => (e.target.style.opacity = '0.85')}
            onMouseLeave={(e) => (e.target.style.opacity = '1')}
          >
            Enter World
          </button>
        </form>

        {/* Guest browsing */}
        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <button
            onClick={() => setUser('Guest', avatarColors[Math.floor(Math.random() * avatarColors.length)])}
            style={{
              background: 'none',
              border: 'none',
              fontFamily: 'system-ui',
              fontSize: 14,
              color: '#8a8a9a',
              cursor: 'pointer',
              textDecoration: 'underline',
            }}
          >
            Browse as guest (read-only)
          </button>
        </div>
      </div>
    </div>
  );
}
