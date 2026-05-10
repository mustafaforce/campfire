import { useState } from 'react';
import { useWorldStore } from '../store/worldStore.js';

function getHeatLevel(activity) {
  if (activity >= 0.85) return { label: '🔥🔥🔥', tag: 'Blazing', color: '#FF4500' };
  if (activity >= 0.6) return { label: '🔥🔥', tag: 'Hot', color: '#FF8C00' };
  if (activity >= 0.35) return { label: '🔥', tag: 'Warm', color: '#FFA500' };
  return { label: '✨', tag: 'Chill', color: '#8a8a9a' };
}

function getTimeSince(messages) {
  if (!messages || messages.length === 0) return 'No messages yet';
  const last = messages[messages.length - 1];
  const diff = Date.now() - (last.timestamp || Date.now());
  if (diff < 60000) return 'Active now';
  if (diff < 300000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 3600000) return `${Math.floor(diff / 3600000)}h ago`;
  return 'Quiet';
}

function HeatBar({ activity }) {
  return (
    <div style={{ width: '100%', height: 4, backgroundColor: '#f0f0f0', borderRadius: 2, overflow: 'hidden' }}>
      <div
        style={{
          width: `${activity * 100}%`,
          height: '100%',
          borderRadius: 2,
          background: activity >= 0.85
            ? 'linear-gradient(90deg, #FF8C00, #FF4500)'
            : activity >= 0.6
              ? 'linear-gradient(90deg, #FFA500, #FF8C00)'
              : activity >= 0.35
                ? 'linear-gradient(90deg, #FFD700, #FFA500)'
                : '#d4d4d4',
          transition: 'width 0.3s ease',
        }}
      />
    </div>
  );
}

export default function TrendingPanel() {
  const { showTrending, setShowTrending, campfires, animateToCampfire } = useWorldStore();
  const [sortBy, setSortBy] = useState('activity'); // activity | participants | recent

  if (!showTrending) return null;

  const sorted = [...campfires].sort((a, b) => {
    if (sortBy === 'activity') return b.activity - a.activity;
    if (sortBy === 'participants') return b.participants - a.participants;
    // recent: by last message timestamp
    const aLast = a.messages?.length ? a.messages[a.messages.length - 1].timestamp || 0 : 0;
    const bLast = b.messages?.length ? b.messages[b.messages.length - 1].timestamp || 0 : 0;
    return bLast - aLast;
  });

  function handleJump(id) {
    setShowTrending(false);
    animateToCampfire(id);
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
      onClick={() => setShowTrending(false)}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: 16,
          padding: '28px 24px',
          width: 480,
          maxWidth: '92vw',
          maxHeight: '80vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'rgba(0, 0, 0, 0.16) 0px 8px 32px 0px',
          animation: 'fadeInUp 0.3s ease',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <h2 style={{ margin: 0, fontFamily: 'system-ui', fontSize: 22, fontWeight: 700, color: '#000000' }}>
              🔥 Trending Now
            </h2>
            <p style={{ margin: '4px 0 0', fontFamily: 'system-ui', fontSize: 13, color: '#8a8a9a' }}>
              {campfires.length} fires burning · {campfires.reduce((s, c) => s + c.participants, 0)} people chatting
            </p>
          </div>
          <button
            onClick={() => setShowTrending(false)}
            style={{ background: 'none', border: 'none', fontSize: 24, color: '#afafaf', cursor: 'pointer', padding: '4px' }}
          >
            &times;
          </button>
        </div>

        {/* Sort tabs */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
          {[
            { key: 'activity', label: '🔥 Hottest' },
            { key: 'participants', label: '👥 Most People' },
            { key: 'recent', label: '⚡ Most Recent' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setSortBy(tab.key)}
              style={{
                padding: '6px 14px',
                borderRadius: 999,
                border: 'none',
                background: sortBy === tab.key ? '#000000' : '#f3f3f3',
                color: sortBy === tab.key ? '#ffffff' : '#4b4b4b',
                fontFamily: 'system-ui',
                fontSize: 13,
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* List */}
        <div style={{ overflowY: 'auto', flex: 1 }}>
          {sorted.map((cf, i) => {
            const heat = getHeatLevel(cf.activity);
            const lastActivity = getTimeSince(cf.messages);
            return (
              <button
                key={cf.id}
                onClick={() => handleJump(cf.id)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '14px 16px',
                  backgroundColor: i === 0 ? '#FFFAF0' : '#ffffff',
                  border: i === 0 ? '1px solid #FFE4B5' : '1px solid #f3f3f3',
                  borderRadius: 12,
                  cursor: 'pointer',
                  marginBottom: 8,
                  textAlign: 'left',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f8f8f8';
                  e.currentTarget.style.transform = 'translateX(2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = i === 0 ? '#FFFAF0' : '#ffffff';
                  e.currentTarget.style.transform = 'translateX(0)';
                }}
              >
                {/* Rank */}
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  backgroundColor: i === 0 ? '#FF4500' : i === 1 ? '#FF8C00' : i === 2 ? '#FFA500' : '#e8e8e8',
                  color: i < 3 ? '#ffffff' : '#8a8a9a',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'system-ui', fontSize: 12, fontWeight: 700, flexShrink: 0,
                }}>
                  {i + 1}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{ fontFamily: 'system-ui', fontSize: 14, fontWeight: 600, color: '#000000', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {cf.name}
                    </span>
                    <span style={{ fontFamily: 'system-ui', fontSize: 11, fontWeight: 500, color: heat.color, flexShrink: 0 }}>
                      {heat.tag}
                    </span>
                  </div>
                  <HeatBar activity={cf.activity} />
                  <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
                    <span style={{ fontFamily: 'system-ui', fontSize: 11, color: '#8a8a9a' }}>
                      👥 {cf.participants}
                    </span>
                    <span style={{ fontFamily: 'system-ui', fontSize: 11, color: '#8a8a9a' }}>
                      💬 {cf.messages?.length || 0} msgs
                    </span>
                    <span style={{ fontFamily: 'system-ui', fontSize: 11, color: '#8a8a9a' }}>
                      {lastActivity}
                    </span>
                  </div>
                </div>

                {/* Heat emoji */}
                <span style={{ fontSize: 18, flexShrink: 0 }}>{heat.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
