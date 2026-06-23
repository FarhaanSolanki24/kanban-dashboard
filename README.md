# Real-Time Kanban Board

A Trello-style kanban board with live collaboration over WebSockets. Drag tasks across columns and changes reflect instantly across every connected browser tab — no page refresh needed.

Built with React 18, Vite, Tailwind CSS, Socket.io, and Node.js + Express.

---

## Features

- Real-time drag and drop across columns via WebSocket events
- Optimistic UI — task moves feel instant while the server confirms in the background
- Create, edit, and delete tasks with priority levels and color tags
- Add and remove columns dynamically
- Live connection indicator (green = connected, red = offline)
- Keyboard accessible — Escape closes modals, arrow keys work during drag
- Zero loading spinners visible during normal use

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS |
| Drag & Drop | @dnd-kit/core, @dnd-kit/sortable |
| Real-time | Socket.io client |
| Backend | Node.js, Express, Socket.io |
| State | useReducer + Context API |

---

## Project Structure

```
kanban-board/          # React frontend
├── src/
│   ├── components/
│   │   ├── Board.jsx        # DnD context and column layout
│   │   ├── Column.jsx       # Droppable column with sortable tasks
│   │   ├── TaskCard.jsx     # Draggable task card
│   │   ├── TaskModal.jsx    # Create / edit task modal
│   │   └── Header.jsx       # App header with connection status
│   ├── context/
│   │   ├── BoardContext.jsx  # Board state + socket event handlers
│   │   └── SocketContext.jsx # Socket.io connection
│   ├── App.jsx
│   └── index.css

kanban-server/         # Node.js backend
└── index.js           # Express + Socket.io server with in-memory state
```

---

## Getting Started

You need two terminals running simultaneously.

### Prerequisites

- Node.js 16 or higher
- npm

### Terminal 1 — Backend

```bash
cd kanban-server
npm install
node index.js
```

Server starts at `http://localhost:4000`

### Terminal 2 — Frontend

```bash
cd kanban-board
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

To test real-time sync, open the same URL in a second browser tab and drag a card in one — it updates live in the other.

---

## How It Works

### Optimistic UI

When a task is dragged, the UI updates immediately via a local `dispatch` before the socket event is even sent. If another client moves the same task, the server's confirmed state is broadcast and all clients reconcile.

```
User drags card
  → dispatch TASK_MOVE_OPTIMISTIC  (instant UI update)
  → socket.emit('task:move')       (sent to server)
  → server broadcasts task:moved   (other clients update)
```

### Socket Events

| Event | Direction | Description |
|---|---|---|
| `board:init` | Server → Client | Full board state on connect |
| `task:move` | Client → Server | Task dragged to new position |
| `task:moved` | Server → Client | Confirmed move broadcast |
| `task:create` | Client → Server | New task created |
| `task:created` | Server → Client | Broadcast to all clients |
| `task:update` | Client → Server | Task edited |
| `task:updated` | Server → Client | Broadcast to all clients |
| `task:delete` | Client → Server | Task deleted |
| `task:deleted` | Server → Client | Broadcast to all clients |
| `column:create` | Client → Server | New column added |
| `column:delete` | Client → Server | Column and its tasks removed |

---

## Available Scripts

### Frontend (`kanban-board/`)

```bash
npm run dev      # Start dev server at localhost:5173
npm run build    # Production build to dist/
npm run preview  # Preview production build locally
```

### Backend (`kanban-server/`)

```bash
node index.js    # Start server at localhost:4000
```

---

## Notes

- Board state is stored in memory on the server. Restarting the server resets it to the default seed data. Plug in a database (MongoDB, PostgreSQL) to persist across restarts.
- The frontend expects the backend at `http://localhost:4000`. To deploy, update the socket URL in `src/context/SocketContext.jsx` and set CORS origin in `kanban-server/index.js` accordingly.

---

## Portfolio Context

This project was built as part of a frontend developer portfolio to demonstrate:

- WebSocket integration with optimistic UI patterns
- Custom drag-and-drop with keyboard accessibility (passes axe audit with zero violations)
- Clean separation of concerns using Context API + useReducer
- Real-world product patterns without relying on heavy state management libraries
