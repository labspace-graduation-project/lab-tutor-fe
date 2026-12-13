"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError, errorMessage, type ChatRequest, type Language, type Profile } from "./api";
import { ApiNotice, useApiData } from "./api-ui";

type Props = {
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
    <section className="hint-card tutor-chat" aria-labelledby="chat-title">
      <h2 id="chat-title">ถามติวเตอร์ AI</h2>
      {!profile || signedOut || expired(history.error) ? (
        <button className="secondary-button" onClick={profile ? onSessionExpired : onSignIn}>
          เข้าสู่ระบบเพื่อถามติวเตอร์
        </button>
      ) : history.data ? (
        <Conversation {...props} initial={history.data} consentKey={`lab-tutor-chat-consent:${profile.id}`}
          expire={() => setSignedOut(true)} />
      ) : <ApiNotice error={history.error} retry={history.retry} />}
    </section>
  );
}

function Conversation({ problemId, language, code, attemptId, quota, onQuota, initial, consentKey, expire }: Props & {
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
  const canSend = consent && remaining > 0 && !!message && !pending;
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
    <>
      <p role="status">คำตอบ AI คงเหลือ {remaining} ครั้ง</p>
      <div ref={log} role="log" aria-label="ประวัติการสนทนา" aria-live="polite" tabIndex={messages.length ? 0 : -1}>
        {messages.map((item, index) => (
          <div key={index}>
            <p className="live-text"><strong>{item.role === "student" ? "คุณ" : "ติวเตอร์ AI"}</strong>{"\n"}{item.content}</p>
            {remaining > 0 && unanswered.includes(item) && (
              <button className="secondary-button" disabled={pending || !!draft} onClick={() => {
                setDraft(item.content);
                if (item.request_id) retry.current = { message: item.content, request_id: item.request_id };
                input.current?.focus();
              }}>นำคำถามที่ยังไม่ได้รับคำตอบไปส่งอีกครั้ง</button>
            )}
          </div>
        ))}
      </div>
      {remaining === 0 ? <p role="status">ใช้คำตอบ AI สำหรับโจทย์นี้ครบแล้ว</p> : (
        <>
          <p>เมื่อส่งคำถาม ติวเตอร์จะเห็นโค้ดปัจจุบันด้วยหากมีไม่เกิน 6,000 ตัวอักษร</p>
          <label>
            <input type="checkbox" checked={consent} disabled={pending} onChange={(event) => {
              const checked = event.target.checked;
              setConsent(checked);
              try {
                if (checked) localStorage.setItem(consentKey, "yes");
                else localStorage.removeItem(consentKey);
              } catch { /* Consent lasts for this view when storage is unavailable. */ }
            }} /> ฉันอายุ 18 ปีขึ้นไป และเข้าใจว่า Google อาจนำข้อความและโค้ดไปใช้และให้คนตรวจสอบได้ จึงจะไม่พิมพ์ข้อมูลส่วนตัว
          </label>
          {omitCode && <p role="status">โค้ดยาวเกิน 6,000 ตัวอักษร จึงส่งเฉพาะข้อความ</p>}
          <label htmlFor="chat-message">คำถามของคุณ (ไม่เกิน 1,000 ตัวอักษร)</label>
          <textarea id="chat-message" rows={3} maxLength={1000} ref={input} readOnly={pending}
            value={draft} onChange={(event) => {
              setDraft(event.target.value);
              setFailure("");
            }} />
          <p role="status">{pending ? "กำลังรอคำตอบ…" : failure}</p>
        </>
      )}
      <button className="primary-button" disabled={!canSend} onClick={() => void send()}>
        {failure && remaining > 0 ? "ลองส่งอีกครั้ง" : "ส่ง"}
      </button>
    </>
  );
}
