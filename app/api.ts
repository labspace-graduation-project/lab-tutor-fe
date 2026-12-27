export type Language = "c" | "cpp";
export type Difficulty = "easy" | "medium" | "hard";
export type AttemptKind = "run" | "submission";
type Verdict = "accepted" | "wrong_answer" | "time_limit" | "compile_error" | "runtime_error" | "judging_error";
export type AttemptStatus = Verdict | "queued" | "running";

export type Profile = { id: number; email: string | null; display_name: string | null; username: string | null; google_linked?: boolean };
export type PasswordCredentials = { username: string; password: string };
export type VerifiedCredentials = PasswordCredentials & { email_token: string };
export type Course = { id: number; title: string; description: string };
export type ProblemSummary = {
  id: number; course_id: number; title: string; topic: string; difficulty: Difficulty;
};
export type Problem = ProblemSummary & {
  statement: string;
  constraints: string;
  starter_code: { language: Language; code: string }[];
  visible_examples: { input: string; expected_output: string }[];
};
export type Diagnostic = { skill_id: number; code: string; lesson_available: boolean; label: string };
export type Attempt = {
  diagnostics?: Diagnostic[];
  id: string;
  problem_id: number;
  kind: AttemptKind;
  language: Language;
  status: AttemptStatus;
  visible_results: { example: number; status: Verdict; stdout: string }[];
  hidden_summary: { passed: number; total: number } | null;
  compile_output?: string | null;
};
export type StudyPhase = "initial" | "follow_up";
export type ConsentKind = "terms" | "privacy" | "research";
export type StudyConsents = {
  versions: Partial<Record<ConsentKind, string>>;
  notices?: Partial<Record<ConsentKind, string>>;
  pilot_allowed: boolean;
  history: { id: number; type: string; version: string; accepted_at: string; withdrawn_at: string | null }[];
};
export type StudySession = {
  state: "locked" | "ready" | "missed" | "open" | "finish" | "expired" | "passed" | "interrupted";
  started_at?: string; deadline_at?: string; closed_at?: string | null; submissions_left?: number;
  code_help?: boolean; latest?: Partial<Record<AttemptKind, string>>;
};
export type StudyTask = {
  title: string; statement: string; constraints: string; starter_code: string;
  visible_examples: { input: string; expected_output: string }[];
};
export type StudyAttempt = Omit<Attempt, "problem_id" | "diagnostics"> & {
  phase: StudyPhase; submissions_left: number; misconceptions?: { code: string; label: string }[]; hints?: string[];
};
export type Hint = {
  problem_id: number; level: number; hint: string; source: "authored" | "fallback" | "qwen"; quota_remaining?: number;
};
export type HintSelection = {
  level: number; language: Language; source_code?: string; attempt_id?: string; request_id?: string;
};
export type TutorCapabilities = { qwen_cpp_pilot: boolean; legacy?: boolean; chat?: boolean; practice?: boolean; code_help_languages?: Language[] };
export type PracticeSkill = { id: number; name: string; lab_problem_id: number };
export type CheckItem = { id: number; kind: "predict_output" | "trace"; prompt: string; code?: string | null };
export type PracticeFeedback = { correct: boolean; explanation: string };
export type CheckFeedback = PracticeFeedback & { recommend: "lab" | "lesson" | null };
export type MicroLesson = {
  id: number; position: number; title: string; objective: string; body: string; exercise: { prompt: string };
};
export type ChatRequest = {
  mode?: "code" | "discuss";
  message: string; language: Language; request_id: string; source_code?: string; attempt_id?: string;
  hint_level?: number;
};
type ChatHistory = {
  messages: { role: "student" | "tutor"; content: string; created_at: string; request_id?: string | null; attempt_id?: string; hint_level?: number }[];
  quota_remaining: number;
};
export type Progress = {
  total_problems: number;
  submissions: number;
  solved_problem_ids: number[];
  hint_requests: number;
  topics: {
    course_id: number; topic_id: number; topic: string; total_problems: number;
    submissions: number; solved_problems: number; hint_requests: number;
  }[];
};
export type Recommendation = Omit<ProblemSummary, "id"> & { problem_id: number; reason: string };
export type AttemptSummary = Pick<Attempt, "id" | "problem_id" | "kind" | "language" | "status"> & { created_at: string };

const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000").replace(/\/+$/, "");

// Sign-up, password setup and reset need the backend to send email. Password sign-in does not.
export const emailAuth = process.env.NEXT_PUBLIC_EMAIL_AUTH !== "off";

export class ApiError extends Error {
  constructor(readonly status: number, readonly retryAfter: string | null, readonly detail?: unknown) {
    super(`FastAPI HTTP ${status}`);
  }
}

async function request<T>(
  path: string, signal: AbortSignal, method = "GET", body?: object,
  { timeout = 15000, empty = false }: { timeout?: number; empty?: boolean } = {},
): Promise<T> {
  const response = await fetch(`${apiBase}/api/v1${path}`, {
    method,
    signal: AbortSignal.any([signal, AbortSignal.timeout(timeout)]),
    credentials: "include",
    cache: "no-store",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    const detail = response.status === 403 ? (await response.json().catch(() => null))?.detail : undefined;
    throw new ApiError(response.status, response.headers.get("Retry-After"), detail);
  }
  return empty || response.status === 204 ? undefined as T : response.json();
}

export const pageSize = 25;
const page = (offset: number) => `?limit=${pageSize}&offset=${offset}`;
export const api = {
  // The free staging API can take about a minute to wake up after inactivity.
  profile: (signal: AbortSignal) => request<Profile>("/me", signal, "GET", undefined, { timeout: 90000 }),
  login: (credential: string, signal: AbortSignal) =>
    request<Profile>("/auth/google", signal, "POST", { credential }),
  linkGoogle: (credential: string, signal: AbortSignal) =>
    request<Profile>("/auth/google/link", signal, "POST", { credential }),
  passwordLogin: (credentials: PasswordCredentials, signal: AbortSignal) =>
    request<Profile>("/auth/login", signal, "POST", credentials),
  sendRegistrationCode: (email: string, signal: AbortSignal) =>
    request<void>("/auth/register/email", signal, "POST", { email }, { empty: true }),
  register: (credentials: VerifiedCredentials, signal: AbortSignal) =>
    request<Profile>("/auth/register", signal, "POST", credentials),
  sendPasswordSetupCode: (email: string, signal: AbortSignal) =>
    request<void>("/auth/password/setup/email", signal, "POST", { email }, { empty: true }),
  setupPassword: (credentials: VerifiedCredentials, credential: string, signal: AbortSignal) =>
    request<Profile>("/auth/password/setup", signal, "POST", { ...credentials, credential }),
  forgotPassword: (username: string, signal: AbortSignal) =>
    request<void>("/auth/password/forgot", signal, "POST", { username }, { empty: true }),
  resetPassword: (token: string, password: string, signal: AbortSignal) =>
    request<void>("/auth/password/reset", signal, "POST", { token, password }),
  logout: (signal: AbortSignal) => request<void>("/auth/logout", signal, "POST"),
  courses: (offset: number, signal: AbortSignal) =>
    request<Course[]>(`/courses${page(offset)}`, signal, "GET", undefined, { timeout: 90000 }),
  problems: (id: number, offset: number, signal: AbortSignal) =>
    request<ProblemSummary[]>(`/courses/${id}/problems${page(offset)}`, signal),
  problem: (id: number, signal: AbortSignal) => request<Problem>(`/problems/${id}`, signal),
  practiceSkills: (course: number, signal: AbortSignal) =>
    request<PracticeSkill[]>(`/courses/${course}/skills`, signal),
  skillCheck: (skill: number, signal: AbortSignal) =>
    request<{ items: CheckItem[] }>(`/skills/${skill}/check`, signal),
  answerCheck: (skill: number, item_id: number, answer: string, request_id: string, signal: AbortSignal) =>
    request<CheckFeedback>(`/skills/${skill}/check/answers`, signal, "POST", { item_id, answer, request_id }),
  skillLesson: (skill: number, signal: AbortSignal) =>
    request<{ lessons: MicroLesson[] }>(`/skills/${skill}/lesson`, signal),
  completeLesson: (skill: number, lesson_id: number, exercise_answer: string, request_id: string, signal: AbortSignal) =>
    request<PracticeFeedback>(`/skills/${skill}/lesson/complete`, signal, "POST", { lesson_id, exercise_answer, request_id }),
  queue: (kind: AttemptKind, problem_id: number, language: Language, source_code: string, signal: AbortSignal) =>
    request<Attempt>(kind === "run" ? "/runs" : "/submissions", signal, "POST", { problem_id, language, source_code }),
  attempt: (id: string, signal: AbortSignal) =>
    request<Attempt>(`/submissions/${encodeURIComponent(id)}`, signal),
  chat: (id: number, signal: AbortSignal) =>
    request<ChatHistory>(`/problems/${id}/chat`, signal, "GET", undefined, { timeout: 45000 }),
  sendChat: (id: number, body: ChatRequest, signal: AbortSignal) =>
    request<{ reply: string; quota_remaining: number }>(`/problems/${id}/chat`, signal, "POST", body, { timeout: 45000 }),
  tutorCapabilities: async (signal: AbortSignal): Promise<TutorCapabilities> => {
    try {
      return await request<TutorCapabilities>("/tutor/capabilities", signal);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return { qwen_cpp_pilot: false, legacy: true };
      throw error;
    }
  },
  hint: (id: number, selection: HintSelection | Pick<HintSelection, "level">, signal: AbortSignal) =>
    request<Hint>(`/problems/${id}/hints`, signal, "POST", selection, {
      timeout: "source_code" in selection ? 65000 : undefined,
    }),
  hintHistory: async (id: number, signal: AbortSignal) => {
    try {
      return await request<Hint[]>(`/problems/${id}/hints`, signal);
    } catch (error) {
      // Older backends only accept POST on this path.
      if (error instanceof ApiError && (error.status === 404 || error.status === 405)) return [];
      throw error;
    }
  },
  studyConsents: (signal: AbortSignal) => request<StudyConsents>("/me/consents", signal),
  acceptConsent: (type: ConsentKind, version: string, request_id: string, signal: AbortSignal) =>
    request<StudyConsents>("/me/consents", signal, "POST", { type, version, request_id }),
  withdrawConsent: (id: number, request_id: string, signal: AbortSignal) =>
    request<StudyConsents>(`/me/consents/${id}/withdraw`, signal, "POST", { request_id }),
  studySession: (phase: StudyPhase, signal: AbortSignal) => request<StudySession>(`/study/${phase}`, signal),
  changeStudySession: (phase: StudyPhase, action: "start" | "finish", signal: AbortSignal) =>
    request<StudySession>(`/study/${phase}/${action}`, signal, "POST"),
  studyTask: (phase: StudyPhase, signal: AbortSignal) => request<StudyTask>(`/study/${phase}/task`, signal),
  queueStudy: (phase: StudyPhase, kind: AttemptKind, source_code: string, request_id: string, signal: AbortSignal) =>
    request<StudyAttempt>(`/study/${phase}/${kind === "run" ? "runs" : "submissions"}`, signal, "POST", { source_code, request_id }),
  studyHint: (id: string, level: number, source_code: string | undefined, signal: AbortSignal) =>
    request<{ hints: string[] }>(`/study/attempts/${encodeURIComponent(id)}/hints`, signal, "POST", { level, source_code }, { timeout: 45000 }),
  studyAttempt: (id: string, signal: AbortSignal) =>
    request<StudyAttempt>(`/study/attempts/${encodeURIComponent(id)}`, signal),
  progress: (signal: AbortSignal) => request<Progress>("/me/progress", signal),
  history: (offset: number, signal: AbortSignal) => request<AttemptSummary[]>(`/me/submissions${page(offset)}`, signal),
  recommendations: (signal: AbortSignal) => request<Recommendation[]>("/me/recommendations", signal),
};

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 401: return "กรุณาเข้าสู่ระบบอีกครั้ง";
      case 403: return "ไม่มีสิทธิ์ทำรายการนี้ กรุณาตรวจสอบบัญชีหรือที่อยู่เว็บไซต์";
      case 404: return "ไม่พบข้อมูลที่ขอ";
      case 413:
      case 422: return "ข้อมูลที่ส่งไม่ถูกต้องหรือมีขนาดเกินกำหนด";
      case 423: return "กำลังอยู่ในรอบการศึกษาวิจัย ใช้ส่วนนี้ได้อีกครั้งเมื่อจบรอบ";
      case 429: return error.retryAfter && /^\d+$/.test(error.retryAfter)
        ? `ทำรายการบ่อยเกินไป กรุณาลองใหม่ใน ${error.retryAfter} วินาที`
        : "ทำรายการบ่อยเกินไป กรุณารอสักครู่";
      default: return "บริการขัดข้องชั่วคราว กรุณาลองใหม่";
    }
  }
  return "ติดต่อเซิร์ฟเวอร์ไม่ได้ กรุณาตรวจสอบการเชื่อมต่อแล้วลองใหม่";
}

export const difficultyLabel: Record<Difficulty, string> = { easy: "ง่าย", medium: "ปานกลาง", hard: "ยาก" };
export const languageLabel: Record<Language, string> = { c: "C", cpp: "C++" };
export const statusLabel: Record<AttemptStatus, string> = {
  queued: "รอคิว", running: "กำลังตรวจ", accepted: "ผ่าน", wrong_answer: "คำตอบไม่ถูกต้อง",
  time_limit: "ใช้เวลาเกินกำหนด", compile_error: "คอมไพล์ไม่สำเร็จ",
  runtime_error: "เกิดข้อผิดพลาดขณะรัน", judging_error: "ระบบตรวจไม่สำเร็จ",
};

export function isPending(attempt: Pick<Attempt, "status">) {
  return attempt.status === "queued" || attempt.status === "running";
}
