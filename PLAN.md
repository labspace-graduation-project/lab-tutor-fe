# Frontend Work Checklist

Use this file to track delivery. Check an item only after the work is present and inspected. Mark blocked items with **Blocked** and name what will unblock them. Features without checked implementation tasks are planned, not implemented.

## Project goal and confirmed direction

Build a Thai-first, responsive programming lab for university Data Structures and Algorithms courses. Students browse by topic and difficulty, solve problems in Monaco, run visible examples, submit to the full test suite, request progressive hints on demand, and review progress. First-version recommendations use simple topic/difficulty rules and briefly explain each suggestion.

- Frontend: Next.js, TypeScript, Monaco Editor.
- Backend: FastAPI with PostgreSQL; FastAPI owns authentication and calls Judge0 and AI models.
- The browser must communicate only with FastAPI. It must never connect directly to PostgreSQL, Judge0, Gemini, or fine-tuned models.
- Agreed first course: Data Structures and Algorithms.
- Agreed first lab problem: find the maximum value in an array.
- Agreed first language support: C17 and C++17.
- Confirmed target: Thai interface; desktop and mobile; about three months; two student contributors.
- Confirmed local backend address: `http://localhost:8000`. No service was listening during the latest check, so its API contract is still unknown.
- MVP goal: course/problem pages, editor, separate visible-example run and full-suite submit, safe results, on-demand hint levels, basic progress, and explainable starter recommendations.

## Progress snapshot

- [x] Create the Next.js App Router + TypeScript + Tailwind starter scaffold.
- [x] Create and switch to `develop`; push the scaffold work to `origin/develop` in separate commits.
- [x] Add a `package-lock.json` and npm `typecheck` script.
- [x] Set Thai document language and Lab Tutor page metadata; remove the starter's remote Google font dependency.
- [x] Build responsive, Figma-inspired local mock screens for sign-in, course overview, lab workspace, progressive hint/results states, and progress.
- [x] Add a safe `.env.example` with the confirmed local FastAPI base URL and clarify that OAuth credentials stay in the backend.
- [x] Update setup and project status documentation to distinguish mock interactions from real features.
- [x] Confirm `npm ls --depth=0` succeeds.
- [x] Run `npm run typecheck` successfully.
- [x] Add `.npmrc` for the peer-dependency resolution required by this scaffold and complete a clean `npm ci`.
- [x] Start the dev server; confirm `GET /` returns HTTP 200.
- [x] Run `npm run lint` successfully.
- [x] Run `npm run build` successfully.
- [ ] **Waiting on backend:** Obtain the FastAPI API schema and a sample safe response. No service was listening at `http://localhost:8000` during the latest check.
- [ ] Agree the remaining product and integration decisions listed below.

## Phase 1 — Confirm scope and unblock integration (Weeks 1–2)

- [x] Capture the initial student journey, security boundaries, proposed pages, and MVP scope in the project docs.
- [x] Record the agreed Thai interface, desktop/mobile support, three-month target, and local backend port.
- [x] Set up the starter app, lockfile, project metadata, and TypeScript check script.
- [x] Repair dependency installation and the Windows SWC problem; confirm the app can start locally.
- [x] Repair ESLint and confirm `npm run lint` succeeds.
- [x] Agree the first course: Data Structures and Algorithms.
- [x] Agree the first lab problem: find the maximum value in an array.
- [x] Agree first language support: C17 and C++17.
- [ ] Agree the API contract for sign-in/session, course/problem browsing, visible-example runs, full submissions, hints, progress, and recommendations.
- [ ] Agree safe result/error fields; confirm hidden tests never expose inputs or expected outputs.
- [ ] Agree Google OAuth callback and browser session handling with the backend owner.
- [ ] Agree draft retention/recovery rules, supported browsers, and production origins.
- [ ] Record example non-secret request/response payloads from the agreed API schema.
- **Local setup milestone:** complete; clean install, lint, typecheck, build, and local HTTP startup pass.
- **Integration milestone:** still open; it depends on the backend owner supplying API/auth details and the team agreeing safe result fields.
- **Depends on:** backend owner supplies API/auth details and the team agrees safe result fields.

## Phase 2 — Core pages and navigation (Weeks 3–4)

- [x] Build a shared responsive layout and Thai-first navigation (visual/local mock only).
- [ ] Connect Google sign-in and its pending, success, cancellation, and error states using the agreed backend flow.
- [ ] Build the course list with loading, empty, error, and retry states.
- [ ] Build a course problem list with topic, difficulty, and completion status.
- [ ] Build the problem description view with constraints, public examples, and starter code.
- [x] Keep mock data separate from backend integration while the API contract is not ready.
- [ ] Check keyboard operation, focus visibility, readable status messages, contrast, and mobile layouts.
- **Milestone:** students can navigate course and problem pages with accessible responsive states.
- **Depends on:** Phase 1 route/data decisions; auth work depends on the OAuth contract.

## Phase 3 — Editor, runs, submissions, and results (Weeks 5–7)

- [ ] Add Monaco and the agreed first programming language(s).
- [ ] Add a local draft for each student/problem/language, with a visible restore notice and a clear action.
- [ ] Implement **Run** against visible examples through FastAPI.
- [ ] Implement **Submit** against the full test suite through FastAPI.
- [ ] Keep run and submit status/results distinct; prevent accidental duplicate requests.
- [ ] Display compile errors and agreed safe pass/fail summaries.
- [ ] Never request, log, or render hidden test inputs, expected outputs, or private test metadata.
- [ ] Handle pending, completed, timeout, network, server, and session errors according to the API contract.
- **Milestone:** one course problem can run public examples and submit the full suite end-to-end without exposing hidden data.
- **Depends on:** stable run/submit endpoints, response schema, supported language, and backend test setup.

## Phase 4 — Tutor, progress, and starter recommendations (Weeks 8–9)

- [ ] After a failed submission, offer an optional help action; never display a hint automatically.
- [ ] Send hint requests through FastAPI with only contract-approved problem, code, and safe test context.
- [ ] Reveal one hint at a time from a broad nudge to more specific help; do not reveal a full solution by default.
- [ ] Show progress for attempts, solved problems, hint requests, and topic progress using server data.
- [ ] Add simple topic/difficulty recommendations: review a skill, practice a similar problem, or try a harder one.
- [ ] Include a short explanation for every recommendation.
- [ ] Handle empty progress, tutor failures, repeated requests, and unavailable recommendations.
- **Milestone:** an authenticated student can request progressive help and see progress plus a useful next step.
- **Depends on:** backend auth, hint, progress, and recommendation contracts and policies.

## Phase 5 — Integration, accessibility, and release readiness (Weeks 10–12)

- [ ] Walk through the full student journey on desktop and mobile.
- [ ] Check keyboard and screen-reader use, labels, focus, contrast, text resizing, and status announcements.
- [ ] Confirm no credentials, hidden tests, or private judge data reach browser code, public environment variables, logs, or UI.
- [ ] Confirm errors and loading states recover cleanly and submissions cannot be mistaken as completed before the backend confirms.
- [ ] Run the checks configured in the project and record their actual results.
- [ ] Document setup, backend configuration, known limitations, and demo steps.
- [ ] Agree hosting, production environment values, allowed origins, and the privacy/retention policy for submitted code.
- **Milestone:** stable end-to-end demo/release candidate with setup documentation and known limitations.
- **Depends on:** working backend environment, test account/data, resolved production origins, and completed MVP work.

## MVP and stretch work

### MVP checklist

- [ ] Thai-first responsive student experience.
- [ ] Google sign-in through FastAPI.
- [ ] Course/problem browsing by topic and difficulty, with completion status.
- [ ] Problem description, constraints, examples, and starter code.
- [ ] Monaco editor and agreed first language(s).
- [ ] Local draft recovery under the agreed privacy rules.
- [ ] Separate visible-example Run and full-suite Submit flows.
- [ ] Compile errors and safe test results; hidden test data stays private.
- [ ] Optional help after failure and on-demand progressive tutor hints.
- [ ] Progress for attempts, solved problems, hints, and topics.
- [ ] Simple explainable topic/difficulty recommendations.
- [ ] Accessible loading, empty, error, and pending states; stable end-to-end demo.

### Stretch checklist — only after MVP is stable

- [ ] More sophisticated adaptive recommendations.
- [ ] Additional programming languages beyond the required first language.
- [ ] Server-synced drafts and cross-device resume.
- [ ] Richer analytics, streaming tutor responses, and personalized hints.
- [ ] Instructor/problem-authoring tools, offline behavior, and advanced editor customization.
- [ ] Broader automated end-to-end coverage.

Fine-tuning data curation, model hosting, and Judge0 infrastructure are backend/AI work, not frontend tasks.

## Decisions and inputs still needed

- [ ] **Backend owner:** provide an OpenAPI schema or endpoint/request/response examples. The local address is known, but no service was listening during the latest check.
- [ ] **Backend owner:** confirm the Google OAuth callback/session mechanism, CORS origins, and submission completion method (polling, streaming, or another documented approach).
- [x] **Team:** choose the first course/problem and supported programming language(s): Data Structures and Algorithms; find the maximum value in an array; C17 and C++17.
- [ ] **Team:** confirm which compile errors and hidden-test aggregate fields are safe to return to students.
- [ ] **Team:** settle local draft lifetime, logout cleanup, and shared-device behavior.
- [ ] **AI/backend owner:** select Gemini/fine-tuned model(s), define hint safety/evaluation policy, and document external fine-tuning data sources and usage rights.
- [ ] **Team:** define simple recommendation rules and how each suggestion is explained.
- [ ] **Team:** confirm minimum Node.js version, supported browsers, deployment target, production origins, and code privacy/retention policy.
- [ ] **Team:** decide whether English UI/content is needed alongside Thai and who reviews Thai technical wording.

## Working rules

- Do not invent API routes, request fields, response fields, auth behavior, or model behavior; check the agreed contract first.
- Keep all auth, data, judging, progress, and AI-provider requests behind FastAPI.
- Never expose secrets, credentials, or hidden test data in frontend code.
- Keep commits small and easy to debug; commit and push in separate, incremental batches.
