import { useWorldStore } from '../store/worldStore.js';

const QUICK_EMOJIS = ['❤️', '😂', '🔥', '👀', '💀', '👏', '😮'];

export function QuickReactBar({ msg, campfireId }) {
  const addReaction = useWorldStore((s) => s.addReaction);
  const user = useWorldStore((s) => s.user);

  function handleReact(emoji) {
    addReaction(campfireId, msg.id, emoji, user?.nickname || 'You');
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

export function ReactionBadges({ reactions }) {
  if (!reactions || reactions.length === 0) return null;

  // Group by emoji
  const grouped = {};
  reactions.forEach(r => {
    if (!grouped[r.emoji]) grouped[r.emoji] = [];
    grouped[r.emoji].push(r);
  });

  return (
    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 4 }}>
      {Object.entries(grouped).map(([emoji, list]) => (
        <span
          key={emoji}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 3,
            padding: '2px 8px', backgroundColor: 'rgba(255,255,255,0.06)',
            borderRadius: 999, fontSize: 12, fontFamily: 'system-ui',
            color: '#b8b8c8', border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <span style={{ fontSize: 13 }}>{emoji}</span>
          {list.length > 1 && <span style={{ fontSize: 11, fontWeight: 500 }}>{list.length}</span>}
        </span>
      ))}
    </div>
  );
}
