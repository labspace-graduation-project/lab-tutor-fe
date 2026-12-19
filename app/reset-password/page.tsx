import type { Metadata } from "next";
import { Suspense } from "react";
import { LoaderIcon } from "../icons";
import { Brand } from "../navigation";
import { ResetPasswordForm } from "../password-reset";

// The URL holds a one-time reset token, so never send it as a referrer.
export const metadata: Metadata = { title: "ตั้งรหัสผ่านใหม่ | ได้คิดครู (Lab Tutor)", referrer: "no-referrer" };

type SearchParams = Promise<{ token?: string | string[] }>;

async function TokenForm({ searchParams }: { searchParams: SearchParams }) {
  const { token } = await searchParams;
  return <ResetPasswordForm token={typeof token === "string" ? token : ""} />;
}

export default function ResetPasswordPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="auth-page">
      <header className="auth-header">
        <Brand showSubtitle />
      </header>
      <main className="auth-center">
        <section className="auth-card" aria-label="แบบฟอร์มตั้งรหัสผ่านใหม่">
          <div className="auth-card-head">
            <h1>ตั้งรหัสผ่านใหม่</h1>
            <p>หลังตั้งรหัสผ่านใหม่ คุณจะต้องเข้าสู่ระบบอีกครั้งในทุกอุปกรณ์</p>
          </div>
          <Suspense
            fallback={
              <p className="session-loading-status" role="status">
                <LoaderIcon size={16} /> กำลังโหลด…
              </p>
            }
          >
            <TokenForm searchParams={searchParams} />
          </Suspense>
        </section>
      </main>
    </div>
  );
}
