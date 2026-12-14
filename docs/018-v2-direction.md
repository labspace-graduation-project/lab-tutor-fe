# 018 - V2 direction for the frontend

- Date: 2026-12-14
- Type: Decision

## Summary

The project owner approved V2: a practice loop that checks days later, without in-app hints, whether a student can still use a skill. It starts with Range Sum Queries. The full decision is backend [037](https://github.com/labspace-graduation-project/lab-tutor-be/blob/develop/docs/037-v2-practice-loop.md); the frontend plan is [v2-frontend.md](v2-frontend.md). [GRA-32](https://linear.app/graduate-project-ai-tutor/issue/GRA-32)

## Context

V1.0.0 was released as a demo on 2026-12-13 ([017](017-v1-release.md)). For the frontend, V2 adds Today's Practice, skill checks, micro-lessons, review and test-out screens, skill status with evidence and a mistake profile. Hints stay as three prewritten levels. The chat gets two modes: Gemini for discussion and Qwen for the student's own C++ code.

## Outcome / Next steps

- V2 screens show only when FastAPI reports `practice: true`; V1 stays unchanged otherwise.
- Frontend issues: GRA-40, GRA-43, GRA-44 and the frontend part of GRA-45 (see [PLAN.md](../PLAN.md#v2-plan)).
- Thai status labels in `v2-frontend.md` are drafts for review with the content.
- Who builds the frontend work is not decided yet.
