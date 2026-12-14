# Lab Tutor V2 frontend design

- Status: **In progress.** GRA-40 implements the capability-gated Today’s Practice, optional check and micro-lesson screens. Verification uses API fixtures pending GRA-36 and GRA-38. Assessment, guided practice and test-out cards await their respective workspaces. See [PLAN.md](../PLAN.md#v2-plan) for delivery status.
- Rules (single source of truth): [backend `docs/v2-requirements.md`](https://github.com/labspace-graduation-project/lab-tutor-be/blob/develop/docs/v2-requirements.md). Rule numbers R1–R48 and details P1–P8 refer to it.
- API: [backend `docs/v2-api.md`](https://github.com/labspace-graduation-project/lab-tutor-be/blob/develop/docs/v2-api.md). Do not call an endpoint or read a field that is not there.
- Decisions: [018](018-v2-direction.md), revised by [019](019-v2-review-outcomes.md) and [020](020-v2-final-review.md). Tracking: the V2 section of [PLAN.md](../PLAN.md#v2-plan).

## Boundaries

- The browser talks only to FastAPI. Never Judge0, Gemini, Qwen or the database.
- Hints and AI help appear only when the student asks. A failed submission may offer help, never show it.
- The browser never receives hidden tests, diagnostic patterns, check or lesson answers. Show only what the API returns.
- Before a student first runs code or asks for AI help, show a consent notice naming the providers that receive their code (Judge0, Gemini, Modal). The pilot is for adults only (R47).
- Thai interface, keyboard accessible, works at 320 px, status not shown by colour alone.

## Feature switch

Show V2 screens only when `GET /api/v1/tutor/capabilities` returns `practice: true`. With it off, the V1 site is unchanged.

| Capability | Controls |
| --- | --- |
| `qwen_hints` | With C++, hint requests send the editor code |
| `chat` | The "discuss" chat mode |
| `code_help_languages` | The "my code" chat mode, only for a listed language |

Show the chat panel when `chat` is true or `code_help_languages` is not empty.

## Screens

| Screen | Where | Shows | API | Reuses |
| --- | --- | --- | --- | --- |
| ฝึกวันนี้ (Today's Practice) | New first item in the navigation, signed-in only | Up to 3 cards, each with a reason and one button, including "resume" for an open assessment | `GET /me/practice/today` | Card styles from progress |
| Skill check (optional) | Offered from a card or the skill list; can be skipped | Two or three questions, one at a time, then a recommendation: lab or lesson | `GET /skills/{id}/check`, `POST …/check/answers` | Code display from the problem page |
| Micro-lesson | Recommended after a wrong check answer, or offered after a detection; can be skipped | Markdown lesson, one exercise, then "ไปทำแล็บ" | `GET /skills/{id}/lesson`, `POST …/lesson/complete` | — |
| Problem page (lab) | V1 page | V1 content plus detected misconceptions, hints and chat modes | V1 routes plus `diagnostics` on attempts and chat `mode` | Whole V1 workspace |
| Guided practice | From a card or the skill list when `guided_available` | V1 workspace with hints and chat | `GET /me/skills/{id}/guided`, V1 `POST /runs` and `/submissions` | V1 workspace |
| Review and test-out | From a Today's Practice card | V1 editor, Run and Submit, time left, a "จบการทดสอบ" button. No hints, chat or lessons | `GET /me/assessments`, `POST …/start`, `GET …/problems/{id}`, V1 `POST /runs` and `/submissions`, `POST …/finish` | V1 workspace with help hidden |
| Progress | V1 page, new section on top | Each skill's status and evidence summary (no source code); a Test Out button while offered; "awaiting independent verification" and provisional notes; mistake profile with every core misconception | `GET /me/skills`, `GET /me/skills/{id}/history`, `GET /me/mistakes` | V1 totals, history, recommendations below |

Before starting a test-out or check, say what it affects: answering a check question starts the skill, so the test-out is no longer offered (R42).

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
2. **Hints.** Same UI: three levels in order. The server decides whether the text is from Qwen or prepared, and returns prepared hints even when the AI replies are used up. With `qwen_hints`, send `source_code` for C++.
3. **Chat modes (P4).** "ถามแนวคิด" (`mode: "discuss"`) sends no code. "ถามเรื่องโค้ดของฉัน" (`mode: "code"`) sends the current editor code and is offered only for a language in `code_help_languages`. Both share one history and one counter of remaining AI replies.
4. **Open assessment on this skill.** Hint, chat and lesson requests return `409`. Say that help is paused until the assessment closes, and link to it.

## Review and test-out rules for the UI

- Show the time left from `expires_at`. The server decides expiry; reloading or signing out does not reset it.
- Leaving the page does not finish the assessment. It closes when all its problems are accepted (every one, for a test-out, which may have more than two), when the student finishes, or at expiry.
- A submission sent in time can still be judging after the end. Keep showing the assessment as open until the server closes it.
- For `void`, say that it was a system problem, not a failure, and that a replacement follows. Label a recovery attempt (`recovery: true`).
- Do not save assessment drafts under the lab's draft key; V1 drafts are already per problem and language.
- In submission history, do not link a `practice_only` problem to the public problem page.
- After finishing, show the result and the new skill status, then return to Today's Practice.

## Types to add to `app/api.ts` when building

```ts
type SkillStatus = "not_started" | "practising" | "solved_with_help" | "solved_review_pending"
  | "tested_out_review_pending" | "independent";
type Diagnostic = { skill_id: number; code: string; label: string };
type MistakeState = "not_assessed" | "active" | "awaiting_verification" | "cleared";
type AssessmentState = "scheduled" | "due" | "open" | "passed" | "failed" | "void";
type PracticeItem = { kind: "resume_assessment" | "review_due" | "guided_problem" | "continue_skill"
  | "start_skill" | "test_out_offer"; skill_id: number; reason: string; assessment_id?: string; problem_id?: number };
```

Add `diagnostics?: Diagnostic[]` to `Attempt`, `practice_only?: boolean` to `AttemptSummary`, `practice?: boolean`, `qwen_hints?: boolean` and `code_help_languages?: Language[]` to `TutorCapabilities`, and `mode?: "discuss" | "code"` to `ChatRequest`. Keep every existing field.

## Not in V2

Class rooms, instructor views, confidence ratings, badges, a course builder, other subjects, break your own code, locked prerequisites.
