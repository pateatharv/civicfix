# CivicFix — Neighborhood Issue Reporting Platform

![MERN](https://img.shields.io/badge/stack-MERN-2f855a) ![License](https://img.shields.io/badge/license-MIT-blue) ![Status](https://img.shields.io/badge/status-live-brightgreen)

**🔗 Live demo:** _add your Vercel URL here once deployed_
**📸 Screenshots:** _add 2-3 screenshots here (feed, report form, admin dashboard)_

A full-stack MERN application where residents report local civic issues
(potholes, garbage, broken streetlights, etc.) with a photo and map pin, and
local authorities triage and resolve them — with three lightweight AI features
built in. See `USER_GUIDE.md` for a plain-language walkthrough of the whole
project, and run/deploy steps.

## Tech stack
- **MongoDB** + **Mongoose** — data storage
- **Express** + **Node.js** — REST API, JWT auth
- **React** (Vite) — frontend
- **React-Leaflet** + **OpenStreetMap** — free interactive maps (no API key needed)
- Rule-based AI utilities (see below) — no external ML API required, runs fully offline

## Project structure
```
backend/
  server.js
  config/db.js
  models/User.js, Issue.js
  middleware/authMiddleware.js      <- protect + authorityOnly
  routes/authRoutes.js, issueRoutes.js
  utils/
    categoryClassifier.js           <- AI #1: category suggestion
    duplicateDetector.js            <- AI #2: duplicate detection
    priorityScorer.js               <- AI #3: priority scoring
frontend/
  src/
    pages/                          <- Login, Register, Feed, MapView,
                                        ReportIssue, IssueDetail,
                                        AdminDashboard, Leaderboard, HelpManual
    components/                     <- Navbar, IssueCard, Badges,
                                        PhotoUpload, LocationPicker
    context/AuthContext.jsx
```

## Local setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
# edit .env: set MONGO_URI (local Mongo or MongoDB Atlas) and JWT_SECRET
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open the printed localhost URL (usually `http://localhost:5173`).

Full step-by-step (including MongoDB Atlas setup and free deployment) is in
`USER_GUIDE.md`.

## The three AI features
1. **Category classifier** (`utils/categoryClassifier.js`) — keyword-matches
   the issue title/description to suggest a category live as the user types.
2. **Duplicate detector** (`utils/duplicateDetector.js`) — Haversine distance
   between coordinates + same category + recency window flags likely
   duplicate reports before submission, so users can upvote instead.
3. **Priority scorer** (`utils/priorityScorer.js`) — combines category
   severity, upvote count, and days-open into a single score that powers the
   authority dashboard's priority queue.

All three are rule-based (explainable, zero-cost, no external API), and each
file is structured so it could be swapped for a trained model or an LLM API
call later without touching the routes.

## Talking points for interviews
- "I designed two distinct user roles — Public and Authority — with an
  invite-code gate so only verified officials can register as Authority."
- "Duplicate detection uses the Haversine formula to compute real-world
  distance between GPS coordinates, not just naive lat/lng comparison."
- "The priority score isn't just 'most upvoted' — it blends severity,
  demand, and neglect time, similar to how real triage systems work."
- "Photos are stored as base64 for simplicity in this portfolio version; in
  production I'd swap to Cloudinary/S3 — the schema already isolates that as
  a single field, so the change is localized."
- "Every issue query is `req.user`-scoped where relevant, and status changes
  are gated by an `authorityOnly` middleware — a public user can't fake being
  an authority just by knowing a route."
