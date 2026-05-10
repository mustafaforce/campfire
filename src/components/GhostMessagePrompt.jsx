import { useState } from 'react';
import { useWorldStore } from '../store/worldStore.js';

export default function GhostMessagePrompt() {
  const { showGhostPrompt, ghostPromptCampfireId, setGhostPrompt, setGhostMessage, user } = useWorldStore();
  const [text, setText] = useState('');

  if (!showGhostPrompt || !ghostPromptCampfireId || !user) return null;

  function handleSubmit() {
    if (text.trim()) {
      setGhostMessage(ghostPromptCampfireId, {
        id: `ghost-${Date.now()}`,
        user: user.nickname,
        text: text.trim(),
        time: Date.now(),
      });
      useWorldStore.getState().addToast('Ghost message left behind 👻', 'info');
    }
    setGhostPrompt(false, null);
  }

  function handleSkip() {
    setGhostPrompt(false, null);
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
      onClick={handleSkip}>
      <div style={{ backgroundColor: '#161622', borderRadius: 20, padding: '28px', width: 380, maxWidth: '90vw', border: '1px solid rgba(255,255,255,0.06)', boxShadow: '0 16px 48px rgba(0,0,0,0.4)' }}
        onClick={(e) => e.stopPropagation()}>
        <div style={{ fontSize: 28, textAlign: 'center', marginBottom: 8 }}>👻</div>
        <h2 style={{ margin: '0 0 4px', fontFamily: 'system-ui', fontSize: 20, fontWeight: 700, color: '#e8e8e8', textAlign: 'center' }}>Leave a Ghost Message?</h2>
        <p style={{ margin: '0 0 20px', fontFamily: 'system-ui', fontSize: 13, color: '#8a8a9a', textAlign: 'center' }}>
          Your message will appear faded above the fire until someone replies.
        </p>
        <input type="text" value={text} onChange={(e) => setText(e.target.value)}
          placeholder="Farewell, friends..."
          maxLength={100}
          autoFocus
          style={{ width: '100%', padding: '12px 14px', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, backgroundColor: '#1e1e2e', color: '#e8e8e8', fontFamily: 'system-ui', fontSize: 14, outline: 'none', marginBottom: 16 }}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(); } }} />
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={handleSkip} style={{ flex: 1, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 999, padding: '12px', fontFamily: 'system-ui', fontSize: 14, fontWeight: 500, color: '#e8e8e8', cursor: 'pointer' }}>
            Skip
          </button>
          <button onClick={handleSubmit} style={{ flex: 1, background: '#8a7fff', border: 'none', borderRadius: 999, padding: '12px', fontFamily: 'system-ui', fontSize: 14, fontWeight: 600, color: '#000', cursor: 'pointer' }}>
            Leave Ghost
          </button>
        </div>
      </div>
    </div>
  );
}
