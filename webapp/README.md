# RYA Day Skipper Academy — Web App

A study platform for RYA Day Skipper candidates. Features interactive modules, audio podcasts, quizzes with tracking, and a progress dashboard backed by Firebase.

## Tech Stack
- **Frontend:** Vanilla HTML/CSS/JS (no framework needed)
- **Auth:** Firebase Authentication (email/password)
- **Database:** Cloud Firestore (progress, quiz results, analytics)
- **Hosting:** Firebase Hosting (free tier: 10 GB storage, 360 MB/day transfer)

## File Structure
```
webapp/
├── firebase.json          ← Hosting + Firestore config
├── firestore.rules        ← Security rules
├── firestore.indexes.json ← Index definitions (empty for now)
├── .firebaserc            ← Created by firebase init / firebase use --add
└── app/
    ├── index.html         ← Single-page app (SPA)
    ├── /css/              ← (inline for now, can extract)
    ├── /js/
    │   └── app.js         ← All app logic (quiz, auth, firestore sync)
    ├── /assets/           ← Images, icons
    ├── /podcasts/         ← MP3 files for study podcasts
    └── data.js            ← All course content (modules, quizzes, podcast metadata)
```

## Quick Start

### 1. Create a Firebase Project
1. Go to https://console.firebase.google.com/
2. Click "Add project" → name it (e.g. `rya-day-skipper-academy`)
3. Enable **Authentication** → Sign-in method → Email/Password → Enable
4. Enable **Firestore Database** → Start in **test mode** (we'll deploy rules later)
5. Go to **Project Settings** → General → scroll to "Your apps" → click the web icon (</>)
6. Register the app → copy the `firebaseConfig` object

### 2. Update the Config
Open `app/js/app.js` and replace `firebaseConfig` with your project's config:

```js
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};
```

### 3. Deploy the Firestore Rules
```bash
# From the webapp/ directory:
firebase deploy --only firestore:rules
```

### 4. Deploy the Web App (Option A: Firebase CLI)

#### Install Firebase CLI
```bash
npm install -g firebase-tools
```

#### Login & Initialize
```bash
firebase login
cd C:\Users\tulie\Proyectos\rya-day-skipper\webapp
firebase use --add  # Select your project, alias: default
```

#### Deploy
```bash
firebase deploy
```

Your site will be live at: `https://your-project-id.web.app`

### Option B: Quick Deploy (no CLI)
1. Build: zip the `app/` folder
2. Go to https://app.netlify.com/drop
3. Drag and drop the zipped `app/` folder
4. Done — you get a live URL in seconds

### 5. Custom Domain (Optional)
1. In Firebase Console → Hosting → **Add custom domain**
2. Enter your domain (e.g. `study.yourdomain.com`)
3. Follow the DNS verification steps (add TXT/CNAME records at your registrar)
4. Google manages the SSL certificate automatically (~15-30 min)

## Firestore Collections

### `users/{userId}`
```
{
  email: "user@email.com",
  moduleProgress: {
    "1": { sectionsRead: [0,1,2], quizBest: 7, quizPassed: true, quizAttempts: 2 },
    "2": { sectionsRead: [0], quizBest: 0, quizPassed: false, quizAttempts: 0 }
  },
  xp: 250,
  quizHistory: [
    { date: "2026-05-13T...", module: 1, score: 7, total: 8, xp: 55 },
    { date: "2026-05-14T...", module: "all", score: 12, total: 15, xp: 120 }
  ],
  wrongAnswers: [ /* question objects */ ],
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

### `analytics/{autoId}`
Individual quiz attempts for aggregate analysis:
```
{
  uid: "userId",
  moduleId: 1,
  category: "Navegación",
  difficulty: "medium",
  correct: true,
  timestamp: Timestamp
}
```

## Analytics Dashboard (Future)
With the `analytics` collection you can query:
- Most-missed questions (where `correct: false` clusters)
- Weakest topics by `category`
- Average scores by module and difficulty
- User engagement (last `updatedAt`)

You can expose this in a separate admin page or use Data Studio / Looker.

## Features Summary
| Feature | Local (no auth) | With Firebase Auth |
|---------|-----------------|-------------------|
| Study modules | ✅ localStorage | ✅ Synced to Firestore |
| Quizzes | ✅ Scores saved locally | ✅ Full history + analytics |
| Podcasts | ✅ Stream from `/podcasts/` | ✅ Same (static files) |
| Progress dashboard | ✅ Shows local stats | ✅ Persistent across devices |
| Question-level analytics | ❌ | ✅ Firestore analytics collection |
| Multi-device sync | ❌ | ✅ Firebase Auth + Firestore |
