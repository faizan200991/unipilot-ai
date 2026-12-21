# Local development

Use Node.js 24 LTS and Python 3.12 (latest supported patches recommended). Commands assume the repository root. Windows CMD:

```cmd
npm ci
npm run test:demo
npm run lint
npm run build
npm run dev
```

Open http://localhost:3000. For the separate Python service, in another terminal:

```cmd
py -3.12 -m venv .venv
.venv\Scripts\activate.bat
python -m pip install -r python_agent/requirements.txt
python -m unittest python_agent.test_agent python_agent.test_supabase_store python_agent.test_release_security -v
python -m uvicorn python_agent.main:app --host 127.0.0.1 --reload --port 8000
```

On macOS/Linux use `python3 -m venv .venv` and `source .venv/bin/activate`. Use a clean test environment without real Supabase/Gemini credentials. Keep any `.env` local. The mock/local frontend and Python API are not interchangeable; verify the intended route and response contract before changing deployment configuration.

When reporting errors, include OS, runtime versions, steps and sanitized logs. Do not send real academic documents, account information, tokens or keys. The current tests are not a full end-to-end security assessment.

## Public demo boundary

`npm run dev` starts loopback-only Vite. No accounts, live AI, database or external automation are used. Use fictional data. Workspace changes are in memory and reset when leaving or reloading. The separate backend is for local experiments only, with no live Gemini calls. Do not expose it or use real academic data.
