import type { Metadata } from "next";
import { Suspense } from "react";
import { Brand } from "../navigation";
import { ResetPasswordForm } from "../password-reset";

// The URL holds a one-time reset token, so never send it as a referrer.
export const metadata: Metadata = { title: "ตั้งรหัสผ่านใหม่ | Lab Tutor", referrer: "no-referrer" };

type SearchParams = Promise<{ token?: string | string[] }>;

async function TokenForm({ searchParams }: { searchParams: SearchParams }) {
  const { token } = await searchParams;
  return <ResetPasswordForm token={typeof token === "string" ? token : ""} />;
}

export default function ResetPasswordPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="signin-page">
      <div className="signin-brand"><Brand /></div>
      <section className="signin-copy">
        <h1>ตั้งรหัสผ่านใหม่</h1>
        <p>หลังตั้งรหัสผ่านใหม่ คุณจะต้องเข้าสู่ระบบอีกครั้งในทุกอุปกรณ์</p>
      </section>
      <section className="signin-card" aria-label="แบบฟอร์มตั้งรหัสผ่านใหม่">
        <Suspense fallback={<p role="status">กำลังโหลด…</p>}>
          <TokenForm searchParams={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}
