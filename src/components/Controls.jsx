import { useWorldStore } from '../store/worldStore.js';

export default function Controls() {
  const { camera, zoomCamera, zoomOut, selectedCampfireId } = useWorldStore();

  function handleZoomIn() {
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    zoomCamera(1.2, centerX, centerY);
  }

  function handleZoomOut() {
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    zoomCamera(0.8, centerX, centerY);
  }

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        left: 24,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        zIndex: 100,
      }}
    >
      {/* Zoom controls */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          backgroundColor: '#ffffff',
          borderRadius: 12,
          boxShadow: 'rgba(0, 0, 0, 0.16) 0px 2px 8px 0px',
          overflow: 'hidden',
        }}
      >
        <button
          onClick={handleZoomIn}
          style={{
            width: 40,
            height: 40,
            background: '#ffffff',
            border: 'none',
            fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
            fontSize: 20,
            fontWeight: 500,
            color: '#000000',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background 0.15s ease',
          }}
          onMouseEnter={(e) => (e.target.style.background = '#f3f3f3')}
          onMouseLeave={(e) => (e.target.style.background = '#ffffff')}
        >
          +
        </button>
        <div style={{ height: 1, backgroundColor: '#efefef' }} />
        <button
          onClick={handleZoomOut}
          style={{
            width: 40,
            height: 40,
            background: '#ffffff',
            border: 'none',
            fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
            fontSize: 20,
            fontWeight: 500,
            color: '#000000',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background 0.15s ease',
          }}
          onMouseEnter={(e) => (e.target.style.background = '#f3f3f3')}
          onMouseLeave={(e) => (e.target.style.background = '#ffffff')}
        >
          −
        </button>
      </div>

      {/* Reset / Leave button */}
      {selectedCampfireId && (
        <button
          onClick={zoomOut}
          style={{
            background: '#000000',
            border: 'none',
            borderRadius: 999,
            padding: '10px 16px',
            fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
            fontSize: 13,
            fontWeight: 500,
            color: '#ffffff',
            cursor: 'pointer',
            boxShadow: 'rgba(0, 0, 0, 0.16) 0px 2px 8px 0px',
            transition: 'opacity 0.15s ease',
          }}
          onMouseEnter={(e) => (e.target.style.opacity = '0.8')}
          onMouseLeave={(e) => (e.target.style.opacity = '1')}
        >
          Back to Map
        </button>
      )}

      {/* Zoom level indicator */}
      <div
        style={{
          background: '#ffffff',
          borderRadius: 8,
          padding: '6px 10px',
          fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
          fontSize: 11,
          fontWeight: 500,
          color: '#afafaf',
          textAlign: 'center',
          boxShadow: 'rgba(0, 0, 0, 0.12) 0px 2px 8px 0px',
        }}
      >
        {Math.round(camera.zoom * 100)}%
      </div>
    </div>
  );
}
