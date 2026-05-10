import { useWorldStore } from '../store/worldStore.js';

export default function ToastNotifications() {
  const { toasts, removeToast } = useWorldStore();

  if (toasts.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 72,
        right: 16,
        zIndex: 500,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        pointerEvents: 'none',
      }}
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          onClick={() => removeToast(toast.id)}
          style={{
            pointerEvents: 'auto',
            backgroundColor: '#ffffff',
            borderRadius: 12,
            padding: '14px 18px',
            minWidth: 240,
            maxWidth: 360,
            boxShadow: 'rgba(0, 0, 0, 0.16) 0px 4px 16px 0px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            cursor: 'pointer',
            animation: 'slideInRight 0.3s ease, fadeOut 0.3s ease 4.7s',
            borderLeft: `4px solid ${
              toast.type === 'success' ? '#22c55e' :
              toast.type === 'error' ? '#ef4444' :
              toast.type === 'warning' ? '#f59e0b' : '#000000'
            }`,
          }}
        >
          {/* Icon */}
          <span style={{ fontSize: 18, flexShrink: 0 }}>
            {toast.type === 'success' ? '✓' :
             toast.type === 'error' ? '✕' :
             toast.type === 'warning' ? '!' : 'ℹ'}
          </span>

          {/* Message */}
          <span
            style={{
              fontFamily: 'system-ui, Helvetica Neue, Helvetica, Arial, sans-serif',
              fontSize: 14,
              fontWeight: 500,
              color: '#000000',
              lineHeight: 1.4,
            }}
          >
            {toast.message}
          </span>
        </div>
      ))}
    </div>
  );
}
