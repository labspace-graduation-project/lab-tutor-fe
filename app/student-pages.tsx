"use client";

import { useCallback, useState } from "react";
import { api, difficultyLabel, languageLabel, pageSize, type Profile, type Progress, type Recommendation } from "./api";
import { ApiNotice, Pagination, useApiData } from "./api-ui";
import {
  ArrowLeftIcon, ArrowRightIcon, BarChartIcon, BookOpenIcon, CheckCircleIcon, CheckIcon,
  ClockIcon, CompassIcon, LightbulbIcon, PlayIcon, SendIcon, SparklesIcon,
} from "./icons";
import { CardSkeleton, DifficultyBadge, EmptyState, ProgressBar, StatusBadge } from "./ui";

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
    <main className="content">
      {courseId === null ? (
        <>
          <div className="page-header">
            <div className="page-header-copy">
              <span className="eyebrow">
                <BookOpenIcon size={14} /> คลังรายวิชา
              </span>
              <h1>รายวิชาที่เปิดให้ฝึก</h1>
              <p className="page-subtitle">เลือกหัวข้อที่สนใจเพื่อเริ่มเขียนโค้ดภาษา C/C++ และทดสอบความเข้าใจ</p>
            </div>
            <button type="button" className="secondary-button" onClick={onDemo}>
              <PlayIcon size={15} />
              <span>เปิดเว็บตัวอย่าง</span>
            </button>
          </div>
          <CourseList key={offset} offset={offset} paginate={setOffset} onDemo={onDemo} select={selectCourse} />
        </>
      ) : (
        <>
          <div className="page-header">
            <div className="page-header-copy">
              <button
                type="button"
                className="ghost-button btn-sm"
                style={{ justifySelf: "start", paddingLeft: 4 }}
                onClick={() => selectCourse(null)}
              >
                <ArrowLeftIcon size={15} />
                <span>กลับไปรายวิชา</span>
              </button>
              <h1>{courseTitle ?? "โจทย์ในรายวิชา"}</h1>
              <p className="page-subtitle">
                {solved.size > 0
                  ? `คุณผ่านไปแล้ว ${solved.size} ข้อในบัญชีนี้ เลือกโจทย์ถัดไปเพื่อฝึกต่อ`
                  : "เลือกโจทย์ด้านล่างเพื่อเริ่มอ่านรายละเอียดและเขียนโค้ด"}
              </p>
            </div>
          </div>
          <ProblemList key={courseId} id={courseId} openProblem={openProblem} solved={solved} />
        </>
      )}
    </main>
  );
}

function EndOfCatalog({ offset, paginate }: { offset: number; paginate: (offset: number) => void }) {
  return (
    <div className="panel panel-padded">
      <p role="status">ไม่มีรายการเพิ่มเติม</p>
      <Pagination offset={offset} count={0} change={paginate} />
    </div>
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

  if (!data && error == null) return <CardSkeleton count={2} />;
  if (error != null) {
    return (
      <div className="panel panel-padded" style={{ display: "grid", gap: 16 }}>
        <ApiNotice error={error} retry={retry} />
        <div>
          <button type="button" className="secondary-button" onClick={onDemo}>
            <PlayIcon size={15} />
            <span>เปิดเว็บตัวอย่างแบบออฟไลน์</span>
          </button>
        </div>
      </div>
    );
  }
  if (offset > 0 && data?.length === 0) {
    return <EndOfCatalog offset={offset} paginate={paginate} />;
  }
  if (!data || data.length === 0) {
    return (
      <div className="panel">
        <EmptyState
          icon={<BookOpenIcon size={24} />}
          title="ยังไม่มีรายวิชาที่เผยแพร่ในหน้านี้"
          description="เมื่อรายวิชาเปิดใช้งานแล้วจะแสดงที่นี่ คุณสามารถลองใช้เว็บตัวอย่างก่อนได้"
          action={
            <button type="button" className="secondary-button" onClick={onDemo}>
              <PlayIcon size={15} /> เปิดเว็บตัวอย่าง
            </button>
          }
        />
      </div>
    );
  }

  return (
    <>
      <div className="course-grid">
        {data.map((course) => (
          <button
            type="button"
            className="course-card"
            key={course.id}
            onClick={() => select(course.id, course.title)}
          >
            <div className="course-card-top">
              <div className="course-icon" aria-hidden="true">
                <BookOpenIcon size={22} />
              </div>
              <span className="available-chip">C / C++</span>
            </div>
            <h2>{course.title}</h2>
            <p>{course.description}</p>
            <div className="course-card-foot">
              <span>ดูรายการโจทย์</span>
              <ArrowRightIcon size={16} />
            </div>
          </button>
        ))}
      </div>
      <Pagination offset={offset} count={data.length} change={paginate} />
    </>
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

  if (!data && error == null) return <CardSkeleton count={4} />;
  if (error != null) return <div className="panel panel-padded"><ApiNotice error={error} retry={retry} /></div>;
  if (offset > 0 && data?.length === 0) {
    return <EndOfCatalog offset={offset} paginate={paginate} />;
  }
  if (!data || data.length === 0) {
    return (
      <div className="panel">
        <EmptyState
          icon={<CompassIcon size={24} />}
          title="ยังไม่มีโจทย์ที่เผยแพร่ในหน้านี้"
          description="กรุณาตรวจสอบอีกครั้งภายหลัง หรือกลับไปเลือกรายวิชาอื่น"
        />
      </div>
    );
  }

  // shortcut: filters cover only the loaded page; move them to the API when a course passes pageSize problems.
  const topics = [...new Set(data.map((problem) => problem.topic))];
  const shown = data.filter((problem) => (!topic || problem.topic === topic)
    && (!difficulty || problem.difficulty === difficulty)
    && (!status || solved.has(problem.id) === (status === "solved")));

  return (
    <section className="panel" aria-labelledby="lab-list-title">
      <div className="filter-bar">
        <div style={{ flex: "1 1 180px", alignSelf: "center" }}>
          <h2 id="lab-list-title" style={{ fontSize: "var(--text-md)", fontWeight: 700 }}>
            โจทย์ฝึกปฏิบัติ ({shown.length})
          </h2>
          <small>ตัวกรองใช้กับโจทย์ในหน้านี้เท่านั้น</small>
        </div>
        <div className="filter-field">
          <label htmlFor="filter-topic">หัวข้อ</label>
          <select id="filter-topic" value={topic} onChange={(event) => setTopic(event.target.value)}>
            <option value="">ทั้งหมด</option>
            {topics.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>
        <div className="filter-field">
          <label htmlFor="filter-difficulty">ระดับความยาก</label>
          <select id="filter-difficulty" value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>
            <option value="">ทั้งหมด</option>
            {Object.entries(difficultyLabel).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        {solved.size > 0 && (
          <div className="filter-field">
            <label htmlFor="filter-status">สถานะ</label>
            <select id="filter-status" value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="">ทั้งหมด</option>
              <option value="solved">ผ่านแล้ว</option>
              <option value="unsolved">ยังไม่ผ่าน</option>
            </select>
          </div>
        )}
      </div>

      {shown.length === 0 ? (
        <EmptyState
          icon={<CompassIcon size={22} />}
          title="ไม่มีโจทย์ที่ตรงกับตัวกรอง"
          description="ลองล้างตัวกรองเพื่อดูโจทย์ทั้งหมดในหน้านี้"
          action={
            <button
              type="button"
              className="secondary-button btn-sm"
              onClick={() => { setTopic(""); setDifficulty(""); setStatus(""); }}
            >
              ล้างตัวกรอง
            </button>
          }
        />
      ) : (
        <div className="problem-list">
          {shown.map((problem, index) => {
            const isSolved = solved.has(problem.id);
            return (
              <button
                type="button"
                className="problem-row"
                key={problem.id}
                onClick={() => openProblem(problem.id, id)}
              >
                <div className="problem-row-main">
                  <span className={`problem-index${isSolved ? " is-solved" : ""}`} aria-hidden="true">
                    {isSolved ? <CheckIcon size={16} /> : String(offset + index + 1).padStart(2, "0")}
                  </span>
                  <div className="problem-meta">
                    <span className="problem-title">{problem.title}</span>
                    <div className="problem-tags">
                      <span className="tag-chip">{problem.topic}</span>
                      <DifficultyBadge difficulty={problem.difficulty} />
                      {isSolved && <span className="status-badge status-success"><CheckCircleIcon size={12} /> ผ่านแล้ว</span>}
                    </div>
                  </div>
                </div>
                <span className="problem-cta">
                  <span>{isSolved ? "ทบทวน" : "เปิดโจทย์"}</span>
                  <ArrowRightIcon size={15} />
                </span>
              </button>
            );
          })}
        </div>
      )}

      {(offset > 0 || data.length === pageSize) && (
        <div style={{ padding: "0 20px 16px" }}>
          <Pagination offset={offset} count={data.length} change={paginate} />
        </div>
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
    <main className="content">
      <div className="page-header">
        <div className="page-header-copy">
          <span className="eyebrow">
            <BarChartIcon size={14} /> ภาพรวมการฝึก
          </span>
          <h1>ความก้าวหน้าของคุณ</h1>
          <p className="page-subtitle">ติดตามโจทย์ที่ผ่าน ความคืบหน้ารายหัวข้อ และประวัติการส่งตรวจล่าสุด</p>
        </div>
      </div>

      {!profile ? (
        <div className="panel">
          <EmptyState
            icon={<BarChartIcon size={24} />}
            title="เข้าสู่ระบบเพื่อดูความก้าวหน้า"
            description="บันทึกโจทย์ที่ผ่าน ประวัติการส่งตรวจ และรับคำแนะนำโจทย์ถัดไปที่เหมาะกับคุณ"
            action={<button type="button" className="primary-button" onClick={onSignIn}>เข้าสู่ระบบ</button>}
          />
        </div>
      ) : (
        <>
          {!summary ? (
            progress.error != null
              ? <div className="panel panel-padded" style={{ marginBottom: 24 }}><ApiNotice error={progress.error} retry={progress.retry} /></div>
              : <CardSkeleton count={2} />
          ) : (
            <>
              {/* KPI Metrics */}
              <div className="kpi-grid">
                <div className="kpi-card">
                  <span className="kpi-label">โจทย์ที่ผ่าน <CheckCircleIcon size={18} style={{ color: "var(--success)" }} /></span>
                  <div className="kpi-value">
                    {summary.solved_problem_ids.length} <span>/ {summary.total_problems}</span>
                  </div>
                  <ProgressBar
                    value={summary.solved_problem_ids.length}
                    max={summary.total_problems}
                    label="สัดส่วนโจทย์ที่ผ่านทั้งหมด"
                  />
                </div>
                <div className="kpi-card">
                  <span className="kpi-label">ครั้งที่ส่งตรวจ <SendIcon size={18} style={{ color: "var(--brand)" }} /></span>
                  <div className="kpi-value">{summary.submissions}</div>
                  <span style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>จำนวนการส่งชุดทดสอบทั้งหมด</span>
                </div>
                <div className="kpi-card">
                  <span className="kpi-label">คำใบ้ที่ขอ <LightbulbIcon size={18} style={{ color: "var(--warning)" }} /></span>
                  <div className="kpi-value">{summary.hint_requests}</div>
                  <span style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>รวมคำใบ้ทุกระดับที่เปิดดู</span>
                </div>
              </div>

              <div className="progress-grid">
                {/* Topics Breakdown */}
                <section className="panel panel-padded" aria-labelledby="progress-title">
                  <div className="section-heading">
                    <h2 id="progress-title">ความก้าวหน้าตามหัวข้อ</h2>
                  </div>
                  {summary.topics.length === 0 ? (
                    <EmptyState
                      icon={<BookOpenIcon size={22} />}
                      title="ยังไม่มีหัวข้อที่เผยแพร่"
                    />
                  ) : (
                    <div className="topic-list">
                      {summary.topics.map((topic) => (
                        <div className="topic-item" key={`${topic.course_id}-${topic.topic_id}`}>
                          <div className="topic-item-head">
                            <strong>{topic.topic}</strong>
                            <span style={{ fontWeight: 600, color: "var(--brand)" }}>
                              {topic.solved_problems} / {topic.total_problems} ข้อ
                            </span>
                          </div>
                          <ProgressBar
                            value={topic.solved_problems}
                            max={topic.total_problems}
                            label={`ความก้าวหน้าหัวข้อ ${topic.topic}`}
                          />
                          <div className="topic-stats">
                            <span>ส่งตรวจ {topic.submissions} ครั้ง</span>
                            <span>·</span>
                            <span>ขอคำใบ้ {topic.hint_requests} ครั้ง</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Recommendations */}
                <section className="panel panel-padded" aria-labelledby="recommendations-title">
                  <div className="section-heading">
                    <h2 id="recommendations-title">
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                        <SparklesIcon size={18} style={{ color: "var(--brand)" }} />
                        แนะนำให้ฝึกต่อ
                      </span>
                    </h2>
                  </div>
                  {!recommendations.data ? (
                    recommendations.error != null
                      ? <ApiNotice error={recommendations.error} retry={recommendations.retry} retryLabel="โหลดโจทย์แนะนำอีกครั้ง" />
                      : <div role="status"><span>กำลังโหลดโจทย์แนะนำ…</span><CardSkeleton count={2} /></div>
                  ) : recommendations.data.length === 0 ? (
                    <EmptyState
                      icon={<SparklesIcon size={22} />}
                      title="ยังไม่มีโจทย์แนะนำในตอนนี้"
                      description="เลือกโจทย์ที่สนใจจากเมนูรายวิชาเพื่อฝึกต่อได้เลย"
                    />
                  ) : (
                    <div className="problem-list" style={{ marginInline: -8 }}>
                      {recommendations.data.map((item) => (
                        <button
                          type="button"
                          className="problem-row"
                          key={item.problem_id}
                          style={{ padding: "14px 8px" }}
                          onClick={() => openProblem(item.problem_id, item.course_id)}
                        >
                          <div className="problem-meta" style={{ flex: 1 }}>
                            <span className="problem-title">{item.title}</span>
                            <div className="problem-tags">
                              <span className="tag-chip">{item.topic}</span>
                              <DifficultyBadge difficulty={item.difficulty} />
                            </div>
                            <span className="problem-reason">{item.reason}</span>
                          </div>
                          <span className="problem-cta">
                            <ArrowRightIcon size={15} />
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </>
          )}

          <AttemptHistory />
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
    <section className="panel" aria-labelledby="history-title">
      <div style={{ padding: "20px 24px 14px", borderBottom: "1px solid var(--border)" }}>
        <h2 id="history-title" style={{ fontSize: "var(--text-lg)", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 8 }}>
          <ClockIcon size={18} style={{ color: "var(--ink-muted)" }} />
          ประวัติการตรวจ
        </h2>
      </div>
      {!data ? (
        error != null
          ? <div style={{ padding: 20 }}><ApiNotice error={error} retry={retry} retryLabel="โหลดประวัติอีกครั้ง" /></div>
          : <div role="status" style={{ padding: 20 }}><span>กำลังโหลดประวัติการตรวจ…</span><CardSkeleton count={2} /></div>
      ) : data.length === 0 ? (
        <EmptyState
          icon={<ClockIcon size={22} />}
          title={offset ? "ไม่มีประวัติเพิ่มเติม" : "ยังไม่มีประวัติการตรวจ"}
          description={offset ? "กลับไปดูผลตรวจในหน้าก่อนหน้า" : "เมื่อคุณรันตัวอย่างหรือส่งโค้ดตรวจ รายการล่าสุดจะปรากฏที่นี่"}
          action={<Pagination offset={offset} count={0} change={paginate} />}
        />
      ) : (
        <>
          <div className="history-list">
            {data.map((attempt) => (
              <div className="history-row" key={attempt.id}>
                <div className="history-info">
                  <span className="history-title">
                    {attempt.kind === "run" ? "รันตัวอย่าง" : "ส่งตรวจทั้งหมด"} · โจทย์ #{attempt.problem_id}
                  </span>
                  <span className="history-sub">
                    {languageLabel[attempt.language]} ·{" "}
                    <time dateTime={attempt.created_at}>{attemptDate.format(new Date(attempt.created_at))}</time>
                  </span>
                </div>
                <StatusBadge status={attempt.status} />
              </div>
            ))}
          </div>
          {(offset > 0 || data.length === pageSize) && (
            <div style={{ padding: "0 20px 16px" }}>
              <Pagination offset={offset} count={data.length} change={paginate} />
            </div>
          )}
        </>
      )}
    </section>
  );
}
