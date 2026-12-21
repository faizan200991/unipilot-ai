# Contribution backlog

Proposed issues; check for existing work before opening or claiming an issue.

## 1. Add frontend unit testing foundation

Milestone: MVP 1 - Foundation  
Labels: testing, intermediate, help wanted, MVP 1

## Goal
Set up a test runner compatible with Vite and add a small utility test.

## Suggested starting point
`src/utils/`

## Acceptance criteria
- [ ] Document commands.
- [ ] CI runs tests.
- [ ] no network or real credentials.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 2. Add tests for task priority thresholds

Milestone: MVP 1 - Foundation  
Labels: testing, beginner, help wanted, MVP 1, good first issue

## Goal
Cover deadline boundaries and invalid input with deterministic dates.

## Suggested starting point
`src/utils/priority.ts`

## Acceptance criteria
- [ ] Tests cover each priority and boundary.
- [ ] existing behavior remains explicit.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 3. Verify planner capacity and deadlines in frontend tests

Milestone: MVP 1 - Foundation  
Labels: testing, intermediate, help wanted, MVP 1

## Goal
Add regression tests for feasible and overloaded study plans.

## Suggested starting point
`src/utils/planner.ts`

## Acceptance criteria
- [ ] No session after deadline.
- [ ] daily cap respected.
- [ ] deterministic fixtures.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 4. Improve Windows CMD setup documentation

Milestone: MVP 1 - Foundation  
Labels: documentation, beginner, help wanted, MVP 1, good first issue

## Goal
Reconcile existing Windows guidance with npm and Python module test commands.

## Suggested starting point
`WINDOWS_SETUP.md`

## Acceptance criteria
- [ ] Fresh CMD instructions.
- [ ] no production secrets.
- [ ] explain ports and prerequisites.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 5. Document local versus cloud architecture

Milestone: MVP 1 - Foundation  
Labels: documentation, beginner, help wanted, MVP 1, good first issue

## Goal
Distinguish implemented local flows from optional backend integrations.

## Suggested starting point
`ARCHITECTURE.md`

## Acceptance criteria
- [ ] Diagram matches code.
- [ ] limitations and endpoints are explicit.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 6. Add accessible labels to icon-only controls

Milestone: MVP 1 - Foundation  
Labels: accessibility, beginner, help wanted, MVP 1, good first issue

## Goal
Audit representative dashboard, sidebar and tasks icon buttons.

## Suggested starting point
`src/components/`

## Acceptance criteria
- [ ] Each selected button has accessible name.
- [ ] keyboard operation checked.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 7. Improve modal keyboard and focus handling

Milestone: MVP 1 - Foundation  
Labels: accessibility, intermediate, help wanted, MVP 1

## Goal
Ensure Escape dismissal and predictable focus return.

## Suggested starting point
`src/components/common/ConfirmDialog.tsx; src/components/TaskModal.tsx`

## Acceptance criteria
- [ ] Keyboard tests.
- [ ] focus returns to trigger.
- [ ] no accidental confirmation.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 8. Add reduced-motion support

Milestone: MVP 1 - Foundation  
Labels: accessibility, beginner, help wanted, MVP 1, good first issue

## Goal
Respect prefers-reduced-motion for nonessential animations.

## Suggested starting point
`src/components/auth/HeroLandingPage.tsx; src/index.css`

## Acceptance criteria
- [ ] Default unchanged.
- [ ] reduced-motion browser check.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 9. Audit small-screen dashboard layout

Milestone: MVP 1 - Foundation  
Labels: UI/UX, beginner, help wanted, MVP 1, good first issue

## Goal
Improve layout at 375px and 768px.

## Suggested starting point
`src/components/DashboardView.tsx`

## Acceptance criteria
- [ ] No horizontal overflow.
- [ ] screenshots.
- [ ] key controls remain usable.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 10. Add reusable loading and retry states

Milestone: MVP 1 - Foundation  
Labels: UI/UX, intermediate, help wanted, MVP 1

## Goal
Make async states consistent without hiding failures.

## Suggested starting point
`src/components/AssistantView.tsx; src/components/DocumentsView.tsx`

## Acceptance criteria
- [ ] Loading, retry, failure and recovery tested with mocked requests.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 11. Add Python package test discovery configuration

Milestone: MVP 1 - Foundation  
Labels: testing, beginner, help wanted, MVP 1, good first issue

## Goal
Make conventional pytest collection work alongside existing unittest commands.

## Suggested starting point
`python_agent/`

## Acceptance criteria
- [ ] Both documented test commands run.
- [ ] no external service required.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 12. Add dependency update automation

Milestone: MVP 1 - Foundation  
Labels: tooling, beginner, help wanted, MVP 1, good first issue

## Goal
Configure scheduled dependency review for npm, pip and Actions.

## Suggested starting point
`.github/`

## Acceptance criteria
- [ ] Correct directories.
- [ ] reasonable weekly cadence.
- [ ] no automatic merge.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 13. Improve task search and filter usability

Milestone: MVP 2 - Student Experience  
Labels: enhancement, beginner, help wanted, MVP 2, good first issue

## Goal
Review current filtering and add clear-filter and empty-result affordances.

## Suggested starting point
`src/components/TasksView.tsx`

## Acceptance criteria
- [ ] Combined filters work.
- [ ] reset visible.
- [ ] keyboard accessible.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 14. Add task sorting options

Milestone: MVP 2 - Student Experience  
Labels: enhancement, intermediate, help wanted, MVP 2

## Goal
Support sorting by deadline, priority and estimated workload.

## Suggested starting point
`src/components/TasksView.tsx`

## Acceptance criteria
- [ ] Stable sorting.
- [ ] tests for ties.
- [ ] existing filters preserved.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 15. Improve academic task form validation

Milestone: MVP 2 - Student Experience  
Labels: enhancement, intermediate, help wanted, MVP 2

## Goal
Validate dates, required fields and workload bounds before save.

## Suggested starting point
`src/components/TaskModal.tsx`

## Acceptance criteria
- [ ] Inline errors.
- [ ] invalid records not saved.
- [ ] valid edit still works.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 16. Add duplicate task confirmation

Milestone: MVP 2 - Student Experience  
Labels: enhancement, intermediate, help wanted, MVP 2

## Goal
Offer confirmation when a proposed task appears to duplicate an existing task.

## Suggested starting point
`src/App.tsx; src/components/TaskModal.tsx`

## Acceptance criteria
- [ ] No automatic deletion.
- [ ] user can proceed.
- [ ] tests for matching criteria.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 17. Add planner workload summary

Milestone: MVP 2 - Student Experience  
Labels: enhancement, intermediate, help wanted, MVP 2

## Goal
Show scheduled versus remaining workload for each day.

## Suggested starting point
`src/components/PlannerView.tsx`

## Acceptance criteria
- [ ] Daily totals correct.
- [ ] overload visible.
- [ ] no change to planner constraints.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 18. Add study planner boundary test fixtures

Milestone: MVP 2 - Student Experience  
Labels: testing, beginner, help wanted, MVP 2, good first issue

## Goal
Extend deterministic tests for exact deadlines and zero capacity.

## Suggested starting point
`python_agent/test_agent.py`

## Acceptance criteria
- [ ] Fixtures use fixed dates.
- [ ] invariants documented.
- [ ] existing tests pass.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 19. Improve calendar keyboard navigation

Milestone: MVP 2 - Student Experience  
Labels: accessibility, intermediate, help wanted, MVP 2

## Goal
Make day selection and month navigation keyboard friendly.

## Suggested starting point
`src/components/analytics/CalendarView.tsx`

## Acceptance criteria
- [ ] Visible focus.
- [ ] meaningful labels.
- [ ] navigation tests.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 20. Add grade calculation regression tests

Milestone: MVP 2 - Student Experience  
Labels: testing, intermediate, help wanted, MVP 2

## Goal
Extract pure GPA calculations where appropriate and test rounding/weights.

## Suggested starting point
`src/components/grades/GradesView.tsx`

## Acceptance criteria
- [ ] Boundary and zero-credit cases covered.
- [ ] existing grading scale documented.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 21. Add grade scale explanation

Milestone: MVP 2 - Student Experience  
Labels: documentation, beginner, help wanted, MVP 2, good first issue

## Goal
Explain the grading scale and distinguish estimates from official grades.

## Suggested starting point
`src/components/grades/GradesView.tsx`

## Acceptance criteria
- [ ] Visible help text.
- [ ] no claim of official university policy.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 22. Improve flashcard empty and completed states

Milestone: MVP 2 - Student Experience  
Labels: UI/UX, beginner, help wanted, MVP 2, good first issue

## Goal
Make empty decks and completed sessions clearer.

## Suggested starting point
`src/components/revision/ExamRevisionView.tsx`

## Acceptance criteria
- [ ] No crash on empty deck.
- [ ] next action visible.
- [ ] screenshots.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 23. Add flashcard review algorithm tests

Milestone: MVP 2 - Student Experience  
Labels: testing, intermediate, help wanted, MVP 2

## Goal
Identify review scheduling rules and extract deterministic testable logic.

## Suggested starting point
`src/components/revision/ExamRevisionView.tsx`

## Acceptance criteria
- [ ] Test repeated reviews and date boundaries.
- [ ] preserve intended intervals.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 24. Improve focus timer keyboard controls

Milestone: MVP 2 - Student Experience  
Labels: accessibility, beginner, help wanted, MVP 2, good first issue

## Goal
Add clear focus states and accessible start/pause/reset controls.

## Suggested starting point
`src/components/focus/FocusTimerModal.tsx`

## Acceptance criteria
- [ ] Keyboard-only session works.
- [ ] labels update.
- [ ] no duplicate timers.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 25. Test focus timer pause and resume behavior

Milestone: MVP 2 - Student Experience  
Labels: testing, intermediate, help wanted, MVP 2

## Goal
Use fake timers to validate countdown and completion.

## Suggested starting point
`src/components/focus/FocusTimerModal.tsx`

## Acceptance criteria
- [ ] Pause/resume/reset correct.
- [ ] completion occurs once.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 26. Add CSV export tests

Milestone: MVP 2 - Student Experience  
Labels: testing, beginner, help wanted, MVP 2, good first issue

## Goal
Test escaping commas, quotes and newlines with fictional records.

## Suggested starting point
`src/utils/exportCsv.ts`

## Acceptance criteria
- [ ] Valid CSV rows.
- [ ] Unicode preserved.
- [ ] no actual student data.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 27. Add iCalendar export regression tests

Milestone: MVP 2 - Student Experience  
Labels: testing, intermediate, help wanted, MVP 2

## Goal
Cover timezone behavior, escaping and line breaks.

## Suggested starting point
`src/utils/exportIcal.ts`

## Acceptance criteria
- [ ] Calendar examples parse correctly.
- [ ] deadlines preserved.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 28. Improve local backup user guidance

Milestone: MVP 2 - Student Experience  
Labels: documentation, beginner, help wanted, MVP 2, good first issue

## Goal
Explain backup format, restore limitations and safe handling of personal data.

## Suggested starting point
`src/utils/storage.ts`

## Acceptance criteria
- [ ] Clear warning before sharing/exporting.
- [ ] fictional example only.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 29. Add document extraction uncertainty display

Milestone: MVP 2 - Student Experience  
Labels: enhancement, intermediate, help wanted, MVP 2

## Goal
Make ambiguous dates and missing information conspicuous before task creation.

## Suggested starting point
`src/components/DocumentsView.tsx`

## Acceptance criteria
- [ ] No invented deadline.
- [ ] explicit confirmation.
- [ ] mocked response tests.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 30. Add assistant response accessibility announcements

Milestone: MVP 2 - Student Experience  
Labels: accessibility, intermediate, help wanted, MVP 2

## Goal
Announce async messages without disrupting typing.

## Suggested starting point
`src/components/AssistantView.tsx`

## Acceptance criteria
- [ ] Screen-reader-friendly updates.
- [ ] focus remains predictable.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 31. Optimize landing page image delivery

Milestone: MVP 2 - Student Experience  
Labels: performance, intermediate, help wanted, MVP 2

## Goal
Reduce image bytes while maintaining visual quality and asset rights.

## Suggested starting point
`src/assets/images/; src/components/auth/HeroLandingPage.tsx`

## Acceptance criteria
- [ ] Before/after sizes.
- [ ] responsive layout.
- [ ] no new unlicensed assets.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 32. Define typed frontend and backend API contracts

Milestone: MVP 3 - Advanced Integration  
Labels: architecture, advanced, help wanted, MVP 3

## Goal
Document request/response contracts and create shared fixtures.

## Suggested starting point
`server.ts; python_agent/main.py; src/`

## Acceptance criteria
- [ ] Contract tests for health, chat and extraction.
- [ ] no production access.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 33. Add safe Gemini fallback contract tests

Milestone: MVP 3 - Advanced Integration  
Labels: testing, advanced, help wanted, MVP 3

## Goal
Mock model responses and provider failure paths.

## Suggested starting point
`server.ts; python_agent/assistant.py; python_agent/extractor.py`

## Acceptance criteria
- [ ] No real API calls.
- [ ] malformed output rejected.
- [ ] clear fallback status.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 34. Evaluate extraction accuracy on synthetic course documents

Milestone: MVP 3 - Advanced Integration  
Labels: enhancement, advanced, help wanted, MVP 3

## Goal
Create a small fictional benchmark covering explicit, absent and ambiguous dates.

## Suggested starting point
`python_agent/extractor.py`

## Acceptance criteria
- [ ] Report results and limitations.
- [ ] no real university documents.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 35. Add FastAPI integration tests with isolated storage

Milestone: MVP 3 - Advanced Integration  
Labels: testing, advanced, help wanted, MVP 3

## Goal
Use test dependency overrides and synthetic records for endpoint behavior.

## Suggested starting point
`python_agent/main.py; python_agent/storage.py`

## Acceptance criteria
- [ ] No live cloud dependency.
- [ ] CRUD and error response tests.
- [ ] maintainer review.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 36. Document self-hosted reminder workflow testing

Milestone: MVP 3 - Advanced Integration  
Labels: documentation, intermediate, help wanted, MVP 3

## Goal
Add a dry-run guide with synthetic tasks and local services.

## Suggested starting point
`n8n/README.md; n8n/deadline_reminders_workflow.json`

## Acceptance criteria
- [ ] No real emails.
- [ ] validate method, schedule and timezone.
- [ ] documented limitations.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 37. Add notification timing and deduplication tests

Milestone: MVP 3 - Advanced Integration  
Labels: testing, intermediate, help wanted, MVP 3

## Goal
Test expiry boundaries and repeat checks with fixed time.

## Suggested starting point
`python_agent/notifications.py`

## Acceptance criteria
- [ ] No duplicate alert within intended window.
- [ ] synthetic users only.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 38. Add route-level bundle performance analysis

Milestone: MVP 3 - Advanced Integration  
Labels: performance, advanced, help wanted, MVP 3

## Goal
Measure build size and evaluate lazy loading of heavy workspace views.

## Suggested starting point
`src/App.tsx; vite.config.ts`

## Acceptance criteria
- [ ] Baseline and result recorded.
- [ ] navigation and state preserved.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 39. Introduce internationalization groundwork

Milestone: MVP 3 - Advanced Integration  
Labels: architecture, advanced, help wanted, MVP 3

## Goal
Propose a small translation structure and locale-aware formatting pilot.

## Suggested starting point
`src/components/; src/types/`

## Acceptance criteria
- [ ] No massive rewrite.
- [ ] one view translated.
- [ ] date formats tested.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.

## 40. Add end-to-end demo smoke tests

Milestone: MVP 3 - Advanced Integration  
Labels: testing, advanced, help wanted, MVP 3

## Goal
Test a local fictional workspace journey without external APIs.

## Suggested starting point
`src/App.tsx; .github/workflows/ci.yml`

## Acceptance criteria
- [ ] Dashboard, task creation, planner and revision smoke flow.
- [ ] CI documented.

## Contribution notes
Comment before starting. Keep changes focused, use fictional data, add relevant tests and document unverified checks. Never use production credentials or student records.