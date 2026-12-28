> **Current release:** This document describes the original prototype. The public release is a static, credential-free demo; cloud authentication, database, live Gemini and automation are not deployed. For supported setup see the root README and `docs/local-development.md`. Do not use real academic data.

# UniPilot AI — System Architecture & Engineering Design

UniPilot AI is architected as an academic automation agent designed to showcase solid Computer Science engineering fundamentals: modular separation of concerns, deterministic algorithms for core business logic, safe row-level multi-tenant security, and server-side LLM orchestration with transparent fallback modes.

---

## 1. High-Level Architectural Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           Client Layer (Browser)                        │
│   React 19 + TypeScript + Vite + Tailwind CSS v4                        │
│   - Calm, uncluttered 5-view student dashboard                          │
│   - Client-side filtering, optimistic UI updates, zero dead controls   │
│   - Persistent local caching with transparent Supabase adapter          │
└─────────────────────────────────┬───────────────────────────────────────┘
                                  │ HTTP / REST
                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    Full-Stack Server & Proxy (Node/Express)             │
│   - Server-side Gemini API client (@google/genai, User-Agent telemetry) │
│   - Deterministic prioritization & scheduling mirror algorithms         │
│   - Anti-hallucination document extraction parser                       │
│   - Vite middleware integration in development                          │
└──────────────────┬───────────────────────────────┬──────────────────────┘
                   │                               │
        Internal   │ HTTP / JSON        PostgreSQL │ Supabase Client / RLS
                   ▼                               ▼
┌───────────────────────────────────┐    ┌────────────────────────────────┐
│   Python Agent (FastAPI / Port 8000)│   │   Supabase PostgreSQL Engine   │
│   - models.py (Pydantic schemas)  │    │   - profiles                   │
│   - prioritizer.py (Urgency math) │    │   - tasks                      │
│   - planner.py (Greedy bin-packing│    │   - study_sessions             │
│     with hard deadline cutoffs)   │    │   - course_documents           │
│   - extractor.py (Anti-hallucination│  │   - deadline_alerts            │
│     regex + grammar validation)   │    │   - Strict Row-Level Security  │
│   - test_agent.py (Automated tests)│   │     (auth.uid() = user_id)     │
└──────────────────┬────────────────┘    └────────────────────────────────┘
                   │
                   │ Webhook Trigger / Polling
                   ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                 Automation Layer (n8n Workflow)                         │
│   - Cron Trigger: Daily 08:00 AM academic health check                  │
│   - Urgency filter: <24h critical alerts & overdue items                │
│   - Formats student morning briefing digest                             │
│   - Manual webhook fallback endpoint for instant testing                │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Core Subsystems

### A. Deterministic Scheduling & Priority Engine
Unlike generic "AI wrappers" that delegate arithmetic to unpredictable LLM prompts, UniPilot AI uses **deterministic scheduling algorithms**:
1. **Priority Rule Formula**:
   - $T_{\text{remain}} < 0$: Priority **High** (Score 100, Overdue).
   - $T_{\text{remain}} \le 72\text{h}$ OR ($W_{\text{hours}} \ge 8\text{h}$ and $T_{\text{remain}} \le 120\text{h}$): Priority **High** (Score 85).
   - $T_{\text{remain}} \le 168\text{h}$ (7 days): Priority **Medium** (Score 55).
   - $T_{\text{remain}} > 168\text{h}$: Priority **Low** (Score 25).
2. **Study Planner Math**:
   - Implements bounded interval allocation.
   - Large assignments ($>2\text{h}$) are automatically partitioned into sequential blocks ($1.5\text{h} - 2.0\text{h}$ chunks).
   - Daily study hours budget is strictly respected ($\sum \text{session hours} \le \text{budget}$).
   - **Hard Invariant**: No study session can ever be scheduled after the assignment's deadline date.

### B. Anti-Hallucination Document Extraction
- Course syllabi often omit exact due dates or use ambiguous language (e.g. "TBA by instructor").
- UniPilot AI enforces a strict policy: **missing dates are preserved as `null`**, never guessed.
- Extractions display explicit confidence tags (`high`, `medium`, `uncertain`) and require student confirmation before inserting tasks into the database.

### C. Server-Side Gemini API Integration
- Uses `@google/genai` exclusively on the server (`server.ts`).
- Never exposes the API key to client bundles.
- If `GEMINI_API_KEY` is not present, the system operates in **Deterministic Academic Demo Mode** with clear UI disclosure.

### D. Supabase Row Level Security (RLS)
- Multi-tenant data isolation: all queries require `auth.uid() = user_id`.
- Foreign key cascading deletes ensure that deleting a task automatically purges associated study sessions.
- In offline or unconfigured environments, an abstraction layer provides persistent local storage so students can experience the full app without setup barriers.

### E. Automation & n8n
- A ready-to-run n8n workflow executes daily at 08:00 AM, calling `/api/agent/reminders` to evaluate approaching deadlines.
- An in-app manual trigger simulates the execution for portfolio reviewers.


## 3. Local demo versus optional cloud services

The diagram above describes the original prototype. The public release is a static, credential free demo, so read the diagram with this table.

| Part | Local or demo flow | Optional backend or cloud flow |
| --- | --- | --- |
| Sign in | No cloud authentication in the public release | Supabase authentication, with row level security based on `auth.uid() = user_id` |
| Data | Persistent local storage when offline or unconfigured | Supabase PostgreSQL tables such as `profiles`, `tasks`, `study_sessions`, `course_documents` and `deadline_alerts` |
| Planning | Deterministic priority and study planner rules run without an LLM | The same rules are also exposed by the local servers listed below |
| AI help | Deterministic Academic Demo Mode when `GEMINI_API_KEY` is not present | Live Gemini calls from `server.ts` only, never from the client bundle |
| Automation | Manual in app trigger for reviewers | An n8n workflow can call the deadline endpoint on a schedule |

### Endpoints in the code

These endpoints exist in the repository, but they are not part of the static public release. Run the relevant server locally before calling them.

| Server | Endpoints |
| --- | --- |
| Node and Express in `server.ts` | `GET /api/health`, `POST /api/agent/prioritize`, `POST /api/agent/schedule`, `GET /api/agent/reminders`, `POST /api/automation/n8n-trigger`, `POST /api/gemini/extract-document`, `POST /api/gemini/chat` |
| Python agent in `python_agent/main.py` on port 8000 | `/api/tasks`, `/api/schedule`, `/api/study-sessions`, `/api/extract-pdf`, `/api/extract-document`, `/api/chat`, `/api/notifications/check-deadlines` |

### Limitations to keep in mind

- Do not use real academic data, production credentials or student records with the demo.
- Cloud authentication, the database, live Gemini and automation are not deployed in the public release.
- Missing due dates stay `null` and are never guessed, in both local and cloud flows.
- The n8n deadline call is protected by the `X-Automation-Secret` header, so keep that secret out of the repository.
