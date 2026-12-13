# 009 - Verify signed-in tutor and progress

- Date: 2026-12-11
- Type: Milestone

## Summary

A signed-in Edge session requested levels 1–3 of the maximum-value lab's authored Thai hints and all three fallback levels on a separate test lab. Overall and Arrays hint counts increased from 0 to 3 to 6. The progress page displayed three recommendations with reasons, and opening a recommendation navigated to the correct lab.

## Context

The check used frontend pilot commit `8a6dc58` with C selected and real FastAPI and PostgreSQL in an isolated test schema. A disposable account signed in through the ordinary password endpoint from the browser, and the real session persisted across reload. The test lab had no authored hints so the backend served its fallback. Hint requests sent the level and language, and each required a separate click.

## Outcome / Next steps

- Reviewed the 15 authored Thai hints in the five Arrays seed problems. They generally progress from a question to an approach to a check, without giving full code or revealing private test values. Consider strengthening the final reverse-array hint by asking students to check that their last access is at index 0 before checking output spacing.
- The three generic fallback levels are safe for release content review. They progress from tracing a public example to tracking state to locating the first mismatch. They currently appear in English, so translate them in FastAPI before Thai release. For level 3, clarify that students can try the smallest valid input and compare their tracked values to a manual trace step by step.
- Recommendation reasons also appear in English. Translate the backend templates for easier practice, similar practice after a failed attempt, revisiting a problem, and building on a solved topic.
- Retest after the pilot is merged into develop. This check verified the new-student recommendations and hint-count changes. Recommendation changes after accepted or failed judging and C++ model-generated hints were outside this check.
