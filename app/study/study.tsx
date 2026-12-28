"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import Markdown from "react-markdown";
import {
  api, ApiError, isPending,
  type AttemptKind, type ConsentKind, type StudyAttempt, type StudyConsents, type StudyPhase, type StudySession, type StudyTask,
} from "../api";
import { ApiNotice, useApiData } from "../api-ui";
import { CodeEditor, useEditorMode } from "../code-editor";
import { names as hintNames } from "../code-steps";
import { Brand } from "../navigation";
import { AttemptResult, ProblemDetails } from "../workspace";

const consentLabel: Record<ConsentKind, string> = {
  terms: "ข้อตกลงการเข้าร่วม", privacy: "ประกาศความเป็นส่วนตัว", research: "ความยินยอมเข้าร่วมวิจัย",
};
const phases: { phase: StudyPhase; title: string }[] = [
  { phase: "initial", title: "รอบแรก" }, { phase: "follow_up", title: "รอบติดตามผล" },
];
const stateText: Record<StudySession["state"], string> = {
  locked: "ยังไม่เปิด", ready: "พร้อมเริ่ม", missed: "เลยช่วงเวลาที่เปิดให้ทำแล้ว", open: "กำลังทำอยู่",
  finish: "จบรอบแล้ว", expired: "หมดเวลาแล้ว", passed: "ผ่านแล้ว จบรอบนี้", interrupted: "รอบนี้หยุดเพราะระบบขัดข้อง",
};
const sectionTitle = { fontSize: "var(--text-xl)", fontWeight: 700 };
const draftPrefix = "lab-tutor:study-draft:v1:";
const draftKey = (user: number, phase: StudyPhase) => `${draftPrefix}${user}:${phase}`;
const sentKey = (user: number, phase: StudyPhase) => `${draftKey(user, phase)}:sent`;
const forget = (user: number, phase: StudyPhase) => storage((store) => {
  store.removeItem(draftKey(user, phase));
  store.removeItem(sentKey(user, phase));
});

/** Participants share one computer, so nobody's code may wait there for the next person. */
const forgetOthers = (user: number) => storage((store) => {
  for (const key of Object.keys(store)) {
    if (key.startsWith(draftPrefix) && !key.startsWith(`${draftPrefix}${user}:`)) store.removeItem(key);
  }
});

/** Local storage, so unsent code survives a closed or crashed browser. */
function storage(action: (store: Storage) => string | null | void) {
  try { return action(window.localStorage) ?? undefined; } catch { return undefined; }
}

const dateTime = (value: number) => new Date(value).toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short" });
const denied = (error: unknown) => error instanceof ApiError && (error.status === 403 || error.status === 404);

/** Runs one request at a time and drops its answer once the page has moved on. */
function useAction() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<unknown>();
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), []);
  const run = useCallback(async <T,>(send: (signal: AbortSignal) => Promise<T>, done: (value: T) => void) => {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setPending(true);
    setError(undefined);
    try {
      const value = await send(controller.signal);
      if (!controller.signal.aborted) done(value);
    } catch (cause) {
      if (!controller.signal.aborted) setError(cause);
    } finally {
      active.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }, []);
  return { pending, error, run };
}

export function Study() {
  const profile = useApiData(api.profile);
  return (
    <div className="app-shell">
      <header className="topbar"><div className="topbar-left"><Brand /></div></header>
      <main className="content" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 20 }}>
        <div className="page-header"><h1>การศึกษาวิจัย C++</h1></div>
        {profile.data ? <Participant key={profile.data.id} userId={profile.data.id} />
          : profile.error instanceof ApiError && profile.error.status === 401 ? <SignIn />
          : <div className="panel panel-padded"><ApiNotice error={profile.error} retry={profile.retry} /></div>}
      </main>
    </div>
  );
}

function SignIn() {
  return (
    <div className="panel panel-padded">
      <p>กรุณา<Link href="/">เข้าสู่ระบบที่หน้าแรก</Link> แล้วกลับมาที่หน้านี้</p>
    </div>
  );
}

function Participant({ userId }: { userId: number }) {
  const loaded = useApiData(api.studyConsents);
  const [changed, setChanged] = useState<StudyConsents>();
  // A denied study request means consent changed elsewhere, so private views close at once.
  const [blocked, setBlocked] = useState(false);
  const consents = changed ?? loaded.data;
  const allowed = consents?.pilot_allowed === true && !blocked;
  const block = useCallback(() => setBlocked(true), []);

  useEffect(() => { forgetOthers(userId); }, [userId]);
  useEffect(() => {
    if (consents && !allowed) for (const { phase } of phases) forget(userId, phase);
  }, [consents, allowed, userId]);

  if (!consents) return <div className="panel panel-padded"><ApiNotice error={loaded.error} retry={loaded.retry} /></div>;
  return (
    <>
      <Consents consents={consents} onChange={(next) => { setChanged(next); setBlocked(false); }} />
      {blocked && (
        <div className="notice notice-warning" role="status">
          <div className="notice-body">
            <span>ไม่มีสิทธิ์เข้าถึงการศึกษาในขณะนี้ อาจมีประกาศฉบับใหม่ที่ต้องยืนยัน</span>
          </div>
          <button type="button" className="secondary-button btn-sm"
            onClick={() => { setChanged(undefined); setBlocked(false); loaded.retry(); }}>ตรวจสอบอีกครั้ง</button>
        </div>
      )}
      {allowed && <Sessions userId={userId} onDenied={block} />}
    </>
  );
}

function Consents({ consents, onChange }: { consents: StudyConsents; onChange: (next: StudyConsents) => void }) {
  const { pending, error, run } = useAction();
  // One key per choice, so a retry is recorded once.
  const keys = useRef(new Map<string, string>());
  const requestId = (name: string) => {
    const id = keys.current.get(name) ?? crypto.randomUUID();
    keys.current.set(name, id);
    return id;
  };
  // The pressed button is gone after an answer. Focus goes to the next text, not to its button, so nobody accepts it unread.
  const section = useRef<HTMLElement>(null);
  const answered = useRef(false);
  useEffect(() => {
    if (!answered.current) return;
    answered.current = false;
    (section.current?.querySelector<HTMLElement>("li:has(.primary-button)")
      ?? document.getElementById("study-initial") ?? document.getElementById("consent-title"))?.focus();
  }, [consents]);
  const done = (next: StudyConsents) => { answered.current = true; onChange(next); };
  const kinds = (Object.keys(consentLabel) as ConsentKind[]).filter((kind) => consents.versions[kind]);
  const withdrawn = consents.history.some((row) => row.withdrawn_at && row.type in consentLabel);

  return (
    <section ref={section} className="panel panel-padded" aria-labelledby="consent-title" style={{ display: "grid", gap: 12 }}>
      <h2 id="consent-title" tabIndex={-1} style={sectionTitle}>ความยินยอม</h2>
      {!kinds.length && <p role="status">ขณะนี้ยังไม่เปิดการศึกษา</p>}
      {withdrawn && <p role="status">คุณถอนความยินยอมแล้ว จึงเข้าร่วมการศึกษานี้ต่อไม่ได้</p>}
      <ul style={{ display: "grid", gap: 10 }}>
        {(Object.keys(consentLabel) as ConsentKind[]).map((kind) => {
          const version = consents.versions[kind];
          const notice = consents.notices?.[kind];
          const active = consents.history.filter((row) => row.type === kind && !row.withdrawn_at);
          const current = active.some((row) => row.version === version);
          if (!version && !active.length) return null;
          return (
            <li key={kind} tabIndex={-1} style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
              <span>{consentLabel[kind]}{version && ` · ฉบับ ${version}`} · {current ? "ยินยอมแล้ว" : "ยังไม่ยินยอม"}</span>
              {version && notice && (
                <details open={!current && !withdrawn} style={{ flexBasis: "100%" }}>
                  <summary>อ่าน{consentLabel[kind]}ฉบับเต็ม</summary>
                  <div className="practice-markdown">
                    <Markdown skipHtml disallowedElements={["img", "a"]} unwrapDisallowed>{notice}</Markdown>
                  </div>
                </details>
              )}
              {version && !notice && !current && !withdrawn && (
                <span role="status">ยังโหลดข้อความฉบับนี้ไม่ได้ จึงยังยินยอมไม่ได้</span>
              )}
              {version && notice && !current && !withdrawn && (
                <button type="button" className="primary-button btn-sm" aria-disabled={pending}
                  aria-label={`ยินยอม ${consentLabel[kind]}`}
                  onClick={() => void run((signal) =>
                    api.acceptConsent(kind, version, requestId(`${kind}:${version}`), signal), done)}>ยินยอม</button>
              )}
              {active.map((row) => (
                <button key={row.id} type="button" className="danger-ghost-button btn-sm" aria-disabled={pending}
                  aria-label={`ถอนความยินยอม ${consentLabel[kind]} ฉบับ ${row.version}`}
                  onClick={() => {
                    if (pending || !window.confirm("ถอนความยินยอมแล้ว ผลการศึกษาของคุณในระบบจะถูกลบถาวร และจะกลับมาเข้าร่วมอีกไม่ได้ ต้องการถอนหรือไม่?")) return;
                    void run((signal) => api.withdrawConsent(row.id, requestId(`withdraw:${row.id}`), signal), done);
                  }}>ถอนความยินยอม</button>
              ))}
            </li>
          );
        })}
      </ul>
      {error != null && <ApiNotice error={error} />}
    </section>
  );
}

function Sessions({ userId, onDenied }: { userId: number; onDenied: () => void }) {
  const initial = useSession("initial", onDenied);
  const followUp = useSession("follow_up", onDenied);
  const refreshFollowUp = followUp.refresh;
  const initialClosed = initial.session?.closed_at;
  useEffect(() => { if (initialClosed) refreshFollowUp(); }, [initialClosed, refreshFollowUp]);
  const all = { initial, follow_up: followUp };
  return phases.map(({ phase, title }) => (
    <Session key={phase} phase={phase} title={title} userId={userId} {...all[phase]} onDenied={onDenied}
      hideLabels={!followUp.session || followUp.session.state === "open"}
      opensAt={phase === "follow_up" && initialClosed ? Date.parse(initialClosed) + 72 * 3600_000 : undefined} />
  ));
}

function useSession(phase: StudyPhase, onDenied: () => void) {
  const [session, setSession] = useState<StudySession>();
  const [error, setError] = useState<unknown>();
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision((value) => value + 1), []);
  useEffect(() => {
    const controller = new AbortController();
    api.studySession(phase, controller.signal).then(
      (next) => { if (!controller.signal.aborted) { setSession(next); setError(undefined); } },
      (cause: unknown) => {
        if (controller.signal.aborted) return;
        if (denied(cause)) onDenied(); else setError(cause);
      },
    );
    return () => controller.abort();
  }, [phase, onDenied, revision]);
  return { session, setSession, error, refresh };
}

function Session({ phase, title, userId, session, setSession, error, refresh, onDenied, opensAt, hideLabels }:
  ReturnType<typeof useSession> & {
    phase: StudyPhase; title: string; userId: number; onDenied: () => void; opensAt?: number; hideLabels: boolean;
  }) {
  const action = useAction();
  const actionError = action.error;
  useEffect(() => { if (denied(actionError)) onDenied(); }, [actionError, onDenied]);
  const headingId = `study-${phase}`;
  // Start, Finish and the editor disappear when the round changes. Focus must not go back to the top of the page.
  const seen = useRef<string>(undefined);
  const state = session?.started_at ? session.state : undefined;
  const loaded = session !== undefined;
  useEffect(() => {
    if (seen.current !== undefined && state && seen.current !== state && document.activeElement === document.body) {
      document.getElementById(headingId)?.focus();
    }
    if (loaded) seen.current = state ?? "";
  }, [loaded, state, headingId]);
  return (
    <section className="panel panel-padded" aria-labelledby={headingId}
      style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 14 }}>
      <h2 id={headingId} tabIndex={-1} style={sectionTitle}>{title}</h2>
      {error != null ? <ApiNotice error={error} retry={refresh} /> : !session ? <ApiNotice error={undefined} /> : (
        <p role="status">{stateText[session.state]}</p>
      )}
      {phase === "follow_up" && session?.state === "locked" && opensAt !== undefined && (
        <p>เปิดให้เริ่มตั้งแต่ {dateTime(opensAt)} ถึง {dateTime(opensAt + 24 * 3600_000)}</p>
      )}
      {session?.state === "ready" && (
        <>
          <p>เมื่อกดเริ่ม เวลาจะเดินต่อเนื่องและเริ่มใหม่ไม่ได้ ส่งตรวจได้ 5 ครั้ง
            {phase === "follow_up" && " รอบนี้ไม่มีผู้ช่วย AI หรือคำใบ้ แต่เปิดเอกสารอ้างอิง C++ ได้"}</p>
          <div><button type="button" className="primary-button" aria-disabled={action.pending}
            onClick={() => void action.run((signal) => api.changeStudySession(phase, "start", signal), setSession)}>
            เริ่ม{title}</button></div>
        </>
      )}
      {actionError != null && !denied(actionError) && <ApiNotice error={actionError} retry={refresh} />}
      {session?.started_at && (
        <Work phase={phase} userId={userId} session={session} setSession={setSession} refresh={refresh}
          onDenied={onDenied} action={action} hideLabels={hideLabels} />
      )}
    </section>
  );
}

function useStudyAttempt(phase: StudyPhase, kind: AttemptKind, latest: string | undefined, onUpdate: (attempt: StudyAttempt) => void,
  onRefused: (error: unknown) => void) {
  const [attempt, setAttempt] = useState<StudyAttempt>();
  const [error, setError] = useState<unknown>();
  const { pending: sending, error: sendError, run } = useAction();
  const lastRequest = useRef<{ code: string; id: string } | null>(null);
  const pollId = attempt ? (isPending(attempt) ? attempt.id : undefined) : latest;

  useEffect(() => {
    if (!pollId || error != null || sending) return;
    const controller = new AbortController();
    // Load a restored attempt at once, then wait between checks.
    const timer = window.setTimeout(() => {
      api.studyAttempt(pollId, controller.signal).then(
        (next) => { if (!controller.signal.aborted) { setAttempt(next); onUpdate(next); } },
        (cause: unknown) => { if (!controller.signal.aborted) { setError(cause); onRefused(cause); } },
      );
    }, attempt ? 2000 : 0);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [attempt, pollId, error, sending, onUpdate, onRefused]);
  useEffect(() => { if (sendError != null) onRefused(sendError); }, [sendError, onRefused]);

  const busy = sending || (attempt !== undefined && isPending(attempt));
  return {
    attempt, sending, error: error ?? sendError, busy,
    resume: () => setError(undefined),
    showHints: (id: string, hints: string[]) => setAttempt((now) => now?.id === id ? { ...now, hints } : now),
    start: (code: string, onQueued?: () => void) => {
      if (busy) return; // the button stays pressable to keep focus, and a second press would spend a submission
      // Reusing the key after a lost reply returns the same attempt instead of spending another submission.
      const request = lastRequest.current?.code === code ? lastRequest.current : { code, id: crypto.randomUUID() };
      lastRequest.current = request;
      setError(undefined);
      void run((signal) => api.queueStudy(phase, kind, code, request.id, signal), (next) => {
        lastRequest.current = null;
        onQueued?.();
        setAttempt(next);
        onUpdate(next);
      });
    },
  };
}

function Work({ phase, userId, session, setSession, refresh, onDenied, action, hideLabels }: {
  phase: StudyPhase; userId: number; session: StudySession; setSession: ReturnType<typeof useSession>["setSession"];
  refresh: () => void; onDenied: () => void; action: ReturnType<typeof useAction>;
  /** The follow-up measures work without help, so labels from either round disappear while it is open. */
  hideLabels: boolean;
}) {
  const open = session.state === "open";
  const key = draftKey(userId, phase);
  const task = useApiData(useCallback((signal: AbortSignal) => api.studyTask(phase, signal), [phase]), open);
  const [draft, setDraft] = useState(() => storage((store) => store.getItem(key)));
  // Hints belong to the submitted code, so later edits must not replace it.
  const [submitted, setSubmitted] = useState(() => storage((store) => store.getItem(sentKey(userId, phase))));
  const mode = useEditorMode();
  const taskError = task.error;

  const onUpdate = useCallback((attempt: StudyAttempt) => {
    setSession((current) => current && { ...current, submissions_left: attempt.submissions_left });
    if (attempt.kind === "submission" && attempt.status === "accepted") refresh(); // a pass closes the session
  }, [setSession, refresh]);
  const onRefused = useCallback((error: unknown) => {
    if (denied(error)) onDenied();
    else if (error instanceof ApiError && error.status === 409) refresh();
  }, [onDenied, refresh]);
  const run = useStudyAttempt(phase, "run", session.latest?.run, onUpdate, onRefused);
  const submission = useStudyAttempt(phase, "submission", session.latest?.submission, onUpdate, onRefused);

  useEffect(() => { if (taskError != null) onRefused(taskError); }, [taskError, onRefused]);
  useEffect(() => { if (!open) forget(userId, phase); }, [open, userId, phase]);

  const code = draft ?? task.data?.starter_code ?? "";
  const bytes = new TextEncoder().encode(code).length;
  const cannotSend = !open || !task.data || !code.trim() || bytes > 32 * 1024;
  const cannotSubmit = cannotSend || session.submissions_left === 0;
  const router = useRouter();
  const expired = () => router.push("/");
  const labels = !hideLabels && submission.attempt && !isPending(submission.attempt) ? submission.attempt.misconceptions : undefined;

  return (
    <>
      {open && session.deadline_at && <Deadline at={Date.parse(session.deadline_at)} onReached={refresh} />}
      <p role="status">ส่งตรวจได้อีก {session.submissions_left ?? 0} ครั้ง</p>
      {open && !task.data && <ApiNotice error={taskError} retry={task.retry} />}
      {open && task.data && (
        <>
          <Task task={task.data} />
          <div style={{ border: "1px solid var(--line)", borderRadius: "var(--radius-md)", overflow: "hidden" }}>
            <CodeEditor revision={0} language="cpp" code={code} mode={mode}
              onChange={(value) => { setDraft(value); storage((store) => store.setItem(key, value)); }} />
          </div>
          {bytes > 32 * 1024 && <p role="status">ขนาดโค้ดเกิน 32 KiB กรุณาลดขนาดก่อนส่งตรวจ</p>}
          <div className="button-group">
            <button type="button" className="secondary-button" aria-disabled={cannotSend || run.busy}
              onClick={() => { if (!cannotSend) run.start(code); }}>รันตัวอย่าง</button>
            <button type="button" className="primary-button"
              aria-disabled={cannotSubmit || submission.busy}
              onClick={() => {
                if (!cannotSubmit) submission.start(code, () => {
                  setSubmitted(code);
                  storage((store) => store.setItem(sentKey(userId, phase), code));
                });
              }}>ส่งตรวจ</button>
            <button type="button" className="ghost-button" aria-disabled={action.pending}
              onClick={() => {
                if (action.pending || !window.confirm("จบรอบนี้แล้วจะส่งเพิ่มหรือกลับมาแก้ไม่ได้ ต้องการจบหรือไม่?")) return;
                void action.run((signal) => api.changeStudySession(phase, "finish", signal), setSession);
              }}>จบรอบนี้</button>
          </div>
        </>
      )}
      <div className="results-stack">
        {(run.attempt || run.sending || run.error != null) && (
          <AttemptResult title="ผลรันตัวอย่าง" operation={run} onSessionExpired={expired} advice={false} />
        )}
        {(submission.attempt || submission.sending || submission.error != null) && (
          <AttemptResult title="ผลส่งตรวจ" operation={submission} onSessionExpired={expired} advice={false} />
        )}
      </div>
      {!!labels?.length && (
        <div className="detail-section">
          <h3>จุดที่ควรทบทวน</h3>
          <ul>{labels.map((item) => <li key={item.code}>{item.label}</li>)}</ul>
        </div>
      )}
      {open && session.code_help && submission.attempt && !submission.busy && (
        <Hints key={submission.attempt.id} attempt={submission.attempt} source={submitted ?? code}
          show={submission.showHints} onRefused={onRefused} />
      )}
    </>
  );
}

const failedExample = ["wrong_answer", "runtime_error", "time_limit"];

/** Three AI steps for the last submission, one at a time. The server keeps the order and the shown steps. */
function Hints({ attempt, source, show, onRefused }: {
  attempt: StudyAttempt; source: string; show: (id: string, hints: string[]) => void; onRefused: (error: unknown) => void;
}) {
  const { pending, error, run } = useAction();
  useEffect(() => { if (error != null) onRefused(error); }, [error, onRefused]);
  const hints = attempt.hints ?? [];
  const next = hints.length + 1;
  const status = error instanceof ApiError ? error.status : 0;
  if (attempt.status === "compile_error" || !attempt.visible_results.some((row) => failedExample.includes(row.status))) return null;
  return (
    <div className="detail-section">
      <h3>คำใบ้ AI จากโค้ดที่ส่งตรวจล่าสุด</h3>
      <p>AI อาจชี้ผิดบรรทัดได้ ใช้เป็นจุดเริ่มตรวจ แล้วเทียบกับโจทย์ด้วยตัวเอง</p>
      <ol aria-live="polite" style={{ display: "grid", gap: 10, listStyle: "none" }}>
        {hints.map((hint, index) => <li key={index}><strong>{index + 1}. {hintNames[index]}</strong><br />{hint}</li>)}
      </ol>
      {/* Not `disabled`: that drops keyboard focus, and the next step is this same button. `run` ignores a second press. */}
      {next <= hintNames.length && (
        <div><button type="button" className="secondary-button btn-sm" aria-disabled={pending}
          onClick={() => void run((signal) => api.studyHint(attempt.id, next, next === 1 ? source : undefined, signal),
            (result) => show(attempt.id, result.hints))}>
          {pending ? (next === 1 ? "AI กำลังอ่านโค้ด อาจใช้เวลาถึง 1 นาที…" : "กำลังโหลด…") : `ดูขั้นที่ ${next}: ${hintNames[next - 1]}`}</button></div>
      )}
      {status === 422 ? <p role="status">AI ช่วยโค้ดนี้ไม่ได้ ลองส่งตรวจโค้ดล่าสุดอีกครั้ง หรือตรวจต่อด้วยตัวเอง</p>
        : error != null && <ApiNotice error={error} />}
    </div>
  );
}

function Task({ task }: { task: StudyTask }) {
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <h3 style={{ fontSize: "var(--text-lg)", fontWeight: 700 }}>{task.title}</h3>
      <p className="problem-statement">{task.statement}</p>
      <ProblemDetails constraints={task.constraints} examples={task.visible_examples} heading="h4" />
    </div>
  );
}

/** Shows the time left. Only the server ends a session, because this computer's clock may be wrong. */
function Deadline({ at, onReached }: { at: number; onReached: () => void }) {
  const [left, setLeft] = useState<number>();
  useEffect(() => {
    let nextCheck = 0;
    const tick = () => {
      const now = Date.now();
      setLeft(Math.max(0, at - now));
      if (now >= at && now >= nextCheck) { nextCheck = now + 5000; onReached(); }
    };
    const timer = window.setInterval(tick, 1000);
    tick();
    return () => window.clearInterval(timer);
  }, [at, onReached]);
  const seconds = Math.ceil((left ?? 0) / 1000);
  return (
    <p>หมดเวลา {dateTime(at)}{left !== undefined && ` · เหลือ ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")} นาที`}</p>
  );
}
