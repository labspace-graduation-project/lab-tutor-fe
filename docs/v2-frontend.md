# Lab Tutor V2 frontend design

- Status: **In progress.** GRA-40 implements the capability-gated Today’s Practice, optional check and micro-lesson screens. Verification uses API fixtures pending GRA-36 and GRA-38. Assessment, guided practice and test-out cards await their respective workspaces. See [PLAN.md](../PLAN.md#v2-plan) for delivery status.
- Rules (single source of truth): [backend `docs/v2-requirements.md`](https://github.com/labspace-graduation-project/lab-tutor-be/blob/develop/docs/v2-requirements.md). Rule numbers R1–R48 and details P1–P8 refer to it.
- API: [backend `docs/v2-api.md`](https://github.com/labspace-graduation-project/lab-tutor-be/blob/develop/docs/v2-api.md). Do not call an endpoint or read a field that is not there.
- [Decision 021](021-learning-cycle.md) updates decisions 018–020. See [PLAN.md](../PLAN.md#v2-plan). Diagnose → Learn → Guided Practice → Independent Assessment → Delayed Review → Adapt. These are optional learning paths where allowed, never a new prerequisite.

## Boundaries

- The browser talks only to FastAPI. Never Judge0, Gemini, Qwen or the database.
- Hints and AI help appear only when the student asks. A failed submission may offer help, never show it.
- The browser never receives hidden tests, diagnostic patterns, check or lesson answers. Show only what the API returns.
- Store student, type, version, accepted and withdrawn timestamps on backend. Current terms, privacy acknowledgement and research consent required for adults in pilot. Withdrawal of any required item stops pilot activity. AI training independent and optional, no training authorized by this change. Fetch `GET /me/consents` on sign-in and changes. Display actual providers and versions in Thai before participation. Provide distinct affirmative controls, history and withdrawal via `POST /me/consents` and `POST /me/consents/{id}/withdraw`. Never preselect training. Refresh after 403 or stale-version 409. Keep withdrawal accessible even with practice off. The V1 checkbox cannot authorize pilot activity.
- Never surface private content via direct links, search or cached results. Clear private views when disabled, signed out or authorization changes. Preserve server progress and V1 functionality. Backend enforces permissions.
- Thai interface, keyboard accessible, works at 320 px, status not shown by colour alone.

## Feature switch

Show V2 screens only when `GET /api/v1/tutor/capabilities` returns `practice: true`. With it off, the V1 site is unchanged.

| Capability | Controls |
| --- | --- |
| `hint_languages` | Send editor context only for the selected eligible language on an explicit hint request. |
| `chat` | The "discuss" chat mode |
| `code_help_languages` | The "my code" chat mode, only for a listed language |

Show the chat panel when `chat` is true or `code_help_languages` is not empty.

## Screens

| Screen | Where | Shows | API | Reuses |
| --- | --- | --- | --- | --- |
| ฝึกวันนี้ (Today's Practice) | New first item in the navigation, signed-in only | Up to 3 cards, each with a reason and one button, including "resume" for an open assessment | `GET /me/practice/today` | Card styles from progress |
| Skill check (optional) | Offered from a card or the skill list; can be skipped | Two or three questions, one at a time, then a recommendation: lab or lesson | `GET /skills/{id}/check`, `POST …/check/answers` | Code display from the problem page |
| Micro-lessons | After a wrong answer or detection, skippable | Ordered `lessons` with objective, worked example and exercise | `GET /skills/{id}/lesson`, `POST …/lesson/complete` | Safe Markdown |
| Problem page (lab) | V1 page | V1 content plus detected misconceptions, hints and chat modes | V1 routes plus `diagnostics` on attempts and chat `mode` | Whole V1 workspace |
| Guided practice | From a card or the skill list when `guided_available` | V1 workspace with hints and chat | `GET /me/skills/{id}/guided`, V1 `POST /runs` and `/submissions` | V1 workspace |
| Review and test-out | From a Today's Practice card | V1 editor, Run and Submit, time left, a "จบการทดสอบ" button. No hints, chat or lessons | `GET /me/assessments`, `POST …/start`, `GET …/problems/{id}`, V1 `POST /runs` and `/submissions`, `POST …/finish` | V1 workspace with help hidden |
| Progress | V1 page, new section on top | Each skill's status and evidence summary (no source code); a Test Out button while offered; "awaiting independent verification" and provisional notes; mistake profile with every core misconception | `GET /me/skills`, `GET /me/skills/{id}/history`, `GET /me/mistakes` | V1 totals, history, recommendations below |

Explain that answering a check or completing the first lesson starts the skill and closes the normal test-out offer. Each skippable lesson targets 3–5 minutes and 2,500 Thai characters excluding code (soft guidance only). One objective, ≥1 worked example and one retrieval exercise. Split complex topics into ordered lessons. No timer or assessment solutions. Never render raw HTML. Do not link private items to public problem pages.

## Status labels

The API sends codes (R19). Draft Thai labels, to be reviewed with the content (GRA-34):

| Code | English | Draft Thai |
| --- | --- | --- |
| `not_started` | Not started | ยังไม่เริ่ม |
| `practising` | Practising | กำลังฝึก |
| `solved_with_help` | Solved with help | ทำได้เมื่อมีตัวช่วย |
| `solved_review_pending` | Solved, review pending | ทำได้แล้ว รอทบทวน |
| `tested_out_review_pending` | Tested out, review pending | ข้ามด้วยแบบทดสอบ รอทบทวน |
| `independent` | Solved without in-app hints | ทำได้เองโดยไม่ใช้คำใบ้ |
| `awaiting_verification: true` (a note, not a status) | Awaiting independent verification | รอการตรวจสอบโดยไม่ใช้ตัวช่วย |

A `provisional: true` status is shown as "ทำได้เองโดยไม่ใช้คำใบ้ (รอยืนยัน)" (draft). Misconception labels come from the API (`label`); do not hard-code them. Mistake profile states are `not_assessed`, `active`, `awaiting_verification` and `cleared`, shown in text and not by colour alone.

## Problem page changes

1. **Misconceptions.** `diagnostics` on a finished submission lists only detected misconceptions. Show each `label` under the verdict with a button to its lesson. Show nothing when the list is empty. There is no waiting state and no extra polling.
2. **Hints.** All three V2 levels are Qwen-only for separately qualified C and C++. One controlled regeneration on validation failure. Share 10 delivered AI replies per student/problem. Return 429 for exhausted quota or 503 for unavailable/unreliable output. No prepared fallback, charge or advancement on error. Practice continues. Submit level, language, source and request UUID. Only advance after delivery. Do not automatically resubmit. Allow for the 60-second server budget. Offer the relevant lesson before level 2. Keep failed attempts out of history.
3. **Chat modes (P4).** "ถามแนวคิด" (`mode: "discuss"`) sends no code. "ถามเรื่องโค้ดของฉัน" (`mode: "code"`) sends the current editor code and is offered only for a language in `code_help_languages`. Both share one history and one counter of remaining AI replies.
4. **Open assessment on this skill.** Hint, chat and lesson requests return `409`. Say that help is paused until the assessment closes, and link to it.

## Review and test-out rules for the UI

- Show the time left from `expires_at`. The server decides expiry; reloading or signing out does not reset it.
- Leaving the page does not finish the assessment. It closes when all its problems are accepted (every one, for a test-out, which may have more than two), when the student finishes, or at expiry.
- A submission sent in time can still be judging after the end. Keep showing the assessment as open until the server closes it.
- First valid lab acceptance or passed test-out starts configurable 72h default. Keep overdue available. Fixed 48h retry and one 72h provisional follow-up. Use unseen same-skill problems only. Keep original due date for invalid reviews, immediately available if due. Preserve void reasons, attempts and unique links. Wait when exhausted. Invalid qualifying evidence requires a valid replacement pass and fresh interval. Use server due_at, never a client clock to grant access. Distinguish void_reason from failure. Show pending_reason and replaces_id without disclosing future problems. A suspended review may have no due date. Do not offer a start while pending. Keep completed test-out items accepted without reopening them. No same-problem retry after void.
- Only a dedicated guided assignment has guidance. No hint, discussion, code help, help history, lesson or diagnostic access for any problem of a skill under assessment. Never expose a date-shift control.
- Do not save assessment drafts under the lab's draft key; V1 drafts are already per problem and language.
- In submission history, do not link a `practice_only` problem to the public problem page.
- After finishing, show the result and the new skill status, then return to Today's Practice.

## Types to add to `app/api.ts` when building

```ts
type SkillStatus = "not_started" | "practising" | "solved_with_help" | "solved_review_pending"
  | "tested_out_review_pending" | "independent";
type Diagnostic = { skill_id: number; code: string; label: string };
type MistakeState = "not_assessed" | "active" | "awaiting_verification" | "cleared";
type AssessmentState = "scheduled" | "due" | "pending_replacement" | "open" | "passed" | "failed" | "void";
type PracticeItem = { kind: "resume_assessment" | "review_due" | "guided_problem" | "continue_skill"
  | "start_skill" | "test_out_offer"; skill_id: number; reason: string; assessment_id?: string; problem_id?: number };
```

Add `diagnostics?: Diagnostic[]` to `Attempt`, `practice_only?: boolean` to `AttemptSummary`, `practice?: boolean`, `hint_languages?: Language[]` and `code_help_languages?: Language[]` to `TutorCapabilities`, and `mode?: "discuss" | "code"` to `ChatRequest`. Keep V1 fields for V1 only.

## Not in V2

Class rooms, instructor views, confidence ratings, badges, a course builder, other subjects, break your own code, locked prerequisites.
