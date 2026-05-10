import { useState, useRef, useEffect } from 'react';

const D = {
  bg: '#161622',
  text: '#e8e8e8',
  accent: '#ff8c00',
  border: 'rgba(255,255,255,0.06)',
  dim: '#8a8a9a',
};

const STICKER_EMOJIS = ['🔥', '❤️', '😂', '🥺', '💀', '✨', '🫠', '🤌', '👀', '💅', '🦋', '🌙'];

// --- Utility: linkDetector ---
export function linkDetector(text) {
  const urlRegex = /https?:\/\/[^\s<>"{}|\\^`[\]]+/i;
  const match = text.match(urlRegex);
  if (match) {
    return { type: 'link', data: { url: match[0] } };
  }
  return null;
}

// --- AttachmentRenderer ---
export function AttachmentRenderer({ attachment }) {
  if (!attachment) return null;

  switch (attachment.type) {
    case 'image':
      return (
        <div style={{ marginTop: 8 }}>
          <img
            src={attachment.data.url}
            alt={attachment.data.alt || 'Attached image'}
            style={{
              maxWidth: 240,
              borderRadius: 12,
              display: 'block',
              objectFit: 'cover',
              border: `1px solid ${D.border}`,
            }}
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        </div>
      );

    case 'link': {
      const { url, title, description } = attachment.data;
      let favicon = '';
      try {
        const u = new URL(url);
        favicon = `https://www.google.com/s2/favicons?domain=${u.hostname}&sz=16`;
      } catch (_) {}
      return (
        <div
          style={{
            marginTop: 8,
            padding: '10px 14px',
            borderRadius: 10,
            border: `1px solid ${D.border}`,
            backgroundColor: 'rgba(255,255,255,0.03)',
            maxWidth: 280,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: title || description ? 6 : 0 }}>
            {favicon && <img src={favicon} width={14} height={14} style={{ borderRadius: 2 }} alt="" />}
            <span style={{ fontFamily: 'system-ui', fontSize: 11, color: D.dim, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {url.length > 40 ? url.slice(0, 40) + '...' : url}
            </span>
          </div>
          {title && (
            <div style={{ fontFamily: 'system-ui', fontSize: 13, fontWeight: 600, color: D.text, lineHeight: 1.4 }}>
              {title}
            </div>
          )}
          {description && (
            <div style={{ fontFamily: 'system-ui', fontSize: 12, color: D.dim, lineHeight: 1.4, marginTop: 2 }}>
              {description}
            </div>
          )}
        </div>
      );
    }

    case 'gif':
      return (
        <div style={{ marginTop: 8 }}>
          <img
            src={attachment.data.url}
            width={attachment.data.width ? Math.min(attachment.data.width, 240) : undefined}
            height={attachment.data.height && attachment.data.width ? Math.round((Math.min(attachment.data.width, 240) / attachment.data.width) * attachment.data.height) : undefined}
            style={{
              maxWidth: 240,
              borderRadius: 10,
              display: 'block',
            }}
            alt="GIF"
          />
        </div>
      );

    case 'sticker':
      return (
        <div
          style={{
            marginTop: 8,
            fontSize: attachment.data.size || 64,
            lineHeight: 1,
            display: 'inline-block',
            animation: 'none',
            transform: 'scale(1)',
          }}
          ref={(el) => {
            if (el) {
              el.style.animation = 'none';
              el.offsetHeight; // trigger reflow
              el.style.animation = 'stickerBounce 0.6s ease';
            }
          }}
        >
          <span
            style={{
              display: 'inline-block',
              animationName: 'stickerBounce',
              animationDuration: '0.6s',
              animationTimingFunction: 'ease',
              animationIterationCount: '1',
            }}
          >
            {attachment.data.emoji}
          </span>
          <style>{`
            @keyframes stickerBounce {
              0% { transform: scale(0.3) translateY(20px); opacity: 0; }
              50% { transform: scale(1.2) translateY(-10px); opacity: 1; }
              70% { transform: scale(0.9) translateY(2px); }
              100% { transform: scale(1) translateY(0); opacity: 1; }
            }
          `}</style>
        </div>
      );

    case 'voice': {
      const { duration, waveform } = attachment.data;
      const bars = waveform || Array.from({ length: 20 }, () => Math.random() * 0.8 + 0.2);
      return (
        <div
          style={{
            marginTop: 8,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 14px',
            borderRadius: 20,
            backgroundColor: 'rgba(255, 140, 0, 0.1)',
            border: `1px solid rgba(255, 140, 0, 0.2)`,
            maxWidth: 220,
          }}
        >
          <button
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              backgroundColor: D.accent,
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
              fontSize: 12,
              color: '#000',
              fontWeight: 700,
            }}
          >
            ▶
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1, height: 24 }}>
            {bars.map((h, i) => (
              <div
                key={i}
                style={{
                  width: 3,
                  height: `${h * 100}%`,
                  backgroundColor: D.accent,
                  borderRadius: 1.5,
                  opacity: 0.7 + h * 0.3,
                }}
              />
            ))}
          </div>
          <span style={{ fontFamily: 'system-ui', fontSize: 11, fontWeight: 500, color: D.dim, flexShrink: 0 }}>
            {Math.floor(duration / 60)}:{String(Math.floor(duration % 60)).padStart(2, '0')}
          </span>
        </div>
      );
    }

    default:
      return null;
  }
}

// --- AttachmentPicker ---
export function AttachmentPicker({ onAttach }) {
  const [open, setOpen] = useState(false);
  const [showStickers, setShowStickers] = useState(false);
  const pickerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setOpen(false);
        setShowStickers(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [open]);

  function handleImage() {
    const url = prompt('Enter image URL:');
    if (url && url.trim()) {
      onAttach({ type: 'image', data: { url: url.trim() } });
      setOpen(false);
    }
  }

  function handleVoiceNote() {
    const duration = Math.floor(Math.random() * 8) + 5; // 5-12 seconds
    const waveform = Array.from({ length: 20 }, () => Math.random() * 0.8 + 0.2);
    onAttach({ type: 'voice', data: { duration, waveform } });
    setOpen(false);
  }

  function handleSticker(emoji) {
    onAttach({ type: 'sticker', data: { emoji, size: 64 } });
    setOpen(false);
    setShowStickers(false);
  }

  return (
    <div ref={pickerRef} style={{ position: 'relative' }}>
      <button
        onClick={() => { setOpen(!open); setShowStickers(false); }}
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          backgroundColor: open ? D.accent : 'rgba(255,255,255,0.06)',
          border: `1px solid ${D.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          fontSize: 16,
          color: open ? '#000' : D.text,
          fontWeight: 700,
          transition: 'all 0.15s ease',
        }}
        title="Add attachment"
      >
        +
      </button>

      {open && !showStickers && (
        <div
          style={{
            position: 'absolute',
            bottom: '100%',
            left: 0,
            marginBottom: 8,
            backgroundColor: D.bg,
            border: `1px solid ${D.border}`,
            borderRadius: 12,
            padding: 6,
            minWidth: 180,
            boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
            animation: 'fadeInUp 0.2s ease',
            zIndex: 200,
          }}
        >
          <PickerOption icon="📷" label="Image" onClick={handleImage} />
          <PickerOption icon="🎵" label="Voice Note" onClick={handleVoiceNote} />
          <PickerOption icon="😀" label="Sticker" onClick={() => setShowStickers(true)} />
        </div>
      )}

      {open && showStickers && (
        <div
          style={{
            position: 'absolute',
            bottom: '100%',
            left: 0,
            marginBottom: 8,
            backgroundColor: D.bg,
            border: `1px solid ${D.border}`,
            borderRadius: 12,
            padding: 12,
            width: 200,
            boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
            animation: 'fadeInUp 0.2s ease',
            zIndex: 200,
          }}
        >
          <div style={{ fontFamily: 'system-ui', fontSize: 11, fontWeight: 600, color: D.dim, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Pick a sticker
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4 }}>
            {STICKER_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                onClick={() => handleSticker(emoji)}
                style={{
                  fontSize: 24,
                  padding: 8,
                  background: 'transparent',
                  border: 'none',
                  borderRadius: 8,
                  cursor: 'pointer',
                  transition: 'background 0.1s',
                }}
                onMouseEnter={(e) => e.target.style.background = 'rgba(255,255,255,0.08)'}
                onMouseLeave={(e) => e.target.style.background = 'transparent'}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function PickerOption({ icon, label, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        width: '100%',
        padding: '10px 12px',
        background: 'transparent',
        border: 'none',
        borderRadius: 8,
        cursor: 'pointer',
        fontFamily: 'system-ui',
        fontSize: 13,
        fontWeight: 500,
        color: D.text,
        textAlign: 'left',
        transition: 'background 0.1s',
      }}
      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
    >
      <span style={{ fontSize: 16 }}>{icon}</span>
      <span>{label}</span>
    </button>
  );
}

export default AttachmentPicker;
