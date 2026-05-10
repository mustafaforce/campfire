import { useState, useRef, useEffect, useCallback } from 'react';
import { useWorldStore } from '../store/worldStore.js';

export default function ChatPanel() {
  const { campfires, selectedCampfireId, addMessage, zoomOut } = useWorldStore();
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);
  const msgIdRef = useRef(0);

  const campfire = campfires.find((cf) => cf.id === selectedCampfireId);

  const handleSend = useCallback(() => {
    if (!inputValue.trim() || !campfire) return;
    msgIdRef.current += 1;
    addMessage(campfire.id, {
      id: `msg-${msgIdRef.current}`,
      user: 'You',
      text: inputValue.trim(),
      time: Date.now(),
    });
    setInputValue('');
  }, [inputValue, campfire, addMessage]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }, [handleSend]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [campfire?.messages]);

  if (!campfire) return null;

  function formatTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        width: 360,
        maxHeight: '70vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#ffffff',
        borderRadius: 12,
        boxShadow: 'rgba(0, 0, 0, 0.16) 0px 4px 24px 0px',
        zIndex: 100,
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 20px',
          borderBottom: '1px solid #efefef',
        }}
      >
        <div>
          <h3
            style={{
              margin: 0,
              fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
              fontSize: 18,
              fontWeight: 700,
              color: '#000000',
              lineHeight: 1.33,
            }}
          >
            {campfire.name}
          </h3>
          <span
            style={{
              fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
              fontSize: 13,
              fontWeight: 400,
              color: '#afafaf',
            }}
          >
            {campfire.participants} around the fire
          </span>
        </div>
        <button
          onClick={zoomOut}
          style={{
            background: '#efefef',
            border: 'none',
            borderRadius: 999,
            padding: '8px 14px',
            fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
            fontSize: 13,
            fontWeight: 500,
            color: '#000000',
            cursor: 'pointer',
            transition: 'background 0.15s ease',
          }}
          onMouseEnter={(e) => (e.target.style.background = '#e2e2e2')}
          onMouseLeave={(e) => (e.target.style.background = '#efefef')}
        >
          Leave
        </button>
      </div>

      {/* Messages */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '16px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        {campfire.messages.map((msg) => (
          <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span
                style={{
                  fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#000000',
                }}
              >
                {msg.user}
              </span>
              <span
                style={{
                  fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                  fontSize: 11,
                  fontWeight: 400,
                  color: '#afafaf',
                }}
              >
                {formatTime(msg.time)}
              </span>
            </div>
            <p
              style={{
                margin: 0,
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 14,
                fontWeight: 400,
                color: '#4b4b4b',
                lineHeight: 1.5,
              }}
            >
              {msg.text}
            </p>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div
        style={{
          padding: '12px 20px 16px',
          borderTop: '1px solid #efefef',
          display: 'flex',
          gap: 8,
          alignItems: 'center',
        }}
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Say something..."
          style={{
            flex: 1,
            padding: '10px 14px',
            border: '1px solid #000000',
            borderRadius: 8,
            fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
            fontSize: 14,
            fontWeight: 400,
            color: '#000000',
            backgroundColor: '#ffffff',
            outline: 'none',
          }}
        />
        <button
          onClick={handleSend}
          style={{
            background: '#000000',
            border: 'none',
            borderRadius: 999,
            padding: '10px 16px',
            fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
            fontSize: 14,
            fontWeight: 500,
            color: '#ffffff',
            cursor: 'pointer',
            transition: 'opacity 0.15s ease',
          }}
          onMouseEnter={(e) => (e.target.style.opacity = '0.8')}
          onMouseLeave={(e) => (e.target.style.opacity = '1')}
        >
          Send
        </button>
      </div>
    </div>
  );
}
