"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError, emailAuth, type Profile } from "./api";
import { ApiNotice, useApiData } from "./api-ui";
import { ArrowLeftIcon, LoaderIcon, LogInIcon, LogOutIcon, PlayIcon } from "./icons";
import { LandingPage } from "./landing";
import { Brand, Navigation, type Screen } from "./navigation";
import { GoogleSignIn } from "./google-signin";
import { GoogleLink } from "./google-link";
import { PasswordForm } from "./password-form";
import { ForgotPasswordForm } from "./password-reset";
import { Catalog, StudentProgress } from "./student-pages";
import { ProblemWorkspace } from "./workspace";

const Demo = dynamic(() => import("./demo"), {
  loading: () => (
    <main className="session-loading">
      <div className="session-loading-card">
        <Brand />
        <p className="session-loading-status" role="status">
          <LoaderIcon size={18} /> กำลังเปิดเว็บตัวอย่าง…
        </p>
      </div>
    </main>
  ),
});

const checkSession = (signal: AbortSignal) => api.profile(signal).catch((error: unknown) => {
  if (error instanceof ApiError && error.status === 401) return null;
  throw error;
});

export default function Home() {
  const session = useApiData(checkSession);
  const [profileOverride, setProfileOverride] = useState<Profile | null>();
  const profile = profileOverride === undefined ? session.data : profileOverride;
  const [view, setView] = useState<"landing" | "signin" | "app" | "demo">();
  const [signInMethod, setSignInMethod] = useState<"google" | "login" | "register" | "forgot">("google");
  const checkingSession = view === undefined && profile === undefined && session.error == null;
  const shown = view ?? (profile ? "app" : "landing");
  const [authError, setAuthError] = useState<unknown>();
  const [authPending, setAuthPending] = useState(false);
  const authRequest = useRef<AbortController | null>(null);
  useEffect(() => () => authRequest.current?.abort(), []);

  function signedIn(user: Profile) {
    setAuthError(undefined);
    setProfileOverride(user);
    setView("app");
  }

  function openAuth(method: "google" | "login" | "register" = "google") {
    setAuthError(undefined);
    setSignInMethod(method);
    setView("signin");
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
        setView("landing");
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
        <div className="session-loading-card">
          <Brand showSubtitle />
          <p className="session-loading-status" role="status">
            <LoaderIcon size={18} />
            <span>กำลังตรวจสอบการเข้าสู่ระบบ…</span>
          </p>
          {/* A sleeping API can take a minute, so guests must not have to wait for it. */}
          <div className="button-group" style={{ justifyContent: "center" }}>
            <button type="button" className="primary-button" onClick={() => setView("app")}>ดูรายวิชา</button>
            <button type="button" className="secondary-button" onClick={() => setView("demo")}>
              <PlayIcon size={14} /> เปิดเว็บตัวอย่าง
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (shown === "demo") return <Demo onExit={() => setView(profile ? "app" : "landing")} />;

  if (shown === "landing") {
    return (
      <LandingPage
        onBrowse={() => setView("app")}
        onDemo={() => setView("demo")}
        onLogin={() => openAuth("google")}
        onRegister={() => openAuth(emailAuth ? "register" : "google")}
      />
    );
  }

  if (shown === "signin") {
    const title = signInMethod === "forgot"
      ? "ลืมรหัสผ่าน"
      : signInMethod === "register"
      ? "สมัครบัญชีใหม่"
      : signInMethod === "login"
      ? "เข้าสู่ระบบด้วยรหัสผ่าน"
      : "เข้าสู่ระบบ";

    return (
      <div className="auth-page">
        <header className="auth-header">
          <Brand showSubtitle />
          <button type="button" className="ghost-button" onClick={() => setView("landing")}>
            <ArrowLeftIcon size={16} />
            <span>กลับหน้าแรก</span>
          </button>
        </header>
        <main className="auth-center">
          <section className="auth-card" aria-labelledby="signin-title">
            <div className="auth-card-head">
              <h1 id="signin-title">{title}</h1>
              <p>เข้าสู่ระบบเพื่อส่งโค้ด ขอคำใบ้ และบันทึกความก้าวหน้าของคุณ</p>
            </div>
            {session.error != null && profileOverride === undefined && (
              <ApiNotice error={session.error} retry={session.retry} />
            )}
            {signInMethod === "google" ? (
              <div className="auth-stack">
                <GoogleSignIn onCredential={changeSession} pending={authPending} />
                <div className="auth-divider">หรือ</div>
                <button
                  type="button"
                  className="secondary-button"
                  disabled={authPending}
                  onClick={() => { setAuthError(undefined); setSignInMethod("login"); }}
                >
                  ใช้ชื่อผู้ใช้และรหัสผ่าน
                </button>
                {emailAuth && (
                  <button
                    type="button"
                    className="ghost-button"
                    disabled={authPending}
                    onClick={() => { setAuthError(undefined); setSignInMethod("register"); }}
                  >
                    ยังไม่มีบัญชี? สมัครบัญชี
                  </button>
                )}
              </div>
            ) : signInMethod === "forgot" ? (
              <ForgotPasswordForm onBack={() => setSignInMethod("login")} />
            ) : (
              <PasswordForm
                key={signInMethod}
                mode={signInMethod}
                onSuccess={signedIn}
                onBack={() => setSignInMethod("google")}
              />
            )}
            {emailAuth && signInMethod === "login" && (
              <button type="button" className="ghost-button btn-sm" style={{ justifySelf: "start" }} onClick={() => setSignInMethod("forgot")}>
                ลืมรหัสผ่าน?
              </button>
            )}
            {authPending && (
              <p className="session-loading-status" role="status">
                <LoaderIcon size={16} /> กำลังเข้าสู่ระบบ…
              </p>
            )}
            {authError != null && <ApiNotice error={authError} />}
            {signInMethod === "google" && (
              <div className="auth-divider" style={{ marginTop: 4 }}>ทดลองใช้งานก่อนได้</div>
            )}
            {signInMethod === "google" && (
              <div className="button-group" style={{ justifyContent: "space-between" }}>
                <button type="button" className="ghost-button btn-sm" disabled={authPending} onClick={() => setView("app")}>
                  ดูรายวิชา →
                </button>
                <button type="button" className="ghost-button btn-sm" disabled={authPending} onClick={() => setView("demo")}>
                  เปิดเว็บตัวอย่าง
                </button>
              </div>
            )}
          </section>
        </main>
      </div>
    );
  }

  return (
    <StudentApp
      key={profile?.id ?? "guest"}
      profile={profile ?? null}
      authError={authError}
      authPending={authPending}
      onSignIn={() => openAuth("google")}
      onHome={() => setView(profile ? "app" : "landing")}
      onLogout={() => void changeSession()}
      onProfile={setProfileOverride}
      onDemo={() => setView("demo")}
      onSessionExpired={() => { setProfileOverride(null); setView("signin"); setAuthError(new ApiError(401, null)); }}
    />
  );
}

function StudentApp({ profile, authError, authPending, onSignIn, onHome, onLogout, onDemo, onSessionExpired, onProfile }: {
  profile: Profile | null;
  authError: unknown;
  authPending: boolean;
  onSignIn: () => void;
  onHome: () => void;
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
  const progress = useApiData(api.progress, profile !== null);
  const recommendations = useApiData(api.recommendations, profile !== null && screen === "progress");
  const solvedIds = new Set([...(progress.data?.solved_problem_ids ?? []), ...solved]);
  const expired = [progress.error, recommendations.error].some((error) => error instanceof ApiError && error.status === 401);
  const displayName = profile?.display_name || profile?.username || profile?.email || "นักศึกษา";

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
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-left">
          <button
            type="button"
            className="ghost-button"
            style={{ padding: "0 6px" }}
            onClick={() => (profile ? setScreen("course") : onHome())}
            aria-label="กลับหน้าหลักได้คิดครู"
          >
            <Brand showSubtitle />
          </button>
        </div>
        <div className="topbar-right">
          {profile && (
            <span className="topbar-user" title={displayName}>
              <span className="user-avatar" aria-hidden="true">
                {displayName.slice(0, 1).toUpperCase()}
              </span>
              <span>{displayName}</span>
            </span>
          )}
          <button
            type="button"
            className={profile ? "secondary-button btn-sm" : "primary-button btn-sm"}
            onClick={profile ? onLogout : onSignIn}
            disabled={authPending || setupPending}
          >
            {profile ? <LogOutIcon size={15} /> : <LogInIcon size={15} />}
            <span>{authPending ? "กำลังออกจากระบบ…" : profile ? "ออกจากระบบ" : "เข้าสู่ระบบ"}</span>
          </button>
        </div>
      </header>

      <div className="shell-body">
        <Navigation screen={screen} onNavigate={setScreen} hasProblem={problemId !== null} />
        <div className="shell-main">
          {emailAuth && profile?.username === null && (
            <section className="account-settings-bar" aria-label="ตั้งค่าบัญชี">
              <div className="account-settings-card">
                {showPasswordSetup ? (
                  <PasswordForm
                    mode="setup"
                    onBusyChange={setSetupPending}
                    onBack={() => setShowPasswordSetup(false)}
                    onSuccess={(user) => {
                      onProfile(user);
                      setShowPasswordSetup(false);
                      setSetupCompleted(true);
                    }}
                  />
                ) : (
                  <>
                    <span>เพิ่มชื่อผู้ใช้และรหัสผ่านเพื่อให้เข้าสู่ระบบได้หลายช่องทาง</span>
                    <button type="button" className="secondary-button btn-sm" disabled={authPending} onClick={() => setShowPasswordSetup(true)}>
                      ตั้งรหัสผ่าน
                    </button>
                  </>
                )}
              </div>
            </section>
          )}
          {profile?.username && profile.google_linked === false && (
            <section className="account-settings-bar" aria-label="ตั้งค่าบัญชี">
              <div className="account-settings-card">
                <GoogleLink onBusyChange={setSetupPending} onSuccess={onProfile} />
              </div>
            </section>
          )}
          {setupCompleted && (
            <div className="account-settings-bar">
              <p className="notice notice-success" role="status">เปิดใช้ชื่อผู้ใช้และรหัสผ่านเรียบร้อยแล้ว</p>
            </div>
          )}
          {authError != null && (
            <div className="account-settings-bar"><ApiNotice error={authError} /></div>
          )}
          {expired && (
            <div className="account-settings-bar">
              <ApiNotice error={new ApiError(401, null)} retry={onSessionExpired} />
            </div>
          )}

          {screen === "course" && (
            <Catalog
              courseId={courseId}
              courseTitle={courseTitle}
              selectCourse={(id, title) => {
                setCourseId(id);
                setCourseTitle(title);
              }}
              openProblem={openProblem}
              solved={solvedIds}
              onDemo={onDemo}
            />
          )}
          {problemId !== null && (
            <div hidden={screen !== "lab"}>
              <ProblemWorkspace
                key={problemId}
                id={problemId}
                profile={profile}
                onSignIn={onSignIn}
                onSessionExpired={onSessionExpired}
                onActivity={(acceptedId) => {
                  if (acceptedId !== undefined) setSolved((ids) => ids.includes(acceptedId) ? ids : [...ids, acceptedId]);
                  refreshProgress();
                }}
              />
            </div>
          )}
          {screen === "progress" && (
            <StudentProgress
              profile={profile}
              progress={progress}
              recommendations={recommendations}
              openProblem={openProblem}
              onSignIn={onSignIn}
            />
          )}
        </div>
      </div>
    </div>
  );
}
