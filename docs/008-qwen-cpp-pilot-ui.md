# 008 - Qwen C++ pilot in the editor

- Date: 2026-12-10
- Type: Milestone

## Summary

The editor detects whether FastAPI has enabled the local C++ pilot. A student-triggered hint request includes the current editor code and can reference a completed attempt for the exact code in the editor.

## Context

The pilot uses three levels and displays the remaining code-hint quota after a successful reply. The backend verifies that referenced feedback belongs to the same user, problem, and source before including the visible results.

## Outcome / Next steps

A model failure displays “AI hint unavailable. Please try again.” and leaves the current level available for retry. The C editor uses the existing hint flow. Enable the pilot through the [backend agreement and setup](https://github.com/labspace-graduation-project/lab-tutor-be/blob/feature/qwen-cpp-hint-pilot/docs/013-local-qwen-cpp-pilot.md) when reviewing the paired changes.
