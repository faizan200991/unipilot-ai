# UniPilot AI — Academic Automation Agent

> A calm, student-friendly academic productivity assistant that organizes assignments, automates deadline triage, tracks GPA and grades, extracts coursework metadata, and generates realistic study schedules.

![Project Status](https://img.shields.io/badge/Status-Complete-emerald)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![React](https://img.shields.io/badge/React-19-cyan)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38bdf8)
![Python](https://img.shields.io/badge/FastAPI-0.110-teal)
![PostgreSQL](https://img.shields.io/badge/Supabase-RLS-emerald)
![Recharts](https://img.shields.io/badge/Recharts-2.x-indigo)
![Web Audio](https://img.shields.io/badge/Web_Audio_API-Synthesizer-violet)

---

## 🎯 Project Overview

**UniPilot AI** is a Computer Science portfolio project engineered to demonstrate practical AI orchestration, deterministic scheduling algorithms, relational database security with Row Level Security (RLS), and workflow automation.

Unlike overwhelming productivity suites or generic AI wrappers that hallucinate calculations, UniPilot AI emphasizes **transparent heuristics, calm design, and student well-being**.

---

## ✨ Comprehensive Feature Matrix

### 1. 📊 5-Second Scannable Dashboard
- **Instant Triage**: View overdue assignments, tasks due within 48 hours, and today's allocated study blocks in under five seconds.
- **Embedded Recharts Mini-Widget**: Live donut chart showing workload distribution in hours across enrolled courses.
- **Ask UniPilot Quick Bar**: Prompt input with recommended questions that seamlessly route to the AI Assistant.
- **One-Click Deadline Audit**: Triggers the automated deadline monitoring pipeline (simulates n8n webhook triage).
- **One-Click CSV Report**: Instant academic report generation for backups and offline reviews.

### 2. 📝 My Tasks with Smart Natural Language Quick-Add
- **NLP Quick-Add Input**: Type natural phrases like `"CS 304 Concurrency Lab due in 3 days 4h"` or `"MATH 215 Problem Set 4 due tomorrow 2h"` to automatically extract course codes, titles, relative due dates, workloads, and priority with instant preview.
- **Deterministic Urgency Scoring**: Transparent mathematical priority heuristics based on deadline proximity and workload:
  - **High**: Due within 72h or $\ge 8\text{h}$ workload within 5 days.
  - **Medium**: Due within 7 days.
  - **Low**: Due in $>7$ days.
- **Focus Launcher**: Launch a dedicated Pomodoro timer directly from any task card.
- **Filters & Sorting**: Filter by completion status, priority, course code, and sort by deadline or hours.

### 3. 📅 Bounded Study Planner
- **Workload Partitioning**: Automatically divides multi-hour assignments into focused 1.0–2.0 hour study blocks.
- **Daily Capacity Slider**: Set target daily study budgets (e.g., 3.5 hours/day) with instant rebalancing.
- **Hard Deadline Invariants**: Mathematical guarantee that no study session is ever scheduled past a task's deadline date.
- **Direct Focus Integration**: Launch deep focus sessions directly from any study block.

### 4. 📈 Time Management & Academic Calendar (Recharts)
- **Interactive Academic Calendar**: Monthly and weekly grid views displaying assignment due dates, exam milestones, and planned study sessions.
- **Recharts Completion Trends**: Visualizes task completion percentages over time across academic weeks.
- **Subject Workload Distribution**: Comparative bar and pie charts illustrating hours allocated to each course.

### 5. 🎓 Grades & Cumulative GPA Target Tracker
- **Standard 4.0 GPA Calculation**: Weighted cumulative GPA engine factoring in course credit units and syllabus grade components.
- **Course Breakdown**: Itemized syllabus weights (Assignments, Quizzes, Midterms, Projects, Final Exams).
- **Interactive "What-If" Predictor**: Mathematically calculates the exact required score across remaining syllabus weights to hit target letter grades (e.g., A, A-, B+).
- **Visual Progress**: Real-time evaluation of evaluated vs upcoming weight percentages.

### 6. 🔥 Exam Countdown & Spaced-Repetition Hub
- **Countdown Tickers**: Live countdown in days and hours to midterm and final examinations.
- **4-Phase Spaced Repetition Roadmap**: Automatically generates evidence-based study milestones:
  - *Phase 1 (Day -7)*: Core lectures and concept mapping.
  - *Phase 2 (Day -4)*: Problem sets and past midterm drills.
  - *Phase 3 (Day -2)*: Timed mock simulation under exam rules.
  - *Phase 4 (Day -1)*: High-yield formula sheet review and active recall.
- **Interactive Active Recall Flashcards**: 3D flip-card study interface with mastery classification (*Need Review*, *Review Soon*, *Mastered*) and custom card builder.

### 7. ⏱️ Universal Deep Focus Mode (Web Audio Synthesizer)
- **Pomodoro & Deep Work Modes**: Customizable 25-minute Pomodoro, 50-minute deep focus, or custom blocks.
- **Real-Time Web Audio Synthesizer**: Built-in rain and filtered white noise generator running directly in the browser—no external audio files required.
- **Harmonic Chime**: Soft synthesizer completion chime alerting students when study intervals conclude.
- **Time Logging**: Logs completed focus blocks to track planned vs actual focus time.

### 8. 📄 Anti-Hallucination Course Document Extractor
- **Coursework Ingestion**: Parses syllabi, project handouts, and lab guides.
- **Strict Anti-Hallucination Guardrails**: Stated dates are extracted; missing or ambiguous dates are explicitly flagged as `null` with uncertainty warnings rather than fabricated.
- **1-Click Import**: Review and push extracted deliverables directly into the task manager.

### 9. 🤖 Grounded AI Assistant
- **Server-Side Security**: Integrated with Gemini 2.5/3 via `@google/genai` on Express (`GEMINI_API_KEY` server-side only).
- **Academic Context Grounding**: Answers queries strictly based on the student's tasks, deadlines, study schedule, and uploaded documents.
- **Confirmation Before Mutating**: Suggests actions (e.g. creating tasks or rebalancing schedules) but requires student confirmation before modifying state.
- **Deterministic Offline Fallback**: High-fidelity demo mode with rule-based answers when no API key is configured.

### 10. 🌙 Calm Eye-Care Theme & Data Backup
- **Day & Midnight Theme**: Smooth toggle between clean daytime slate and serene midnight navy night-study mode.
- **Complete Backup & Restore**: One-click JSON backup and restore for all tasks, grades, flashcards, study schedules, and profile settings, plus CSV report exports.
- **Student Authentication & Onboarding**: Complete login, registration, course selection, and instant demo explore mode.

---

## 🏛️ System Architecture

```
[ Client: React 19 + TypeScript + Tailwind v4 + Recharts ]
                       │
                       ▼
[ Full-Stack Server: Express + @google/genai proxy ]
           │                           │
           ▼                           ▼
[ Python Agent: FastAPI ]    [ Supabase PostgreSQL + RLS ]
           │
           ▼
[ n8n Automation Engine ]
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed architectural documentation and API specs.

---

## 🚀 Quick Start (Local Development)

### 1. Web Application (React + Express)
```bash
# Clone the repository
git clone https://github.com/your-username/unipilot-ai.git
cd unipilot-ai

# Install dependencies
npm install

# Start development server
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 2. Standalone Python Agent (FastAPI)
```bash
python3 -m venv venv
# On Windows: .\venv\Scripts\Activate.ps1
# On Linux/macOS: source venv/bin/activate
pip install -r python_agent/requirements.txt
python -m unittest discover -s . -v
uvicorn python_agent.main:app --reload --port 8000
```
Interactive API documentation: [http://localhost:8000/docs](http://localhost:8000/docs)

### 3. Vercel Serverless Deployment
UniPilot AI is configured for one-click deployment on Vercel:
- **Frontend**: Vite React SPA built to `dist/`.
- **Backend API**: FastAPI serverless runtime mapped via `api/index.py` and `vercel.json`.
- Deploy directly with `vercel` CLI:
```bash
vercel
```

### 4. Automated Deadline Reminders with n8n
- **Windows / macOS Docker Host Networking**: When running n8n in Docker, set the target URL to `http://host.docker.internal:8000/api/notifications/check-deadlines`.
- **Authentication**: Include header `X-Automation-Secret` matching `AUTOMATION_SECRET_TOKEN` in `.env`.
- See [n8n/README.md](n8n/README.md) for full setup instructions and Docker run commands.


---

## 🔒 Security & Supabase Row Level Security (RLS)

The database schema (`supabase/schema.sql`) implements strict multi-tenant isolation:
- All student tables (`tasks`, `study_sessions`, `course_documents`, `profiles`, `course_grades`, `flashcards`) have Row Level Security enabled.
- Fine-grained policies ensure `auth.uid() = user_id` for all read, write, and delete operations.
- The service-role key is never exposed on the client; frontend connections utilize the public `anon` key or fallback to isolated local state.

---

## 🧪 Testing & Validation

Automated test suites verify core system invariants:
- **Priority Rules**: Verify overdue scores ($100$), urgent 72h thresholds ($85$), and workload escalations.
- **Study Planner Boundaries**: Verify that no study session is ever scheduled after a task's deadline date and that total daily sessions respect user study hour budgets.
- **Extraction Integrity**: Assert that documents with missing due dates return `null` and do not hallucinate dates.

Run tests:
```bash
python python_agent/test_agent.py
```

---

## 📄 License

Apache License 2.0. Built as an academic portfolio demonstration.
