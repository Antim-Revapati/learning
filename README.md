# DSA Platform — Crack 50LPA Jobs

Complete DSA + LLD + HLD + Behavioral prep platform.

---

## Local Setup

### Prerequisites
- Node.js v20+ (`nvm use 20`)
- PostgreSQL 15+

### First Time Setup
```bash
# Terminal 1 — Backend
cd server
npm install
cp .env.example .env
# Edit .env: set DB_PASSWORD to your PostgreSQL password
npm run db:setup    # runs ALL migrations + seeds
npm run dev

# Terminal 2 — Frontend
cd client
npm install
npm start
```

Open http://localhost:3000

### If db:setup fails, run manually:
```bash
npm run db:migrate
npm run db:migrate2
npm run db:migrate3
npm run db:migrate4
npm run db:migrate5
npm run db:migrate6
npm run db:migrate7
npm run db:seed
npm run db:seed-extra
npm run db:seed-sd
npm run db:seed-sd-enhanced
npm run db:seed-lld
npm run db:seed-lld2
npm run db:seed-more
```

---

## Deployment

### Frontend → Vercel (Free)
1. Push to GitHub
2. vercel.com → New Project → select `client` folder
3. Add env var: `REACT_APP_API_URL` = your Railway URL + `/api`
4. Deploy

### Backend → Railway (~$5/month)
1. railway.app → New Project → from GitHub (select `server` folder)
2. Add PostgreSQL plugin
3. Add env vars: `NODE_ENV=production`, `JWT_SECRET=<random>`, `CLIENT_URL=<vercel-url>`
4. Run migrations in Railway shell: `npm run db:setup`

### Custom Domain
Vercel → Settings → Domains → add your domain → point DNS to Vercel

### Install as Phone App (PWA)
- **iPhone**: Safari → Share → "Add to Home Screen"
- **Android**: Chrome → Menu → "Add to Home Screen"

---

## Features

### DSA (200+ Problems)
- 20 topics: Arrays, Trees, DP, Graphs, Sorting, Hashing, Tries, etc.
- Each problem: hints, approach, complexity, quiz (AI-powered)
- Solution editor (Monaco) with multiple solutions per problem
- Code tooltips, inline notes

### LLD — Low Level Design (19 Questions)
- OOP Principles (SOLID, Composition vs Inheritance, Abstract vs Interface)
- Creational Patterns (Singleton, Factory, Builder, Abstract Factory)
- Behavioral Patterns (Observer, Strategy, Command, State)
- Classic Problems (Parking Lot, Elevator, Chess, Library, ATM, Shopping Cart)
- Concurrency (Producer-Consumer, Thread Pool)
- Full code examples in TypeScript/JavaScript

### HLD — High Level Design (36 Questions)
- Fundamentals, Databases, Caching, Scalability, Messaging
- Classic Designs: Twitter, WhatsApp, Netflix, Uber, Google Drive, etc.
- Deep theory content with common mistakes section
- Architecture diagram editor built-in

### Behavioral (32 Questions)
- STAR method answers
- Amazon LP, Google Googliness, Leadership, Conflict, Failure categories

### Practice Features
- Flashcards (spaced repetition SM-2)
- Pattern Recognition Mode
- Mock Interview Simulator (45 min timer)
- Complexity Drill (12 problems, time + space)
- Company-wise problem lists

### Tracking
- Progress dashboard with solve time tracking
- Mistake heatmap (what you keep getting wrong)
- Study plan generator (target company + interview date → daily plan)
- Smart recommendations (weak areas + spaced rep due)
- Interview experience notes
- Streak tracking + freeze

### Other
- Global search (⌘K) across problems, SD, notes
- Topic notes with diagram editor
- Spaced repetition (SM-2 algorithm)
- Telegram revision notifications
- Mobile PWA (installable on phone)
- Error boundary (no blank screen on crashes)
- Rate limiting + input validation

---

## Tech Stack
- **Frontend**: React, React Router, Monaco Editor, Lucide Icons
- **Backend**: Node.js, Express, PostgreSQL
- **Auth**: JWT (30 day expiry)
- **Hosting**: Vercel (frontend) + Railway (backend + DB)
