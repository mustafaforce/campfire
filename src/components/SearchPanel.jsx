import { useEffect, useState } from 'react';
import { useWorldStore } from '../store/worldStore.js';
import { search as searchApi } from '../api/search.js';

export default function SearchPanel() {
  const { showSearchPanel, setShowSearchPanel, campfires, animateToCampfire } = useWorldStore();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all'); // all | active | dying
  const [sortBy, setSortBy] = useState('hottest'); // hottest | newest | nearest
  const [remoteHits, setRemoteHits] = useState(null); // null = use local list
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setRemoteHits(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const ctl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await searchApi(q, { type: 'campfires', limit: 30, signal: ctl.signal });
        setRemoteHits(res.campfires || []);
      } catch (err) {
        if (err.name !== 'AbortError') setRemoteHits([]);
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
  }, [query]);

  if (!showSearchPanel) return null;

  // Use backend hits when a query is active; otherwise fall back to local list.
  const source = remoteHits !== null ? remoteHits : campfires;
  let filtered = source.filter((cf) => {
    if (filter === 'active') return cf.activity > 0.5;
    if (filter === 'dying') return cf.activity <= 0.3;
    return true;
  });

  if (sortBy === 'hottest') {
    filtered = [...filtered].sort((a, b) => b.activity - a.activity);
  } else if (sortBy === 'newest') {
    filtered = [...filtered].sort((a, b) => String(b.id).localeCompare(String(a.id)));
  }

  function handleNavigate(cf) {
    setShowSearchPanel(false);
    animateToCampfire(cf.id);
  }

  return (
    <>
      {/* Backdrop */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 250,
          backgroundColor: 'rgba(0, 0, 0, 0.3)',
        }}
        onClick={() => setShowSearchPanel(false)}
      />

      {/* Panel */}
      <div
        style={{
          position: 'fixed',
          top: 60,
          right: 0,
          width: 380,
          maxWidth: '90vw',
          height: 'calc(100vh - 60px)',
          backgroundColor: '#ffffff',
          zIndex: 251,
          boxShadow: 'rgba(0, 0, 0, 0.16) -4px 0 24px 0px',
          display: 'flex',
          flexDirection: 'column',
          animation: 'slideInRight 0.3s ease',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid #efefef',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <h2
            style={{
              margin: 0,
              fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
              fontSize: 20,
              fontWeight: 700,
              color: '#000000',
            }}
          >
            Discover
          </h2>
          <button
            onClick={() => setShowSearchPanel(false)}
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

        {/* Search input */}
        <div style={{ padding: '16px 24px', borderBottom: '1px solid #efefef' }}>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search campfires..."
            style={{
              width: '100%',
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
        </div>

        {/* Filters */}
        <div style={{ padding: '12px 24px', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[
            { key: 'all', label: 'All' },
            { key: 'active', label: 'Active' },
            { key: 'dying', label: 'Dying' },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              style={{
                background: filter === f.key ? '#000000' : '#efefef',
                border: 'none',
                borderRadius: 999,
                padding: '6px 14px',
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 13,
                fontWeight: 500,
                color: filter === f.key ? '#ffffff' : '#000000',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Sort */}
        <div style={{ padding: '0 24px 12px', display: 'flex', gap: 6 }}>
          <span
            style={{
              fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
              fontSize: 12,
              fontWeight: 500,
              color: '#afafaf',
              alignSelf: 'center',
            }}
          >
            Sort by
          </span>
          {[
            { key: 'hottest', label: 'Hottest' },
            { key: 'newest', label: 'Newest' },
          ].map((s) => (
            <button
              key={s.key}
              onClick={() => setSortBy(s.key)}
              style={{
                background: sortBy === s.key ? '#000000' : '#efefef',
                border: 'none',
                borderRadius: 999,
                padding: '4px 12px',
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 12,
                fontWeight: 500,
                color: sortBy === s.key ? '#ffffff' : '#000000',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Results */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '0 24px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          {loading ? (
            <div
              style={{
                textAlign: 'center',
                padding: '40px 0',
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 14,
                color: '#afafaf',
              }}
            >
              Searching…
            </div>
          ) : filtered.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '40px 0',
                fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                fontSize: 14,
                color: '#afafaf',
              }}
            >
              No campfires found
            </div>
          ) : (
            filtered.map((cf) => (
              <button
                key={cf.id}
                onClick={() => handleNavigate(cf)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '14px 16px',
                  backgroundColor: '#ffffff',
                  border: '1px solid #efefef',
                  borderRadius: 12,
                  cursor: 'pointer',
                  textAlign: 'left',
                  width: '100%',
                  transition: 'background 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#f3f3f3')}
                onMouseLeave={(e) => (e.currentTarget.style.background = '#ffffff')}
              >
                {/* Flame icon */}
                <div style={{ fontSize: 24, flexShrink: 0 }}>🔥</div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                      fontSize: 15,
                      fontWeight: 600,
                      color: '#000000',
                      marginBottom: 2,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {cf.name}
                  </div>
                  <div
                    style={{
                      fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
                      fontSize: 12,
                      fontWeight: 400,
                      color: '#afafaf',
                    }}
                  >
                    {cf.participants} around the fire
                  </div>
                </div>

                {/* Activity indicator */}
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: cf.activity > 0.6 ? '#22c55e' : cf.activity > 0.3 ? '#f59e0b' : '#ef4444',
                    flexShrink: 0,
                  }}
                />
              </button>
            ))
          )}
        </div>
      </div>
    </>
  );
}
