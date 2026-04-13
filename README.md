# TalentSift — AI-Based Resume Screening System

An AI-powered recruitment platform that automatically parses, analyzes, and ranks job applicants using NLP and intelligent matching algorithms.

## Features

- **Job Posting System** — Create and manage job roles with required skills and experience
- **Resume Upload** — Drag & drop PDF/DOCX upload with auto-parsing pipeline
- **NLP Resume Parsing** — Extract skills, experience, education, certifications automatically
- **AI Match Scoring** — 70/30 weighted skill/experience algorithm (0-100%)
- **Candidate Ranking** — Sortable tables with filters, inline status updates, CSV export
- **HR Dashboard** — Stats cards, bar/pie/histogram charts, activity feed
- **JWT Authentication** — Secure login/register with protected routes
- **Dark/Light Mode** — Premium SaaS design with glassmorphism UI

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS 3, Framer Motion, Recharts |
| Backend | Node.js, Express.js, JWT, Multer, pdf-parse, natural, compromise |
| Database | MongoDB with Mongoose |

## Quick Start

### Prerequisites
- Node.js v18+
- MongoDB running locally (default: `mongodb://localhost:27017`)

### 1. Clone & Install

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure Environment

```bash
# In server/.env (already created with defaults):
PORT=5000
MONGO_URI=mongodb://localhost:27017/talentsift
JWT_SECRET=your_jwt_secret_key_change_in_production
JWT_EXPIRES_IN=7d
UPLOAD_PATH=./uploads
CLIENT_URL=http://localhost:5173
```

### 3. Seed Database

```bash
cd server
npm run seed
# Creates: 1 HR user, 3 jobs, 10 candidates with scores
```

### 4. Start Development Servers

```bash
# Terminal 1 — Backend
cd server
npm run dev

# Terminal 2 — Frontend
cd client
npm run dev
```

### 5. Open Application
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000
- **Login:** `admin@talentsift.com` / `admin123`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/jobs` | Create job |
| GET | `/api/jobs` | List all jobs |
| GET | `/api/jobs/:id` | Get job with candidates |
| PUT | `/api/jobs/:id` | Update job |
| DELETE | `/api/jobs/:id` | Delete job |
| POST | `/api/upload-resume/:jobId` | Upload + parse + score |
| GET | `/api/candidates` | List candidates (filterable) |
| GET | `/api/candidates/:id` | Candidate details |
| PATCH | `/api/candidates/:id/status` | Update status |
| GET | `/api/candidates/export/:jobId` | Export CSV |
| GET | `/api/dashboard/stats` | Dashboard data |

## Scoring Algorithm

```
skillMatchScore = (matchedSkills / totalRequiredSkills) × 70
experienceScore = min(candidateExp / requiredExp, 1) × 30
finalScore = skillMatchScore + experienceScore
```

## Running Tests

```bash
npx jest --config='{}' --rootDir=.
```

## Project Structure

```
talentsift/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/     # Sidebar, StatCard, ScoreRing, etc.
│   │   ├── pages/          # Landing, Login, Dashboard, Jobs, Upload, Ranking, CandidateDetail
│   │   ├── context/        # AuthContext
│   │   ├── hooks/          # useFetch
│   │   └── services/       # Axios API instance
│   └── index.html
├── server/                 # Express.js backend
│   ├── models/             # User, Job, Candidate
│   ├── routes/             # auth, jobs, candidates, dashboard
│   ├── controllers/        # Business logic
│   ├── middleware/          # auth, upload
│   ├── utils/              # nlpParser, scorer
│   ├── seed.js             # Database seeder
│   └── server.js           # Entry point
├── docs/                   # SRS, ER Diagram, Class Diagram, Maintenance Plan
├── tests/                  # Jest test suite
└── README.md
```

## License

MIT
