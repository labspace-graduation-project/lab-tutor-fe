# Lab Tutor Frontend

## Optional Range Sum activities

When the backend advertises practice and the signed-in lab has a matching published skill, the statement offers a check and a short lesson. Both can be closed without leaving the editor. They require the corresponding practice API and imported lab content.

## Product vision

Lab Tutor is a tutoring platform, not a school administration or class-management system. Students choose subjects and learn through learning paths, lessons, practice activities, and projects. An AI tutor should help students understand concepts and work through challenges with progressive guidance rather than immediately giving the answer. Over time, subjects may use different activities and evaluation: DSA code with visible and hidden tests, Flutter app challenges with behavior and UI checks (possibly screen comparisons), and other subjects with suitable practice, projects, quizzes, or rubrics.

Shared experiences such as subject/path selection, tutor conversations, practice history, progress, overall learner levels, topic skill levels, milestone badges, and explainable next-step recommendations are long-term direction. Overall learner level refers to broad milestones or engagement; skill level refers to progress in a particular topic. Badges should reflect meaningful learning achievements, not clicks or time spent.

## Version 2 (planned)

V1.0.0 is the released demo. See [V2 decision 021](docs/021-learning-cycle.md) and the [delivery plan](PLAN.md#v2-plan).

**Diagnose → Learn → Guided Practice → Independent Assessment → Delayed Review → Adapt.** A valid first lab pass or test-out qualifies the student. Only an unseen, unassisted review verifies independence. Guided practice is dedicated and private. The practice switch preserves existing progress. All changes are planned, with V1 behavior unchanged when disabled.

V2 uses prepared hints, Gemini for discussion and a fine-tuned main model for code help after its evaluation ([022](docs/022-tutor-roles-and-evaluation.md)). Versioned backend consent gates the adult pilot. Managed Judge0 CE selection is pending. The setup and runtime details below describe V1.

## Current MVP

The current MVP is a DSA programming lab using C/C++: students browse problems, edit code, run visible examples, submit to the full suite, request progressive hints, and review basic progress. Hints are requested one level at a time. The Thai chat panel appears only when FastAPI advertises chat support. The frontend also contains a recommendation view backed by FastAPI. Multi-subject navigation, lessons and non-code activity experiences, Flutter evaluation screens, skill mastery levels, badges, and adaptive recommendations are future work unless implemented and verified. See [PLAN.md](PLAN.md) for what is implemented, verified, planned, and still undecided.

Authentication, saved progress, tutor requests, and evaluation go through FastAPI. The browser does not connect directly to databases, Judge0, or model APIs, and must not expose secrets or hidden tests.

## Contributing

For every project task, review [PLAN.md](PLAN.md) and the [Linear project](https://linear.app/graduate-project-ai-tutor/project/ai-tutor-for-data-structures-and-algorithms-c-and-c-e28293bbc677), then move the matching issue to **In Progress** before implementing the change. Follow the [mandatory task-tracking workflow](AGENTS.md#mandatory-task-tracking) and the [Git workflow](AGENTS.md#git-workflow). Updating the plan and the Linear issue after review and verification is part of the [Definition of Done](AGENTS.md#definition-of-done).

## Start locally

1. Install Node.js with npm. From `lab-tutor-fe`, run `npm ci`. Use `npm.cmd` if PowerShell blocks `npm.ps1`.
2. Run `Copy-Item .env.example .env.local`. Add the public Google web client ID if you want to sign in.

   ```dotenv
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=
   ```

   Keep Google client secrets, database details, Judge0 keys, model keys, and hidden test data in the backend. Values with `NEXT_PUBLIC_` are visible in the browser.
3. Follow the README in the sibling `lab-tutor-be` repository. Set `DATABASE_URL` in the backend environment and apply its migrations. Start FastAPI on port 8000. For local HTTP, set `FRONTEND_ORIGIN=http://localhost:3000` and `SESSION_COOKIE_SECURE=false` in the backend. For judging, configure Judge0, load reviewed test cases, and start the backend worker.
4. Run `npm run dev` and open `http://localhost:3000`. Use `localhost` for both services so the browser can send its session cookie. Restart Next.js after changing the environment file.

## Staging

Set `NEXT_PUBLIC_API_BASE_URL=/` and server-only `FASTAPI_ORIGIN=https://lab-tutor-staging.onrender.com` in the Vercel preview environment. Redeploy after changing either setting. The Next.js route forwards GET and POST requests under `/api/v1` and passes through FastAPI's session cookie. This keeps the browser on the frontend origin. The backend still validates the original browser origin and handles authentication. Also set the server-only `PROXY_SECRET` to the same random value (32 or more characters) in Vercel and FastAPI. Without it, all students share one sign-in rate limit. The route reads the student's address from `x-forwarded-for`, which Vercel overwrites; another host needs the same guarantee. Register the exact frontend origin with FastAPI and Google.

Set `NEXT_PUBLIC_EMAIL_AUTH=off` while FastAPI has no SMTP settings. It hides sign-up, password setup and password reset; password sign-in and Google sign-in stay.

## Use the site

- **ดูรายวิชา** opens the public course list. Choose a course and problem to see its statement, constraints, visible examples, and starter code. Courses and problems must be published in the backend to appear. Filter the problem list by topic, difficulty, or solved status. Filters apply to the current page of 25.
- **Google sign-in** opens the account chooser. The frontend sends the returned ID token to FastAPI. FastAPI verifies it and sets an HTTP-only session cookie, which the browser manages. The frontend checks the profile on reload. Match the frontend public client ID to backend `GOOGLE_CLIENT_ID` and add `http://localhost:3000` as an authorized JavaScript origin in Google Cloud. [Google sign-in reference](https://developers.google.com/identity/gsi/web/reference/js-reference)
- **รันตัวอย่าง** checks the visible examples. **ส่งตรวจทั้งหมด** submits to the full test suite. Both show the verdict and any visible output. A full submission can also show how many hidden cases passed. A compile error also shows the compiler's message, when the backend provides it.
- **ขอคำใบ้** retrieves one hint at a time across three levels (nudge, direction, detailed guidance without full code). The backend supplies reviewed hints or general fallback guidance. The C++ pilot displays the remaining AI budget when FastAPI reports it.
- **ความก้าวหน้า** shows submission and hint counts, topic progress, judging history, and recommended problems with reasons.
- **เปิดเว็บตัวอย่าง** opens an offline simulation of the sample lab. The simulated results reset when you exit or refresh.

The live workspace uses Monaco for C and C++ syntax highlighting. Touch devices start with a plain text editor. Use **ใช้ช่องข้อความ** or **ใช้ Monaco** to switch editors without losing your changes. If Monaco fails to load, you can continue in the plain text editor. Use Tab to leave the editor and Ctrl+Z to undo a change while editing.

When signed in, the workspace saves a separate draft per problem and language in the current browser. Refreshing, closing the tab, and signing out keep the draft. Sign back into the same account, then reopen the problem and select its language to resume. To delete that draft and restore the starter code, select **ลบแบบร่าง C** or **ลบแบบร่าง C++** and confirm.

Drafts stay in the current browser profile. Clearing this site's browser data removes them. If the browser cannot save your draft, copy your code before leaving. Guest edits stay in memory. Saved drafts are not synced to other devices. Judging and tutor requests continue to use FastAPI.

### Try the offline demo

1. From the sign-in screen, select **เปิดเว็บตัวอย่าง**.
2. Open **หาค่าสูงสุดในอาร์เรย์**, choose C or C++, and edit the sample text.
3. Select a simulated result, then try **รันตัวอย่าง** and **ส่งตรวจทั้งหมด**. A failed submission offers help. Select **ขอคำใบ้** to reveal the first hint.
4. Open **ความก้าวหน้า** to view the simulated activity. The demo uses local examples and does not require Google sign-in, FastAPI, or Judge0.

### Verify with FastAPI

To populate a local database, follow the five-lab seed instructions in the sibling backend README. Select **ดูรายวิชา** and open the Data Structures and Algorithms course. The five Arrays problems come from FastAPI. Open any problem to see its statement, two public examples, and C and C++ starter code. Live account and judging checks require the matching Google web client ID, an authorized test account, and a configured Judge0 worker.

## Username and password sign-in

1. Select **ใช้ชื่อผู้ใช้และรหัสผ่าน** to sign in with an existing username and password.
2. To register, select **สมัครบัญชี**, enter a recovery email, and select **ส่งรหัสยืนยัน**. Paste the emailed code, choose a username and password, and select **สร้างบัญชี**. The code expires after 15 minutes. Wait 90 seconds before requesting a new code.
3. If you already use Google sign-in, sign in and select **เพิ่มชื่อผู้ใช้และรหัสผ่าน**. Request an email code, enter the code and your new credentials, and confirm with the same Google account. Both sign-in methods then use the same account and progress history.

If you forget your password, select **ใช้ชื่อผู้ใช้และรหัสผ่าน**, then **ลืมรหัสผ่าน?** and enter your username. The page shows the same confirmation whether or not the account exists. The emailed link opens `/reset-password`, works once, and expires after 15 minutes. Resetting signs the account out everywhere; sign in with the new password.

Usernames use 3–32 English letters, digits, or underscores. Matching ignores case. Passwords use 15–128 characters and preserve spaces and case. The frontend sends credentials to FastAPI and uses the browser-managed session cookie.

Apply the backend password-account migration and configure SMTP, the service that sends verification emails, to test signup and Google password setup with a real inbox. See the [backend authentication setup](https://github.com/labspace-graduation-project/lab-tutor-be/blob/develop/README.md#username-and-password-sign-in).

## Thai tutor chat and saved history

The frontend follows [backend decision 028](https://github.com/labspace-graduation-project/lab-tutor-be/blob/develop/docs/028-tutor-chat-design.md). The backend endpoints are merged; staging does not enable chat yet. When GET /tutor/capabilities returns chat=true, the problem page shows **ถามติวเตอร์ AI** below hints. GET and POST /problems/{id}/chat load history and send questions through FastAPI. The student confirms age 18+ and acknowledges Google review before sending. Only that confirmation is saved locally for chat, by account. Each send can include current code up to 6,000 characters and a matching attempt. Longer code is omitted. Retry preserves the question and request ID.

The agreed budget covers 10 successful AI replies per problem per student, including conceptual questions and previous AI hints. The server supplies the remaining count. Prewritten hints remain separate. Reopening exact submission code is future work. See [V1 staging checks](docs/016-v1-frontend.md).

Password-first users can select **เชื่อมบัญชี Google** after signing in, and keep using their password too. The button needs the backend `google_linked` profile field.

## FastAPI contract

All paths start with `/api/v1`. Requests include the browser-managed session cookie.

| Feature | Requests and fields |
| --- | --- |
| Sign-in and session | `POST /auth/google` with `{ "credential": "<Google ID token>" }`, `GET /me`, `POST /auth/logout` |
| Password sign-in | `POST /auth/login` with `username` and `password` |
| Registration | `POST /auth/register/email` with `email`, then `POST /auth/register` with `username`, `password`, and `email_token` |
| Link Google to a password account | `POST /auth/google/link` with a fresh Google `credential` |
| Forgot password | `POST /auth/password/forgot` with `username`, then `POST /auth/password/reset` with the emailed `token` and a new `password` |
| Add password to Google account | `POST /auth/password/setup/email` with `email`, then `POST /auth/password/setup` with `username`, `password`, `email_token`, and a fresh Google `credential` |
| Catalog | `GET /courses`, `GET /courses/{course_id}/problems`, `GET /problems/{problem_id}` |
| Judging | `POST /runs` or `POST /submissions` with `problem_id`, `language` (`c` or `cpp`), and `source_code`. Both return HTTP 202 with an attempt ID. Read `GET /submissions/{attempt_id}` every two seconds while queued or running. |
| Hints | `GET /tutor/capabilities` reports whether the local C++ pilot is enabled. `POST /problems/{problem_id}/hints` takes `level` and `language`. With the C++ pilot enabled, also send the active `source_code`, a `request_id` for safe retries, and optionally the matching completed `attempt_id`. `GET` on the same path returns the saved hints. |
| Learning activity | `GET /me/progress`, `GET /me/submissions`, `GET /me/recommendations` |

Enable `QWEN_CPP_PILOT=true` on the local FastAPI backend to use Qwen in the C++ editor. For pilot hints, the frontend sends editor code when the student requests a C++ hint. A successful hint advances the level and displays the remaining code-hint quota. Model failure displays “คำใบ้ AI ยังไม่พร้อมใช้งาน กรุณาลองใหม่อีกครั้ง” (AI hint unavailable). The student can retry the same level.

## Checks and troubleshooting

```powershell
npm run lint
npm run typecheck
npm run build
npm run start
```

`lint` checks common code issues, `typecheck` checks TypeScript types, and `build` prepares a production build. The `start` command serves that build.

The checks passed on 2026-12-09. Edge browser checks covered the live public catalog and the offline demo at desktop and mobile viewport sizes. Separate browser checks used sample responses for judging and hints. See [PLAN.md](PLAN.md) for the remaining live checks.

- **The API is unreachable or the catalog fails.** Check `http://localhost:8000/health`, the backend database configuration and migration status, and the exact frontend origin. The health route checks the FastAPI process and can pass before PostgreSQL is configured.
- **The catalog is empty.** Publish reviewed course and problem data in the backend database.
- **Google sign-in fails.** Check the matching client IDs, JavaScript origin, and cookie configuration. For deployment, use HTTPS, secure cookies, and the same site for the frontend and API.
- **An attempt stays queued.** Check the worker and Judge0 configuration. If polling failed after the attempt was created, use the button to check the same attempt again.

## Implemented and remaining

- **Implemented in frontend code:** catalog and problem views, Google credential exchange and session handling, Monaco for C and C++ with a plain-text option, separate judging requests with status polling, progressive hints, and progress, history, and recommendations. [PLAN.md](PLAN.md) tracks live verification.
- **Planned:** production browser checks and further AI model evaluation on the backend.
- **Open:** release review of the five development labs, compiler versions, draft expiration, production origins, and the tutor model and data policy.
