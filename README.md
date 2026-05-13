# ⛵ RYA Day Skipper Academy

> Complete study platform for the **RYA Day Skipper** certification.
> Port de Pollença, Mallorca · English maritime phraseology · 2026

---

## 📋 Quick Overview

This project contains everything needed to prepare for the RYA Day Skipper certification with an English-speaking charter company in Mallorca:

| Component | Description | Format |
|-----------|-------------|--------|
| 📱 **Study App** | Interactive Duolingo-style app with 8 progressive modules | `app.html` (local) / Web App (online) |
| 📊 **PowerPoint** | 25-slide complete study presentation | `Day_Skipper_Study_Guide.pptx` |
| 🎧 **Podcasts** | 4 audio episodes (modules 1-4), 4 more coming | `podcasts/podcast_XX_*.mp3` |
| 📚 **Study Notes** | Detailed notes on every topic in Spanish/English | `estudio/`, `fraseologia/`, `certificaciones/` |
| 🌐 **Web Platform** | SPA with quizzes, podcasts, progress tracking, analytics | `webapp/` → deploy to Firebase |

---

## 🚀 Getting Started

### Option 1: Quick Start (Local)
Just double-click `app.html` — works offline, no install needed.
- 8 learning modules with progressive unlock
- 4 audio podcasts for studying on the go
- 4 modes: Mix Quiz, Flashcards, Type Answer, Review

### Option 2: Web Platform (Online)
Deployed to Firebase with user accounts and progress tracking.
- See [webapp/README.md](webapp/README.md) for setup instructions.

---

## 📚 Study Modules

| # | Module | Lessons | Quiz | Status |
|---|--------|---------|------|--------|
| 1 | **Basic Sailing Terms** | 3 | 8 | ✅ Content complete |
| 2 | **Navigation Fundamentals** | 3 | 8 | ✅ Content complete |
| 3 | **COLREGs Essentials** | 3 | 8 | ✅ Content complete |
| 4 | **Beacons & Buoyage** | 3 | 8 | ✅ Content complete |
| 5 | **Weather & Tides** | 3 | 8 | ✅ Content complete |
| 6 | **Safety at Sea** | 3 | 8 | ✅ Content complete |
| 7 | **VHF Phraseology** | 3 | 8 | ✅ Content complete |
| 8 | **Day Skipper Final Exam** | 2 | 8 | ✅ Content complete |

**Total: 23 lessons · 64 quiz questions** across 8 modules.

---

## 📂 Project Structure

```
rya-day-skipper/
├── README.md                          ← You are here
├── app.html                           ← Standalone study app (offline)
├── app.js                             ← App engine (quiz, flashcards, etc.)
├── Day_Skipper_Study_Guide.pptx       ← 25-slide presentations
├── build_deck.mjs                     ← PptxGenJS slide generator
├── gen_pptx.py                        ← python-pptx slide generator
├── app_data/                          ← Course data (JSON, CSS, modules)
│   ├── modules_1_2.json               ← Modules 1-2 data
│   ├── modules_3_4_5.json             ← Modules 3-5 data
│   ├── modules_6_7_8.json             ← Modules 6-8 data
│   └── style.css                      ← App styles
├── estudio/                           ← Study notes (Spanish/English)
│   ├── navegacion.md
│   ├── colregs.md
│   ├── meteorologia.md
│   ├── seguridad.md
│   ├── quizzes/questions.json         ← 46-question practice bank
│   └── ...
├── fraseologia/                       ← Maritime communication in English
│   ├── VHF-fraseologia.md
│   └── smcp-reference.md
├── certificaciones/                   ← Certification info
│   ├── certificaciones-necesarias.md
│   ├── eng1-medical.md
│   └── stcw.md
├── documentos/
│   └── podcasts/                      ← Podcast scripts + audio
│       ├── podcast_01_basic_sailing.mp3
│       ├── podcast_02_navigation.mp3
│       ├── podcast_03_colregs.mp3
│       └── podcast_04_buoyage.mp3
└── webapp/                            ← Firebase SPA (web platform)
    ├── firebase.json
    ├── firestore.rules
    ├── app/
    │   ├── index.html                 ← SPA main page
    │   ├── data.js                    ← Course content
    │   ├── js/app.js                  ← App logic + Firebase sync
    │   ├── podcasts/*.mp3             ← Audio episodes
    │   └── assets/                    ← Images, icons
    └── README.md                      ← Web app setup guide
```

---

## 🎯 Certification Checklist

### Required Certifications
- [ ] **RYA Day Skipper Theory** — Online via [Skippers Online](https://www.skippersonline.net/courses/rya-day-skipper/)
- [ ] **RYA Day Skipper Practical** — Port de Pollença (school TBD)
- [ ] **VHF SRC Radio Licence** — UK or Spanish LPI-FM equivalent
- [ ] **ENG1 Medical Certificate** — UK MCA approved doctor
- [ ] **STCW Basic Safety Training** — 4 modules (survival, fire, first aid, PSSR)
- [ ] **First Aid at Sea** — Included in STCW or standalone

### Study Tools
- [x] Day Skipper Academy app (local + web)
- [x] PowerPoint study guide (25 slides)
- [x] Study notes for all 8 topics
- [x] Podcasts (4/8 episodes complete)
- [ ] Mobile app version
- [ ] More podcast episodes (5-8)

---

## 📅 Recommended Study Plan

| Week | Focus | Activities |
|------|-------|------------|
| 1-2 | Sailing Terms + Navigation | Read lessons, listen to podcasts Ep 1-2, complete modules 1-2 quizzes |
| 3-4 | COLREGs + Buoyage | Read lessons, podcasts Ep 3-4, complete modules 3-4 quizzes |
| 5-6 | Weather + Safety | Read notes, complete modules 5-6 quizzes |
| 7-8 | VHF + Final Exam | Podcasts Ep 7-8 (when available), full practice exams |
| 9+ | Practical Prep | Book practical course, practice English phraseology daily |

---

## 🔗 Useful Links

| Resource | Link |
|----------|------|
| Course Theory | [Skippers Online](https://www.skippersonline.net/courses/rya-day-skipper/) |
| Practical School | [Google Maps](https://maps.app.goo.gl/7BZYFAQZzaVVg2LT6) |
| RYA Official | [rya.org.uk](https://www.rya.org.uk/) |
| PowerPoint | [Google Slides](https://docs.google.com/presentation/d/1PGUk_l07nmm3XGFMhmDajVdOcFE0sYuL/edit) |
| Web App | _Coming soon (Firebase deploy pending)_ |
| ENG1 Doctors | [MCA List](https://www.gov.uk/government/publications/eng1-medical-examination-report-forms/list-of-eng1-doctors) |

---

## 🛠️ How This Was Built

- **Study App**: Custom HTML/JS/CSS — Duolingo-style progressive learning
- **PowerPoint**: `python-pptx` — 25 slides, nautical theme, programmatic generation
- **Podcasts**: Text-to-Speech (Edge TTS) — English maritime pronunciation
- **Web Platform**: Firebase Auth + Firestore — user accounts, progress tracking, analytics
- **Documentation**: This repo + Google Drive folder with all files

---

## 📄 License

Personal study project. All study materials are for personal use.
