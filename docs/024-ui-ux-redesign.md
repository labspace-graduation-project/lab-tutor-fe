# 024 — Comprehensive UI/UX Redesign and Public Landing Page

**Date:** 2026-12-19
**Branch:** `feature/ui-ux-redesign`

## Summary

Completed a comprehensive UI/UX redesign of the Lab Tutor (`Lab Tutor`) frontend to establish a modern, cohesive, Thai-and-English-readable educational SaaS design system while preserving all existing FastAPI integrations, authentication flows, draft recovery, progressive hints, chat consent, and V2 practice capabilities.

## Key Changes

1. **Design Token System (`app/globals.css`, `app/layout.tsx`)**
   - Built a three-layer CSS variable token system (primitive → semantic → component) centered on the existing emerald-teal brand identity (`#0d7a64`), cool slate-sage neutrals, and WCAG AA+ verified ink contrast.
   - Upgraded typography to balanced Thai + English font stacks (`Noto Sans Thai`, `IBM Plex Sans Thai`, `Leelawadee UI`, `Inter`, system fallbacks) with `15px` body text, `1.65–1.75` line-height, and minimum `12.5px–13px` labels.
   - Added subtle GPU-friendly transitions, skeleton shimmer loading, view entrance animations, `text-wrap: balance` for Thai headings, and full `@media (prefers-reduced-motion: reduce)` support.

2. **Shared UI Primitives & SVG Icons (`app/icons.tsx`, `app/ui.tsx`)**
   - Replaced Unicode glyph icons with crisp inline SVG icons (Lucide-style).
   - Added reusable `StatusBadge`, `DifficultyBadge`, `AttemptStepper`, `ExpandableLog` (collapsible dark-surface logs with copy button), `ProgressBar`, `Skeleton` / `CardSkeleton`, and `EmptyState`.
   - Upgraded `ApiNotice` (`app/api-ui.tsx`) with semantic tones (`info`, `warning`, `error`), clear Thai titles, icons, and retry buttons.

3. **Public Landing Page & Auth Experience (`app/landing.tsx`, `app/page.tsx`, `app/password-form.tsx`, `app/password-reset.tsx`, `app/google-link.tsx`, `app/reset-password/page.tsx`)**
   - Added a public landing page for unauthenticated visitors with sticky navigation, hero section, **interactive coding & progressive hint preview** (language switch C/C++, simulated queue → accepted run, 3-step hint reveal), feature cards clearly separating available MVP features from upcoming `แผน V2 · เร็วๆ นี้` roadmap items, 3-step workflow section, bottom CTA banner, and responsive footer.
   - Consolidated authentication into a polished centered card preserving Google Sign-In, password login, registration (gated by `emailAuth`), forgot/reset password, and account linking.
   - Kept the session-loading screen fast and non-blocking so guests can immediately browse courses or open the offline demo.

4. **Courses, Problem List & Progress (`app/student-pages.tsx`, `app/navigation.tsx`)**
   - Upgraded navigation with SVG icons, sticky glassmorphic topbar with user avatar chip, and `44px+` touch-target mobile bottom tab bar.
   - Redesigned courses as clean interactive cards, problem lists with styled filter bars and solved indicators, and progress dashboards with KPI cards, animated topic progress bars, attempt history status badges, and recommendation cards.

5. **Coding Workspace, Statuses, Logs & AI Tutor (`app/workspace.tsx`, `app/code-editor.tsx`, `app/tutor-chat.tsx`, `app/practice.tsx`, `app/demo.tsx`)**
   - Built a clean dual-pane workspace with a mobile tab switcher (`โจทย์และคำใบ้` / `โค้ดและผลตรวจ`), structured input/output example cards, integrated editor toolbar (language, Monaco/plain-text toggle, draft delete), and consolidated footer with live draft status and primary/secondary Run & Submit actions.
   - Added real-time `AttemptStepper` (ส่งเข้าคิว → กำลังตรวจ → สรุปผล/มีข้อสังเกต), human-readable Thai status guidance, collapsible compiler output logs with copy button, and safe hidden-test aggregate summaries.
   - Elevated AI Hint card with 3-step progress dots, modern chat bubble log with quota pill and consent card, and inviting optional V2 practice banner (`เช็กทักษะ` / `บทเรียนสั้น`).
   - Updated the offline demo (`app/demo.tsx`) to match the exact redesigned design system.

## Verification

- Run `npx playwright install` once and `npx playwright test` to check the production build in Chromium, Firefox, and WebKit. The suite starts Lab Tutor locally and uses synthetic API responses to verify progressive hints on the landing page and keyboard switching between the problem and editor at 320 px.
- GitHub Actions runs the same suite on pull requests targeting `develop` or `main` and on pushes to those branches.

- `npm run typecheck`: passed (`tsc --noEmit`, exit 0).
- `npx eslint app`: passed (0 errors, 0 warnings). Note: pre-existing scripts under `.agents/skills/` still trigger `@typescript-eslint/no-require-imports` when running unscoped `npm run lint`.
- `npm run build`: verified (see `PLAN.md` for final exit code).
- Playwright visual & functional review against `http://localhost:3000` with mocked API responses across desktop (`1440×900`), tablet (`768×1024`), and mobile (`390×844`): verified landing page, interactive preview, auth view, course cards, problem list, progress dashboard, coding workspace (compile error + accepted + expandable log + hidden test summary + hint progression), and mobile tab switching with `0` page errors.

## Known Limitations / Pending

- Live end-to-end verification against FastAPI, real Google OAuth, and Judge0 remains pending in the staging environment (tracked under existing issues).
- Tracking: [GRA-51](https://linear.app/graduate-project-ai-tutor/issue/GRA-51).
