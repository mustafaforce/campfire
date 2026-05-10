import { useState, useRef, useEffect } from 'react';
import { useWorldStore } from '../store/worldStore.js';

export default function MentionInput({ value, onChange, onKeyDown, placeholder, style }) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  const [cursorPos, setCursorPos] = useState(0);
  const inputRef = useRef(null);
  const users = useWorldStore((s) => s.users);
  const campfires = useWorldStore((s) => s.campfires);
  const selectedCampfireId = useWorldStore((s) => s.selectedCampfireId);

  const campfire = campfires.find(cf => cf.id === selectedCampfireId);
  const activeUsers = campfire?.userIds
    ? users.filter(u => campfire.userIds.includes(u.id))
    : users;

  const filtered = mentionQuery
    ? activeUsers.filter(u => u.nickname.toLowerCase().startsWith(mentionQuery.toLowerCase())).slice(0, 5)
    : activeUsers.slice(0, 5);

  function handleChange(e) {
    const val = e.target.value;
    const pos = e.target.selectionStart;
    onChange(e);
    setCursorPos(pos);

    // Check if we're in a @mention context
    const textBefore = val.substring(0, pos);
    const atIndex = textBefore.lastIndexOf('@');
    if (atIndex !== -1 && (atIndex === 0 || textBefore[atIndex - 1] === ' ')) {
      const query = textBefore.substring(atIndex + 1);
      if (!query.includes(' ')) {
        setMentionQuery(query);
        setShowSuggestions(true);
        return;
      }
    }
    setShowSuggestions(false);
  }

  function handleSelect(user) {
    const textBefore = value.substring(0, cursorPos);
    const atIndex = textBefore.lastIndexOf('@');
    const before = value.substring(0, atIndex);
    const after = value.substring(cursorPos);
    const newValue = `${before}@${user.nickname} ${after}`;
    onChange({ target: { value: newValue } });
    setShowSuggestions(false);
    inputRef.current?.focus();
  }

  function handleKeyDownInner(e) {
    if (showSuggestions && e.key === 'Tab' && filtered.length > 0) {
      e.preventDefault();
      handleSelect(filtered[0]);
      return;
    }
    if (showSuggestions && e.key === 'Escape') {
      setShowSuggestions(false);
      return;
    }
    onKeyDown?.(e);
  }

  return (
    <div style={{ position: 'relative', flex: 1 }}>
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDownInner}
        placeholder={placeholder}
        style={style}
      />
      {showSuggestions && filtered.length > 0 && (
        <div style={{
          position: 'absolute', bottom: '100%', left: 0, right: 0,
          backgroundColor: '#1e1e2e', border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 10, padding: '6px 0', marginBottom: 4, zIndex: 50,
          boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
        }}>
          {filtered.map((u) => (
            <button
              key={u.id}
              onClick={() => handleSelect(u)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, width: '100%',
                padding: '8px 12px', background: 'none', border: 'none',
                cursor: 'pointer', textAlign: 'left',
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.06)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <div style={{
                width: 22, height: 22, borderRadius: '50%', backgroundColor: u.color,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 10, fontWeight: 600, color: '#fff',
              }}>
                {u.nickname[0].toUpperCase()}
              </div>
              <span style={{ fontFamily: 'system-ui', fontSize: 13, fontWeight: 500, color: '#e8e8e8' }}>
                {u.nickname}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// Highlight mentions in rendered message text
export function renderMentions(text, currentUser) {
  if (!text) return text;
  const parts = text.split(/(@\w+)/g);
  return parts.map((part, i) => {
    if (part.startsWith('@')) {
      const name = part.slice(1);
      const isMe = currentUser && name.toLowerCase() === currentUser.nickname?.toLowerCase();
      return (
        <span
          key={i}
          style={{
            color: isMe ? '#ff8c00' : '#4ECDC4',
            fontWeight: 600,
            backgroundColor: isMe ? 'rgba(255, 140, 0, 0.12)' : 'rgba(78, 205, 196, 0.1)',
            padding: '1px 4px',
            borderRadius: 4,
          }}
        >
          {part}
        </span>
      );
    }
    return part;
  });
}
