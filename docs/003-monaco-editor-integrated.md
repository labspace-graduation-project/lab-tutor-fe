# 003 - Integrate Monaco into the live lab workspace

- Date: 2026-12-09
- Type: Milestone

## Summary

The FastAPI-backed workspace now offers Monaco syntax highlighting for C and C++. It also offers a plain text editor and starts in that mode on touch devices.

## Context

The existing workspace used a text area. Monaco was an agreed MVP feature, and a plain text option preserves editing on touch devices and when the editor cannot load. Both editors use the same in-memory code for the selected language.

## Outcome / Next steps

An Edge browser check using sample API responses verified both starter languages, code editing, switching editors, keyboard exit, and the touch layout. Production browser support and draft recovery still need agreement. Live C17 and C++17 judging still depends on the configured Judge0 compilers and a published lab.
