> **Current release:** This document describes the original prototype. The public release is a static, credential-free demo; cloud authentication, database, live Gemini and automation are not deployed. For supported setup see the root README and `docs/local-development.md`. Do not use real academic data.

# UniPilot AI — Portfolio Demonstration Scenario

This walkthrough provides a realistic script for demonstrating UniPilot AI during portfolio reviews, interviews, or video walkthroughs.

---

## Persona & Context
- **Student**: Alex Mercer (2nd Year Computer Science & Applied Mathematics student).
- **Current Academic Date**: Term 1, Week 7 (Mid-semester crunch).
- **Courses**:
  - `CS 304`: Operating Systems & Concurrency
  - `MATH 215`: Multivariable Calculus & Linear Systems
  - `SWE 240`: Software Architecture & Clean Code
  - `ENG 102`: Technical Writing & Professional Communication

---

## Step-by-Step Demo Script

### 1. The 5-Second Dashboard Scan
1. Open the app (`http://localhost:3000`).
2. Point out the calm, uncluttered layout:
   - "Notice the absence of AI slop: no purple neon gradients, no decorative pulsing dots, and no hallucinated innovation scores."
   - Look at the top metrics: Due Soon (2), Overdue (0), Completed (3), Daily Study Target (3.5h).
   - Within 5 seconds, any student immediately identifies their most pressing assignment: `CS 304: Process Scheduler Implementation` due in 36 hours.

### 2. Task Management & Heuristic Prioritization
1. Click **My Tasks** in the sidebar.
2. Note the transparent priority indicators:
   - High priority: `CS 304 Process Scheduler` (Due in 36h, 6.0h effort).
   - Medium priority: `MATH 215 Problem Set 4` (Due in 5 days, 3.5h effort).
   - Low priority: `ENG 102 Literature Review Draft` (Due in 11 days, 4.0h effort).
3. Read the Priority Explainer banner:
   - "Priority is a deterministic heuristic based on deadline proximity and workload, not an academic grade prediction."
4. Click **Add Assignment**, create a quick task:
   - Title: `SWE 240 Design Pattern Lab 5`
   - Subject: `SWE240`
   - Due Date: Set 3 days from now
   - Workload: `3.0` hours
5. Observe how it is instantly prioritized as **High** due to the 72-hour threshold.

### 3. Study Planner Generation
1. Navigate to **Study Planner**.
2. Notice the daily budget slider (currently set to 3.5 hours/day).
3. Click **Regenerate Smart Schedule**:
   - The deterministic scheduling algorithm partitions large assignments (like the 6h CS304 task) into manageable 1.5–2h blocks.
   - Point out the two strict invariants:
     1. **No sessions exceed the 3.5h daily limit**.
     2. **No session is scheduled after its task's deadline**.
4. Check off one session as completed to see the progress update dynamically.

### 4. Document Extraction (Anti-Hallucination Demo)
1. Navigate to **Course Documents**.
2. Select the built-in sample document: **"CS 304 Operating Systems Project Brief"**.
3. Click **Analyze & Extract**:
   - The extraction modal reveals extracted metadata: Course Code (`CS304`), Assignment Title (`Process Scheduler Implementation`), Due Date, and Workload.
   - Point out that missing or ambiguous dates are never hallucinated; they are flagged with confidence indicators and require student review before committing to the task database.
4. Click **Confirm & Add to My Tasks**.

### 5. Grounded AI Academic Assistant
1. Navigate to **AI Assistant**.
2. Ask: *"What should I focus on for the next two hours?"*
3. The assistant replies using the student's actual current tasks, recommending tackling the first block of the CS 304 process scheduler.
4. Click one of the quick suggestions: *"Check for conflicting deadlines next week"*.
5. The assistant analyzes upcoming dates and suggests proactive adjustments with an interactive confirmation widget.

### 6. n8n Automation & Deadline Health Check
1. In the Dashboard, click **"Run Deadline Check (n8n Webhook / API Audit)"**.
2. View the instantaneous audit report showing upcoming deadlines, calculated urgency levels (`critical_24h`, `warning_48h`), and ready-to-dispatch notification payloads.
