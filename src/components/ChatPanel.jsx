import { useState, useRef, useEffect, useCallback } from 'react';
import { useWorldStore } from '../store/worldStore.js';

// Small canvas fire preview for the enlarged chat left sidebar
function FirePreview({ activity, participantCount }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function drawFire(time) {
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h * 0.75;
      const size = Math.min(w, h) * 0.35 * activity;
      const t = time / 1000;

      ctx.clearRect(0, 0, w, h);

      // Dark background for the preview
      ctx.fillStyle = '#0d0d1a';
      ctx.fillRect(0, 0, w, h);

      // Ambient glow
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 4);
      glow.addColorStop(0, `rgba(255, 140, 0, ${0.15 * activity})`);
      glow.addColorStop(0.5, `rgba(255, 80, 0, ${0.08 * activity})`);
      glow.addColorStop(1, 'rgba(255, 40, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 4, 0, Math.PI * 2);
      ctx.fill();

      // Draw 3 flame layers
      for (let i = 0; i < 3; i++) {
        const flicker = Math.sin(t * 3 + i * 2) * 0.15 + 1;
        const sway = Math.sin(t * 2 + i) * size * 0.1;
        const fsize = size * (i === 0 ? 1 : 0.7);
        const segments = 8;

        ctx.save();
        ctx.translate(cx + sway, cy);
        ctx.beginPath();
        ctx.moveTo(-fsize * 0.3, 0);

        for (let j = 0; j <= segments; j++) {
          const tt = j / segments;
          const px = -fsize * 0.3 * (1 - tt) + sway * tt * 0.5;
          const py = -fsize * tt * flicker;
          const wave = Math.sin(t * 4 + i * 3 + tt * 5) * fsize * 0.08 * (1 - tt);
          ctx.lineTo(px + wave, py);
        }

        const tipX = sway * 0.3 + Math.sin(t * 5 + i) * fsize * 0.05;
        const tipY = -fsize * flicker * (0.9 + Math.sin(t * 3 + i * 2) * 0.1);
        ctx.lineTo(tipX, tipY);

        for (let j = segments; j >= 0; j--) {
          const tt = j / segments;
          const px = fsize * 0.3 * (1 - tt) + sway * tt * 0.5;
          const py = -fsize * tt * flicker;
          const wave = Math.sin(t * 4 + i * 3 + tt * 5 + Math.PI) * fsize * 0.08 * (1 - tt);
          ctx.lineTo(px + wave, py);
        }
        ctx.closePath();

        const grad = ctx.createRadialGradient(0, -fsize * 0.3, 0, 0, -fsize * 0.3, fsize);
        const alpha = 0.7 + activity * 0.3;
        grad.addColorStop(0, `rgba(255, 255, 220, ${alpha})`);
        grad.addColorStop(0.15, `rgba(255, 240, 100, ${alpha})`);
        grad.addColorStop(0.4, `rgba(255, 180, 50, ${alpha * 0.9})`);
        grad.addColorStop(0.7, `rgba(255, 100, 20, ${alpha * 0.6})`);
        grad.addColorStop(1, `rgba(255, 50, 0, ${alpha * 0.2})`);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      }

      // Inner bright core
      const core = ctx.createRadialGradient(cx, cy - size * 0.3, 0, cx, cy - size * 0.3, size * 0.5);
      core.addColorStop(0, `rgba(255, 255, 200, ${0.6 + Math.sin(t * 6) * 0.15})`);
      core.addColorStop(0.5, 'rgba(255, 220, 100, 0.3)');
      core.addColorStop(1, 'rgba(255, 180, 50, 0)');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(cx, cy - size * 0.3, size * 0.5, 0, Math.PI * 2);
      ctx.fill();

      animRef.current = requestAnimationFrame(drawFire);
    }

    animRef.current = requestAnimationFrame(drawFire);
    return () => cancelAnimationFrame(animRef.current);
  }, [activity]);

  return (
    <div style={{ position: 'relative', width: '100%', aspectRatio: '1' }}>
      <canvas
        ref={canvasRef}
        width={320}
        height={240}
        style={{
          width: '100%',
          height: 'auto',
          borderRadius: 16,
          display: 'block',
        }}
      />
      {/* Participant badge overlay */}
      <div
        style={{
          position: 'absolute',
          bottom: 12,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '6px 14px',
          backgroundColor: 'rgba(13, 13, 26, 0.85)',
          backdropFilter: 'blur(8px)',
          borderRadius: 999,
          border: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <span style={{ fontSize: 14 }}>🔥</span>
        <span
          style={{
            fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
            fontSize: 13,
            fontWeight: 600,
            color: '#e8e8e8',
          }}
        >
          {participantCount} around
        </span>
      </div>
    </div>
  );
}

export default function ChatPanel() {
  const { campfires, selectedCampfireId, addMessage, zoomOut, enlargedChat, setEnlargedChat, user } = useWorldStore();
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);
  const msgIdRef = useRef(0);

  const campfire = campfires.find((cf) => cf.id === selectedCampfireId);

  const handleSend = useCallback(() => {
    if (!inputValue.trim() || !campfire) return;
    msgIdRef.current += 1;
    addMessage(campfire.id, {
      id: `msg-${msgIdRef.current}`,
      user: user?.nickname || 'You',
      text: inputValue.trim(),
      time: Date.now(),
    });
    setInputValue('');
  }, [inputValue, campfire, addMessage, user]);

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

  const DARK_BG = '#0d0d1a';
  const DARK_CARD = '#161622';
  const BORDER = 'rgba(255, 255, 255, 0.06)';
  const TEXT_PRIMARY = '#e8e8e8';
  const TEXT_SECONDARY = '#8a8a9a';
  const ACCENT = '#ff8c00';
  const INPUT_BG = '#1e1e2e';

  // Enlarged chat view — dark theme
  if (enlargedChat) {
    return (
      <div
        style={{
          position: 'fixed',
          top: 60,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 150,
          display: 'flex',
          backgroundColor: DARK_BG,
          animation: 'fadeIn 0.25s ease',
        }}
      >
        {/* Left sidebar */}
        <div
          style={{
            width: 340,
            minWidth: 280,
            borderRight: `1px solid ${BORDER}`,
            display: 'flex',
            flexDirection: 'column',
            padding: '24px',
            backgroundColor: DARK_CARD,
            gap: 20,
          }}
        >
          {/* Fire animation preview */}
          <FirePreview activity={campfire.activity} participantCount={campfire.participants} />

          {/* Topic info */}
          <div>
            <h2
              style={{
                margin: '0 0 6px',
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 22,
                fontWeight: 700,
                color: TEXT_PRIMARY,
                lineHeight: 1.3,
              }}
            >
              {campfire.name}
            </h2>
            {campfire.description && (
              <p
                style={{
                  fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                  fontSize: 14,
                  color: TEXT_SECONDARY,
                  lineHeight: 1.5,
                  margin: 0,
                }}
              >
                {campfire.description}
              </p>
            )}
          </div>

          {/* Activity meter */}
          <div
            style={{
              padding: '14px 16px',
              backgroundColor: 'rgba(255, 140, 0, 0.08)',
              borderRadius: 12,
              border: '1px solid rgba(255, 140, 0, 0.15)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 8,
              }}
            >
              <span
                style={{
                  fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                  fontSize: 12,
                  fontWeight: 600,
                  color: ACCENT,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}
              >
                Fire Activity
              </span>
              <span
                style={{
                  fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                  fontSize: 12,
                  fontWeight: 600,
                  color: ACCENT,
                }}
              >
                {Math.round(campfire.activity * 100)}%
              </span>
            </div>
            <div
              style={{
                height: 4,
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
                borderRadius: 2,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${campfire.activity * 100}%`,
                  backgroundColor: ACCENT,
                  borderRadius: 2,
                  transition: 'width 0.5s ease',
                }}
              />
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: 'flex', gap: 12 }}>
            <div
              style={{
                flex: 1,
                padding: '12px 14px',
                backgroundColor: 'rgba(255,255,255,0.03)',
                borderRadius: 10,
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                  fontSize: 20,
                  fontWeight: 700,
                  color: TEXT_PRIMARY,
                }}
              >
                {campfire.participants}
              </div>
              <div
                style={{
                  fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                  fontSize: 11,
                  fontWeight: 500,
                  color: TEXT_SECONDARY,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}
              >
                People
              </div>
            </div>
            <div
              style={{
                flex: 1,
                padding: '12px 14px',
                backgroundColor: 'rgba(255,255,255,0.03)',
                borderRadius: 10,
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                  fontSize: 20,
                  fontWeight: 700,
                  color: TEXT_PRIMARY,
                }}
              >
                {campfire.messages.length}
              </div>
              <div
                style={{
                  fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                  fontSize: 11,
                  fontWeight: 500,
                  color: TEXT_SECONDARY,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}
              >
                Messages
              </div>
            </div>
          </div>

          {/* Spacer */}
          <div style={{ flex: 1 }} />

          {/* Actions */}
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={() => setEnlargedChat(false)}
              style={{
                flex: 1,
                background: 'rgba(255, 255, 255, 0.06)',
                border: `1px solid ${BORDER}`,
                borderRadius: 999,
                padding: '12px 20px',
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 14,
                fontWeight: 500,
                color: TEXT_PRIMARY,
                cursor: 'pointer',
                transition: 'background 0.15s ease',
              }}
              onMouseEnter={(e) => (e.target.style.background = 'rgba(255, 255, 255, 0.1)')}
              onMouseLeave={(e) => (e.target.style.background = 'rgba(255, 255, 255, 0.06)')}
            >
              Minimize
            </button>
            <button
              onClick={zoomOut}
              style={{
                flex: 1,
                background: ACCENT,
                border: 'none',
                borderRadius: 999,
                padding: '12px 20px',
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 14,
                fontWeight: 500,
                color: '#000000',
                cursor: 'pointer',
                transition: 'opacity 0.15s ease',
              }}
              onMouseEnter={(e) => (e.target.style.opacity = '0.85')}
              onMouseLeave={(e) => (e.target.style.opacity = '1')}
            >
              Leave
            </button>
          </div>
        </div>

        {/* Right chat area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: DARK_BG }}>
          {/* Messages */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '24px 32px',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            {campfire.messages.map((msg) => (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  maxWidth: '80%',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                  <span
                    style={{
                      fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                      fontSize: 14,
                      fontWeight: 600,
                      color: TEXT_PRIMARY,
                    }}
                  >
                    {msg.user}
                  </span>
                  <span
                    style={{
                      fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                      fontSize: 11,
                      fontWeight: 400,
                      color: TEXT_SECONDARY,
                    }}
                  >
                    {formatTime(msg.time)}
                  </span>
                </div>
                <p
                  style={{
                    margin: 0,
                    fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                    fontSize: 15,
                    fontWeight: 400,
                    color: '#b8b8c8',
                    lineHeight: 1.6,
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
              padding: '20px 32px 24px',
              borderTop: `1px solid ${BORDER}`,
              display: 'flex',
              gap: 12,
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
                padding: '14px 18px',
                border: `1px solid ${BORDER}`,
                borderRadius: 12,
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 15,
                fontWeight: 400,
                color: TEXT_PRIMARY,
                backgroundColor: INPUT_BG,
                outline: 'none',
                transition: 'border-color 0.15s ease',
              }}
              onFocus={(e) => (e.target.style.borderColor = 'rgba(255, 140, 0, 0.4)')}
              onBlur={(e) => (e.target.style.borderColor = BORDER)}
            />
            <button
              onClick={handleSend}
              style={{
                background: ACCENT,
                border: 'none',
                borderRadius: 999,
                padding: '14px 28px',
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 14,
                fontWeight: 600,
                color: '#000000',
                cursor: 'pointer',
                transition: 'opacity 0.15s ease',
                flexShrink: 0,
              }}
              onMouseEnter={(e) => (e.target.style.opacity = '0.85')}
              onMouseLeave={(e) => (e.target.style.opacity = '1')}
            >
              Send
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Mini chat panel (default) — also modernized with dark tint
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
        backgroundColor: DARK_CARD,
        borderRadius: 16,
        boxShadow: 'rgba(0, 0, 0, 0.4) 0px 8px 32px 0px',
        border: `1px solid ${BORDER}`,
        zIndex: 100,
        overflow: 'hidden',
        animation: 'fadeInUp 0.3s ease',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 20px',
          borderBottom: `1px solid ${BORDER}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: campfire.activity > 0.5 ? '#22c55e' : '#f59e0b',
              boxShadow: `0 0 8px ${campfire.activity > 0.5 ? 'rgba(34,197,94,0.4)' : 'rgba(245,158,11,0.4)'}`,
            }}
          />
          <div>
            <h3
              style={{
                margin: 0,
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 15,
                fontWeight: 700,
                color: TEXT_PRIMARY,
                lineHeight: 1.33,
              }}
            >
              {campfire.name}
            </h3>
            <span
              style={{
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 11,
                fontWeight: 400,
                color: TEXT_SECONDARY,
              }}
            >
              {campfire.participants} around the fire
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          <button
            onClick={() => setEnlargedChat(true)}
            title="Expand"
            style={{
              background: 'none',
              border: 'none',
              fontSize: 16,
              color: TEXT_SECONDARY,
              cursor: 'pointer',
              padding: '6px 8px',
              lineHeight: 1,
              borderRadius: 6,
              transition: 'background 0.15s ease',
            }}
            onMouseEnter={(e) => (e.target.style.background = 'rgba(255,255,255,0.06)')}
            onMouseLeave={(e) => (e.target.style.background = 'transparent')}
          >
            ↗
          </button>
          <button
            onClick={zoomOut}
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: 'none',
              borderRadius: 999,
              padding: '6px 14px',
              fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
              fontSize: 12,
              fontWeight: 500,
              color: TEXT_PRIMARY,
              cursor: 'pointer',
              transition: 'background 0.15s ease',
            }}
            onMouseEnter={(e) => (e.target.style.background = 'rgba(255,255,255,0.1)')}
            onMouseLeave={(e) => (e.target.style.background = 'rgba(255,255,255,0.06)')}
          >
            Leave
          </button>
        </div>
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
          <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span
                style={{
                  fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                  fontSize: 12,
                  fontWeight: 600,
                  color: TEXT_PRIMARY,
                }}
              >
                {msg.user}
              </span>
              <span
                style={{
                  fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                  fontSize: 10,
                  fontWeight: 400,
                  color: TEXT_SECONDARY,
                }}
              >
                {formatTime(msg.time)}
              </span>
            </div>
            <p
              style={{
                margin: 0,
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 13,
                fontWeight: 400,
                color: '#a0a0b0',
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
          borderTop: `1px solid ${BORDER}`,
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
            border: `1px solid ${BORDER}`,
            borderRadius: 10,
            fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
            fontSize: 14,
            fontWeight: 400,
            color: TEXT_PRIMARY,
            backgroundColor: INPUT_BG,
            outline: 'none',
            transition: 'border-color 0.15s ease',
          }}
          onFocus={(e) => (e.target.style.borderColor = 'rgba(255, 140, 0, 0.4)')}
          onBlur={(e) => (e.target.style.borderColor = BORDER)}
        />
        <button
          onClick={handleSend}
          style={{
            background: ACCENT,
            border: 'none',
            borderRadius: 999,
            padding: '10px 18px',
            fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
            fontSize: 13,
            fontWeight: 600,
            color: '#000000',
            cursor: 'pointer',
            transition: 'opacity 0.15s ease',
            flexShrink: 0,
          }}
          onMouseEnter={(e) => (e.target.style.opacity = '0.85')}
          onMouseLeave={(e) => (e.target.style.opacity = '1')}
        >
          Send
        </button>
      </div>
    </div>
  );
}
