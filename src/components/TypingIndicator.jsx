import { useState, useEffect, useRef } from 'react';
import { useWorldStore } from '../store/worldStore.js';

const EMPTY = [];

export default function TypingIndicator({ campfireId }) {
  const typingUsers = useWorldStore((s) => s.typingUsers[campfireId]) || EMPTY;
  const [active, setActive] = useState([]);
  const intervalRef = useRef(null);

  useEffect(() => {
    // Update active list when typingUsers changes, filtering stale entries
    const update = () => {
      const now = Date.now();
      const filtered = typingUsers.filter(t => now - t.time < 3000);
      setActive(filtered);
    };
    update();
    // Refresh every second to expire stale entries
    intervalRef.current = setInterval(update, 1000);
    return () => clearInterval(intervalRef.current);
  }, [typingUsers]);

  if (active.length === 0) return null;

  const names = active.map(t => t.nickname);
  const text = names.length === 1
    ? `${names[0]} is typing`
    : names.length === 2
      ? `${names[0]} and ${names[1]} are typing`
      : `${names[0]} and ${names.length - 1} others are typing`;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0' }}>
      <div style={{ display: 'flex', gap: 3, alignItems: 'center' }}>
        <span style={{ width: 5, height: 5, borderRadius: '50%', backgroundColor: '#8a8a9a', animation: 'typingBounce 1.2s infinite 0s' }} />
        <span style={{ width: 5, height: 5, borderRadius: '50%', backgroundColor: '#8a8a9a', animation: 'typingBounce 1.2s infinite 0.2s' }} />
        <span style={{ width: 5, height: 5, borderRadius: '50%', backgroundColor: '#8a8a9a', animation: 'typingBounce 1.2s infinite 0.4s' }} />
      </div>
      <span style={{ fontFamily: 'system-ui', fontSize: 11, color: '#8a8a9a', fontStyle: 'italic' }}>
        {text}
      </span>
    </div>
  );
}
