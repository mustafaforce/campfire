import { useWorldStore } from '../store/worldStore.js';

const QUICK_EMOJIS = ['❤️', '😂', '🔥', '👀', '💀', '👏', '😮'];

export function QuickReactBar({ msg, campfireId }) {
  const toggleReaction = useWorldStore((s) => s.toggleReaction);

  function handleReact(emoji) {
    toggleReaction(campfireId, msg.id, emoji);
  }

  return (
    <div style={{ display: 'flex', gap: 2, marginTop: 4 }}>
      {QUICK_EMOJIS.map((emoji) => (
        <button
          key={emoji}
          onClick={() => handleReact(emoji)}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: 14, padding: '2px 4px', borderRadius: 6,
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.08)';
            e.currentTarget.style.transform = 'scale(1.3)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}

// Reactions now arrive as [{emoji, users:[userId,...]}, ...]
export function ReactionBadges({ reactions, onToggle }) {
  const me = useWorldStore((s) => s.user);
  if (!reactions || reactions.length === 0) return null;

  return (
    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 4 }}>
      {reactions.map((r) => {
        const count = r.users?.length || 0;
        if (count === 0) return null;
        const reactedByMe = me && r.users.includes(me.id);
        return (
          <button
            key={r.emoji}
            onClick={() => onToggle?.(r.emoji)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 3,
              padding: '2px 8px',
              backgroundColor: reactedByMe ? 'rgba(255,140,40,0.18)' : 'rgba(255,255,255,0.06)',
              borderRadius: 999, fontSize: 12, fontFamily: 'system-ui',
              color: reactedByMe ? '#ffb066' : '#b8b8c8',
              border: reactedByMe ? '1px solid rgba(255,140,40,0.5)' : '1px solid rgba(255,255,255,0.08)',
              cursor: 'pointer',
            }}
          >
            <span style={{ fontSize: 13 }}>{r.emoji}</span>
            <span style={{ fontSize: 11, fontWeight: 500 }}>{count}</span>
          </button>
        );
      })}
    </div>
  );
}
