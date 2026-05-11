import { useState, useEffect } from 'react';
import { useWorldStore } from '../store/worldStore.js';
import { latLngToWorld, worldToLatLng } from '../utils/worldMap.js';

export default function CreateCampfireModal() {
  const { showCreateModal, setShowCreateModal, createCampfire, camera } = useWorldStore();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [subject, setSubject] = useState('');
  const [visibility, setVisibility] = useState('public'); // 'public' | 'private'
  const [geoLocation, setGeoLocation] = useState(null); // { lat, lng }
  const [geoStatus, setGeoStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'denied'

  // Request geolocation when modal opens
  useEffect(() => {
    if (!showCreateModal) return;
    if (!navigator.geolocation) {
      setGeoStatus('denied');
      return;
    }
    setGeoStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeoStatus('success');
      },
      () => setGeoStatus('denied'),
      { timeout: 8000, maximumAge: 60000 }
    );
  }, [showCreateModal]);

  if (!showCreateModal) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || trimmed.length < 2) return;

    // Compute lat/lng: prefer geolocation, else convert camera center to lat/lng.
    let lat, lng;
    if (geoLocation) {
      lat = geoLocation.lat;
      lng = geoLocation.lng;
    } else {
      const ll = worldToLatLng(camera.x, camera.y);
      lat = ll.lat;
      lng = ll.lng;
    }

    const id = await createCampfire(trimmed, description.trim(), lat, lng, 'classic', visibility, subject);
    if (!id) return; // failed (toast already shown)

    setShowCreateModal(false);
    setName('');
    setDescription('');
    setSubject('');
    setVisibility('public');
    setGeoLocation(null);
    setGeoStatus('idle');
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

          {/* Subject */}
          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                display: 'block',
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 13,
                fontWeight: 600,
                color: '#000000',
                marginBottom: 8,
              }}
            >
              Subject *
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {[
                { value: 'tech', label: '💻 Tech' },
                { value: 'gaming', label: '🎮 Gaming' },
                { value: 'music', label: '🎵 Music' },
                { value: 'sports', label: '⚽ Sports' },
                { value: 'movies', label: '🎬 Movies' },
                { value: 'food', label: '🍕 Food' },
                { value: 'art', label: '🎨 Art' },
                { value: 'science', label: '🔬 Science' },
                { value: 'books', label: '📚 Books' },
                { value: 'travel', label: '✈️ Travel' },
                { value: 'fitness', label: '💪 Fitness' },
                { value: 'random', label: '🎲 Random' },
              ].map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => setSubject(s.value)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 999,
                    border: subject === s.value ? '2px solid #000000' : '2px solid #e2e2e2',
                    backgroundColor: subject === s.value ? '#000000' : '#ffffff',
                    color: subject === s.value ? '#ffffff' : '#000000',
                    fontFamily: 'system-ui',
                    fontSize: 13,
                    fontWeight: 500,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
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
            {subject && (
              <div style={{ fontFamily: 'system-ui', fontSize: 12, color: '#4b4b4b', marginTop: 6 }}>
                {({ tech: '💻', gaming: '🎮', music: '🎵', sports: '⚽', movies: '🎬', food: '🍕', art: '🎨', science: '🔬', books: '📚', travel: '✈️', fitness: '💪', random: '🎲' })[subject]} {subject.charAt(0).toUpperCase() + subject.slice(1)}
              </div>
            )}
            <div style={{ fontFamily: 'system-ui', fontSize: 12, color: '#8a8a9a', marginTop: 4 }}>
              {visibility === 'public' ? '🌍 Public' : '🔒 Private'}
            </div>
            <div style={{ fontFamily: 'system-ui', fontSize: 11, color: '#afafaf', marginTop: 4 }}>
              {geoStatus === 'loading' && '📍 Getting location...'}
              {geoStatus === 'success' && `📍 ${geoLocation.lat.toFixed(1)}°, ${geoLocation.lng.toFixed(1)}°`}
              {geoStatus === 'denied' && '📍 Location unavailable — using map center'}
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
              disabled={!name.trim() || name.trim().length < 2 || !subject}
              style={{
                flex: 1,
                background: !name.trim() || name.trim().length < 2 || !subject ? '#e2e2e2' : '#000000',
                border: 'none',
                borderRadius: 999,
                padding: '12px 20px',
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 15,
                fontWeight: 500,
                color: !name.trim() || name.trim().length < 2 || !subject ? '#afafaf' : '#ffffff',
                cursor: !name.trim() || name.trim().length < 2 || !subject ? 'not-allowed' : 'pointer',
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
