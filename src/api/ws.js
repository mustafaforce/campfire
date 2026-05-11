// Lightweight WebSocket client with auto-reconnect.
// Connects to /ws using the JWT stored in localStorage.

import { getToken } from './client.js';

const WS_BASE = import.meta.env.VITE_WS_URL || 'ws://localhost:8080/ws';

const RECONNECT_DELAYS_MS = [500, 1000, 2000, 4000, 8000]; // capped

class CampfireSocket {
  constructor() {
    this.ws = null;
    this.connected = false;
    this.handlers = new Set();
    this.subscriptions = new Set(); // campfireIds to re-subscribe after reconnect
    this.reconnectAttempt = 0;
    this.shouldReconnect = false;
    this.pingTimer = null;
  }

  connect() {
    const token = getToken();
    if (!token) {
      // No token — skip WS entirely. Guests get no real-time push.
      return;
    }
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    this.shouldReconnect = true;
    const url = `${WS_BASE}?token=${encodeURIComponent(token)}`;

    try {
      this.ws = new WebSocket(url);
    } catch (err) {
      this.scheduleReconnect();
      return;
    }

    this.ws.addEventListener('open', () => {
      this.connected = true;
      this.reconnectAttempt = 0;
      // Re-subscribe to all rooms we were in
      for (const cid of this.subscriptions) {
        this._sendRaw({ type: 'subscribe', campfire_id: cid });
      }
      // Heartbeat
      if (this.pingTimer) clearInterval(this.pingTimer);
      this.pingTimer = setInterval(() => this._sendRaw({ type: 'ping' }), 25000);
    });

    this.ws.addEventListener('message', (e) => {
      let evt;
      try { evt = JSON.parse(e.data); }
      catch { return; }
      for (const h of this.handlers) {
        try { h(evt); } catch { /* swallow */ }
      }
    });

    this.ws.addEventListener('close', () => {
      this.connected = false;
      if (this.pingTimer) { clearInterval(this.pingTimer); this.pingTimer = null; }
      if (this.shouldReconnect) this.scheduleReconnect();
    });

    this.ws.addEventListener('error', () => {
      // close event will follow; reconnect handled there
    });
  }

  scheduleReconnect() {
    const delay = RECONNECT_DELAYS_MS[Math.min(this.reconnectAttempt, RECONNECT_DELAYS_MS.length - 1)];
    this.reconnectAttempt += 1;
    setTimeout(() => {
      if (this.shouldReconnect) this.connect();
    }, delay);
  }

  disconnect() {
    this.shouldReconnect = false;
    if (this.pingTimer) { clearInterval(this.pingTimer); this.pingTimer = null; }
    if (this.ws) {
      try { this.ws.close(); } catch { /* ignore */ }
      this.ws = null;
    }
    this.subscriptions.clear();
    this.connected = false;
  }

  /** Register an event handler. Returns an unsubscribe function. */
  on(handler) {
    this.handlers.add(handler);
    return () => this.handlers.delete(handler);
  }

  subscribe(campfireId) {
    this.subscriptions.add(campfireId);
    this._sendRaw({ type: 'subscribe', campfire_id: campfireId });
  }

  unsubscribe(campfireId) {
    this.subscriptions.delete(campfireId);
    this._sendRaw({ type: 'unsubscribe', campfire_id: campfireId });
  }

  /** Notify others in the campfire that this user is typing. */
  sendTyping(campfireId) {
    this._sendRaw({ type: 'typing', campfire_id: campfireId });
  }

  _sendRaw(obj) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    try { this.ws.send(JSON.stringify(obj)); }
    catch { /* swallow */ }
  }
}

// Singleton — one socket per browser tab.
export const socket = new CampfireSocket();
