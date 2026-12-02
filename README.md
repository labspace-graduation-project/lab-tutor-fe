# Lab Tutor Frontend

## Project status

**Implemented:** This repository currently contains project documentation only. It has no frontend source code, dependency manifest, runnable pages, setup scripts, or checks. The previous title-only README has been replaced with this guide.

**Planned:** A Thai-first, responsive website for university programming labs. Students will sign in, choose a course, work on a problem in a code editor, submit code for judging, see safe test summaries, request gradual hints, and review progress. The frontend will call the FastAPI backend; it will not connect directly to PostgreSQL, Judge0, Gemini, or a fine-tuned model.

## Prerequisites (planned)

When the frontend is scaffolded, developers will need Node.js with npm and access to the running FastAPI development service. The supported Node.js version, package manager, and exact backend URL are open decisions until project configuration and the API contract exist.

## Install and run (planned; not runnable in this repository yet)

There is no `package.json` or development server in the repository today. After the Next.js TypeScript app is created, its actual dependency installation and run commands must be recorded here. Do not expect these commands to work before then. The intended workflow is:

1. Install the Node.js version and dependencies specified by the future project files.
2. Copy the safe environment example below into a local `.env.local` file and set the FastAPI base URL.
3. Start the backend according to its own instructions.
4. Run the frontend development script defined in `package.json` and open the local URL it prints.

No credentials belong in the browser app. `NEXT_PUBLIC_` variables are public and must contain only non-secret configuration such as the backend's public base URL.

### Safe environment example

The following is an example to include in `.env.example` when the app is scaffolded. It is documentation only; no `.env.example` file or environment-variable convention exists yet. Replace the example URL with the local FastAPI URL agreed by the team.

```dotenv
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

Never put Google client secrets, database credentials, Judge0 keys, Gemini keys, model credentials, or hidden test data in frontend environment variables. Google OAuth should be initiated through the backend's agreed sign-in flow. The backend owns provider secrets and session/token handling.

## Pages and use (planned)

There are no implemented pages to use yet. The intended student journey is:

1. Open the site and choose **Sign in with Google**. The browser starts the backend-defined sign-in flow; the backend handles OAuth and returns the agreed session result.
2. Browse available courses and open a course's lab list.
3. Open a problem, read its statement and constraints, choose a supported language, and write code in Monaco Editor.
4. Submit code to the backend. The page shows that submission is queued/running/completed where supported, prevents confusing duplicate actions, and gives a retry path for network errors.
5. Review public sample results and aggregate hidden-test outcomes. Hidden inputs and expected outputs must never be sent to or rendered by the frontend.
6. Ask the tutor for a hint. Hints should advance one step at a time and avoid revealing a complete solution by default.
7. Visit progress to review completed work and course progress returned by the backend.

## Frontend and backend responsibilities

The frontend renders pages, validates simple form input, keeps an editor draft, and makes requests to FastAPI. The backend authenticates users, authorizes access, stores courses/problems/submissions/progress, sends code to Judge0, protects hidden tests, and brokers tutor requests to Gemini or a fine-tuned model. PostgreSQL, Judge0, and AI providers are server-side services only.

## Checks and common problems

**Existing checks:** None are configured or runnable because this repository has no app, package manifest, or test/lint scripts. Once scripts are added, copy their exact names from `package.json` here. Do not report checks as passing before they exist and run.

- **Install or dev command fails:** Confirm the app scaffold and `package.json` exist, then use the package manager and Node version recorded by the project.
- **Requests cannot reach the API:** Confirm FastAPI is running, the public base URL is correct, and the backend allows the frontend origin through its CORS policy. CORS controls which browser origins may call an API.
- **Google sign-in fails:** Check the backend's OAuth setup, allowed callback URL, and session/cookie policy. The frontend cannot fix missing provider credentials.
- **A submission appears stuck:** Check the API's documented polling or completion mechanism and backend status. Do not assume a Judge0 response format before the contract is agreed.
- **A hidden test detail appears in the UI:** Treat it as a backend data exposure bug. The frontend must not request or display hidden input, expected output, or secret test metadata.

## Implemented, planned, and open

- **Implemented:** Only this documentation set (this README, `PLAN.md`, and `AGENTS.md`) exists after this documentation task. No application feature is implemented.
- **Planned:** Next.js + TypeScript UI, Monaco editor, Google sign-in via backend, course/problem pages, code submission/results, gradual tutor hints, and progress view.
- **Open decisions:** Backend endpoint/request/response contract; OAuth callback and browser session design; supported programming languages; submission status delivery (polling, streaming, or another documented method); persistence and recovery rules for drafts; exact package manager/check scripts; deployment origins and production environment configuration; final Thai wording and whether English content is also needed.
