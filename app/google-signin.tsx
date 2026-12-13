"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

type GoogleIdentity = {
  initialize: (options: { client_id: string; callback: (result: { credential: string }) => void }) => void;
  renderButton: (target: HTMLElement, options: { theme: "outline"; size: "large"; locale: "th" }) => void;
};

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdentity } };
  }
}

const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
let initialized = false;
let receiveCredential: ((credential: string) => void) | undefined;

export function GoogleSignIn({ onCredential, pending }: {
  onCredential: (credential: string) => void;
  pending: boolean;
}) {
  const target = useRef<HTMLDivElement>(null);
  const [script, setScript] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    if (!clientId || script !== "ready" || !target.current || !window.google) return;
    const container = target.current;
    const identity = window.google.accounts.id;
    if (!initialized) {
      identity.initialize({ client_id: clientId, callback: ({ credential }) => receiveCredential?.(credential) });
      initialized = true;
    }
    identity.renderButton(container, { theme: "outline", size: "large", locale: "th" });
    return () => container.replaceChildren();
  }, [script]);

  useEffect(() => {
    receiveCredential = onCredential;
    return () => { receiveCredential = undefined; };
  }, [onCredential]);

  if (!clientId) return <p className="notice">ยังไม่ได้ตั้งค่า Google Client ID</p>;
  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client?hl=th"
        onReady={() => setScript(window.google ? "ready" : "failed")}
        onError={() => setScript("failed")}
      />
      <div ref={target} inert={pending} />
      {script === "loading" && <p role="status">กำลังโหลดปุ่ม Google…</p>}
      {script === "failed" && <p role="status">โหลดปุ่ม Google ไม่สำเร็จ ลองรีเฟรชหน้านี้</p>}
    </>
  );
}
