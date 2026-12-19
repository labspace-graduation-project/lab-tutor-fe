# Frontend Work Checklist

Use this file to track delivery. Check an item only after the work is present and inspected. Mark blocked items with **Blocked** and name what will unblock them. Features without checked implementation tasks are planned, not implemented.

## Task tracking and Definition of Done

Follow the [mandatory workflow in AGENTS.md](AGENTS.md#mandatory-task-tracking) for every task. Review this plan and the [Linear project](https://linear.app/graduate-project-ai-tutor/project/ai-tutor-for-data-structures-and-algorithms-c-and-c-e28293bbc677), find or create the issue after checking for duplicates, and record its ID, link, and **In Progress** status here before implementation. Keep the plan and issue aligned as work changes.

Completion requires a diff review, relevant checks, verified acceptance criteria, and updates to both this plan and the issue. Record implementation details, verification results, blockers, technical decisions, changes to the plan, unresolved issues, and next steps. If Linear is unavailable, record the exact pending updates here, report the failure, and reconcile both records when access returns. See the [Definition of Done](AGENTS.md#definition-of-done).

### Tracked changes

- [ ] **UI/UX Redesign & Public Landing Page** (`feature/ui-ux-redesign`, [docs/023-ui-ux-redesign.md](docs/023-ui-ux-redesign.md)) · **Linear sync pending:** Linear MCP/plugin is not connected in this environment; could not search/create/update Linear issue status. Pending action when access returns: search Linear for an existing UI/UX redesign issue (create only if none exists), link it here, attach verification results, and update status after PR review.
  - Built three-layer design token system (`app/globals.css`), balanced Thai+English typography, WCAG AA+ contrast, smooth transitions, skeleton loading, and `prefers-reduced-motion` support.
  - Added shared SVG icons (`app/icons.tsx`) and UI primitives (`app/ui.tsx`): `StatusBadge`, `DifficultyBadge`, `AttemptStepper`, `ExpandableLog` (collapsible dark logs with copy button), `ProgressBar`, `CardSkeleton`, `EmptyState`.
  - Built premium public landing page (`app/landing.tsx`) with sticky nav, hero with balanced Thai heading, interactive C/C++ coding & progressive hint preview, MVP vs upcoming V2 feature cards, 3-step workflow, CTA banner, and responsive footer.
  - Redesigned auth cards, topbar/sidebar/mobile bottom nav, course cards, problem list filters, progress KPI/topic bars/history badges, dual-pane coding workspace with mobile tabs, AI Tutor hints, chat bubbles, practice banner, and offline demo (`app/demo.tsx`).
  - Verification: `tsc --noEmit` passed, `npx eslint app` passed (0 errors, 0 warnings; pre-existing `.agents/skills/` scripts fail unscoped `npm run lint`), Playwright screenshots visually inspected across desktop (`1440×900`), tablet (`768×1024`), and mobile (`390×844`) with 0 page errors. Live backend/OAuth/Judge0 checks remain pending.

- [ ] [GRA-32](https://linear.app/graduate-project-ai-tutor/issue/GRA-32) In Progress · High · docs/v2-learning-cycle. Original documentation merged in backend #37 and frontend #30. Decisions 040 and 021 update the requirements, API, DBML, UI and Linear acceptance criteria. Documentation only. Checked local links, API JSON, Linear priority and dependency readback and PostgreSQL rendering of the DBML. Corrected the replacement and judging foreign keys. 30 isolated backend tests passed. Frontend lint, typecheck and clean build passed. Full database suite excluded because it runs migrations. Keep open for PR review and external diagram synchronization. No migration or runtime acceptance claimed.
  - 2026-12-17 · decision 022 (backend 042), branch `docs/v2-requirements-sync`: prepared V2 hints, Gemini discussion and fine-tuned code help, the advisor-approved A/B/C evaluation, provisional owners and sorting as the second skill. Updated v2-frontend.md, README, AGENTS.md and the tasks above. No application code.

- **v1.0.0 released** (2026-12-13): [frontend](https://github.com/labspace-graduation-project/lab-tutor-fe/releases/tag/v1.0.0) and [backend](https://github.com/labspace-graduation-project/lab-tutor-be/releases/tag/v1.0.0). Demo release; real-student items stay open.

- [ ] **In Progress** · [GRA-13](https://linear.app/graduate-project-ai-tutor/issue/GRA-13) · 2026-12-13 demo rehearsal. Staging runs backend 0e6636a and frontend 7dafd6f with `NEXT_PUBLIC_EMAIL_AUTH=off`; Arrays was reseeded once and `STAGING_SEED_ARRAYS` is false again. With a listed team account: compiler error, Run, Submit (4 of 4 hidden), saved hint, progress and recommendations worked on lab 1. Chat stays off. Not checked: a fresh Google sign-in after the redeploy, labs 2-5 on the judge, a phone or second device. This supersedes the earlier "set the variable on staging" next step.

- [ ] **In Progress** · [GRA-13](https://linear.app/graduate-project-ai-tutor/issue/GRA-13) · Release-check fixes: a clear message when judging is refused, `NEXT_PUBLIC_EMAIL_AUTH=off` hides email features, and baseline security headers. Larger hidden cases are in the backend under [GRA-4](https://linear.app/graduate-project-ai-tutor/issue/GRA-4). Lint, typecheck, build and mock-API browser checks passed. Done: merged, the variable is set and staging was redeployed on 2026-12-13.

- [x] **Verified locally** · [GRA-16](https://linear.app/graduate-project-ai-tutor/issue/GRA-16) · Show a session status while restoring sign-in on refresh. Chromium passed delayed signed-in and signed-out responses and recovery after an API error. Lint, typecheck and build passed.

- [ ] **In Progress** · [GRA-24](https://linear.app/graduate-project-ai-tutor/issue/GRA-24) · Deployed the same-origin API route. Vercel returned the five live Render labs. Local Chromium passed session refresh with a fixture. Verify a real student session after refresh. See [staging notes](docs/016-v1-frontend.md).
- [ ] **In Progress** · [GRA-30](https://linear.app/graduate-project-ai-tutor/issue/GRA-30) · Implemented Thai problem chat against backend decision 028. History, consent, quota and retry passed with browser fixtures. Verify against FastAPI when available, including saved history on a second device.
- [ ] **In Progress** · [GRA-13](https://linear.app/graduate-project-ai-tutor/issue/GRA-13) · Lint, types, build and local Chromium checks passed. Verify live accounts, judging, progress and accessibility on staging before release. See [V1 verification](docs/016-v1-frontend.md).

- [ ] **In Progress** · [GRA-27](https://linear.app/graduate-project-ai-tutor/issue/GRA-27/require-synchronized-planmd-and-linear-task-tracking) · Added mandatory task intake, synchronization, outage recovery, and completion rules to `AGENTS.md`, with links from this plan and the README. See the [workflow decision](docs/015-linear-task-tracking.md).
  - Verification passed for the diff review, local documentation links, `git diff --check`, lint, type checking, and the production build.
  - Next step is project-owner review and merge into `develop` so future sessions pick up the instructions.

### [GRA-40](https://linear.app/graduate-project-ai-tutor/issue/GRA-40) — February lab integration

In Progress. The February agreement supersedes the earlier Today entry below. Reused the optional check and lesson components from PR #31 directly on signed-in published labs with the practice capability. The editor stays mounted in both languages. Typecheck, lint and production build passed. Edge at 320 px passed with synthetic API responses for keyboard entry, check retry with the same request ID, lesson completion, skip and capability gating. Live verification with reviewed private content remains pending.

## V2 plan

[Learning cycle decision](docs/021-learning-cycle.md), revised by [decision 022](docs/022-tutor-roles-and-evaluation.md) on hints, tutor roles, evaluation, ownership and the second skill, supersedes prior gates. Priorities and blockers below use Linear values. Dependencies gate completion. Start content drafting, judge research, consent design and model evaluation preparation in parallel with the migration. Use synthetic fixtures for shared loader and diagnostic rules.

Hints are prepared and need no model. Code help is offered only for languages with a recorded go decision from the advisor-approved evaluation (backend R44–R45). Allow time for overdue reviews. No adaptive intervals in V2.

Approved on 2026-12-14 and revised after review ([019](docs/019-v2-review-outcomes.md), [020](docs/020-v2-final-review.md)). Rules: backend `docs/v2-requirements.md`. Screens: [docs/v2-frontend.md](docs/v2-frontend.md). Implementation remains open. Milestones and backend, database and AI tasks are in the backend `PLAN.md` and Linear; this list holds the frontend work. The team has not split the work yet (decision 022); Linear assignees are provisional. Linear was synchronized on 2026-12-17.

| Task | Milestone | Depends on | Priority and status | Acceptance |
| --- | --- | --- | --- | --- |
| [GRA-40](https://linear.app/graduate-project-ai-tutor/issue/GRA-40) Today's Practice, skill check, micro-lesson screens | V2-B (2027-01-10) | GRA-36, GRA-38 | High · In Progress | Frontend fixture work started. Live integration depends on GRA-36 and GRA-38. Gate signed-in Today on practice capability. Show ≤3 reasoned actions, optional checks, skippable ordered lessons, safe Markdown and retrieval feedback. Warn before starting skill. Verify Thai, keyboard, 320 px and retry states. Each skippable lesson targets 3–5 minutes and 2,500 Thai characters excluding code (soft guidance only). One objective, ≥1 worked example and one retrieval exercise. Split complex topics into ordered lessons. No timer or assessment solutions. |
| [GRA-43](https://linear.app/graduate-project-ai-tutor/issue/GRA-43) Problem page diagnostics, chat modes, review and guided screens | V2-B (2027-01-10) | GRA-37, GRA-38, GRA-39, GRA-41 | Urgent · Backlog | Show prepared hints in order. Gate code help by code_help_languages. Show chat 429 or 503 without charging or substituting text. Separate discussion and code modes, hide help during assessments. Render diagnostics, guided workspace, timers, overdue, pending and replacement states. Verify phone, keyboard and private history. |
| [GRA-44](https://linear.app/graduate-project-ai-tutor/issue/GRA-44) Skill progress with evidence, mistake profile | V2-B (2027-01-10) | GRA-36, GRA-38, GRA-41 | High · Backlog | Show six skill states, source-free evidence, provisional and pending replacement notes, overdue access and all four misconception states. Suppress open-skill diagnostics. Keep V1 progress intact. |
| [GRA-49](https://linear.app/graduate-project-ai-tutor/issue/GRA-49) Test-out screens and Progress button | V2-C (2027-01-17) | GRA-43, GRA-45 | High · Backlog | Show eligible Progress action and consequences. Use shared timer, no assistance, retain passed items, pending replacements and distinct void/failure outcomes. Test phone and keyboard. |
| [GRA-50](https://linear.app/graduate-project-ai-tutor/issue/GRA-50) Consent history and withdrawal | V2-E (2027-02-28) | GRA-48 | Urgent · Backlog | Use backend consent API before pilot activity and first provider dispatch. Show affected providers in Thai, separate choices, current versions, history and withdrawal. Test 320 px, keyboard, cross-device persistence, stale versions and refusal. Store student, type, version, accepted and withdrawn timestamps on backend. Current terms, privacy acknowledgement and research consent required for adults in pilot. Withdrawal of any required item stops pilot activity. AI training independent and optional, no training authorized by this change. |
| [GRA-13](https://linear.app/graduate-project-ai-tutor/issue/GRA-13) End-to-end and accessibility checks | V2-E (2027-02-28) | GRA-24, GRA-40, GRA-43, GRA-44, GRA-46, GRA-49, GRA-50 | Urgent · In Progress | Verify both skills, test-out, retries and withdrawal on staging. Test direct URLs, search, API, switch off/on progress, overdue and void cases, parallel starts, no assessment disclosure, no hints after errors, desktop, phone, 320 px, keyboard and 200% text. Record defects. |

Reused from V1: navigation, catalog, problem workspace (Monaco, Run, Submit, polling, drafts), hint panel, chat panel, progress page, `app/api.ts` request helper and error messages.

Open for the frontend: the Thai status labels. Provider approval and the trial calendar remain pending.

## Project goal and confirmed direction

### Long-term product vision

Build a Thai-first tutoring platform, not a school administration or class-management system. Students choose subjects and learn through learning paths, lessons, practice activities, and projects. An AI tutor helps students understand concepts and work through challenges with progressive guidance rather than immediately giving the answer. Subjects can use different activity types and evaluators: DSA code may be checked against visible and hidden tests; Flutter challenges may use behavior checks, UI tests, or screen comparisons; other subjects may use suitable practice, projects, quizzes, or rubrics.

Shared experiences may eventually include subject and learning-path selection, tutor conversations, practice history, progress, overall learner levels, topic skill levels, milestone badges, and explainable next-step recommendations. Overall learner level represents broad milestones or engagement; skill level describes progress in a particular topic. Badges should recognize meaningful learning achievements rather than clicks or time spent.

### Current MVP boundary

The MVP remains focused on DSA labs using C/C++. Students browse problems by topic and difficulty, solve them in Monaco, run visible examples, submit to the full suite, request progressive hints on demand, and review basic progress. Multi-subject navigation and authoring, Flutter app evaluation screens, skill mastery levels, and badges are future work. Do not describe planned vision as implemented frontend behavior.

### Implemented and verified frontend

The live frontend has course/problem catalog and detail views, Google sign-in/session handling through FastAPI, C/C++ editing, separate run and submit flows, safe judging results, progressive hint requests, progress/history views, and a recommendation view. Hints are requested one level at a time. The Thai chat panel appears only when FastAPI advertises chat support. Verification status is tracked below: implementation in the frontend does not by itself mean the complete live backend journey or release behavior is verified. The offline demo is a separate simulation.

### Planned or undecided

Broader subject experiences and subject-specific evaluation, lessons and non-code activities, Flutter assessment, overall learner levels, topic skill levels, milestone badges, and adaptive recommendations are future work. Keep pending product, API, model, privacy, and release decisions open until agreed and implemented.

- Frontend: Next.js, TypeScript, Monaco Editor.
- Backend: FastAPI with PostgreSQL; FastAPI owns authentication and calls Judge0 and AI models.
- The browser must communicate only with FastAPI. It must never connect directly to PostgreSQL, Judge0, Gemini, or fine-tuned models.
- Agreed first course: Data Structures and Algorithms.
- Agreed first lab problem: find the maximum value in an array.
- Agreed first language support: C17 and C++17.
- Confirmed target: Thai interface; desktop and mobile; about three months; two student contributors.
- Confirmed local backend address: `http://localhost:8000`. The contract comes from the FastAPI routers in `lab-tutor-be/app/api`.
- MVP goal: DSA course/problem pages, editor, separate visible-example run and full-suite submit, safe results, on-demand progressive hints, and basic progress. A recommendation view exists in the current frontend; adaptive recommendations and learner/skill levels remain future product work.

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
- [x] Inspect the sibling backend and connect the frontend to the implemented auth, catalog, judging, hint, progress, history, and recommendation routes.
- [x] Start the local FastAPI app and verify its health route and cross-origin preflight from `http://localhost:3000`.
- [x] Verify the integrated frontend passes lint, type checking, and production build, and that the local build serves `/` with HTTP 200.
- [x] Verify the database-backed catalog. FastAPI on port `8000` connects to Docker PostgreSQL on port `5433`. The catalog returns HTTP 200 with an empty list and allows requests from `http://localhost:3000`.
- [x] Verify the seeded development course and first lab. FastAPI returned the published course, problem, two public examples, and C/C++ starter code. The browser displayed all three catalog screens.
- [x] Verify the five published Arrays labs through the local FastAPI catalog. Each lab has two public examples and C/C++ starter code.
- [ ] **Blocked:** Complete the release review of the five labs’ wording, tests, and hints with the team.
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
- [x] Record and use the backend contract for sign-in/session, catalog, judging, hints, progress, and recommendations.
- [x] Map verdicts, visible output, and aggregate hidden results from the backend response. Compile errors have a status only.
- [x] Implement Google Identity Services credential exchange, profile lookup, and cookie-based sign-out using the backend contract.
- [x] Agree that drafts survive refresh, closing the tab, and sign-out. [Draft retention decision](docs/011-draft-retention.md)
- [ ] Agree the supported browser list and production origins with the team.
- [x] Record request fields and polling behavior in README from the backend source.
- **Local setup milestone:** complete; clean install, lint, typecheck, build, and local HTTP startup pass.
- **Integration milestone:** request wiring and both empty and populated catalog responses are verified. The full student journey still needs live Google sign-in and a configured judging worker.

## Phase 2 — Core pages and navigation (Weeks 3–4)

- [x] Build a shared responsive layout and Thai-first navigation (visual/local mock only).
- [x] Mock the Data Structures and Algorithms course and maximum-value lab with C17 and C++17 drafts, simulated results, hints, and progress.
- [x] Verify the development lab expects a full program that reads input and prints one answer. Both C and C++ starter programs are published. Release approval and compiler verification remain open.
- [x] Connect the Google account chooser, credential exchange, pending/error states, profile restore, and sign-out.
- [x] Connect password sign-in, email-verified registration, and Google password setup to the [implemented FastAPI routes](README.md#username-and-password-sign-in). Verify invalid credentials against live FastAPI and the successful flows with browser test responses.
- [x] Add a link Google screen for password accounts, checked with browser test responses. [GRA-16](https://linear.app/graduate-project-ai-tutor/issue/GRA-16/build-the-login-and-sign-up-pages); the backend `google_linked` field is merged ([backend #24](https://github.com/labspace-graduation-project/lab-tutor-be/pull/24)). Not yet tried with a real Google account.
- [x] Add forgot and reset password screens, checked with browser test responses. [Reset screens](docs/014-password-reset-frontend.md)
- [ ] **Blocked:** Verify successful registration, password sign-in, password reset, session restore, and Google password setup with a real inbox and authorized test account. FastAPI needs SMTP configured before it can deliver verification codes.
- [x] Build the course list with loading, empty, error, and retry states.
- [x] Build a course problem list with topic and difficulty labels and completion status from progress, with topic, difficulty and solved filters over the loaded page.
- [x] Build the problem description view with constraints, public examples, and starter code.
- [x] Keep the offline mock separate from the FastAPI-backed screens.
- [x] Smoke-test keyboard activation, focus on the retry control, leaving Monaco with Tab, status text, and the catalog and lab layouts in Edge desktop and touch emulation.
- [ ] Complete keyboard and contrast coverage across all student controls and screens, including the Google account chooser.
- **Milestone:** students can navigate course and problem pages with accessible responsive states.
- **Depends on:** Phase 1 route/data decisions; auth work depends on the OAuth contract.

## Phase 3 — Editor, runs, submissions, and results (Weeks 5–7)

- [x] Add Monaco syntax highlighting for C and C++, with a plain-text alternative for touch devices or failed editor loads. Compiler standards depend on Judge0 configuration.
- [x] Implement local draft recovery and an explicit clear action. Verify refresh, closing the tab, and signing back in with browser test accounts. [Local draft recovery](docs/012-local-draft-recovery.md)
- [x] Wire **Run** and **Submit** to separate FastAPI endpoints.
- [x] Keep results separate, prevent duplicate requests while an operation is active, and resume the same attempt after polling errors.
- [x] Display compile-error status, visible output, and hidden pass/total counts.
- [x] Display the compiler message for compile errors when FastAPI returns it. [GRA-7](https://linear.app/graduate-project-ai-tutor/issue/GRA-7/detect-and-locate-errors-in-student-code)
- [x] Browser-test Run and Submit for all five Arrays labs in C and C++ with sample judging responses. Verify the problem ID, language, edited source, polling, accepted results, compile errors, and hidden counts. Live FastAPI rejects signed-out judging requests with HTTP 401.
- [ ] **Blocked:** Verify real queued, running, accepted, failed, and expired attempts and inspect the actual result payloads. The local backend still needs the Judge0 URL, C/C++ language IDs, and a running worker.
- **Milestone:** one course problem can run public examples and submit the full suite end-to-end without exposing hidden data.
- **Depends on:** stable run/submit endpoints, response schema, supported language, and backend test setup.

## Phase 4 — Tutor, progress, and starter recommendations (Weeks 8–9)

- [x] Offer optional help after a failed submission and fetch exactly one hint level per student action. Hints have three levels (nudge, direction, detailed guidance without full code) and the agreed limit is 10 successful AI replies per student per problem. The backend enforces it with HTTP 429; the frontend shows the remaining count only when the response includes `quota_remaining`.
- [x] Verify hint quota behavior (API and PostgreSQL with a stubbed Qwen model; reopen behavior from frontend source). Authored and fallback hints omit `quota_remaining` and spend no AI quota. A successful C++ AI hint spends one slot, even for a level already requested; a failed AI request spends nothing. Returning to the same open problem keeps the displayed hints.
- [x] Load saved hints from FastAPI per account and problem, so they survive closing the tab and follow the student across devices (replaces the `sessionStorage` copy). C++ pilot requests send a `request_id` so a retry reuses the saved reply. [GRA-23](https://linear.app/graduate-project-ai-tutor/issue/GRA-23/build-the-hint-api); needs the backend history endpoint. Checked in Chromium with mocked API responses.
- [x] Send the current C++ editor code and a matching public feedback attempt during the local Qwen pilot. Keep the same hint level available after a model failure.
- [x] Show backend progress, attempt history, and recommendation reasons. Handle empty lists and request errors.
- [x] Check with browser test responses that a failed submission offers help, hints stay hidden until requested, and each request reveals one of three levels.
- [x] Verify all three authored and fallback levels, hint-count updates, and recommendation navigation in a real signed-in Edge session against isolated local FastAPI and PostgreSQL. The browser check used the Qwen pilot frontend branch with C selected.
- [ ] **Release:** Localize fallback hints and recommendation reasons into Thai. Review the proposed wording and the reverse-array level 3 hint with the team. See the [tutor release review](docs/009-tutor-release-verification.md).
- [ ] Recheck the signed-in flow after the pilot frontend merges into `develop`. Verify recommendation changes after a real judged submission.
- **Milestone:** an authenticated student can request progressive help and see progress plus a useful next step.
- **Depends on:** backend auth, hint, progress, and recommendation contracts and policies.

## Phase 5 — Integration, accessibility, and release readiness (Weeks 10–12)

- [x] Verify the public course, problem list, and problem detail against live FastAPI, and walk through the offline lab demo. Both passed in Edge desktop and mobile viewport emulation.
- [ ] **Blocked:** Walk through the full signed-in student journey on the agreed desktop and mobile browsers. This needs a Google test session and live judging.
- [ ] Complete screen-reader, contrast, and text-resizing checks on the supported browsers.
- [x] Review the frontend configuration, UI, and backend response definitions for private data. The browser uses the public API URL and Google client ID, visible outputs, and hidden pass/total counts. The judging worker keeps hidden cases server-side.
- [ ] **Blocked:** Inspect real judging responses and release logs for hidden test data or private judge data after live judging is configured.
- [x] Verify catalog retry and attempt recovery with browser test responses. The workspace resumed polling the same queued attempt after an error and rendered the final verdict only after receiving it.
- [x] Run the configured checks. On 2026-12-09, lint, TypeScript checking, and the production build passed. The production server returned HTTP 200 for the home page.
- [x] Document setup, backend configuration, known limitations, and demo steps.
- [ ] Agree hosting, production environment values, allowed origins, and the privacy/retention policy for submitted code.
- **Milestone:** stable end-to-end demo/release candidate with setup documentation and known limitations.
- **Depends on:** working backend environment, test account/data, resolved production origins, and completed MVP work.

## MVP and stretch work

### MVP checklist

- [ ] Thai-first responsive student experience.
- [ ] Google sign-in through FastAPI.
- [ ] Course/problem browsing by topic and difficulty, with completion status.
- [x] Problem description, constraints, examples, and starter code verified against the published development lab.
- [x] Monaco editor and C/C++ editing. Judge0 compiler standards remain a separate check.
- [x] Same-browser draft recovery and per-language draft deletion.
- [ ] Separate visible-example Run and full-suite Submit flows.
- [ ] Compile errors and safe test results; hidden test data stays private.
- [ ] Optional help after failure and on-demand progressive tutor hints.
- [ ] Progress for attempts, solved problems, hints, and topics.
- [x] Recommendation view backed by FastAPI; release wording and live behavior after judged attempts still need verification.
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

- [x] **Backend owner:** seed the first development course and its five Arrays labs. The frontend reads them from the running API.
- [ ] **Team:** review the five labs, tests, and hints before release.
- [ ] **Team:** verify Google sign-in using the matching public web client ID and confirm production origins.
- [x] **Team:** choose the first course/problem and supported programming language(s): Data Structures and Algorithms; find the maximum value in an array; C17 and C++17.
- [ ] **Team:** (compiler messages are decided: show them cleaned) confirm which C and C++ standards the configured Judge0 languages use.
- [ ] **Team:** decide whether saved drafts expire or have additional shared-device controls. Cross-device sync remains stretch work.
- [ ] **AI/backend owner:** select Gemini/fine-tuned model(s), define hint safety/evaluation policy, and document external fine-tuning data sources and usage rights.
- [ ] **Team:** review the backend’s recommendation rules and student-facing reasons for the initial course.
- [ ] **Team:** confirm minimum Node.js version, supported browsers, deployment target, production origins, and code privacy/retention policy.
- [ ] **Team:** decide whether English UI/content is needed alongside Thai and who reviews Thai technical wording.

## Working rules

- Do not invent API routes, request fields, response fields, auth behavior, or model behavior; check the agreed contract first.
- Keep all auth, data, judging, progress, and AI-provider requests behind FastAPI.
- Never expose secrets, credentials, or hidden test data in frontend code.
- Start each change on a focused branch from the latest `develop`. Commit locally, run checks, then push the branch and open a pull request into `develop` for review. Follow the [Git workflow in AGENTS.md](AGENTS.md#git-workflow).

## Pull request review

- [x] **Done** · [GRA-29](https://linear.app/graduate-project-ai-tutor/issue/GRA-29/review-the-open-frontend-pull-requests) · Reviewed frontend PRs #11–#17 against `develop` and checked the referenced backend dependencies.
  - [#11](https://github.com/labspace-graduation-project/lab-tutor-fe/pull/11), [#12](https://github.com/labspace-graduation-project/lab-tutor-fe/pull/12), [#13](https://github.com/labspace-graduation-project/lab-tutor-fe/pull/13), and [#14](https://github.com/labspace-graduation-project/lab-tutor-fe/pull/14) have no merge-blocking code findings. #11 still needs a browser check for the 503 message. #12 filters the current page and hides the status selector until progress includes a solved problem. #13 still needs a real SMTP reset flow. #14 is pending owner review and merge.
  - [#15](https://github.com/labspace-graduation-project/lab-tutor-fe/pull/15) can request level 1 after history fails, spend quota on a previously completed level, and reuse an earlier request key after history advances. Legacy histories with gaps can also hide missing hints. Fix the history and retry handling and verify live with [backend #18](https://github.com/labspace-graduation-project/lab-tutor-be/pull/18), which is open.
  - [#16](https://github.com/labspace-graduation-project/lab-tutor-fe/pull/16) needs the backend `google_linked` field, which is on a branch without a PR. Verify the real Google link flow once the field reaches the backend. Git's merge preview of #13 with #16 found documentation conflicts in `PLAN.md` and `README.md`.
  - [#17](https://github.com/labspace-graduation-project/lab-tutor-fe/pull/17) needs [backend #20](https://github.com/labspace-graduation-project/lab-tutor-be/pull/20), which is open. Clarify the old status-only wording in the plan and verify the compiler message against a live judge after the backend change.
  - Lint, generated route types, TypeScript, and diff whitespace checks passed for all seven PR heads. A focused check reproduced the #15 state problems. The review branch built successfully. Per-PR production builds and live service flows were outside the completed verification.
  - **Follow-up (2026-12-13):** #11–#14 and #18 are merged. #15 is fixed: the hint button waits for saved history, the next level is the lowest missing one, and a retry key is tied to its level. Lint, type check, build and a browser test with simulated responses passed. The backend findings for #18 and #20 are fixed in [backend #23](https://github.com/labspace-graduation-project/lab-tutor-be/pull/23). Still open: #16 (waiting for the backend `google_linked` field) and a live run of the full flow.

- [x] **Done** · [GRA-31](https://linear.app/graduate-project-ai-tutor/issue/GRA-31) · Reviewed frontend PRs [#19](https://github.com/labspace-graduation-project/lab-tutor-fe/pull/19), [#20](https://github.com/labspace-graduation-project/lab-tutor-fe/pull/20) and [#21](https://github.com/labspace-graduation-project/lab-tutor-fe/pull/21) and closed them without merging. Branches are kept. Their work (GRA-16, GRA-24, GRA-30, GRA-13) is not in `develop`. Reopened later the same day with fixes, recorded below.
  - #20 must fix: students share one FastAPI sign-in rate limit behind the Next.js route. Needs a frontend and a backend change.
  - #21 should fix: a guest has no catalog or demo button while the session check waits, up to 90 seconds.
  - #19 is not verified against a live backend; backend PR 27 is open. Chat and hint reply counters can disagree.
  - Lint, typecheck and build passed on the #21 head, which includes #19 and #20. No live or browser checks were run in this review.

- [ ] **In Progress** · [GRA-24](https://linear.app/graduate-project-ai-tutor/issue/GRA-24) · Fixed the three review findings and reopened #19–#21 for owner review.
  - The route sends the student's address with a server-only `PROXY_SECRET`; [backend PR 29](https://github.com/labspace-graduation-project/lab-tutor-be/pull/29) trusts it. Set the same value on Vercel and Render.
  - Guests can open the catalog or demo while the session check waits. If a signed-in student clicks one before the check finishes, they browse as a guest; when it finishes, the view resets to the course list and code typed as a guest is lost.
  - Hints and chat now show one shared reply count.
  - Lint, typecheck and build passed. Chromium with a mock API passed the loading screen, both counter directions and the forwarded headers. Backend pytest: 132 passed, 9 live skipped.
  - Reviewed and merged #19, #20 and #21 into `develop` on 2026-12-13 at the owner's request. Remaining: enable chat on Render, redeploy staging, then live account, judging, chat and accessibility checks before the release PR.

- [ ] **In Progress** · [GRA-24](https://linear.app/graduate-project-ai-tutor/issue/GRA-24) · 2026-12-13 staging update: Render runs backend 1f43a49 (chore/v1-staging-checks fast-forwarded to develop). PROXY_SECRET is set on Render. Vercel staging serves frontend 9d78deb; courses 200, guest /me 401, logout 204, chat=false. Later the same day PROXY_SECRET was set on Vercel (Preview) and Render, and both were redeployed. That the two values match, and that sign-in limits are now separate, is not verified. Pending: GEMINI_API_KEY plus TUTOR_CHAT=true on Render.

- [ ] **In Progress** · [GRA-13](https://linear.app/graduate-project-ai-tutor/issue/GRA-13) · 2026-12-13 release check.
  - Blockers for real students: Run is refused for normal accounts on staging (public Judge0, test accounts only); no SMTP; no production hosting (the site is behind Vercel sign-in).
  - Passed: five reference solutions (1000/1000 runs each), ten starters compile, mock-API layout, contrast, labels and keyboard checks at 1366 px, 320 px and doubled text; staging catalog, lab, first hint and progress.
  - Fixable: hidden cases never exceed n=5 although the limit is 1000; the refused-Run message blames the account or address; password sign-up buttons show without email; no security headers in the frontend.
  - Not checked: full Submit journey with a real account, screen reader, backend dependency audit, five-lab Thai wording, sandbox escape tests.
  - Backend update: [lab-tutor-be#31](https://github.com/labspace-graduation-project/lab-tutor-be/pull/31) lets listed team emails use the public judge. It is merged but not on staging yet.
