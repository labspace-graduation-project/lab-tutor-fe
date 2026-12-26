"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError, errorMessage, type ChatRequest, type Language, type Profile } from "./api";
import { ApiNotice, useApiData } from "./api-ui";
import { LoaderIcon, LogInIcon, MessageSquareIcon, SendIcon } from "./icons";

type Props = {
  codeHelp?: boolean;
  problemId: number;
  profile: Profile | null;
  language: Language;
  code: string;
  attemptId?: string;
  onSignIn: () => void;
  onSessionExpired: () => void;
  quota?: number;
  onQuota: (left: number) => void;
};
type History = Awaited<ReturnType<typeof api.chat>>;

function expired(error: unknown) {
  return error instanceof ApiError && error.status === 401;
}

export function TutorChat(props: Props) {
  const { problemId, profile, onSignIn, onSessionExpired } = props;
  const load = useCallback((signal: AbortSignal) => api.chat(problemId, signal), [problemId]);
  const history = useApiData(load, !!profile);
  const [signedOut, setSignedOut] = useState(false);
  return (
    <section className="tutor-card" style={{ background: "var(--bg-surface)", borderColor: "var(--border)" }} aria-labelledby="chat-title">
      <div className="tutor-card-head">
        <h2 id="chat-title" className="tutor-title" style={{ color: "var(--ink)" }}>
          <MessageSquareIcon size={18} style={{ color: "var(--brand)" }} />
          <span>{props.codeHelp ? "ถาม AI เกี่ยวกับโค้ด C++" : "ถามติวเตอร์ AI"}</span>
        </h2>
      </div>
      {!profile || signedOut || expired(history.error) ? (
        <div>
          <button type="button" className="secondary-button btn-sm" onClick={profile ? onSessionExpired : onSignIn}>
            <LogInIcon size={14} /> เข้าสู่ระบบเพื่อถามติวเตอร์
          </button>
        </div>
      ) : history.data ? (
        <Conversation
          {...props}
          initial={history.data}
          consentKey={`lab-tutor-${props.codeHelp ? "code" : "chat"}-consent:${profile.id}`}
          expire={() => setSignedOut(true)}
        />
      ) : <ApiNotice error={history.error} retry={history.retry} />}
    </section>
  );
}

function Conversation({ problemId, language, code, codeHelp, attemptId, quota, onQuota, initial, consentKey, expire }: Props & {
  initial: History; consentKey: string; expire: () => void;
}) {
  const [consent, setConsent] = useState(() => {
    try { return localStorage.getItem(consentKey) === "yes"; }
    catch { return false; }
  });
  const [messages, setMessages] = useState<Pick<History["messages"][number], "role" | "content" | "request_id">[]>(initial.messages);
  const remaining = Math.min(initial.quota_remaining, quota ?? initial.quota_remaining);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState("");
  const request = useRef<AbortController | null>(null);
  const retry = useRef<Pick<ChatRequest, "message" | "request_id"> | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => onQuota(initial.quota_remaining), [initial, onQuota]);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages]);

  const omitCode = Array.from(code).length > 6000;
  const message = draft.trim();
  const canSend = consent && remaining > 0 && !!message && !pending && (!codeHelp || (!omitCode && !!code.trim()));
  const answered = new Set(messages.filter((item) => item.role === "tutor").map((item) => item.request_id));
  const unanswered = messages.filter((item) =>
    item.role === "student" && item.request_id && !answered.has(item.request_id));

  async function send() {
    if (!canSend || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setFailure("");
    try {
      // Reuse the saved key when reopening an unanswered message on another device.
      const saved = unanswered.find((item) => item.content === message);
      const body = {
        ...(codeHelp ? { mode: "code" as const } : {}),
        message, language, request_id: retry.current?.message === message
          ? retry.current.request_id : saved?.request_id ?? crypto.randomUUID(),
        ...(!omitCode && code.trim() ? { source_code: code, attempt_id: attemptId } : {}),
      };
      retry.current = { message, request_id: body.request_id };
      const result = await api.sendChat(problemId, body, controller.signal);
      if (controller.signal.aborted) return;
      retry.current = null;
      setMessages([
        ...messages,
        ...(saved ? [] : [{ role: "student" as const, content: message, request_id: body.request_id }]),
        { role: "tutor", content: result.reply, request_id: body.request_id },
      ]);
      onQuota(result.quota_remaining);
      setDraft("");
      if (result.quota_remaining === 0) log.current?.focus();
      else input.current?.focus();
    } catch (error) {
      if (controller.signal.aborted) return;
      if (expired(error)) return expire();
      if (error instanceof ApiError && error.status === 429) {
        setFailure(errorMessage(error));
        const updated = await api.chat(problemId, controller.signal).catch((failure: unknown) => {
          if (!controller.signal.aborted && expired(failure)) expire();
          return null;
        });
        if (updated && !controller.signal.aborted) onQuota(updated.quota_remaining);
      } else if (error instanceof ApiError && error.status === 409) {
        retry.current = null;
        setFailure("คำขอนี้เคยใช้กับข้อความอื่น กรุณาตรวจสอบข้อความแล้วลองอีกครั้ง");
      } else {
        setFailure("ติวเตอร์ AI ยังตอบไม่ได้ กรุณาลองใหม่อีกครั้ง");
      }
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <span className="tag-chip" style={{ width: "fit-content" }} role="status">
        คำตอบ AI คงเหลือ {remaining} ครั้ง
      </span>

      <div className="chat-log" ref={log} role="log" aria-label="ประวัติการสนทนา" aria-live="polite" tabIndex={messages.length ? 0 : -1}>
        {messages.map((item, index) => (
          <div key={index} style={{ display: "grid", gap: 6 }}>
            <div className={`chat-bubble is-${item.role}`}>
              <span className="chat-bubble-role">{item.role === "student" ? "คุณ" : "ติวเตอร์ AI"}</span>
              {item.content}
            </div>
            {remaining > 0 && unanswered.includes(item) && (
              <button
                type="button"
                className="secondary-button btn-sm"
                style={{ justifySelf: "end" }}
                disabled={pending || !!draft}
                onClick={() => {
                  setDraft(item.content);
                  if (item.request_id) retry.current = { message: item.content, request_id: item.request_id };
                  input.current?.focus();
                }}
              >
                นำคำถามนี้ไปส่งอีกครั้ง
              </button>
            )}
          </div>
        ))}
      </div>

      {remaining === 0 ? (
        <p className="notice notice-warning" role="status">ใช้คำตอบ AI สำหรับโจทย์นี้ครบแล้ว</p>
      ) : (
        <>
          <p style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>
            {codeHelp ? "ส่งโค้ดปัจจุบันและผลตรวจที่เปิดเผยจากการส่งโค้ดเดียวกันให้ AI ช่วยชี้จุดที่ควรตรวจ" :
              "เมื่อส่งคำถาม ติวเตอร์จะเห็นโค้ดปัจจุบันด้วยหากมีไม่เกิน 6,000 ตัวอักษร"}
          </p>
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
            <span>{codeHelp ? "ฉันอายุ 18 ปีขึ้นไป ยินยอมให้ส่งคำถามและโค้ดไปประมวลผลที่ Modal และจะไม่ใส่ข้อมูลส่วนตัว" :
              "ฉันอายุ 18 ปีขึ้นไป และเข้าใจว่า Google อาจนำข้อความและโค้ดไปใช้และให้คนตรวจสอบได้ จึงจะไม่พิมพ์ข้อมูลส่วนตัว"}</span>
          </label>
          {omitCode && (
            <p className="notice notice-info" role="status">{codeHelp ? "กรุณาลดความยาวโค้ดให้ไม่เกิน 6,000 ตัวอักษร" : "โค้ดยาวเกิน 6,000 ตัวอักษร จึงส่งเฉพาะข้อความ"}</p>
          )}
          <div className="auth-field">
            <label htmlFor="chat-message" style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--ink-secondary)" }}>
              คำถามของคุณ (ไม่เกิน 1,000 ตัวอักษร)
            </label>
            <textarea
              id="chat-message"
              className="text-area"
              rows={3}
              maxLength={1000}
              ref={input}
              readOnly={pending}
              placeholder="พิมพ์คำถามที่สงสัยเกี่ยวกับแนวคิดหรือข้อผิดพลาด…"
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value);
                setFailure("");
              }}
            />
          </div>
          {(pending || failure) && (
            <p role="status" style={{ fontSize: "var(--text-xs)", color: failure ? "var(--error)" : "var(--ink-muted)", display: "inline-flex", alignItems: "center", gap: 6 }}>
              {pending && <LoaderIcon size={14} />}
              {pending ? "กำลังรอคำตอบจากติวเตอร์ AI…" : failure}
            </p>
          )}
        </>
      )}

      <div>
        <button type="button" className="primary-button btn-sm" disabled={!canSend} onClick={() => void send()}>
          <SendIcon size={14} />
          <span>{failure && remaining > 0 ? "ลองส่งอีกครั้ง" : "ส่งคำถาม"}</span>
        </button>
      </div>
    </div>
  );
}
