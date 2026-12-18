"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  api, ApiError, difficultyLabel, isPending, languageLabel, statusLabel,
  type Attempt, type AttemptKind, type Hint, type HintSelection, type Language, type Problem, type Profile,
  type TutorCapabilities,
} from "./api";
import { ApiNotice, useApiData } from "./api-ui";
import { CodeEditor } from "./code-editor";
import { LabPractice } from "./practice";
import { TutorChat } from "./tutor-chat";

type WorkspaceProps = {
  profile: Profile | null;
  onSignIn: () => void;
  onSessionExpired: () => void;
  onActivity: (acceptedId?: number) => void;
};

export function ProblemWorkspace({ id, ...props }: WorkspaceProps & { id: number }) {
  const load = useCallback((signal: AbortSignal) => api.problem(id, signal), [id]);
  const { data, error, retry } = useApiData(load);
  return data ? <Lab key={`${props.profile?.id ?? "guest"}:${id}`} problem={data} {...props} /> : (
    <main className="content"><h1>โจทย์ฝึกปฏิบัติ</h1><ApiNotice error={error} retry={retry} /></main>
  );
}

function useAttempt(kind: AttemptKind, problemId: number, onActivity: WorkspaceProps["onActivity"]) {
  const [attempt, setAttempt] = useState<Attempt>();
  const [attemptCode, setAttemptCode] = useState<string>();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<unknown>();
  const request = useRef<AbortController | null>(null);
  const reportActivity = useRef(onActivity);
  useEffect(() => { reportActivity.current = onActivity; }, [onActivity]);
  useEffect(() => () => request.current?.abort(), []);

  useEffect(() => {
    if (!attempt || !isPending(attempt) || error != null) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const next = await api.attempt(attempt.id, controller.signal);
        if (controller.signal.aborted) return;
        setAttempt(next);
        if (next.kind === "submission" && !isPending(next)) {
          reportActivity.current(next.status === "accepted" ? next.problem_id : undefined);
        }
      } catch (error) {
        if (!controller.signal.aborted) setError(error);
      }
    }, 2000);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [attempt, error]);

  async function start(language: Language, code: string) {
    if (request.current || (attempt && isPending(attempt))) return;
    const controller = new AbortController();
    request.current = controller;
    setAttempt(undefined);
    setAttemptCode(undefined);
    setError(undefined);
    setSending(true);
    try {
      const next = await api.queue(kind, problemId, language, code, controller.signal);
      if (controller.signal.aborted) return;
      setAttemptCode(code);
      setAttempt(next);
      if (kind === "submission") {
        reportActivity.current(next.status === "accepted" ? next.problem_id : undefined);
      }
    } catch (error) {
      if (!controller.signal.aborted) setError(error);
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setSending(false);
    }
  }

  return {
    attempt, attemptCode, sending, error, start,
    busy: sending || (attempt !== undefined && isPending(attempt)),
    resume: () => setError(undefined),
  };
}

type Draft = { code?: string; storageError?: "save" | "clear" };

function draftKey(studentId: number, problemId: number, language: Language) {
  return `lab-tutor:draft:v1:${studentId}:${problemId}:${language}`;
}

function readDraft(studentId: number | undefined, problemId: number, language: Language): Draft {
  if (studentId === undefined || typeof window === "undefined") return {};
  try {
    return { code: window.localStorage.getItem(draftKey(studentId, problemId, language)) ?? undefined };
  } catch {
    return { storageError: "save" };
  }
}

function Lab({ problem, profile, onSignIn, onSessionExpired, onActivity }: WorkspaceProps & { problem: Problem }) {
  const [language, setLanguage] = useState<Language>("c");
  const studentId = profile?.id;
  const [drafts, setDrafts] = useState<Record<Language, Draft>>(() => ({
    c: readDraft(studentId, problem.id, "c"),
    cpp: readDraft(studentId, problem.id, "cpp"),
  }));
  const [editorRevision, setEditorRevision] = useState(0);
  const run = useAttempt("run", problem.id, onActivity);
  const submission = useAttempt("submission", problem.id, onActivity);
  const draft = drafts[language];
  const code = draft.code ?? problem.starter_code.find((starter) => starter.language === language)?.code ?? "";
  const tooLarge = new TextEncoder().encode(code).byteLength > 32768;
  const cannotJudge = !profile || !code.trim() || tooLarge || code.includes("\0") || run.sending || submission.sending;
  const failedSubmission = submission.attempt?.status === "wrong_answer" || submission.attempt?.status === "time_limit"
    || submission.attempt?.status === "compile_error" || submission.attempt?.status === "runtime_error";
  const capability = useApiData(api.tutorCapabilities);
  // Hints and chat spend one budget, which only goes down, so the lowest count either has seen is current.
  const [quota, setQuota] = useState<number>();
  const reportQuota = useCallback((left: number) => setQuota((seen) => Math.min(seen ?? left, left)), []);
  const matchingAttempts = [run, submission].flatMap(({ attempt, attemptCode }) =>
    attemptCode === code && attempt?.language === language && !isPending(attempt) ? [attempt] : [],
  );
  const feedbackAttempt = matchingAttempts.find((attempt) => attempt.visible_results.length > 0)?.id;

  function saveDraft(value: string) {
    const next: Draft = { code: value };
    if (studentId !== undefined) {
      try {
        window.localStorage.setItem(draftKey(studentId, problem.id, language), value);
      } catch {
        next.storageError = "save";
      }
    }
    setDrafts((current) => ({ ...current, [language]: next }));
  }

  function clearDraft() {
    if (studentId === undefined || !window.confirm(`ลบแบบร่าง ${languageLabel[language]} ของโจทย์นี้และคืนค่าโค้ดเริ่มต้นหรือไม่?`)) return;
    try {
      window.localStorage.removeItem(draftKey(studentId, problem.id, language));
    } catch {
      setDrafts((current) => ({ ...current, [language]: { ...current[language], storageError: "clear" } }));
      return;
    }
    setDrafts((current) => ({ ...current, [language]: {} }));
    setEditorRevision((revision) => revision + 1);
  }

  return (
    <main className="lab-layout mock-lab live-lab">
      <section className="problem-pane" aria-labelledby="problem-title">
        <p className="eyebrow">{problem.topic} · {difficultyLabel[problem.difficulty]}</p>
        <h1 id="problem-title">{problem.title}</h1>
        <p className="live-text">{problem.statement}</p>
        {profile && capability.data?.practice && (
          <LabPractice courseId={problem.course_id} problemId={problem.id} onSessionExpired={onSessionExpired} />
        )}
        {problem.constraints && (
          <div className="detail-block"><h2>ข้อจำกัด</h2><p className="live-text">{problem.constraints}</p></div>
        )}
        <div className="detail-block">
          <h2>ตัวอย่างที่เปิดเผย</h2>
          {problem.visible_examples.length === 0 && <p>ยังไม่มีตัวอย่าง</p>}
          {problem.visible_examples.map(({ input, expected_output }, index) => (
            <section className="live-example" key={index}>
              <h3>ตัวอย่าง {index + 1}</h3>
              <p>ข้อมูลนำเข้า</p><pre>{input}</pre>
              <p>ผลลัพธ์ที่คาดหวัง</p><pre>{expected_output}</pre>
            </section>
          ))}
        </div>
        <Tutor key={problem.id} problemId={problem.id} profile={profile} onSignIn={onSignIn}
          onSessionExpired={onSessionExpired} onActivity={onActivity} offerHelp={failedSubmission}
          language={language} code={code} attemptId={feedbackAttempt} capability={capability}
          quota={quota} onQuota={reportQuota} />
        {capability.data?.chat === true && (
          <TutorChat problemId={problem.id} profile={profile} onSignIn={onSignIn}
            onSessionExpired={onSessionExpired} language={language} code={code} attemptId={matchingAttempts[0]?.id}
            quota={quota} onQuota={reportQuota} />
        )}
      </section>
      <section className="editor-pane" aria-label="พื้นที่เขียนและทดสอบโค้ด">
        <div className="editor-toolbar mock-toolbar">
          <label htmlFor="language">ภาษา</label>
          <select id="language" value={language} onChange={(event) => {
            const value = event.target.value;
            if (value === "c" || value === "cpp") setLanguage(value);
          }}>
            <option value="c">C</option>
            <option value="cpp">C++</option>
          </select>
        </div>
        <CodeEditor revision={editorRevision} language={language} code={code} onChange={saveDraft} />
        {studentId !== undefined && (
          <div className="mock-controls">
            <p role="status">
              {draft.storageError === "clear" ? "ลบแบบร่างไม่ได้ กรุณาลองอีกครั้ง"
                : draft.storageError === "save" ? "เข้าถึงแบบร่างในเบราว์เซอร์ไม่ได้ คัดลอกโค้ดก่อนออกจากหน้านี้"
                : draft.code !== undefined ? "บันทึกแบบร่างในเบราว์เซอร์นี้แล้ว"
                : "ระบบจะบันทึกแบบร่างในเบราว์เซอร์นี้เมื่อคุณแก้ไขโค้ด"}
            </p>
            {draft.code !== undefined && (
              <button className="secondary-button" onClick={clearDraft}>ลบแบบร่าง {languageLabel[language]}</button>
            )}
          </div>
        )}
        <div className="mock-controls">
          {!profile && <button className="secondary-button" onClick={onSignIn}>เข้าสู่ระบบเพื่อรันหรือส่งโค้ด</button>}
          <div className="editor-actions">
            <button className="secondary-button" disabled={cannotJudge || run.busy}
              onClick={() => void run.start(language, code)}>รันตัวอย่าง</button>
            <button className="primary-button" disabled={cannotJudge || submission.busy}
              onClick={() => void submission.start(language, code)}>ส่งตรวจทั้งหมด</button>
          </div>
          {tooLarge && <p role="status">โค้ดต้องมีขนาดไม่เกิน 32 KiB</p>}
        </div>
        <AttemptResult title="ผลตัวอย่าง" operation={run} onSessionExpired={onSessionExpired} />
        <AttemptResult title="ผลส่งตรวจทั้งหมด" operation={submission} onSessionExpired={onSessionExpired} />
      </section>
    </main>
  );
}

function AttemptResult({ title, operation, onSessionExpired }: {
  title: string; operation: ReturnType<typeof useAttempt>; onSessionExpired: () => void;
}) {
  const { attempt, sending, error, resume } = operation;
  const expired = error instanceof ApiError && error.status === 401;
  return (
    <section className="results mock-results">
      <h2>{title}</h2>
      <p role="status">
        {sending ? "กำลังส่งคำขอ…" : attempt ? `${languageLabel[attempt.language]} · ${statusLabel[attempt.status]}`
          : error == null ? "ยังไม่มีผลการตรวจ" : "ยังไม่ได้รับรหัสรายการตรวจ"}
      </p>
      {error instanceof ApiError && error.detail === "Judging is limited to team and demo accounts"
        ? <p className="notice" role="status">บัญชีนี้ยังไม่ได้รับสิทธิ์ให้รันหรือส่งโค้ดในระบบนี้ กรุณาติดต่อผู้ดูแล</p>
        : error != null && <ApiNotice error={error} />}
      {expired && <button className="secondary-button" onClick={onSessionExpired}>เข้าสู่ระบบอีกครั้ง</button>}
      {!expired && error != null && attempt && isPending(attempt) && (
        <button className="secondary-button" onClick={resume}>ตรวจสอบรายการเดิมอีกครั้ง</button>
      )}
      {attempt?.compile_output && (
        <>
          <h3>ข้อความจากคอมไพเลอร์</h3>
          <pre className="live-text">{attempt.compile_output}</pre>
        </>
      )}
      {attempt && attempt.visible_results.length > 0 && (
        <ul>
          {attempt.visible_results.map((result) => (
            <li key={result.example}>
              ตัวอย่าง {result.example} · {statusLabel[result.status]}
              {result.stdout && <pre>{result.stdout}</pre>}
            </li>
          ))}
        </ul>
      )}
      {attempt?.kind === "submission" && attempt.hidden_summary && (
        <p>กรณีทดสอบที่ซ่อน · ผ่าน {attempt.hidden_summary.passed} จาก {attempt.hidden_summary.total}</p>
      )}
    </section>
  );
}

function Tutor({
  problemId, profile, onSignIn, onSessionExpired, onActivity, offerHelp, language, code, attemptId, capability, quota, onQuota,
}: WorkspaceProps & {
  problemId: number; offerHelp: boolean; language: Language; code: string; attemptId?: string;
  capability: ReturnType<typeof useApiData<TutorCapabilities>>;
  quota?: number; onQuota: (left: number) => void;
}) {
  const [added, setAdded] = useState<Hint[]>([]);
  const loadHistory = useCallback((signal: AbortSignal) => api.hintHistory(problemId, signal), [problemId]);
  const history = useApiData(loadHistory, profile !== null);
  // A hint requested in this view replaces the saved one for its level.
  const hints = [...new Map([...(history.data ?? []), ...added].map((hint) => [hint.level, hint])).values()]
    .sort((a, b) => a.level - b.level);
  // The lowest level still missing: older histories can have gaps.
  const nextLevel = [1, 2, 3].find((level) => !hints.some((hint) => hint.level === level)) ?? 4;
  // Until the saved hints are known, asking for one could spend quota on a level already received.
  const historyReady = history.data !== undefined;
  // One key per level being asked for, so a retry cannot spend a second quota slot.
  const requestKey = useRef<{ level: number; id: string } | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<unknown>();
  const request = useRef<AbortController | null>(null);
  const pilot = language === "cpp" && capability.data?.qwen_cpp_pilot === true;
  useEffect(() => () => request.current?.abort(), []);
  const expired = [error, history.error].some((failure) => failure instanceof ApiError && failure.status === 401);
  const unavailable = pilot && error instanceof ApiError && error.status === 503;
  const invalidCode = pilot && (!code.trim() || Array.from(code).length > 3800 || code.includes("\0"));
  const quotas = hints.flatMap((hint) => hint.quota_remaining ?? []);
  if (quota !== undefined && (pilot || quotas.length)) quotas.push(quota);
  const remainingQuota = quotas.length ? Math.min(...quotas) : undefined;
  const quotaExhausted = pilot && (remainingQuota === 0 || (
    error instanceof ApiError && error.status === 429 && error.retryAfter === null
  ));

  async function getHint() {
    if (request.current || nextLevel > 3 || !historyReady || !capability.data || invalidCode || quotaExhausted) return;
    const controller = new AbortController();
    request.current = controller;
    setError(undefined);
    setPending(true);
    try {
      const level = nextLevel;
      if (requestKey.current?.level !== level) requestKey.current = null;
      const selection: HintSelection | Pick<HintSelection, "level"> = capability.data.legacy ? { level } : {
        level,
        language,
        ...(pilot ? { source_code: code, attempt_id: attemptId } : {}),
        ...(pilot || capability.data.practice ? {
          request_id: (requestKey.current ??= { level, id: crypto.randomUUID() }).id,
        } : {}),
      };
      const hint = await api.hint(problemId, selection, controller.signal);
      if (controller.signal.aborted) return;
      requestKey.current = null;
      if (hint.quota_remaining !== undefined) onQuota(hint.quota_remaining);
      setAdded((shown) => [...shown, hint]);
      onActivity();
    } catch (error) {
      if (!controller.signal.aborted) setError(error);
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return (
    <aside className="hint-card" aria-labelledby="hint-title">
      <h2 id="hint-title">คำใบ้</h2>
      {offerHelp && hints.length === 0 && <p>ลองขอคำใบ้เพื่อทบทวนแนวคิด</p>}
      <div aria-live="polite">
        {hints.map((hint) => <p className="live-text" key={hint.level}><strong>คำใบ้ {hint.level}</strong> {hint.hint}</p>)}
        {pending && <p>กำลังโหลดคำใบ้…</p>}
      </div>
      {unavailable ? <p role="status">คำใบ้ AI ยังไม่พร้อมใช้งาน กรุณาลองใหม่อีกครั้ง</p>
        : error != null && !quotaExhausted && <ApiNotice error={error} />}
      {quotaExhausted ? <p role="status">ใช้คำใบ้ AI สำหรับโจทย์นี้ครบแล้ว</p>
        : remainingQuota !== undefined && <p role="status">คำใบ้ AI คงเหลือ {remainingQuota} ครั้ง</p>}
      {capability.error != null && <ApiNotice error={capability.error} retry={capability.retry} />}
      {history.error != null && <ApiNotice error={history.error} retry={history.retry} />}
      {invalidCode && <p role="status">ใส่โค้ด C++ ไม่เกิน 3,800 ตัวอักษรเพื่อขอคำใบ้</p>}
      {!profile || expired ? (
        <button className="secondary-button" onClick={expired ? onSessionExpired : onSignIn}>เข้าสู่ระบบเพื่อขอคำใบ้</button>
      ) : nextLevel <= 3 && (
        <button className="secondary-button"
          disabled={pending || !historyReady || !capability.data || invalidCode || quotaExhausted}
          onClick={() => void getHint()}>
          {hints.length ? "ขอคำใบ้ถัดไป" : "ขอคำใบ้"}
        </button>
      )}
    </aside>
  );
}
