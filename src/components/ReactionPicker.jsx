import { useRef, useEffect, useCallback } from 'react';
import { useWorldStore } from '../store/worldStore.js';

const REACTIONS = ['🔥', '❤️', '💯', '😂', '😢', '✨', '🕯️', '👏', '💬', '🌟'];

export default function ReactionPicker({ message, campfireId, onClose, x, y }) {
  const { addReaction, addReactionParticle, user, campfires } = useWorldStore();
  const pickerRef = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [onClose]);

  const handleReact = useCallback((emoji) => {
    if (!user) return;
    addReaction(campfireId, message.id, emoji, user.nickname);
    const cf = campfires.find(c => c.id === campfireId);
    if (cf) {
      addReactionParticle(cf.x + (Math.random() - 0.5) * 40, cf.y - 40, emoji);
    }
    onClose();
  }, [user, addReaction, addReactionParticle, campfireId, campfires, message, onClose]);

  return (
    <div
      ref={pickerRef}
      style={{
        position: 'fixed',
        zIndex: 300,
        left: x,
        top: y,
        backgroundColor: '#161622',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 14,
        padding: '8px',
        display: 'flex',
        gap: 4,
        flexWrap: 'wrap',
        width: 200,
        boxShadow: 'rgba(0, 0, 0, 0.4) 0px 8px 24px',
        animation: 'fadeInUp 0.15s ease',
      }}
    >
      {REACTIONS.map((emoji) => (
        <button
          key={emoji}
          onClick={() => handleReact(emoji)}
          style={{
            background: 'none',
            border: 'none',
            fontSize: 20,
            cursor: 'pointer',
            padding: 4,
            borderRadius: 8,
            transition: 'background 0.1s ease, transform 0.1s ease',
            lineHeight: 1,
          }}
          onMouseEnter={(e) => { e.target.style.background = 'rgba(255,255,255,0.08)'; e.target.style.transform = 'scale(1.3)'; }}
          onMouseLeave={(e) => { e.target.style.background = 'none'; e.target.style.transform = 'scale(1)'; }}
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}
