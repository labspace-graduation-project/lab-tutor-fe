"use client";

import { useState } from "react";
import { emailAuth, type Profile } from "./api";
import { GoogleLink } from "./google-link";
import { PasswordForm } from "./password-form";

export function StudentProfile({ profile, hidden, authPending, onBusyChange, onProfile }: {
  profile: Profile;
  hidden: boolean;
  authPending: boolean;
  onBusyChange: (busy: boolean) => void;
  onProfile: (profile: Profile) => void;
}) {
  const [showPasswordSetup, setShowPasswordSetup] = useState(false);
  const [setupCompleted, setSetupCompleted] = useState(false);
  const canSetPassword = emailAuth && profile.username === null;
  const canLinkGoogle = Boolean(profile.username) && profile.google_linked === false;

  return (
    <main className="content student-profile" hidden={hidden}>
      <header className="page-header">
        <div className="page-header-copy">
          <h1>โปรไฟล์ของคุณ</h1>
        </div>
      </header>

      <div className="profile-panels">
        <section className="panel panel-padded" aria-labelledby="profile-details-title">
          <div className="section-heading">
            <h2 id="profile-details-title">ข้อมูลบัญชี</h2>
          </div>
          <dl className="profile-details">
            <div>
              <dt>ชื่อที่แสดง</dt>
              <dd>{profile.display_name || "ยังไม่ได้ระบุ"}</dd>
            </div>
            <div>
              <dt>อีเมล</dt>
              <dd>{profile.email || "ยังไม่ได้ระบุ"}</dd>
            </div>
            <div>
              <dt>ชื่อผู้ใช้</dt>
              <dd>{profile.username || "ยังไม่ได้ตั้ง"}</dd>
            </div>
          </dl>
        </section>

        <section className="panel panel-padded" aria-labelledby="profile-signin-title">
          <div className="section-heading">
            <h2 id="profile-signin-title">วิธีเข้าสู่ระบบ</h2>
          </div>
          <div className="profile-method">
            <h3>ชื่อผู้ใช้และรหัสผ่าน</h3>
            {canSetPassword && showPasswordSetup ? (
              <PasswordForm
                mode="setup"
                onBusyChange={onBusyChange}
                onBack={() => setShowPasswordSetup(false)}
                onSuccess={(user) => {
                  onProfile(user);
                  setShowPasswordSetup(false);
                  setSetupCompleted(true);
                }}
              />
            ) : (
              <div className="profile-method-row">
                <p>{profile.username ? "เปิดใช้งานแล้ว" : "ยังไม่ได้ตั้งรหัสผ่าน"}</p>
                {canSetPassword && (
                  <button
                    type="button"
                    className="secondary-button btn-sm"
                    disabled={authPending}
                    onClick={() => setShowPasswordSetup(true)}
                  >
                    ตั้งรหัสผ่าน
                  </button>
                )}
              </div>
            )}
            {setupCompleted && (
              <p className="notice notice-success" role="status">เปิดใช้ชื่อผู้ใช้และรหัสผ่านเรียบร้อยแล้ว</p>
            )}
          </div>
          <div className="profile-method">
            <h3>Google</h3>
            <div className="profile-method-row">
              {canLinkGoogle ? (
                <GoogleLink onBusyChange={onBusyChange} onSuccess={onProfile} />
              ) : (
                <p>{profile.google_linked === true ? "เชื่อมแล้ว" : profile.google_linked === false ? "ยังไม่ได้เชื่อม" : "ไม่มีข้อมูลการเชื่อมต่อ"}</p>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
