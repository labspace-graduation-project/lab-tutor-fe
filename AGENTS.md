# Contributor Instructions

## Project goal and current state

**Product vision:** build a Thai-first tutoring platform where students choose subjects and learn through learning paths, lessons, practice activities, and projects. An AI tutor should help students understand concepts and work through challenges with progressive guidance instead of immediately giving answers. The platform should support subject-appropriate activities and evaluation: for example, DSA code checked against visible and hidden tests, Flutter app challenges evaluated through behavior and UI checks (possibly screen comparisons), and other subjects assessed with suitable practice, projects, quizzes, or rubrics. This is a tutoring product, not a school administration or class-management system.

**Current MVP:** a responsive DSA programming lab using C/C++. Students browse problems, edit code, run visible examples, submit to the full suite, request progressive hints, and review basic progress. The existing frontend also has a recommendations view backed by FastAPI; recommendations are not a claim of adaptive skill mastery. Multi-subject navigation and authoring, lessons and non-code activities, Flutter app evaluation screens, overall learner levels, topic skill levels, milestone badges, and broader personalized recommendations are future work unless implemented and verified.

**Current state:** Next.js App Router, TypeScript, and Tailwind. The live screens use the FastAPI contract for Google sign-in, catalog, judging, hints, progress, history, and recommendations. The live workspace uses Monaco for C and C++, with a plain-text option. Drafts stay in memory while the workspace is mounted. The offline demo is separate. Live verification depends on the backend database and provider setup. Draft recovery is planned.

## Agreed direction

- Planned frontend: Next.js, TypeScript, and Monaco Editor.
- Planned backend: FastAPI with PostgreSQL; backend integrates Judge0 and Gemini/fine-tuned models.
- Target: about three months; desktop and mobile; Thai interface.
- Agreed first course: Data Structures and Algorithms.
- Agreed first lab problem: find the maximum value in an array.
- Agreed first language support: C17 and C++17.
- First-version focus: DSA course/problem pages, Monaco editor, separate visible-example run and full-suite submit flows, safe results, on-demand progressive hints, and basic progress. Keep any current recommendation view distinct from future adaptive recommendations and skill-level features.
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
- Progress may include attempts, solved problems, hint requests, and topic progress. Keep overall learner level (milestones or engagement) distinct from topic skill level (learning progress in a specific skill). Neither levels nor milestone badges are implemented unless verified; badges should recognize meaningful learning achievements, not clicks or time spent. Recommendations need a short reason and must not present unagreed rules as implemented.
- Fine-tuning data may combine project-created and external data, but data sourcing, usage rights, and model selection are open decisions owned by backend/AI work. Do not put training data or model credentials in frontend code.
- Keep controls keyboard accessible, use clear labels/status text, visible focus, and responsive layouts for desktop and mobile. Do not rely on color alone.

## Conventions and checks

Use the existing TypeScript strict settings, ESLint configuration, and npm scripts. There is no formatter or test runner configured. Keep types aligned with the documented API and update setup instructions when scripts change. Do not claim any check passed unless it was actually run.

## Git commit and push workflow

- When a phase, feature, or agreement is complete, commit its changes in a focused batch and then push that batch as a separate step. Record important agreements and milestones in the numbered documentation log under `docs/`.
- Make small, logically scoped commits with clear messages so each change is easy to review, identify, and debug. Avoid bundling unrelated work into one commit.
- Commit completed changes in a distinct batch; do not combine committing and pushing into one command or step.
- Push committed work in separate, incremental batches. Do not wait and send all accumulated commits in a single end-of-task push; push each completed commit batch separately and in order.
- Before each commit and push, inspect the working tree and branch so only the intended changes are included and the destination is clear.

## Open decisions: do not assume

- Production origins, browser session verification, and release environment setup. The local FastAPI base is `http://localhost:8000`.
- First lab starter code and submission format, Judge0 compiler versions, and whether to support safe compiler diagnostics.
- Whether English UI/content is also required and the remaining exact course/problem scope beyond the agreed first lab.
- Draft retention, logout cleanup, and local versus server synchronization.
- Hosting, browser support, code privacy/retention policy, and production release criteria.
- Minimum supported Node version, app routes, any UI library beyond Tailwind, and formatter/test tooling. Local FastAPI base URL is confirmed as `http://localhost:8000`.
