# Software Requirements Specification (SRS) — TalentSift

## 1. Introduction

### 1.1 Purpose
TalentSift is an AI-Based Resume Screening System that automatically analyzes, filters, and ranks job applicants using NLP and AI matching to dramatically reduce recruitment time.

### 1.2 Scope
The system provides HR teams with job posting management, resume upload/parsing, AI-driven candidate scoring, ranking dashboards, and data export capabilities.

### 1.3 Technology Stack
- **Frontend:** React 18 + Vite, Tailwind CSS 3, Framer Motion, Recharts
- **Backend:** Node.js, Express.js, JWT, Multer, pdf-parse, natural, compromise
- **Database:** MongoDB with Mongoose ODM

## 2. Functional Requirements

### FR-01: Authentication
- Users can register and login with email/password
- JWT-based session management with 7-day expiry
- Protected routes require valid token

### FR-02: Job Management
- CRUD operations for job postings (title, description, skills, experience, deadline, status)
- Job search and status filtering

### FR-03: Resume Upload & Parsing
- Drag & drop file upload (PDF/DOCX, max 10MB)
- NLP-based text extraction and skill parsing
- Auto-detection of name, email, phone, skills, experience, education, certifications

### FR-04: AI Scoring
- Match score formula: 70% skill match + 30% experience match
- Matched/missing skills identification
- Automatic score computation on upload

### FR-05: Candidate Ranking
- Sortable candidate table ranked by match score
- Filter by status, score range, experience
- Inline status updates (Pending/Shortlisted/Rejected/On Hold)
- CSV export

### FR-06: Dashboard
- Stat cards: Total Applicants, Shortlisted, Rejected, Active Jobs
- Charts: Applications per Job (bar), Status Breakdown (pie), Score Distribution (histogram)
- Recent activity feed

## 3. Non-Functional Requirements

- **Performance:** API responses < 500ms; supports 100+ concurrent users
- **Security:** Passwords hashed with bcrypt (12 rounds); JWT authentication
- **Usability:** Responsive design (mobile/tablet/desktop); dark/light mode
- **Reliability:** Input validation on all endpoints; graceful error handling

## 4. System Constraints
- MongoDB required (v5+)
- Node.js v18+
- Modern browser (Chrome, Firefox, Safari, Edge)
