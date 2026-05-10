import { useState } from 'react';
import { useWorldStore } from '../store/worldStore.js';

export default function RitualModePanel() {
  const { ritualMode, submitRitualMessage, endRitual, selectedCampfireId, campfires } = useWorldStore();
  const [input, setInput] = useState('');

  if (!ritualMode || !selectedCampfireId) return null;

  const cf = campfires.find(c => c.id === selectedCampfireId);
  if (!cf) return null;

  function handleSubmit() {
    if (!input.trim()) return;
    submitRitualMessage(selectedCampfireId, input.trim());
    setInput('');
  }

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 100,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 160,
        backgroundColor: '#161622',
        border: '1px solid rgba(255,140,0,0.3)',
        borderRadius: 16,
        padding: '16px 20px',
        minWidth: 320,
        maxWidth: '90vw',
        boxShadow: 'rgba(255,140,0,0.1) 0px 0px 24px',
        animation: 'fadeInUp 0.3s ease',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span style={{ fontFamily: 'system-ui', fontSize: 14, fontWeight: 600, color: '#ff8c00' }}>
          {ritualMode === 'story-circle' ? '📖 Story Circle' : '💥 Spark Round'}
        </span>
        <button
          onClick={endRitual}
          style={{ background: 'none', border: 'none', color: '#8a8a9a', cursor: 'pointer', fontSize: 18 }}
        >
          &times;
        </button>
      </div>
      <div style={{ fontFamily: 'system-ui', fontSize: 12, color: '#8a8a9a', marginBottom: 10 }}>
        {ritualMode === 'story-circle' ? 'One speaker at a time. Pass the story.' : 'Everyone submits silently. All revealed at once.'}
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(); } }}
          placeholder={ritualMode === 'story-circle' ? 'Continue the story...' : 'Your secret message...'}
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
        <button
          onClick={handleSubmit}
          style={{
            background: '#ff8c00',
            border: 'none',
            borderRadius: 999,
            padding: '10px 20px',
            fontFamily: 'system-ui',
            fontSize: 13,
            fontWeight: 600,
            color: '#000',
            cursor: 'pointer',
          }}
        >
          {ritualMode === 'story-circle' ? 'Pass' : 'Submit'}
        </button>
      </div>
    </div>
  );
}
