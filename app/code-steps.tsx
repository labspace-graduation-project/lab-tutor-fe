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
  onSignIn: () => void;
  onSessionExpired: () => void;
  quota?: number;
  onQuota: (left: number) => void;
};
type History = Awaited<ReturnType<typeof api.chat>>;
type Step = { attempt: string; level: number; text: string };

const names = ["แนวคิด", "จุดที่ควรดู", "ขั้นตอนถัดไป"];
const expired = (error: unknown) => error instanceof ApiError && error.status === 401;
const stepsOf = (history: History): Step[] => history.messages.flatMap((item) =>
  item.role === "tutor" && item.attempt_id && item.hint_level
    ? [{ attempt: item.attempt_id, level: item.hint_level, text: item.content }] : []);

/** Why this code cannot get hints, or an empty string when it can. */
function blocked(submission: Attempt | undefined, code: string) {
  if (!submission) return "ส่งตรวจโค้ด C++ นี้ก่อน แล้วจึงขอคำใบ้จากผลตรวจได้";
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
        <div>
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

function Steps({ problemId, code, submission, quota, onQuota, initial, consentKey, expire }: Props & {
  initial: History; consentKey: string; expire: () => void;
}) {
  const [consent, setConsent] = useState(() => {
    try { return localStorage.getItem(consentKey) === "yes"; }
    catch { return false; }
  });
  const [steps, setSteps] = useState(() => stepsOf(initial));
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState("");
  const [focus, setFocus] = useState(0);
  const request = useRef<AbortController | null>(null);
  const keys = useRef(new Map<string, string>());
  const newest = useRef<HTMLHeadingElement>(null);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => onQuota(initial.quota_remaining), [initial, onQuota]);
  useEffect(() => { if (focus) newest.current?.focus(); }, [focus]);

  const reason = blocked(submission, code);
  // Earlier hints stay readable while the student edits the code.
  const attempt = submission && (!reason || steps.some((step) => step.attempt === submission.id))
    ? submission.id : steps.at(-1)?.attempt;
  const shown = steps.filter((step) => step.attempt === attempt).sort((a, b) => a.level - b.level);
  const current = !!submission && attempt === submission.id;
  const level = current ? shown.length + 1 : 1;
  const remaining = Math.min(initial.quota_remaining, quota ?? initial.quota_remaining);
  const exhausted = level === 1 && remaining === 0;

  async function reveal() {
    if (!submission || reason || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setFailure("");
    const slot = `${submission.id}:${level}`;
    // Keep the key after a failure, so a retry cannot be charged twice.
    const key = keys.current.get(slot) ?? crypto.randomUUID();
    keys.current.set(slot, key);
    try {
      const result = await api.sendChat(problemId, {
        mode: "code", message: "ขอคำใบ้", language: "cpp", request_id: key,
        source_code: code, attempt_id: submission.id, hint_level: level,
      }, controller.signal);
      if (controller.signal.aborted) return;
      setSteps((before) => [...before, { attempt: submission.id, level, text: result.reply }]);
      setFocus((count) => count + 1);
      onQuota(result.quota_remaining);
    } catch (error) {
      if (controller.signal.aborted) return;
      if (expired(error)) return expire();
      const status = error instanceof ApiError ? error.status : 0;
      setFailure(status === 422 ? "AI ยังช่วยโค้ดแบบนี้ไม่ได้ เช่น โค้ดยาวหรือมีฟังก์ชันเพิ่ม ลองใช้คำใบ้ของโจทย์ในหน้านี้"
        : status === 429 ? errorMessage(error)
        : status === 409 ? "โหลดคำใบ้ล่าสุดแล้ว ลองกดอีกครั้งหากยังไม่ครบ"
        : "AI ยังตอบไม่ได้ กรุณาลองใหม่อีกครั้ง ครั้งนี้ไม่หักจำนวนคำตอบ");
      if (status === 409 || status === 429) {
        // Another tab may have revealed this step or used the last reply.
        keys.current.delete(slot);
        const updated = await api.chat(problemId, controller.signal).catch((cause: unknown) => {
          if (!controller.signal.aborted && expired(cause)) expire();
          return null;
        });
        if (updated && !controller.signal.aborted) {
          setSteps(stepsOf(updated));
          onQuota(updated.quota_remaining);
        }
      }
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <span className="tag-chip" style={{ width: "fit-content" }} role="status">คำตอบ AI คงเหลือ {remaining} ครั้ง</span>
      {shown.length > 0 && (
        <>
          {!current && <p style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>คำใบ้จากโค้ดที่ส่งครั้งก่อน เลขบรรทัดอาจไม่ตรงกับโค้ดตอนนี้</p>}
          <ol className="chat-log" style={{ listStyle: "none", margin: 0, maxHeight: "none" }}>
            {shown.map((step, index) => (
              <li key={step.level} className="chat-bubble is-tutor">
                <h3 className="chat-bubble-role" tabIndex={-1} ref={index === shown.length - 1 ? newest : undefined}>
                  {step.level}. {names[step.level - 1]}
                </h3>
                {step.text}
              </li>
            ))}
          </ol>
          <p style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>AI อาจชี้ผิดบรรทัดได้ ใช้คำใบ้นี้เป็นจุดเริ่มตรวจ แล้วเทียบกับโจทย์ด้วยตัวเอง</p>
        </>
      )}
      {level > names.length ? null : reason ? (
        <p className="notice notice-info" role="status">{reason}</p>
      ) : exhausted ? (
        <p className="notice notice-warning" role="status">ใช้คำตอบ AI สำหรับโจทย์นี้ครบแล้ว</p>
      ) : (
        <>
          {level === 1 && (
            <label className="consent-box">
              <input
                type="checkbox"
                checked={consent}
                disabled={pending}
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
          )}
          <div>
            <button type="button" className="primary-button btn-sm" disabled={pending || (level === 1 && !consent)} onClick={() => void reveal()}>
              {pending ? <LoaderIcon size={14} /> : <LightbulbIcon size={14} />}
              <span>{level === 1 ? "ขอคำใบ้ (ใช้ 1 ครั้ง ได้ 3 ขั้น)" : `ดูขั้นที่ ${level}: ${names[level - 1]}`}</span>
            </button>
          </div>
        </>
      )}
      <p role="status" style={{ fontSize: "var(--text-xs)", color: failure ? "var(--error)" : "var(--ink-muted)" }}>
        {pending ? (level === 1 ? "AI กำลังอ่านโค้ด อาจใช้เวลาถึง 30 วินาที…" : "กำลังโหลด…") : failure}
      </p>
    </div>
  );
}
