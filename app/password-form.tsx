"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { api, ApiError, errorMessage, type Profile, type VerifiedCredentials } from "./api";
import { ArrowLeftIcon, LoaderIcon } from "./icons";
import { GoogleSignIn } from "./google-signin";

type Mode = "login" | "register" | "setup";

export function useSubmit(onBusyChange?: (busy: boolean) => void) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  async function perform(action: (signal: AbortSignal) => Promise<void>, fallback: (status: number) => string) {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setError("");
    setPending(true);
    onBusyChange?.(true);
    try {
      await action(controller.signal);
    } catch (cause) {
      if (!controller.signal.aborted) {
        setError((cause instanceof ApiError && fallback(cause.status)) || errorMessage(cause));
      }
    } finally {
      request.current = null;
      if (!controller.signal.aborted) {
        setPending(false);
        onBusyChange?.(false);
      }
    }
  }

  return { pending, error, setError, perform };
}

export function PasswordForm({ mode, onSuccess, onBack, onBusyChange }: {
  mode: Mode;
  onSuccess: (profile: Profile) => void;
  onBack: () => void;
  onBusyChange?: (busy: boolean) => void;
}) {
  const [email, setEmail] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [credentials, setCredentials] = useState<VerifiedCredentials>();
  const { pending, error, setError, perform } = useSubmit(onBusyChange);

  function sendCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void perform(async (signal) => {
      const send = mode === "setup" ? api.sendPasswordSetupCode : api.sendRegistrationCode;
      await send(email.trim(), signal);
      if (!signal.aborted) setCodeSent(true);
    }, (status) => status === 503 ? "ส่งอีเมลยืนยันไม่ได้ในขณะนี้ กรุณาลองใหม่ภายหลัง" : "");
  }

  function finish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const username = String(fields.get("username"));
    const password = String(fields.get("password"));
    if (mode === "login") {
      void perform(async (signal) => {
        const result = await api.passwordLogin({ username, password }, signal);
        if (!signal.aborted) onSuccess(result);
      }, (status) => status === 401 || status === 422 ? "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง" : "");
      return;
    }
    const verified = { username, password, email_token: String(fields.get("email_token")).trim() };
    if (mode === "setup") {
      setError("");
      setCredentials(verified);
      return;
    }
    void perform(async (signal) => {
      const result = await api.register(verified, signal);
      if (!signal.aborted) onSuccess(result);
    }, registrationError);
  }

  function confirmGoogle(credential: string) {
    if (!credentials) return;
    void perform(async (signal) => {
      const result = await api.setupPassword(credentials, credential, signal);
      if (!signal.aborted) onSuccess(result);
    }, (status) => status === 401 ? "กรุณายืนยันด้วยบัญชี Google ที่เข้าสู่ระบบอยู่ แล้วลองอีกครั้ง" : registrationError(status));
  }

  return (
    <div className="password-flow">
      {mode !== "login" && !credentials && (
        <form onSubmit={sendCode} className="auth-form">
          <div className="auth-field">
            <label htmlFor="recovery-email">อีเมลสำหรับกู้คืนบัญชี</label>
            <input
              id="recovery-email"
              type="email"
              autoComplete="email"
              maxLength={254}
              required
              value={email}
              disabled={pending || codeSent}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          {codeSent ? (
            <>
              <p className="notice notice-info" role="status">คัดลอกรหัสจากอีเมล รหัสใช้ได้ 15 นาที ขอรหัสใหม่ได้หลัง 90 วินาที</p>
              <div className="button-group">
                <button type="submit" className="secondary-button btn-sm" disabled={pending}>ส่งรหัสใหม่</button>
                <button type="button" className="ghost-button btn-sm" disabled={pending} onClick={() => { setCodeSent(false); setError(""); }}>
                  เปลี่ยนอีเมล
                </button>
              </div>
            </>
          ) : (
            <button type="submit" className="secondary-button" disabled={pending}>ส่งรหัสยืนยัน</button>
          )}
        </form>
      )}
      {credentials ? (
        <>
          <p className="auth-hint">ยืนยันด้วยบัญชี Google เดิมเพื่อเปิดใช้รหัสผ่าน</p>
          <GoogleSignIn onCredential={confirmGoogle} pending={pending} />
          <button type="button" className="secondary-button" disabled={pending} onClick={() => { setCredentials(undefined); setError(""); }}>
            กลับไปกรอกข้อมูล
          </button>
        </>
      ) : (mode === "login" || codeSent) && (
        <form onSubmit={finish} className="auth-form">
          <div className="auth-field">
            <label htmlFor="auth-username">ชื่อผู้ใช้</label>
            <input
              id="auth-username"
              name="username"
              autoComplete="username"
              autoCapitalize="off"
              spellCheck={false}
              required
              disabled={pending}
              pattern="[A-Za-z0-9_]{3,32}"
              aria-describedby="username-rule"
            />
            <span className="auth-hint" id="username-rule">ใช้ตัวอักษรอังกฤษ ตัวเลข หรือ _ จำนวน 3–32 ตัว</span>
          </div>
          <div className="auth-field">
            <label htmlFor="auth-password">รหัสผ่าน</label>
            <input
              id="auth-password"
              name="password"
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
              disabled={pending}
              aria-describedby="password-rule"
            />
            <span className="auth-hint" id="password-rule">ใช้รหัสผ่าน 15–128 ตัวอักษร</span>
          </div>
          {mode !== "login" && (
            <div className="auth-field">
              <label htmlFor="email-token">รหัสยืนยันจากอีเมล</label>
              <input
                id="email-token"
                name="email_token"
                autoComplete="one-time-code"
                autoCapitalize="off"
                spellCheck={false}
                required
                disabled={pending}
              />
            </div>
          )}
          <button type="submit" className="primary-button" disabled={pending}>
            {pending && <LoaderIcon size={15} />}
            <span>{mode === "login" ? "เข้าสู่ระบบ" : mode === "register" ? "สร้างบัญชี" : "ยืนยันบัญชี Google"}</span>
          </button>
        </form>
      )}
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <button type="button" className="ghost-button btn-sm" style={{ justifySelf: "start" }} disabled={pending} onClick={onBack}>
        <ArrowLeftIcon size={15} /> ย้อนกลับ
      </button>
    </div>
  );
}

function registrationError(status: number) {
  if (status === 409) return "ชื่อผู้ใช้นี้ไม่พร้อมใช้งาน หรือบัญชีเปิดใช้รหัสผ่านอยู่แล้ว";
  if (status === 422) return "ตรวจสอบรหัสยืนยันและข้อมูลที่กรอก รหัสผ่านต้องมี 15–128 ตัวอักษร";
  return "";
}
