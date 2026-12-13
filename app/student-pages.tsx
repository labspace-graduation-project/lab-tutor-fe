"use client";

import { useCallback, useState } from "react";
import { api, difficultyLabel, languageLabel, statusLabel, type Profile, type Progress, type Recommendation } from "./api";
import { ApiNotice, Pagination, useApiData } from "./api-ui";

type OpenProblem = (id: number, courseId: number) => void;

export function Catalog({ courseId, courseTitle, selectCourse, openProblem, solved, onDemo }: {
  courseId: number | null;
  courseTitle?: string;
  selectCourse: (id: number | null, title?: string) => void;
  openProblem: OpenProblem;
  solved: Set<number>;
  onDemo: () => void;
}) {
  const [offset, setOffset] = useState(0);
  return (
    <main className="content course-content">
      <h1>{courseId === null ? "รายวิชา" : courseTitle ?? "โจทย์ในรายวิชา"}</h1>
      {courseId === null ? (
        <CourseList key={offset} offset={offset} paginate={setOffset} onDemo={onDemo} select={selectCourse} />
      ) : (
        <>
          <button className="secondary-button" onClick={() => selectCourse(null)}>กลับไปรายวิชา</button>
          <ProblemList key={courseId} id={courseId} openProblem={openProblem} solved={solved} />
        </>
      )}
    </main>
  );
}

function CourseList({ offset, paginate, select, onDemo }: {
  offset: number;
  paginate: (offset: number) => void;
  select: (id: number, title: string) => void;
  onDemo: () => void;
}) {
  const load = useCallback((signal: AbortSignal) => api.courses(offset, signal), [offset]);
  const { data, error, retry } = useApiData(load);
  return (
    <section className="panel mock-card">
      {!data ? <ApiNotice error={error} retry={retry} /> : (
        <>
          {data.length === 0 && <p>ยังไม่มีรายวิชาที่เผยแพร่ในหน้านี้</p>}
          {data.map((course) => (
            <button className="lab-row" key={course.id} onClick={() => select(course.id, course.title)}>
              <span className="lab-info"><b>{course.title}</b><small>{course.description}</small></span>
              <span className="lab-state state-new">ดูโจทย์ →</span>
            </button>
          ))}
          <Pagination offset={offset} count={data.length} change={paginate} />
        </>
      )}
      {error != null && <button className="secondary-button" onClick={onDemo}>เปิดเว็บตัวอย่าง</button>}
    </section>
  );
}

function ProblemList({ id, openProblem, solved }: {
  id: number; openProblem: OpenProblem; solved: Set<number>;
}) {
  const [offset, setOffset] = useState(0);
  return <ProblemListPage key={offset} id={id} offset={offset} paginate={setOffset} openProblem={openProblem} solved={solved} />;
}

function ProblemListPage({ id, offset, paginate, openProblem, solved }: {
  id: number;
  offset: number;
  paginate: (offset: number) => void;
  openProblem: OpenProblem;
  solved: Set<number>;
}) {
  const load = useCallback((signal: AbortSignal) => api.problems(id, offset, signal), [id, offset]);
  const { data, error, retry } = useApiData(load);
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [status, setStatus] = useState("");
  // shortcut: filters cover only the loaded page; move them to the API when a course passes pageSize problems.
  const shown = data?.filter((problem) => (!topic || problem.topic === topic)
    && (!difficulty || problem.difficulty === difficulty)
    && (!status || solved.has(problem.id) === (status === "solved"))) ?? [];
  return (
    <section className="panel mock-card" aria-labelledby="lab-list-title">
      <h2 id="lab-list-title">โจทย์ฝึกปฏิบัติ</h2>
      {!data ? <ApiNotice error={error} retry={retry} /> : (
        <>
          {data.length === 0 ? <p>ยังไม่มีโจทย์ที่เผยแพร่ในหน้านี้</p> : (
            <div className="live-actions">
              <label>หัวข้อ{" "}
                <select value={topic} onChange={(event) => setTopic(event.target.value)}>
                  <option value="">ทั้งหมด</option>
                  {[...new Set(data.map((problem) => problem.topic))].map((name) => <option key={name}>{name}</option>)}
                </select>
              </label>
              <label>ระดับความยาก{" "}
                <select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>
                  <option value="">ทั้งหมด</option>
                  {Object.entries(difficultyLabel).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
              {solved.size > 0 && (
                <label>สถานะ{" "}
                  <select value={status} onChange={(event) => setStatus(event.target.value)}>
                    <option value="">ทั้งหมด</option>
                    <option value="solved">ผ่านแล้ว</option>
                    <option value="unsolved">ยังไม่ผ่าน</option>
                  </select>
                </label>
              )}
            </div>
          )}
          {data.length > 0 && shown.length === 0 && <p role="status">ไม่มีโจทย์ที่ตรงกับตัวกรองในหน้านี้</p>}
          {shown.map((problem) => (
            <button className="lab-row" key={problem.id} onClick={() => openProblem(problem.id, id)}>
              <span className="lab-info">
                <b>{problem.title}</b><small>{problem.topic} · {difficultyLabel[problem.difficulty]}</small>
              </span>
              <span className={`lab-state ${solved.has(problem.id) ? "state-done" : "state-new"}`}>
                {solved.has(problem.id) ? "ผ่านแล้ว" : "เปิดโจทย์ →"}
              </span>
            </button>
          ))}
          <Pagination offset={offset} count={data.length} change={paginate} />
        </>
      )}
    </section>
  );
}

export function StudentProgress({ profile, progress, recommendations, openProblem, onSignIn }: {
  profile: Profile | null;
  progress: ReturnType<typeof useApiData<Progress>>;
  recommendations: ReturnType<typeof useApiData<Recommendation[]>>;
  openProblem: OpenProblem;
  onSignIn: () => void;
}) {
  const summary = progress.data;
  return (
    <main className="content progress-content">
      <h1>ความก้าวหน้าของคุณ</h1>
      {!profile ? (
        <button className="primary-button" onClick={onSignIn}>เข้าสู่ระบบเพื่อดูความก้าวหน้า</button>
      ) : (
        <>
          <section className="panel mock-card" aria-labelledby="progress-title">
            <h2 id="progress-title">สรุปการฝึก</h2>
            {!summary ? <ApiNotice error={progress.error} retry={progress.retry} /> : (
              <>
                <dl className="mock-metrics">
                  <div><dt>โจทย์ที่ผ่าน</dt><dd>{summary.solved_problem_ids.length} / {summary.total_problems}</dd></div>
                  <div><dt>ครั้งที่ส่งตรวจ</dt><dd>{summary.submissions}</dd></div>
                  <div><dt>คำใบ้ที่ขอ</dt><dd>{summary.hint_requests}</dd></div>
                </dl>
                <h3>ความก้าวหน้าตามหัวข้อ</h3>
                {summary.topics.length === 0 ? <p>ยังไม่มีหัวข้อที่เผยแพร่</p> : (
                  <ul>
                    {summary.topics.map((topic) => (
                      <li key={`${topic.course_id}-${topic.topic_id}`}>
                        {topic.topic} · ผ่าน {topic.solved_problems} / {topic.total_problems} ·
                        ส่งตรวจ {topic.submissions} ครั้ง · ขอคำใบ้ {topic.hint_requests} ครั้ง
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </section>
          <AttemptHistory />
          <section className="panel mock-card" aria-labelledby="recommendations-title">
            <h2 id="recommendations-title">แนะนำให้ฝึกต่อ</h2>
            {!recommendations.data ? <ApiNotice error={recommendations.error} retry={recommendations.retry} /> : (
              <>
                {recommendations.data.length === 0 && <p>ยังไม่มีโจทย์แนะนำในตอนนี้</p>}
                {recommendations.data.map((item) => (
                  <button className="lab-row" key={item.problem_id} onClick={() => openProblem(item.problem_id, item.course_id)}>
                    <span className="lab-info">
                      <b>{item.title}</b>
                      <small>{item.topic} · {difficultyLabel[item.difficulty]}</small>
                      <small>{item.reason}</small>
                    </span>
                    <span className="lab-state state-new">เปิดโจทย์ →</span>
                  </button>
                ))}
              </>
            )}
          </section>
        </>
      )}
    </main>
  );
}

function AttemptHistory() {
  const [offset, setOffset] = useState(0);
  return <AttemptHistoryPage key={offset} offset={offset} paginate={setOffset} />;
}

const attemptDate = new Intl.DateTimeFormat("th-TH", { dateStyle: "short", timeStyle: "short" });

function AttemptHistoryPage({ offset, paginate }: { offset: number; paginate: (offset: number) => void }) {
  const load = useCallback((signal: AbortSignal) => api.history(offset, signal), [offset]);
  const { data, error, retry } = useApiData(load);
  return (
    <section className="panel mock-card" aria-labelledby="history-title">
      <h2 id="history-title">ประวัติการตรวจ</h2>
      {!data ? <ApiNotice error={error} retry={retry} /> : (
        <>
          {data.length === 0 ? <p>ยังไม่มีประวัติการตรวจในหน้านี้</p> : (
            <ul>
              {data.map((attempt) => (
                <li key={attempt.id}>
                  {attempt.kind === "run" ? "รันตัวอย่าง" : "ส่งตรวจทั้งหมด"} · โจทย์ {attempt.problem_id} ·{" "}
                  {languageLabel[attempt.language]} · {statusLabel[attempt.status]} ·{" "}
                  <time dateTime={attempt.created_at}>{attemptDate.format(new Date(attempt.created_at))}</time>
                </li>
              ))}
            </ul>
          )}
          <Pagination offset={offset} count={data.length} change={paginate} />
        </>
      )}
    </section>
  );
}
