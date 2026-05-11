import { create } from 'zustand';
import { latLngToWorld, worldToLatLng } from '../utils/worldMap.js';

const loadUser = () => {
  try {
    const saved = localStorage.getItem('campfire-user');
    return saved ? JSON.parse(saved) : null;
  } catch { return null; }
};
const saveUser = (user) => localStorage.setItem('campfire-user', JSON.stringify(user));
const getAuthDB = () => {
  try { return JSON.parse(localStorage.getItem('campfire-auth') || '{}'); } catch { return {}; }
};
const saveAuthDB = (db) => localStorage.setItem('campfire-auth', JSON.stringify(db));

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
  },
  clearTyping: (campfireId, userId) => set((s) => ({
    typingUsers: { ...s.typingUsers, [campfireId]: (s.typingUsers[campfireId] || []).filter(t => t.userId !== userId) },
  })),

  // === PRESENCE ===
  presence: INITIAL_PRESENCE, // { userId: 'online' | 'away' | 'offline' }
  setPresence: (userId, status) => set((s) => ({ presence: { ...s.presence, [userId]: status } })),

  // === UNREAD ===
  unreadCounts: { '1': 3, '7': 7, '4': 2 }, // { campfireId: number } — seeded for demo
  incrementUnread: (campfireId) => set((s) => ({
    unreadCounts: { ...s.unreadCounts, [campfireId]: (s.unreadCounts[campfireId] || 0) + 1 },
  })),
  clearUnread: (campfireId) => set((s) => ({
    unreadCounts: { ...s.unreadCounts, [campfireId]: 0 },
  })),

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

  signUp: (email, password, nickname, color) => {
    const db = getAuthDB();
    if (db[email]) {
      get().addToast('An account with this email already exists', 'error');
      return false;
    }
    db[email] = { password, nickname, color };
    saveAuthDB(db);
    const user = { email, nickname, color, joinedAt: Date.now(), xp: 0, streak: 0, mood: null };
    saveUser(user);
    set({ user });
    get().addToast(`Welcome, ${nickname}! Your account is ready.`, 'success');
    return true;
  },

  signIn: (email, password) => {
    const db = getAuthDB();
    const account = db[email];
    if (!account || account.password !== password) {
      get().addToast('Invalid email or password', 'error');
      return false;
    }
    const user = { email, nickname: account.nickname, color: account.color, joinedAt: Date.now(), xp: 0, streak: 0, mood: null };
    saveUser(user);
    set({ user });
    get().addToast(`Welcome back, ${account.nickname}!`, 'success');
    return true;
  },

  signOut: () => {
    localStorage.removeItem('campfire-user');
    set({ user: null });
  },

  updateUser: (updates) => {
    const newUser = { ...get().user, ...updates };
    saveUser(newUser);
    set({ user: newUser });
  },
  addXp: (amount) => set((s) => {
    if (!s.user) return {};
    const newUser = { ...s.user, xp: (s.user.xp || 0) + amount };
    saveUser(newUser);
    return { user: newUser };
  }),
  setMood: (mood) => {
    const newUser = { ...get().user, mood: mood || null };
    saveUser(newUser);
    set({ user: newUser });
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
    set({ camera: { ...get().camera, targetX: cf.x, targetY: cf.y, targetZoom: 1.2, isAnimating: true }, selectedCampfireId: campfireId, showChat: true, enlargedChat: false, showProfile: null });
    get().clearUnread(campfireId);
  },
  zoomOut: () => set({ camera: { ...get().camera, targetX: 0, targetY: -3000, targetZoom: 0.08, isAnimating: true }, selectedCampfireId: null, showChat: false, enlargedChat: false, showProfile: null }),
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

  createCampfireAtPosition: (worldX, worldY) => {
    const name = `Fire ${get().campfires.length + 1}`;
    get().createCampfire(name, '', worldX, worldY, 'classic');
  },
  createCampfire: (name, description, worldX, worldY, theme, visibility, subject) => {
    // Determine cluster from longitude (rough geographic region)
    let cluster = 'americas';
    try {
      const { lng } = worldToLatLng(worldX, worldY);
      if (lng > -30 && lng < 60) cluster = 'europe';
      else if (lng >= 60 && lng < 150) cluster = 'asia';
      else if (lng >= 150 || lng < -150) cluster = 'oceania';
    } catch {}
    const newCf = { id: genId(), name, description, subject: subject || 'random', x: worldX, y: worldY, activity: 1.0, participants: 1, messages: [], userIds: [], artifacts: [], ghostMessage: null, cluster, theme: theme || 'classic', visibility: visibility || 'public' };
    set((s) => ({ campfires: [...s.campfires, newCf] }));
    get().animateToCampfire(newCf.id);
    get().addToast(`Created "${name}" campfire`, 'success');
    get().addXp(10);
    return newCf.id;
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
  addReaction: (campfireId, messageId, emoji, userId) => set((s) => ({
    campfires: s.campfires.map(cf =>
      cf.id === campfireId
        ? { ...cf, messages: cf.messages.map(m => m.id === messageId ? { ...m, reactions: [...(m.reactions || []), { emoji, userId, time: Date.now() }] } : m) }
        : cf
    ),
  })),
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
