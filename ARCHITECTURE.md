# Collaborative Canvas - Architecture Guide

Welcome! This document explains how **Collaborative Canvas** works and is organized. Think of it as a shared digital whiteboard where multiple people can draw together in real-time.

---

##  What is Collaborative Canvas?

Collaborative Canvas is a real-time collaborative drawing application. Users can:
- **Create a drawing room** by clicking the share button, which generates a unique room ID
- **Share the room link** with others to collaborate
- **Draw together** in real-time - see each other's strokes as they happen
- **Use tools** like brush, eraser, and color picker
- **Undo/Redo** their actions

Everything happens instantly across all connected users in the same room.

---

##  Project Structure

The project is organized into two main parts: **Frontend (Client)** and **Backend (Server)**

```
collabrative-Canvas/
├── client/                 # React frontend application
├── server/                 # Node.js + Socket.io backend
├── package.json            # Root configuration (runs both client & server)
└── README.md
```

---

##  Frontend (Client-Side)

**Location:** `client/`

The client is a **React** application that handles the user interface and drawing canvas.

### Key Files & Folders

#### `src/App.jsx`
The main React component that serves as the application's entry point. It:
- Manages the application state (color, brush size, tool selection)
- Renders the Toolbar (drawing tools) and Canvas (drawing surface)
- Provides undo/redo functionality
- Has a "Share" button to create collaborative rooms

**State managed:**
```
- color: Current drawing color (hex code)
- size: Brush stroke size in pixels (4, 8, 12, 16, or 20)
- tool: Drawing tool ("brush" or "eraser")
```

#### `src/canvas/Canvas.jsx`
The heart of the drawing application. This component:
- Manages the HTML5 Canvas element
- Handles mouse events (drawing, moving, stopping)
- Sends drawing data to other users via WebSocket
- Receives and displays strokes from other users
- Handles undo/redo operations
- Re-renders the canvas when new strokes arrive

**How drawing works:**
1. User presses mouse down → starts a new stroke
2. User moves mouse → points are added to the stroke in real-time
3. Other users see a "preview" of the stroke as it's being drawn
4. User releases mouse → stroke is committed and saved permanently
5. All users receive the final stroke and redraw their canvas

**Drawing State Per Stroke:**
```javascript
{
  id: unique-id,           // Unique identifier
  userId: user-id,         // Who drew it
  color: "#hex-color",     // Color used
  size: pixels,            // Stroke width
  tool: "brush"|"eraser",  // Tool type
  points: [{x, y}, ...]    // Array of points
}
```

#### `src/toolbar/Toolbar.jsx`
The UI component with all drawing tools:
- **Color Picker** - Choose any color
- **Brush Size Selector** - Dropdown with 5 size options
- **Brush Button** - Switch to drawing mode
- **Eraser Button** - Switch to eraser mode
- **Undo Button** - Revert last action
- **Redo Button** - Restore last undo

Tooltips appear on hover to help users.

#### `src/state/drawingState.js`
A simple shared state object that stores:
```javascript
{
  strokes: [],        // All strokes on the canvas
  users: {},          // Connected users and their colors
  cursors: {}         // User cursor positions
}
```

#### `src/network/socket.js`
Handles WebSocket connection to the server:
- Connects to server at `http://localhost:5001`
- Generates a unique user ID for this browser/tab
- Extracts the room ID from the URL (from query parameter `?room=xyz`)

---

##  Backend (Server-Side)

**Location:** `server/`

The server is built with **Node.js**, **Express**, and **Socket.io**. It acts as the hub that coordinates all drawing activity between users.

### Architecture

The server maintains **virtual rooms** in memory. Each room stores:
```javascript
{
  roomId: {
    strokes: [],       // All permanent strokes in this room
    redoStack: [],     // Strokes that were undone (for redo)
    users: {},         // Connected users in this room
    cursors: {}        // Real-time cursor positions
  }
}
```

### Server Events (WebSocket Communication)

#### 1. **JOIN_ROOM** - User enters a room
When a user joins:
- Server creates the room if it doesn't exist
- Assigns a random color to the user
- Sends all existing strokes to the new user (sync state)
- Notifies others that a new user joined

#### 2. **DRAW_PROGRESS** - Real-time drawing feedback
As the user draws:
- Client sends stroke updates with just the last 2 points (efficient)
- Server broadcasts these to others in the room (but NOT back to the sender)
- Other users see a "preview" of the stroke being drawn
- This creates the illusion of live, responsive drawing

#### 3. **STROKE_COMMIT** - Stroke is finalized
When user releases the mouse:
- Client sends the complete stroke with all points
- Server saves it permanently to `strokes` array
- Clears the `redoStack` (can't redo after new action)
- Server broadcasts the complete stroke to all users in the room

#### 4. **UNDO** - Revert the last stroke
- Server pops the last stroke from `strokes` array
- Pushes it to `redoStack`
- Broadcasts the updated canvas to all users

#### 5. **REDO** - Restore the last undone stroke
- Server pops from `redoStack`
- Pushes it back to `strokes`
- Broadcasts the updated canvas to all users

#### 6. **CURSOR_MOVE** - Real-time cursor position
- Tracks user cursor positions (for future multiplayer cursor features)

#### 7. **DISCONNECT** - User leaves
- Removes user from the room
- Cleans up cursor data
- Notifies others that the user left

---

##  Real-Time Data Flow

### User 1 draws a stroke:

```
User 1: Mouse Down
  ↓
Create new stroke object
  ↓
User 1: Mouse Move (multiple times)
  ↓
Emit "DRAW_PROGRESS" every move (last 2 points)
  ↓
Server broadcasts to User 2 & User 3
  ↓
User 2 & 3 see live preview of the stroke
  ↓
User 1: Mouse Up
  ↓
Emit "STROKE_COMMIT" with complete stroke
  ↓
Server: Save to strokes array, clear redo stack
  ↓
Server broadcasts full stroke to all users
  ↓
All users redraw canvas with new stroke
```

---

##  Key Design Decisions

### Why separate client & server state?

- **Client (`drawingState.js`)** - Local view of all strokes
- **Server (`rooms.js`)** - Source of truth for all strokes

The server is the "authoritative source" - if there's a conflict, the server wins.

### Why send preview strokes separately?

The `DRAW_PROGRESS` event sends only the last 2 points of the current stroke as it's being drawn. This:
- Reduces network traffic (many small updates instead of full stroke)
- Feels more responsive to the user
- When the stroke is done, the complete stroke is sent via `STROKE_COMMIT`

### Why clear redo stack on new stroke?

If you undo 3 times, then draw something new, the redo history is lost. This is standard behavior in most drawing apps.

---

##  Running the Application

### Start the Server
```bash
cd server
npm install
npm start
```
Server runs on `http://localhost:5001`

### Start the Client (in a new terminal)
```bash
cd client
npm install
npm start
```
Client runs on `http://localhost:3000`

### Or run both together
```bash
npm run dev  # from root directory
```

---

##  Dependencies

### Client Dependencies
- **React** - UI framework
- **Socket.io-client** - WebSocket client for real-time communication
- **react-icons** - Icons for toolbar buttons (FaBrush, FaEraser, etc.)

### Server Dependencies
- **Express** - Web server framework
- **Socket.io** - WebSocket server for real-time communication

---

##  Data Flow Summary

```
Frontend                    WebSocket                Backend
=========                 ===========                =======

User draws stroke
    |
    └─→ Create stroke object
         |
         └─→ Emit DRAW_PROGRESS (live updates)
              |
              └─────────────→ Broadcast to room
                             (except sender)

User releases mouse
    |
    └─→ Emit STROKE_COMMIT
         |
         └─────────────→ Save to room.strokes
                        Broadcast SYNC_STATE
                             |
         ←────────────────────┤
         |
    Receive SYNC_STATE
    |
    └─→ Update local drawingState.strokes
         |
         └─→ Redraw canvas
```

---

## How Rooms Work

Rooms are identified by a simple 8-character ID (generated using UUID):

1. **User 1** clicks "Share" → generates room ID "abc12345" → URL becomes `http://localhost:3000/?room=abc12345`
2. **User 1** shares URL with **User 2**
3. **User 2** opens the link → automatically joins room "abc12345"
4. Both users emit `JOIN_ROOM` with the same room ID
5. Server recognizes they're in the same room → broadcasts to both

**Note:** Rooms are not persistent. When the last user leaves, the room data is deleted. Refreshing the page doesn't save work (unless stored in backend, which it currently doesn't).

---

## File Reference

| File | Purpose |
|------|---------|
| `App.jsx` | Main component, state management |
| `Canvas.jsx` | Drawing canvas, event handling |
| `Toolbar.jsx` | UI buttons and controls |
| `socket.js` | WebSocket connection setup |
| `drawingState.js` | Shared drawing data |
| `server.js` | Socket.io server, room management |

---

##  How to Extend

### Add a new tool (e.g., Line tool)
1. Update `App.jsx` state to include `tool: "line"`
2. Add button in `Toolbar.jsx`
3. Update `Canvas.jsx` drawing logic to handle line tool
4. Stroke data already includes `tool` field

### Add persistence
1. Add a database (MongoDB, PostgreSQL)
2. Save strokes on `STROKE_COMMIT` event
3. Load strokes when room is joined

### Add user cursors visualization
1. Server already tracks cursors
2. Add rendering in `Canvas.jsx` to draw circles at cursor positions
3. Listen for `CURSOR_UPDATE` events

### Add chat feature
1. Add new Socket.io events like `SEND_MESSAGE`
2. Add chat UI component
3. Server broadcasts messages to room

---

## Debugging Tips

- **Check browser console** for client-side errors
- **Check terminal** where server is running for server logs
- **Check Network tab** (F12 → Network) to see WebSocket messages
- Use `console.log()` in `canvas.jsx` to debug drawing issues
- Check if server is running on port 5001

---

## Summary

**Collaborative Canvas** uses a **client-server WebSocket architecture**:
- React frontend provides a beautiful UI
- HTML5 Canvas handles drawing
- Socket.io enables real-time communication
- Node.js backend coordinates all users in a room
- Each room is independent and in-memory

The beauty of this design is its simplicity and real-time responsiveness. When you draw, other users see it almost instantly!
