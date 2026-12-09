"use client";

import { useState } from "react";
import { Brand, Navigation, type Screen } from "./navigation";
type Language = "C17" | "C++17";
type Outcome = "failed" | "passed" | "compile";

const courseTitle = "โครงสร้างข้อมูลและอัลกอริทึม";
const labTitle = "หาค่าสูงสุดในอาร์เรย์";
const languages: Language[] = ["C17", "C++17"];
const publicExamples = [
  { input: "[3, 8, 2, 11, 4]", output: "11" },
  { input: "[-7, -2, -9]", output: "-2" },
];
const hints = [
  "ถ้าค่าทั้งหมดเป็นจำนวนลบ การเริ่มจากศูนย์จะให้ผลอย่างไร?",
  "ลองใช้สมาชิกตัวแรกเป็นค่าสูงสุดที่พบ แล้วเปรียบเทียบกับสมาชิกที่เหลือทีละตัว",
];
const outcomeLabels: Record<Outcome, string> = {
  failed: "ยังไม่ผ่านครบ",
  passed: "ผ่านทั้งหมด",
  compile: "คอมไพล์ไม่สำเร็จ",
};

export default function Demo({ onExit }: { onExit: () => void }) {
  const [screen, setScreen] = useState<Screen>("course");
  const [language, setLanguage] = useState<Language>("C17");
  const [drafts, setDrafts] = useState<Record<Language, string>>({
    C17: "// เขียนคำตอบของคุณด้วย C17 ที่นี่\n",
    "C++17": "// เขียนคำตอบของคุณด้วย C++17 ที่นี่\n",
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

  return (
    <div className="app-shell">
      <header className="topbar">
        <Brand />
        <span className="crumb">โหมดตัวอย่าง</span>
        <button className="account" onClick={onExit}>
          ออกจากโหมดตัวอย่าง
        </button>
      </header>
      <Navigation screen={screen} onNavigate={setScreen} />
      {screen === "course" && <Course solved={solved} openLab={() => setScreen("lab")} />}
      {screen === "progress" && (
        <Progress solved={solved} attempts={attempts} hintLevel={hintLevel} openLab={() => setScreen("lab")} />
      )}
      {screen === "lab" && (
        <main className="lab-layout mock-lab">
          <section className="problem-pane" aria-labelledby="problem-title">
            <p className="eyebrow">LAB 01 · อาร์เรย์</p>
            <h1 id="problem-title">{labTitle}</h1>
            <p>หาจำนวนเต็มที่มีค่ามากที่สุดในอาร์เรย์ที่มีสมาชิกอย่างน้อยหนึ่งตัว</p>
            <div className="detail-block">
              <h2>ตัวอย่างที่เปิดเผย</h2>
              {publicExamples.map(({ input, output }) => (
                <pre key={input}>{input} → {output}</pre>
              ))}
            </div>
            <aside className="hint-card" aria-labelledby="hint-title">
              <h2 id="hint-title">AI Tutor</h2>
              <div aria-live="polite">
                {submission === "failed" && hintLevel === 0 && <p>ลองขอคำใบ้เพื่อทบทวนแนวคิด</p>}
                {hints.slice(0, hintLevel).map((hint, index) => (
                  <p key={hint}><strong>คำใบ้ {index + 1}</strong> {hint}</p>
                ))}
              </div>
              {hintLevel < hints.length && (
                <button className="secondary-button" onClick={() => setHintLevel((level) => level + 1)}>
                  {hintLevel === 0 ? "ขอคำใบ้" : "ขอคำใบ้ถัดไป"}
                </button>
              )}
            </aside>
          </section>
          <section className="editor-pane" aria-label="พื้นที่เขียนและทดสอบโค้ด">
            <div className="editor-toolbar mock-toolbar">
              <label htmlFor="language">ภาษา</label>
              <select id="language" value={language} onChange={(event) => {
                const value = event.target.value;
                if (value === "C17" || value === "C++17") changeLanguage(value);
              }}>
                {languages.map((option) => <option key={option}>{option}</option>)}
              </select>
            </div>
            <div className="code-wrap mock-editor">
              <label className="sr-only" htmlFor="code-editor">โค้ด {language}</label>
              <textarea id="code-editor" spellCheck={false} value={drafts[language]} onChange={(event) => {
                const code = event.target.value;
                setDrafts((previous) => ({ ...previous, [language]: code }));
                setRunOutcome(null);
                setSubmission(null);
              }} />
            </div>
            <div className="mock-controls">
              <label htmlFor="scenario">จำลองผลการตรวจ</label>
              <select id="scenario" value={scenario} onChange={(event) => {
                const value = event.target.value;
                if (value === "failed" || value === "passed" || value === "compile") setScenario(value);
              }}>
                <option value="failed">ผ่านตัวอย่าง แต่ยังไม่ผ่านครบ</option>
                <option value="passed">ผ่านทั้งหมด</option>
                <option value="compile">คอมไพล์ไม่สำเร็จ</option>
              </select>
              <div className="editor-actions">
                <button className="secondary-button" onClick={() => setRunOutcome(scenario === "compile" ? "compile" : "passed")}>
                  รันตัวอย่าง
                </button>
                <button className="primary-button" onClick={submit}>ส่งตรวจทั้งหมด</button>
              </div>
            </div>
            <div className="results mock-results" aria-live="polite">
              <h2>ผลตัวอย่าง</h2>
              {runOutcome === null && <p>รอรันตัวอย่าง</p>}
              {runOutcome === "compile" && <p>คอมไพล์ไม่สำเร็จ · ตัวอย่างข้อผิดพลาด: ไม่พบเครื่องหมาย ;</p>}
              {runOutcome === "passed" && (
                <ul>
                  {publicExamples.map(({ input, output }) => <li key={input}><code>{input} → {output}</code> · ผ่าน</li>)}
                </ul>
              )}
              <h2>ผลส่งตรวจทั้งหมด</h2>
              {submission === null && <p>รอส่งโค้ด</p>}
              {submission !== null && <p>{outcomeLabels[submission]}</p>}
              {submission === "compile" && <p>ตัวอย่างข้อผิดพลาด: ไม่พบเครื่องหมาย ;</p>}
              {submission === "passed" && <p>ผ่านครบ 4 จาก 4 กรณี</p>}
              {submission === "failed" && <p>ผ่าน 2 จาก 4 กรณี</p>}
            </div>
          </section>
        </main>
      )}
    </div>
  );
}

function Course({ solved, openLab }: { solved: boolean; openLab: () => void }) {
  return (
    <main className="content course-content">
      <p className="eyebrow">รายวิชา</p>
      <h1>{courseTitle}</h1>
      <p className="muted">ฝึกคิดเป็นขั้นตอนด้วยโจทย์ภาษา C และ C++</p>
      <section className="panel mock-card" aria-labelledby="labs-title">
        <h2 id="labs-title">โจทย์ฝึกปฏิบัติ</h2>
        <button className="lab-row" onClick={openLab}>
          <span className="lab-number">01</span>
          <span className="lab-info"><b>{labTitle}</b><small>อาร์เรย์ · ระดับพื้นฐาน · C17 / C++17</small></span>
          <span className={`lab-state ${solved ? "state-done" : "state-new"}`}>{solved ? "ผ่านแล้ว" : "เปิดโจทย์ →"}</span>
        </button>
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
    <main className="content progress-content">
      <p className="eyebrow">ภาพรวมการเรียน</p>
      <h1>ความก้าวหน้าของคุณ</h1>
      <p className="muted">{courseTitle} · ข้อมูลตัวอย่างสำหรับหน้านี้</p>
      <section className="panel mock-card" aria-labelledby="progress-title">
        <h2 id="progress-title">สรุปการฝึก</h2>
        <dl className="mock-metrics">
          <div><dt>โจทย์ที่ผ่าน</dt><dd>{solved ? 1 : 0} / 1</dd></div>
          <div><dt>ครั้งที่ส่งตรวจ</dt><dd>{attempts}</dd></div>
          <div><dt>คำใบ้ที่ขอ</dt><dd>{hintLevel}</dd></div>
        </dl>
        <p>หัวข้ออาร์เรย์ · {solved ? "ผ่านแล้ว" : "ยังไม่ผ่าน"}</p>
      </section>
      {!solved && (
        <section className="panel mock-card">
          <h2>แนะนำให้ฝึกต่อ</h2>
          <p>เริ่มจาก{labTitle} เพื่อฝึกอ่านสมาชิกและเปรียบเทียบค่าในอาร์เรย์</p>
          <button className="primary-button" onClick={openLab}>เปิด Lab 01 →</button>
        </section>
      )}
    </main>
  );
}
