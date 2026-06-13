# CostWise AI: HR Cost Intelligence Engine MVP

CostWise AI is an AI-powered enterprise resource intelligence application that securely attributes calendar schedules to business projects and computes aggregate HR payroll overheads.

## Features Built
1. **Google Calendar Simulation Sync:** Date range meeting ingestion combined with a "Load Demo Datasets" trigger to simulate rich, high-fidelity corporate schedules.
2. **Gemini AI Attribution Engine:** Utilizes the Google Gemini model structure to analyze titles, descriptions, and participant rosters, auto-mapping them to projects.
3. **Automated Expense Calculations:** Evaluates meeting durations and parses attendee email roles to assign precise hourly cost rules.
4. **Interactive Dashboard:** Complete metrics and Recharts visualizations detailing Project splits, Department footprints, Role payroll profiles, and daily spending trends.
5. **Data Privacy Barriers:** Built-in safeguards preventing standard Employee logins from viewing corporate budgets or individual salary settings.
6. **Alerts & Insight Panels:** Alerts managers to budget leaks, unattributed sessions, and employee meeting overload conditions.
7. **CSV Export Utilities:** One-click CSV downloads for calendar reports.

---

## Directory Structure
```
costwise-ai/
├── package.json               # Root scripts to run concurrently
├── backend/
│   ├── src/
│   │   ├── config/db.js       # MongoDB Mongoose connector
│   │   ├── models/            # User, Project, Meeting, Anomaly, Insight
│   │   ├── routes/            # REST endpoint definitions
│   │   ├── services/          # Gemini AI connector
│   │   ├── utils/             # Cost computations and mock data seeder
│   │   └── index.js           # Server application entry
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/        # Navigation shells (Sidebar, Navbar)
    │   ├── context/           # Auth contexts
    │   ├── pages/             # Dashboard, Projects, Sync, Admin, Insights...
    │   ├── main.jsx
    │   ├── index.css
    │   └── App.jsx
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.js
```

---

## Prerequisites
* **Node.js** v18+ and **npm** installed.
* **MongoDB** server running locally (`mongodb://127.0.0.1:27017/`) or a MongoDB Atlas URI connection string.
* A **Gemini API Key** (optional - the app implements keyword fallbacks if none is provided).

---

## Quick Start (Installation & Execution)

### 1. Configure Environments
Create a `.env` file in the `/backend` folder:
```bash
cp backend/.env.example backend/.env
```
Ensure `PORT` is set to `5000`, `FRONTEND_URL` is `http://localhost:5173`, and input your `GEMINI_API_KEY` (if available):
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/costwise-ai
JWT_SECRET=costwise-super-secret-key-987654321
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
FRONTEND_URL=http://localhost:5173
```

### 2. Install Workspace Dependencies
From the root directory (`/costwise-ai`), install all packages:
```bash
npm run install:all
```
This automatically runs standard npm installations across the root, `/backend`, and `/frontend` packages.

### 3. Start Development Servers
To run both backend and frontend concurrently:
```bash
npm run dev
```

* **Frontend:** [http://localhost:5173](http://localhost:5173)
* **Backend:** [http://localhost:5000](http://localhost:5000)

---

## Role personas for Demo
During live review, use the **Demo Persona** dropdown in the navigation header to switch roles instantly and verify security constraints:
* **Sarah Jenkins (Admin)** - Full access, manages cost rules, budgets, and views payroll graphs.
* **John Doe (Manager)** - Accesses aggregate dashboard and anomalies, restricted from editing cost rules.
* **Alex Rivera (Employee)** - Views personal meeting sync hours and projects. Payroll metrics, rate settings, and corporate budgets are completely shielded.
