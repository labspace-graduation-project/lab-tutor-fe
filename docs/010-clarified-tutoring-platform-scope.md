# 010 - Clarify tutoring platform product scope

- Date: 2026-12-11
- Type: Decision

## Summary

The product is a tutoring platform, not a school administration or class-management system. The long-term platform should support subject-specific learning paths, lessons, practice activities, projects, tutoring, evaluation, and learner progress.

## Context

Subjects may need different activity and evaluation types. DSA may evaluate code against visible and hidden tests; Flutter development may use behavior checks, UI tests, or screen comparisons; other subjects may use practice, projects, quizzes, or rubrics. Shared experiences may eventually include subject selection, tutor conversations, progress and history, overall learner levels, topic skill levels, badges, and explainable next-step recommendations.

## Outcome / Next steps

Keep the current MVP focused on DSA labs using C/C++, progressive hints, and basic progress. Distinguish overall learner level from topic skill level. Badges should recognize meaningful learning achievements rather than clicks or time spent. Multi-subject experiences, Flutter evaluation, levels, and badges remain future work until implemented and verified. The frontend must send authentication, saved progress, tutor, and evaluation requests through FastAPI; it must not connect directly to databases, Judge0, or model APIs, or expose secrets or hidden tests.

Update frontend product documentation to preserve the distinction between product vision, MVP scope, implemented and verified features, and planned or undecided work.
