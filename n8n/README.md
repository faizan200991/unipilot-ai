> **Current release:** This document describes the original prototype. The public release is a static, credential-free demo; cloud authentication, database, live Gemini and automation are not deployed. For supported setup see the root README and `docs/local-development.md`. Do not use real academic data.

# UniPilot AI — Automated Deadline Reminder Workflow (n8n)

This directory contains the production-ready automation workflow for monitoring university deadlines, enforcing 24-hour deduplication, and sending student reminder digests.

---

## 1. Overview & Architecture

- **Scheduled Morning Cron**: Triggers every day at 08:00 AM (`0 8 * * *`).
- **Protected Endpoint**: Calls `POST /api/notifications/check-deadlines` on the UniPilot AI backend.
- **Security**: Authenticated via the `X-Automation-Secret` header to prevent unauthorized trigger invocations.
- **Deduplication**: The backend tracks previously dispatched alerts per `(user_id, task_id, severity)` and skips duplicates sent within the last 24 hours.
- **Digest Generator**: Compiles an actionable academic briefing formatting overdue assignments, `<24h` critical tasks, and `<48h` warnings.
- **Manual Trigger**: Includes a test webhook (`/webhook/unipilot-manual-check`) for instant testing directly from the app.

---

## 2. Windows & Docker Setup Instructions

When running n8n via Docker on Windows (or macOS), **`localhost` inside a Docker container refers to the container itself, not your Windows machine**.

### Connecting n8n to your local UniPilot API:
- **FastAPI backend running locally on port 8000**:  
  Use `http://host.docker.internal:8000/api/notifications/check-deadlines`
- **Node.js dev server running on port 3000**:  
  Use `http://host.docker.internal:3000/api/agent/reminders`

### How to Run n8n Community Edition locally with Docker:
```bash
docker run -it --rm \
  --name n8n \
  -p 5678:5678 \
  -e AUTOMATION_SECRET_TOKEN="replace-with-a-random-secure-token" \
  -e UNIPILOT_API_URL="http://host.docker.internal:8000" \
  -v ~/.n8n:/home/node/.n8n \
  docker.n8n.io/n8nio/n8n
```

### Steps to Import Workflow into n8n:
1. Open n8n in your browser: `http://localhost:5678`.
2. Click **Workflows** > **Add Workflow** > **... (top right)** > **Import from File**.
3. Select `n8n/deadline_reminders_workflow.json`.
4. Open the **Fetch UniPilot Reminders** HTTP node:
   - URL: `http://host.docker.internal:8000/api/notifications/check-deadlines` (or production URL).
   - Header `X-Automation-Secret`: Enter your secret token matching `AUTOMATION_SECRET_TOKEN` in your `.env`.
5. Click **Save** and toggle the workflow to **Active**.

---

## 3. Vercel Deployment & Serverless Clarification

> **Important**: n8n is an independent workflow automation platform. **It cannot run as a persistent background daemon or container inside a Vercel serverless function.**

On Vercel, you have two flexible options:
1. **Self-Hosted n8n calling Vercel**: Run n8n locally or on a separate VPS, and set the target URL to `https://your-app.vercel.app/api/notifications/check-deadlines` with your `X-Automation-Secret` header.
2. **Vercel Cron Jobs (Built-In Replacement)**:  
   You can configure native Vercel Cron in `vercel.json` without needing n8n at all:
   ```json
   {
     "crons": [
       {
         "path": "/api/notifications/check-deadlines",
         "schedule": "0 8 * * *"
       }
     ]
   }
   ```
   *Note: Vercel Hobby plan allows once-daily cron execution, which perfectly satisfies daily morning reminder checks.*

---

## 4. Offline Independence Guarantee

UniPilot AI is fully decoupled from n8n:
- If your laptop is powered off or n8n is not running, **all core task management, study planning, document extraction, and the AI assistant continue working without interruption**.
- The UniPilot UI includes an in-app **"Simulate Automation / Run Deadline Check"** feature that evaluates deadlines immediately using the exact same deterministic rules.
