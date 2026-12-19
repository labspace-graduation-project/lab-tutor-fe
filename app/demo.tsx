"use client";

import { useState } from "react";
import {
  ArrowRightIcon, BarChartIcon, BookOpenIcon, CheckCircleIcon, CodeIcon, LightbulbIcon,
  LogOutIcon, PlayIcon, SendIcon, ShieldIcon, SparklesIcon,
} from "./icons";
import { Brand, Navigation, type Screen } from "./navigation";
import { AttemptStepper, ExpandableLog, ProgressBar, StatusBadge } from "./ui";

type Language = "C17" | "C++17";
type Outcome = "failed" | "passed" | "compile";

const courseTitle = "โครงสร้างข้อมูลและอัลกอริทึม";
const labTitle = "หาค่าสูงสุดในอาร์เรย์";
const languages: Language[] = ["C17", "C++17"];
const publicExamples = [
  { input: "5\n3 8 2 11 4", output: "11" },
  { input: "3\n-7 -2 -9", output: "-2" },
];
const hints = [
  "ถ้าค่าทั้งหมดเป็นจำนวนลบ การเริ่มจากศูนย์จะให้ผลอย่างไร?",
  "ลองใช้สมาชิกตัวแรกเป็นค่าสูงสุดที่พบ แล้วเปรียบเทียบกับสมาชิกที่เหลือทีละตัว",
];

export default function Demo({ onExit }: { onExit: () => void }) {
  const [screen, setScreen] = useState<Screen>("course");
  const [mobileTab, setMobileTab] = useState<"problem" | "editor">("problem");
  const [language, setLanguage] = useState<Language>("C17");
  const [drafts, setDrafts] = useState<Record<Language, string>>({
    C17: "// เขียนคำตอบของคุณด้วย C17 ที่นี่\n#include <stdio.h>\nint main() {\n    return 0;\n}\n",
    "C++17": "// เขียนคำตอบของคุณด้วย C++17 ที่นี่\n#include <iostream>\nint main() {\n    return 0;\n}\n",
  });
  const [scenario, setScenario] = useState<Outcome>("failed");
  const [runOutcome, setRunOutcome] = useState<"passed" | "compile" | null>(null);
  const [submission, setSubmission] = useState<Outcome | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [solved, setSolved] = useState(false);
  const [hintLevel, setHintLevel] = useState(0);

  function changeLanguage(value: Language) {
    setLanguage(value);
    setRunOutcome(null);
    setSubmission(null);
  }

  function submit() {
    setSubmission(scenario);
    setAttempts((count) => count + 1);
    if (scenario === "passed") setSolved(true);
  }

  const runStatus = runOutcome === "compile" ? "compile_error" : runOutcome === "passed" ? "accepted" : undefined;
  const subStatus = submission === "compile" ? "compile_error" : submission === "passed" ? "accepted" : submission === "failed" ? "wrong_answer" : undefined;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-left">
          <Brand showSubtitle />
          <span className="upcoming-chip">โหมดตัวอย่าง</span>
        </div>
        <div className="topbar-right">
          <button type="button" className="secondary-button btn-sm" onClick={onExit}>
            <LogOutIcon size={15} />
            <span>ออกจากตัวอย่าง</span>
          </button>
        </div>
      </header>

      <div className="shell-body">
        <Navigation screen={screen} onNavigate={setScreen} />
        <div className="shell-main">
          {screen === "course" && <Course solved={solved} openLab={() => setScreen("lab")} />}
          {screen === "progress" && (
            <Progress solved={solved} attempts={attempts} hintLevel={hintLevel} openLab={() => setScreen("lab")} />
          )}
          {screen === "lab" && (
            <>
              <div className="workspace-mobile-tabs" role="tablist" aria-label="สลับมุมมอง">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mobileTab === "problem"}
                  className={mobileTab === "problem" ? "is-active" : undefined}
                  onClick={() => setMobileTab("problem")}
                >
                  โจทย์และคำใบ้
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mobileTab === "editor"}
                  className={mobileTab === "editor" ? "is-active" : undefined}
                  onClick={() => setMobileTab("editor")}
                >
                  โค้ดและผลตรวจ
                </button>
              </div>
              <main className={`workspace-layout mobile-tab-${mobileTab}`}>
                <section className="problem-pane" aria-labelledby="problem-title">
                  <div className="problem-header">
                    <div className="problem-tags">
                      <span className="tag-chip">LAB 01 · อาร์เรย์</span>
                      <span className="diff-badge diff-easy">ง่าย</span>
                    </div>
                    <h1 id="problem-title">{labTitle}</h1>
                  </div>
                  <p className="problem-statement">
                    หาจำนวนเต็มที่มีค่ามากที่สุดในอาร์เรย์ที่มีสมาชิกอย่างน้อยหนึ่งตัว (โหมดจำลอง ไม่ส่งข้อมูลไปยังเซิร์ฟเวอร์)
                  </p>
                  <div className="detail-section">
                    <h2>ตัวอย่างที่เปิดเผย</h2>
                    {publicExamples.map(({ input, output }, index) => (
                      <article className="example-card" key={input}>
                        <div className="example-card-head">ตัวอย่าง {index + 1}</div>
                        <div className="example-grid">
                          <div className="example-field">
                            <span className="example-label">ข้อมูลนำเข้า</span>
                            <pre className="example-pre">{input}</pre>
                          </div>
                          <div className="example-field">
                            <span className="example-label">ผลลัพธ์ที่คาดหวัง</span>
                            <pre className="example-pre">{output}</pre>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                  <aside className="tutor-card" aria-labelledby="hint-title">
                    <div className="tutor-card-head">
                      <h2 id="hint-title" className="tutor-title">
                        <LightbulbIcon size={18} />
                        <span>คำใบ้ทีละขั้น</span>
                      </h2>
                      <div className="hint-steps">
                        {[1, 2].map((step) => (
                          <span key={step} className={`hint-step-dot${hintLevel >= step ? " is-revealed" : ""}`} />
                        ))}
                      </div>
                    </div>
                    <div aria-live="polite" style={{ display: "grid", gap: 10 }}>
                      {submission === "failed" && hintLevel === 0 && (
                        <p style={{ fontSize: "var(--text-sm)", color: "var(--emerald-800)" }}>
                          ลองขอคำใบ้เพื่อทบทวนแนวคิดดูไหม?
                        </p>
                      )}
                      {hints.slice(0, hintLevel).map((hint, index) => (
                        <div className="hint-item" key={hint}>
                          <span className="hint-item-label">คำใบ้ระดับ {index + 1}</span>
                          <p>{hint}</p>
                        </div>
                      ))}
                    </div>
                    <div>
                      {hintLevel < hints.length ? (
                        <button type="button" className="primary-button btn-sm" onClick={() => setHintLevel((level) => level + 1)}>
                          <LightbulbIcon size={14} />
                          <span>{hintLevel === 0 ? "ขอคำใบ้" : "ขอคำใบ้ถัดไป"}</span>
                        </button>
                      ) : (
                        <span className="status-badge status-success">
                          <CheckCircleIcon size={14} /> เปิดคำใบ้ครบแล้ว
                        </span>
                      )}
                    </div>
                  </aside>
                </section>

                <section className="editor-pane" aria-label="พื้นที่เขียนและทดสอบโค้ด">
                  <div className="editor-toolbar">
                    <div className="editor-toolbar-group">
                      <CodeIcon size={16} style={{ color: "var(--brand)" }} />
                      <label htmlFor="language">ภาษา</label>
                      <select id="language" value={language} onChange={(event) => {
                        const value = event.target.value;
                        if (value === "C17" || value === "C++17") changeLanguage(value);
                      }}>
                        {languages.map((option) => <option key={option}>{option}</option>)}
                      </select>
                    </div>
                    <div className="editor-toolbar-group">
                      <label htmlFor="scenario">จำลองผล</label>
                      <select id="scenario" value={scenario} onChange={(event) => {
                        const value = event.target.value;
                        if (value === "failed" || value === "passed" || value === "compile") setScenario(value);
                      }}>
                        <option value="failed">ผ่านตัวอย่าง แต่ยังไม่ผ่านครบ</option>
                        <option value="passed">ผ่านทั้งหมด</option>
                        <option value="compile">คอมไพล์ไม่สำเร็จ</option>
                      </select>
                    </div>
                  </div>
                  <div className="code-surface">
                    <label className="sr-only" htmlFor="code-editor">โค้ด {language}</label>
                    <textarea
                      id="code-editor"
                      className="plain-editor"
                      spellCheck={false}
                      value={drafts[language]}
                      onChange={(event) => {
                        const code = event.target.value;
                        setDrafts((previous) => ({ ...previous, [language]: code }));
                        setRunOutcome(null);
                        setSubmission(null);
                      }}
                    />
                  </div>
                  <div className="editor-footer">
                    <span className="draft-status">
                      <span className="draft-dot is-idle" aria-hidden="true" />
                      <span>โหมดจำลองในเบราว์เซอร์เท่านั้น</span>
                    </span>
                    <div className="button-group">
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() => setRunOutcome(scenario === "compile" ? "compile" : "passed")}
                      >
                        <PlayIcon size={15} />
                        <span>รันตัวอย่าง</span>
                      </button>
                      <button type="button" className="primary-button" onClick={submit}>
                        <SendIcon size={15} />
                        <span>ส่งตรวจทั้งหมด</span>
                      </button>
                    </div>
                  </div>

                  <div className="results-stack" aria-live="polite">
                    <section className={`result-card${runStatus ? ` is-${runStatus === "accepted" ? "success" : "error"}` : ""}`}>
                      <div className="result-card-head">
                        <h2>ผลรันตัวอย่าง</h2>
                        {runStatus ? <StatusBadge status={runStatus} /> : <span className="result-meta">รอรันตัวอย่าง</span>}
                      </div>
                      {runStatus && <AttemptStepper status={runStatus} sending={false} />}
                      {runOutcome === "compile" && (
                        <ExpandableLog
                          title="ข้อความจากคอมไพเลอร์ (จำลอง)"
                          content="solution.c:4:5: error: expected ';' before 'return'"
                          tone="error"
                        />
                      )}
                      {runOutcome === "passed" && (
                        <ul className="test-result-list">
                          {publicExamples.map(({ input, output }, index) => (
                            <li className="test-result-item" key={input}>
                              <div className="test-result-row">
                                <span>ตัวอย่าง {index + 1} (คาดหวัง {output})</span>
                                <StatusBadge status="accepted" />
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>

                    <section className={`result-card${subStatus ? ` is-${subStatus === "accepted" ? "success" : subStatus === "wrong_answer" ? "warning" : "error"}` : ""}`}>
                      <div className="result-card-head">
                        <h2>ผลส่งตรวจทั้งหมด</h2>
                        {subStatus ? <StatusBadge status={subStatus} /> : <span className="result-meta">รอส่งโค้ด</span>}
                      </div>
                      {subStatus && <AttemptStepper status={subStatus} sending={false} />}
                      {submission === "compile" && (
                        <ExpandableLog
                          title="ข้อความจากคอมไพเลอร์ (จำลอง)"
                          content="solution.c:4:5: error: expected ';' before 'return'"
                          tone="error"
                        />
                      )}
                      {submission === "passed" && (
                        <div className="hidden-summary-box">
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                            <ShieldIcon size={16} style={{ color: "var(--brand)" }} /> กรณีทดสอบที่ซ่อน
                          </span>
                          <span style={{ color: "var(--success)" }}>ผ่าน 4 / 4</span>
                        </div>
                      )}
                      {submission === "failed" && (
                        <div className="hidden-summary-box">
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                            <ShieldIcon size={16} style={{ color: "var(--brand)" }} /> กรณีทดสอบที่ซ่อน
                          </span>
                          <span style={{ color: "var(--warning)" }}>ผ่าน 2 / 4</span>
                        </div>
                      )}
                    </section>
                  </div>
                </section>
              </main>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Course({ solved, openLab }: { solved: boolean; openLab: () => void }) {
  return (
    <main className="content">
      <div className="page-header">
        <div className="page-header-copy">
          <span className="eyebrow"><BookOpenIcon size={14} /> รายวิชาตัวอย่าง</span>
          <h1>{courseTitle}</h1>
          <p className="page-subtitle">ฝึกคิดเป็นขั้นตอนด้วยโจทย์ภาษา C และ C++</p>
        </div>
      </div>
      <section className="panel">
        <div className="problem-list">
          <button type="button" className="problem-row" onClick={openLab}>
            <div className="problem-row-main">
              <span className={`problem-index${solved ? " is-solved" : ""}`}>01</span>
              <div className="problem-meta">
                <span className="problem-title">{labTitle}</span>
                <div className="problem-tags">
                  <span className="tag-chip">อาร์เรย์</span>
                  <span className="diff-badge diff-easy">ง่าย</span>
                  <span className="tag-chip">C17 / C++17</span>
                  {solved && <StatusBadge status="accepted" label="ผ่านแล้ว" />}
                </div>
              </div>
            </div>
            <span className="problem-cta">
              <span>{solved ? "ทบทวน" : "เปิดโจทย์"}</span>
              <ArrowRightIcon size={15} />
            </span>
          </button>
        </div>
      </section>
    </main>
  );
}

function Progress({ solved, attempts, hintLevel, openLab }: {
  solved: boolean;
  attempts: number;
  hintLevel: number;
  openLab: () => void;
}) {
  return (
    <main className="content">
      <div className="page-header">
        <div className="page-header-copy">
          <span className="eyebrow"><BarChartIcon size={14} /> ภาพรวมการเรียน (ตัวอย่าง)</span>
          <h1>ความก้าวหน้าของคุณ</h1>
          <p className="page-subtitle">{courseTitle} · ข้อมูลจำลองสำหรับหน้านี้</p>
        </div>
      </div>
      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-label">โจทย์ที่ผ่าน</span>
          <div className="kpi-value">{solved ? 1 : 0} <span>/ 1</span></div>
          <ProgressBar value={solved ? 1 : 0} max={1} label="ความคืบหน้าตัวอย่าง" />
        </div>
        <div className="kpi-card">
          <span className="kpi-label">ครั้งที่ส่งตรวจ</span>
          <div className="kpi-value">{attempts}</div>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">คำใบ้ที่ขอ</span>
          <div className="kpi-value">{hintLevel}</div>
        </div>
      </div>
      {!solved && (
        <section className="panel panel-padded" style={{ display: "grid", gap: 12, justifyItems: "start" }}>
          <h2 style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: "var(--text-lg)" }}>
            <SparklesIcon size={18} style={{ color: "var(--brand)" }} /> แนะนำให้ฝึกต่อ
          </h2>
          <p style={{ color: "var(--ink-muted)" }}>เริ่มจาก{labTitle} เพื่อฝึกอ่านสมาชิกและเปรียบเทียบค่าในอาร์เรย์</p>
          <button type="button" className="primary-button" onClick={openLab}>
            เปิด Lab 01 <ArrowRightIcon size={16} />
          </button>
        </section>
      )}
    </main>
  );
}
