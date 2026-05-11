import { useState, useEffect, useRef } from 'react';
import { useWorldStore } from '../store/worldStore.js';
import { startFireSound, stopFireSound, isFireSoundPlaying } from '../utils/audio.js';

export default function SettingsPanel() {
  const { showSettings, setShowSettings, user, updateUser, avatarColors, toggleAudio, availableMoods, setMood } = useWorldStore();
  const [nickname, setNickname] = useState(user?.nickname || '');
  const [color, setColor] = useState(user?.color || avatarColors[0]);
  const [soundOn, setSoundOn] = useState(isFireSoundPlaying());

  // Sync sound state when panel opens
  const soundStateRef = useRef(soundOn);
  useEffect(() => {
    if (showSettings) {
      soundStateRef.current = isFireSoundPlaying();
      setSoundOn(soundStateRef.current);
    }
  }, [showSettings]);

  if (!showSettings || !user) return null;

  async function handleSave() {
    const trimmed = nickname.trim();
    if (trimmed.length >= 2) {
      await updateUser({ nickname: trimmed, color });
    }
    setShowSettings(false);
  }

  function handleToggleSound() {
    if (soundOn) {
      stopFireSound();
    } else {
      startFireSound();
    }
    setSoundOn(!soundOn);
    toggleAudio();
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 300,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        backdropFilter: 'blur(4px)',
      }}
      onClick={() => setShowSettings(false)}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: 16,
          padding: '32px 28px',
          width: 400,
          maxWidth: '90vw',
          maxHeight: '80vh',
          overflowY: 'auto',
          boxShadow: 'rgba(0, 0, 0, 0.16) 0px 8px 32px 0px',
          animation: 'fadeInUp 0.3s ease',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2
            style={{
              margin: 0,
              fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
              fontSize: 24,
              fontWeight: 700,
              color: '#000000',
              lineHeight: 1.33,
            }}
          >
            Settings
          </h2>
          <button
            onClick={() => setShowSettings(false)}
            style={{
              background: 'none',
              border: 'none',
              fontSize: 24,
              color: '#afafaf',
              cursor: 'pointer',
              lineHeight: 1,
              padding: '4px',
            }}
          >
            &times;
          </button>
        </div>

        {/* Profile section */}
        <div style={{ marginBottom: 28 }}>
          <h3
            style={{
              margin: '0 0 16px',
              fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
              fontSize: 16,
              fontWeight: 700,
              color: '#000000',
            }}
          >
            Profile
          </h3>

          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                display: 'block',
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 13,
                fontWeight: 600,
                color: '#000000',
                marginBottom: 6,
              }}
            >
              Nickname
            </label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={20}
              style={{
                width: '100%',
                padding: '12px 14px',
                border: '1px solid #000000',
                borderRadius: 8,
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 15,
                fontWeight: 400,
                color: '#000000',
                backgroundColor: '#ffffff',
                outline: 'none',
              }}
            />
          </div>

          <div>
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
              Color
            </label>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {avatarColors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    backgroundColor: c,
                    border: color === c ? '3px solid #000000' : '3px solid transparent',
                    cursor: 'pointer',
                    transition: 'transform 0.15s ease',
                    transform: color === c ? 'scale(1.15)' : 'scale(1)',
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Mood section */}
        <div style={{ marginBottom: 28 }}>
          <h3 style={{ margin: '0 0 16px', fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif', fontSize: 16, fontWeight: 700, color: '#000000' }}>
            Status Mood
          </h3>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              onClick={() => setMood(null)}
              style={{
                padding: '6px 14px', borderRadius: 999, border: !user?.mood ? '2px solid #000000' : '2px solid transparent',
                background: !user?.mood ? '#000000' : '#efefef', color: !user?.mood ? '#ffffff' : '#000000',
                fontFamily: 'system-ui', fontSize: 13, fontWeight: 500, cursor: 'pointer',
              }}
            >None</button>
            {availableMoods.map((m) => (
              <button
                key={m}
                onClick={() => setMood(m)}
                style={{
                  padding: '6px 14px', borderRadius: 999, border: user?.mood === m ? '2px solid #000000' : '2px solid transparent',
                  background: user?.mood === m ? '#000000' : '#efefef', color: user?.mood === m ? '#ffffff' : '#000000',
                  fontFamily: 'system-ui', fontSize: 13, fontWeight: 500, cursor: 'pointer',
                }}
              >{m}</button>
            ))}
          </div>
        </div>

        {/* Audio section */}
        <div style={{ marginBottom: 28 }}>
          <h3
            style={{
              margin: '0 0 16px',
              fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
              fontSize: 16,
              fontWeight: 700,
              color: '#000000',
            }}
          >
            Audio
          </h3>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 14px',
              backgroundColor: '#f3f3f3',
              borderRadius: 10,
            }}
          >
            <div>
              <div style={{ fontFamily: 'system-ui', fontSize: 14, fontWeight: 500, color: '#000000' }}>
                Fire Crackling
              </div>
              <div style={{ fontFamily: 'system-ui', fontSize: 12, color: '#8a8a9a' }}>
                Ambient campfire sounds
              </div>
            </div>
            <button
              onClick={handleToggleSound}
              style={{
                width: 48,
                height: 28,
                borderRadius: 14,
                background: soundOn ? '#000000' : '#d4d4d4',
                border: 'none',
                cursor: 'pointer',
                position: 'relative',
                transition: 'background 0.2s ease',
                padding: 0,
              }}
            >
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  background: '#ffffff',
                  position: 'absolute',
                  top: 3,
                  left: soundOn ? 23 : 3,
                  transition: 'left 0.2s ease',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                }}
              />
            </button>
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
            marginBottom: 28,
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              backgroundColor: color,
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
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={() => setShowSettings(false)}
            style={{
              flex: 1,
              background: '#efefef',
              border: 'none',
              borderRadius: 999,
              padding: '12px 20px',
              fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
              fontSize: 15,
              fontWeight: 500,
              color: '#000000',
              cursor: 'pointer',
              transition: 'background 0.15s ease',
            }}
            onMouseEnter={(e) => (e.target.style.background = '#e2e2e2')}
            onMouseLeave={(e) => (e.target.style.background = '#efefef')}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            style={{
              flex: 1,
              background: '#000000',
              border: 'none',
              borderRadius: 999,
              padding: '12px 20px',
              fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
              fontSize: 15,
              fontWeight: 500,
              color: '#ffffff',
              cursor: 'pointer',
              transition: 'opacity 0.15s ease',
            }}
            onMouseEnter={(e) => (e.target.style.opacity = '0.85')}
            onMouseLeave={(e) => (e.target.style.opacity = '1')}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
