import { useWorldStore } from '../store/worldStore.js';

export default function FireArchive() {
  const { showArchive, setShowArchive, archivedCampfires, rekindleCampfire } = useWorldStore();

  if (!showArchive) return null;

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
      onClick={() => setShowArchive(false)}
    >
      <div
        style={{
          backgroundColor: '#161622',
          borderRadius: 20,
          padding: '32px',
          width: 520,
          maxWidth: '90vw',
          maxHeight: '80vh',
          display: 'flex',
          flexDirection: 'column',
          border: '1px solid rgba(255,255,255,0.06)',
          boxShadow: 'rgba(0, 0, 0, 0.4) 0px 16px 48px 0px',
          animation: 'fadeInUp 0.3s ease',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <h2
              style={{
                margin: 0,
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 24,
                fontWeight: 700,
                color: '#e8e8e8',
                lineHeight: 1.3,
              }}
            >
              Fire Archive
            </h2>
            <p style={{ margin: '4px 0 0', fontFamily: 'system-ui', fontSize: 13, color: '#8a8a9a' }}>
              Dead campfires and their chat logs
            </p>
          </div>
          <button
            onClick={() => setShowArchive(false)}
            style={{ background: 'none', border: 'none', fontSize: 24, color: '#8a8a9a', cursor: 'pointer', padding: 4 }}
          >
            &times;
          </button>
        </div>

        {/* List */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {archivedCampfires.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', fontFamily: 'system-ui', fontSize: 14, color: '#8a8a9a' }}>
              No archived fires yet
            </div>
          ) : (
            archivedCampfires.map((cf) => (
              <div
                key={cf.id}
                style={{
                  padding: '16px 18px',
                  backgroundColor: 'rgba(255,255,255,0.03)',
                  borderRadius: 12,
                  border: '1px solid rgba(255,255,255,0.04)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 20 }}>🪦</span>
                    <div>
                      <div style={{ fontFamily: 'system-ui', fontSize: 15, fontWeight: 600, color: '#e8e8e8' }}>{cf.name}</div>
                      <div style={{ fontFamily: 'system-ui', fontSize: 12, color: '#8a8a9a' }}>{cf.messages.length} messages</div>
                    </div>
                  </div>
                  <button
                    onClick={() => rekindleCampfire(cf.id)}
                    style={{
                      background: '#ff8c00',
                      border: 'none',
                      borderRadius: 999,
                      padding: '8px 16px',
                      fontFamily: 'system-ui',
                      fontSize: 13,
                      fontWeight: 600,
                      color: '#000000',
                      cursor: 'pointer',
                      transition: 'opacity 0.15s ease',
                    }}
                    onMouseEnter={(e) => (e.target.style.opacity = '0.85')}
                    onMouseLeave={(e) => (e.target.style.opacity = '1')}
                  >
                    Rekindle
                  </button>
                </div>

                {/* Chat log preview */}
                <div
                  style={{
                    backgroundColor: 'rgba(0,0,0,0.2)',
                    borderRadius: 8,
                    padding: '10px 14px',
                    maxHeight: 120,
                    overflowY: 'auto',
                  }}
                >
                  {cf.messages.map((msg) => (
                    <div key={msg.id} style={{ marginBottom: 6 }}>
                      <span style={{ fontFamily: 'system-ui', fontSize: 12, fontWeight: 600, color: '#b8b8c8' }}>{msg.user}</span>
                      <span style={{ fontFamily: 'system-ui', fontSize: 12, color: '#8a8a9a', marginLeft: 6 }}>{msg.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
