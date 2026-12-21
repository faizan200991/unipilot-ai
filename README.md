# UniPilot AI — Academic Automation Agent

Your studies. Smarter.

![License](https://img.shields.io/badge/license-Apache--2.0-blue)
[![CI](https://github.com/faizan200991/unipilot-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/faizan200991/unipilot-ai/actions/workflows/ci.yml)
[![Contributions welcome](https://img.shields.io/badge/contributions-welcome-brightgreen)](CONTRIBUTING.md)

UniPilot AI is an academic planning prototype for university students. It brings together assignment tracking, study scheduling, revision and sample document review and local study suggestions in a single workspace. It is an educational project, not a production student records service. Use fictional data when exploring it.

## Live demo & screenshots

[Explore UniPilot AI](https://unipilot-ai.vercel.app/) · [Development roadmap](https://github.com/users/faizan200991/projects/5)

No account is required. The public demo uses fictional data and resets workspace changes when you leave or reload. Live AI and cloud services are disabled.

### Landing page

![UniPilot AI landing page with an introduction and sample academic workspace](docs/screenshots/landing-page.webp)

### Student dashboard

![UniPilot AI demo dashboard showing assignments, deadlines, study planning and workload summaries](docs/screenshots/dashboard.webp)

## What is available

| Feature | Description |
|---|---|
| Dashboard | Task overview and academic workload summaries |
| Tasks | Create, edit, prioritize and complete assignments |
| Planner | Schedule study within daily capacity and deadlines |
| Calendar | Academic schedule and workload visualization |
| Grades | Course grades and GPA planning |
| Revision | Exam countdown and flashcards |
| Focus | Study timer and ambient audio |
| Documents | Review prepared metadata for fictional course documents |
| Assistant | Local deterministic task summaries; live Gemini disabled |
| Export | CSV, calendar and local data backup utilities |

## Architecture

- React 19, TypeScript, Vite, Tailwind CSS and Recharts for the frontend.
- Vite serves a browser-only demo. Express is retained as a local prototype.
- Python/FastAPI for academic planning, PDF extraction and backend APIs.
- Supabase schema and storage adapter for database-backed development; full end-to-end integration is in progress.
- Optional Gemini API and external n8n workflow for AI and reminders.

The public deployment is a credential-free static demo. Workspace data stays in memory and resets on leaving or refreshing. Only the theme preference is persisted. There are no live AI, database or automation calls. Cloud authentication, persistence and AI integration are future development tasks. See [architecture notes](ARCHITECTURE.md) for the original design and [roadmap](ROADMAP.md) for future work. Do not enter real credentials or private academic documents into a demo.

## Getting started

Install Node.js 24 LTS, npm, and Python 3.12 for backend development. Use the latest supported patch releases. Clone:

```sh
git clone https://github.com/faizan200991/unipilot-ai.git
cd unipilot-ai
npm ci
npm run dev
```

Open http://localhost:3000. No paid AI key is required for exploring the local demo. No configuration is needed for the public demo. Do not use production credentials in development. See [local development](docs/local-development.md) and [Windows notes](WINDOWS_SETUP.md).

### Python backend

Create a virtual environment and install the dependencies:

```sh
python -m venv .venv
# Activate it for your operating system
python -m pip install -r python_agent/requirements.txt
python -m uvicorn python_agent.main:app --host 127.0.0.1 --reload --port 8000
```

The FastAPI service is a separate local research prototype, not deployed by Vercel. Authenticated endpoints require verified Supabase Auth configuration. Storage defaults to isolated memory; only disposable local test projects may explicitly enable experimental Supabase storage with `UNIPILOT_ENABLE_EXPERIMENTAL_SUPABASE=1`. Live Gemini calls are disabled. Do not expose this service publicly. See http://localhost:8000/docs when running it locally. See [n8n setup](n8n/README.md) for optional reminder experiments.

## Checks

```sh
npm run lint
npm run build
npm run test:demo
python -m unittest python_agent.test_agent python_agent.test_supabase_store python_agent.test_release_security -v
```

`npm run lint` currently performs TypeScript checking. The Python suite covers priority, planning boundaries, extraction, notifications and mocked storage/auth behavior. It does not establish live cloud security or integration correctness. Run tests without production credentials.

Read the [public demo privacy notice](PRIVACY.md).

## Contributing

Start with [good first issues](https://github.com/faizan200991/unipilot-ai/labels/good%20first%20issue) or browse [all issues](https://github.com/faizan200991/unipilot-ai/issues). Discuss the scope before implementation and keep pull requests focused. Read [CONTRIBUTING](CONTRIBUTING.md), [CODE_OF_CONDUCT](CODE_OF_CONDUCT.md) and [SECURITY](SECURITY.md).

Maintainer: [Zikrullah Faizan](https://github.com/faizan200991). Contributors are welcome across development, documentation, testing and accessibility.

## License

Apache License 2.0 — see [LICENSE](LICENSE). Third-party dependencies and assets remain subject to their own licenses.
