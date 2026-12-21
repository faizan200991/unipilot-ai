# Contributing to UniPilot AI

Thank you for helping improve academic planning tools. All skill levels are welcome.

1. Browse open issues; comment on an unassigned issue to discuss the proposed solution before starting.
2. Fork the repository, clone your fork, and create a branch from `main` (for example, `feat/calendar-empty-state`).
3. Follow [local development](docs/local-development.md). Use fictional student data and never use production service credentials.
4. Keep each PR scoped to one issue. Prefer existing design patterns and avoid unnecessary dependencies.
5. Add tests for changes to scheduling, extraction, grades or state; include screenshots for UI changes.
6. Run `npm run lint`, `npm run build`, and `python -m unittest python_agent.test_agent python_agent.test_supabase_store -v` as applicable. State any checks you could not run.
7. Open a PR against `main` and link the issue with `Closes #NUMBER` where appropriate. Describe tradeoffs and test evidence.

## Engineering principles

- Never invent academic deadlines. Require review of AI suggestions before saving.
- Respect privacy: use synthetic examples, minimize personal data, and keep server credentials server-side.
- Preserve keyboard navigation, focus indicators, responsive layouts and reduced motion preferences.
- Do not add tracking, paid services or new cloud dependencies without discussion.
- Do not submit secrets, private documents, real student records, or security exploit details in public issues.
- AI-assisted contributions are welcome when authors understand, review and test the changes; disclose substantial AI assistance in the PR.

Maintainers review contributions for correctness, maintainability and alignment with the roadmap. Report sensitive issues via [SECURITY.md](SECURITY.md).
