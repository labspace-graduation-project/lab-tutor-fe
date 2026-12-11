# 012 - Restore signed-in code drafts

- Date: 2026-12-11
- Type: Milestone

## Summary

The workspace saves edits in the current browser for signed-in students and restores them by account, problem, and language. Students can clear a single draft and restore its starter code.

## Context

The [retention agreement](011-draft-retention.md) calls for preserving code through refresh, closing a tab, and sign-out. Browser storage lets students recover work during a return visit on the same browser profile.

## Outcome / Next steps

Browser checks with fixture accounts covered draft recovery, guest and account isolation, separate problem and language drafts, clearing, and unavailable storage. Guest edits remain in memory. Drafts have no automatic expiration in this implementation. Additional shared-device controls and cross-device sync remain open.
