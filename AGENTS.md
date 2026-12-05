# Contributor Instructions

## Project goal and current state

Build a Thai-first, responsive programming-lab frontend for university Data Structures and Algorithms courses. Students should browse courses/problems by topic and difficulty, edit code, run visible examples, submit to the full test suite, request hints on demand one level at a time, and review progress. First-version recommendations can use simple topic/difficulty rules and should briefly explain each suggestion.

**Current state:** a Next.js App Router + TypeScript + Tailwind starter scaffold exists, with a default home page and `dev`, `build`, `start`, `lint`, and `typecheck` scripts. `package-lock.json` is committed on `develop`. Clean install, lint, typecheck, production build, and a local `/` HTTP 200 have been confirmed. No student workflows or backend API contract have been verified. The local backend address is `http://localhost:8000`, but no service was listening during the latest check. Treat student features as planned until their implementation is present and inspected.

## Agreed direction

- Planned frontend: Next.js, TypeScript, and Monaco Editor.
- Planned backend: FastAPI with PostgreSQL; backend integrates Judge0 and Gemini/fine-tuned models.
- Target: about three months; desktop and mobile; Thai interface.
- Agreed first course: Data Structures and Algorithms.
- Agreed first lab problem: find the maximum value in an array.
- Agreed first language support: C17 and C++17.
- First-version focus: course/problem pages, Monaco editor, separate visible-example run and full-suite submit flows, safe results, on-demand hint levels, and basic progress. Adaptive recommendations can start as explainable topic/difficulty rules and become more sophisticated later.
- Google sign-in, topic/difficulty/completion metadata, compile-error and test-result fields, AI models, and data sources must follow decisions and contracts agreed by the team; backend endpoint details remain open.
- Read `PLAN.md` and `README.md` for current scope and open decisions. Do not present a proposal as an agreed API or implemented behavior.

## Boundaries and safety

- Inspect the existing code, project instructions, and git changes before editing. Preserve user work and avoid replacing files without explaining the change.
- Frontend talks to FastAPI only for authentication, courses/problems, submissions, results, progress, and tutor requests. Never connect browser code directly to PostgreSQL, Judge0, Gemini, or fine-tuned models.
- Never put secrets, credentials, API keys, database connection strings, or hidden test data in browser code, public environment variables, committed examples, logs, or UI.
- Authentication, authorization, judging, hidden-test isolation, and AI-provider access belong to the backend. Do not invent endpoint paths, payloads, or session behavior; obtain them from the real contract.
- Show public examples as provided, but show hidden-test outcomes only as safe aggregate/status information. Never reveal hidden inputs or expected outputs.
- Keep visible-example runs distinct from full-suite submissions in labels, API calls, and results. Both must go through FastAPI; Judge0 remains backend-only.
- A failed submission may offer a help action, but never display a hint automatically. Tutor help is requested by the student, reveals one useful hint level at a time, and does not provide a full solution by default. Send tutor requests through FastAPI with only contract-approved context.
- Progress may include attempts, solved problems, hint requests, and topic progress. Recommendations can suggest reviewing a skill, practicing a similar problem, or trying a harder problem; include a short reason and do not present unagreed rules as implemented.
- Fine-tuning data may combine project-created and external data, but data sourcing, usage rights, and model selection are open decisions owned by backend/AI work. Do not put training data or model credentials in frontend code.
- Keep controls keyboard accessible, use clear labels/status text, visible focus, and responsive layouts for desktop and mobile. Do not rely on color alone.

## Conventions and checks

Use the existing TypeScript strict settings, ESLint configuration, and npm scripts. There is no formatter or test runner configured. Keep types aligned with the documented API and update setup instructions when scripts change. Do not claim any check passed unless it was actually run.

## Git commit and push workflow

- Make small, logically scoped commits with clear messages so each change is easy to review, identify, and debug. Avoid bundling unrelated work into one commit.
- Commit completed changes in a distinct batch; do not combine committing and pushing into one command or step.
- Push committed work in separate, incremental batches. Do not wait and send all accumulated commits in a single end-of-task push; push each completed commit batch separately and in order.
- Before each commit and push, inspect the working tree and branch so only the intended changes are included and the destination is clear.

## Open decisions: do not assume

- FastAPI endpoint list, request/response schemas, error format, CORS rules, and submission status mechanism.
- OAuth callback/session mechanism and production origins.
- Whether English UI/content is also required and the remaining exact course/problem scope beyond the agreed first lab.
- Draft retention, logout cleanup, and local versus server synchronization.
- Hosting, browser support, code privacy/retention policy, and production release criteria.
- Minimum supported Node version, app routes, any UI library beyond Tailwind, and formatter/test tooling. Local FastAPI base URL is confirmed as `http://localhost:8000`.
