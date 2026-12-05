"use client";

import { useState } from "react";

type Screen = "signin" | "course" | "lab" | "progress";
type Result = "idle" | "running" | "passed" | "failed";

const labs = [
  { title: "ตัวแปรและชนิดข้อมูล", subtitle: "ทำความรู้จักตัวแปรและข้อความ", state: "เรียนแล้ว" },
  { title: "เงื่อนไข if / else", subtitle: "ใช้โปรแกรมตัดสินใจตามข้อมูล", state: "เรียนแล้ว" },
  { title: "ฟังก์ชัน", subtitle: "จัดกลุ่มคำสั่งให้เรียกใช้ง่าย", state: "เรียนแล้ว" },
  { title: "วนซ้ำและค่าสูงสุด", subtitle: "สแกนรายการเพื่อหาค่าที่ต้องการ", state: "กำลังเรียน" },
  { title: "จัดการข้อความ", subtitle: "ค้นหาและแปลงข้อความ", state: "ยังไม่เริ่ม" },
  { title: "โครงสร้างข้อมูล", subtitle: "ทำงานกับ list และ dictionary", state: "ยังไม่เริ่ม" },
];

export default function Home() {
  const [screen, setScreen] = useState<Screen>("course");
  const [hintLevel, setHintLevel] = useState(1);
  const [hintVisible, setHintVisible] = useState(false);
  const [result, setResult] = useState<Result>("idle");
  const [code, setCode] = useState("def max_value(numbers):\n    # เขียนโค้ดของคุณตรงนี้\n    ");
  const [notice, setNotice] = useState("");

  function run(kind: "run" | "submit") {
    setResult("running");
    setNotice(kind === "run" ? "กำลังตรวจตัวอย่างที่แสดง" : "กำลังส่งตรวจทุกกรณีทดสอบ");
    window.setTimeout(() => {
      setResult(kind === "run" ? "passed" : "failed");
      setNotice(kind === "run" ? "ตรวจตัวอย่างเสร็จแล้ว · ผ่าน 2 จาก 2" : "ส่งตรวจเสร็จแล้ว · ผ่าน 2 จาก 4");
    }, 650);
  }

  function askHint() {
    setHintVisible(true);
    setHintLevel((level) => Math.min(level + 1, 3));
  }

  if (screen === "signin") {
    return <main className="signin-page">
      <a className="brand signin-brand" href="#home" onClick={(e) => { e.preventDefault(); setScreen("course"); }}><span className="brand-icon">&lt;&gt;</span> ได้คิดครู</a>
      <section className="signin-copy"><p className="eyebrow">AI TUTOR · PYTHON LAB</p><h1>เรียนเขียนโค้ด<br />ด้วยความเข้าใจ</h1><p>ฝึกแก้โจทย์จริง พร้อม AI Tutor ที่ให้คำใบ้ทีละขั้น โดยไม่รีบบอกคำตอบ</p><span className="pill">ออกแบบเพื่อให้คิดเอง</span></section>
      <section className="signin-card"><a className="brand" href="#home"><span className="brand-icon">&lt;&gt;</span> ได้คิดครู</a><h2>ยินดีต้อนรับกลับ</h2><p>เข้าสู่ระบบเพื่อเรียนต่อจากจุดที่คุณค้างไว้</p><button className="google-button" onClick={() => setNotice("ตัวอย่างหน้าจอเท่านั้น · Google OAuth ต้องเชื่อมผ่าน FastAPI")}>G&nbsp;&nbsp; เข้าสู่ระบบด้วย Google</button><small>เราใช้บัญชีเพื่อบันทึกความก้าวหน้าเท่านั้น<br />จะไม่เผยแพร่โค้ดหรือข้อมูลการเรียนของคุณ</small><hr /><span className="green-text">เริ่มเรียนได้ฟรี ไม่ต้องตั้งค่าซับซ้อน</span>{notice && <div className="notice" role="status">{notice}</div>}</section>
      <div className="signin-foot">เขียนโค้ด · ทดลอง · เรียนรู้จากผลลัพธ์</div>
    </main>;
  }

  return <div className="app-shell">
    <header className="topbar"><a className="brand" href="#course" onClick={(e) => {e.preventDefault();setScreen("course");}}><span className="brand-icon">&lt;&gt;</span> ได้คิดครู</a><div className="crumb">CS101&nbsp; / &nbsp;Python พื้นฐาน</div><button className="account" onClick={() => setScreen("signin")}>ออกจากระบบ ↗</button></header>
    {screen === "lab" ? <>
      <main className="lab-layout">
        <section className="problem-pane"><div className="mobile-tabs"><button className="active">Problem</button><button onClick={() => setHintVisible((v) => !v)}>AI Tutor</button><button onClick={() => document.getElementById("results")?.scrollIntoView({behavior:"smooth"})}>Results</button></div>
          <p className="eyebrow">WARMUP &nbsp;/&nbsp; PYTHON 3</p><h1>หาค่าสูงสุดในรายการ</h1><p className="muted">รับ list ของจำนวนเต็ม แล้วคืนค่าตัวเลขที่มีค่ามากที่สุด</p>
          <div className="detail-block"><h3>รายละเอียดฟังก์ชัน</h3><p>เขียนฟังก์ชัน <code>max_value(numbers)</code> ให้คืนค่าจำนวนเต็มที่มากที่สุด</p></div>
          <div className="detail-block"><h3>พารามิเตอร์</h3><p>• numbers: list ของจำนวนเต็มอย่างน้อย 1 ค่า</p></div>
          <div className="detail-block"><h3>ค่าที่ต้องคืน</h3><p>• int: จำนวนเต็มที่มากที่สุดใน list</p></div>
          <div className="detail-block"><h3>ตัวอย่างข้อมูลเข้า</h3><pre>numbers = [3, 8, 2, 11, 4]</pre></div>
          <div className="detail-block"><h3>ผลลัพธ์ที่คาดหวัง</h3><pre>11</pre></div>
          <div className="detail-block"><h3>คำอธิบาย</h3><p>11 เป็นค่าที่มากที่สุดจากสมาชิกทั้งหมดใน list</p></div>
          {hintVisible && <aside className="hint-card" aria-live="polite"><strong>✦ AI Tutor · คำใบ้ระดับ {Math.min(hintLevel,3)}</strong><p>{hintLevel <= 2 ? "ลองเริ่มจากสมาชิกตัวแรก แล้วไล่เปรียบเทียบค่าทีละตัว เก็บค่าสูงสุดที่พบไว้" : "วนดูสมาชิกที่เหลือ หากตัวปัจจุบันมากกว่าค่าสูงสุดที่เก็บไว้ ให้เปลี่ยนค่านั้น"}</p>{hintLevel < 3 && <button className="text-button" onClick={askHint}>ขอคำใบ้เพิ่ม →</button>}</aside>}
          {!hintVisible && result === "failed" && <aside className="hint-card"><strong>✦ อยากได้แนวทางไหม?</strong><p>คุณขอคำใบ้ได้ทีละขั้น โดยยังไม่เปิดเผยเฉลย</p><button className="text-button" onClick={askHint}>ขอคำใบ้ →</button></aside>}
        </section>
        <section className="editor-pane"><div className="editor-toolbar"><span>ภาษา</span><select aria-label="ภาษาโปรแกรม"><option>Python 3</option></select><button onClick={() => setNotice("ตัวอย่างธีมสว่าง")}>เปลี่ยน Theme</button></div><div className="code-wrap"><div className="line-numbers">1<br/><br/>2<br/><br/>3<br/><br/>4<br/><br/>5<br/><br/>6<br/><br/>7</div><label className="sr-only" htmlFor="code-editor">เขียนโค้ดคำตอบ</label><textarea id="code-editor" spellCheck={false} value={code} onChange={(e) => setCode(e.target.value)} aria-label="เขียนโค้ดคำตอบ" /></div>
          <div className="results" id="results"><div className="results-heading"><strong>ผลการทดสอบ</strong><span className={result === "failed" ? "warning" : "success"}>{result === "running" ? "กำลังตรวจ…" : result === "passed" ? "ผ่าน 2 / 2" : result === "failed" ? "ผ่าน 2 / 4" : "รอส่งโค้ด"}</span></div><div className="test-row"><span>✓</span><b>ค่าทั่วไป</b><code>[3, 8, 2] → 8</code></div><div className="test-row"><span>✓</span><b>สมาชิกเดียว</b><code>[6] → 6</code></div><div className="test-row"><span className={result === "failed" ? "warning" : "muted"}>{result === "failed" ? "!" : "·"}</span><b>จำนวนติดลบ</b><code>{result === "failed" ? "ยังไม่ผ่าน" : "รอผล"}</code></div><div className="test-row"><span className={result === "failed" ? "warning" : "muted"}>{result === "failed" ? "!" : "·"}</span><b>ค่าซ้ำกัน</b><code>{result === "failed" ? "ยังไม่ผ่าน" : "รอผล"}</code></div><p className="privacy-note">ผล hidden tests แสดงเฉพาะสถานะรวม ไม่แสดง input หรือ expected output</p></div>
          <div className="editor-actions"><button className="secondary-button" onClick={() => run("run")} disabled={result === "running"}>Run Code</button><button className="primary-button" onClick={() => run("submit")} disabled={result === "running"}>Submit Code</button></div>{notice && <p className="sr-status" role="status">{notice}</p>}
        </section>
      </main><MobileNav screen={screen} setScreen={setScreen} />
    </> : screen === "progress" ? <>
      <SideNav screen={screen} setScreen={setScreen}/><main className="content progress-content"><p className="eyebrow">ภาพรวมการเรียน</p><h1>ความก้าวหน้าของคุณ</h1><p className="muted">ติดตามสิ่งที่เรียนแล้ว และกลับไปทำ Lab ที่ค้างได้เสมอ</p><section className="progress-banner"><div><h3>ภาพรวมรายวิชา</h3><strong>3 / 8</strong><p>Labs ที่เรียนแล้ว</p></div><div className="progress-track"><span /></div><span className="green-text">38% ของบทเรียนทั้งหมด</span></section><div className="progress-columns"><section className="panel"><h2>เรียนแล้ว</h2>{labs.slice(0,3).map((lab,i)=><div className="progress-item" key={lab.title}><span className="check-circle">✓</span><div><b>Lab 0{i+1} · {lab.title}</b><small>ทำเสร็จแล้ว · {i+2} ธ.ค. 2026</small></div></div>)}</section><section className="panel"><h2>เรียนต่อ</h2>{labs.slice(3,5).map((lab,i)=><div className="progress-item" key={lab.title}><span className="number-chip">0{i+4}</span><div><b>{lab.title}</b><small>{lab.state} · {i+1} แบบฝึก</small><button className="text-button" onClick={()=>setScreen("lab")}>{i===0?"กลับไปทำต่อ →":"เปิด Lab →"}</button></div></div>)}</section></div><p className="muted small">ความก้าวหน้าจะแสดงเมื่อข้อมูลจากระบบพร้อมใช้งาน</p></main><MobileNav screen={screen} setScreen={setScreen}/>
    </> : <>
      <SideNav screen={screen} setScreen={setScreen}/><main className="content course-content"><p className="eyebrow">รายวิชา&nbsp; / &nbsp;CS101</p><h1>พื้นฐานการเขียนโปรแกรมด้วย Python</h1><p className="muted">ฝึกคิดเป็นขั้นตอน ผ่านโจทย์สั้น ๆ ที่ใกล้เคียงการใช้งานจริง</p><section className="course-progress panel"><div><b>ความก้าวหน้าของคุณ</b><small>กำลังเรียน 3 จาก 8 Labs</small><small>ถัดไป: การวนซ้ำและการหาค่าสูงสุด</small></div><div className="bar-area"><div className="progress-track"><span /></div><span className="pill">38%</span></div><button className="primary-button" onClick={()=>setScreen("lab")}>เริ่มต่อ →</button></section><section className="labs-panel panel"><div className="labs-header"><h2>บทเรียนและ Labs</h2><small>พื้นฐาน · 8 Labs</small></div>{labs.map((lab,i)=><button className="lab-row" key={lab.title} onClick={()=>setScreen("lab")}><span className={`lab-number ${i<3?"complete":i===3?"current":""}`}>{String(i+1).padStart(2,"0")}</span><span className="lab-info"><b>{lab.title}</b><small>{lab.subtitle}</small></span><span className={`lab-state state-${i<3?"done":i===3?"current":"new"}`}>{lab.state}</span></button>)}<button className="primary-button open-lab" onClick={()=>setScreen("lab")}>เปิด Lab 04 →</button></section><aside className="sidebar-tip"><b>ถาม AI Tutor ได้</b><p>ค่อย ๆ ดูคำใบ้ทีละขั้น<br/>เพื่อเรียนรู้แบบเข้าใจเอง</p></aside></main><MobileNav screen={screen} setScreen={setScreen}/>
    </>}
  </div>;
}

function SideNav({screen,setScreen}:{screen:Screen;setScreen:(s:Screen)=>void}) {return <aside className="sidebar"><small>รายวิชา</small><button className={screen==="course"?"selected":""} onClick={()=>setScreen("course")}>⌂ &nbsp; ภาพรวม</button><button onClick={()=>setScreen("course")}>▦ &nbsp; บทเรียน</button><button className={screen==="progress"?"selected":""} onClick={()=>setScreen("progress")}>▣ &nbsp; ความก้าวหน้า</button><div className="sidebar-tip"><b>ถาม AI Tutor ได้</b><p>ค่อย ๆ ดูคำใบ้ทีละขั้น<br/>เพื่อเรียนรู้แบบเข้าใจเอง</p></div></aside>}
function MobileNav({screen,setScreen}:{screen:Screen;setScreen:(s:Screen)=>void}) {return <nav className="mobile-nav" aria-label="เมนูหลัก"><button onClick={()=>setScreen("course")} className={screen==="course"?"active":""}>⌂<span>ภาพรวม</span></button><button onClick={()=>setScreen("lab")} className={screen==="lab"?"active":""}>▦<span>Lab</span></button><button onClick={()=>setScreen("progress")} className={screen==="progress"?"active":""}>▣<span>ความก้าวหน้า</span></button></nav>}
