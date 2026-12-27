# Lab Tutor V2 frontend design

Status: **Planned.** The existing V1 editor, visible-example Run, full Submit and Progress provide the base. The optional skill check and ordered micro-lessons are available on the lab page in develop through PR #36. Edge verification at 320 px used fixture API responses. Live FastAPI verification with reviewed content remains pending. The standalone Today's Practice screen is deferred, and the [dedicated study page](#dedicated-c-study-ui) has only been tested with simulated API replies.

- [February agreement](023-february-v2-agreement.md)
- [Backend requirements](https://github.com/labspace-graduation-project/lab-tutor-be/blob/develop/docs/v2-requirements.md#february-release)
- [Planned API](https://github.com/labspace-graduation-project/lab-tutor-be/blob/develop/docs/v2-api.md#february-contract-scope)
- [Study protocol](https://github.com/labspace-graduation-project/lab-tutor-be/blob/develop/docs/evaluation-plan.md)

## Regular practice

- Start on the existing Range Sum Queries lab. Preserve direct access to the editor for C and C++. Offer a skippable skill check and micro-lesson on the lab page. Show feedback through the API. Keep answer keys and diagnostic patterns out of the client.
- Keep Run for visible examples and Submit for full judging. Under a finished Submit, show detected misconceptions only and link to the relevant lesson when available. Display safe labels rather than hidden test details.
- Serve three prepared hints in order, one per explicit request, for both languages. A failure can offer the help control. Reuse V1 Progress.
- Expose code help only for C++ when advertised by FastAPI after the release gate. Gemini concept chat is outside February's required scope and disabled for study participants. Use Thai text, keyboard-accessible controls, visible focus and responsive status feedback.
- Sorting is a stretch item. Defer Today's Practice, dedicated guided problems, product delayed review, test-out, and full skill-evidence and mistake-profile screens.

## Dedicated C++ study UI

Reuse the editor and judge with the private tasks and server authorization described in the study protocol. Show versioned consent choices and keep consent management available after access is blocked. The initial session uses approved code help and the same permitted judge and misconception feedback as condition B. Omit prepared hints and concept chat.

For the follow-up, show the server-provided window and instructions permitting C++ reference documentation. Offer Run, Submit and standard judge feedback. Omit hints, tutor chat, help history and misconception feedback during the session. Respect the shared session limit and submission budget, and distinguish awaiting judging, complete, missed and interrupted states. When access is lost, clear private views and show no discarded provider feedback.

The backend owns eligibility, five-submission accounting, close timestamps, follow-up timing and access controls. Confirm the dedicated study endpoints and payloads before wiring the UI. Do not route study tasks through the public catalog. The browser communicates only with FastAPI for app data and judging.

The page is at `/study`. The main menu does not link to it. It uses the [backend study routes](https://github.com/labspace-graduation-project/lab-tutor-be/blob/develop/docs/private-study-backend.md#study-routes). A tab keeps only the participant's own draft, and removes it when the round closes or access is lost. The time left is a guide. Only the server closes a round. Result cards leave out the usual advice on failed attempts, because it counts as help. The first round offers the three AI steps for a submission that failed a visible example, only while the server reports `code_help`. The page shows the full text of each notice from the backend above its button, and offers no button without a text. Accepted texts stay readable in a closed panel. Only demo texts exist until the advisor approves the real ones.

### Synthetic browser scenarios

`tests/study.spec.ts` covers these with [session fixtures](../tests/fixtures/study.json) and simulated API replies. Each entry supplies the HTTP status and JSON body for a browser route mock.

| Scenario | Mock sequence | Browser expectation |
| --- | --- | --- |
| Follow-up help lock | GET `/study/follow_up` returns locked, then ready. POST to its `/start` returns open. | Allow starting only when ready. In the open C++ session, omit all tutor controls, history and diagnoses. Check that no help requests fire. |
| Refresh and expiry | Repeat start with open, then return expired from GET at the deadline. | Keep the original deadline. Stop Run and Submit and distinguish expiry from a missed start. |
| Missed window | GET returns missed at 96 hours after initial close for an unstarted follow-up. | Show the missed window and prevent start. |
| Interruption | GET returns interrupted for the initial session, then locked for follow-up. | Stop attempts and keep follow-up unavailable. |
| Consent loss | After open, GET returns denied. Resolve a previously delayed response afterwards. | Clear private content, suppress late feedback and retain access to consent management. |
| Pending judging | POST a submission, then lose or delay the reply. | Show waiting separately from completion. Refresh from server state and prevent duplicate charges against the submission budget. |

An end-to-end run against FastAPI with a synthetic task remains open.
