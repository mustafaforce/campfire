import MapCanvas from './components/MapCanvas.jsx';
import ChatPanel from './components/ChatPanel.jsx';
import Controls from './components/Controls.jsx';
import OnboardingScreen from './components/OnboardingScreen.jsx';
import CreateCampfireModal from './components/CreateCampfireModal.jsx';
import SearchPanel from './components/SearchPanel.jsx';
import SettingsPanel from './components/SettingsPanel.jsx';
import ToastNotifications from './components/ToastNotifications.jsx';
import ProfileCard from './components/ProfileCard.jsx';
import FireArchive from './components/FireArchive.jsx';
import RitualModePanel from './components/RitualModePanel.jsx';
import WhisperIndicator from './components/WhisperIndicator.jsx';
import GhostMessagePrompt from './components/GhostMessagePrompt.jsx';
import { useEffect } from 'react';
import { useWorldStore } from './store/worldStore.js';
import './App.css';

function Header() {
  const {
    selectedCampfireId, zoomOut, setShowCreateModal,
    setShowSearchPanel, setShowSettings, setShowArchive, user,
    getDayNight, weather, hopToRandomFire,
  } = useWorldStore();
  const { isNight } = getDayNight();

  return (
    <header
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, height: 60,
        backgroundColor: '#ffffff',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 20px', zIndex: 200,
        boxShadow: 'rgba(0, 0, 0, 0.08) 0px 2px 8px 0px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 32, height: 32, borderRadius: '50%', backgroundColor: '#000000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ color: '#ffffff', fontSize: 16, fontWeight: 700 }}>C</span>
        </div>
        <h1 style={{ margin: 0, fontFamily: 'system-ui', fontSize: 18, fontWeight: 700, color: '#000000', lineHeight: 1.4 }}>Campfire</h1>

        {user && (
          <button
            onClick={() => setShowSettings(true)}
            style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 12, padding: '4px 12px', background: '#efefef', border: 'none', borderRadius: 999, cursor: 'pointer' }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#e2e2e2'}
            onMouseLeave={(e) => e.currentTarget.style.background = '#efefef'}
          >
            <div style={{ width: 20, height: 20, borderRadius: '50%', backgroundColor: user.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 600, color: '#ffffff' }}>
              {user.nickname[0].toUpperCase()}
            </div>
            <span style={{ fontFamily: 'system-ui', fontSize: 13, fontWeight: 500, color: '#000000' }}>{user.nickname}</span>
            {user.mood && (
              <span style={{ fontFamily: 'system-ui', fontSize: 11, fontWeight: 500, color: '#8a8a9a', fontStyle: 'italic' }}>· {user.mood}</span>
            )}
            {user.xp > 0 && (
              <span style={{ fontFamily: 'system-ui', fontSize: 11, fontWeight: 500, color: '#afafaf' }}>🔥 {user.xp}XP</span>
            )}
          </button>
        )}

        {/* Weather + time indicator */}
        <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginLeft: 8 }}>
          <span style={{ fontSize: 14 }}>{isNight ? '🌙' : '☀️'}</span>
          {weather.type === 'rain' && <span style={{ fontSize: 14 }}>🌧️</span>}
          {weather.type === 'wind' && <span style={{ fontSize: 14 }}>💨</span>}
        </div>
      </div>

      <nav style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {!selectedCampfireId && (
          <>
            <button
              onClick={() => setShowCreateModal(true)}
              style={{ background: '#efefef', border: 'none', borderRadius: 999, padding: '8px 16px', fontFamily: 'system-ui', fontSize: 14, fontWeight: 500, color: '#000000', cursor: 'pointer' }}
              onMouseEnter={(e) => e.target.style.background = '#e2e2e2'}
              onMouseLeave={(e) => e.target.style.background = '#efefef'}
            >+ New Fire</button>
            <button
              onClick={() => setShowSearchPanel(true)}
              style={{ background: '#efefef', border: 'none', borderRadius: 999, padding: '8px 16px', fontFamily: 'system-ui', fontSize: 14, fontWeight: 500, color: '#000000', cursor: 'pointer' }}
              onMouseEnter={(e) => e.target.style.background = '#e2e2e2'}
              onMouseLeave={(e) => e.target.style.background = '#efefef'}
            >Search</button>
            <button
              onClick={hopToRandomFire}
              style={{ background: '#efefef', border: 'none', borderRadius: 999, padding: '8px 16px', fontFamily: 'system-ui', fontSize: 14, fontWeight: 500, color: '#000000', cursor: 'pointer' }}
              onMouseEnter={(e) => e.target.style.background = '#e2e2e2'}
              onMouseLeave={(e) => e.target.style.background = '#efefef'}
              title="Jump to a random campfire"
            >🎲 Hop</button>
          </>
        )}
        {selectedCampfireId && (
          <button onClick={zoomOut}
            style={{ background: '#efefef', border: 'none', borderRadius: 999, padding: '8px 16px', fontFamily: 'system-ui', fontSize: 14, fontWeight: 500, color: '#000000', cursor: 'pointer' }}
            onMouseEnter={(e) => e.target.style.background = '#e2e2e2'}
            onMouseLeave={(e) => e.target.style.background = '#efefef'}
          >Map View</button>
        )}
        {!selectedCampfireId && (
          <button onClick={() => setShowArchive(true)}
            style={{ background: '#efefef', border: 'none', borderRadius: 999, padding: '8px 16px', fontFamily: 'system-ui', fontSize: 14, fontWeight: 500, color: '#000000', cursor: 'pointer' }}
            onMouseEnter={(e) => e.target.style.background = '#e2e2e2'}
            onMouseLeave={(e) => e.target.style.background = '#efefef'}
          >Archive</button>
        )}
        {!user && (
          <button style={{ background: '#000000', border: 'none', borderRadius: 999, padding: '8px 16px', fontFamily: 'system-ui', fontSize: 14, fontWeight: 500, color: '#ffffff', cursor: 'pointer' }}
          >Sign In</button>
        )}
      </nav>
    </header>
  );
}

function InfoPanel() {
  const { selectedCampfireId, showChat, user } = useWorldStore();
  if (selectedCampfireId || showChat || !user) return null;

  return (
    <div style={{ position: 'fixed', top: 84, left: 24, maxWidth: 320, backgroundColor: '#ffffff', borderRadius: 12, padding: '20px 24px', boxShadow: 'rgba(0, 0, 0, 0.12) 0px 4px 16px 0px', zIndex: 100 }}>
      <h2 style={{ margin: '0 0 8px', fontFamily: 'system-ui', fontSize: 24, fontWeight: 700, color: '#000000', lineHeight: 1.33 }}>
        Welcome, {user.nickname}
      </h2>
      <p style={{ margin: '0 0 12px', fontFamily: 'system-ui', fontSize: 14, fontWeight: 400, color: '#4b4b4b', lineHeight: 1.5 }}>
        Explore the landscape and join conversations. Each glowing fire represents a live discussion. Click on a campfire to zoom in and chat.
      </p>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <span style={{ fontFamily: 'system-ui', fontSize: 12, fontWeight: 500, color: '#afafaf' }}>Scroll to zoom</span>
        <span style={{ color: '#afafaf' }}>·</span>
        <span style={{ fontFamily: 'system-ui', fontSize: 12, fontWeight: 500, color: '#afafaf' }}>Drag to pan</span>
        <span style={{ color: '#afafaf' }}>·</span>
        <span style={{ fontFamily: 'system-ui', fontSize: 12, fontWeight: 500, color: '#afafaf' }}>Click fire to join</span>
      </div>
    </div>
  );
}

function App() {
  const { showChat } = useWorldStore();
  useEffect(() => {
    useWorldStore.getState().startWeatherCycle();
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', backgroundColor: '#080810' }}>
      <Header />
      <MapCanvas />
      <InfoPanel />
      {showChat && <ChatPanel />}
      <Controls />
      <ToastNotifications />
      <RitualModePanel />
      <WhisperIndicator />
      <GhostMessagePrompt />
      <OnboardingScreen />
      <CreateCampfireModal />
      <SearchPanel />
      <SettingsPanel />
      <ProfileCard />
      <FireArchive />
    </div>
  );
}

export default App;
