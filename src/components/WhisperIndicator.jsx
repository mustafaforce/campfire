import { useWorldStore } from '../store/worldStore.js';

export default function WhisperIndicator() {
  const { whisperMode, whisperTarget, setWhisperMode, users } = useWorldStore();

  if (!whisperMode || !whisperTarget) return null;

  const targetUser = users.find(u => u.id === whisperTarget) || whisperTarget;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 80,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 160,
        backgroundColor: '#161622',
        border: '1px solid rgba(180, 140, 255, 0.3)',
        borderRadius: 12,
        padding: '10px 18px',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        boxShadow: 'rgba(180, 140, 255, 0.1) 0px 0px 20px',
        animation: 'fadeInUp 0.2s ease',
      }}
    >
      <span style={{ fontSize: 16 }}>🤫</span>
      <span style={{ fontFamily: 'system-ui', fontSize: 13, color: '#b8b8c8' }}>
        Whispering to <strong style={{ color: targetUser.color || '#e8e8e8' }}>{targetUser.nickname || 'someone'}</strong>
      </span>
      <button
        onClick={() => setWhisperMode(null)}
        style={{
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 999,
          padding: '4px 12px',
          fontFamily: 'system-ui',
          fontSize: 12,
          color: '#8a8a9a',
          cursor: 'pointer',
        }}
      >
        Cancel
      </button>
    </div>
  );
}
