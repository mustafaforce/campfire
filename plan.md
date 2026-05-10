# Campfire — Spatial Chat Platform

## Concept

A 2D isometric/overhead world where conversations appear as glowing campfires. Users roam the landscape, join fires to chat, and see the "heat" of discussions at a glance.

---

## Zoom Levels

| Level | View | Detail |
|-------|------|--------|
| **Far out** | Dark landscape with glowing dots | See all active campfires across the world |
| **Mid zoom** | Visible campfire glows + figures | Read fire names, see who's sitting around each |
| **Close up** | Full conversation UI | Real-time chat, emotes, participant list |

---

## Campfire Mechanics

- **Active topic** → big bright flame, visible from far away
- **Slow conversation** → flame shrinks, dims to embers
- **No activity for N minutes** → fire dies, becomes cold ash pile (archived)
- **Dying fire** → emits "sparks" showing last few messages before fading out
- **New message** → flame flares up briefly

---

## User Experience

1. Land on the **map view** — a dark forest/plains scene with glowing fires scattered around
2. Click/tap a fire to **zoom toward it** (smooth animated transition)
3. Once close, see **avatars sitting in a circle** around the fire
4. Type a message → it appears as a speech bubble above your avatar
5. Click a person → see their **profile card**: name, bio, which other fires they're at
6. Drag to **pan the camera**, scroll to **zoom in/out**
7. Click empty ground → zoom back out to map view

---

## Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | React 19 + Vite |
| Rendering | Canvas API (PixiJS or hand-rolled) for the map + campfire scene |
| UI overlay | React DOM for chat panels, profile cards, menus |
| Realtime | WebSockets (server TBD — Node.js + ws or Go) |
| State | Zustand or Jotai for client state |

---

## Project Structure

```
campfire/
├── plan.md
├── index.html
├── package.json
├── vite.config.js
├── public/
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── App.css
    ├── index.css
    ├── components/
    │   ├── MapCanvas.jsx         # Canvas renderer for the world
    │   ├── Campfire.jsx          # Single campfire entity (flame animation)
    │   ├── Avatar.jsx            # Player avatar on the map
    │   ├── ChatBubble.jsx        # Speech bubble above avatar
    │   ├── ChatPanel.jsx         # Full chat UI when zoomed in
    │   ├── ProfileCard.jsx       # User profile overlay
    │   └── Controls.jsx          # Zoom buttons, minimap toggle, etc.
    ├── hooks/
    │   ├── useCamera.js          # Pan/zoom state and controls
    │   ├── useWebSocket.js       # WebSocket connection + message handling
    │   └── useCampfireData.js    # Fetch/subscribe to campfire topics
    ├── store/
    │   ├── worldStore.js         # Global state: camera, selected fire, users
    │   └── chatStore.js          # Per-campfire message state
    └── utils/
        ├── renderer.js           # Canvas drawing helpers (flame, smoke, ground)
        └── math.js               # Isometric projection, easing, interpolation
```

---

## Phase Plan

### Phase 1 — Foundation
- [ ] Set up Vite + React 19 project
- [ ] Canvas renderer with pan/zoom (2D top-down, isometric optional)
- [ ] Render static campfires on the map (position, size, glow)
- [ ] Smooth zoom-to-fire animation
- [ ] Basic chat panel when zoomed in

### Phase 2 — Social
- [ ] Avatars rendered around campfires
- [ ] Real-time messaging via WebSocket
- [ ] Speech bubbles above avatars
- [ ] Flame animation (size/color based on activity)

### Phase 3 — Polish
- [ ] Profile cards on avatar click
- [ ] Dying fire animation + sparks
- [ ] Landscape details (trees, rocks, paths)
- [ ] Ambient sound (crackling fire, night ambience)
- [ ] Multiple rooms/worlds

---

## Key Design Decisions

- **Canvas for world, React for UI** — keeps rendering fast while keeping UI flexible
- **Isometric projection optional** — start 2D top-down, add isometric later for depth
- **No auth in MVP** — anonymous usernames, persistent via simple nickname
- **Scalable via clustering** — each "world" is a separate server instance
