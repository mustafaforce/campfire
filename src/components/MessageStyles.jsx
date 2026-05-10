import { useState, useCallback } from 'react';

export const MESSAGE_STYLES = {
  normal: {
    label: 'Normal',
    icon: '💬',
    prefix: '',
    style: {},
  },
  whisper: {
    label: 'Whisper',
    icon: '🤫',
    prefix: '🤫 ',
    style: {
      fontSize: 12,
      fontStyle: 'italic',
      opacity: 0.55,
    },
  },
  yell: {
    label: 'Yell',
    icon: '📢',
    prefix: '📢 ',
    style: {
      fontSize: 18,
      fontWeight: 'bold',
      textTransform: 'uppercase',
    },
  },
  sing: {
    label: 'Sing',
    icon: '🎵',
    prefix: '🎵 ',
    style: {
      fontStyle: 'italic',
      display: 'inline-block',
      animation: 'wavy 2s ease-in-out infinite',
    },
  },
  sarcasm: {
    label: 'Sarcasm',
    icon: '🙄',
    prefix: '🙄 ',
    style: {
      fontStyle: 'italic',
      color: '#a89ccc',
    },
  },
};

export function MessageStylePicker({ activeStyle, onStyleChange }) {
  const handleToggle = useCallback((key) => {
    onStyleChange(key === activeStyle ? 'normal' : key);
  }, [activeStyle, onStyleChange]);

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        padding: '4px 8px',
        backgroundColor: '#161622',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: 10,
      }}
    >
      {Object.entries(MESSAGE_STYLES).map(([key, def]) => (
        <button
          key={key}
          title={def.label}
          onClick={() => handleToggle(key)}
          style={{
            background: key === activeStyle ? 'rgba(255,140,0,0.15)' : 'none',
            border: key === activeStyle ? '1px solid #ff8c00' : '1px solid transparent',
            fontSize: 16,
            cursor: 'pointer',
            padding: '4px 6px',
            borderRadius: 8,
            lineHeight: 1,
            transition: 'background 0.1s ease, transform 0.1s ease, border-color 0.1s ease',
          }}
          onMouseEnter={(e) => {
            if (key !== activeStyle) {
              e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
              e.currentTarget.style.transform = 'scale(1.15)';
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = key === activeStyle ? 'rgba(255,140,0,0.15)' : 'none';
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          {def.icon}
        </button>
      ))}
    </div>
  );
}

export function StyledMessage({ text, style = 'normal' }) {
  const def = MESSAGE_STYLES[style] || MESSAGE_STYLES.normal;
  const displayText = def.prefix ? `${def.prefix}${text}` : text;

  return (
    <span
      style={{
        color: '#e8e8e8',
        ...def.style,
      }}
    >
      {displayText}
    </span>
  );
}
