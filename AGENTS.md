# Contributor Instructions

## Mandatory task tracking

This workflow applies to every project task, regardless of size, including frontend, backend, AI model, database, documentation, and bug fixes. Follow it in every session.

### Before starting

1. Review [PLAN.md](PLAN.md) and the [Linear project](https://linear.app/graduate-project-ai-tutor/project/ai-tutor-for-data-structures-and-algorithms-c-and-c-e28293bbc677) for current status, requirements, acceptance criteria, and dependencies.
2. Find the corresponding issue by checking links in the plan and searching Linear. Reuse the existing issue. Create one in the project only after confirming there is no match. Record the acceptance criteria and known dependencies in the issue.
3. Move the issue to **In Progress** and record its ID, link, and status in `PLAN.md` before starting implementation.

### During the task

- Keep `PLAN.md` and Linear synchronized whenever the scope, status, dependencies, or next steps change. Record blockers, technical decisions, unresolved issues, and changes to the original plan in both places.
- If Linear cannot be read or updated, record what failed and the exact pending updates in `PLAN.md`, and report the synchronization failure in the handoff. When access returns, search for the issue again before creating anything, apply the pending updates, and confirm the records agree before clearing the pending note. Keep the task open while synchronization is pending.

### Definition of Done

- Review the diff against the acceptance criteria and run the relevant tests and checks. For documentation, verify the instructions and references. Record actual outcomes and explain any checks that could not run.
- Update `PLAN.md` with what was completed, implementation details, verification results, remaining issues, and next steps. Update the linked Linear issue with the change summary, verification results, and corresponding status. Synchronization is required for completion.
- Mark the issue **Done** and check off the corresponding plan item only when all acceptance criteria are satisfied, verification is complete, and both records reflect the outcome. If work, required verification, or synchronization is pending, retain an appropriate open status and document what remains.

## Project goal and current state

**Product vision:** build a Thai-first tutoring platform where students choose subjects and learn through learning paths, lessons, practice activities, and projects. An AI tutor should help students understand concepts and work through challenges with progressive guidance instead of immediately giving answers. The platform should support subject-appropriate activities and evaluation: for example, DSA code checked against visible and hidden tests, Flutter app challenges evaluated through behavior and UI checks (possibly screen comparisons), and other subjects assessed with suitable practice, projects, quizzes, or rubrics. This is a tutoring product, not a school administration or class-management system.

**Current MVP:** a responsive DSA programming lab using C/C++. Students browse problems, edit code, run visible examples, submit to the full suite, request progressive hints, and review basic progress. The existing frontend also has a recommendations view backed by FastAPI; recommendations are not a claim of adaptive skill mastery. Multi-subject navigation and authoring, lessons and non-code activities, Flutter app evaluation screens, overall learner levels, topic skill levels, milestone badges, and broader personalized recommendations are future work unless implemented and verified.

**Current state:** Next.js App Router, TypeScript, and Tailwind. The live screens use the FastAPI contract for Google sign-in, catalog, judging, hints, progress, history, and recommendations. The live workspace uses Monaco for C and C++, with a plain-text option. Signed-in drafts are saved in the same browser by account, problem, and language. The offline demo is separate. Live verification depends on the backend database and provider setup.

## Agreed direction

- Planned frontend: Next.js, TypeScript, and Monaco Editor.
- Planned backend: FastAPI with PostgreSQL; backend integrates Judge0 and Gemini/fine-tuned models.
- Target: about three months; desktop and mobile; Thai interface.
- Agreed first course: Data Structures and Algorithms.
- Agreed first lab problem: find the maximum value in an array.
- Agreed first language support: C17 and C++17.
- First-version focus: DSA course/problem pages, Monaco editor, separate visible-example run and full-suite submit flows, safe results, on-demand progressive hints, and basic progress. Keep any current recommendation view distinct from future adaptive recommendations and skill-level features.
- Use the FastAPI contract in the sibling `lab-tutor-be` repository. The API returns a compile-error status, a cleaned compiler message and safe test results. Hints are authored or fallback levels; a local Qwen C++ pilot and an opt-in Gemini chat also exist.
- Follow the planned [frontend contract](docs/v2-frontend.md) and backend docs/v2-api.md. Gate all practice UI on FastAPI capabilities.
- Read `PLAN.md` and `README.md` for current scope and open decisions. Do not present a proposal as an agreed API or implemented behavior.

## Boundaries and safety

- Inspect the existing code, project instructions, and git changes before editing. Preserve user work and avoid replacing files without explaining the change.
- Frontend talks to FastAPI only for authentication, courses/problems, submissions, results, progress, and tutor requests. Never connect browser code directly to PostgreSQL, Judge0, Gemini, or fine-tuned models.
- Never put secrets, credentials, API keys, database connection strings, or hidden test data in browser code, public environment variables, committed examples, logs, or UI.
- Authentication, authorization, judging, hidden-test isolation, and AI-provider access belong to the backend. Do not invent endpoint paths, payloads, or session behavior; obtain them from the real contract.
- Show public examples as provided, but show hidden-test outcomes only as safe aggregate/status information. Never reveal hidden inputs or expected outputs.
- Keep visible-example runs distinct from full-suite submissions in labels, API calls, and results. Both must go through FastAPI; Judge0 remains backend-only.
- A failed submission may offer a help action, but never display a hint automatically. Tutor help is requested by the student, reveals one useful hint level at a time, and does not provide a full solution by default. Send tutor requests through FastAPI with only contract-approved context.
- Progress may include attempts, solved problems, hint requests, and topic progress. Keep overall learner level (milestones or engagement) distinct from topic skill level (learning progress in a specific skill). Neither levels nor milestone badges are implemented unless verified; badges should recognize meaningful learning achievements, not clicks or time spent. Recommendations need a short reason and must not present unagreed rules as implemented.
- Fine-tuning data may combine project-created and external data, but data sourcing, usage rights, and model selection are open decisions owned by backend/AI work. Do not put training data or model credentials in frontend code.
- Keep controls keyboard accessible, use clear labels/status text, visible focus, and responsive layouts for desktop and mobile. Do not rely on color alone.

## Conventions and checks

Use the existing TypeScript strict settings, ESLint configuration, and npm scripts. There is no formatter or test runner configured. Keep types aligned with the documented API and update setup instructions when scripts change. Do not claim any check passed unless it was actually run.

## V2 decisions (planned)

Follow [decision 021](docs/021-learning-cycle.md). Never expose private assignments in public routes, URLs, search or API results. Enforce authorization on the backend. Never put assessment material into AI context or public fixtures.

**Diagnose → Learn → Guided Practice → Independent Assessment → Delayed Review → Adapt.** A valid first lab pass or test-out qualifies the student. Only an unseen, unassisted review verifies independence. Guided practice is dedicated and private. The practice switch preserves existing progress. All changes are planned, with V1 behavior unchanged when disabled.

Each skippable lesson targets 3–5 minutes and 2,500 Thai characters excluding code (soft guidance only). One objective, ≥1 worked example and one retrieval exercise. Split complex topics into ordered lessons. No timer or assessment solutions.

First valid lab acceptance or passed test-out starts configurable 72h default. Keep overdue available. Fixed 48h retry and one 72h provisional follow-up. Use unseen same-skill problems only. Keep original due date for invalid reviews, immediately available if due. Preserve void reasons, attempts and unique links. Wait when exhausted. Invalid qualifying evidence requires a valid replacement pass and fresh interval.

All three V2 levels are Qwen-only for separately qualified C and C++. One controlled regeneration on validation failure. Share 10 delivered AI replies per student/problem. Return 429 for exhausted quota or 503 for unavailable/unreliable output. No prepared fallback, charge or advancement on error. Practice continues.

Per language AND level, score final results after at most one retry, missing replies fail. Development ≥20 held-out samples and ≥85% human pass by Jan 10. Trial ≥100 and ≥90% human before student access. Both require ≥90% automated, ≥95% technical correctness and zero observed solution leaks.

Store student, type, version, accepted and withdrawn timestamps on backend. Current terms, privacy acknowledgement and research consent required for adults in pilot. Withdrawal of any required item stops pilot activity. AI training independent and optional, no training authorized by this change.

Use a provider-independent managed Judge0 CE adapter. Selection awaits owner approval after estimates, live checks and privacy review. Demo time shifts require explicit authorization in demo or test only. Adaptive timing is future work.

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
- First lab starter code and submission format, and Judge0 compiler versions.
- Whether English UI/content is also required and the remaining exact course/problem scope beyond the agreed first lab.
- Saved drafts survive refresh, closing the tab, and sign-out. Expiration and additional shared-device controls remain open. See [the draft retention decision](docs/011-draft-retention.md).
- Hosting, browser support, code privacy/retention policy, and production release criteria.
- Minimum supported Node version, app routes, any UI library beyond Tailwind, and formatter/test tooling. Local FastAPI base URL is confirmed as `http://localhost:8000`.
