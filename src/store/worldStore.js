import { create } from 'zustand';

// Mock campfire data for MVP
const MOCK_CAMPFIRES = [
  { id: '1', name: 'General Chat', x: 400, y: 300, activity: 0.9, participants: 12, messages: [] },
  { id: '2', name: 'Tech Talk', x: 800, y: 400, activity: 0.7, participants: 8, messages: [] },
  { id: '3', name: 'Music Share', x: 200, y: 600, activity: 0.4, participants: 5, messages: [] },
  { id: '4', name: 'Design Lounge', x: 600, y: 200, activity: 0.85, participants: 15, messages: [] },
  { id: '5', name: 'Late Night', x: 900, y: 700, activity: 0.2, participants: 3, messages: [] },
  { id: '6', name: 'Food & Cooking', x: 300, y: 900, activity: 0.6, participants: 7, messages: [] },
  { id: '7', name: 'Gaming', x: 700, y: 800, activity: 0.95, participants: 20, messages: [] },
  { id: '8', name: 'Books', x: 100, y: 200, activity: 0.3, participants: 4, messages: [] },
];

// Mock messages for each campfire
MOCK_CAMPFIRES.forEach(cf => {
  cf.messages = [
    { id: '1', user: 'Alice', text: 'Hey everyone!', time: Date.now() - 60000 },
    { id: '2', user: 'Bob', text: 'What\'s up?', time: Date.now() - 50000 },
    { id: '3', user: 'Charlie', text: 'Great to be here', time: Date.now() - 40000 },
  ];
});

export const useWorldStore = create((set, get) => ({
  // Camera state
  camera: {
    x: 0,
    y: 0,
    zoom: 0.3,
    targetX: null,
    targetY: null,
    targetZoom: null,
    isAnimating: false,
  },

  // World data
  campfires: MOCK_CAMPFIRES,
  selectedCampfireId: null,
  users: {},

  // UI state
  showChat: false,
  showProfile: null,

  // Actions
  setCamera: (camera) => set({ camera }),

  panCamera: (dx, dy) => set((state) => ({
    camera: {
      ...state.camera,
      x: state.camera.x + dx / state.camera.zoom,
      y: state.camera.y + dy / state.camera.zoom,
    },
  })),

  zoomCamera: (factor, centerX, centerY) => set((state) => {
    const newZoom = Math.max(0.1, Math.min(3, state.camera.zoom * factor));
    const worldX = (centerX / state.camera.zoom) + state.camera.x;
    const worldY = (centerY / state.camera.zoom) + state.camera.y;
    return {
      camera: {
        ...state.camera,
        x: worldX - (centerX / newZoom),
        y: worldY - (centerY / newZoom),
        zoom: newZoom,
      },
    };
  }),

  animateToCampfire: (campfireId) => {
    const campfire = get().campfires.find((cf) => cf.id === campfireId);
    if (!campfire) return;

    set({
      camera: {
        ...get().camera,
        targetX: campfire.x,
        targetY: campfire.y,
        targetZoom: 1.5,
        isAnimating: true,
      },
      selectedCampfireId: campfireId,
      showChat: true,
    });
  },

  zoomOut: () => {
    set({
      camera: {
        ...get().camera,
        targetX: 500,
        targetY: 500,
        targetZoom: 0.3,
        isAnimating: true,
      },
      selectedCampfireId: null,
      showChat: false,
      showProfile: null,
    });
  },

  updateCameraAnimation: (dt) => {
    const { camera } = get();
    if (!camera.isAnimating) return;

    const speed = 3;
    const lerp = (a, b, t) => a + (b - a) * Math.min(1, t * speed);

    const newX = camera.targetX !== null ? lerp(camera.x, camera.targetX, dt) : camera.x;
    const newY = camera.targetY !== null ? lerp(camera.y, camera.targetY, dt) : camera.y;
    const newZoom = camera.targetZoom !== null ? lerp(camera.zoom, camera.targetZoom, dt) : camera.zoom;

    const isDone =
      Math.abs(newX - (camera.targetX ?? newX)) < 0.5 &&
      Math.abs(newY - (camera.targetY ?? newY)) < 0.5 &&
      Math.abs(newZoom - (camera.targetZoom ?? newZoom)) < 0.005;

    set({
      camera: {
        ...camera,
        x: newX,
        y: newY,
        zoom: newZoom,
        isAnimating: !isDone,
      },
    });
  },

  setShowChat: (show) => set({ showChat: show }),
  setShowProfile: (userId) => set({ showProfile: userId }),

  addMessage: (campfireId, message) => set((state) => ({
    campfires: state.campfires.map((cf) =>
      cf.id === campfireId
        ? { ...cf, messages: [...cf.messages, message], activity: Math.min(1, cf.activity + 0.05) }
        : cf
    ),
  })),
}));
