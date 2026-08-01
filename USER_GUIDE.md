# CivicFix — Project Guide (Read This First)

This file explains the project in plain language: what it does, who uses it,
and exactly how to get it running on your laptop and then live on the
internet for free — so you can put a real link on your resume.

---

## 1. What is this project?

CivicFix is a website where people in a neighborhood can report local
problems — potholes, garbage piling up, broken streetlights, water leaks,
etc. — with a photo and the exact location on a map. The local authority (or
a community moderator) can see all reports, prioritize them, and mark them
resolved.

Think of it like a mini version of apps like FixMyStreet (UK) or the
Swachhata app (India), but built by you, end to end.

## 2. Who uses the app? (the two "entities")

**Public (Resident)**
- Registers normally (no code needed)
- Reports issues with photo + location
- Upvotes issues that affect them too
- Comments on issues
- Earns civic points (visible on the Leaderboard)
- Can use everything except the Admin Dashboard

**Authority (Ward officer / Moderator)**
- Registers using a special invite code (you set this yourself — see
  `AUTHORITY_INVITE_CODE` in the backend `.env` file)
- Sees the Admin Dashboard: total/open/resolved counts, breakdown by
  category and status, average resolution time
- Sees the AI Priority Queue — issues ranked by how urgent they are
- Updates issue status: Reported → Acknowledged → In Progress → Resolved
- Must upload a "proof of fix" photo when marking something Resolved

You can create one account of each type to demo both sides in an interview.

## 3. What makes it "AI"?

Three features analyze data automatically instead of relying on manual
tagging:
1. **Category suggestion** — as you type a title like "big pothole on MG
   Road", it suggests "Pothole" as the category automatically.
2. **Duplicate detection** — if someone already reported almost the same
   issue nearby recently, you're shown that and offered an upvote instead of
   creating a new duplicate ticket.
3. **Priority scoring** — every open issue gets a score (Low/Medium/High/
   Critical) based on how serious the category is, how many people upvoted
   it, and how long it's been open — this powers the Authority's priority
   queue.

These are rule-based (explainable, no paid AI API needed) — good enough for a
resume project, and honest to explain in an interview.

---

## 4. Running it on your laptop (step by step)

### What you need first
- **Node.js** installed (you already have this from the earlier projects)
- A **MongoDB database** — easiest option: a free MongoDB Atlas cluster
  (steps below), or install MongoDB locally if you prefer

### Step A — Get a free MongoDB database (MongoDB Atlas)
1. Go to https://www.mongodb.com/cloud/atlas/register and sign up (free)
2. Create a free "M0" cluster (takes ~2 minutes to spin up)
3. Click "Database Access" → add a new database user (username + password —
   save these)
4. Click "Network Access" → "Add IP Address" → allow access from anywhere
   (0.0.0.0/0) — fine for a portfolio project
5. Click "Connect" → "Drivers" → copy the connection string, it looks like:
   `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/`
6. Replace `<username>` and `<password>` with what you created, and add
   `civicfix` as the database name at the end, e.g.:
   `mongodb+srv://myuser:mypass@cluster0.xxxxx.mongodb.net/civicfix`

### Step B — Run the backend
```bash
cd backend
npm install
```
Now copy `.env.example` to a new file named `.env` in the same folder, and
fill in:
```
MONGO_URI=<paste your Atlas connection string here>
JWT_SECRET=<any long random string, e.g. mash your keyboard>
AUTHORITY_INVITE_CODE=<a code you make up, e.g. CIVIC-ADMIN-2026>
```
Then run:
```bash
npm run dev
```
You should see "MongoDB connected" and "Server running on port 5000" in the
terminal. Keep this terminal open.

### Step C — Run the frontend
Open a **new** terminal window:
```bash
cd frontend
npm install
npm run dev
```
It will print a local URL, usually `http://localhost:5173` — open that in
your browser.

### Step D — Try it out
1. Register a **Public** account (just name/email/password)
2. Register a second account as **Authority** — use the invite code you set
   in `.env`
3. As the Public user: go to "Report Issue", type a title like "Streetlight
   not working near park" — watch the AI suggest a category, add a photo,
   click on the map to set a location, submit
4. Switch to the Authority account: open "Admin" to see it in the priority
   queue, open the issue and move its status forward, upload a resolution
   photo to mark it Resolved

---

## 5. Deploying it online for free (so you have a real link)

You'll deploy the backend and frontend separately, both on free tiers.

### Step A — Push your code to GitHub
```bash
git init
git add .
git commit -m "Initial commit - CivicFix"
```
Create a new repo on github.com, then:
```bash
git remote add origin https://github.com/pateatharv/civicfix.git
git branch -M main
git push -u origin main
```

### Step B — Deploy the backend (Render, free tier)
1. Go to https://render.com and sign up with GitHub
2. Click "New +" → "Web Service" → connect your `civicfix` repo
3. Set **Root Directory** to `backend`
4. Build command: `npm install`
5. Start command: `npm start`
6. Under "Environment", add the same variables from your `.env`:
   `MONGO_URI`, `JWT_SECRET`, `AUTHORITY_INVITE_CODE`
7. Click "Create Web Service" — after a few minutes you'll get a URL like
   `https://civicfix-backend.onrender.com`

Note: Render's free tier "sleeps" after inactivity — the first request after
a while takes ~30 seconds to wake up. Normal for free hosting, worth
mentioning if a reviewer notices a slow first load.

### Step C — Deploy the frontend (Vercel, free tier)
1. Before deploying, open `frontend/src/api.js` and change:
   ```js
   const api = axios.create({ baseURL: "/api" });
   ```
   to:
   ```js
   const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });
   ```
2. Go to https://vercel.com and sign up with GitHub
3. Click "Add New" → "Project" → import your `civicfix` repo
4. Set **Root Directory** to `frontend`
5. Add an environment variable: `VITE_API_URL` =
   `https://civicfix-backend.onrender.com/api` (your Render URL + `/api`)
6. Click "Deploy" — you'll get a live link like `https://civicfix.vercel.app`

### Step D — Update CORS (if needed)
If the deployed frontend can't reach the backend, open `backend/server.js`
and change:
```js
app.use(cors());
```
to:
```js
app.use(cors({ origin: "https://civicfix.vercel.app" }));
```
Commit and push — Render will redeploy automatically.

---

## 6. What to say in an interview about this project

"I built CivicFix, a civic-tech platform for reporting and resolving local
issues — similar to apps like FixMyStreet. It has two user roles, an
interactive map using Leaflet and OpenStreetMap, and three rule-based AI
features: category suggestion from text, duplicate detection using GPS
distance calculations, and a priority scoring system that ranks issues by
severity, community demand, and how long they've been open. I deployed it
live using MongoDB Atlas, Render, and Vercel — all free tiers."
