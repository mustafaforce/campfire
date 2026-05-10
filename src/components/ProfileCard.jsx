import { useWorldStore } from '../store/worldStore.js';

export default function ProfileCard() {
  const { showProfile, setShowProfile, campfires, animateToCampfire, setWhisperMode } = useWorldStore();

  if (!showProfile) return null;

  const user = showProfile;
  const joinedFires = campfires.filter((cf) => cf.userIds?.includes(user.id));

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 400,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        backdropFilter: 'blur(4px)',
      }}
      onClick={() => setShowProfile(null)}
    >
      <div
        style={{
          backgroundColor: '#161622',
          borderRadius: 20,
          padding: '32px',
          width: 340,
          maxWidth: '90vw',
          border: '1px solid rgba(255,255,255,0.06)',
          boxShadow: 'rgba(0, 0, 0, 0.4) 0px 16px 48px 0px',
          animation: 'fadeInUp 0.3s ease',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Avatar */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 24 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              backgroundColor: user.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 28,
              fontWeight: 700,
              color: 'rgba(0,0,0,0.7)',
              marginBottom: 12,
              boxShadow: `0 0 24px ${user.color}40`,
            }}
          >
            {user.nickname[0].toUpperCase()}
          </div>
          <h2
            style={{
              margin: 0,
              fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
              fontSize: 22,
              fontWeight: 700,
              color: '#e8e8e8',
              lineHeight: 1.3,
            }}
          >
            {user.nickname}
          </h2>
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
          <div
            style={{
              flex: 1,
              padding: '12px',
              backgroundColor: 'rgba(255,255,255,0.03)',
              borderRadius: 12,
              textAlign: 'center',
            }}
          >
            <div style={{ fontFamily: 'system-ui', fontSize: 20, fontWeight: 700, color: '#e8e8e8' }}>{joinedFires.length}</div>
            <div style={{ fontFamily: 'system-ui', fontSize: 11, fontWeight: 500, color: '#8a8a9a', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Fires</div>
          </div>
          <div
            style={{
              flex: 1,
              padding: '12px',
              backgroundColor: 'rgba(255,255,255,0.03)',
              borderRadius: 12,
              textAlign: 'center',
            }}
          >
            <div style={{ fontFamily: 'system-ui', fontSize: 20, fontWeight: 700, color: '#e8e8e8' }}>Now</div>
            <div style={{ fontFamily: 'system-ui', fontSize: 11, fontWeight: 500, color: '#8a8a9a', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Online</div>
          </div>
        </div>

        {/* Fires they're at */}
        {joinedFires.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <h3
              style={{
                margin: '0 0 10px',
                fontFamily: 'system-ui',
                fontSize: 12,
                fontWeight: 600,
                color: '#8a8a9a',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}
            >
              Around These Fires
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {joinedFires.map((cf) => (
                <button
                  key={cf.id}
                  onClick={() => {
                    setShowProfile(null);
                    animateToCampfire(cf.id);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 14px',
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.04)',
                    borderRadius: 10,
                    cursor: 'pointer',
                    textAlign: 'left',
                    width: '100%',
                    transition: 'background 0.15s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.03)')}
                >
                  <span style={{ fontSize: 16 }}>🔥</span>
                  <span style={{ fontFamily: 'system-ui', fontSize: 14, fontWeight: 500, color: '#e8e8e8' }}>{cf.name}</span>
                  <span style={{ marginLeft: 'auto', fontFamily: 'system-ui', fontSize: 12, color: '#8a8a9a' }}>{cf.participants}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Whisper */}
        <button
          onClick={() => {
            setWhisperMode(user);
            setShowProfile(null);
          }}
          style={{
            width: '100%',
            background: 'rgba(180, 140, 255, 0.1)',
            border: '1px solid rgba(180, 140, 255, 0.2)',
            borderRadius: 999,
            padding: '12px',
            fontFamily: 'system-ui',
            fontSize: 14,
            fontWeight: 600,
            color: '#c8b8ff',
            cursor: 'pointer',
            marginBottom: 8,
            transition: 'background 0.15s ease',
          }}
          onMouseEnter={(e) => (e.target.style.background = 'rgba(180, 140, 255, 0.2)')}
          onMouseLeave={(e) => (e.target.style.background = 'rgba(180, 140, 255, 0.1)')}
        >
          🤫 Whisper to {user.nickname}
        </button>

        {/* Close */}
        <button
          onClick={() => setShowProfile(null)}
          style={{
            width: '100%',
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 999,
            padding: '12px',
            fontFamily: 'system-ui',
            fontSize: 14,
            fontWeight: 500,
            color: '#e8e8e8',
            cursor: 'pointer',
            transition: 'background 0.15s ease',
          }}
          onMouseEnter={(e) => (e.target.style.background = 'rgba(255,255,255,0.1)')}
          onMouseLeave={(e) => (e.target.style.background = 'rgba(255,255,255,0.06)')}
        >
          Close
        </button>
      </div>
    </div>
  );
}
