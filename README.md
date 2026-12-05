# Lab Tutor Frontend

## Project status

**Implemented:** A Next.js App Router project with TypeScript, Tailwind CSS, Thai document language, project metadata, an npm lockfile, and `dev`, `build`, `start`, `lint`, and `typecheck` scripts. The home page now contains interactive, local-only mock screens based on the Figma prototype: Google sign-in, course overview, lab workspace, progressive hint states, test result states, and progress. Mock interactions do not authenticate users, call FastAPI, execute code, or save progress.

**Agreed MVP starting point:** Data Structures and Algorithms, with a first problem to find the maximum value in an array. The first lab should support C17 and C++17.

**Planned:** Replace the mock data and simulated actions with the agreed FastAPI API contract; add Monaco Editor, real Google OAuth through FastAPI, server-backed course/problem data, code execution and submissions, tutor hints, and progress. The frontend will call FastAPI only; it will not connect directly to PostgreSQL, Judge0, Gemini, or fine-tuned models.

## Prerequisites

Install Node.js with npm. The project has not pinned a supported Node.js version; the current development environment uses Node.js 24.19.0 and npm 11.17.0. A FastAPI service is not needed to view the starter screen, but it will be needed once API-backed features are implemented.

## Install and run

From the repository root, install the locked dependencies and start the development server:

```powershell
npm ci
npm run dev
```

Open the local address printed by Next.js (normally `http://localhost:3000`). Stop the development server with `Ctrl+C`. Keep `package-lock.json` under version control so both teammates install the same dependency versions. The repository's `.npmrc` enables legacy peer-dependency resolution because some lint plugins declare peer compatibility only through ESLint 9 while this scaffold uses ESLint 10. The clean install succeeds with this setting.

For production preparation, the configured scripts are:

```powershell
npm run lint
npm run typecheck
npm run build
npm run start
```

`lint` checks style and common code issues, `typecheck` checks TypeScript types, `build` creates a production build, and `start` serves that build. `start` requires a successful build first.

No credentials belong in the browser app. `NEXT_PUBLIC_` variables are public and must contain only non-secret configuration such as the backend's public base URL.

### Safe environment setup

The backend's local address is `http://localhost:8000`. Copy the example file to `.env.local` for local development. In PowerShell, run `Copy-Item .env.example .env.local`, then edit `.env.local` if your backend uses another address. The current mock screens do not read this setting yet. Do not commit `.env.local`.

```dotenv
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

Never put Google client secrets, database credentials, Judge0 keys, Gemini keys, model credentials, or hidden test data in frontend environment variables. Google OAuth is configured in the backend; the exact sign-in endpoint and session flow must follow the backend contract. No Google OAuth credentials are needed in the frontend `.env.local`.

## Pages and use

The `/` route currently shows mock product screens. Use the sidebar on desktop or bottom navigation on mobile to switch between course overview, lab workspace, and progress. The sign-in screen is reachable by selecting the account/sign-out control. In the lab, edit the sample code, select **Run Code** or **Submit Code**, and request hints to see the mock interaction. These controls use local sample content and simulated results only; no code is executed and no account is created. The Google button explains that OAuth still needs the backend integration.

When the agreed backend contract is implemented, the planned student journey is:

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

The project defines `npm run lint`, `npm run typecheck`, `npm run build`, and `npm run start`. Phase 1 checks passed: clean dependency installation, `npm ls --depth=0`, lint, TypeScript type checking, and production build. The dev server started and returned HTTP 200 for `/`. There are no test scripts.

- **PowerShell says `npm.ps1` cannot run:** Use `npm.cmd` in place of `npm` (for example, `npm.cmd install`).
- **Install or dev command fails:** Check registry access, confirm Node.js and npm are installed, and run `npm ci` from the repository root. If installation fails, inspect npm's reported peer-dependency or package error before retrying.
- **Requests cannot reach the API:** Confirm FastAPI is running, the public base URL is correct, and the backend allows the frontend origin through its CORS policy. CORS controls which browser origins may call an API.
- **Google sign-in fails:** Check the backend's OAuth setup, allowed callback URL, and session/cookie policy. The frontend cannot fix missing provider credentials.
- **A submission appears stuck:** Check the API's documented polling or completion mechanism and backend status. Do not assume a Judge0 response format before the contract is agreed.
- **A hidden test detail appears in the UI:** Treat it as a backend data exposure bug. The frontend must not request or display hidden input, expected output, or secret test metadata.

## Implemented, planned, and open

- **Implemented:** Next.js/TypeScript/Tailwind scaffold; responsive Figma-inspired mock screens for sign-in, course overview, lab workspace, hints/results, and progress; local-only screen navigation and simulated editor/results; Thai document language; safe `.env.example` containing the confirmed backend URL. Mock screens are not connected to authentication, persistence, or APIs.
- **Planned:** Monaco editor, real Google sign-in via backend, API-backed course/problem library, visible-example run and full-suite submit, real safe results, backend-generated progressive hints, server-backed progress, and explainable starter recommendations.
- **Agreed:** First course is Data Structures and Algorithms; first problem is maximum value in an array; first languages are C17 and C++17.
- **Open decisions:** Backend endpoint/request/response contract (the local address is `http://localhost:8000`, but no service was listening during the latest check); OAuth callback and browser session design; submission status delivery; persistence and recovery rules for drafts; deployment origins and production environment configuration; model selection; fine-tuning data sources and usage rights; recommendation rules; final Thai wording and whether English content is also needed.
