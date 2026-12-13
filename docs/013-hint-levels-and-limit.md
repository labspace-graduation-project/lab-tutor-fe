# 013 - Hint levels and per-problem hint limit

- Date: 2026-12-11
- Type: Decision

## Summary

Hints have three levels: a nudge, a direction, and detailed guidance that avoids full code. Each student gets at most 10 hint requests per problem. Each request reveals the next level only when the student asks.

## Context

The README described a 10-hint budget as planned while the UI and checklist said "three hints", which mixed levels with the total limit. The project owner supplied the hint specification on 2026-12-11. The backend already limits `level` to 1–3 and returns HTTP 429 when the quota is exhausted.

## Outcome / Next steps

The frontend shows the remaining count when the backend returns `quota_remaining`. Verified against the API and PostgreSQL with a stubbed Qwen model: authored and fallback hints omit it and spend no AI quota; a successful C++ AI hint spends one slot even for a level already requested; a failed AI request spends nothing. Switching problems, reloading or switching language resets the next request to level 1, which can spend quota on a repeated level. Resolved on 2026-12-13: hint history is loaded from FastAPI per account and problem, so it survives closing the tab and follows the student to other devices. This replaces the earlier `sessionStorage` copy and needs the backend history endpoint; with an older backend, hints restart at level 1 after a reload. C++ pilot requests send a `request_id` so a retry does not spend a second slot.
