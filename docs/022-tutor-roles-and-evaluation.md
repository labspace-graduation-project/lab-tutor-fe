# 022 - Prepared hints, tutor roles, evaluation plan and second skill

- Date: 2026-12-17
- Type: Decision

## Summary

Mirrors backend [decision 042](https://github.com/labspace-graduation-project/lab-tutor-be/blob/develop/docs/042-tutor-roles-and-evaluation.md), which supersedes the conflicting parts of [021](021-learning-cycle.md). Everything stays planned.

- V2 hints are three prepared levels with no model call and no AI quota. The hint panel shows them one level at a time, on request, as in V1. There is no `hint_languages` capability and hints need no editor code.
- Chat: "ถามแนวคิด" goes to Gemini. "ถามเรื่องโค้ดของฉัน" goes to the fine-tuned main model (Qwen, Gemma or Llama, chosen by evaluation), offered only for a language in `code_help_languages`. The 10 AI replies per problem are for chat only.
- The advisor-approved evaluation (simulated students, tutors A/B/C, 50 buggy programs) replaces the 021 gates. It is backend and AI work.
- Owners are provisional; the team has not split the work.
- Sorting replaces Array Maximum as the second V2 skill.

## Context

The project summary of 2026-12-17 changed these requirements, and the owner chose it on each conflict with 021.

## Outcome / Next steps

[v2-frontend.md](v2-frontend.md), `PLAN.md`, `README.md` and `AGENTS.md` follow this record. Tracked by [GRA-32](https://linear.app/graduate-project-ai-tutor/issue/GRA-32). No application code changes.
