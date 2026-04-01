# 🌿 Baseline — Gamified Productivity App

> **Build better habits. Level up your life.**

Baseline is a mobile-first productivity app that transforms daily habit-building into an immersive, **gamified RPG experience**. Track your habits, earn XP, level up your character, and get coached by an AI — all wrapped in a stunning dark-forest HUD aesthetic.

---

## ✨ Features

### 🎮 Gamified Home Dashboard
- Full-screen immersive mountain background with animated sparkles
- Dynamic 3D avatar (gender-based) with glowing golden border
- Level badge (LV 3) displayed prominently below your avatar
- **Active Quest Cards** — your daily habits displayed as missions with:
  - XP reward badges (`+150 XP`)
  - Dot-based difficulty indicators
  - Elegant chevron navigation pills
- **Daily Energy tracker** — golden XP progress bar with streak counter
- 🏆 **Quest Master notification** — celebrate when all tasks are complete!

### 👤 Profile
- Full mountain backdrop with dark gradient
- 3D avatar with golden ring overlay
- Stat pills: streak count + current level/title
- XP progress bar with golden gradient fill
- Achievement cards with warm amber glassmorphic design
- Settings panel and secure sign-out flow

### 🧭 Levels
- Visual level journey with zigzag SVG path
- Animated bouncing mascot at current level
- Pulsing orb indicator for active tier
- Dark glassmorphic level cards showing unlock progress

### 🤖 AI Coach
- Chat-based AI performance coach
- Quick reply suggestions after every response
- Dark glassmorphic chat bubbles
- Adaptive coaching based on your habits

### 📅 Scheduler *(Coming Soon)*
- Weekly habit scheduling
- Structured daily routine builder

---

## 🎨 Design System

| Token | Value |
|---|---|
| **Primary** | `#A3E635` (Lime Green) |
| **Background** | Dark Forest Mountain `#0A0F0D` |
| **Glass Cards** | `rgba(15, 22, 18, 0.7)` |
| **Achievement Cards** | `rgba(30, 22, 12, 0.8)` with amber border |
| **XP Gold** | `#FDE047` / `#EAB308` |
| **Tab Bar** | `#1E2320` (Deep Forest) |
| **Overlay** | `rgba(20,30,22,0.2)` → `rgba(10,20,15,0.92)` gradient |

---

## 🛠 Tech Stack

### Frontend
| Library | Version | Purpose |
|---|---|---|
| [Expo](https://expo.dev) | SDK 52 | React Native framework |
| [Expo Router](https://expo.github.io/router) | v4 | File-based navigation |
| [expo-linear-gradient](https://docs.expo.dev/versions/latest/sdk/linear-gradient/) | — | Gradient overlays & cards |
| [react-native-safe-area-context](https://github.com/th3rdwave/react-native-safe-area-context) | — | Safe area insets |
| [@expo/vector-icons](https://icons.expo.fyi) | — | Ionicons icon set |

### Backend
| Library | Version | Purpose |
|---|---|---|
| [Node.js](https://nodejs.org) + [Express](https://expressjs.com) | — | REST API server |
| [SQLite](https://www.sqlite.org) | — | Local database |
| [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) | — | SQLite bindings |

---

## 🚀 Getting Started

### Prerequisites
- Node.js `>= 18`
- npm or yarn
- Expo Go app (iOS/Android) for mobile testing

### 1. Clone the Repository
```bash
git clone https://github.com/archanasondur/baseline-app.git
cd baseline-app
```

### 2. Start the Backend
```bash
cd backend
npm install
npm run start
```
> Server runs at `http://localhost:3000`

### 3. Start the Frontend
```bash
cd frontend
npm install
npx expo start
```
> Scan the QR code with **Expo Go** or press `w` to open in browser.

---

## 📁 Project Structure

```
baseline-app/
├── backend/
│   ├── src/
│   │   └── index.ts          # Express API server
│   └── database.sqlite       # SQLite database (auto-generated)
│
└── frontend/
    ├── app/
    │   ├── (tabs)/
    │   │   ├── _layout.tsx   # Tab bar configuration
    │   │   ├── index.tsx     # 🏠 Home (Gamified HUD)
    │   │   ├── profile.tsx   # 👤 Profile
    │   │   ├── levels.tsx    # 🎮 Levels journey
    │   │   ├── coach.tsx     # 🤖 AI Coach chat
    │   │   └── scheduler.tsx # 📅 Scheduler (Coming Soon)
    │   ├── onboarding/       # Onboarding flow
    │   ├── signup/           # Sign up flow
    │   └── login.tsx         # Authentication
    ├── assets/
    │   └── images/
    │       ├── header-bg.png         # 🌲 Female mountain background
    │       ├── header-bg-blue.png    # 🏔 Male mountain background
    │       ├── avatar-female.png     # 👩 Female 3D avatar
    │       └── avatar-male.png       # 👨 Male 3D avatar
    ├── components/
    │   └── ui/
    │       └── TopHeader.tsx         # Shared top navigation bar
    └── context/
        └── AuthContext.tsx           # Auth state management
```

---

## 🔐 Authentication Flow

1. New users complete a **multi-step onboarding**: name → goal → habits → schedule
2. Returning users authenticate via **email + password**
3. Auth state is persisted globally via React Context
4. Sign out is protected with a confirmation dialog

---

## 🗺 Roadmap

- [x] Gamified UI — dark HUD with mountain backgrounds
- [x] Gender-based 3D avatars
- [x] Daily Quests with XP tracking
- [x] AI Performance Coach (rule-based)
- [x] Level progression system
- [ ] AI Coach powered by LLM (OpenAI / Claude)
- [ ] SQLite persistence for XP and achievements
- [ ] Scheduler with weekly habit planner
- [ ] Push notifications for daily habit reminders
- [ ] Social features — leaderboards and friend streaks
- [ ] bcrypt password hashing (security upgrade)

---

## 🧑‍💻 Development Notes

> [!WARNING]
> **Security:** Passwords are currently stored in plaintext. Integrate `bcrypt` before any production deployment.

> [!NOTE]
> **API URLs** are hardcoded to `localhost:3000`. Move to environment variables (`.env`) before deploying to production.

> [!TIP]
> To inspect the SQLite database, open `backend/database.sqlite` with [DB Browser for SQLite](https://sqlitebrowser.org/).

---

## 📸 Screenshots

| Home HUD | Profile | Levels |
|---|---|---|
| Dark forest mountain backdrop  | Glassmorphic achievement cards | Zigzag XP journey path |
| 3D Avatar with golden ring | Warm amber quest unlocks | Animated level orbs |

---

## 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you'd like to change.

---

## 📄 License

MIT © [Baseline App](https://github.com/archanasondur/baseline-app)
