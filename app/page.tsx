"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError, emailAuth, type Profile } from "./api";
import { ApiNotice, useApiData } from "./api-ui";
import { Brand, Navigation, type Screen } from "./navigation";
import { GoogleSignIn } from "./google-signin";
import { GoogleLink } from "./google-link";
import { PasswordForm } from "./password-form";
import { ForgotPasswordForm } from "./password-reset";
import { Catalog, StudentProgress } from "./student-pages";
import { ProblemWorkspace } from "./workspace";
import { TodayPractice } from "./practice";

const Demo = dynamic(() => import("./demo"), { loading: () => <p role="status">กำลังเปิดเว็บตัวอย่าง…</p> });
const checkSession = (signal: AbortSignal) => api.profile(signal).catch((error: unknown) => {
  if (error instanceof ApiError && error.status === 401) return null;
  throw error;
});

export default function Home() {
  const session = useApiData(checkSession);
  const [profileOverride, setProfileOverride] = useState<Profile | null>();
  const profile = profileOverride === undefined ? session.data : profileOverride;
  const [view, setView] = useState<"signin" | "app" | "demo">();
  const [signInMethod, setSignInMethod] = useState<"google" | "login" | "register" | "forgot">("google");
  const checkingSession = view === undefined && profile === undefined && session.error == null;
  const shown = view ?? (profile ? "app" : "signin");
  const [authError, setAuthError] = useState<unknown>();
  const [authPending, setAuthPending] = useState(false);
  const authRequest = useRef<AbortController | null>(null);
  useEffect(() => () => authRequest.current?.abort(), []);

  function signedIn(user: Profile) {
    setAuthError(undefined);
    setProfileOverride(user);
    setView("app");
  }

  const changeSession = useCallback(async (credential?: string) => {
    if (authRequest.current) return;
    const controller = new AbortController();
    authRequest.current = controller;
    setAuthError(undefined);
    setAuthPending(true);
    try {
      if (credential) {
        const user = await api.login(credential, controller.signal);
        if (controller.signal.aborted) return;
        setProfileOverride(user);
        setView("app");
      } else {
        await api.logout(controller.signal);
        if (controller.signal.aborted) return;
        setProfileOverride(null);
        setView("signin");
      }
    } catch (error) {
      if (!controller.signal.aborted) setAuthError(error);
    } finally {
      authRequest.current = null;
      if (!controller.signal.aborted) setAuthPending(false);
    }
  }, []);

  if (checkingSession) {
    return (
      <main className="session-loading">
        <Brand />
        <p role="status">กำลังตรวจสอบการเข้าสู่ระบบ…</p>
        {/* A sleeping API can take a minute, so guests must not have to wait for it. */}
        <div className="live-actions">
          <button className="primary-button" onClick={() => setView("app")}>ดูรายวิชา →</button>
          <button className="secondary-button" onClick={() => setView("demo")}>เปิดเว็บตัวอย่าง</button>
        </div>
      </main>
    );
  }

  if (shown === "demo") return <Demo onExit={() => setView(profile ? "app" : "signin")} />;

  if (shown === "signin") {
    return (
      <main className="signin-page">
        <div className="signin-brand"><Brand /></div>
        <section className="signin-copy">
          <h1>เรียนเขียนโค้ด<br />ด้วยความเข้าใจ</h1>
          <p>ฝึกแก้โจทย์โครงสร้างข้อมูล พร้อมคำใบ้ทีละขั้นเมื่อคุณต้องการ</p>
        </section>
        <section className="signin-card" aria-labelledby="signin-title">
          <h2 id="signin-title">{signInMethod === "forgot" ? "ลืมรหัสผ่าน" : signInMethod === "register" ? "สมัครบัญชี" : signInMethod === "login" ? "เข้าสู่ระบบด้วยรหัสผ่าน" : "ยินดีต้อนรับ"}</h2>
          <p>เข้าสู่ระบบเพื่อส่งโค้ด ขอคำใบ้ และบันทึกความก้าวหน้า</p>
          {session.error != null && profileOverride === undefined && (
            <ApiNotice error={session.error} retry={session.retry} />
          )}
          {signInMethod === "google" ? (
            <>
              <GoogleSignIn onCredential={changeSession} pending={authPending} />
              <div className="live-actions">
                <button className="secondary-button" disabled={authPending} onClick={() => { setAuthError(undefined); setSignInMethod("login"); }}>
                  ใช้ชื่อผู้ใช้และรหัสผ่าน
                </button>
                {emailAuth && (
                  <button className="secondary-button" disabled={authPending} onClick={() => { setAuthError(undefined); setSignInMethod("register"); }}>
                    สมัครบัญชี
                  </button>
                )}
              </div>
            </>
          ) : signInMethod === "forgot" ? (
            <ForgotPasswordForm onBack={() => setSignInMethod("login")} />
          ) : (
            <PasswordForm key={signInMethod} mode={signInMethod} onSuccess={signedIn}
              onBack={() => setSignInMethod("google")} />
          )}
          {emailAuth && signInMethod === "login" && (
            <div className="live-actions">
              <button className="secondary-button" onClick={() => setSignInMethod("forgot")}>ลืมรหัสผ่าน?</button>
            </div>
          )}
          {authPending && <p role="status">กำลังเข้าสู่ระบบ…</p>}
          {authError != null && <ApiNotice error={authError} />}
          {signInMethod === "google" && (
            <div className="live-actions">
              <button className="primary-button" disabled={authPending} onClick={() => setView("app")}>ดูรายวิชา →</button>
              <button className="secondary-button" disabled={authPending} onClick={() => setView("demo")}>เปิดเว็บตัวอย่าง</button>
            </div>
          )}
        </section>
      </main>
    );
  }

  return <StudentApp
    key={profile?.id ?? "guest"}
    profile={profile ?? null}
    authError={authError}
    authPending={authPending}
    onSignIn={() => { setAuthError(undefined); setView("signin"); }}
    onLogout={() => void changeSession()}
    onProfile={setProfileOverride}
    onDemo={() => setView("demo")}
    onSessionExpired={() => { setProfileOverride(null); setView("signin"); setAuthError(new ApiError(401, null)); }}
  />;
}

function StudentApp({ profile, authError, authPending, onSignIn, onLogout, onDemo, onSessionExpired, onProfile }: {
  profile: Profile | null;
  authError: unknown;
  authPending: boolean;
  onSignIn: () => void;
  onLogout: () => void;
  onDemo: () => void;
  onSessionExpired: () => void;
  onProfile: (profile: Profile) => void;
}) {
  const [screen, setScreen] = useState<Screen>("course");
  const [courseId, setCourseId] = useState<number | null>(null);
  const [courseTitle, setCourseTitle] = useState<string>();
  const [problemId, setProblemId] = useState<number | null>(null);
  const [solved, setSolved] = useState<number[]>([]);
  const [showPasswordSetup, setShowPasswordSetup] = useState(false);
  const [setupPending, setSetupPending] = useState(false);
  const [setupCompleted, setSetupCompleted] = useState(false);
  const capabilities = useApiData(api.tutorCapabilities, profile !== null);
  const practiceAvailable = profile !== null && capabilities.data?.practice === true;
  const progress = useApiData(api.progress, profile !== null);
  const recommendations = useApiData(api.recommendations, profile !== null && screen === "progress");
  const solvedIds = new Set([...(progress.data?.solved_problem_ids ?? []), ...solved]);
  const expired = [progress.error, recommendations.error].some((error) => error instanceof ApiError && error.status === 401);

  function refreshProgress() {
    progress.retry();
    recommendations.retry();
  }

  function openProblem(id: number, course: number) {
    if (course !== courseId) setCourseTitle(undefined);
    setCourseId(course);
    setProblemId(id);
    setScreen("lab");
  }

  return (
    <div className="app-shell live-app">
      <header className="topbar">
        <Brand />
        {profile && <span className="crumb">{profile.display_name || profile.username || profile.email || "นักศึกษา"}</span>}
        <button className="account" onClick={profile ? onLogout : onSignIn} disabled={authPending || setupPending}>
          {authPending ? "กำลังออกจากระบบ…" : profile ? "ออกจากระบบ" : "เข้าสู่ระบบ"}
        </button>
      </header>
      <Navigation screen={screen} onNavigate={setScreen} hasProblem={problemId !== null} showPractice={practiceAvailable} />
      {emailAuth && profile?.username === null && (
        <section className="content account-settings" aria-label="ตั้งค่าบัญชี">
          {showPasswordSetup ? (
            <PasswordForm mode="setup" onBusyChange={setSetupPending} onBack={() => setShowPasswordSetup(false)} onSuccess={(user) => {
              onProfile(user);
              setShowPasswordSetup(false);
              setSetupCompleted(true);
            }} />
          ) : (
            <button className="secondary-button" disabled={authPending} onClick={() => setShowPasswordSetup(true)}>เพิ่มชื่อผู้ใช้และรหัสผ่าน</button>
          )}
        </section>
      )}
      {profile?.username && profile.google_linked === false && (
        <section className="content account-settings" aria-label="ตั้งค่าบัญชี">
          <GoogleLink onBusyChange={setSetupPending} onSuccess={onProfile} />
        </section>
      )}
      {setupCompleted && <p className="content live-notice" role="status">เปิดใช้ชื่อผู้ใช้และรหัสผ่านแล้ว</p>}
      {authError != null && <div className="content live-notice"><ApiNotice error={authError} /></div>}
      {expired && (
        <div className="content live-notice">
          <ApiNotice error={new ApiError(401, null)} retry={onSessionExpired} />
        </div>
      )}
      {screen === "course" && (
        <Catalog courseId={courseId} courseTitle={courseTitle} selectCourse={(id, title) => {
          setCourseId(id);
          setCourseTitle(title);
        }} openProblem={openProblem} solved={solvedIds} onDemo={onDemo} />
      )}
      {screen === "practice" && practiceAvailable && (
        <TodayPractice initialCourseId={courseId} openProblem={openProblem} onSessionExpired={onSessionExpired} />
      )}
      {problemId !== null && (
        <div hidden={screen !== "lab"}>
          <ProblemWorkspace key={problemId} id={problemId} profile={profile} onSignIn={onSignIn}
            onSessionExpired={onSessionExpired} onActivity={(acceptedId) => {
              if (acceptedId !== undefined) setSolved((ids) => ids.includes(acceptedId) ? ids : [...ids, acceptedId]);
              refreshProgress();
            }} />
        </div>
      )}
      {screen === "progress" && (
        <StudentProgress profile={profile} progress={progress} recommendations={recommendations}
          openProblem={openProblem} onSignIn={onSignIn} />
      )}
    </div>
  );
}
