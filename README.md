# English Vocabulary & Articulation App — Web Admin Panel

Browser-based CMS & analytics dashboard built with **React 19 + Vite 6**, connected directly to the shared Express + MongoDB Atlas backend API and deployed via **Firebase Hosting** (`englishvoca-admin`).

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
