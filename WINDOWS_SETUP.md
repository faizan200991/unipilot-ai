> **Current release:** This document describes the original prototype. The public release is a static, credential-free demo; cloud authentication, database, live Gemini and automation are not deployed. For supported setup see the root README and `docs/local-development.md`. Do not use real academic data.

# UniPilot AI — Windows Local Setup Guide

This guide provides step-by-step instructions for running UniPilot AI on Windows 10/11 using PowerShell or Command Prompt.

---

## 1. Prerequisites

Make sure the following tools are installed on your Windows machine:
- **Node.js**: v20 or newer ([nodejs.org](https://nodejs.org))
- **Python**: 3.10, 3.11, or 3.12 ([python.org](https://www.python.org) - ensure "Add python.exe to PATH" is checked during installation)
- **Git**: ([git-scm.com](https://git-scm.com))

---

## 2. Frontend & Full-Stack Server Setup

Open **PowerShell** in the project root directory:

```powershell
# 1. Install Node.js dependencies
npm install

# 2. Copy the environment template
Copy-Item .env.example .env

# 3. Optional: Add your Gemini API key in .env (if you want live AI instead of Demo Mode)
# GEMINI_API_KEY="AIzaSy..."

# 4. Start the application
npm run dev
```

The application will launch on `http://localhost:3000`. You can open your browser immediately.

---

## 3. Python Microservice Setup (Optional / Standalone Agent)

To run the dedicated Python FastAPI agent alongside the Node full-stack server:

Open a new **PowerShell** window:

```powershell

# 2. Create a virtual environment
python -m venv venv

# 3. Activate the virtual environment
.\venv\Scripts\Activate.ps1
# (Note: If you receive an Execution Policy error, run: Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass)

# 4. Install dependencies
pip install -r python_agent/requirements.txt

# 5. Run the unit and scheduling tests
python test_agent.py

# 6. Start the FastAPI server
uvicorn python_agent.main:app --reload --port 8000
```

The FastAPI interactive documentation will be available at:
`http://localhost:8000/docs`

---

## 4. Supabase Database Setup (Optional)

UniPilot AI works out of the box with zero external configuration using its built-in persistent storage adapter. If you want to connect a live Supabase PostgreSQL database:

1. Create a free project at [supabase.com](https://supabase.com).
2. Go to the **SQL Editor** in your Supabase dashboard.
3. Open `supabase/schema.sql` from this repository, copy its contents, and click **Run**.
4. Navigate to **Project Settings > API** in Supabase and copy:
   - Project URL
   - `anon` `public` API key
5. Paste these into your `.env` file:
   ```env
   VITE_SUPABASE_URL="https://your-project.supabase.co"
   VITE_SUPABASE_ANON_KEY="your-anon-key"
   ```
6. Restart `npm run dev`.

---

## 5. n8n Deadline Automation (Optional)

1. Run n8n locally using npx:
   ```powershell
   npx n8n
   ```
2. Open `http://localhost:5678` in your browser.
3. Go to **Workflows > Import from file** and select `n8n/deadline_reminders_workflow.json`.
4. Activate the workflow to enable daily 8:00 AM academic deadline briefings.
5. Alternatively, test the automation directly from the in-app UniPilot dashboard with the **Run Deadline Check** button.


---

## 6. Command Prompt (CMD) equivalents

If you prefer Command Prompt to PowerShell, use these commands from the project root. The prerequisites are the same: Node.js v20 or newer, Python 3.10, 3.11 or 3.12 with "Add python.exe to PATH" checked, and Git.

```bat
rem 1. Install Node.js dependencies
npm install

rem 2. Copy the environment template
copy .env.example .env

rem 3. Optional: set a Gemini API key for this window only
rem set GEMINI_API_KEY=your-key-here

rem 4. Start the application on http://localhost:3000
npm run dev
```

For the optional Python agent, open a second Command Prompt window:

```bat
rem 1. Create and activate a virtual environment
python -m venv venv
venv\Scripts\activate.bat

rem 2. Install dependencies
pip install -r python_agent\requirements.txt

rem 3. Run the unit and scheduling tests
python test_agent.py

rem 4. Start the FastAPI server on http://localhost:8000
uvicorn python_agent.main:app --reload --port 8000
```

Ports used locally: `3000` for the app, `8000` for the optional Python agent, and `5678` for optional n8n. If a port is already in use, stop the other process or change the port in the command that starts that service.

Troubleshooting:

- `python is not recognized`: reinstall Python with "Add python.exe to PATH" checked, then open a new Command Prompt window.
- `npm is not recognized`: install Node.js v20 or newer, then open a new Command Prompt window.
- Execution Policy errors only affect PowerShell. Command Prompt uses `venv\Scripts\activate.bat` and does not need `Set-ExecutionPolicy`.
- Never commit a real `.env` file or production secrets. Use fictional data for testing.
