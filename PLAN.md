# Frontend Plan

## Starting point and goal

**Repository finding:** The project directory currently has only a title-only README and no app code, dependencies, routes, backend documentation, or API contract. This plan is therefore a proposal, not a description of implemented functionality.

**Goal:** In three months, build a production-quality, Thai-first, responsive programming-lab frontend for university courses. The planned stack is Next.js, TypeScript, and Monaco Editor. The backend plan is FastAPI and PostgreSQL, with Judge0 and Gemini/fine-tuned models behind the backend. The frontend must communicate only with FastAPI for app data and actions.

**Meaning of production-quality here:** A complete student journey with clear loading/error states, secure boundaries, accessible controls, responsive layouts, and agreed backend integration, followed by a stabilization period. The exact release/deployment bar and hosting target remain open decisions.

## Responsibilities and boundaries

### Frontend

- Render sign-in entry, course list, course labs, problem workspace, submission feedback, progressive hint panel, and progress summary.
- Call FastAPI over HTTPS in production, using only the session/token mechanism agreed with the backend team.
- Keep editor content as a local draft and submit source code only when the student chooses to run/submit.
- Validate obvious input issues for usability; the backend remains responsible for authorization, validation, and trusted decisions.
- Present only data intentionally returned for display.

### Backend and services

- FastAPI handles authentication and authorization, API validation, data access, submission orchestration, test-result filtering, progress, and tutor requests.
- PostgreSQL stores server-side application data. The browser must never connect to it.
- Judge0 executes submitted code through the backend. The browser must never call Judge0.
- Gemini and any fine-tuned Gemma/Qwen Coder model are called by the backend. The browser must never receive their credentials or call them directly.
- The backend decides which test details are public. Hidden inputs, expected outputs, and secret test metadata must not be sent to the browser.

## Student journeys

1. **Google sign-in:** Student starts sign-in from the frontend. FastAPI owns the OAuth exchange, provider secrets, callback, and agreed session mechanism. Frontend handles pending, success, cancellation, and error states, then loads the student's available data.
2. **Choose a course:** Fetch the student's courses from the API, show loading/empty/error states, and open a selected course's lab/problem list.
3. **Open a problem:** Load the statement, constraints, examples, supported language choices, and any starter code the backend marks public. If loading fails, allow retry and preserve navigation context.
4. **Write code:** Monaco is the editing surface in the lab workspace. Show language and editor labels, keyboard-accessible controls, and a clear draft state. Save drafts locally per user/course/problem/language after the persistence policy is agreed; never treat a browser draft as a submission.
5. **Submit and see results:** Send problem identifier, chosen language, and code to the documented FastAPI endpoint. Show submitting/queued/running/completed states only as supported by the contract. Display public sample details and safe aggregate hidden-test results (for example, passed count and a generic failure label). Never display hidden test input or expected output. Distinguish compile/runtime/time-limit errors only when the API provides safe fields.
6. **Request gradual hints:** Send a context-limited request through FastAPI. Start with a conceptual nudge, then offer a more specific next hint when requested. Show each hint separately; do not reveal full code/solution by default. Backend policy and response shape need agreement.
7. **Check progress:** Fetch server-owned completion/progress information and show loading, empty, error, and refreshed states. Do not infer official progress solely from local drafts.

## Proposed page and component structure

These names describe an intended organization, not existing files or routes. Confirm exact routes after the app scaffold and API/auth design.

- **Sign-in page:** Google sign-in button, pending/error feedback.
- **Course page:** course cards/list, loading skeleton, empty state, retry action.
- **Course labs page:** problem list with completion states returned by the backend.
- **Lab workspace:** problem statement and examples; language selector; Monaco editor; draft indicator; submit/run controls; results panel; tutor hint panel.
- **Progress page:** course-level summary and links back to work.
- **Shared components:** site navigation, accessible page headings, error/empty/loading states, confirmation/status messages, and language control.

Suggested conceptual component boundaries: `CourseList`, `ProblemList`, `ProblemStatement`, `CodeEditor`, `SubmissionControls`, `SubmissionResults`, `HintPanel`, and `ProgressSummary`. They should be created only when useful in the actual app structure.

## API communication and states

There is no endpoint list or request/response schema in the repository. Agree an API contract with the backend owner before implementing integration; do not invent endpoint paths, payload fields, authentication headers/cookies, or Judge0 status formats.

Once agreed, centralize calls in a small typed API client configured with the public FastAPI base URL. Define request/response types from the real contract. Include credentials only if the agreed session design requires them, handle expired sessions consistently, and show user-safe error messages without exposing tokens or internal traces.

For every data action, design explicit states: initial loading, success, empty (where relevant), submitting/pending, recoverable error with retry, and unauthorized/session-expired. Prevent accidental duplicate submission while a request is active. For long-running judging, implement only the completion mechanism selected in the API contract (such as polling or a stream); show progress and a timeout/retry explanation. Never claim completion until the backend says it is complete.

## Editor drafts and lab experience

Monaco is planned for code editing, not code execution. The backend/Judge0 workflow runs submitted code. Start with a deliberate submit action and a clear language selection. Keep a local draft keyed by user, problem, and language only after resolving logout/shared-device behavior and draft expiry. Restore drafts with a visible notice and allow clearing them. Do not overwrite a recovered draft silently with starter code. Debounce local writes to avoid excessive storage work, and handle storage unavailable/quota errors without losing the editor session. Server-side draft sync is a later option unless the team explicitly includes it in the API.

## Safe results and progressive tutoring

- The API must return a display-safe result model. Frontend rendering should use an allowlist of public fields, not display arbitrary raw judge output.
- Public examples can show their inputs/outputs if they are part of the problem statement. Hidden cases may show aggregate counts and generic status only. No hidden inputs, expected outputs, or secret test names should be included in browser responses, logs, telemetry, or UI.
- Hint requests and responses go through FastAPI. Present one hint at a time with a clear “next hint” action. Keep full solutions hidden by default and avoid putting secrets or answer keys into frontend code.
- The backend owns model choice, prompt policy, rate limits, and safe hint content. Fine-tuning is a backend/model project and is not a frontend dependency.

## Accessibility, responsiveness, and basic security

- Use semantic headings, landmarks, labels, keyboard-operable buttons, visible focus, and clear text for status/error messages; do not rely on color alone.
- Check contrast, text resizing, and screen-reader labels. Ensure Monaco has a usable accessible label and a reasonable fallback/help path if its canvas/editor interaction is unavailable.
- Support desktop and mobile. On narrow screens, stack problem text, editor, results, and hints; keep primary actions reachable and avoid horizontal page scrolling. Monaco itself may require a practical minimum editor height.
- Keep secrets server-side. Use HTTPS outside local development, avoid logging source code or tokens unless an explicit privacy policy permits it, and render problem/user-generated text safely (no raw HTML injection).
- Keep authentication, authorization, rate limiting, code sandboxing, and hidden-test isolation as backend responsibilities. Frontend checks are not security controls.

## Three-month phases and milestones

Assumption: approximately 12 weeks remain, with two student contributors. Re-plan after learning course workload, backend readiness, and demo/submission dates. Keep a short weekly review and reserve the final two weeks for integration and stabilization.

### Phase 1 — Confirm scope and unblock integration (Weeks 1–2)

- Agree MVP course/problem, language(s), OAuth/session approach, API contract, safe result fields, hint progression, and supported browsers/devices.
- Sketch student journeys and responsive lab layout; scaffold Next.js + TypeScript and establish formatting/check scripts.
- **Milestone:** frontend boots locally; backend contract and sample non-secret responses are documented.
- **Depends on:** both contributors and backend owner agreeing interface boundaries.
- **Risks:** API/auth uncertainty delays all integration. Reduce risk by agreeing a small contract early and tracking changes.

### Phase 2 — Core pages and navigation (Weeks 3–4)

- Build shared layout, Thai-first navigation, sign-in entry, course list, course labs, and problem statement page using typed mock data only where clearly isolated from production API code.
- Add loading, empty, unauthorized, and retry states.
- **Milestone:** student can navigate the full page skeleton with accessible responsive layouts.
- **Depends on:** Phase 1 routes/data shape decisions.
- **Risks:** polishing mock data while API changes; keep mock fixtures separate and disposable.

### Phase 3 — Editor and submission journey (Weeks 5–7)

- Add Monaco, supported language selection, local draft recovery, submit action, submission status display, and safe results UI.
- Connect to the agreed FastAPI contract; handle pending states and network/server failures.
- **Milestone:** one supported course problem can be submitted end-to-end and display public/aggregate outcomes.
- **Depends on:** backend submission and safe-result endpoints being usable.
- **Risks:** judge latency or changing response shapes. Use a stable contract and realistic pending/error handling.

### Phase 4 — Tutor, authentication, and progress (Weeks 8–9)

- Complete Google sign-in return/session handling, progressive hints, and server-backed progress view.
- Test session expiry, cancellation, empty progress, hint errors, and repeated requests.
- **Milestone:** core student journey works for an authenticated account from sign-in through review.
- **Depends on:** backend auth, tutor, and progress endpoints/policies.
- **Risks:** OAuth callback/deployment configuration and model latency. Validate on the intended origins early.

### Phase 5 — Integration, accessibility, and release readiness (Weeks 10–12)

- Resolve integration defects, review mobile/desktop layouts, keyboard/screen-reader behavior, error copy, and privacy-safe logging.
- Run only the checks actually configured by the project; document exact commands and results. Verify hidden data is absent from all frontend-facing payloads and UI.
- Prepare demo data and deployment configuration after hosting/origins are decided.
- **Milestone:** stable demo/release candidate with setup docs and known limitations.
- **Depends on:** backend integration environment and test accounts/data.
- **Risks:** backend changes or deployment setup arriving late. Freeze API shape for the stabilization window and keep a smaller reliable demo path.

## MVP versus later work

**MVP for the three-month target:** Thai-first responsive UI; Google sign-in through FastAPI; course and lab browsing; problem statement; Monaco with agreed language(s); local draft recovery; submission lifecycle; visible samples and hidden-test aggregate results only; progressive hints via backend; progress page; accessible loading/empty/error states; documented setup; and a stable end-to-end demo.

This is an ambitious scope for two beginners. If integration time shrinks, protect one complete, reliable course-to-submission journey first, then add sign-in/progress/hints based on what the project evaluation requires. That fallback is a planning decision for the team, not an assumption that a feature is excluded.

**Stretch goals (only after MVP is stable):** multiple language support beyond the required first language; server-synced drafts and cross-device resume; richer visual analytics; streaming tutor responses; hint personalization; instructor/authoring tools; offline behavior; advanced editor customization; and broader automated end-to-end coverage. Fine-tuning, model hosting, and judge infrastructure are backend work and must not be treated as frontend tasks.

## Open decisions

- Exact submission/demo date, weekly availability, and how much of the three months can be spent on frontend versus backend.
- API endpoints, schemas, versioning, error format, CORS policy, and submission completion mechanism.
- Google OAuth callback and browser session design (secure cookie or another documented approach).
- Required first programming language(s), course/problem content, and public example data.
- Whether both Thai and English content are required, and who reviews Thai technical terminology. Current direction is Thai interface; English content need remains unsettled.
- Draft lifetime, logout cleanup, shared-device behavior, and whether drafts stay local or sync.
- Exact definition of production readiness, hosting/deployment target, supported browsers, and privacy/retention policy for submitted code.
- Package manager, Node.js version, UI/test tooling, and checks after the app scaffold exists.
