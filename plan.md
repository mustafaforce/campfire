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
    │   ├── MapCanvas.jsx           # Canvas: world, campfires, particles, avatars, artifacts
    │   ├── ChatPanel.jsx           # Mini + enlarged chat with reactions, pins, rituals
    │   ├── Controls.jsx            # Zoom buttons, zoom level indicator
    │   ├── OnboardingScreen.jsx    # Landing: nickname + color picker
    │   ├── CreateCampfireModal.jsx # Create new campfire form
    │   ├── SearchPanel.jsx         # Slide-in search/discover panel
    │   ├── SettingsPanel.jsx       # User settings + audio toggle
    │   ├── ToastNotifications.jsx  # Top-right toast stack
    │   ├── ProfileCard.jsx         # Avatar click overlay
    │   ├── FireArchive.jsx         # Dead fire logs + rekindle
    │   ├── ReactionPicker.jsx      # Emoji reactions on messages
    │   ├── RitualModePanel.jsx     # Story Circle / Spark Round
    │   └── WhisperIndicator.jsx    # Whisper mode bar
    ├── store/
    │   └── worldStore.js           # Global state: camera, campfires, UI, user, toasts
    └── utils/
        ├── renderer.js             # Canvas drawing: flames, glow, stars, terrain
        └── math.js                 # Coordinate transforms, lerp, easing
```

---

## Phase Plan

### Phase 1 — Foundation
- [x] Set up Vite + React 19 project
- [x] Canvas renderer with pan/zoom (2D top-down, isometric optional)
- [x] Render static campfires on the map (position, size, glow)
- [x] Smooth zoom-to-fire animation
- [x] Basic chat panel when zoomed in

### Phase 2 — Social
- [x] Avatars rendered around campfires
- [ ] Real-time messaging via WebSocket
- [x] Speech bubbles above avatars
- [x] Flame animation (size/color based on activity)
- [x] Onboarding / nickname + color picker
- [x] Create new campfire modal
- [x] Search / discover panel
- [x] Settings panel
- [x] Notification toast system
- [x] Enlarged chat view
- [x] Profile cards on avatar click

### Phase 3 — Polish
- [x] Dying fire animation + sparks
- [x] Landscape details (stars, terrain contours)
- [x] Ambient sound (crackling fire, night ambience)
- [ ] Multiple rooms/worlds
- [x] Fire archive / history
- [x] Mobile layout

### Phase 4 — Frontend Features (High Impact) ✅
- [x] **Spectator mode** — zoom in to join, zoom out to lurk (messages appear when zoomed in)
- [x] **Campfire reactions** — click `+` on any message to throw 🔥❤️💯 etc., emoji particles fly up
- [x] **Day/night cycle** — world darkens based on real-time clock, fires glow brighter at night, stars appear
- [x] **Footprints** — trail lines with animated dots between popular campfires show user traffic
- [x] **Campfire artifacts** — 📌 pin best messages as floating artifacts above the fire, visible to all
- [x] **Fire merging** — click "Merge" on nearby fire in sidebar to combine conversations
- [x] **Constellations** — cluster names (Town Square, West End) connected by dashed lines, visible from far zoom
- [x] **Whisper indicator** — UI bar at bottom when whispering, shown via `WhisperIndicator` component
- [x] **Weather system** — rain streaks on ground + wind pushes ember particles; random toggle on scroll
- [x] **Firekeeper XP** — 10XP for creating fire, 5XP for rekindling, 2XP per message, shown in header badge
- [x] **Ghost fires** — fires with `ghostMessage` appear faded with "was here" label; reply revives them
- [x] **Campfire rituals** — Story Circle (one speaker at a time) + Spark Round (simultaneous reveal)

---

## Screens & Views

### 1. Landing / Onboarding ✅

| Element | Detail |
|---------|--------|
| Purpose | First-time entry — pick nickname, optional avatar color |
| Layout | Centered card over dimmed world preview (fires flickering behind) |
| Flow | Enter nickname → pick color → "Enter World" button → drops into map view |
| Persist | Nickname + color saved to localStorage |

### 2. Map View (World) ✅

| Element | Detail |
|---------|--------|
| Purpose | Main exploration screen — see all active campfires |
| Layout | Full-viewport canvas, fires rendered as glowing dots/clusters |
| Controls | Pan (drag), Zoom (scroll/pinch), mini-map toggle (corner) |
| HUD | Top-left: nickname badge. Top-right: create fire button, search icon. Bottom: zoom indicator |
| Interaction | Click fire → zoom-in transition. Click empty → stays in map. Long-press empty → create fire here |

### 3. Campfire View (Zoomed In) ✅

| Element | Detail |
|---------|--------|
| Purpose | Active conversation around one fire |
| Layout | Canvas center: fire + avatars in circle. Right panel: chat messages. Bottom: input bar |
| Participants | Avatars rendered around fire. Glow ring = speaking recently. Click avatar → profile card |
| Chat | Messages stream in panel. Optional speech bubbles above avatars (toggle) |
| Controls | "Leave fire" button (top-left), mute toggle, emoji picker |
| Back | Click outside fire circle or press Escape → zoom back to map |

### 4. Create Campfire Modal ✅

| Element | Detail |
|---------|--------|
| Trigger | "+" button in HUD or long-press empty ground |
| Fields | Topic name (required), description (optional), max participants (default: unlimited) |
| Preview | Live flame preview showing how fire will look |
| Submit | Creates fire at chosen map position, auto-zooms creator into it |

### 5. Search / Discover Panel ✅

| Element | Detail |
|---------|--------|
| Trigger | Search icon in HUD |
| Layout | Slide-in panel from right side |
| Features | Text search by topic name. Filter: active/dying/all. Sort: hottest/newest/nearest |
| Result items | Fire name, participant count, activity indicator (flame icon size) |
| Action | Click result → camera pans + zooms to that fire |

### 6. Profile Card (Overlay)

| Element | Detail |
|---------|--------|
| Trigger | Click avatar in campfire view |
| Layout | Floating card near clicked avatar |
| Content | Nickname, color swatch, fires currently joined (clickable links), "joined N minutes ago" |
| Actions | "Follow to fire" (jump to another fire they're at) |

### 7. Settings Panel ✅

| Element | Detail |
|---------|--------|
| Trigger | Gear icon (accessible from nickname badge or menu) |
| Sections | Display: nickname edit, color change. Audio: toggle ambient sounds, notification sounds. Accessibility: reduce motion, high contrast fires |
| Layout | Full-screen overlay or slide-in drawer |

### 8. Notification Toast System ✅

| Element | Detail |
|---------|--------|
| Purpose | Alert user to events without leaving current view |
| Events | Fire you were in got active again, someone mentioned your name, fire dying warning |
| Layout | Top-right toast stack, auto-dismiss after 5s |
| Action | Click toast → navigate to relevant fire |

### 9. Fire Archive / History

| Element | Detail |
|---------|--------|
| Purpose | Browse dead/archived campfires and their chat logs |
| Trigger | "History" tab in search panel or dedicated icon |
| Layout | List view with fire name, topic, last active time, message count |
| Action | Click → read-only chat log view. "Rekindle" button to restart fire |

### 10. Enlarged Chat View ✅

| Element | Detail |
|---------|--------|
| Purpose | Expand mini chat panel into full-screen focused conversation mode |
| Trigger | "Expand" icon (↗) on mini chat panel in campfire view |
| Layout | Two-column: Left — topic name + description header, participant list below. Right — full chat messages stream + input bar at bottom |
| Header | Fire topic name large + flame icon animating. Description subtitle. Participant count badge |
| Chat area | Full-height scrollable messages. Timestamps visible. Sender nickname + color dot per message |
| Participants sidebar | Avatars stacked vertically with online indicator. Click → profile card |
| Controls | "Minimize" button (↙) → back to campfire view with mini chat. "Leave fire" button. Emoji picker. Attach/media button (future) |
| Transition | Smooth scale-up animation from mini panel position to full screen |
| Keyboard | Enter to send. Shift+Enter for newline. Escape to minimize back |
| Mobile | Takes full viewport. Topic name in top bar. Participants accessible via swipe-right drawer |

### 11. Mobile Layout

| Element | Detail |
|---------|--------|
| Map view | Full-screen canvas, tap fire to zoom. Bottom sheet for HUD controls |
| Campfire view | Fire + avatars top half, chat panel bottom half (scrollable) |
| Create | Bottom sheet modal instead of centered card |
| Navigation | Swipe down from fire → return to map. Tab bar: Map / Search / Settings |

---

## Key Design Decisions

- **Canvas for world, React for UI** — keeps rendering fast while keeping UI flexible
- **Isometric projection optional** — start 2D top-down, add isometric later for depth
- **No auth in MVP** — anonymous usernames, persistent via simple nickname
- **Scalable via clustering** — each "world" is a separate server instance
