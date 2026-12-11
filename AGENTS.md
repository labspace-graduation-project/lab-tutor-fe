# Contributor Instructions

## Project goal and current state

Build a Thai-first, responsive programming-lab frontend for university Data Structures and Algorithms courses. Students should browse courses/problems by topic and difficulty, edit code, run visible examples, submit to the full test suite, request hints on demand one level at a time, and review progress. First-version recommendations can use simple topic/difficulty rules and should briefly explain each suggestion.

**Current state:** Next.js App Router, TypeScript, and Tailwind. The live screens use the FastAPI contract for Google sign-in, catalog, judging, hints, progress, history, and recommendations. The live workspace uses Monaco for C and C++, with a plain-text option. Drafts stay in memory while the workspace is mounted. The offline demo is separate. Live verification depends on the backend database and provider setup. Draft recovery is planned.

## Agreed direction

- Planned frontend: Next.js, TypeScript, and Monaco Editor.
- Planned backend: FastAPI with PostgreSQL; backend integrates Judge0 and Gemini/fine-tuned models.
- Target: about three months; desktop and mobile; Thai interface.
- Agreed first course: Data Structures and Algorithms.
- Agreed first lab problem: find the maximum value in an array.
- Agreed first language support: C17 and C++17.
- First-version focus: course/problem pages, Monaco editor, separate visible-example run and full-suite submit flows, safe results, on-demand hint levels, and basic progress. Adaptive recommendations can start as explainable topic/difficulty rules and become more sophisticated later.
- Use the FastAPI contract in the sibling `lab-tutor-be` repository. The API returns a compile-error status and safe test results. The tutor currently returns authored or fallback hints. Model and data source decisions remain open.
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

## Git workflow

- Keep `main` stable and release-only. Use `develop` for integration through pull requests. Never commit or push directly to either branch.
- Fetch the latest `develop` before starting new work. Create one branch per feature, fix, or documentation change before editing. Use the lowercase `type/short-description` format with hyphens, such as `feature/user-login`, `fix/cart-total-rounding`, or `docs/team-git-workflow`.
- Keep commits small and focused, with clear messages such as `feat: add login form validation`. Check the working tree and branch before each commit and push. Commit and push in separate steps.
- When the work is ready, run the configured checks and any relevant tests, then push the work branch. Open a pull request into `develop` with a short title and a description that explains what changed, why, how to test it, and any related issue or documentation.
- Leave the pull request open for the project owner to review and merge. Report the branch name and pull request link in one line.
- Open one release pull request from `develop` into `main` only when the project owner says the first version is ready. Leave it open for review.
- Record important decisions, agreements, and milestones in the numbered documentation log under `docs/`.

## Open decisions: do not assume

- Production origins, browser session verification, and release environment setup. The local FastAPI base is `http://localhost:8000`.
- First lab starter code and submission format, Judge0 compiler versions, and whether to support safe compiler diagnostics.
- Whether English UI/content is also required and the remaining exact course/problem scope beyond the agreed first lab.
- Draft retention, logout cleanup, and local versus server synchronization.
- Hosting, browser support, code privacy/retention policy, and production release criteria.
- Minimum supported Node version, app routes, any UI library beyond Tailwind, and formatter/test tooling. Local FastAPI base URL is confirmed as `http://localhost:8000`.
