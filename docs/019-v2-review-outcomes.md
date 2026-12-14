# 019 - V2 review outcomes for the frontend

- Date: 2026-12-14
- Type: Decision

## Summary

The project owner reviewed the V2 documents before merging. The full decision is backend [038](https://github.com/labspace-graduation-project/lab-tutor-be/blob/develop/docs/038-v2-review-outcomes.md); the rules are in the backend's `docs/v2-requirements.md`, and the frontend design is [v2-frontend.md](v2-frontend.md). [GRA-32](https://linear.app/graduate-project-ai-tutor/issue/GRA-32)

## Context

[018](018-v2-direction.md) recorded the first V2 direction. The review changed these frontend points.

| In 018 | Now |
| --- | --- |
| Hints stay as three prewritten levels | Three levels; Qwen writes C++ hints once it passes evaluation, prepared hints are the free fallback and cover C |
| Gemini answers discussion questions and Qwen helps with C++ code | "Discuss" sends no code; "my code" appears only for languages whose model passed |
| A detected mistake, "not sure" or "pending" result | Only detected misconceptions are returned, with no waiting state |
| Skill check before a lab | The check and lesson are optional |

New for the frontend: time-limited assessments, void and recovery attempts, guided practice, the awaiting-verification note and a consent notice.

## Outcome / Next steps

- Pem builds the frontend; Yoshi takes AI and backend; content is shared.
- The target is two skills, Range Sum Queries then Array Maximum.
- Open decisions are listed in the backend requirements. 018 is left unchanged.
