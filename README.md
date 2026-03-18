# 🎲 Kala Kauwa — Multiplayer Gaming Platform

A premium real-time multiplayer Ludo game built with React + Firebase.
Dark glassmorphism UI, PWA-ready, mobile-first.

---

## ⚡ Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure Firebase

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Click **Add project** → give it a name
3. In the project, click **Build → Realtime Database → Create database**
   - Choose **Start in test mode** (you can lock it down later)
4. Go to **Project Settings** (gear icon) → **Your apps** → click `</>` (Web)
5. Register app, copy the config object

### 3. Set up environment variables

```bash
cp .env.example .env
```

Edit `.env` with your Firebase values:
```env
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://your-project-default-rtdb.firebaseio.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

### 4. Firebase Database Rules

In Firebase Console → Realtime Database → Rules, paste:

```json
{
  "rules": {
    "rooms": {
      "$roomId": {
        ".read": true,
        ".write": true
      }
    }
  }
}
```

### 5. Run locally
```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## 🚀 Deploy to Vercel

```bash
npm run build

# Option A: Vercel CLI
npm i -g vercel
vercel --prod

# Option B: Push to GitHub → import repo on vercel.com
```

**Add environment variables in Vercel dashboard:**
Settings → Environment Variables → add all `VITE_FIREBASE_*` keys

---

## 📱 Install as PWA on Android

1. Open the deployed URL in **Chrome on Android**
2. Tap the **⋮ menu** (top-right)
3. Tap **"Add to Home screen"**
4. App launches fullscreen like a native app ✅

---

## 🗂 Project Structure

```
src/
├── App.jsx                  # Root: screen router + ambient background
├── main.jsx
├── styles/
│   └── global.css           # Glassmorphism, animations, keyframes
├── components/
│   ├── Lobby.jsx            # Create/Join room screen
│   ├── Room.jsx             # Pre-game lobby with room code
│   ├── GameBoard.jsx        # Main game screen
│   ├── Dice.jsx             # Animated dice component
│   └── Toast.jsx            # Notification toasts
├── games/
│   └── ludo/
│       ├── ludoLogic.js     # Rules engine: moves, captures, turns
│       └── ludoUI.jsx       # 15×15 board grid component
├── services/
│   ├── firebase.js          # Firebase init (reads from .env)
│   ├── roomService.js       # All Firebase read/write operations
│   └── sounds.js            # Web Audio API sound effects
└── hooks/
    └── useRoom.js           # Firebase room listener hook
```

---

## 🎮 How to Play

1. **Host**: Enter your name → Create Room → share the 6-digit code
2. **Guests**: Enter name → Join Room → paste code
3. Host clicks **Start Game** (min 2 players)
4. On your turn: tap **Roll Dice** → tap a highlighted token to move it
5. Roll a **6** to bring a new token onto the board — and roll again!
6. **Capture** opponent tokens by landing on them (except safe ★ squares)
7. First player to get all 4 tokens home wins 🏆

---

## 🔒 Production Firebase Rules

When you go live, replace test rules with:

```json
{
  "rules": {
    "rooms": {
      "$roomId": {
        ".read": true,
        ".write": true,
        ".validate": "newData.hasChildren(['id','host','status','players'])",
        "players": {
          "$playerId": {
            ".validate": "newData.hasChildren(['id','name','color'])"
          }
        }
      }
    }
  }
}
```

---

## 🛠 Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS |
| Animations | CSS keyframes |
| Real-time | Firebase Realtime Database |
| PWA | vite-plugin-pwa + Workbox |
| Deploy | Vercel |
| Font | Sora (Google Fonts) |

---

## ➕ Adding More Games

The architecture is modular. To add a new game:

1. Create `src/games/yourGame/yourGameLogic.js`
2. Create `src/games/yourGame/yourGameUI.jsx`
3. Add a new game mode in `App.jsx`
4. Enable the pill in `Lobby.jsx`

---

Made with ♥ — Kala Kauwa v1.0
