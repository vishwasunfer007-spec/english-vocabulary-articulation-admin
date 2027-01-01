<div align="center">
  <img src="public/applogo.png" alt="English Vocabulary & Articulation Logo" width="132" />
  <h1>English Vocabulary &amp; Articulation App</h1>
  <p><strong>Web Admin Panel</strong> — React 19 + Vite 6 • CMS &amp; Analytics Dashboard • Firebase Hosting (<code>englishvoca-admin</code>)</p>
  <p>
    <a href="https://english-vocabulary-articulation-api.vercel.app/api/v1/health/integrations"><strong>Live Backend API</strong></a> •
    <a href="https://github.com/vishwasunfer007-spec/english-vocabulary-articulation-apis">Backend Repo</a> •
    <a href="https://github.com/vishwasunfer007-spec/english-vocabulary-articulation-frontend-mobile">Mobile Repo</a>
  </p>
</div>

---

## Full Project Overview

The **English Vocabulary & Articulation App** helps students, job seekers, and working professionals build vocabulary and speak clearly and confidently in **10–15 minutes a day**. It is organized as three connected repositories sharing one live REST API:

| Part | Stack & Hosting | Key Modules | Repository / Live Link |
|---|---|---|---|
| **Web Admin Panel** *(this repo)* | React 19 + Vite 6 (Firebase Hosting) | Role-protected Login, Overview & Live API Health, Vocabulary CMS, Quizzes, Users, Challenges, Pilot Feedback | [english-vocabulary-articulation-admin](https://github.com/vishwasunfer007-spec/english-vocabulary-articulation-admin) • `englishvoca-admin` |
| **Backend REST API** | Node.js + Express + MongoDB Atlas (Vercel) | 16 modular REST APIs, JWT refresh auth, **Sarvam AI** (`105b` Agent, `bulbul:v3` TTS, `saarika:v2.5` STT, `mayura:v1` Translate), EJS `/api-tester` | [english-vocabulary-articulation-apis](https://github.com/vishwasunfer007-spec/english-vocabulary-articulation-apis) • [Live API](https://english-vocabulary-articulation-api.vercel.app/api/v1) |
| **Mobile App** | React Native + Expo SDK 58 (EAS Builds) | Onboarding, Learn Hub, Daily Vocab, Dictionary, Flashcards, Articulation, **Live AI Voice Call (Auto Mic)**, Speak & Translate, Quizzes, Challenges, Motivation Hub | [english-vocabulary-articulation-frontend-mobile](https://github.com/vishwasunfer007-spec/english-vocabulary-articulation-frontend-mobile) |

```mermaid
flowchart LR
  M["Mobile App\n(Expo / React Native)"] -->|HTTPS REST / JWT| API["Backend API\n(Express on Vercel)"]
  A["Web Admin Panel\n(React + Vite on Firebase)"] -->|HTTPS REST / Admin JWT| API
  API --> DB[("MongoDB Atlas\n(Mongoose)")]
  API --> SA["Sarvam AI\n105B Agent • bulbul:v3 TTS\nsaarika:v2.5 STT • mayura:v1 Translate"]
```

### 10-Line Product Plan Coverage
1. **Goal:** Build vocabulary and speaking confidence in **10–15 min/day**.
2. **Users:** Students, job seekers, and working professionals (especially non-native English speakers).
3. **Onboarding:** Short vocabulary & speaking placement test sets level, goal, daily target & language.
4. **Daily Vocabulary:** Daily words with simple meanings, **Hindi & Tamil** support, examples, synonyms/antonyms & audio (`0.6x` slow option).
5. **Retention:** Spaced-repetition flashcards, daily quizzes, and sentence-making practice.
6. **Articulation:** Record & replay voice with syllable stress guides, WPM pace & STT accuracy checks.
7. **Speaking Practice:** **Gemini Live–style AI Voice Call** (`Interviews`, `Meetings`, `Daily Chat`, `1-Min Talk`), Auto Mic, barge-in, Quick Speak & Speak + Translate.
8. **Motivation:** Streaks, badges, 7-day progress charts, and Weekly (7-day) & 30-day challenges.
9. **Tech:** React Native/Expo + Express + MongoDB Atlas + live **Sarvam AI** (all keys stored only on backend).
10. **Launch:** Free Pilot (50–100 beta users) with in-app feedback, upcoming Pro plan, and full Web Admin CMS.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React `19.0.0`, Vite `6.0.7` |
| HTTP Client | Axios (`src/services/api.js` with JWT access + refresh rotation) |
| Icons | `lucide-react` |
| Styling | Brand-themed custom CSS (`src/styles/admin.css`: Royal Blue / Sky Cyan / Gold / Deep Navy) |
| Hosting | Firebase Hosting (`firebase.json`, `.firebaserc` → `englishvoca-admin`) |

---

## Project Structure

```text
admin/
├── index.html             # HTML entry (favicon: /applogo.png)
├── package.json
├── vite.config.js
├── firebase.json          # Hosting config (public: dist, SPA rewrite -> /index.html)
├── .firebaserc            # Default Firebase project (englishvoca-admin)
├── .env.example           # Live vs Local API switcher template
├── public/
│   └── applogo.png        # Brand logo displayed on login & header
└── src/
    ├── main.jsx           # React root mount
    ├── App.jsx            # Split-screen login + tabbed admin dashboard
    ├── services/
    │   └── api.js         # Centralized Axios client (Live/Local switch, persistent session)
    └── styles/
        └── admin.css      # Responsive desktop/mobile admin styling
```

---

## Admin Features

- **Role-Protected Login**: Split-screen brand login UI with email/password inputs, show/hide password toggle, and strict `role === "admin"` check (no API URL shown in UI, no hardcoded passwords).
- **Persistent Session**: Stores tokens and cached admin profile in `localStorage` (`eva_admin_*`), clearing only on explicit Logout or `401`/`403` refresh failure.
- **Overview Tab**: Platform stats (`users`, `words`, `quizzes`, `challenges`, `feedback`) plus live backend/AI/STT/TTS/Translate provider status from `/api/v1/health/integrations`.
- **Vocabulary CMS**: Browse, create, edit, and delete dictionary words (with meanings, regional translations, syllable stress, articulation tips, examples, synonyms, antonyms, level, and status).
- **Quizzes Management**: View, create, update, and delete vocabulary quizzes.
- **Users Management**: Inspect registered learners and update roles/status.
- **Challenges Management**: View and update Weekly (7-day) & 30-day learning challenges.
- **Pilot Feedback**: Review ratings and beta feedback submitted from the mobile app.

---

## Live vs Local API Configuration

Copy `.env.example` to `.env`:

```env
# Set to false for Live Vercel API, or true for Local backend
VITE_USE_LOCAL_API=false

# Live Vercel backend URL (default)
VITE_API_URL=https://english-vocabulary-articulation-api.vercel.app/api/v1

# Local backend URL (used when VITE_USE_LOCAL_API=true)
VITE_LOCAL_API_URL=http://localhost:5000/api/v1
```

> Restart Vite (`npm run dev`) or rebuild (`npm run build`) after changing `.env`.

---

## Run, Build & Deploy

```powershell
cd admin

# Install dependencies
npm install

# Run locally (Vite dev server: http://localhost:5173)
npm run dev

# Build production bundle into dist/
npm run build

# Preview production build locally
npm run preview

# Build and deploy to Firebase Hosting (PowerShell)
npm run build; if ($?) { firebase deploy --only hosting }
```

> **Note:** Use `;` (not `:`) to chain commands in Windows PowerShell. Make sure your deployed Firebase domain (`https://englishvoca-admin.web.app`) is allowed by `CLIENT_ORIGINS` on the backend (`*` already allows it).

---

## Packages & Versions (All Projects)

### Web Admin Panel (`english-articulation-admin` v`1.0.0`)
| Package | Version | Type | Purpose |
|---|---|---|---|
| `react` / `react-dom` | `^19.0.0` | dependency | UI library & DOM renderer |
| `axios` | `^1.7.9` | dependency | REST API client & JWT refresh interceptor |
| `firebase` | `^13.5.1` | dependency | Firebase SDK / Hosting integration |
| `lucide-react` | `^0.469.0` | dependency | Admin icon set |
| `vite` | `^6.0.7` | devDependency | Dev server & production bundler |
| `@vitejs/plugin-react` | `^4.3.4` | devDependency | React plugin for Vite |

### Mobile Frontend (`english-vocabulary-articulation-app` v`1.0.0`)
| Package | Version | Purpose |
|---|---|---|
| `expo` | `~58.1.5` | Managed React Native framework & SDK |
| `react` | `19.3.0` | UI library |
| `react-native` | `0.88.2` | Native mobile runtime |
| `@react-navigation/native` | `^7.5.5` | Core navigation container |
| `@react-navigation/native-stack` | `^7.22.0` | Native stack screens |
| `@react-navigation/bottom-tabs` | `^7.24.0` | Bottom tab navigator (`FloatingTabBar`) |
| `@expo/vector-icons` | `^15.0.2` | Ionicons icon set |
| `axios` | `^1.23.0` | Centralized REST API client & JWT interceptor |
| `expo-audio` | `~58.0.12` | Voice recording, metering & Sarvam WAV playback |
| `expo-secure-store` | `~58.0.4` | Encrypted token & session persistence |
| `expo-speech` | `~58.0.4` | On-device TTS fallback |
| `expo-status-bar` | `~58.0.6` | Status bar control |
| `react-native-safe-area-context` | `~5.11.1` | Safe-area insets |
| `react-native-screens` | `~4.31.0` | Native screen optimization |
| `EAS CLI` (`eas.json`) | `>= 28.5.0` | Cloud APK / AAB / iOS builds |

### Backend API (`english-articulation-backend` v`1.0.0`, Node `>=18.0.0`)
| Package | Version | Type |
|---|---|---|
| `express` | `^4.21.2` | dependency |
| `mongoose` | `^8.9.5` | dependency |
| `axios` | `^1.7.9` | dependency |
| `bcryptjs` | `^2.4.3` | dependency |
| `cors` | `^2.8.5` | dependency |
| `dotenv` | `^16.4.7` | dependency |
| `ejs` | `^7.0.2` | dependency |
| `express-rate-limit` | `^7.5.0` | dependency |
| `helmet` | `^8.0.0` | dependency |
| `joi` | `^17.13.3` | dependency |
| `jsonwebtoken` | `^9.0.2` | dependency |
| `morgan` | `^1.10.0` | dependency |
| `multer` | `^1.4.5-lts.2` | dependency |
| `jest` | `^29.7.0` | devDependency |
| `nodemon` | `^3.1.9` | devDependency |
| `supertest` | `^7.0.0` | devDependency |

### AI Tools, Speech APIs & Model Versions
| Capability | Provider / Tool | Model / API Version | Status |
|---|---|---|---|
| **AI Voice Agent & Feedback (LLM)** | Sarvam AI | `sarvam-105b-conversations` | Live (primary) |
| **Text-to-Speech (TTS)** | Sarvam AI | `bulbul:v3` | Live (primary) |
| **Speech-to-Text (STT)** | Sarvam AI | `saarika:v2.5` | Live (primary) |
| **Translation** | Sarvam AI | `mayura:v1` | Live (primary) |
| **AI Feedback / Role-Play** | OpenAI | `gpt-4o-mini` | Optional (if active key set) |
| **Speech-to-Text** | Google Cloud STT | REST `v1` | Optional fallback |
| **Translation** | Google Cloud Translate | REST `v2` | Optional fallback |
| **Device TTS Fallback** | `expo-speech` | `~58.0.4` | Built-in mobile fallback |
