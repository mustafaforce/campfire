# Campfire

A real-time chat app where conversations are campfires on a world map. Busy conversations burn bright, and quiet ones fade to embers.

This is the React frontend. The Go API is in [campfire-backend](https://github.com/mustafaforce/campfire-backend).

## Features

- World map drawn on HTML canvas, with pan, zoom, touch and pinch support
- Live messages, reactions and typing indicators over WebSocket, with automatic reconnect
- Message replies, pins, mentions and unread counts
- Campfires pinned to a real location, with search, trending and archive views
- Sign-up and sign-in with JWT

The mini games run in your browser only. Their "other votes" are made up.

## Tech

React 19, Zustand, Vite and the Canvas 2D and WebSocket browser APIs.

## Run it

1. Start [campfire-backend](https://github.com/mustafaforce/campfire-backend) on port 8080.
2. Start the frontend:

   ```bash
   npm install
   npm run dev
   ```

3. Open http://localhost:5173.

To use a backend at another address, create `.env.local`:

```env
VITE_API_URL=http://localhost:8080/api/v1
VITE_WS_URL=ws://localhost:8080/ws
```

## Code layout

| Path | What it holds |
|---|---|
| `src/components/` | Map, chat, panels and dialogs |
| `src/store/worldStore.js` | App state and live event handling |
| `src/api/` | REST and WebSocket clients |
| `src/utils/` | Map projection, canvas drawing, math and sound |

`plan.md` holds the original design notes.

## Checks

```bash
npm run lint
npm run build
```

There are no automated tests yet.

## License

[MIT](LICENSE)
