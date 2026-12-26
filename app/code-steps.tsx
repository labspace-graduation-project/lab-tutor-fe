"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError, errorMessage, type Attempt, type Profile } from "./api";
import { ApiNotice, useApiData } from "./api-ui";
import { LightbulbIcon, LoaderIcon, LogInIcon } from "./icons";

type Props = {
  problemId: number;
  profile: Profile | null;
  code: string;
  /** The finished C++ submission of exactly this code, if there is one. */
  submission?: Attempt;
  judging: boolean;
  onSignIn: () => void;
  onSessionExpired: () => void;
  quota?: number;
  onQuota: (left: number) => void;
};
type History = Awaited<ReturnType<typeof api.chat>>;
type Step = { attempt: string; level: number; text: string };

export const names = ["แนวคิด", "จุดที่ควรดู", "ขั้นตอนถัดไป"];
const expired = (error: unknown) => error instanceof ApiError && error.status === 401;
const stepsOf = (history: History): Step[] => history.messages.flatMap((item) =>
  item.role === "tutor" && item.attempt_id && item.hint_level
    ? [{ attempt: item.attempt_id, level: item.hint_level, text: item.content }] : []);

/** Why this code cannot get hints, or an empty string when it can. */
function blocked(submission: Attempt | undefined, code: string, judging: boolean) {
  if (judging) return "กำลังตรวจโค้ด รอผลตรวจก่อน แล้วจึงขอคำใบ้ได้";
  if (!submission) return "ส่งตรวจโค้ด C++ นี้ก่อน แล้วจึงขอคำใบ้จากผลตรวจได้";
  if (submission.status === "judging_error") return "ระบบตรวจไม่สำเร็จ กรุณาส่งตรวจอีกครั้ง";
  if (submission.status === "accepted") return "โค้ดนี้ผ่านแล้ว ไม่ต้องใช้คำใบ้";
  if (submission.status === "compile_error") return "โค้ดยังคอมไพล์ไม่ผ่าน ลองอ่านข้อความจากคอมไพเลอร์ในผลตรวจก่อน";
  if (!submission.visible_results.some((row) => ["wrong_answer", "runtime_error", "time_limit"].includes(row.status))) {
    return "ตัวอย่างที่เปิดเผยผ่านทั้งหมด AI จึงยังชี้จุดไม่ได้ ลองใช้คำใบ้ของโจทย์ในหน้านี้";
  }
  return Array.from(code).length > 6000 ? "โค้ดยาวเกิน 6,000 ตัวอักษร ลองใช้คำใบ้ของโจทย์ในหน้านี้" : "";
}

export function CodeSteps(props: Props) {
  const { problemId, profile, onSignIn, onSessionExpired } = props;
  const load = useCallback((signal: AbortSignal) => api.chat(problemId, signal), [problemId]);
  const history = useApiData(load, !!profile);
  const [signedOut, setSignedOut] = useState(false);
  return (
    <section className="tutor-card" style={{ background: "var(--bg-surface)", borderColor: "var(--border)" }} aria-labelledby="steps-title">
      <div className="tutor-card-head">
        <h2 id="steps-title" className="tutor-title" style={{ color: "var(--ink)" }}>
          <LightbulbIcon size={18} style={{ color: "var(--brand)" }} />
          <span>คำใบ้ AI จากโค้ด C++</span>
        </h2>
      </div>
      {!profile || signedOut || expired(history.error) ? (
        <div style={{ display: "grid", gap: 8, justifyItems: "start" }}>
          <p role="status" style={{ fontSize: "var(--text-xs)" }}>{profile && "หมดเวลาเข้าสู่ระบบ เข้าสู่ระบบอีกครั้งเพื่อดูคำใบ้เดิมต่อ"}</p>
          <button type="button" className="secondary-button btn-sm" onClick={profile ? onSessionExpired : onSignIn}>
            <LogInIcon size={14} /> เข้าสู่ระบบเพื่อขอคำใบ้
          </button>
        </div>
      ) : history.data ? (
        <Steps {...props} initial={history.data} consentKey={`lab-tutor-code-steps-consent:${profile.id}`} expire={() => setSignedOut(true)} />
      ) : <ApiNotice error={history.error} retry={history.retry} />}
    </section>
  );
}

function Steps({ problemId, code, submission, judging, quota, onQuota, initial, consentKey, expire }: Props & {
  initial: History; consentKey: string; expire: () => void;
}) {
  const [consent, setConsent] = useState(() => {
    try { return localStorage.getItem(consentKey) === "yes"; }
    catch { return false; }
  });
  const [steps, setSteps] = useState(() => stepsOf(initial));
  const [pending, setPending] = useState(0);
  const [note, setNote] = useState<{ attempt: string; text: string; error?: boolean }>();
  const [arrived, setArrived] = useState(0);
  const request = useRef<AbortController | null>(null);
  const keys = useRef(new Map<string, string>());
  const panel = useRef<HTMLDivElement>(null);
  const newest = useRef<HTMLHeadingElement>(null);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => onQuota(initial.quota_remaining), [initial, onQuota]);
  useEffect(() => {
    // Do not pull the student out of the editor when a hint arrives while they type.
    const active = document.activeElement;
    if (arrived && (!active || active === document.body || panel.current?.contains(active))) newest.current?.focus();
  }, [arrived]);

  // Every paid set stays readable and can be finished: this code's set first, or else the latest one.
  const attempts = [...new Set(steps.map((step) => step.attempt))].reverse();
  const own = attempts.find((id) => id === submission?.id);
  const attempt = own ?? attempts[0];
  const earlier = attempts.filter((id) => id !== attempt);
  const remaining = Math.min(initial.quota_remaining, quota ?? initial.quota_remaining);
  const reason = blocked(submission, code, judging);

  async function reveal(target: string, level: number) {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(level);
    setNote(undefined);
    const slot = `${target}:${level}`;
    // Keep the key after a failure, so a retry cannot be charged twice.
    const key = keys.current.get(slot) ?? crypto.randomUUID();
    keys.current.set(slot, key);
    const say = (text: string, error = true) => setNote({ attempt: target, text, error });
    try {
      const result = await api.sendChat(problemId, {
        mode: "code", message: "ขอคำใบ้", language: "cpp", request_id: key, attempt_id: target, hint_level: level,
        ...(level === 1 ? { source_code: code } : {}),
      }, controller.signal);
      if (controller.signal.aborted) return;
      setSteps((before) => [...before, { attempt: target, level, text: result.reply }]);
      setArrived((count) => count + 1);
      say(`แสดงขั้นที่ ${level} แล้ว`, false);
      onQuota(result.quota_remaining);
    } catch (error) {
      if (controller.signal.aborted) return;
      if (expired(error)) return expire();
      const status = error instanceof ApiError ? error.status : 0;
      if (status === 422) {
        say("AI ช่วยโค้ดนี้ไม่ได้ โค้ดอาจยาวหรือมีฟังก์ชันเพิ่ม หรือผลตรวจเก่าเกินไป ลองส่งตรวจใหม่หรือใช้คำใบ้ของโจทย์ในหน้านี้");
      } else if (status === 503) {
        say("AI ยังตอบไม่ได้ กรุณาลองใหม่อีกครั้ง ครั้งนี้ไม่หักจำนวนคำตอบ");
      } else if (status === 423) {
        say(errorMessage(error));
      } else if (status === 409 || status === 429) {
        // Another tab may have revealed this step or used the last reply.
        const updated = await api.chat(problemId, controller.signal).catch((cause: unknown) => {
          if (!controller.signal.aborted && expired(cause)) expire();
          return null;
        });
        if (controller.signal.aborted) return;
        if (updated) {
          setSteps(stepsOf(updated));
          onQuota(updated.quota_remaining);
        }
        if (status === 409) keys.current.delete(slot);
        if (status === 409 && updated) setArrived((count) => count + 1);
        say(status === 409 ? (updated ? "โหลดคำใบ้ล่าสุดแล้ว" : "คำใบ้นี้เปิดไปแล้ว กรุณาโหลดหน้านี้ใหม่")
          : error instanceof ApiError && error.retryAfter === null ? "ใช้คำตอบ AI สำหรับโจทย์นี้ครบแล้ว" : errorMessage(error), !(status === 409 && updated));
      } else {
        say("ยังไม่ทราบผลคำขอ กดอีกครั้งได้ ระบบจะไม่หักจำนวนคำตอบซ้ำ");
      }
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPending(0);
    }
  }

  function set(id: string) {
    const shown = steps.filter((step) => step.attempt === id).sort((a, b) => a.level - b.level);
    const next = shown.length + 1;
    return (
      <div key={id} style={{ display: "grid", gap: 12 }}>
        <ol className="chat-log" style={{ listStyle: "none", margin: 0, maxHeight: "none" }}>
          {shown.map((step) => (
            <li key={step.level} className="chat-bubble is-tutor">
              <h3
                className="chat-bubble-role"
                tabIndex={-1}
                aria-describedby={`hint-${id}-${step.level}`}
                ref={step === steps.at(-1) ? newest : undefined}
              >
                {step.level}. {names[step.level - 1]}
              </h3>
              <span id={`hint-${id}-${step.level}`}>{step.text}</span>
            </li>
          ))}
        </ol>
        {next <= names.length && (
          <div>
            <button type="button" className="primary-button btn-sm" disabled={pending > 0} onClick={() => void reveal(id, next)}>
              {pending > 1 ? <LoaderIcon size={14} /> : <LightbulbIcon size={14} />}
              <span>ดูขั้นที่ {next}: {names[next - 1]}</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={panel} style={{ display: "grid", gap: 12 }}>
      <span className="tag-chip" style={{ width: "fit-content" }} role="status">คำตอบ AI คงเหลือ {remaining} ครั้ง</span>
      {attempt && (
        <>
          {!own && <p style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>คำใบ้จากโค้ดที่ส่งครั้งก่อน เลขบรรทัดอาจไม่ตรงกับโค้ดตอนนี้</p>}
          {set(attempt)}
          <p style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>AI อาจชี้ผิดบรรทัดได้ ใช้คำใบ้นี้เป็นจุดเริ่มตรวจ แล้วเทียบกับโจทย์ด้วยตัวเอง</p>
        </>
      )}
      {earlier.length > 0 && (
        <details>
          <summary style={{ cursor: "pointer", fontSize: "var(--text-sm)" }}>คำใบ้จากโค้ดก่อนหน้า ({earlier.length} ชุด)</summary>
          <div style={{ display: "grid", gap: 20, marginTop: 12 }}>{earlier.map(set)}</div>
        </details>
      )}
      {own ? null : remaining === 0 ? (
        <p className="notice notice-warning" role="status">ใช้คำตอบ AI สำหรับโจทย์นี้ครบแล้ว</p>
      ) : reason || !submission ? (
        <p className="notice notice-info" role="status">{reason}</p>
      ) : (
        <>
          <label className="consent-box">
            <input
              type="checkbox"
              checked={consent}
              disabled={pending > 0}
              onChange={(event) => {
                const checked = event.target.checked;
                setConsent(checked);
                try {
                  if (checked) localStorage.setItem(consentKey, "yes");
                  else localStorage.removeItem(consentKey);
                } catch { /* Consent lasts for this view when storage is unavailable. */ }
              }}
            />
            <span>ฉันอายุ 18 ปีขึ้นไป ยินยอมให้ส่งโค้ดนี้ โจทย์ และข้อมูลนำเข้าของตัวอย่างหนึ่งข้อไปประมวลผลที่ Modal และจะไม่ใส่ข้อมูลส่วนตัวในโค้ด</span>
          </label>
          <div>
            <button type="button" className="primary-button btn-sm" disabled={pending > 0 || !consent} onClick={() => void reveal(submission.id, 1)}>
              {pending === 1 ? <LoaderIcon size={14} /> : <LightbulbIcon size={14} />}
              <span>ขอคำใบ้ (ใช้ 1 ครั้ง ได้ 3 ขั้น)</span>
            </button>
          </div>
        </>
      )}
      <p role="status" style={{ fontSize: "var(--text-xs)", color: !pending && note?.error ? "var(--error)" : "var(--ink-muted)" }}>
        {pending ? (pending === 1 ? "AI กำลังอ่านโค้ด อาจใช้เวลาถึง 30 วินาที…" : "กำลังโหลด…")
          : note && [...attempts, submission?.id].includes(note.attempt) ? note.text : ""}
      </p>
    </div>
  );
}
