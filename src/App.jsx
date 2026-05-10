import MapCanvas from './components/MapCanvas.jsx';
import ChatPanel from './components/ChatPanel.jsx';
import Controls from './components/Controls.jsx';
import { useWorldStore } from './store/worldStore.js';
import './App.css';

function Header() {
  const { selectedCampfireId, zoomOut } = useWorldStore();

  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: 60,
        backgroundColor: '#ffffff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        zIndex: 200,
        boxShadow: 'rgba(0, 0, 0, 0.08) 0px 2px 8px 0px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            backgroundColor: '#000000',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span style={{ color: '#ffffff', fontSize: 16, fontWeight: 700 }}>C</span>
        </div>
        <h1
          style={{
            margin: 0,
            fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
            fontSize: 20,
            fontWeight: 700,
            color: '#000000',
            lineHeight: 1.4,
          }}
        >
          Campfire
        </h1>
      </div>

      <nav style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {selectedCampfireId && (
          <button
            onClick={zoomOut}
            style={{
              background: '#efefef',
              border: 'none',
              borderRadius: 999,
              padding: '8px 16px',
              fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
              fontSize: 14,
              fontWeight: 500,
              color: '#000000',
              cursor: 'pointer',
              transition: 'background 0.15s ease',
            }}
            onMouseEnter={(e) => (e.target.style.background = '#e2e2e2')}
            onMouseLeave={(e) => (e.target.style.background = '#efefef')}
          >
            Map View
          </button>
        )}
        <button
          style={{
            background: '#000000',
            border: 'none',
            borderRadius: 999,
            padding: '8px 16px',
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
          Sign In
        </button>
      </nav>
    </header>
  );
}

function InfoPanel() {
  const { selectedCampfireId, showChat } = useWorldStore();

  if (selectedCampfireId || showChat) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 84,
        left: 24,
        maxWidth: 320,
        backgroundColor: '#ffffff',
        borderRadius: 12,
        padding: '20px 24px',
        boxShadow: 'rgba(0, 0, 0, 0.12) 0px 4px 16px 0px',
        zIndex: 100,
      }}
    >
      <h2
        style={{
          margin: '0 0 8px',
          fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
          fontSize: 24,
          fontWeight: 700,
          color: '#000000',
          lineHeight: 1.33,
        }}
      >
        Welcome to Campfire
      </h2>
      <p
        style={{
          margin: '0 0 12px',
          fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
          fontSize: 14,
          fontWeight: 400,
          color: '#4b4b4b',
          lineHeight: 1.5,
        }}
      >
        Explore the landscape and join conversations. Each glowing fire represents a
        live discussion. Click on a campfire to zoom in and chat.
      </p>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <span
          style={{
            fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
            fontSize: 12,
            fontWeight: 500,
            color: '#afafaf',
          }}
        >
          Scroll to zoom
        </span>
        <span style={{ color: '#afafaf' }}>·</span>
        <span
          style={{
            fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
            fontSize: 12,
            fontWeight: 500,
            color: '#afafaf',
          }}
        >
          Drag to pan
        </span>
        <span style={{ color: '#afafaf' }}>·</span>
        <span
          style={{
            fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
            fontSize: 12,
            fontWeight: 500,
            color: '#afafaf',
          }}
        >
          Click fire to join
        </span>
      </div>
    </div>
  );
}

function App() {
  const { showChat } = useWorldStore();

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', backgroundColor: '#0a0a12' }}>
      <Header />
      <MapCanvas />
      <InfoPanel />
      {showChat && <ChatPanel />}
      <Controls />
    </div>
  );
}

export default App;
