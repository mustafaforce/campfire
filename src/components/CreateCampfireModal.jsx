import { useState } from 'react';
import { useWorldStore } from '../store/worldStore.js';

export default function CreateCampfireModal() {
  const { showCreateModal, setShowCreateModal, createCampfire, camera } = useWorldStore();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [visibility, setVisibility] = useState('public'); // 'public' | 'private'

  if (!showCreateModal) return null;

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || trimmed.length < 2) return;

    // Create at center of current camera view
    const worldX = camera.x + (window.innerWidth / 2) / camera.zoom;
    const worldY = camera.y + (window.innerHeight / 2) / camera.zoom;

    createCampfire(trimmed, description.trim(), worldX, worldY, 'classic', visibility);
    setShowCreateModal(false);
    setName('');
    setDescription('');
    setVisibility('public');
  }

  function handleClose() {
    setShowCreateModal(false);
    setName('');
    setDescription('');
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
      onClick={handleClose}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: 16,
          padding: '32px 28px',
          width: 440,
          maxWidth: '90vw',
          boxShadow: 'rgba(0, 0, 0, 0.16) 0px 8px 32px 0px',
          animation: 'fadeInUp 0.3s ease',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2
            style={{
              margin: 0,
              fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
              fontSize: 24,
              fontWeight: 700,
              color: '#000000',
              lineHeight: 1.33,
            }}
          >
            Start a Campfire
          </h2>
          <button
            onClick={handleClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: 24,
              color: '#afafaf',
              cursor: 'pointer',
              lineHeight: 1,
              padding: '4px',
            }}
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Name */}
          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                display: 'block',
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 13,
                fontWeight: 600,
                color: '#000000',
                marginBottom: 6,
              }}
            >
              Topic Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="What do you want to talk about?"
              maxLength={50}
              required
              style={{
                width: '100%',
                padding: '12px 14px',
                border: '1px solid #000000',
                borderRadius: 8,
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 15,
                fontWeight: 400,
                color: '#000000',
                backgroundColor: '#ffffff',
                outline: 'none',
              }}
            />
          </div>

          {/* Description */}
          <div style={{ marginBottom: 24 }}>
            <label
              style={{
                display: 'block',
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 13,
                fontWeight: 600,
                color: '#000000',
                marginBottom: 6,
              }}
            >
              Description (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A few words about this topic..."
              maxLength={200}
              rows={3}
              style={{
                width: '100%',
                padding: '12px 14px',
                border: '1px solid #000000',
                borderRadius: 8,
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 15,
                fontWeight: 400,
                color: '#000000',
                backgroundColor: '#ffffff',
                outline: 'none',
                resize: 'vertical',
                minHeight: 60,
              }}
            />
          </div>

          {/* Visibility */}
          <div style={{ marginBottom: 24 }}>
            <label
              style={{
                display: 'block',
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 13,
                fontWeight: 600,
                color: '#000000',
                marginBottom: 10,
              }}
            >
              Visibility
            </label>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                onClick={() => setVisibility('public')}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  padding: '14px 16px',
                  borderRadius: 12,
                  border: visibility === 'public' ? '2px solid #000000' : '2px solid #e2e2e2',
                  backgroundColor: visibility === 'public' ? '#f3f3f3' : '#ffffff',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <span style={{ fontSize: 20 }}>🌍</span>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontFamily: 'system-ui', fontSize: 14, fontWeight: 600, color: '#000000' }}>Public</div>
                  <div style={{ fontFamily: 'system-ui', fontSize: 11, color: '#8a8a9a' }}>Anyone can join</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setVisibility('private')}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  padding: '14px 16px',
                  borderRadius: 12,
                  border: visibility === 'private' ? '2px solid #000000' : '2px solid #e2e2e2',
                  backgroundColor: visibility === 'private' ? '#f3f3f3' : '#ffffff',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <span style={{ fontSize: 20 }}>🔒</span>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontFamily: 'system-ui', fontSize: 14, fontWeight: 600, color: '#000000' }}>Private</div>
                  <div style={{ fontFamily: 'system-ui', fontSize: 11, color: '#8a8a9a' }}>Invite only</div>
                </div>
              </button>
            </div>
          </div>

          {/* Preview */}
          <div
            style={{
              backgroundColor: '#f3f3f3',
              borderRadius: 12,
              padding: '16px 20px',
              marginBottom: 24,
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 12,
                fontWeight: 500,
                color: '#afafaf',
                marginBottom: 8,
              }}
            >
              Preview
            </div>
            <div
              style={{
                display: 'inline-block',
                width: 60,
                height: 60,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(255,160,40,0.6) 0%, rgba(255,80,0,0.3) 50%, transparent 70%)',
                position: 'relative',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  fontSize: 28,
                }}
              >
                🔥
              </div>
            </div>
            <div
              style={{
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 14,
                fontWeight: 600,
                color: '#000000',
                marginTop: 8,
              }}
            >
              {name.trim() || 'New Campfire'}
            </div>
            <div style={{ fontFamily: 'system-ui', fontSize: 12, color: '#8a8a9a', marginTop: 4 }}>
              {visibility === 'public' ? '🌍 Public' : '🔒 Private'}
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              onClick={handleClose}
              style={{
                flex: 1,
                background: '#efefef',
                border: 'none',
                borderRadius: 999,
                padding: '12px 20px',
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 15,
                fontWeight: 500,
                color: '#000000',
                cursor: 'pointer',
                transition: 'background 0.15s ease',
              }}
              onMouseEnter={(e) => (e.target.style.background = '#e2e2e2')}
              onMouseLeave={(e) => (e.target.style.background = '#efefef')}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim() || name.trim().length < 2}
              style={{
                flex: 1,
                background: !name.trim() || name.trim().length < 2 ? '#e2e2e2' : '#000000',
                border: 'none',
                borderRadius: 999,
                padding: '12px 20px',
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 15,
                fontWeight: 500,
                color: !name.trim() || name.trim().length < 2 ? '#afafaf' : '#ffffff',
                cursor: !name.trim() || name.trim().length < 2 ? 'not-allowed' : 'pointer',
                transition: 'opacity 0.15s ease',
              }}
              onMouseEnter={(e) => {
                if (name.trim().length >= 2) e.target.style.opacity = '0.85';
              }}
              onMouseLeave={(e) => (e.target.style.opacity = '1')}
            >
              Light Fire
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
