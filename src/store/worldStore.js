import { create } from 'zustand';

// Load user from localStorage
const loadUser = () => {
  try {
    const saved = localStorage.getItem('campfire-user');
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

const saveUser = (user) => localStorage.setItem('campfire-user', JSON.stringify(user));

const AVATAR_COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F'];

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

let idCounter = 9;
const MOCK_CAMPFIRES = [
  { id: '1', name: 'General Chat', x: 400, y: 300, activity: 0.9, participants: 12, messages: [], userIds: ['u1','u2','u3','u4','u5'] },
  { id: '2', name: 'Tech Talk', x: 800, y: 400, activity: 0.7, participants: 8, messages: [], userIds: ['u2','u3','u6'] },
  { id: '3', name: 'Music Share', x: 200, y: 600, activity: 0.4, participants: 5, messages: [], userIds: ['u1','u4','u7'] },
  { id: '4', name: 'Design Lounge', x: 600, y: 200, activity: 0.85, participants: 15, messages: [], userIds: ['u3','u5','u6','u8'] },
  { id: '5', name: 'Late Night', x: 900, y: 700, activity: 0.2, participants: 3, messages: [], userIds: ['u1','u2'] },
  { id: '6', name: 'Food & Cooking', x: 300, y: 900, activity: 0.6, participants: 7, messages: [], userIds: ['u4','u5','u7'] },
  { id: '7', name: 'Gaming', x: 700, y: 800, activity: 0.95, participants: 20, messages: [], userIds: ['u2','u3','u6','u8'] },
  { id: '8', name: 'Books', x: 100, y: 200, activity: 0.3, participants: 4, messages: [], userIds: ['u1','u7'] },
];

MOCK_CAMPFIRES.forEach(cf => {
  cf.messages = [
    { id: '1', user: 'Alice', text: 'Hey everyone!', time: Date.now() - 60000 },
    { id: '2', user: 'Bob', text: 'What\'s up?', time: Date.now() - 50000 },
    { id: '3', user: 'Charlie', text: 'Great to be here', time: Date.now() - 40000 },
  ];
});

const ARCHIVED_CAMPFIRES = [
  { id: 'a1', name: 'Startup Ideas', x: 500, y: 500, activity: 0.05, participants: 0, messages: [
    { id: '1', user: 'Alice', text: 'Anyone working on something cool?', time: Date.now() - 86400000 * 3 },
    { id: '2', user: 'Bob', text: 'I have an idea for a gardening app', time: Date.now() - 86400000 * 3 + 300000 },
  ] },
  { id: 'a2', name: 'Movie Night', x: 350, y: 450, activity: 0.05, participants: 0, messages: [
    { id: '1', user: 'Diana', text: 'What should we watch tonight?', time: Date.now() - 86400000 * 5 },
  ] },
];

export const useWorldStore = create((set, get) => ({
  // === USER ===
  user: loadUser(),
  avatarColors: AVATAR_COLORS,
  users: MOCK_USERS,

  setUser: (nickname, color) => {
    const user = { nickname, color, joinedAt: Date.now() };
    saveUser(user);
    set({ user });
  },

  updateUser: (updates) => {
    const newUser = { ...get().user, ...updates };
    saveUser(newUser);
    set({ user: newUser });
  },

  // === CAMERA ===
  camera: { x: 0, y: 0, zoom: 0.3, targetX: null, targetY: null, targetZoom: null, isAnimating: false },

  setCamera: (camera) => set({ camera }),

  panCamera: (dx, dy) => set((s) => ({ camera: { ...s.camera, x: s.camera.x + dx / s.camera.zoom, y: s.camera.y + dy / s.camera.zoom } })),

  zoomCamera: (factor, centerX, centerY) => set((s) => {
    const newZoom = Math.max(0.1, Math.min(3, s.camera.zoom * factor));
    return {
      camera: {
        ...s.camera,
        x: ((centerX / s.camera.zoom) + s.camera.x) - (centerX / newZoom),
        y: ((centerY / s.camera.zoom) + s.camera.y) - (centerY / newZoom),
        zoom: newZoom,
      },
    };
  }),

  animateToCampfire: (campfireId) => {
    const cf = get().campfires.find((c) => c.id === campfireId);
    if (!cf) return;
    set({
      camera: { ...get().camera, targetX: cf.x, targetY: cf.y, targetZoom: 1.2, isAnimating: true },
      selectedCampfireId: campfireId,
      showChat: true,
      enlargedChat: false,
      showProfile: null,
    });
  },

  zoomOut: () => set({
    camera: { ...get().camera, targetX: 500, targetY: 500, targetZoom: 0.3, isAnimating: true },
    selectedCampfireId: null,
    showChat: false,
    enlargedChat: false,
    showProfile: null,
  }),

  updateCameraAnimation: (dt) => {
    const { camera } = get();
    if (!camera.isAnimating) return;
    const speed = 3;
    const lerp = (a, b, t) => a + (b - a) * Math.min(1, t * speed);
    const newX = camera.targetX !== null ? lerp(camera.x, camera.targetX, dt) : camera.x;
    const newY = camera.targetY !== null ? lerp(camera.y, camera.targetY, dt) : camera.y;
    const newZoom = camera.targetZoom !== null ? lerp(camera.zoom, camera.targetZoom, dt) : camera.zoom;
    const isDone = Math.abs(newX - (camera.targetX ?? newX)) < 0.5 && Math.abs(newY - (camera.targetY ?? newY)) < 0.5 && Math.abs(newZoom - (camera.targetZoom ?? newZoom)) < 0.005;
    set({ camera: { ...camera, x: newX, y: newY, zoom: newZoom, isAnimating: !isDone } });
  },

  // === CAMPFIRES ===
  campfires: MOCK_CAMPFIRES,
  archivedCampfires: ARCHIVED_CAMPFIRES,
  selectedCampfireId: null,

  createCampfire: (name, description, worldX, worldY) => {
    const newCf = { id: String(idCounter++), name, description, x: worldX, y: worldY, activity: 1.0, participants: 1, messages: [], userIds: [] };
    set((s) => ({ campfires: [...s.campfires, newCf] }));
    get().animateToCampfire(newCf.id);
    get().addToast(`Created "${name}" campfire`, 'success');
    return newCf.id;
  },

  rekindleCampfire: (archiveId) => {
    const archived = get().archivedCampfires.find((cf) => cf.id === archiveId);
    if (!archived) return;
    const revived = { ...archived, id: String(idCounter++), activity: 0.8, participants: 1 };
    set((s) => ({
      campfires: [...s.campfires, revived],
      archivedCampfires: s.archivedCampfires.filter((cf) => cf.id !== archiveId),
    }));
    get().animateToCampfire(revived.id);
    get().addToast(`Rekindled "${revived.name}"`, 'success');
  },

  // === SPEECH BUBBLES ===
  speechBubbles: [],

  addSpeechBubble: (campfireId, user, text) => set((s) => ({
    speechBubbles: [
      ...s.speechBubbles.filter((b) => b.campfireId !== campfireId || Date.now() - b.createdAt < 4000),
      { campfireId, user, text, createdAt: Date.now() },
    ],
  })),

  // === AUDIO ===
  audioEnabled: false,
  toggleAudio: () => set((s) => ({ audioEnabled: !s.audioEnabled })),

  // === UI STATE ===
  showChat: false,
  enlargedChat: false,
  showProfile: null,
  showCreateModal: false,
  showSearchPanel: false,
  showSettings: false,
  showArchive: false,

  setShowChat: (show) => set({ showChat: show }),
  setEnlargedChat: (show) => set({ enlargedChat: show }),
  setShowProfile: (userId) => set({ showProfile: userId }),
  setShowCreateModal: (show) => set({ showCreateModal: show }),
  setShowSearchPanel: (show) => set({ showSearchPanel: show }),
  setShowSettings: (show) => set({ showSettings: show }),
  setShowArchive: (show) => set({ showArchive: show }),

  // === TOASTS ===
  toasts: [],
  addToast: (message, type = 'info') => {
    const toast = { id: Date.now().toString(), message, type, createdAt: Date.now() };
    set((s) => ({ toasts: [...s.toasts, toast] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== toast.id) })), 5000);
  },
  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  // === MESSAGES ===
  addMessage: (campfireId, message) => {
    set((s) => ({
      campfires: s.campfires.map((cf) =>
        cf.id === campfireId
          ? { ...cf, messages: [...cf.messages, message], activity: Math.min(1, cf.activity + 0.05) }
          : cf
      ),
    }));
    get().addSpeechBubble(campfireId, message.user, message.text);
  },
}));
