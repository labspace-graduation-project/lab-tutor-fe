# Lab Tutor V2 frontend design

- Status: **Planned.** Nothing here is built.
- Rules (single source of truth): [backend `docs/v2-requirements.md`](https://github.com/labspace-graduation-project/lab-tutor-be/blob/develop/docs/v2-requirements.md). Rule numbers R1–R33 and proposals P1–P8 refer to it.
- API: [backend `docs/v2-api.md`](https://github.com/labspace-graduation-project/lab-tutor-be/blob/develop/docs/v2-api.md). Do not call an endpoint or read a field that is not there.
- Decision: [018](018-v2-direction.md). Tracking: the V2 section of [PLAN.md](../PLAN.md#v2-plan).

## Boundaries (unchanged from V1)

- The browser talks only to FastAPI. Never Judge0, Gemini, Qwen or the database.
- Hints and AI help appear only when the student asks. A failed submission may offer help, never show it.
- The browser never receives hidden tests, probe inputs, check or lesson answers. Show only what the API returns.
- Thai interface, keyboard accessible, works at 320 px, status not shown by colour alone.

## Feature switch

Show V2 screens only when `GET /api/v1/tutor/capabilities` returns `practice: true`. Show the "my code" chat mode only when it returns `code_helper: true`. With both off, the V1 site is unchanged.

## Screens

| Screen | Where | Shows | API | Reuses |
| --- | --- | --- | --- | --- |
| ฝึกวันนี้ (Today's Practice) | New first item in the navigation, signed-in only | Up to 3 cards, each with a reason and one button | `GET /me/practice/today` | Card styles from progress |
| Skill check | Opened from a card or the skill list | One question at a time: code block, answer box, then correct or not with the explanation | `GET /skills/{id}/check`, `POST …/check/answers` | Code display from the problem page |
| Micro-lesson | After a wrong check answer, or offered after a detected mistake | Markdown lesson, one exercise, then "ไปทำแล็บ" | `GET /skills/{id}/lesson`, `POST …/lesson/complete` | — |
| Problem page (lab) | V1 page | V1 content plus the detected mistake label after a failed submission, mistake-specific hints, chat mode picker | V1 routes plus `mistake` on attempts and chat `mode` | Whole V1 workspace |
| Review and test-out | From a Today's Practice card | V1 editor, Run and Submit. No hint panel, no chat. A "จบการทดสอบ" button. | `GET /me/assessments`, `POST …/start`, `GET …/problems/{id}`, V1 `POST /runs` and `/submissions`, `POST …/finish` | V1 workspace with help hidden |
| Progress | V1 page, new section on top | Each skill's status and a link to the evidence attempt; then the mistake profile | `GET /me/skills`, `GET /me/skills/{id}/history`, `GET /me/mistakes` | V1 totals, history, recommendations below |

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

Mistake labels come from the API (`label`); do not hard-code them.

## Problem page changes

1. **Mistake result.** When `GET /submissions/{id}` returns `mistake.result: "detected"`, show `mistake.label` under the verdict with a button to the linked micro-lesson. Show nothing extra for `not_sure`, and a quiet "กำลังวิเคราะห์" for `pending`, then poll as V1 does.
2. **Hints.** Unchanged UI: three levels in order. The text may be a mistake-specific version; the frontend does not need to know. Once the code helper ships, hints no longer send `source_code`.
3. **Chat modes (P4).** Two choices above the input: "ถามแนวคิด" (`mode: "discuss"`, Gemini) and "ถามเรื่องโค้ดของฉัน" (`mode: "code"`, Qwen). Code mode sends the current editor code and is disabled for C while Qwen supports C++ only. One shared counter of remaining AI replies, as in V1.

## Review and test-out rules for the UI

- Hide the hint panel and the chat on assessment problems. The backend also refuses them (P3).
- Do not save assessment drafts under the lab's draft key; use the assessment problem's own ID (V1 drafts are per problem and language already).
- Leaving the page does not finish the assessment. Only the finish button or an accepted submission does.
- After finishing, show the result and the new skill status, then return to Today's Practice.

## Types to add to `app/api.ts` when building

```ts
type SkillStatus = "not_started" | "practising" | "solved_with_help" | "solved_review_pending"
  | "tested_out_review_pending" | "independent";
type Mistake = { skill_id: number; result: "detected" | "not_sure" | "pending"; code?: string; label?: string };
type PracticeItem = { kind: "review_due" | "continue_skill" | "guided_problem" | "start_skill" | "test_out_offer";
  skill_id: number; reason: string; assessment_id?: string; problem_id?: number };
```

Add `mistake?: Mistake` to `Attempt`, `practice?: boolean` and `code_helper?: boolean` to `TutorCapabilities`, and `mode?: "discuss" | "code"` to `ChatRequest`. Keep every existing field.

## Not in V2

Class rooms, instructor views, confidence ratings, badges, a course builder, other subjects.
