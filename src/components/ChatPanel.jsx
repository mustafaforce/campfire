import { useState, useRef, useEffect, useCallback } from 'react';
import { useWorldStore } from '../store/worldStore.js';
import ReactionPicker from './ReactionPicker.jsx';
import { MessageStylePicker, StyledMessage, MESSAGE_STYLES } from './MessageStyles.jsx';
import MiniGames, { MiniGameButton } from './MiniGames.jsx';
import AttachmentPicker, { AttachmentRenderer, linkDetector } from './ChatAttachments.jsx';
import TypingIndicator from './TypingIndicator.jsx';
import MentionInput, { renderMentions } from './MentionInput.jsx';
import { QuickReactBar, ReactionBadges } from './EmojiReactions.jsx';

function FirePreview({ activity, participantCount }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    function drawFire(time) {
      const w = canvas.width, h = canvas.height, cx = w / 2, cy = h * 0.75, size = Math.min(w, h) * 0.35 * activity, t = time / 1000;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#0d0d1a'; ctx.fillRect(0, 0, w, h);
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 4);
      glow.addColorStop(0, `rgba(255, 140, 0, ${0.15 * activity})`);
      glow.addColorStop(0.5, `rgba(255, 80, 0, ${0.08 * activity})`);
      glow.addColorStop(1, 'rgba(255, 40, 0, 0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, size * 4, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 3; i++) {
        const flicker = Math.sin(t * 3 + i * 2) * 0.15 + 1, sway = Math.sin(t * 2 + i) * size * 0.1, fsize = size * (i === 0 ? 1 : 0.7);
        ctx.save(); ctx.translate(cx + sway, cy);
        ctx.beginPath(); ctx.moveTo(-fsize * 0.3, 0);
        for (let j = 0; j <= 8; j++) { const tt = j / 8; ctx.lineTo(-fsize * 0.3 * (1 - tt) + sway * tt * 0.5 + Math.sin(t * 4 + i * 3 + tt * 5) * fsize * 0.08 * (1 - tt), -fsize * tt * flicker); }
        ctx.lineTo(sway * 0.3 + Math.sin(t * 5 + i) * fsize * 0.05, -fsize * flicker * (0.9 + Math.sin(t * 3 + i * 2) * 0.1));
        for (let j = 8; j >= 0; j--) { const tt = j / 8; ctx.lineTo(fsize * 0.3 * (1 - tt) + sway * tt * 0.5 + Math.sin(t * 4 + i * 3 + tt * 5 + Math.PI) * fsize * 0.08 * (1 - tt), -fsize * tt * flicker); }
        ctx.closePath();
        const g = ctx.createRadialGradient(0, -fsize * 0.3, 0, 0, -fsize * 0.3, fsize);
        const a = 0.7 + activity * 0.3;
        g.addColorStop(0, `rgba(255, 255, 220, ${a})`); g.addColorStop(0.15, `rgba(255, 240, 100, ${a})`);
        g.addColorStop(0.4, `rgba(255, 180, 50, ${a * 0.9})`); g.addColorStop(0.7, `rgba(255, 100, 20, ${a * 0.6})`); g.addColorStop(1, `rgba(255, 50, 0, ${a * 0.2})`);
        ctx.fillStyle = g; ctx.fill(); ctx.restore();
      }
      animRef.current = requestAnimationFrame(drawFire);
    }
    animRef.current = requestAnimationFrame(drawFire);
    return () => cancelAnimationFrame(animRef.current);
  }, [activity]);
  return (
    <div style={{ position: 'relative', width: '100%', aspectRatio: '1' }}>
      <canvas ref={canvasRef} width={320} height={240} style={{ width: '100%', height: 'auto', borderRadius: 16, display: 'block' }} />
      <div style={{ position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', backgroundColor: 'rgba(13, 13, 26, 0.85)', backdropFilter: 'blur(8px)', borderRadius: 999, border: '1px solid rgba(255, 255, 255, 0.08)' }}>
        <span style={{ fontSize: 14 }}>🔥</span>
        <span style={{ fontFamily: 'system-ui', fontSize: 13, fontWeight: 600, color: '#e8e8e8' }}>{participantCount} around</span>
      </div>
    </div>
  );
}

function MessageActions({ msg, campfireId, onPin, onReply }) {
  const [showReacts, setShowReacts] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 2 }}>
      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
        <button
          onClick={() => setShowReacts(!showReacts)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: '#8a8a9a', padding: '2px 4px' }}
          title="React"
        >
          😊
        </button>
        <button
          onClick={() => onReply(msg)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: '#8a8a9a', padding: '2px 4px' }}
          title="Reply"
        >
          ↩
        </button>
        <button
          onClick={() => onPin(msg)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: '#8a8a9a', padding: '2px 4px' }}
          title="Pin"
        >
          📌
        </button>
      </div>
      {showReacts && <QuickReactBar msg={msg} campfireId={campfireId} />}
      <ReactionBadges reactions={msg.reactions} />
    </div>
  );
}

export default function ChatPanel() {
  const {
    campfires, selectedCampfireId, addMessage, zoomOut, enlargedChat, setEnlargedChat,
    user, pinArtifact, unpinArtifact, ritualMode, setRitualMode, setGhostPrompt,
    camera, isSpectating, setTyping, replyTo, setReplyTo, clearReplyTo, presence, users,
    setShowAuth,
  } = useWorldStore();
  const isAuthenticated = !!(user && user.email);
  const [inputValue, setInputValue] = useState('');
  const [messageStyle, setMessageStyle] = useState('normal');
  const [showGames, setShowGames] = useState(false);
  const [pendingAttachment, setPendingAttachment] = useState(null);
  const messagesEndRef = useRef(null);
  const msgIdRef = useRef(0);

  const campfire = campfires.find((cf) => cf.id === selectedCampfireId);

  const handleLeave = useCallback(() => {
    if (campfire && campfire.messages.length > 2) {
      setGhostPrompt(true, campfire.id);
    } else {
      zoomOut();
    }
  }, [campfire, zoomOut, setGhostPrompt]);

  const handleSend = useCallback(() => {
    // Gate: must be authenticated to send
    if (!isAuthenticated) {
      setShowAuth(true);
      return;
    }
    if (!inputValue.trim() && !pendingAttachment) return;
    if (!campfire) return;
    msgIdRef.current += 1;
    const text = inputValue.trim();
    // Auto-detect link if no pending attachment
    const attachment = pendingAttachment || linkDetector(text);
    const msg = {
      id: `msg-${msgIdRef.current}`, user: user?.nickname || 'You', text, time: Date.now(), reactions: [], msgStyle: messageStyle, attachment,
    };
    if (replyTo) {
      msg.replyTo = { id: replyTo.id, user: replyTo.user, text: replyTo.text?.substring(0, 60) };
    }
    addMessage(campfire.id, msg);
    setInputValue('');
    setPendingAttachment(null);
    clearReplyTo();
  }, [inputValue, campfire, addMessage, user, messageStyle, pendingAttachment, replyTo, clearReplyTo, isAuthenticated, setShowAuth]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  }, [handleSend]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [campfire?.messages]);

  // Simulate other users typing occasionally
  useEffect(() => {
    if (!campfire) return;
    const interval = setInterval(() => {
      const mockNames = ['Alice', 'Bob', 'Charlie', 'Diana', 'Eve'];
      const name = mockNames[Math.floor(Math.random() * mockNames.length)];
      if (Math.random() > 0.6) {
        setTyping(campfire.id, name, name);
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [campfire?.id, setTyping]);

  if (!campfire) return null;

  // Spectator mode: fade chat when zoomed out
  const spectating = isSpectating(camera.zoom);
  const spectatorOpacity = spectating ? Math.max(0, (camera.zoom - 0.3) / 0.4) : 1;

  function formatTime(ts) { return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
  function handlePin(msg) {
    const isPinned = campfire.artifacts?.some(a => a.id === msg.id);
    if (isPinned) unpinArtifact(campfire.id, msg.id);
    else pinArtifact(campfire.id, msg);
  }

  const D = {
    bg: '#0d0d1a', card: '#161622', border: 'rgba(255, 255, 255, 0.06)',
    text: '#e8e8e8', dim: '#8a8a9a', accent: '#ff8c00', inputBg: '#1e1e2e',
  };

  // Find nearby fires (for merge)
  const nearbyFires = campfires.filter(cf => cf.id !== campfire.id && Math.sqrt((cf.x - campfire.x) ** 2 + (cf.y - campfire.y) ** 2) < 200);

  // Enlarged chat
  if (enlargedChat) {
    return (
      <div style={{ position: 'fixed', top: 60, left: 0, right: 0, bottom: 0, zIndex: 150, display: 'flex', backgroundColor: D.bg, animation: 'fadeIn 0.25s ease' }}>
        {/* Left sidebar */}
        <div style={{ width: 340, minWidth: 280, borderRight: `1px solid ${D.border}`, display: 'flex', flexDirection: 'column', padding: '24px', backgroundColor: D.card, gap: 20 }}>
          <FirePreview activity={campfire.activity} participantCount={campfire.participants} />
          <div>
            <h2 style={{ margin: '0 0 6px', fontFamily: 'system-ui', fontSize: 22, fontWeight: 700, color: D.text, lineHeight: 1.3 }}>{campfire.name}</h2>
            {campfire.description && <p style={{ fontFamily: 'system-ui', fontSize: 14, color: D.dim, lineHeight: 1.5, margin: 0 }}>{campfire.description}</p>}
          </div>
          {/* Activity */}
          <div style={{ padding: '14px 16px', backgroundColor: 'rgba(255, 140, 0, 0.08)', borderRadius: 12, border: '1px solid rgba(255, 140, 0, 0.15)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontFamily: 'system-ui', fontSize: 12, fontWeight: 600, color: D.accent, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Fire Activity</span>
              <span style={{ fontFamily: 'system-ui', fontSize: 12, fontWeight: 600, color: D.accent }}>{Math.round(campfire.activity * 100)}%</span>
            </div>
            <div style={{ height: 4, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${campfire.activity * 100}%`, backgroundColor: D.accent, borderRadius: 2, transition: 'width 0.5s ease' }} />
            </div>
          </div>
          {/* Stats */}
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ flex: 1, padding: '12px 14px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 10, textAlign: 'center' }}>
              <div style={{ fontFamily: 'system-ui', fontSize: 20, fontWeight: 700, color: D.text }}>{campfire.participants}</div>
              <div style={{ fontFamily: 'system-ui', fontSize: 11, fontWeight: 500, color: D.dim, textTransform: 'uppercase', letterSpacing: '0.5px' }}>People</div>
            </div>
            <div style={{ flex: 1, padding: '12px 14px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 10, textAlign: 'center' }}>
              <div style={{ fontFamily: 'system-ui', fontSize: 20, fontWeight: 700, color: D.text }}>{campfire.messages.length}</div>
              <div style={{ fontFamily: 'system-ui', fontSize: 11, fontWeight: 500, color: D.dim, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Messages</div>
            </div>
          </div>
          {/* Who's here (presence) */}
          {campfire.userIds && campfire.userIds.length > 0 && (
            <div>
              <div style={{ fontFamily: 'system-ui', fontSize: 11, fontWeight: 600, color: D.dim, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>👥 Around the Fire</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {campfire.userIds.map(uid => {
                  const u = users.find(usr => usr.id === uid);
                  if (!u) return null;
                  const status = presence[uid] || 'offline';
                  return (
                    <div key={uid} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 999 }}>
                      <div style={{ position: 'relative' }}>
                        <div style={{ width: 18, height: 18, borderRadius: '50%', backgroundColor: u.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 600, color: '#fff' }}>
                          {u.nickname[0].toUpperCase()}
                        </div>
                        <div style={{ position: 'absolute', bottom: -1, right: -1, width: 7, height: 7, borderRadius: '50%', backgroundColor: status === 'online' ? '#22c55e' : status === 'away' ? '#f59e0b' : '#6b7280', border: '1.5px solid #161622' }} />
                      </div>
                      <span style={{ fontFamily: 'system-ui', fontSize: 11, color: D.text, opacity: status === 'offline' ? 0.5 : 1 }}>{u.nickname}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {/* Pinned artifacts */}
          {campfire.artifacts && campfire.artifacts.length > 0 && (
            <div>
              <div style={{ fontFamily: 'system-ui', fontSize: 11, fontWeight: 600, color: D.dim, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>📌 Pinned</div>
              {campfire.artifacts.slice(0, 3).map(a => (
                <div key={a.id} style={{ padding: '8px 10px', backgroundColor: 'rgba(255, 220, 100, 0.06)', borderRadius: 8, marginBottom: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'system-ui', fontSize: 12, color: D.dim }}>{a.user}: {a.text.substring(0, 20)}...</span>
                  <button onClick={() => unpinArtifact(campfire.id, a.id)} style={{ background: 'none', border: 'none', fontSize: 14, cursor: 'pointer', color: D.dim }}>&times;</button>
                </div>
              ))}
            </div>
          )}
          {/* Merge nearby */}
          {nearbyFires.length > 0 && (
            <div>
              <div style={{ fontFamily: 'system-ui', fontSize: 11, fontWeight: 600, color: D.dim, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>Nearby Fires</div>
              {nearbyFires.slice(0, 2).map(nf => (
                <div key={nf.id} style={{ padding: '8px 10px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 8, marginBottom: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'system-ui', fontSize: 13, color: D.text }}>🔥 {nf.name}</span>
                  <button onClick={() => useWorldStore.getState().mergeCampfires(campfire.id, nf.id)}
                    style={{ background: D.accent, border: 'none', borderRadius: 999, padding: '4px 10px', fontFamily: 'system-ui', fontSize: 11, fontWeight: 600, color: '#000', cursor: 'pointer' }}>
                    Merge
                  </button>
                </div>
              ))}
            </div>
          )}
          {/* Ritual mode */}
          <div style={{ display: 'flex', gap: 6 }}>
            <button onClick={() => setRitualMode(ritualMode === 'story-circle' ? null : 'story-circle')}
              style={{ flex: 1, padding: '8px', backgroundColor: ritualMode === 'story-circle' ? D.accent : 'rgba(255,255,255,0.06)', border: 'none', borderRadius: 8, fontFamily: 'system-ui', fontSize: 12, fontWeight: 500, color: ritualMode === 'story-circle' ? '#000' : D.text, cursor: 'pointer' }}>
              📖 Story
            </button>
            <button onClick={() => setRitualMode(ritualMode === 'spark-round' ? null : 'spark-round')}
              style={{ flex: 1, padding: '8px', backgroundColor: ritualMode === 'spark-round' ? D.accent : 'rgba(255,255,255,0.06)', border: 'none', borderRadius: 8, fontFamily: 'system-ui', fontSize: 12, fontWeight: 500, color: ritualMode === 'spark-round' ? '#000' : D.text, cursor: 'pointer' }}>
              💥 Spark
            </button>
          </div>
          <div style={{ flex: 1 }} />
          {/* Actions */}
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => setEnlargedChat(false)}
              style={{ flex: 1, background: 'rgba(255,255,255,0.06)', border: `1px solid ${D.border}`, borderRadius: 999, padding: '12px 20px', fontFamily: 'system-ui', fontSize: 14, fontWeight: 500, color: D.text, cursor: 'pointer' }}>
              Minimize
            </button>
            <button onClick={handleLeave}
              style={{ flex: 1, background: D.accent, border: 'none', borderRadius: 999, padding: '12px 20px', fontFamily: 'system-ui', fontSize: 14, fontWeight: 500, color: '#000', cursor: 'pointer' }}>
              Leave
            </button>
          </div>
        </div>
        {/* Right chat */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: D.bg }}>
          <div style={{ flex: 1, overflowY: 'auto', padding: '24px 32px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            {campfire.messages.map((msg) => (
              <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', gap: 4, maxWidth: '80%' }}>
                {msg.replyTo && (
                  <div style={{ padding: '6px 10px', borderLeft: '2px solid #ff8c00', marginBottom: 2, backgroundColor: 'rgba(255,140,0,0.05)', borderRadius: '0 6px 6px 0' }}>
                    <span style={{ fontFamily: 'system-ui', fontSize: 11, color: D.dim }}>↩ {msg.replyTo.user}: {msg.replyTo.text}</span>
                  </div>
                )}
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                  <span style={{ fontFamily: 'system-ui', fontSize: 14, fontWeight: 600, color: D.text }}>{msg.user}</span>
                  <span style={{ fontFamily: 'system-ui', fontSize: 11, fontWeight: 400, color: D.dim }}>{formatTime(msg.time)}</span>
                </div>
                {msg.text && (
                  <p style={{ margin: 0, fontFamily: 'system-ui', fontSize: 15, fontWeight: 400, color: '#b8b8c8', lineHeight: 1.6 }}>
                    <StyledMessage text={msg.text} style={msg.msgStyle || 'normal'} />
                  </p>
                )}
                {msg.attachment && <AttachmentRenderer attachment={msg.attachment} />}
                <MessageActions msg={msg} campfireId={campfire.id} onPin={handlePin} onReply={(m) => setReplyTo(m)} />
              </div>
            ))}
            <TypingIndicator campfireId={campfire.id} />
            <div ref={messagesEndRef} />
          </div>
          {/* Enlarged input — auth gated */}
          {isAuthenticated ? (
            <>
              {replyTo && (
                <div style={{ padding: '8px 32px', borderTop: `1px solid ${D.border}`, display: 'flex', alignItems: 'center', gap: 8, backgroundColor: 'rgba(255,140,0,0.04)' }}>
                  <span style={{ fontFamily: 'system-ui', fontSize: 12, color: D.accent }}>↩ Replying to {replyTo.user}</span>
                  <span style={{ fontFamily: 'system-ui', fontSize: 12, color: D.dim, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{replyTo.text?.substring(0, 50)}</span>
                  <button onClick={clearReplyTo} style={{ background: 'none', border: 'none', color: D.dim, cursor: 'pointer', fontSize: 14 }}>&times;</button>
                </div>
              )}
              {pendingAttachment && (
                <div style={{ padding: '8px 32px', borderTop: `1px solid ${D.border}`, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontFamily: 'system-ui', fontSize: 12, color: D.accent }}>📎 {pendingAttachment.type} attached</span>
                  <button onClick={() => setPendingAttachment(null)} style={{ background: 'none', border: 'none', color: D.dim, cursor: 'pointer', fontSize: 14 }}>&times;</button>
                </div>
              )}
              <div style={{ padding: '12px 32px', borderTop: `1px solid ${D.border}`, display: 'flex', alignItems: 'center', gap: 8 }}>
                <MessageStylePicker activeStyle={messageStyle} onStyleChange={setMessageStyle} />
                <AttachmentPicker onAttach={setPendingAttachment} />
                <button
                  onClick={() => { navigator.clipboard.writeText(`${window.location.origin}?fire=${campfire.id}`); useWorldStore.getState().addToast('Invite link copied!', 'success'); }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, color: D.dim, padding: '4px 6px' }}
                  title="Copy invite link"
                >🔗</button>
              </div>
              <div style={{ padding: '8px 32px 24px', display: 'flex', gap: 12, alignItems: 'center' }}>
                <MentionInput value={inputValue} onChange={(e) => { setInputValue(e.target.value); if (campfire) setTyping(campfire.id, 'self', user?.nickname || 'You'); }} onKeyDown={handleKeyDown}
                  placeholder="Say something... (@ to mention)" style={{ flex: 1, padding: '14px 18px', border: `1px solid ${D.border}`, borderRadius: 12, fontFamily: 'system-ui', fontSize: 15, fontWeight: 400, color: D.text, backgroundColor: D.inputBg, outline: 'none' }} />
                <button onClick={handleSend}
                  style={{ background: D.accent, border: 'none', borderRadius: 999, padding: '14px 28px', fontFamily: 'system-ui', fontSize: 14, fontWeight: 600, color: '#000', cursor: 'pointer', flexShrink: 0 }}>
                  Send
                </button>
              </div>
            </>
          ) : (
            <div style={{ padding: '20px 32px', borderTop: `1px solid ${D.border}`, textAlign: 'center' }}>
              <p style={{ margin: '0 0 12px', fontFamily: 'system-ui', fontSize: 14, color: D.dim }}>Sign in to join the conversation</p>
              <button
                onClick={() => setShowAuth(true)}
                style={{ background: D.accent, border: 'none', borderRadius: 999, padding: '12px 28px', fontFamily: 'system-ui', fontSize: 14, fontWeight: 600, color: '#000', cursor: 'pointer' }}
              >
                Sign In to Chat
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Mini chat — fades in spectator mode
  if (spectating && spectatorOpacity <= 0) return null;

  return (
    <div
      className="chat-panel-mini"
      style={{ position: 'fixed', bottom: 24, right: 24, width: 360, maxHeight: '70vh', display: 'flex', flexDirection: 'column', backgroundColor: D.card, borderRadius: 16, boxShadow: 'rgba(0, 0, 0, 0.4) 0px 8px 32px 0px', border: `1px solid ${D.border}`, zIndex: 100, overflow: 'hidden', animation: 'fadeInUp 0.3s ease', opacity: spectatorOpacity, pointerEvents: spectating ? 'none' : 'auto', transition: 'opacity 0.3s ease' }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: `1px solid ${D.border}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: campfire.activity > 0.5 ? '#22c55e' : '#f59e0b', boxShadow: `0 0 8px ${campfire.activity > 0.5 ? 'rgba(34,197,94,0.4)' : 'rgba(245,158,11,0.4)'}` }} />
          <div>
            <h3 style={{ margin: 0, fontFamily: 'system-ui', fontSize: 15, fontWeight: 700, color: D.text, lineHeight: 1.33 }}>{campfire.name}</h3>
            <span style={{ fontFamily: 'system-ui', fontSize: 11, fontWeight: 400, color: D.dim }}>{campfire.participants} around the fire</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          <button
            onClick={() => { navigator.clipboard.writeText(`${window.location.origin}?fire=${campfire.id}`); useWorldStore.getState().addToast('Invite link copied!', 'success'); }}
            title="Copy invite link"
            style={{ background: 'none', border: 'none', fontSize: 14, color: D.dim, cursor: 'pointer', padding: '6px 8px', lineHeight: 1, borderRadius: 6 }}
            onMouseEnter={(e) => e.target.style.background = 'rgba(255,255,255,0.06)'} onMouseLeave={(e) => e.target.style.background = 'transparent'}>
            🔗
          </button>
          <button onClick={() => setEnlargedChat(true)} title="Expand"
            style={{ background: 'none', border: 'none', fontSize: 16, color: D.dim, cursor: 'pointer', padding: '6px 8px', lineHeight: 1, borderRadius: 6 }}
            onMouseEnter={(e) => e.target.style.background = 'rgba(255,255,255,0.06)'} onMouseLeave={(e) => e.target.style.background = 'transparent'}>
            ↗
          </button>
          <button onClick={handleLeave}
            style={{ background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: 999, padding: '6px 14px', fontFamily: 'system-ui', fontSize: 12, fontWeight: 500, color: D.text, cursor: 'pointer' }}>
            Leave
          </button>
        </div>
      </div>
      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {campfire.messages.map((msg) => (
          <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {msg.replyTo && (
              <div style={{ padding: '4px 8px', borderLeft: '2px solid #ff8c00', marginBottom: 2, backgroundColor: 'rgba(255,140,0,0.05)', borderRadius: '0 6px 6px 0' }}>
                <span style={{ fontFamily: 'system-ui', fontSize: 10, color: D.dim }}>↩ {msg.replyTo.user}: {msg.replyTo.text}</span>
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span style={{ fontFamily: 'system-ui', fontSize: 12, fontWeight: 600, color: D.text }}>{msg.user}</span>
              <span style={{ fontFamily: 'system-ui', fontSize: 10, fontWeight: 400, color: D.dim }}>{formatTime(msg.time)}</span>
            </div>
            {msg.text && (
              <p style={{ margin: 0, fontFamily: 'system-ui', fontSize: 13, fontWeight: 400, color: '#a0a0b0', lineHeight: 1.5 }}>
                <StyledMessage text={msg.text} style={msg.msgStyle || 'normal'} />
              </p>
            )}
            {msg.attachment && <AttachmentRenderer attachment={msg.attachment} />}
            <MessageActions msg={msg} campfireId={campfire.id} onPin={handlePin} onReply={(m) => setReplyTo(m)} />
          </div>
        ))}
        <TypingIndicator campfireId={campfire.id} />
        <div ref={messagesEndRef} />
      </div>
      {/* Input area — auth gated */}
      {isAuthenticated ? (
        <>
          {/* Reply preview */}
          {replyTo && (
            <div style={{ padding: '8px 20px', borderTop: `1px solid ${D.border}`, display: 'flex', alignItems: 'center', gap: 8, backgroundColor: 'rgba(255,140,0,0.04)' }}>
              <span style={{ fontFamily: 'system-ui', fontSize: 11, color: D.accent }}>↩ Replying to {replyTo.user}</span>
              <span style={{ fontFamily: 'system-ui', fontSize: 11, color: D.dim, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{replyTo.text?.substring(0, 40)}</span>
              <button onClick={clearReplyTo} style={{ background: 'none', border: 'none', color: D.dim, cursor: 'pointer', fontSize: 14 }}>&times;</button>
            </div>
          )}
          {/* Pending attachment preview */}
          {pendingAttachment && (
            <div style={{ padding: '8px 20px', borderTop: `1px solid ${D.border}`, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontFamily: 'system-ui', fontSize: 12, color: D.accent }}>
                📎 {pendingAttachment.type} attached
              </span>
              <button onClick={() => setPendingAttachment(null)} style={{ background: 'none', border: 'none', color: D.dim, cursor: 'pointer', fontSize: 14 }}>&times;</button>
            </div>
          )}
          {/* Style picker + Input */}
          <div style={{ padding: '8px 20px 4px', borderTop: `1px solid ${D.border}`, display: 'flex', alignItems: 'center', gap: 8 }}>
            <MessageStylePicker activeStyle={messageStyle} onStyleChange={setMessageStyle} />
            <MiniGameButton onClick={() => setShowGames(true)} />
            <AttachmentPicker onAttach={setPendingAttachment} />
          </div>
          <div style={{ padding: '4px 20px 16px', display: 'flex', gap: 8, alignItems: 'center' }}>
            <MentionInput value={inputValue} onChange={(e) => { setInputValue(e.target.value); if (campfire) setTyping(campfire.id, 'self', user?.nickname || 'You'); }} onKeyDown={handleKeyDown}
              placeholder="Say something... (@ to mention)" style={{ flex: 1, padding: '10px 14px', border: `1px solid ${D.border}`, borderRadius: 10, fontFamily: 'system-ui', fontSize: 14, fontWeight: 400, color: D.text, backgroundColor: D.inputBg, outline: 'none' }} />
            <button onClick={handleSend}
              style={{ background: D.accent, border: 'none', borderRadius: 999, padding: '10px 18px', fontFamily: 'system-ui', fontSize: 13, fontWeight: 600, color: '#000', cursor: 'pointer', flexShrink: 0 }}>
              Send
            </button>
          </div>
        </>
      ) : (
        <div style={{ padding: '16px 20px', borderTop: `1px solid ${D.border}`, textAlign: 'center' }}>
          <p style={{ margin: '0 0 10px', fontFamily: 'system-ui', fontSize: 13, color: D.dim }}>Sign in to join the conversation</p>
          <button
            onClick={() => setShowAuth(true)}
            style={{ background: D.accent, border: 'none', borderRadius: 999, padding: '10px 24px', fontFamily: 'system-ui', fontSize: 13, fontWeight: 600, color: '#000', cursor: 'pointer' }}
          >
            Sign In to Chat
          </button>
        </div>
      )}
      {showGames && <MiniGames onClose={() => setShowGames(false)} />}
    </div>
  );
}
