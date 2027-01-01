# Frontend Work Checklist

Use this file to track delivery. Check an item only after the work is present and inspected. Mark blocked items with **Blocked** and name what will unblock them. Features without checked implementation tasks are planned, not implemented.

## Task tracking and Definition of Done

Follow the [mandatory workflow in AGENTS.md](AGENTS.md#mandatory-task-tracking) for every task. Review this plan and the [Linear project](https://linear.app/graduate-project-ai-tutor/project/ai-tutor-for-data-structures-and-algorithms-c-and-c-e28293bbc677), find or create the issue after checking for duplicates, and record its ID, link, and **In Progress** status here before implementation. Keep the plan and issue aligned as work changes.

Completion requires a diff review, relevant checks, verified acceptance criteria, and updates to both this plan and the issue. Record implementation details, verification results, blockers, technical decisions, changes to the plan, unresolved issues, and next steps. If Linear is unavailable, record the exact pending updates here, report the failure, and reconcile both records when access returns. See the [Definition of Done](AGENTS.md#definition-of-done).

### Where the project is

2026-12-28 checkpoint. "Merged" below means the code is in `develop` with passing checks. Historical entries reflect the evidence and tracker access at the time. See the January 1 follow-up for current verification and Linear status.

**Works against the real API and our own Judge0, with made-up content on the team laptop:** the Range Sum lab in C and C++ (check, lesson, Run, Submit, diagnosis, hints, Progress, recommendations, reload), and both study rounds with the three AI steps.

**Still open**

- **Advisor:** consent texts, the two study tasks and the go decision ([GRA-48](https://linear.app/graduate-project-ai-tutor/issue/GRA-48), [GRA-14](https://linear.app/graduate-project-ai-tutor/issue/GRA-14)).
- **Content:** the reviewed private Range Sum pack ([GRA-34](https://linear.app/graduate-project-ai-tutor/issue/GRA-34)). Only a made-up pack was used in the browser.
- **Staging:** the V2 lab with a real account, Google sign-in and a phone ([GRA-13](https://linear.app/graduate-project-ai-tutor/issue/GRA-13), [GRA-16](https://linear.app/graduate-project-ai-tutor/issue/GRA-16), [GRA-24](https://linear.app/graduate-project-ai-tutor/issue/GRA-24)).
- **Accessibility:** a screen reader ([GRA-13](https://linear.app/graduate-project-ai-tutor/issue/GRA-13)).
- **Tracking:** Linear reads and comments are available again. The follow-up below records the issue updates and remaining checks.

#### Frontend follow-up verification · 2027-01-01

Fetched `develop` at `bc5dcb6`. [PR #50](https://github.com/labspace-graduation-project/lab-tutor-fe/pull/50) merged at `81b6de1` after all 96 Playwright tests passed. [CI on the merge commit](https://github.com/labspace-graduation-project/lab-tutor-fe/actions/runs/51968811423) passed and retained the report. [Current develop CI](https://github.com/labspace-graduation-project/lab-tutor-fe/actions/runs/52236420219) passed 150 tests and uploaded the report. [PR #31](https://github.com/labspace-graduation-project/lab-tutor-fe/pull/31) is closed. Today's Practice remains deferred.

- [ ] [GRA-30](https://linear.app/graduate-project-ai-tutor/issue/GRA-30) **In Progress** · Two focused tests passed twice in headed system Google Chrome with synthetic FastAPI responses. Each focused heading had the matching Thai hint as its accessible description, and Enter opened an earlier paid set and revealed its next step. Portable NVDA 2026.3.3 logged speech, with zero matches for the three fixture texts in either run. The January 1 rerun passed both headed Chrome checks with renderer accessibility enabled and document focus asserted at each hint. Portable NVDA recorded 234 speech entries with zero matches for the three hint texts or the Chrome window name. The Windows desktop and browser control hosts were unavailable, so Windows foreground focus and Speech Viewer contents remain unverified. Repeat with Chrome visibly in the foreground and confirm NVDA reads a known Chrome control before checking the hints. Staging omits `code_help_languages`. A release go decision and live model verification remain required.
- [ ] [GRA-13](https://linear.app/graduate-project-ai-tutor/issue/GRA-13) **In Progress** · The December team-laptop rehearsal used real FastAPI and Judge0 with synthetic content. This session confirmed staging FastAPI health, a guest 401 from `/me`, and a redirect from the staging frontend. The capability response lists `chat: false` and `qwen_cpp_pilot: false` and omits V2 practice and code help. Staging needs an authorized test account, V2 deployment and published Range Sum content to verify Google sign-in, judging and hints. The physical phone check is still open.
- [ ] [GRA-25](https://linear.app/graduate-project-ai-tutor/issue/GRA-25) **In Progress** · The December team-laptop rehearsal recorded Progress and recommendations with real judging and synthetic content. The retained Playwright evidence shows a queued Submit updating the solved count, history and Thai recommendation with fixture responses. Capture a before and after recommendation, with Thai reason, for the same authorized staging account after a real judged submission.
- [ ] [GRA-43](https://linear.app/graduate-project-ai-tutor/issue/GRA-43) **In Progress** · [Frontend PR #52](https://github.com/labspace-graduation-project/lab-tutor-fe/pull/52) and [backend PR #65](https://github.com/labspace-graduation-project/lab-tutor-be/pull/65) are merged. The December team-laptop rehearsal exercised both synthetic study rounds. On current `develop`, the study access-loss handler covers 403 and 404. The December 30 Chromium probe showed a hint 401 leaving the task and Submit visible. Linear records a local fix and six focused Chromium checks, and the separate expiry worktree has uncommitted changes. Review that fix once submitted. Authenticated staging checks for task delivery, judging, timer, budget and consent are still open.
- [ ] [GRA-51](https://linear.app/graduate-project-ai-tutor/issue/GRA-51) **In Progress** · Verified retained `playwright-report` uploads on PR #50 and current `develop`. Linear has the workflow verification and the CI links. Close when this plan record lands.

### Tracked changes

#### Keyboard focus on the study page · fix/study-focus

- [ ] **Merged** · 2026-12-28 · [GRA-43](https://linear.app/graduate-project-ai-tutor/issue/GRA-43). Focus stays in place after consent, Start, Submit and the end of a round, with the plain and the full editor in three browsers. After a consent it goes to the next text, not its button, so a double Enter never accepts an unread text. A second press never sends twice. [PR #60](https://github.com/labspace-graduation-project/lab-tutor-fe/pull/60). No screen reader was used. Linear not synchronized: its tools were unavailable.

#### Study page with keyboard and small screens · fix/study-keyboard-small-screen

- [ ] **Merged** · 2026-12-28. Scanned the consent, ready and open pages with axe at 1280 and 320 pixels and used the whole first round with the keyboard. Fixed sideways scrolling at 320 pixels and focus lost after each AI step. One scanner report on the copy button is a false alarm: its name contains the visible Thai word. No screen reader was used. Linear not synchronized: its tools were unavailable.

#### Study code after a closed browser · fix/study-draft-recovery

- [ ] **Merged** · 2026-12-28. Unsent study code is kept in the browser instead of the tab, so a crash or a closed window no longer loses it. It is removed when the round ends, on withdrawal, and when another participant opens `/study` on the same computer. Private windows still lose it. Linear not synchronized: its tools were unavailable.

#### Longer hint wait · feature/local-tutor

- [ ] **Merged** · 2026-12-27. The page waits up to 75 seconds for a first AI hint and says it can take a minute, because the study laptop needs up to 42 seconds for one. Type and lint checks passed; browser tests run in CI. Linear not synchronized: its tools were unavailable.

#### Consent texts · feature/study-notices

- [ ] **Merged** · 2026-12-27. `/study` shows the full text of each notice above its button, offers no button without a text, and warns that withdrawal deletes the study results. Needs the backend change on `feature/study-notices`. Demo texts only. Advisor-approved texts remain open. Linear not updated.

#### Frontend rehearsal · test/frontend-rehearsal

- [ ] [GRA-13](https://linear.app/graduate-project-ai-tutor/issue/GRA-13) **Merged** · Native 200% Chromium zoom passed in C and C++ with fixtures, including keyboard text editing, Run, Submit, lesson return and draft retention. Live QA remains open.
- [ ] [GRA-25](https://linear.app/graduate-project-ai-tutor/issue/GRA-25) **Merged** · Playwright verified a queued Submit through acceptance, updated solved count, history and a changed Thai recommendation. Live judging remains open.
- [ ] [GRA-30](https://linear.app/graduate-project-ai-tutor/issue/GRA-30) **Merged** · Linked each focused heading to its hint text. All three descriptions and keyboard access to earlier sets passed across engines. NVDA Speech Viewer returned empty text during two headed scenarios, so spoken output and live model checks remain open.
- [ ] [GRA-43](https://linear.app/graduate-project-ai-tutor/issue/GRA-43) **Merged** · Prepared seven synthetic responses and six browser scenarios against FastAPI study routes. JSON parsed. Judging, task delivery and budgets followed in PR #52 and backend PR #65.
- [ ] [GRA-51](https://linear.app/graduate-project-ai-tutor/issue/GRA-51) **Merged** · Updated checkout, setup-node and upload-artifact to v7. Verify report upload on GitHub.

Reviewed the diff and ran the production build, TypeScript and 96 Playwright checks across three engines. All passed. Unscoped ESLint reports 15 errors in local .agents skill scripts.

- [ ] [GRA-40](https://linear.app/graduate-project-ai-tutor/issue/GRA-40) **Merged** · Range Sum keyboard return on `fix/practice-editor-return`. Exiting the optional check or lesson reveals the editor and focuses the language selector. Reproduced focus loss in Chromium before the fix. Verified C and C++ draft and language retention at 320 px and desktop. Diff review, lint, typecheck, production build and all 66 mocked Playwright cases passed across Chromium, Firefox and WebKit. Reviewed with [PR #48](https://github.com/labspace-graduation-project/lab-tutor-fe/pull/48) against develop after #49. Live FastAPI verification with GRA-36 and published content remains pending.

- [ ] **Merged** · [GRA-30](https://linear.app/graduate-project-ai-tutor/issue/GRA-30) · Gated C++ help by capability with matching Submit ID, separate consent and prepared hints. Typecheck and ESLint on the affected files passed. Browser verification with a selected live model and release approval remain open.
  - 2026-12-26, branch `feature/code-help-steps`: `app/code-steps.tsx` shows the three backend steps one at a time for a failed C++ submission, keeps them readable while the student edits, and explains why help is unavailable. The chat panel is plain discussion again. Every paid set stays available, with earlier sets in a collapsed list. Production build and 39 Playwright checks passed in Chromium, Firefox and WebKit with a simulated API. Open: a real screen reader and a real model. Synced to GRA-30 after [PR #49](https://github.com/labspace-graduation-project/lab-tutor-fe/pull/49) merged.
  - Merged `develop` on 2026-12-26. The three-step panel replaces the chat-style C++ help from PR #45, and its two tests were updated. Production build and all 87 Playwright checks passed in three browsers with a simulated API.

- [x] **Figma verified** · [GRA-51](https://linear.app/graduate-project-ai-tutor/issue/GRA-51) · Match the shipped v1.1.0 frontend in a separate [Figma design file](https://www.figma.com/design/4KIv07DqVfZVyC3w0FOzDG). Verified nine editable desktop and mobile frames against release commit `50f9fb7`, including the landing page, catalog, public and offline workspaces, offline progress, and password sign-in. The cover is tagged v1.1.0 and Figma version `2434848511493007311` is saved. Public and offline sample data were used.

- [ ] [GRA-13](https://linear.app/graduate-project-ai-tutor/issue/GRA-13) **Merged** · Production build, typecheck, full lint, diff checks and nine new Playwright checks passed across Chromium, Firefox and WebKit. Fixtures covered all three prepared levels, explicit requests after a failed Submit, 503 retry, saved history, no editor context and C++ help quota at zero. Draft checks covered refresh, language and account isolation, cancellation and confirmed clearing. The documented staging service advertised chat and the Qwen pilot as disabled and omitted practice and code help. Live practice verification remains open.

#### Lab feedback and browser checks

Production build, typecheck and full lint passed. The first 36 checks passed locally and in CI. With C++ help included, 41 of 42 checks passed in parallel. One WebKit skill-check click timed out. All 14 WebKit checks passed when rerun in isolation.

- [ ] [GRA-13](https://linear.app/graduate-project-ai-tutor/issue/GRA-13) **Merged** · Added mobile tab arrow/Home/End navigation and focus checks. Run, Submit, results, lesson focus and reflow passed at 320 px and 640 px with 200% root text at 640 px. Actual browser zoom and assistive technology checks remain open.
- [ ] [GRA-16](https://linear.app/graduate-project-ai-tutor/issue/GRA-16) **Merged** · Desktop and phone-width session restoration, profile and logout passed with synthetic sessions. Staging redirects to Vercel authentication and the Vercel fetch of /api/v1/me returned 401. Live Google sign-in and real-device verification require an approved account.
- [ ] [GRA-30](https://linear.app/graduate-project-ai-tutor/issue/GRA-30) **Merged** · Included the approved capability-gated C++ help changes. Six Playwright checks passed across three engines covering consent, absence of the capability, 503 retry with the same request ID, and exhausted quota. Live model verification remains open.
- [ ] [GRA-40](https://linear.app/graduate-project-ai-tutor/issue/GRA-40) **Merged** · Added regression checks for skip, retry with the same request ID, lesson completion and draft preservation in both languages. All three browser engines passed with fixtures. Live verification requires reviewed content.
- [ ] [GRA-43](https://linear.app/graduate-project-ai-tutor/issue/GRA-43) **Merged** · Implemented gated labels for completed Submit results with matching lesson navigation. Verified Run suppression, disabled practice, absent diagnostics and mobile lesson focus using fixtures. Live backend integration and private study work remain open.

- [ ] **Merged** · [GRA-51](https://linear.app/graduate-project-ai-tutor/issue/GRA-51) · The Lab Tutor naming change from f50e9a8 uses one shared brand label and updates the browser titles. The diff check passed and no uses of the old name remain in the frontend. Review, browser checks, and integration are tracked in [PR #43](https://github.com/labspace-graduation-project/lab-tutor-fe/pull/43).

- [ ] **Merged** · [GRA-16](https://linear.app/graduate-project-ai-tutor/issue/GRA-16) · Add a signed-in student profile using the existing FastAPI account fields. Move password setup and Google linking to the profile and preserve their current availability rules. Implemented in [PR #42](https://github.com/labspace-graduation-project/lab-tutor-fe/pull/42). Production build, typecheck, scoped lint, diff checks, and 12 Playwright checks across Chromium, Firefox, and WebKit passed. [Browser CI](https://github.com/labspace-graduation-project/lab-tutor-fe/actions/runs/50577757586) passed. Fixture checks cover mobile keyboard navigation, guest visibility, missing account fields, and profile-only account controls. Review approved for integration into `develop`. Keep GRA-16 open for live Google and email account verification.

- [ ] **In Progress** · [GRA-24](https://linear.app/graduate-project-ai-tutor/issue/GRA-24) · Prepare frontend v1.1.0 as a demo release. Verify the version and browser checks, promote the redesign through a release PR to `main`, and prepare GitHub release notes. Package and lockfile versions match. Production build, typecheck, scoped lint, and diff checks passed. Live catalog, OAuth, judging, and student release readiness remain open under the existing deployment criteria.

- [x] [GRA-51](https://linear.app/graduate-project-ai-tutor/issue/GRA-51) **Verified** · UI/UX redesign and public landing page ([PR #37](https://github.com/labspace-graduation-project/lab-tutor-fe/pull/37), [decision 024](docs/024-ui-ux-redesign.md)). Merged into `develop` at `8ee104f` after the final PR review and passing browser checks. Live verification remains under GRA-13.
  - Built three-layer design token system (`app/globals.css`), balanced Thai+English typography, WCAG AA+ contrast, smooth transitions, skeleton loading, and `prefers-reduced-motion` support.
  - Added shared SVG icons (`app/icons.tsx`) and UI primitives (`app/ui.tsx`): `StatusBadge`, `DifficultyBadge`, `AttemptStepper`, `ExpandableLog` (collapsible dark logs with copy button), `ProgressBar`, `CardSkeleton`, `EmptyState`.
  - Built premium public landing page (`app/landing.tsx`) with sticky nav, hero with balanced Thai heading, interactive C/C++ coding & progressive hint preview, MVP vs upcoming V2 feature cards, 3-step workflow, CTA banner, and responsive footer.
  - Redesigned auth cards, topbar/sidebar/mobile bottom nav, course cards, problem list filters, progress KPI/topic bars/history badges, dual-pane coding workspace with mobile tabs, AI Tutor hints, chat bubbles, practice banner, and offline demo (`app/demo.tsx`).
  - Verification: `tsc --noEmit` passed, `npx eslint app` passed (0 errors, 0 warnings; pre-existing `.agents/skills/` scripts fail unscoped `npm run lint`), Playwright screenshots visually inspected across desktop (`1440×900`), tablet (`768×1024`), and mobile (`390×844`) with 0 page errors. Live backend/OAuth/Judge0 checks remain pending.
  - Follow-up verification: production build, typecheck, scoped ESLint and six Playwright tests passed locally across Chromium, Firefox and WebKit. All six passed on the [PR](https://github.com/labspace-graduation-project/lab-tutor-fe/actions/runs/50478353384) and on [merged develop](https://github.com/labspace-graduation-project/lab-tutor-fe/actions/runs/50478552151). Coverage includes progressive landing-preview hints and keyboard switching in the 320 px guest workspace with API fixtures. PR #31 remains deferred. GitHub Actions reported a Node 20 deprecation warning for the v4 actions.

- **Historical** [GRA-32](https://linear.app/graduate-project-ai-tutor/issue/GRA-32) · High · docs/v2-learning-cycle. Original documentation merged in backend #37 and frontend #30. Decisions 040 and 021 update the requirements, API, DBML, UI and Linear acceptance criteria. Documentation only. Checked local links, API JSON, Linear priority and dependency readback and PostgreSQL rendering of the DBML. Corrected the replacement and judging foreign keys. 30 isolated backend tests passed. Frontend lint, typecheck and clean build passed. Full database suite excluded because it runs migrations. Keep open for PR review and external diagram synchronization. No migration or runtime acceptance claimed.
  - 2026-12-17 · decision 022 (backend 042), branch `docs/v2-requirements-sync`: prepared V2 hints, Gemini discussion and fine-tuned code help, the advisor-approved A/B/C evaluation, provisional owners and sorting as the second skill. Updated v2-frontend.md, README, AGENTS.md and the tasks above. No application code.

- **v1.0.0 released** (2026-12-13): [frontend](https://github.com/labspace-graduation-project/lab-tutor-fe/releases/tag/v1.0.0) and [backend](https://github.com/labspace-graduation-project/lab-tutor-be/releases/tag/v1.0.0). Demo release; real-student items stay open.

- [ ] **In Progress** · [GRA-13](https://linear.app/graduate-project-ai-tutor/issue/GRA-13) · 2026-12-13 demo rehearsal. Staging runs backend 0e6636a and frontend 7dafd6f with `NEXT_PUBLIC_EMAIL_AUTH=off`; Arrays was reseeded once and `STAGING_SEED_ARRAYS` is false again. With a listed team account: compiler error, Run, Submit (4 of 4 hidden), saved hint, progress and recommendations worked on lab 1. Chat stays off. Not checked: a fresh Google sign-in after the redeploy, labs 2-5 on the judge, a phone or second device. This supersedes the earlier "set the variable on staging" next step.

- [ ] **Merged** · [GRA-13](https://linear.app/graduate-project-ai-tutor/issue/GRA-13) · Release-check fixes: a clear message when judging is refused, `NEXT_PUBLIC_EMAIL_AUTH=off` hides email features, and baseline security headers. Larger hidden cases are in the backend under [GRA-4](https://linear.app/graduate-project-ai-tutor/issue/GRA-4). Lint, typecheck, build and mock-API browser checks passed. Done: merged, the variable is set and staging was redeployed on 2026-12-13.

- [x] **Verified locally** · [GRA-16](https://linear.app/graduate-project-ai-tutor/issue/GRA-16) · Show a session status while restoring sign-in on refresh. Chromium passed delayed signed-in and signed-out responses and recovery after an API error. Lint, typecheck and build passed.

- [ ] **In Progress** · [GRA-24](https://linear.app/graduate-project-ai-tutor/issue/GRA-24) · Deployed the same-origin API route. Vercel returned the five live Render labs. Local Chromium passed session refresh with a fixture. Verify a real student session after refresh. See [staging notes](docs/016-v1-frontend.md).
- [ ] **Merged** · [GRA-30](https://linear.app/graduate-project-ai-tutor/issue/GRA-30) · Implemented Thai problem chat against backend decision 028. History, consent, quota and retry passed with browser fixtures. Verify against FastAPI when available, including saved history on a second device.
- [ ] **Merged** · [GRA-13](https://linear.app/graduate-project-ai-tutor/issue/GRA-13) · Lint, types, build and local Chromium checks passed. Verify live accounts, judging, progress and accessibility on staging before release. See [V1 verification](docs/016-v1-frontend.md).

- [ ] **Merged** · [GRA-27](https://linear.app/graduate-project-ai-tutor/issue/GRA-27/require-synchronized-planmd-and-linear-task-tracking) · Added mandatory task intake, synchronization, outage recovery, and completion rules to `AGENTS.md`, with links from this plan and the README. See the [workflow decision](docs/015-linear-task-tracking.md).
  - Verification passed for the diff review, local documentation links, `git diff --check`, lint, type checking, and the production build.
  - Next step is project-owner review and merge into `develop` so future sessions pick up the instructions.

### [GRA-40](https://linear.app/graduate-project-ai-tutor/issue/GRA-40) — February lab integration

Merged. The February agreement supersedes the earlier Today entry below. Reused the optional check and lesson components from PR #31 directly on signed-in published labs with the practice capability. The editor stays mounted in both languages. Typecheck, lint and production build passed. Edge at 320 px passed with synthetic API responses for keyboard entry, check retry with the same request ID, lesson completion, skip and capability gating. Live verification with reviewed private content remains pending.

### [GRA-43](https://linear.app/graduate-project-ai-tutor/issue/GRA-43) — Study workspace

2026-12-26 · Merged · Branch `feature/study-workspace`. Added the [`/study` page](docs/v2-frontend.md#dedicated-c-study-ui) with consent, both rounds, Run, Submit, Finish and results. Browser tests use simulated replies. It depends on the backend branch `feature/study-judging-routes`. The end-to-end run and study code help were done later. Open: approved consent texts and session limit. Linear was not connected, so the issue is not updated.

### Student navigation and progress

- [ ] [GRA-13](https://linear.app/graduate-project-ai-tutor/issue/GRA-13) **Merged** · Demo and live labs now share keyboard tabs. Verified focus, panel switching, 320 px reflow and polite result markup. Actual zoom and screen-reader output remain unverified.
- [ ] [GRA-17](https://linear.app/graduate-project-ai-tutor/issue/GRA-17) **Merged** · Catalog page and filters survive lab visits. Filters are labeled page-only and empty later pages offer Previous. Verified filtered page two on return.
- [ ] [GRA-25](https://linear.app/graduate-project-ai-tutor/issue/GRA-25) **Merged** · History and recommendations have Thai loading, retry and empty states. Verified independent retries and Previous from an empty history page.

`fix/student-navigation-and-progress` · Reviewed diff, lint, typecheck, production build and 51 Playwright cases passed across Chromium, Firefox and WebKit with mocked APIs. Merged [#46](https://github.com/labspace-graduation-project/lab-tutor-fe/pull/46) at `a3575e1` and [#47](https://github.com/labspace-graduation-project/lab-tutor-fe/pull/47) at `d4377b3` into `develop`. All 60 combined Playwright cases passed locally on the merged tree. Live FastAPI verification remains open.

## V2 plan

[GRA-32](https://linear.app/graduate-project-ai-tutor/issue/GRA-32) | **In Progress** | Branch `docs/february-v2-agreement`. This change synchronizes the confirmed scope and protocol. Implementation and advisor approvals remain open. Frontend PR #35 merged at 5e099a1 after documentation review and verification of the companion backend merge. It records the lab activities merged in PR #36, 320 px fixture verification, and pending live FastAPI validation.

See [Decision 023](docs/023-february-v2-agreement.md). Release the Thai Range Sum practice path for C and C++, with optional check and micro-lesson, three prepared hints, Submit diagnostics and V1 Progress. Sorting is stretch. Only approved C++ code help may run. Keep the C++ study separate from regular practice and reuse the editor and judge.

| Milestone | Proposed target | Exit criterion |
| --- | --- | --- |
| V2-A. Foundations | 2026-12-27 | Verify practice storage, validate Range Sum materials and private task access, size managed Judge0 and rehearse evaluation infrastructure |
| V2-B. Range Sum practice | 2027-01-10 | Verify the regular C and C++ lab flow with prepared hints, optional check and lesson, and safe Submit diagnostics |
| V2-C. Research preparation | 2027-01-17 | Prepare private study tasks, define admission and session contracts, validate scoring harness on development cases and prepare the advisor protocol |
| V2-D. Integration readiness | 2027-01-31 | Verify the study flow, provider boundaries and research integration against rehearsal cases. Sorting may start only if required work is on track |
| V2-E. Evaluation, pilot and report | 2027-02-28 | Complete A/B/C, record C++ code-help go/no-go, run the approved pilot if go, and report results and limitations |

| Work | Tracking and dependencies |
| --- | --- |
| Storage and private access | [GRA-33](https://linear.app/graduate-project-ai-tutor/issue/GRA-33) has merged migration 0013. Staging rollout is unverified. [GRA-35](https://linear.app/graduate-project-ai-tutor/issue/GRA-35) and [GRA-47](https://linear.app/graduate-project-ai-tutor/issue/GRA-47) cover private study admission and content validation. |
| Range Sum | [GRA-34](https://linear.app/graduate-project-ai-tutor/issue/GRA-34), [GRA-36](https://linear.app/graduate-project-ai-tutor/issue/GRA-36), [GRA-37](https://linear.app/graduate-project-ai-tutor/issue/GRA-37) and [GRA-41](https://linear.app/graduate-project-ai-tutor/issue/GRA-41) supply the content, check, lesson, Submit diagnoses and hints. [GRA-40](https://linear.app/graduate-project-ai-tutor/issue/GRA-40) integrates check and lesson into the lab. [GRA-43](https://linear.app/graduate-project-ai-tutor/issue/GRA-43) integrates diagnoses and the study workspace. Current frontend branch evidence uses fixtures. |
| Research and code help | [GRA-9](https://linear.app/graduate-project-ai-tutor/issue/GRA-9), [GRA-10](https://linear.app/graduate-project-ai-tutor/issue/GRA-10), [GRA-11](https://linear.app/graduate-project-ai-tutor/issue/GRA-11) and [GRA-12](https://linear.app/graduate-project-ai-tutor/issue/GRA-12) supply datasets, model selection, evaluation harness and hosting. [GRA-30](https://linear.app/graduate-project-ai-tutor/issue/GRA-30) and [GRA-39](https://linear.app/graduate-project-ai-tutor/issue/GRA-39) cover safe model context. The advisor approves scoring criteria before [GRA-42](https://linear.app/graduate-project-ai-tutor/issue/GRA-42) opens held-out cases. |
| Study and approvals | [GRA-14](https://linear.app/graduate-project-ai-tutor/issue/GRA-14) covers the two private sessions and recruitment. Its recruitment gate depends on [GRA-5](https://linear.app/graduate-project-ai-tutor/issue/GRA-5), [GRA-13](https://linear.app/graduate-project-ai-tutor/issue/GRA-13), [GRA-42](https://linear.app/graduate-project-ai-tutor/issue/GRA-42), [GRA-48](https://linear.app/graduate-project-ai-tutor/issue/GRA-48) and [GRA-50](https://linear.app/graduate-project-ai-tutor/issue/GRA-50). Prepare the workflow, rehearse timing and seek advisor approval before recruitment. [GRA-15](https://linear.app/graduate-project-ai-tutor/issue/GRA-15) reports study and pilot outcomes or the recorded no-go. |
| Stretch and deferred | [GRA-46](https://linear.app/graduate-project-ai-tutor/issue/GRA-46) is sorting stretch. [GRA-38](https://linear.app/graduate-project-ai-tutor/issue/GRA-38), [GRA-44](https://linear.app/graduate-project-ai-tutor/issue/GRA-44), [GRA-45](https://linear.app/graduate-project-ai-tutor/issue/GRA-45), [GRA-49](https://linear.app/graduate-project-ai-tutor/issue/GRA-49) and deferred portions of GRA-36/40/41/43/47 remain future work, outside February release and pilot gates. |

Verification for this documentation change: 149 repository links and anchors passed across both repositories. Frontend lint, typecheck and production build passed. Backend pytest reported 44 passed and 101 skipped, including database and live Judge0 checks. This verifies the documentation change and the available baseline checks. Dedicated study API, migrations, live study behavior and advisor approvals remain outside this change.

Open approvals and design work include the scored protocol and numerical thresholds, provider and retention decisions, the advisor-approved pilot protocol and task pair, and a rehearsed session limit. The dedicated study API and storage are merged. February dates other than the submission deadline are planning targets. Owner assignments remain provisional.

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
- [x] Verify real accepted, wrong, compile-error and time-limit attempts and a judge failure, and inspect the actual result payloads. Done on 2026-12-28 on the team laptop with our own Judge0. Queued, running and expired attempts were checked earlier in the backend ([lifecycle](https://github.com/labspace-graduation-project/lab-tutor-be/blob/develop/docs/015-judge0-browser-lifecycle-verified.md)).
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
- [x] Recheck the signed-in flow and verify recommendations after a real judged submission. Done on 2026-12-28 on the team laptop.
- **Milestone:** an authenticated student can request progressive help and see progress plus a useful next step.
- **Depends on:** backend auth, hint, progress, and recommendation contracts and policies.

## Phase 5 — Integration, accessibility, and release readiness (Weeks 10–12)

- [x] Verify the public course, problem list, and problem detail against live FastAPI, and walk through the offline lab demo. Both passed in Edge desktop and mobile viewport emulation.
- [ ] **Blocked:** Walk through the full signed-in student journey on the agreed desktop and mobile browsers. It passed on the team laptop with a password account on 2026-12-28. Still needed: staging, a Google test session and a phone.
- [ ] Complete screen-reader, contrast, and text-resizing checks on the supported browsers.
- [x] Review the frontend configuration, UI, and backend response definitions for private data. The browser uses the public API URL and Google client ID, visible outputs, and hidden pass/total counts. The judging worker keeps hidden cases server-side.
- [ ] **Blocked:** Inspect release logs on staging for hidden test data or private judge data. API responses with real judging held none on 2026-12-28.
- [x] Verify catalog retry and attempt recovery with browser test responses. The workspace resumed polling the same queued attempt after an error and rendered the final verdict only after receiving it.
- [x] Run the configured checks. On 2026-12-09, lint, TypeScript checking, and the production build passed. The production server returned HTTP 200 for the home page.
- [x] Document setup, backend configuration, known limitations, and demo steps.
- [ ] Agree hosting, production environment values, allowed origins, and the privacy/retention policy for submitted code.
- **Milestone:** stable end-to-end demo/release candidate with setup documentation and known limitations.
- **Depends on:** working backend environment, test account/data, resolved production origins, and completed MVP work.

## MVP and stretch work

### MVP checklist

Run, Submit, safe results, prepared hints and Progress were checked together on 2026-12-28 on the team laptop, not on staging.

- [ ] Thai-first responsive student experience.
- [ ] Google sign-in through FastAPI.
- [ ] Course/problem browsing by topic and difficulty, with completion status.
- [x] Problem description, constraints, examples, and starter code verified against the published development lab.
- [x] Monaco editor and C/C++ editing. Judge0 compiler standards remain a separate check.
- [x] Same-browser draft recovery and per-language draft deletion.
- [x] Separate visible-example Run and full-suite Submit flows.
- [x] Compile errors and safe test results; hidden test data stays private.
- [x] Optional help after failure and on-demand progressive tutor hints.
- [x] Progress for attempts, solved problems, hints, and topics.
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
- [x] **Team:** compiler messages are shown cleaned, and Judge0 compiles C17 and C++17 ([evidence](https://github.com/labspace-graduation-project/lab-tutor-be/blob/develop/docs/judge0-trial.md)).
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
