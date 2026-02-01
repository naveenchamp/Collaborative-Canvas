const express = require("express");
const http = require("http");

const app = express();
const server = http.createServer(app);

const { Server } = require("socket.io");
const io = new Server(server, {
  cors: { origin: "*" },
});

/**
 * rooms = {
 *   roomId: {
 *     strokes: [],
 *     redoStack: [],
 *     users: {},
 *     cursors: {}
 *   }
 * }
 */
const rooms = {};

const randomColor = () =>
  `hsl(${Math.floor(Math.random() * 360)}, 80%, 60%)`;

io.on("connection", (socket) => {
  console.log("Connected:", socket.id);

  /* ---------- JOIN ROOM ---------- */
  socket.on("JOIN_ROOM", ({ roomId, userId }) => {
    socket.join(roomId);

    if (!rooms[roomId]) {
      rooms[roomId] = {
        strokes: [],
        redoStack: [],
        users: {},
        cursors: {},
      };
    }

    rooms[roomId].users[userId] = {
      id: userId,
      color: randomColor(),
    };

    // send canonical state to new user
    socket.emit("SYNC_STATE", rooms[roomId].strokes);

    // notify others
    socket.to(roomId).emit("USER_JOINED", rooms[roomId].users);

    // store mapping for disconnect
    socket.data.roomId = roomId;
    socket.data.userId = userId;
  });

  /* ---------- LIVE DRAWING ---------- */
  socket.on("DRAW_PROGRESS", ({ roomId, ...stroke }) => {
    // broadcast ONLY to others in room
    socket.to(roomId).emit("DRAW_PROGRESS", stroke);
  });

  /* ---------- COMMIT STROKE ---------- */
  socket.on("STROKE_COMMIT", ({ roomId, stroke }) => {
    if (!rooms[roomId]) return;

    rooms[roomId].strokes.push(stroke);
    rooms[roomId].redoStack = [];

    io.to(roomId).emit("SYNC_STATE", rooms[roomId].strokes);
  });

  /* ---------- UNDO ---------- */
  socket.on("UNDO", ({ roomId }) => {
    if (!rooms[roomId] || rooms[roomId].strokes.length === 0) return;

    const last = rooms[roomId].strokes.pop();
    rooms[roomId].redoStack.push(last);

    io.to(roomId).emit("SYNC_STATE", rooms[roomId].strokes);
  });

  /* ---------- REDO ---------- */
  socket.on("REDO", ({ roomId }) => {
    if (!rooms[roomId] || rooms[roomId].redoStack.length === 0) return;

    const stroke = rooms[roomId].redoStack.pop();
    rooms[roomId].strokes.push(stroke);

    io.to(roomId).emit("SYNC_STATE", rooms[roomId].strokes);
  });

  /* ---------- CURSOR ---------- */
  socket.on("CURSOR_MOVE", ({ roomId, userId, position }) => {
    if (!rooms[roomId]) return;

    rooms[roomId].cursors[userId] = position;

    socket.to(roomId).emit("CURSOR_UPDATE", {
      userId,
      position,
    });
  });

  /* ---------- DISCONNECT ---------- */
  socket.on("disconnect", () => {
    const { roomId, userId } = socket.data;

    if (!roomId || !rooms[roomId]) return;

    delete rooms[roomId].users[userId];
    delete rooms[roomId].cursors[userId];

    socket.to(roomId).emit("USER_LEFT", userId);

    console.log("Disconnected:", socket.id);
  });
});

server.listen(5001, () => {
  console.log("Server running on http://localhost:5001");
});
