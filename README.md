# Collaborative Canvas

A real-time collaborative drawing application where multiple users can draw together on a shared canvas. Perfect for brainstorming, teaching, creating art together, or just having fun!

![Collaborative Canvas](https://img.shields.io/badge/drawing-app-brightgreen) ![Real-time](https://img.shields.io/badge/real--time-collaboration-blue) ![React](https://img.shields.io/badge/frontend-React-61dafb) ![Node.js](https://img.shields.io/badge/backend-Node.js-green)

---

## Features

-  **Draw in Real-Time** - See other users' strokes as they draw
-  **Instant Collaboration** - Multiple users in the same room draw together instantly
-  **Drawing Tools**
  - Brush with adjustable sizes (4, 8, 12, 16, 20px)
  - Color picker with unlimited colors
  - Eraser tool
  - Undo/Redo functionality
-  **Easy Sharing** - Generate unique room IDs and share links with others
-  **Responsive** - Smooth, lag-free drawing experience
-  **Cross-Device** - Works on any browser (Chrome, Firefox, Safari, Edge)

---

##  Quick Start

### Prerequisites
- **Node.js** (v14 or higher)
- **npm** (comes with Node.js)

### Installation & Setup

1. **Clone or download the repository**
   ```bash
   cd collabrative-Canvas
   ```

2. **Install root dependencies**
   ```bash
   npm install
   ```

3. **Option A: Run both server and client together**
   ```bash
   npm run dev
   ```
   This starts:
   - Server on `http://localhost:5001`
   - Client on `http://localhost:3000` (opens automatically)

4. **Option B: Run separately (if you prefer)**

   Terminal 1 - Start the server:
   ```bash
   cd server
   npm install
   npm start
   ```
   
   Terminal 2 - Start the client:
   ```bash
   cd client
   npm install
   npm start
   ```

---

##  How to Use

### For the First User

1. Open `http://localhost:3000` in your browser
2. The app loads with a blank canvas
3. Use the **toolbar** at the top:
   -  **Color Picker** - Click to choose a drawing color
   -  **Stroke Size** - Select from 5 brush sizes
   -  **Brush** - Active by default, click to switch to brush mode
   -  **Eraser** - Click to switch to eraser mode
   -  **Undo** - Undo the last stroke
   -  **Redo** - Redo the last undone stroke
4. Click the **Share Button** (top right) - A unique room ID is generated
5. Share the URL with friends to collaborate!

### For Other Users

1. Receive the link from the first user (e.g., `http://localhost:3000/?room=abc12345`)
2. Open the link in your browser
3. You'll automatically join the same room
4. You'll see:
   - All existing strokes on the canvas
   - The first user's name/cursor (if implemented)
5. Start drawing - the first user will see your strokes in real-time!

---

##  Project Structure

```
collabrative-Canvas/
│
├── client/                          # React frontend
│   ├── public/
│   │   ├── index.html              # Main HTML file
│   │   ├── manifest.json           # PWA manifest
│   │   └── robots.txt
│   ├── src/
│   │   ├── App.jsx                 # Main app component
│   │   ├── App.css                 # App styles
│   │   ├── index.js                # React entry point
│   │   ├── index.css               # Global styles
│   │   ├── canvas/
│   │   │   ├── Canvas.jsx          # Drawing canvas component
│   │   │   └── canvas.css          # Canvas styles
│   │   ├── toolbar/
│   │   │   ├── Toolbar.jsx         # Drawing tools UI
│   │   │   └── toolbar.css         # Toolbar styles
│   │   ├── network/
│   │   │   └── socket.js           # WebSocket connection
│   │   └── state/
│   │       └── drawingState.js     # Shared drawing state
│   └── package.json
│
├── server/                          # Node.js backend
│   ├── server.js                   # Main server file
│   ├── rooms.js                    # Room data structure
│   ├── drawingState.js             # Server state
│   └── package.json
│
├── package.json                     # Root package config
├── ARCHITECTURE.md                  # Detailed architecture guide
└── README.md                        # This file
```

---

##  Technology Stack

### Frontend
- **React** - User interface library
- **Socket.io Client** - Real-time WebSocket communication
- **React Icons** - Beautiful icon library
- **HTML5 Canvas** - Drawing surface

### Backend
- **Node.js** - JavaScript runtime
- **Express** - Web server framework
- **Socket.io** - Real-time bidirectional communication
- **JavaScript** - Server logic

---

##  How It Works (Simple Explanation)

1. **You draw** on your canvas
2. **Your browser sends** each stroke to the server
3. **The server broadcasts** your stroke to everyone in the same room
4. **Other users' browsers receive** your stroke and draw it on their canvas
5. **Everyone sees** the same canvas in real-time!

For more technical details, see [ARCHITECTURE.md](ARCHITECTURE.md).

---

##  Multiplayer Rooms

### What is a Room?

A **room** is a unique collaborative space where only users in that room can see each other's drawings.

- Room IDs are **8-character unique identifiers** (e.g., `abc12345`)
- Each room is **independent** - drawing in one room doesn't affect others
- Rooms are **temporary** - they exist only while at least one user is connected
- No need to log in - just share the URL!

### Example Scenario

```
Alice's browser                    Server                    Bob's browser
─────────────────                 ──────                    ─────────────

1. Clicks Share
2. Generates room ID: "xyz789ab"
3. Shares URL with Bob
                          ←─ Stores room "xyz789ab"
                          
                                                        4. Bob opens URL
                                                        5. Extracts room ID
                                                        
6. Starts drawing                                       
7. Emits stroke                   
                          ─ Saves stroke ─→            8. Receives stroke
                                                        9. Draws on canvas
```

---

##  Development

### Project Setup for Developers

```bash
# Install all dependencies
npm install

# Start development with hot reload
npm run dev

# Or run separately:
npm run server  # Terminal 1
npm run client  # Terminal 2
```

### Adding New Features

#### Add a new drawing tool (e.g., shapes)
1. Update toolbar UI in `client/src/toolbar/Toolbar.jsx`
2. Add tool logic in `client/src/canvas/Canvas.jsx`
3. Update stroke data structure in `client/src/state/drawingState.js`

#### Save drawings to a database
1. Add MongoDB or PostgreSQL
2. Save strokes on `STROKE_COMMIT` in server
3. Load them when users join

#### Add user cursors
1. Server already tracks cursors
2. Add rendering in Canvas component
3. Listen for `CURSOR_UPDATE` WebSocket events

For more info, see [ARCHITECTURE.md](ARCHITECTURE.md#-how-to-extend).

---

##  Troubleshooting

### Issue: "Cannot connect to server"
**Solution:** Make sure the server is running on port 5001
```bash
cd server && npm start
```

### Issue: "Canvas is blank when I join"
**Solution:** Make sure the server has been started before joining a room

### Issue: "My drawing is not syncing"
**Solution:** 
- Check browser console for errors (F12 → Console)
- Check server terminal for error messages
- Make sure you're on the same room URL

### Issue: "Button clicks not working"
**Solution:** Make sure React is loaded properly
- Try refreshing the page
- Clear browser cache (Ctrl+Shift+Del)

### Issue: "Server crashes with 'EADDRINUSE'"
**Solution:** Port 5001 is already in use
```bash
# Kill the process using port 5001 and restart
npm run server
```

---

##  Performance

- **Supports 5-20+ concurrent users** in a single room (depending on server)
- **Low latency** - strokes appear almost instantly
- **Optimized network** - sends only necessary data
- **Smooth 60 FPS drawing** on most devices

---

##  Deployment

### Deploy Server (Heroku, Railway, etc.)

1. Set environment variable for CORS:
   ```
   CORS_ORIGIN=https://your-frontend-domain.com
   ```

2. Update `client/src/network/socket.js`:
   ```javascript
   export const socket = io("https://your-server-url.com");
   ```

3. Deploy following your hosting platform's instructions

### Deploy Client (Vercel, Netlify, etc.)

1. Build the client:
   ```bash
   cd client
   npm run build
   ```

2. Deploy the `build/` folder to your hosting platform

---

##  Project Structure Explanation

| Folder | Purpose |
|--------|---------|
| `client/` | React app - everything the user sees |
| `server/` | Node.js app - coordinates all users |
| `client/src/canvas/` | Drawing canvas component |
| `client/src/toolbar/` | Drawing tools UI |
| `client/src/network/` | WebSocket connection logic |
| `client/src/state/` | Shared state between components |

---

## Learning Resources

New to web development? Here's what you'll learn from this project:

-  Real-time WebSocket communication
-  React component architecture
-  HTML5 Canvas drawing API
-  Client-server architecture
-  State management
-  Event handling
-  Room-based multiplayer systems

---

##  Contributing

Found a bug or have an idea? Feel free to:
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## Future Enhancements

-  Shapes tool (rectangles, circles, lines)
-  Chat feature for users in the room
-  User presence (see who's online)
-  Replay drawing animation
-  Save/export drawings as PNG
-  Password-protected rooms
-  Mobile touch support
-  Dark mode
-  Drawing history/layers
-  Room notifications

---

##  License

This project is open source and available under the MIT License.

---

## Tips for Best Experience

1. **Use Chrome or Firefox** for best performance
2. **Stable internet connection** - WiFi or wired is recommended
3. **Invite 2-5 people** for best collaborative experience (more people = more fun!)
4. **Use fullscreen** (F11) for immersive drawing
5. **Take breaks** - drawing is fun but so is rest! 

---

##  FAQ

**Q: Can I save my drawings?**
A: Currently, drawings are temporary and disappear when all users leave. You can screenshot or use browser dev tools to save the canvas. Database persistence is a planned feature!

**Q: How many people can draw at once?**
A: Theoretically unlimited, but performance is best with 5-20 users per room.

**Q: What if my internet disconnects?**
A: You'll be removed from the room. Refresh the page and rejoin with the room URL.

**Q: Can I use this offline?**
A: Not currently - it requires a server connection. A local offline mode is a future feature.

**Q: Is there a limit to the drawing size?**
A: The canvas resizes with your browser window. Unlimited drawing space!

**Q: Can I undo someone else's drawing?**
A: No, undo/redo only affects your own strokes.

---

##  Support

If you have questions or need help:
1. Check [ARCHITECTURE.md](ARCHITECTURE.md) for technical details
2. Check the troubleshooting section above
3. Check browser console for error messages
4. Open an issue on GitHub

---

##  Have Fun!

Collaborative Canvas is designed for creativity and fun. Whether you're:
-  Creating art
-  Teaching and learning
-  Brainstorming ideas
-  Just having fun with friends

**Grab a friend, share the link, and start drawing!**

---

**Made with using React and Socket.io**
