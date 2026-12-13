# 016 — V1 frontend verification

2026-12-13 · [GRA-24](https://linear.app/graduate-project-ai-tutor/issue/GRA-24) · [GRA-30](https://linear.app/graduate-project-ai-tutor/issue/GRA-30) · [GRA-13](https://linear.app/graduate-project-ai-tutor/issue/GRA-13)

## Local results

Lint, TypeScript and the production build passed. Playwright drove that build in Chromium at 1366 × 800 and 320 × 800 with simulated Google and FastAPI responses. The narrow viewport used touch input.

- Password login, reset request and completion, Google linking, course and problem navigation, saved hint rendering, separate example run and full submission, compiler feedback, progress and a recommendation reason passed.
- Chat stayed hidden when disabled. Signed-out students saw a sign-in action. The history retry, consent gate, consent after reload, keyboard send, 503 retry with the same request ID, remaining count, zero budget, 401 and 429 recovery passed. The test with 6,001 characters omitted source code.
- At twice the computed text size, the measured header, navigation, problem pane, chat and editor controls had no horizontal overflow. Keyboard checks covered the chat checkbox, textarea and send action. Full keyboard, screen reader and contrast review remain open.

## Staging and release checklist

[Staging frontend](https://lab-tutor-fe-yoshi4489s-projects.vercel.app) · The first build defaulted to production and was canceled before completion. Staging reached READY. Vercel access is required for the preview. The deployed client bundle includes the public Google client ID.

Vercel access was restored on 2026-12-13. The team project is `yoshi4489s-projects/lab-tutor-fe`. The GitHub organization was unavailable to the Vercel integration, so the staging build uses tracked application and package files from commit `f7dd49f`. Future pushes need a new upload until Git integration is configured.

The Vercel route returned HTTP 200 for the Thai course, five problems and first problem detail. A guest request to `/api/v1/me` returned 401 as expected. A local production build in mobile Chromium loaded all five live Render labs and both first-lab examples. With a local fixture, Chromium passed login, refresh, logout, cookie isolation and origin forwarding. The live signed-in flow remains open. Lint, typecheck and build passed.

1. Keep `NEXT_PUBLIC_API_BASE_URL=/` and `FASTAPI_ORIGIN=https://lab-tutor-staging.onrender.com` for preview. The browser uses the same origin so FastAPI's SameSite=Lax cookie can accompany requests. FastAPI accepts the staging origin. Confirm the Google web client ID and authorized JavaScript origin.
2. Open the catalog, sign in with a test account and refresh. Check that `/api/v1/me` still returns the same student. Verify Google sign-in, real reset email and account linking. Do not copy tokens into test reports.
3. Run visible examples, submit to the full suite and try a compile error. Confirm the compiler message, aggregate hidden results, saved hints after reopening, progress and recommendation reasons.
4. Once backend chat is available, confirm the capability flag, test a synthetic question and reopen on a second device. Verify that retry spends at most one slot and that authored hints remain available at zero. Keep provider settings on FastAPI.
5. Repeat on desktop and mobile with keyboard, text resizing and assistive technology. Record the commit and results. Leave the integration PR open for review. Prepare the release from develop to main after owner readiness confirmation.
