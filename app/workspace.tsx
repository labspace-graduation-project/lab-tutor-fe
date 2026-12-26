"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  api, ApiError, isPending, languageLabel, statusLabel,
  type Attempt, type AttemptKind, type Hint, type HintSelection, type Language, type Problem, type Profile,
  type TutorCapabilities,
} from "./api";
import { ApiNotice, useApiData } from "./api-ui";
import { CodeEditor, useEditorMode } from "./code-editor";
import {
  AlertTriangleIcon, CheckCircleIcon, CodeIcon, LightbulbIcon, LoaderIcon,
  LogInIcon, PlayIcon, RefreshIcon, SendIcon, ShieldIcon, TerminalIcon, TrashIcon,
} from "./icons";
import { CodeSteps } from "./code-steps";
import { LabPractice, PracticeNotice } from "./practice";
import { WorkspaceTabs } from "./navigation";
import { TutorChat } from "./tutor-chat";
import {
  AttemptStepper, CardSkeleton, DifficultyBadge, ExpandableLog, StatusBadge, statusGuidance, statusTone,
} from "./ui";

type WorkspaceProps = {
  profile: Profile | null;
  onSignIn: () => void;
  onSessionExpired: () => void;
  onActivity: (acceptedId?: number) => void;
};

export function ProblemWorkspace({ id, ...props }: WorkspaceProps & { id: number }) {
  const load = useCallback((signal: AbortSignal) => api.problem(id, signal), [id]);
  const { data, error, retry } = useApiData(load);
  if (data) return <Lab key={`${props.profile?.id ?? "guest"}:${id}`} problem={data} {...props} />;
  return (
    <main className="content">
      <div className="page-header">
        <h1>โจทย์ฝึกปฏิบัติ</h1>
      </div>
      {error != null ? (
        <div className="panel panel-padded"><ApiNotice error={error} retry={retry} /></div>
      ) : (
        <CardSkeleton count={2} />
      )}
    </main>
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
  const [mobileTab, setMobileTab] = useState<"problem" | "editor">("problem");
  const studentId = profile?.id;
  const [drafts, setDrafts] = useState<Record<Language, Draft>>(() => ({
    c: readDraft(studentId, problem.id, "c"),
    cpp: readDraft(studentId, problem.id, "cpp"),
  }));
  const [editorRevision, setEditorRevision] = useState(0);
  const editorMode = useEditorMode();
  const run = useAttempt("run", problem.id, onActivity);
  const submission = useAttempt("submission", problem.id, onActivity);
  const draft = drafts[language];
  const code = draft.code ?? problem.starter_code.find((starter) => starter.language === language)?.code ?? "";
  const tooLarge = new TextEncoder().encode(code).byteLength > 32768;
  const cannotJudge = !profile || !code.trim() || tooLarge || code.includes("\0") || run.sending || submission.sending;
  const failedSubmission = submission.attempt?.status === "wrong_answer" || submission.attempt?.status === "time_limit"
    || submission.attempt?.status === "compile_error" || submission.attempt?.status === "runtime_error";
  const capability = useApiData(api.tutorCapabilities);
  const practiceEnabled = !!profile && capability.data?.practice === true;
  const skills = useApiData(useCallback((signal: AbortSignal) =>
    api.practiceSkills(problem.course_id, signal), [problem.course_id]), practiceEnabled);
  const skill = skills.data?.find((entry) => entry.lab_problem_id === problem.id);
  const [activity, setActivity] = useState<"check" | "lesson">();
  const [lessonVisit, setLessonVisit] = useState(0);

  const languageSelect = useRef<HTMLSelectElement>(null);
  const returningToEditor = useRef(false);

  function changeActivity(next?: "check" | "lesson") {
    if (!next) {
      returningToEditor.current = true;
      setMobileTab("editor");
    }
    setActivity(next);
  }

  // The mobile editor must be visible before its first control can take focus.
  useEffect(() => {
    if (returningToEditor.current && !activity) {
      returningToEditor.current = false;
      languageSelect.current?.focus();
    }
  }, [activity]);

  function openLesson() {
    setMobileTab("problem");
    setActivity("lesson");
    setLessonVisit((visit) => visit + 1);
  }
  // Hints and chat spend one budget, which only goes down, so the lowest count either has seen is current.
  const [quota, setQuota] = useState<number>();
  const reportQuota = useCallback((left: number) => setQuota((seen) => Math.min(seen ?? left, left)), []);
  const matchingAttempts = [run, submission].flatMap(({ attempt, attemptCode }) =>
    attemptCode === code && attempt?.language === language && !isPending(attempt) ? [attempt] : [],
  );
  const feedbackAttempt = matchingAttempts.find((attempt) => attempt.visible_results.length > 0)?.id;
  const codeHelp = language === "cpp" && capability.data?.code_help_languages?.includes("cpp") === true;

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
    <>
      <WorkspaceTabs mobileTab={mobileTab} setMobileTab={setMobileTab} />

      <main className={`workspace-layout mobile-tab-${mobileTab}`}>
        {/* Left Pane: Problem Description & AI Tutor */}
        <section id="problem-pane" className="problem-pane" aria-labelledby="problem-title">
          <div className="problem-header">
            <div className="problem-tags">
              <span className="tag-chip">{problem.topic}</span>
              <DifficultyBadge difficulty={problem.difficulty} />
            </div>
            <h1 id="problem-title">{problem.title}</h1>
          </div>

          <p className="problem-statement">{problem.statement}</p>

          {practiceEnabled && skills.error != null && (
            <PracticeNotice error={skills.error} retry={skills.retry} onSessionExpired={onSessionExpired} />
          )}
          {practiceEnabled && skill && (
            <LabPractice key={lessonVisit} skill={skill} activity={activity} setActivity={changeActivity}
              onSessionExpired={onSessionExpired} />
          )}

          <ProblemDetails constraints={problem.constraints} examples={problem.visible_examples} />

          <Tutor
            key={problem.id}
            problemId={problem.id}
            profile={profile}
            onSignIn={onSignIn}
            onSessionExpired={onSessionExpired}
            onActivity={onActivity}
            offerHelp={failedSubmission}
            language={language}
            code={code}
            attemptId={feedbackAttempt}
            capability={capability}
            quota={quota}
            onQuota={reportQuota}
          />

          {codeHelp ? (
            <CodeSteps
              problemId={problem.id}
              profile={profile}
              onSignIn={onSignIn}
              onSessionExpired={onSessionExpired}
              code={code}
              submission={matchingAttempts.find((item) => item.kind === "submission")}
              judging={submission.busy}
              quota={quota}
              onQuota={reportQuota}
            />
          ) : capability.data?.chat === true && (
            <TutorChat
              problemId={problem.id}
              profile={profile}
              onSignIn={onSignIn}
              onSessionExpired={onSessionExpired}
              language={language}
              code={code}
              attemptId={matchingAttempts[0]?.id}
              quota={quota}
              onQuota={reportQuota}
            />
          )}
        </section>

        {/* Right Pane: Editor, Actions & Results */}
        <section id="editor-pane" className="editor-pane" aria-label="พื้นที่เขียนและทดสอบโค้ด">
          <div className="editor-toolbar">
            <div className="editor-toolbar-group">
              <CodeIcon size={16} style={{ color: "var(--brand)" }} />
              <label htmlFor="language">ภาษา</label>
              <select
                ref={languageSelect}
                id="language"
                value={language}
                onChange={(event) => {
                  const value = event.target.value;
                  if (value === "c" || value === "cpp") setLanguage(value);
                }}
              >
                <option value="c">C</option>
                <option value="cpp">C++</option>
              </select>
            </div>
            <div className="editor-toolbar-group">
              {!editorMode.loadFailed && (
                <button type="button" className="ghost-button btn-sm" onClick={editorMode.toggle}>
                  <TerminalIcon size={14} />
                  <span>{editorMode.usePlain ? "ใช้ Monaco" : "โหมดข้อความ"}</span>
                </button>
              )}
              {studentId !== undefined && draft.code !== undefined && (
                <button type="button" className="danger-ghost-button btn-sm" onClick={clearDraft}>
                  <TrashIcon size={14} />
                  <span>ลบแบบร่าง</span>
                </button>
              )}
            </div>
          </div>

          <CodeEditor
            revision={editorRevision}
            language={language}
            code={code}
            onChange={saveDraft}
            mode={editorMode}
          />

          <div className="editor-footer">
            {studentId !== undefined ? (
              <p className="draft-status" role="status">
                <span
                  className={`draft-dot${
                    draft.storageError ? " is-error" : draft.code !== undefined ? "" : " is-idle"
                  }`}
                  aria-hidden="true"
                />
                <span>
                  {draft.storageError === "clear" ? "ลบแบบร่างไม่ได้ กรุณาลองอีกครั้ง"
                    : draft.storageError === "save" ? "บันทึกแบบร่างไม่ได้ โปรดคัดลอกโค้ดเก็บไว้"
                    : draft.code !== undefined ? "บันทึกแบบร่างในเบราว์เซอร์แล้ว"
                    : "บันทึกอัตโนมัติในเบราว์เซอร์เมื่อแก้ไขโค้ด"}
                </span>
              </p>
            ) : (
              <button type="button" className="ghost-button btn-sm" onClick={onSignIn}>
                <LogInIcon size={15} />
                <span>เข้าสู่ระบบเพื่อรันหรือส่งโค้ด</span>
              </button>
            )}

            <div className="button-group">
              <button
                type="button"
                className="secondary-button"
                disabled={cannotJudge || run.busy}
                onClick={() => void run.start(language, code)}
              >
                {run.busy ? <LoaderIcon size={15} /> : <PlayIcon size={15} />}
                <span>รันตัวอย่าง</span>
              </button>
              <button
                type="button"
                className="primary-button"
                disabled={cannotJudge || submission.busy}
                onClick={() => void submission.start(language, code)}
              >
                {submission.busy ? <LoaderIcon size={15} /> : <SendIcon size={15} />}
                <span>ส่งตรวจทั้งหมด</span>
              </button>
            </div>
          </div>

          {tooLarge && (
            <div style={{ padding: "0 18px 12px", background: "var(--bg-surface)" }}>
              <div className="notice notice-warning" role="status">
                <div className="notice-body">
                  <AlertTriangleIcon size={16} className="notice-icon" />
                  <span>ขนาดโค้ดเกิน 32 KiB กรุณาลดขนาดไฟล์ก่อนส่งตรวจ</span>
                </div>
              </div>
            </div>
          )}

          <div className="results-stack">
            <AttemptResult title="ผลรันตัวอย่าง" operation={run} onSessionExpired={onSessionExpired} />
            <AttemptResult title="ผลส่งตรวจทั้งหมด" operation={submission} onSessionExpired={onSessionExpired}
              practice={practiceEnabled ? { skillId: skill?.id, openLesson } : undefined} />
          </div>
        </section>
      </main>
    </>
  );
}

export function ProblemDetails({ constraints, examples, heading: Heading = "h2" }: {
  constraints: string; examples: Problem["visible_examples"]; heading?: "h2" | "h4";
}) {
  return (
    <>
      {constraints && (
        <div className="detail-section">
          <Heading>ข้อจำกัด</Heading>
          <div className="constraint-box">{constraints}</div>
        </div>
      )}

      <div className="detail-section">
        <Heading>ตัวอย่างที่เปิดเผย</Heading>
        {examples.length === 0 ? (
          <p className="page-subtitle">ยังไม่มีตัวอย่างสำหรับโจทย์นี้</p>
        ) : (
          examples.map(({ input, expected_output }, index) => (
            <article className="example-card" key={index}>
              <div className="example-card-head">ตัวอย่าง {index + 1}</div>
              <div className="example-grid">
                <div className="example-field">
                  <span className="example-label">ข้อมูลนำเข้า</span>
                  <pre className="example-pre">{input}</pre>
                </div>
                <div className="example-field">
                  <span className="example-label">ผลลัพธ์ที่คาดหวัง</span>
                  <pre className="example-pre">{expected_output}</pre>
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </>
  );
}

export function AttemptResult({ title, operation, onSessionExpired, practice, advice = true }: {
  /** The study withholds advice on failed attempts because it counts as help. */
  advice?: boolean;
  practice?: { skillId?: number; openLesson: () => void };
  title: string; onSessionExpired: () => void;
  operation: { attempt?: Omit<Attempt, "problem_id">; sending: boolean; error?: unknown; resume: () => void };
}) {
  const { attempt, sending, error, resume } = operation;
  const expired = error instanceof ApiError && error.status === 401;
  const tone = attempt ? statusTone(attempt.status) : sending ? "running" : error != null ? "error" : "idle";
  const failed = attempt !== undefined && !isPending(attempt) && !["accepted", "judging_error"].includes(attempt.status);
  const guidance = attempt && (advice || !failed) ? statusGuidance(attempt.status) : null;
  const showStepper = sending || attempt !== undefined;

  return (
    <section className={`result-card${tone !== "idle" ? ` is-${tone}` : ""}`}>
      <div className="result-card-head">
        <h2>{title}</h2>
        <div className="result-meta" role="status">
          {sending ? (
            <StatusBadge status="queued" label="กำลังส่งคำขอ…" />
          ) : attempt ? (
            <>
              <span className="tag-chip">{languageLabel[attempt.language]}</span>
              <StatusBadge status={attempt.status} />
            </>
          ) : error != null ? (
            <StatusBadge status="judging_error" label="ส่งคำขอไม่สำเร็จ" />
          ) : (
            <span>ยังไม่มีผลการตรวจ</span>
          )}
        </div>
      </div>

      {showStepper && <AttemptStepper status={attempt?.status} sending={sending} />}

      {guidance && <p className="result-guidance">{guidance}</p>}

      {error instanceof ApiError && error.detail === "Judging is limited to team and demo accounts" ? (
        <div className="notice notice-warning" role="status">
          <div className="notice-body">
            <AlertTriangleIcon size={16} className="notice-icon" />
            <div className="notice-text">
              <strong>บัญชีนี้ยังไม่ได้รับสิทธิ์ส่งโค้ด</strong>
              <span>ระบบตรวจโค้ดเปิดเฉพาะบัญชีทีมและบัญชีทดสอบในขณะนี้ กรุณาติดต่อผู้ดูแล</span>
            </div>
          </div>
        </div>
      ) : (
        error != null && <ApiNotice error={error} />
      )}

      {expired && (
        <div>
          <button type="button" className="secondary-button btn-sm" onClick={onSessionExpired}>
            <LogInIcon size={14} /> เข้าสู่ระบบอีกครั้ง
          </button>
        </div>
      )}

      {!expired && error != null && attempt && isPending(attempt) && (
        <div>
          <button type="button" className="secondary-button btn-sm" onClick={resume}>
            <RefreshIcon size={14} /> ตรวจสอบรายการเดิมอีกครั้ง
          </button>
        </div>
      )}

      {attempt?.compile_output && (
        <ExpandableLog
          title="ข้อความจากคอมไพเลอร์"
          summary="คลิกเพื่อย่อ/ขยายรายละเอียด"
          content={attempt.compile_output}
          tone="error"
          defaultOpen
        />
      )}

      {attempt && attempt.visible_results.length > 0 && (
        <ul className="test-result-list">
          {attempt.visible_results.map((result) => (
            <li className="test-result-item" key={result.example}>
              <div className="test-result-row">
                <span>ตัวอย่าง {result.example}</span>
                <StatusBadge status={result.status} label={statusLabel[result.status]} />
              </div>
              {result.stdout && (
                <ExpandableLog
                  title={`ผลลัพธ์ที่ได้ (stdout)`}
                  content={result.stdout}
                  tone={result.status === "accepted" ? "neutral" : "error"}
                  defaultOpen={result.status !== "accepted"}
                />
              )}
            </li>
          ))}
        </ul>
      )}

      {practice && attempt?.kind === "submission" && !isPending(attempt) && !!attempt.diagnostics?.length && (
        <div className="detail-section">
          <h3>จุดที่ควรทบทวน</h3>
          <ul>
            {attempt.diagnostics.map((item) => (
              <li key={item.skill_id + ":" + item.code}>
                <span>{item.label}</span>{" "}
                {item.lesson_available && item.skill_id === practice.skillId && (
                  <button type="button" className="secondary-button btn-sm" onClick={practice.openLesson}
                    aria-label={`ทบทวนบทเรียนเรื่อง ${item.label}`}>
                    ทบทวนบทเรียน
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {attempt?.kind === "submission" && attempt.hidden_summary && (
        <div className="hidden-summary-box">
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <ShieldIcon size={16} style={{ color: "var(--brand)" }} />
            กรณีทดสอบที่ซ่อน
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: attempt.hidden_summary.passed === attempt.hidden_summary.total ? "var(--success)" : "var(--ink)" }}>
            {attempt.hidden_summary.passed === attempt.hidden_summary.total && <CheckCircleIcon size={16} />}
            ผ่าน {attempt.hidden_summary.passed} / {attempt.hidden_summary.total}
          </span>
        </div>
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
    <aside className="tutor-card" aria-labelledby="hint-title">
      <div className="tutor-card-head">
        <h2 id="hint-title" className="tutor-title">
          <LightbulbIcon size={18} />
          <span>คำใบ้ทีละขั้น</span>
        </h2>
        <div className="hint-steps" aria-label={`เปิดคำใบ้แล้ว ${hints.length} จาก 3 ระดับ`}>
          {[1, 2, 3].map((step) => (
            <span
              key={step}
              className={`hint-step-dot${hints.some((h) => h.level === step) ? " is-revealed" : ""}`}
            />
          ))}
        </div>
      </div>

      {offerHelp && hints.length === 0 && (
        <p style={{ fontSize: "var(--text-sm)", color: "var(--emerald-800)" }}>
          ติดขัดใช่ไหม? ลองเปิดคำใบ้ระดับแรกเพื่อทบทวนแนวคิดได้โดยไม่เสียความภูมิใจ
        </p>
      )}

      {!offerHelp && hints.length === 0 && profile && !expired && (
        <p style={{ fontSize: "var(--text-sm)", color: "var(--ink-secondary)" }}>
          ระบบจะแสดงคำใบ้เมื่อคุณกดขอเท่านั้น ครั้งละ 1 ระดับ (สูงสุด 3 ระดับ)
        </p>
      )}

      <div aria-live="polite" style={{ display: "grid", gap: 10 }}>
        {hints.map((hint) => (
          <div className="hint-item" key={hint.level}>
            <span className="hint-item-label">คำใบ้ระดับ {hint.level}</span>
            <p>{hint.hint}</p>
          </div>
        ))}
        {pending && (
          <p className="session-loading-status" style={{ justifySelf: "start" }}>
            <LoaderIcon size={15} /> กำลังโหลดคำใบ้…
          </p>
        )}
      </div>

      {unavailable ? (
        <div className="notice notice-warning" role="status">
          <div className="notice-body">
            <AlertTriangleIcon size={16} className="notice-icon" />
            <span>คำใบ้ AI ยังไม่พร้อมใช้งานในขณะนี้ กรุณาลองใหม่อีกครั้ง</span>
          </div>
        </div>
      ) : (
        error != null && !quotaExhausted && <ApiNotice error={error} />
      )}

      {quotaExhausted ? (
        <p style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }} role="status">
          ใช้คำใบ้ AI สำหรับโจทย์นี้ครบแล้ว
        </p>
      ) : (
        remainingQuota !== undefined && (
          <p style={{ fontSize: "var(--text-xs)", color: "var(--ink-secondary)", fontWeight: 600 }} role="status">
            โควตาคำตอบ AI คงเหลือ {remainingQuota} ครั้ง
          </p>
        )
      )}

      {capability.error != null && <ApiNotice error={capability.error} retry={capability.retry} />}
      {history.error != null && <ApiNotice error={history.error} retry={history.retry} />}
      {invalidCode && (
        <p style={{ fontSize: "var(--text-xs)", color: "var(--warning)" }} role="status">
          ใส่โค้ด C++ ไม่เกิน 3,800 ตัวอักษรเพื่อขอคำใบ้
        </p>
      )}

      <div>
        {!profile || expired ? (
          <button type="button" className="secondary-button btn-sm" onClick={expired ? onSessionExpired : onSignIn}>
            <LogInIcon size={14} /> เข้าสู่ระบบเพื่อขอคำใบ้
          </button>
        ) : nextLevel <= 3 ? (
          <button
            type="button"
            className="primary-button btn-sm"
            disabled={pending || !historyReady || !capability.data || invalidCode || quotaExhausted}
            onClick={() => void getHint()}
          >
            <LightbulbIcon size={14} />
            <span>{hints.length ? `ขอคำใบ้ระดับ ${nextLevel}` : "ขอคำใบ้"}</span>
          </button>
        ) : (
          <span className="status-badge status-success">
            <CheckCircleIcon size={14} /> เปิดคำใบ้ครบทั้ง 3 ระดับแล้ว
          </span>
        )}
      </div>
    </aside>
  );
}
