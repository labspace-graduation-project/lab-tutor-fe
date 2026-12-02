# Contributor Instructions

## Project goal and current state

Build a Thai-first, responsive programming-lab frontend for university courses. Students should be able to sign in, choose a course, open a problem, write and submit code, see safe test results, request gradual hints, and check progress.

**Current state:** this repository contains documentation only. No frontend app, routes, package scripts, API contract, or checks have been verified. Treat every app feature as planned until its implementation is present and inspected.

## Agreed direction

- Planned frontend: Next.js, TypeScript, and Monaco Editor.
- Planned backend: FastAPI with PostgreSQL; backend integrates Judge0 and Gemini/fine-tuned models.
- Target: about three months; desktop and mobile; Thai interface.
- User expects the complete described student flow to be production quality. Backend endpoint details and several integration choices are open.
- Read `PLAN.md` and `README.md` for current scope and open decisions. Do not present a proposal as an agreed API or implemented behavior.

## Boundaries and safety

- Inspect the existing code, project instructions, and git changes before editing. Preserve user work and avoid replacing files without explaining the change.
- Frontend talks to FastAPI only for authentication, courses/problems, submissions, results, progress, and tutor requests. Never connect browser code directly to PostgreSQL, Judge0, Gemini, or fine-tuned models.
- Never put secrets, credentials, API keys, database connection strings, or hidden test data in browser code, public environment variables, committed examples, logs, or UI.
- Authentication, authorization, judging, hidden-test isolation, and AI-provider access belong to the backend. Do not invent endpoint paths, payloads, or session behavior; obtain them from the real contract.
- Show public examples as provided, but show hidden-test outcomes only as safe aggregate/status information. Never reveal hidden inputs or expected outputs.
- Tutor help should reveal one useful hint at a time. Do not provide a full solution by default; send tutor requests through FastAPI.
- Keep controls keyboard accessible, use clear labels/status text, visible focus, and responsive layouts for desktop and mobile. Do not rely on color alone.

## Conventions and checks

No code conventions, formatter, linter, tests, package manager, or scripts have been established in the inspected repository. Once code exists, follow its actual configuration, keep types aligned with the documented API, and update setup instructions when scripts change. Run only checks that exist and report their actual outcome; do not invent a passing test result.

## Git commit and push workflow

- Make small, logically scoped commits with clear messages so each change is easy to review, identify, and debug. Avoid bundling unrelated work into one commit.
- Commit completed changes in a distinct batch; do not combine committing and pushing into one command or step.
- Push committed work in separate, incremental batches. Do not wait and send all accumulated commits in a single end-of-task push; push each completed commit batch separately and in order.
- Before each commit and push, inspect the working tree and branch so only the intended changes are included and the destination is clear.

## Open decisions: do not assume

- FastAPI endpoint list, request/response schemas, error format, CORS rules, and submission status mechanism.
- OAuth callback/session mechanism and production origins.
- Required languages, whether English UI/content is also required, and exact course/problem scope.
- Draft retention, logout cleanup, and local versus server synchronization.
- Hosting, browser support, code privacy/retention policy, and production release criteria.
- Node version, package manager, app routes, UI library, and check scripts.
