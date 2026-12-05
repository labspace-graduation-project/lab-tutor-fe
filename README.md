# Lab Tutor Frontend

## Project status

**Implemented:** A starter Next.js App Router project with TypeScript, Tailwind CSS, Thai document language, project metadata, and `dev`, `build`, `start`, `lint`, and `typecheck` scripts. A `package-lock.json` now exists in the working tree. The current home page is still the default Next.js starter screen; no student-facing product pages, backend integration, or app features are implemented.

**Planned:** A Thai-first, responsive website for university Data Structures and Algorithms labs. Students will sign in, browse courses and problems by topic and difficulty, edit code, run it against visible examples, submit it to the full test suite, request tutor hints one level at a time, and review learning progress. The site may offer simple topic/difficulty recommendations with a short explanation. The frontend will call the FastAPI backend; it will not connect directly to PostgreSQL, Judge0, Gemini, or fine-tuned models.

## Prerequisites

Install Node.js with npm. The project has not pinned a supported Node.js version; the current development environment uses Node.js 24.19.0 and npm 11.17.0. A FastAPI service is not needed to view the starter screen, but it will be needed once API-backed features are implemented.

## Install and run

From the repository root, install the locked dependencies and start the development server:

```powershell
npm ci
npm run dev
```

Open the local address printed by Next.js (normally `http://localhost:3000`). Stop the development server with `Ctrl+C`. Keep `package-lock.json` under version control so both teammates install the same dependency versions. `npm ls --depth=0` confirms the installed dependencies match the manifest, but startup currently fails because the Windows SWC binary is invalid.

For production preparation, the configured scripts are:

```powershell
npm run lint
npm run typecheck
npm run build
npm run start
```

`lint` checks style and common code issues, `typecheck` checks TypeScript types, `build` creates a production build, and `start` serves that build. `start` requires a successful build first.

No credentials belong in the browser app. `NEXT_PUBLIC_` variables are public and must contain only non-secret configuration such as the backend's public base URL.

### Safe environment example

The backend's local address is `http://localhost:8000`. This is a planned public setting for when API calls are implemented; no frontend feature reads it yet. Add it to `.env.local` when API integration begins. Do not commit `.env.local`.

```dotenv
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

Never put Google client secrets, database credentials, Judge0 keys, Gemini keys, model credentials, or hidden test data in frontend environment variables. Google OAuth should be initiated through the backend's agreed sign-in flow. The backend owns provider secrets and session/token handling.

## Pages and use

The only current page is the untouched Next.js starter screen at `/`; it does not yet provide student features. The planned student journey is:

1. Open the site and choose **Sign in with Google**. The browser starts the backend-defined sign-in flow; the backend handles OAuth and returns the agreed session result.
2. Browse available courses and open a course's lab list.
3. Browse problems by topic and difficulty, and use completion status to choose what to practice.
4. Open a problem, read its description, constraints, examples, and starter code, choose a supported language, and write code in Monaco Editor.
5. Use **Run** to check against visible examples. Use **Submit** to send code for the full test suite. Both actions go through FastAPI; the backend invokes Judge0. Show compile errors and safe pass/fail summaries. Hidden inputs and expected outputs must never be sent to or rendered by the frontend.
6. After a failed submission, the page may offer a help action, but it must not show a hint automatically. The student requests hints on demand and reveals them one level at a time.
7. Visit progress to review attempts, solved problems, hint requests, and topic progress. Recommendations may suggest reviewing a skill, practicing a similar problem, or trying a harder one, with a short reason.

## Frontend and backend responsibilities

The frontend renders pages, validates simple form input, keeps an editor draft, and makes requests to FastAPI. The backend authenticates users, authorizes access, stores courses/problems/submissions/progress, sends run and submit requests to Judge0, protects hidden tests, and brokers tutor requests to Gemini or one or more fine-tuned models. The tutor can use the problem, student code, and available safe test feedback to form progressive hints. Model choices and fine-tuning data (project-created plus externally gathered data) are backend decisions still to be confirmed. PostgreSQL, Judge0, and AI providers are server-side services only.

## Checks and common problems

The project defines `npm run lint`, `npm run typecheck`, `npm run build`, and `npm run start`. `npm run typecheck` passes. `npm run lint` currently fails because the installed dependency tree is missing `es-abstract/2025/ToString`. `npm run dev` reaches “Ready” but then fails because the installed Windows SWC binary is invalid. The build has not been run. There are no test scripts.

- **PowerShell says `npm.ps1` cannot run:** Use `npm.cmd` in place of `npm` (for example, `npm.cmd install`).
- **Install or dev command fails:** Check registry access, confirm Node.js and npm are installed, and run `npm ci` from the repository root. If installation fails, inspect npm's reported peer-dependency or package error before retrying.
- **Requests cannot reach the API:** Confirm FastAPI is running, the public base URL is correct, and the backend allows the frontend origin through its CORS policy. CORS controls which browser origins may call an API.
- **Google sign-in fails:** Check the backend's OAuth setup, allowed callback URL, and session/cookie policy. The frontend cannot fix missing provider credentials.
- **A submission appears stuck:** Check the API's documented polling or completion mechanism and backend status. Do not assume a Judge0 response format before the contract is agreed.
- **A hidden test detail appears in the UI:** Treat it as a backend data exposure bug. The frontend must not request or display hidden input, expected output, or secret test metadata.

## Implemented, planned, and open

- **Implemented:** Next.js/TypeScript/Tailwind starter scaffold, root starter page, Thai document language and project metadata, and the listed npm scripts. These do not implement student workflows.
- **Planned:** Monaco editor, Google sign-in via backend, topic/difficulty course and problem library, visible-example run and full-suite submit, safe results, on-demand progressive hints, progress metrics, and explainable starter recommendations.
- **Open decisions:** Backend endpoint/request/response contract (the local address is `http://localhost:8000`, but its OpenAPI schema timed out during inspection); OAuth callback and browser session design; supported programming languages; submission status delivery; persistence and recovery rules for drafts; deployment origins and production environment configuration; model selection; fine-tuning data sources and usage rights; recommendation rules; final Thai wording and whether English content is also needed.
