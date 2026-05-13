import { create } from 'zustand';
import { latLngToWorld, worldToLatLng } from '../utils/worldMap.js';
import * as authApi from '../api/auth.js';
import * as campfiresApi from '../api/campfires.js';
import * as messagesApi from '../api/messages.js';
import * as usersApi from '../api/users.js';
import * as unreadApi from '../api/unread.js';
import { getToken } from '../api/client.js';
import { socket } from '../api/ws.js';

// Apply a reaction toggle for a given user to the reactions array.
// `add=true` adds the userId; `add=false` removes them. Drops empty emoji buckets.
function applyReactionToggle(reactions, emoji, userId, add) {
  const idx = reactions.findIndex(r => r.emoji === emoji);
  if (add) {
    if (idx === -1) return [...reactions, { emoji, users: [userId] }];
    const r = reactions[idx];
    if (r.users.includes(userId)) return reactions;
    const next = [...reactions];
    next[idx] = { ...r, users: [...r.users, userId] };
    return next;
  }
  // remove
  if (idx === -1) return reactions;
  const r = reactions[idx];
  const users = r.users.filter(u => u !== userId);
  if (users.length === 0) {
    const next = [...reactions];
    next.splice(idx, 1);
    return next;
  }
  const next = [...reactions];
  next[idx] = { ...r, users };
  return next;
}

// Convert backend message shape → frontend message shape used by ChatPanel.
function backendToFrontendMessage(b) {
  // Backend reactions: [{emoji, count, user_ids:[]}, ...]
  // Frontend reactions: [{emoji, users:[userId]}, ...] (count derived from users.length)
  const reactions = (b.reactions || []).map((r) => ({
    emoji: r.emoji,
    users: r.user_ids || [],
  }));
  return {
    id: b.id,
    userId: b.user_id,
    user: b.nickname,
    userColor: b.user_color,
    text: b.text,
    time: new Date(b.created_at).getTime(),
    reactions,
    pinned: !!b.pinned,
    replyToId: b.reply_to_id || null,
  };
}

// Convert backend campfire shape (lat/lng) → frontend internal shape (x/y + extras).
function backendToFrontendCampfire(b) {
  const { x, y } = latLngToWorld(b.lat, b.lng);
  return {
    id: b.id,
    name: b.name,
    description: b.description || '',
    subject: b.subject || 'random',
    city: b.city,
    lat: b.lat,
    lng: b.lng,
    x, y,
    activity: b.activity,
    participants: b.participant_count,
    cluster: b.cluster,
    theme: b.theme || 'classic',
    visibility: b.visibility,
    creatorId: b.creator_id,
    archivedAt: b.archived_at,
    // Frontend-only fields (filled lazily later from /messages, etc.)
    messages: [],
    userIds: [],
    artifacts: [],
    ghostMessage: null,
  };
}

const loadUser = () => {
  try {
    const saved = localStorage.getItem('campfire-user');
    return saved ? JSON.parse(saved) : null;
  } catch { return null; }
};
const saveUser = (user) => {
  if (user) localStorage.setItem('campfire-user', JSON.stringify(user));
  else localStorage.removeItem('campfire-user');
};

const AVATAR_COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F'];

// === FIRE THEMES ===
const FIRE_THEMES = {
  classic: { name: 'Classic', inner: '#FFEB3B', mid: '#FF9800', outer: '#F44336' },
  purple: { name: 'Purple', inner: '#E040FB', mid: '#9C27B0', outer: '#4A148C' },
  green: { name: 'Green', inner: '#69F0AE', mid: '#00E676', outer: '#1B5E20' },
  blue: { name: 'Blue', inner: '#80D8FF', mid: '#00B0FF', outer: '#01579B' },
  pink: { name: 'Pink', inner: '#FF80AB', mid: '#F50057', outer: '#880E4F' },
  neon: { name: 'Neon', inner: '#EEFF41', mid: '#76FF03', outer: '#64DD17' },
};

// === AVAILABLE MOODS ===
const AVAILABLE_MOODS = ['vibing', 'yapping', 'lurking', 'in my feels', 'open to chat', 'AFK'];

const MOCK_USERS = [
  { id: 'u1', nickname: 'Alice', color: '#FF6B6B' },
  { id: 'u2', nickname: 'Bob', color: '#4ECDC4' },
  { id: 'u3', nickname: 'Charlie', color: '#45B7D1' },
  { id: 'u4', nickname: 'Diana', color: '#96CEB4' },
  { id: 'u5', nickname: 'Eve', color: '#FFEAA7' },
  { id: 'u6', nickname: 'Frank', color: '#DDA0DD' },
  { id: 'u7', nickname: 'Grace', color: '#98D8C8' },
  { id: 'u8', nickname: 'Henry', color: '#F7DC6F' },
];

const genId = () => crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

// Campfires at real-world locations (lat, lng)
const CAMPFIRE_LOCATIONS = [
  { id: '1', name: 'General Chat', lat: 40.7, lng: -74.0, city: 'New York', subject: 'random', activity: 0.9, participants: 12, userIds: ['u1','u2','u3','u4','u5'], cluster: 'americas', theme: 'classic' },
  { id: '2', name: 'Tech Talk', lat: 37.8, lng: -122.4, city: 'San Francisco', subject: 'tech', activity: 0.7, participants: 8, userIds: ['u2','u3','u6'], cluster: 'americas', theme: 'classic' },
  { id: '3', name: 'Music Share', lat: 51.5, lng: -0.1, city: 'London', subject: 'music', activity: 0.4, participants: 5, userIds: ['u1','u4','u7'], cluster: 'europe', theme: 'classic' },
  { id: '4', name: 'Design Lounge', lat: 48.9, lng: 2.3, city: 'Paris', subject: 'art', activity: 0.85, participants: 15, userIds: ['u3','u5','u6','u8'], cluster: 'europe', theme: 'classic' },
  { id: '5', name: 'Late Night', lat: 35.7, lng: 139.7, city: 'Tokyo', subject: 'random', activity: 0.2, participants: 3, userIds: ['u1','u2'], cluster: 'asia', theme: 'classic' },
  { id: '6', name: 'Food & Cooking', lat: 19.4, lng: 72.9, city: 'Mumbai', subject: 'food', activity: 0.6, participants: 7, userIds: ['u4','u5','u7'], cluster: 'asia', theme: 'classic' },
  { id: '7', name: 'Gaming', lat: 37.6, lng: 127.0, city: 'Seoul', subject: 'gaming', activity: 0.95, participants: 20, userIds: ['u2','u3','u6','u8'], cluster: 'asia', theme: 'classic' },
  { id: '8', name: 'Books', lat: -33.9, lng: 151.2, city: 'Sydney', subject: 'books', activity: 0.3, participants: 4, userIds: ['u1','u7'], cluster: 'oceania', theme: 'classic' },
];

const MOCK_CAMPFIRES = CAMPFIRE_LOCATIONS.map(cf => {
  const { x, y } = latLngToWorld(cf.lat, cf.lng);
  return { ...cf, x, y, messages: [] };
});

const CLUSTER_NAMES = {
  americas: 'Americas',
  europe: 'Europe',
  asia: 'Asia-Pacific',
  oceania: 'Oceania',
};

const INITIAL_MESSAGES = [
  { id: '1', user: 'Alice', text: 'Hey everyone!', time: Date.now() - 60000, reactions: [] },
  { id: '2', user: 'Bob', text: "What's up?", time: Date.now() - 50000, reactions: [] },
  { id: '3', user: 'Charlie', text: 'Great to be here', time: Date.now() - 40000, reactions: [] },
];

MOCK_CAMPFIRES.forEach(cf => {
  cf.messages = INITIAL_MESSAGES.map(m => ({ ...m, id: `${cf.id}-${m.id}` }));
  cf.artifacts = [];
  cf.ghostMessage = null;
});

const INITIAL_PRESENCE = {};
MOCK_USERS.forEach(u => {
  INITIAL_PRESENCE[u.id] = Math.random() > 0.3 ? 'online' : Math.random() > 0.5 ? 'away' : 'offline';
});

const ARCHIVED_CAMPFIRES = [
  { id: 'a1', name: 'Startup Ideas', ...latLngToWorld(34.1, -118.2), activity: 0.05, participants: 0, messages: [ // Los Angeles
    { id: 'm1', user: 'Alice', text: 'Anyone working on something cool?', time: Date.now() - 86400000 * 3, reactions: [] },
    { id: 'm2', user: 'Bob', text: 'I have an idea for a gardening app', time: Date.now() - 86400000 * 3 + 300000, reactions: [] },
  ], artifacts: [] },
  { id: 'a2', name: 'Movie Night', ...latLngToWorld(52.5, 13.4), activity: 0.05, participants: 0, messages: [ // Berlin
    { id: 'm3', user: 'Diana', text: 'What should we watch tonight?', time: Date.now() - 86400000 * 5, reactions: [] },
  ], artifacts: [] },
];

// Footprints: trails between fires
const FOOTPRINT_TRAILS = [
  { fromId: '1', toId: '2', intensity: 0.8, users: ['u1', 'u2', 'u3'] },
  { fromId: '1', toId: '4', intensity: 0.6, users: ['u3', 'u5'] },
  { fromId: '2', toId: '7', intensity: 0.9, users: ['u2', 'u3', 'u6'] },
  { fromId: '3', toId: '6', intensity: 0.5, users: ['u4', 'u7'] },
  { fromId: '4', toId: '7', intensity: 0.4, users: ['u6'] },
  { fromId: '5', toId: '7', intensity: 0.3, users: ['u1'] },
];

export { FIRE_THEMES, AVAILABLE_MOODS };

// Standalone utility — NOT in store to avoid getSnapshot issues
export function getDayNight(offset = 0) {
  const hour = (new Date().getHours() + offset) % 24;
  return { hour, isNight: hour < 6 || hour > 20 };
}

export const useWorldStore = create((set, get) => ({
  // === CONSTANTS ===
  fireThemes: FIRE_THEMES,
  availableMoods: AVAILABLE_MOODS,

  // === DARK MODE ===
  darkMode: true,
  toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),

  // === TYPING INDICATORS ===
  typingUsers: {}, // { campfireId: [{ userId, nickname, time }] }
  _typingTimers: {},
  setTyping: (campfireId, userId, nickname) => {
    const timerKey = `${campfireId}-${userId}`;
    const timers = get()._typingTimers;
    // Debounce: skip if already set within last 2s
    if (timers[timerKey] && Date.now() - timers[timerKey] < 2000) return;
    set((s) => {
      const existing = s.typingUsers[campfireId] || [];
      const filtered = existing.filter(t => t.userId !== userId);
      return {
        typingUsers: { ...s.typingUsers, [campfireId]: [...filtered, { userId, nickname, time: Date.now() }] },
        _typingTimers: { ...s._typingTimers, [timerKey]: Date.now() },
      };
    });
    // If this is the local user typing, broadcast over WS to other clients
    if (userId === 'self' || (get().user && userId === get().user.id)) {
      socket.sendTyping(campfireId);
    }
  },
  clearTyping: (campfireId, userId) => set((s) => ({
    typingUsers: { ...s.typingUsers, [campfireId]: (s.typingUsers[campfireId] || []).filter(t => t.userId !== userId) },
  })),

  // === PRESENCE ===
  presence: INITIAL_PRESENCE, // { userId: 'online' | 'away' | 'offline' }
  setPresence: (userId, status) => set((s) => ({ presence: { ...s.presence, [userId]: status } })),

  // === UNREAD ===
  unreadCounts: {}, // { campfireId: number } — hydrated from GET /unread after auth
  incrementUnread: (campfireId) => set((s) => ({
    unreadCounts: { ...s.unreadCounts, [campfireId]: (s.unreadCounts[campfireId] || 0) + 1 },
  })),
  clearUnread: (campfireId) => set((s) => ({
    unreadCounts: { ...s.unreadCounts, [campfireId]: 0 },
  })),
  loadUnread: async () => {
    if (!getToken()) return;
    try {
      const counts = await unreadApi.fetchUnread();
      set({ unreadCounts: counts });
    } catch {
      // guest or network — leave empty
    }
  },

  // === THREAD REPLIES ===
  replyTo: null, // { msgId, user, text } — current reply target
  setReplyTo: (msg) => set({ replyTo: msg }),
  clearReplyTo: () => set({ replyTo: null }),

  // === USER ===
  user: loadUser(),
  avatarColors: AVATAR_COLORS,
  users: MOCK_USERS,

  setUser: (nickname, color) => {
    const user = { nickname, color, joinedAt: Date.now(), xp: 0, streak: 0, mood: null };
    saveUser(user);
    set({ user });
  },

  signUp: async (email, password, nickname, color) => {
    try {
      const user = await authApi.signUp(email, password, nickname, color);
      saveUser(user);
      set({ user });
      get().connectRealtime();
      get().loadUnread();
      get().addToast(`Welcome, ${user.nickname}! Your account is ready.`, 'success');
      return true;
    } catch (err) {
      get().addToast(err.message || 'Sign-up failed', 'error');
      return false;
    }
  },

  signIn: async (email, password) => {
    try {
      const user = await authApi.signIn(email, password);
      saveUser(user);
      set({ user });
      get().connectRealtime();
      get().loadUnread();
      get().addToast(`Welcome back, ${user.nickname}!`, 'success');
      return true;
    } catch (err) {
      get().addToast(err.message || 'Sign-in failed', 'error');
      return false;
    }
  },

  signOut: async () => {
    get().disconnectRealtime();
    await authApi.signOut();
    saveUser(null);
    set({ user: null, unreadCounts: {} });
  },

  // Validate stored token on app load. If valid, refreshes user from server.
  // If invalid/expired, clears local user. Returns the validated user or null.
  hydrateUserFromToken: async () => {
    if (!getToken()) return null;
    const user = await authApi.fetchMe();
    if (user) {
      saveUser(user);
      set({ user });
      get().connectRealtime();
      get().loadUnread();
      return user;
    }
    // Token rejected — clear local user too
    saveUser(null);
    set({ user: null });
    return null;
  },

  // === REALTIME (WebSocket) ===
  _wsUnsubscribe: null,

  connectRealtime: () => {
    // Idempotent — bail if handler already wired
    if (get()._wsUnsubscribe) return;
    socket.connect();
    const off = socket.on((evt) => {
      switch (evt.type) {
        case 'message': {
          const m = evt.payload;
          if (!m) return;
          // Skip if this user is the sender (they already optimistically have it)
          const me = get().user;
          if (me && me.id === m.user_id) {
            // Make sure local copy isn't duplicated; if missing, append
            const cf = get().campfires.find((c) => c.id === m.campfire_id);
            if (cf && cf.messages.some((x) => x.id === m.id)) return;
          }
          const mapped = backendToFrontendMessage(m);
          set((s) => ({
            campfires: s.campfires.map((cf) =>
              cf.id === m.campfire_id
                ? cf.messages.some((x) => x.id === mapped.id)
                  ? cf
                  : { ...cf, messages: [...cf.messages, mapped], activity: Math.min(1, cf.activity + 0.05) }
                : cf
            ),
          }));
          // Unread for non-active fires
          if (get().selectedCampfireId !== m.campfire_id) {
            get().incrementUnread(m.campfire_id);
          }
          break;
        }
        case 'typing': {
          if (!evt.campfire_id || !evt.user_id) return;
          get().setTyping(evt.campfire_id, evt.user_id, evt.nickname || 'Someone');
          break;
        }
        case 'reaction': {
          const p = evt.payload;
          if (!p) return;
          // p: { message_id, user_id, emoji, added }
          // applyReactionToggle is idempotent so safe to apply even if we
          // already updated optimistically — adds are no-op on duplicate user.
          set((s) => ({
            campfires: s.campfires.map(cf => ({
              ...cf,
              messages: cf.messages.map(m => {
                if (m.id !== p.message_id) return m;
                const reactions = applyReactionToggle(m.reactions || [], p.emoji, p.user_id, p.added);
                return { ...m, reactions };
              })
            }))
          }));
          break;
        }
        case 'presence': {
          if (!evt.user_id) return;
          const status = evt.payload?.status || 'offline';
          get().setPresence(evt.user_id, status);
          break;
        }
        case 'pong':
        case 'error':
        default:
          // ignore for now
          break;
      }
    });
    set({ _wsUnsubscribe: off });
  },

  disconnectRealtime: () => {
    const off = get()._wsUnsubscribe;
    if (off) off();
    socket.disconnect();
    set({ _wsUnsubscribe: null });
  },

  // Update the current user via backend.
  // Persists nickname/color/mood. Falls back to local-only if not signed in.
  updateUser: async (updates) => {
    const current = get().user;
    if (!current) return false;
    // Guest (no email) → local only
    if (!current.email) {
      const newUser = { ...current, ...updates };
      saveUser(newUser);
      set({ user: newUser });
      return true;
    }
    // Pick out only fields backend accepts
    const patch = {};
    if (updates.nickname !== undefined) patch.nickname = updates.nickname;
    if (updates.color !== undefined) patch.color = updates.color;
    if (updates.mood !== undefined) patch.mood = updates.mood;
    // If nothing recognised, just merge locally (e.g. xp/streak changes flow through addXp)
    if (Object.keys(patch).length === 0) {
      const newUser = { ...current, ...updates };
      saveUser(newUser);
      set({ user: newUser });
      return true;
    }
    try {
      const fresh = await usersApi.updateMe(patch);
      // Merge any local-only fields (xp accumulator etc.) back in
      const merged = { ...current, ...fresh };
      saveUser(merged);
      set({ user: merged });
      return true;
    } catch (err) {
      get().addToast(`Update failed: ${err.message}`, 'error');
      return false;
    }
  },
  addXp: (amount) => set((s) => {
    if (!s.user) return {};
    const newUser = { ...s.user, xp: (s.user.xp || 0) + amount };
    saveUser(newUser);
    return { user: newUser };
  }),
  setMood: async (mood) => {
    // Persist via updateUser (server when signed in, local for guests).
    // Empty string clears the mood on backend.
    await get().updateUser({ mood: mood || '' });
  },

  // === CAMERA ===
  camera: { x: 0, y: -3000, zoom: 0.08, targetX: null, targetY: null, targetZoom: null, isAnimating: false },
  setCamera: (camera) => set({ camera }),
  panCamera: (dx, dy) => set((s) => ({ camera: { ...s.camera, x: s.camera.x + dx / s.camera.zoom, y: s.camera.y + dy / s.camera.zoom } })),
  zoomCamera: (factor, centerX, centerY) => set((s) => {
    const newZoom = Math.max(0.03, Math.min(3, s.camera.zoom * factor));
    return { camera: { ...s.camera, x: ((centerX / s.camera.zoom) + s.camera.x) - (centerX / newZoom), y: ((centerY / s.camera.zoom) + s.camera.y) - (centerY / newZoom), zoom: newZoom } };
  }),
  animateToCampfire: (campfireId) => {
    const cf = get().campfires.find((c) => c.id === campfireId);
    if (!cf) return;
    // Unsubscribe from any previously-active fire
    const prev = get().selectedCampfireId;
    if (prev && prev !== campfireId) socket.unsubscribe(prev);
    set({ camera: { ...get().camera, targetX: cf.x, targetY: cf.y, targetZoom: 1.2, isAnimating: true }, selectedCampfireId: campfireId, showChat: true, enlargedChat: false, showProfile: null });
    get().clearUnread(campfireId);
    // Persist read-state server-side (best effort; ignored if guest or not a member).
    if (getToken()) {
      unreadApi.markRead(campfireId).catch(() => {});
    }
    // Load real messages from backend for this fire
    get().loadMessages(campfireId);
    // Subscribe for realtime updates
    socket.subscribe(campfireId);
  },
  zoomOut: () => {
    const prev = get().selectedCampfireId;
    if (prev) socket.unsubscribe(prev);
    set({ camera: { ...get().camera, targetX: 0, targetY: -3000, targetZoom: 0.08, isAnimating: true }, selectedCampfireId: null, showChat: false, enlargedChat: false, showProfile: null });
  },
  updateCameraAnimation: (dt) => {
    const { camera } = get();
    if (!camera.isAnimating) return;
    const speed = 5;
    const mix = Math.min(1, dt * speed);
    const lerp = (a, b) => a + (b - a) * mix;
    const newX = camera.targetX !== null ? lerp(camera.x, camera.targetX) : camera.x;
    const newY = camera.targetY !== null ? lerp(camera.y, camera.targetY) : camera.y;
    // Log-lerp for zoom (handles large ratio changes like 1.2 → 0.08 smoothly)
    let newZoom = camera.zoom;
    if (camera.targetZoom !== null) {
      const logCur = Math.log(camera.zoom);
      const logTgt = Math.log(camera.targetZoom);
      newZoom = Math.exp(logCur + (logTgt - logCur) * mix);
    }
    const isDone = Math.abs(newX - (camera.targetX ?? newX)) < 1 && Math.abs(newY - (camera.targetY ?? newY)) < 1 && Math.abs(newZoom - (camera.targetZoom ?? newZoom)) < 0.002;
    set({ camera: { ...camera, x: newX, y: newY, zoom: newZoom, isAnimating: !isDone } });
  },

  // === CAMPFIRES ===
  campfires: MOCK_CAMPFIRES,
  archivedCampfires: ARCHIVED_CAMPFIRES,
  selectedCampfireId: null,
  clusterNames: CLUSTER_NAMES,
  footprintTrails: FOOTPRINT_TRAILS,

  // Load all visible campfires from backend. Replaces store array.
  loadCampfires: async (opts = {}) => {
    try {
      const list = await campfiresApi.listCampfires(opts);
      const mapped = list.map(backendToFrontendCampfire);
      set({ campfires: mapped });
      return mapped;
    } catch (err) {
      get().addToast(`Failed to load campfires: ${err.message}`, 'error');
      return [];
    }
  },

  createCampfireAtPosition: async (worldX, worldY) => {
    const name = `Fire ${get().campfires.length + 1}`;
    const { lat, lng } = worldToLatLng(worldX, worldY);
    return get().createCampfire(name, '', lat, lng, 'classic', 'public', 'random');
  },

  // createCampfire now accepts (name, description, lat, lng, theme, visibility, subject)
  // — note: switched from worldX/worldY to lat/lng so backend can store real coords.
  createCampfire: async (name, description, lat, lng, theme, visibility, subject) => {
    if (!get().user || !get().user.email) {
      get().addToast('Sign in to create a fire', 'error');
      get().setShowAuth(true);
      return null;
    }
    try {
      const created = await campfiresApi.createCampfire({
        name,
        description: description || '',
        subject: subject || 'random',
        lat,
        lng,
        theme: theme || 'classic',
        visibility: visibility || 'public',
      });
      const cf = backendToFrontendCampfire(created);
      set((s) => ({ campfires: [...s.campfires, cf] }));
      get().animateToCampfire(cf.id);
      get().addToast(`Created "${name}" campfire`, 'success');
      get().addXp(10);
      return cf.id;
    } catch (err) {
      get().addToast(`Create failed: ${err.message}`, 'error');
      return null;
    }
  },
  setFireTheme: (campfireId, theme) => set((s) => ({
    campfires: s.campfires.map(cf =>
      cf.id === campfireId ? { ...cf, theme } : cf
    ),
  })),
  rekindleCampfire: (archiveId) => {
    const archived = get().archivedCampfires.find((cf) => cf.id === archiveId);
    if (!archived) return;
    const revived = { ...archived, id: genId(), activity: 0.8, participants: 1, artifacts: [], ghostMessage: null, cluster: 'central' };
    set((s) => ({ campfires: [...s.campfires, revived], archivedCampfires: s.archivedCampfires.filter((cf) => cf.id !== archiveId) }));
    get().animateToCampfire(revived.id);
    get().addToast(`Rekindled "${revived.name}"`, 'success');
    get().addXp(5);
  },
  mergeCampfires: (id1, id2) => set((s) => {
    const cf1 = s.campfires.find(c => c.id === id1);
    const cf2 = s.campfires.find(c => c.id === id2);
    if (!cf1 || !cf2) return {};
    const merged = {
      ...cf1,
      name: `${cf1.name} + ${cf2.name}`,
      participants: cf1.participants + cf2.participants,
      activity: Math.min(1, (cf1.activity + cf2.activity) * 0.8),
      messages: [...cf1.messages, ...cf2.messages],
      userIds: [...new Set([...cf1.userIds, ...cf2.userIds])],
      artifacts: [...(cf1.artifacts || []), ...(cf2.artifacts || [])],
    };
    get().addToast(`Merged "${cf1.name}" into "${cf2.name}"`, 'success');
    get().addXp(15);
    return { campfires: [...s.campfires.filter(c => c.id !== id1 && c.id !== id2), merged] };
  }),

  hopToRandomFire: () => {
    const { campfires, selectedCampfireId } = get();
    const others = campfires.filter(cf => cf.id !== selectedCampfireId);
    if (others.length === 0) return;
    const target = others[Math.floor(Math.random() * others.length)];
    get().addToast(`Hopping to ${target.name}...`, 'info');
    get().animateToCampfire(target.id);
  },

  // === SPECTATOR MODE (zoom-based) ===
  isSpectating: (zoom) => zoom < 0.7,

  // === REACTIONS ===
  // Legacy in-memory add (kept for old code paths). Prefer toggleReaction.
  addReaction: (campfireId, messageId, emoji, userId) => set((s) => ({
    campfires: s.campfires.map(cf =>
      cf.id === campfireId
        ? { ...cf, messages: cf.messages.map(m => m.id === messageId ? { ...m, reactions: [...(m.reactions || []), { emoji, userId, time: Date.now() }] } : m) }
        : cf
    ),
  })),

  // Toggle a reaction: if the current user already reacted with that emoji,
  // remove it; otherwise add it. Optimistic local update + API call.
  toggleReaction: async (campfireId, messageId, emoji) => {
    const me = get().user;
    if (!me || !me.email) { get().setShowAuth(true); return; }
    const cf = get().campfires.find(c => c.id === campfireId);
    const msg = cf?.messages.find(m => m.id === messageId);
    if (!msg) return;
    const existing = (msg.reactions || []).find(r => r.emoji === emoji);
    const alreadyReacted = existing && existing.users.includes(me.id);

    // Optimistic update
    set((s) => ({
      campfires: s.campfires.map(c => c.id !== campfireId ? c : {
        ...c,
        messages: c.messages.map(m => {
          if (m.id !== messageId) return m;
          const reactions = applyReactionToggle(m.reactions || [], emoji, me.id, !alreadyReacted);
          return { ...m, reactions };
        })
      })
    }));

    // Fire and forget API
    try {
      if (alreadyReacted) {
        await messagesApi.removeReaction(messageId, emoji);
      } else {
        await messagesApi.addReaction(messageId, emoji);
      }
    } catch (err) {
      // Roll back optimistic change
      set((s) => ({
        campfires: s.campfires.map(c => c.id !== campfireId ? c : {
          ...c,
          messages: c.messages.map(m => {
            if (m.id !== messageId) return m;
            const reactions = applyReactionToggle(m.reactions || [], emoji, me.id, alreadyReacted);
            return { ...m, reactions };
          })
        })
      }));
      get().addToast(`Reaction failed: ${err.message}`, 'error');
    }
  },
  addReactionParticle: (x, y, emoji) => set((s) => ({
    reactionParticles: [...s.reactionParticles, { x, y, emoji, vy: -80 - Math.random() * 60, life: 1, createdAt: Date.now() }],
  })),

  // === ARTIFACTS (pinned messages) ===
  pinArtifact: (campfireId, message) => set((s) => ({
    campfires: s.campfires.map(cf =>
      cf.id === campfireId
        ? { ...cf, artifacts: [...(cf.artifacts || []), { ...message, pinnedAt: Date.now() }] }
        : cf
    ),
  })),
  unpinArtifact: (campfireId, messageId) => set((s) => ({
    campfires: s.campfires.map(cf =>
      cf.id === campfireId
        ? { ...cf, artifacts: (cf.artifacts || []).filter(a => a.id !== messageId) }
        : cf
    ),
  })),

  // === GHOST FIRES ===
  setGhostMessage: (campfireId, message) => set((s) => ({
    campfires: s.campfires.map(cf => cf.id === campfireId ? { ...cf, ghostMessage: message } : cf),
  })),

  // === WHISPER MODE ===
  whisperMode: false,
  whisperTarget: null,
  setWhisperMode: (target) => set({ whisperMode: !!target, whisperTarget: target }),

  // === RITUAL MODE ===
  ritualMode: null, // 'story-circle' | 'spark-round' | null
  ritualRound: 0,
  ritualRevealed: [],
  setRitualMode: (mode) => set({ ritualMode: mode, ritualRound: 0, ritualRevealed: [] }),
  submitRitualMessage: (campfireId, text) => {
    const { ritualMode, user } = get();
    if (!user) return;
    const msg = { id: `ritual-${Date.now()}`, user: user.nickname, text, time: Date.now(), reactions: [] };
    if (ritualMode === 'story-circle') {
      // Single speaker - append immediately
      set((s) => ({ campfires: s.campfires.map(cf => cf.id === campfireId ? { ...cf, messages: [...cf.messages, msg] } : cf) }));
    } else if (ritualMode === 'spark-round') {
      set((s) => {
        const updatedRevealed = [...s.ritualRevealed, msg];
        const round = s.ritualRound + 1;
        if (updatedRevealed.length >= 3) {
          return {
            campfires: s.campfires.map(cf => cf.id === campfireId ? { ...cf, messages: [...cf.messages, ...updatedRevealed] } : cf),
            ritualRevealed: [],
            ritualRound: 0,
          };
        }
        return { ritualRevealed: updatedRevealed, ritualRound: round };
      });
    }
  },
  endRitual: () => set({ ritualMode: null, ritualRound: 0, ritualRevealed: [] }),

  // === SPEECH BUBBLES ===
  speechBubbles: [],
  addSpeechBubble: (campfireId, user, text) => set((s) => ({
    speechBubbles: [...s.speechBubbles.filter((b) => b.campfireId !== campfireId || Date.now() - b.createdAt < 4000), { campfireId, user, text, createdAt: Date.now() }],
  })),

  // === AUDIO ===
  audioEnabled: false,
  toggleAudio: () => set((s) => ({ audioEnabled: !s.audioEnabled })),

  // === DAY/NIGHT CYCLE ===
  dayNightOffset: 0, // hours offset from server (0 = local time)

  // === WEATHER ===
  weather: { type: 'clear', intensity: 0 }, // clear | rain | wind
  setWeather: (type, intensity) => set({ weather: { type, intensity } }),

  _weatherStarted: false,
  startWeatherCycle: () => {
    if (get()._weatherStarted) return;
    set({ _weatherStarted: true });
    const cycle = () => {
      const types = ['clear', 'clear', 'clear', 'rain', 'wind'];
      const type = types[Math.floor(Math.random() * types.length)];
      const intensity = type === 'clear' ? 0 : 0.2 + Math.random() * 0.5;
      get().setWeather(type, intensity);
    };
    cycle();
    setInterval(cycle, 120000); // New weather every 2 minutes
  },

  // === GHOST PROMPT ===
  showGhostPrompt: false,
  ghostPromptCampfireId: null,
  setGhostPrompt: (show, campfireId) => set({ showGhostPrompt: show, ghostPromptCampfireId: campfireId || null }),

  // === MESSAGES ===
  reactionParticles: [],
  // Load messages from backend for a campfire and put them on the campfire.messages array.
  loadMessages: async (campfireId, opts = {}) => {
    try {
      const list = await messagesApi.listMessages(campfireId, opts);
      const mapped = list.map(backendToFrontendMessage);
      set((s) => ({
        campfires: s.campfires.map((cf) =>
          cf.id === campfireId ? { ...cf, messages: mapped } : cf
        ),
      }));
      return mapped;
    } catch (err) {
      get().addToast(`Failed to load messages: ${err.message}`, 'error');
      return [];
    }
  },

  // Send a message via the backend, then append to local state.
  // Returns the created message or null on failure.
  sendMessage: async (campfireId, text, replyToId) => {
    if (!get().user || !get().user.email) {
      get().setShowAuth(true);
      return null;
    }
    try {
      const created = await messagesApi.sendMessage(campfireId, text, replyToId);
      const msg = backendToFrontendMessage(created);
      set((s) => ({
        campfires: s.campfires.map((cf) =>
          cf.id === campfireId
            ? { ...cf, messages: [...cf.messages, msg], activity: Math.min(1, cf.activity + 0.05) }
            : cf
        ),
      }));
      get().addSpeechBubble(campfireId, msg.user, msg.text);
      get().addXp(2);
      get().clearTyping(campfireId, msg.userId || 'self');
      return msg;
    } catch (err) {
      get().addToast(`Send failed: ${err.message}`, 'error');
      return null;
    }
  },

  addMessage: (campfireId, message) => {
    set((s) => ({
      campfires: s.campfires.map((cf) =>
        cf.id === campfireId
          ? { ...cf, messages: [...cf.messages, { ...message, reactions: [] }], activity: Math.min(1, cf.activity + 0.05) }
          : cf
      ),
    }));
    get().addSpeechBubble(campfireId, message.user, message.text);
    get().addXp(2);
    get().clearTyping(campfireId, message.userId || 'self');
    // Unread for non-active fires
    if (get().selectedCampfireId !== campfireId) {
      get().incrementUnread(campfireId);
    }
    // If activity was very low, this was a ghost reply
    const cf = get().campfires.find(c => c.id === campfireId);
    if (cf && cf.ghostMessage) {
      set((s) => ({
        campfires: s.campfires.map(c => c.id === campfireId ? { ...c, ghostMessage: null } : c),
      }));
      get().addToast('A ghost fire flickers back to life!', 'success');
    }
  },

  // === UI STATE ===
  showChat: false, enlargedChat: false, showProfile: null, showCreateModal: false,
  showSearchPanel: false, showSettings: false, showArchive: false, showTrending: false,
  showAuth: false,

  setShowChat: (show) => set({ showChat: show }),
  setShowAuth: (show) => set({ showAuth: show }),
  setEnlargedChat: (show) => set({ enlargedChat: show }),
  setShowProfile: (userId) => set({ showProfile: userId }),
  setShowCreateModal: (show) => set({ showCreateModal: show }),
  setShowSearchPanel: (show) => set({ showSearchPanel: show }),
  setShowSettings: (show) => set({ showSettings: show }),
  setShowArchive: (show) => set({ showArchive: show }),
  setShowTrending: (show) => set({ showTrending: show }),

  // === TOASTS ===
  toasts: [],
  addToast: (message, type = 'info') => {
    const toast = { id: Date.now().toString(), message, type, createdAt: Date.now() };
    set((s) => ({ toasts: [...s.toasts, toast] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== toast.id) })), 5000);
  },
  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
