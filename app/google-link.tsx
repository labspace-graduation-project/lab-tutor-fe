"use client";

import { useEffect, useRef, useState } from "react";
import { api, ApiError, errorMessage, type Profile } from "./api";
import { LoaderIcon } from "./icons";
import { GoogleSignIn } from "./google-signin";

export function GoogleLink({ onBusyChange, onSuccess }: {
  onBusyChange: (busy: boolean) => void;
  onSuccess: (profile: Profile) => void;
}) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  async function link(credential: string) {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setError("");
    setPending(true);
    onBusyChange(true);
    try {
      const profile = await api.linkGoogle(credential, controller.signal);
      if (!controller.signal.aborted) onSuccess(profile);
    } catch (cause) {
      if (!controller.signal.aborted) {
        const status = cause instanceof ApiError ? cause.status : undefined;
        setError(status === 409 ? "บัญชี Google นี้ถูกใช้กับผู้ใช้อื่นแล้ว หรือบัญชีของคุณเชื่อม Google อยู่แล้ว"
          : status === 401 ? "ยืนยันบัญชี Google ไม่สำเร็จ ลองอีกครั้ง หากยังไม่ได้ให้เข้าสู่ระบบใหม่"
          : errorMessage(cause));
      }
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPending(false);
      onBusyChange(false);
    }
  }

  if (!open) {
    return (
      <>
        <span>เชื่อมบัญชี Google เพื่อให้เข้าสู่ระบบได้สะดวกขึ้น</span>
        <button type="button" className="secondary-button btn-sm" onClick={() => setOpen(true)}>
          เชื่อมบัญชี Google
        </button>
      </>
    );
  }
  return (
    <div className="password-flow" style={{ width: "100%" }}>
      <p className="auth-hint">เลือกบัญชี Google ที่ต้องการใช้เข้าสู่ระบบบัญชีนี้</p>
      <GoogleSignIn onCredential={link} pending={pending} />
      {pending && (
        <p className="session-loading-status" style={{ justifySelf: "start" }} role="status">
          <LoaderIcon size={15} /> กำลังดำเนินการ…
        </p>
      )}
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <button type="button" className="ghost-button btn-sm" style={{ justifySelf: "start" }} disabled={pending} onClick={() => { setOpen(false); setError(""); }}>
        ยกเลิก
      </button>
    </div>
  );
}
