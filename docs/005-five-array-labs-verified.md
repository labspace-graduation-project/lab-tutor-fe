# 005 - Verify the five development Arrays labs

- Date: 2026-12-10
- Type: Milestone

## Summary

The frontend displayed all five published Arrays labs from live FastAPI. Browser tests exercised Run and Submit for all five in both C and C++ using sample judging responses.

## Context

The original verification covered only the maximum-value lab. The catalog and workspace use the selected problem's API data, so the same screens handle the expanded catalog. Each problem displayed two public examples and supplied both starter languages.

## Outcome / Next steps

On Edge desktop and a touch-emulated mobile viewport, the browser checks verified the submitted problem ID, language, and edited source, then checked queued and running statuses, accepted results, compile-error status, and hidden pass/total counts. The live API rejected signed-out Run and Submit with HTTP 401. The signed-in execution check still needs an authorized test account, the local Judge0 endpoint and language IDs, and a running worker.
