import { useState, useRef, useCallback } from 'react';

// ─── Data ────────────────────────────────────────────────────────────────────

const TRUTHS = [
  "What's your most unpopular opinion?",
  "What's the last lie you told?",
  "What's your guilty pleasure?",
  "What's the most embarrassing thing on your phone?",
  "What's a secret talent you have?",
];

const DARES = [
  "Change your status to 'in my feels' for 5 minutes",
  "Send a voice note singing",
  "Use only emojis for the next 3 messages",
  "Compliment everyone at this fire",
  "Share your last screenshot",
];

const WYR_PRESETS = [
  ["Never use social media again", "Never watch another movie"],
  ["Be famous but hated", "Unknown but loved"],
  ["Read minds", "Be invisible"],
  ["Live in the past", "Live in the future"],
  ["Always be cold", "Always be hot"],
];

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    zIndex: 500,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    backdropFilter: 'blur(6px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    animation: 'fadeIn 0.2s ease',
  },
  modal: {
    backgroundColor: '#161622',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 20,
    padding: '24px',
    width: '90vw',
    maxWidth: 420,
    maxHeight: '80vh',
    overflowY: 'auto',
    boxShadow: 'rgba(0, 0, 0, 0.5) 0px 16px 48px',
    animation: 'fadeInUp 0.3s ease',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontFamily: 'system-ui',
    fontSize: 18,
    fontWeight: 700,
    color: '#e8e8e8',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: '#8a8a9a',
    fontSize: 22,
    cursor: 'pointer',
    padding: 4,
  },
  tabRow: {
    display: 'flex',
    gap: 6,
    marginBottom: 20,
  },
  tab: (active) => ({
    flex: 1,
    padding: '10px 8px',
    borderRadius: 10,
    border: 'none',
    fontFamily: 'system-ui',
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background 0.15s ease, color 0.15s ease',
    backgroundColor: active ? '#ff8c00' : '#1e1e2e',
    color: active ? '#000' : '#8a8a9a',
  }),
  btn: (variant) => ({
    padding: '10px 20px',
    borderRadius: 999,
    border: 'none',
    fontFamily: 'system-ui',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'opacity 0.15s ease',
    backgroundColor: variant === 'primary' ? '#ff8c00' : '#1e1e2e',
    color: variant === 'primary' ? '#000' : '#e8e8e8',
  }),
  card: {
    backgroundColor: '#1e1e2e',
    borderRadius: 14,
    padding: '20px',
    textAlign: 'center',
  },
  label: {
    fontFamily: 'system-ui',
    fontSize: 12,
    color: '#8a8a9a',
    marginBottom: 8,
  },
  prompt: {
    fontFamily: 'system-ui',
    fontSize: 15,
    fontWeight: 500,
    color: '#e8e8e8',
    lineHeight: 1.5,
  },
};

// ─── Truth or Dare ───────────────────────────────────────────────────────────

function TruthOrDare() {
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null); // { type, prompt }
  const spinTimeout = useRef(null);

  const spin = useCallback(() => {
    setSpinning(true);
    setResult(null);

    // Simulate spinning for 1.5s
    if (spinTimeout.current) clearTimeout(spinTimeout.current);
    spinTimeout.current = setTimeout(() => {
      const isTruth = Math.random() > 0.5;
      const list = isTruth ? TRUTHS : DARES;
      const prompt = list[Math.floor(Math.random() * list.length)];
      setResult({ type: isTruth ? 'Truth' : 'Dare', prompt });
      setSpinning(false);
    }, 1500);
  }, []);

  return (
    <div>
      {/* Wheel visualization */}
      <div style={{ ...styles.card, marginBottom: 16 }}>
        <div
          style={{
            width: 120,
            height: 120,
            margin: '0 auto 16px',
            borderRadius: '50%',
            background: spinning
              ? 'conic-gradient(#ff8c00, #4a9eff, #ff8c00, #4a9eff, #ff8c00)'
              : 'conic-gradient(#ff8c00 0deg 180deg, #4a9eff 180deg 360deg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: spinning ? 'none' : 'transform 0.3s ease',
            animation: spinning ? 'spin 0.3s linear infinite' : 'none',
            boxShadow: '0 0 20px rgba(255, 140, 0, 0.3)',
          }}
        >
          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              backgroundColor: '#161622',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'system-ui',
              fontSize: 13,
              fontWeight: 700,
              color: '#e8e8e8',
            }}
          >
            {spinning ? '...' : result ? result.type : '?'}
          </div>
        </div>

        {result && (
          <div style={{ animation: 'fadeInUp 0.3s ease' }}>
            <div style={styles.label}>{result.type === 'Truth' ? '🤔 Truth' : '🎯 Dare'}</div>
            <div style={styles.prompt}>{result.prompt}</div>
          </div>
        )}

        {!result && !spinning && (
          <div style={{ ...styles.label, marginBottom: 0 }}>Spin the wheel to get a truth or dare!</div>
        )}
      </div>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
        <button onClick={spin} disabled={spinning} style={{ ...styles.btn('primary'), opacity: spinning ? 0.6 : 1 }}>
          {result ? 'Spin Again' : 'Spin'}
        </button>
        {result && (
          <button onClick={() => setResult(null)} style={styles.btn('secondary')}>
            Done
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Would You Rather ────────────────────────────────────────────────────────

// The game is local to this browser, so the other votes are made up.
function simulateVotes(choice) {
  const others = Math.floor(Math.random() * 8) + 2;
  const first = Math.floor(Math.random() * others);
  const votes = [first, others - first];
  votes[choice] += 1;
  return votes;
}

function WouldYouRather() {
  const [index, setIndex] = useState(0);
  const [voted, setVoted] = useState(null); // 0 or 1
  const [votes, setVotes] = useState([0, 0]);

  const pair = WYR_PRESETS[index];

  const handleVote = (choice) => {
    if (voted !== null) return;
    setVotes(simulateVotes(choice));
    setVoted(choice);
  };

  const nextQuestion = () => {
    setIndex((i) => (i + 1) % WYR_PRESETS.length);
    setVoted(null);
    setVotes([0, 0]);
  };

  const total = votes[0] + votes[1];
  const pct0 = total > 0 ? Math.round((votes[0] / total) * 100) : 50;
  const pct1 = total > 0 ? Math.round((votes[1] / total) * 100) : 50;

  return (
    <div>
      <div style={styles.label}>Would you rather...</div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
        {pair.map((option, i) => (
          <button
            key={i}
            onClick={() => handleVote(i)}
            style={{
              padding: '14px 16px',
              borderRadius: 12,
              border: voted === i ? '2px solid #ff8c00' : '1px solid rgba(255,255,255,0.08)',
              backgroundColor: '#1e1e2e',
              color: '#e8e8e8',
              fontFamily: 'system-ui',
              fontSize: 14,
              fontWeight: 500,
              cursor: voted !== null ? 'default' : 'pointer',
              textAlign: 'left',
              transition: 'border-color 0.15s ease, transform 0.1s ease',
              transform: voted === i ? 'scale(1.02)' : 'scale(1)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {voted !== null && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: i === 0
                    ? 'rgba(255, 140, 0, 0.1)'
                    : 'rgba(74, 158, 255, 0.1)',
                  width: `${i === 0 ? pct0 : pct1}%`,
                  transition: 'width 0.5s ease',
                  borderRadius: 12,
                }}
              />
            )}
            <span style={{ position: 'relative', zIndex: 1 }}>
              {option}
              {voted !== null && (
                <span style={{ marginLeft: 8, fontSize: 12, color: '#ff8c00', fontWeight: 700 }}>
                  {i === 0 ? pct0 : pct1}%
                </span>
              )}
            </span>
          </button>
        ))}
      </div>

      {voted !== null && (
        <div style={{ textAlign: 'center', animation: 'fadeInUp 0.3s ease' }}>
          <div style={{ ...styles.label, marginBottom: 12 }}>{total} votes total</div>
          <button onClick={nextQuestion} style={styles.btn('primary')}>
            Next Question
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Hot Takes Poll ──────────────────────────────────────────────────────────

function HotTakesPoll() {
  const [statement, setStatement] = useState('');
  const [activePoll, setActivePoll] = useState(null);
  const [userVote, setUserVote] = useState(null);

  const createPoll = () => {
    if (!statement.trim()) return;
    // Start with some mock votes
    const mockAgree = Math.floor(Math.random() * 5) + 1;
    const mockDisagree = Math.floor(Math.random() * 5) + 1;
    setActivePoll({ statement: statement.trim(), agree: mockAgree, disagree: mockDisagree });
    setStatement('');
    setUserVote(null);
  };

  const vote = (type) => {
    if (userVote || !activePoll) return;
    setUserVote(type);
    setActivePoll((prev) => ({
      ...prev,
      [type]: prev[type] + 1,
    }));
  };

  const total = activePoll ? activePoll.agree + activePoll.disagree : 0;
  const pctAgree = total > 0 ? Math.round((activePoll.agree / total) * 100) : 0;

  return (
    <div>
      {!activePoll ? (
        <div>
          <div style={styles.label}>Drop a hot take for the fire to vote on</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              value={statement}
              onChange={(e) => setStatement(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') createPoll(); }}
              placeholder="Type your hot take..."
              style={{
                flex: 1,
                padding: '10px 14px',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 10,
                backgroundColor: '#1e1e2e',
                color: '#e8e8e8',
                fontFamily: 'system-ui',
                fontSize: 14,
                outline: 'none',
              }}
            />
            <button onClick={createPoll} style={styles.btn('primary')}>
              Post
            </button>
          </div>
        </div>
      ) : (
        <div style={{ ...styles.card, animation: 'fadeInUp 0.3s ease' }}>
          <div style={{ ...styles.prompt, marginBottom: 16 }}>"{activePoll.statement}"</div>

          {/* Vote buttons */}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 16 }}>
            <button
              onClick={() => vote('agree')}
              style={{
                padding: '12px 24px',
                borderRadius: 12,
                border: userVote === 'agree' ? '2px solid #ff8c00' : '1px solid rgba(255,255,255,0.08)',
                backgroundColor: userVote === 'agree' ? 'rgba(255, 140, 0, 0.15)' : '#262636',
                fontSize: 20,
                cursor: userVote ? 'default' : 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <span role="img" aria-label="agree">🔥</span>
            </button>
            <button
              onClick={() => vote('disagree')}
              style={{
                padding: '12px 24px',
                borderRadius: 12,
                border: userVote === 'disagree' ? '2px solid #4a9eff' : '1px solid rgba(255,255,255,0.08)',
                backgroundColor: userVote === 'disagree' ? 'rgba(74, 158, 255, 0.15)' : '#262636',
                fontSize: 20,
                cursor: userVote ? 'default' : 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <span role="img" aria-label="disagree">🧊</span>
            </button>
          </div>

          {/* Results bar */}
          {userVote && (
            <div style={{ animation: 'fadeInUp 0.3s ease' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontFamily: 'system-ui', fontSize: 12, color: '#ff8c00' }}>🔥 {pctAgree}%</span>
                <span style={{ fontFamily: 'system-ui', fontSize: 12, color: '#4a9eff' }}>🧊 {100 - pctAgree}%</span>
              </div>
              <div style={{ height: 8, borderRadius: 4, backgroundColor: '#262636', overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    width: `${pctAgree}%`,
                    background: 'linear-gradient(90deg, #ff8c00, #ff6b00)',
                    borderRadius: 4,
                    transition: 'width 0.5s ease',
                  }}
                />
              </div>
              <div style={{ ...styles.label, marginTop: 8, marginBottom: 0 }}>{total} votes</div>
            </div>
          )}

          <button
            onClick={() => { setActivePoll(null); setUserVote(null); }}
            style={{ ...styles.btn('secondary'), marginTop: 16 }}
          >
            New Hot Take
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Main MiniGames Panel ────────────────────────────────────────────────────

const TABS = [
  { id: 'tod', label: '🎡 Truth or Dare' },
  { id: 'wyr', label: '🤔 Would You Rather' },
  { id: 'hot', label: '🔥 Hot Takes' },
];

export default function MiniGames({ onClose }) {
  const [activeTab, setActiveTab] = useState('tod');

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <span style={styles.title}>Mini Games</span>
          <button onClick={onClose} style={styles.closeBtn}>&times;</button>
        </div>

        <div style={styles.tabRow}>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={styles.tab(activeTab === tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'tod' && <TruthOrDare />}
        {activeTab === 'wyr' && <WouldYouRather />}
        {activeTab === 'hot' && <HotTakesPoll />}
      </div>

      {/* Inline keyframes for spin animation */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

// ─── Trigger Button ──────────────────────────────────────────────────────────

export function MiniGameButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      title="Mini Games"
      style={{
        background: 'none',
        border: 'none',
        fontSize: 20,
        cursor: 'pointer',
        padding: '6px 8px',
        borderRadius: 8,
        transition: 'background 0.15s ease, transform 0.1s ease',
        lineHeight: 1,
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,140,0,0.12)'; e.currentTarget.style.transform = 'scale(1.15)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = 'none'; e.currentTarget.style.transform = 'scale(1)'; }}
    >
      🎮
    </button>
  );
}
