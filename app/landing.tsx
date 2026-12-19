"use client";

import { useState } from "react";
import { emailAuth } from "./api";
import {
  ArrowRightIcon, BarChartIcon, BookOpenIcon, CheckCircleIcon, CodeIcon, CompassIcon,
  LayersIcon, LightbulbIcon, PlayIcon, ShieldIcon, SparklesIcon, TerminalIcon,
} from "./icons";
import { Brand } from "./navigation";
import { AttemptStepper, StatusBadge } from "./ui";

const previewSnippets = {
  c: {
    label: "C (C17)",
    lines: (
      <>
        <span className="cm">{"// โจทย์: หาค่าสูงสุดในอาร์เรย์"}</span>{"\n"}
        <span className="kw">#include</span> &lt;stdio.h&gt;{"\n\n"}
        <span className="kw">int</span> <span className="fn">main</span>() {"{"}{"\n"}
        {"    "}<span className="kw">int</span> n, max_val, x;{"\n"}
        {"    "}<span className="fn">scanf</span>(<span className="num">&quot;%d %d&quot;</span>, &amp;n, &amp;max_val);{"\n"}
        {"    "}<span className="kw">for</span> (<span className="kw">int</span> i = <span className="num">1</span>; i &lt; n; i++) {"{"}{"\n"}
        {"        "}<span className="fn">scanf</span>(<span className="num">&quot;%d&quot;</span>, &amp;x);{"\n"}
        {"        "}<span className="kw">if</span> (x &gt; max_val) max_val = x;{"\n"}
        {"    "}{"}"}{"\n"}
        {"    "}<span className="fn">printf</span>(<span className="num">&quot;%d\n&quot;</span>, max_val);{"\n"}
        {"    "}<span className="kw">return</span> <span className="num">0</span>;{"\n"}
        {"}"}
      </>
    ),
  },
  cpp: {
    label: "C++ (C++17)",
    lines: (
      <>
        <span className="cm">{"// โจทย์: หาค่าสูงสุดในอาร์เรย์"}</span>{"\n"}
        <span className="kw">#include</span> &lt;iostream&gt;{"\n\n"}
        <span className="kw">int</span> <span className="fn">main</span>() {"{"}{"\n"}
        {"    "}<span className="kw">int</span> n, max_val, x;{"\n"}
        {"    "}std::cin &gt;&gt; n &gt;&gt; max_val;{"\n"}
        {"    "}<span className="kw">for</span> (<span className="kw">int</span> i = <span className="num">1</span>; i &lt; n; i++) {"{"}{"\n"}
        {"        "}std::cin &gt;&gt; x;{"\n"}
        {"        "}<span className="kw">if</span> (x &gt; max_val) max_val = x;{"\n"}
        {"    "}{"}"}{"\n"}
        {"    "}std::cout &lt;&lt; max_val &lt;&lt; <span className="num">&apos;\n&apos;</span>;{"\n"}
        {"    "}<span className="kw">return</span> <span className="num">0</span>;{"\n"}
        {"}"}
      </>
    ),
  },
};

const sampleHints = [
  "ถ้าข้อมูลทั้งหมดเป็นจำนวนลบ การกำหนดค่าเริ่มต้นเป็น 0 จะทำให้คำตอบผิดพลาดหรือไม่?",
  "ลองกำหนดให้สมาชิกตัวแรกเป็นค่าสูงสุดเริ่มต้น แล้วเปรียบเทียบกับสมาชิกตัวที่เหลือทีละตัว",
  "โครงสร้างลูป: อ่านค่าแรกเก็บใน max_val จากนั้นวนตั้งแต่ i = 1 ถึง n - 1 แล้วอัปเดตเมื่อ x > max_val",
];

export function LandingPage({
  onBrowse,
  onDemo,
  onLogin,
  onRegister,
}: {
  onBrowse: () => void;
  onDemo: () => void;
  onLogin: () => void;
  onRegister: () => void;
}) {
  const [previewLang, setPreviewLang] = useState<"c" | "cpp">("c");
  const [previewState, setPreviewState] = useState<"idle" | "queued" | "running" | "accepted">("idle");
  const [hintStep, setHintStep] = useState(0);

  function runPreview() {
    if (previewState === "queued" || previewState === "running") return;
    setPreviewState("queued");
    window.setTimeout(() => setPreviewState("running"), 480);
    window.setTimeout(() => setPreviewState("accepted"), 1150);
  }

  return (
    <div className="landing">
      {/* Top Navigation */}
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <Brand showSubtitle />
          <nav className="landing-links" aria-label="ส่วนหลักของหน้า">
            <a href="#features">ความสามารถ</a>
            <a href="#workflow">ขั้นตอนการเรียน</a>
            <a href="#roadmap">แผนพัฒนา V2</a>
          </nav>
          <div className="landing-nav-actions">
            <button type="button" className="ghost-button" onClick={onLogin}>
              เข้าสู่ระบบ
            </button>
            <button type="button" className="primary-button" onClick={emailAuth ? onRegister : onBrowse}>
              {emailAuth ? "สมัครบัญชี" : "เริ่มฝึกเลย"}
              <ArrowRightIcon size={16} />
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="landing-hero">
          <div className="landing-container hero-grid">
            <div className="hero-copy">
              <span className="hero-pill">
                <SparklesIcon size={14} />
                แพลตฟอร์มฝึกเขียนโค้ดภาษาไทย · DSA ด้วย C / C++
              </span>
              <h1>
                เรียนเขียนโค้ด<br />
                <span>ด้วยความเข้าใจ</span>{" "}
                <span style={{ display: "inline-block", whiteSpace: "nowrap", color: "var(--ink)" }}>ไม่ใช่แค่ผ่าน</span>
              </h1>
              <p className="hero-lead">
                ฝึกแก้โจทย์โครงสร้างข้อมูลและอัลกอริทึมด้วยภาษา C17 และ C++17 ในพื้นที่ทำงานที่อ่านง่าย
                แยกการรันตัวอย่างออกจากการส่งตรวจจริง พร้อมคำใบ้ทีละขั้นเมื่อคุณต้องการความช่วยเหลือ
              </p>
              <div className="hero-actions">
                <button type="button" className="primary-button btn-lg" onClick={onBrowse}>
                  <span>ดูรายวิชาและโจทย์</span>
                  <ArrowRightIcon size={18} />
                </button>
                <button type="button" className="secondary-button btn-lg" onClick={onDemo}>
                  <PlayIcon size={16} />
                  <span>ลองเว็บตัวอย่าง</span>
                </button>
              </div>
              <div className="hero-meta">
                <span><CheckCircleIcon size={15} /> รองรับ C และ C++</span>
                <span><ShieldIcon size={15} /> แยกกรณีทดสอบซ่อนปลอดภัย</span>
                <span><LightbulbIcon size={15} /> คำใบ้ 3 ระดับแบบขอเอง</span>
              </div>
            </div>

            {/* Interactive Coding & Hint Preview */}
            <div className="preview-window" aria-label="ตัวอย่างพื้นที่เขียนโค้ดและคำใบ้">
              <div className="preview-topbar">
                <div className="preview-dots" aria-hidden="true">
                  <span /><span /><span />
                </div>
                <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--ink-secondary)" }}>
                  Lab 01 · หาค่าสูงสุดในอาร์เรย์
                </span>
                <div className="preview-lang-tabs" role="tablist" aria-label="เลือกภาษาตัวอย่าง">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={previewLang === "c"}
                    className={previewLang === "c" ? "is-active" : undefined}
                    onClick={() => setPreviewLang("c")}
                  >
                    C
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={previewLang === "cpp"}
                    className={previewLang === "cpp" ? "is-active" : undefined}
                    onClick={() => setPreviewLang("cpp")}
                  >
                    C++
                  </button>
                </div>
              </div>
              <pre className="preview-code">
                <code>{previewSnippets[previewLang].lines}</code>
              </pre>
              <div className="preview-body">
                <div className="preview-actions">
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    {previewState === "idle" ? (
                      <span className="tag-chip">พร้อมทดสอบตัวอย่าง</span>
                    ) : (
                      <StatusBadge status={previewState} />
                    )}
                    {previewState === "accepted" && (
                      <span style={{ fontSize: "0.78rem", color: "var(--success)", fontWeight: 600 }}>
                        ผ่าน 2/2 ตัวอย่าง
                      </span>
                    )}
                  </div>
                  <div className="button-group" style={{ gap: 8 }}>
                    <button
                      type="button"
                      className="secondary-button btn-sm"
                      onClick={() => setHintStep((step) => (step < sampleHints.length ? step + 1 : 0))}
                    >
                      <LightbulbIcon size={14} />
                      <span>{hintStep === 0 ? "ลองขอคำใบ้" : hintStep < 3 ? `คำใบ้ ${hintStep + 1}/3` : "ซ่อนคำใบ้"}</span>
                    </button>
                    <button
                      type="button"
                      className="primary-button btn-sm"
                      disabled={previewState === "queued" || previewState === "running"}
                      onClick={runPreview}
                    >
                      <PlayIcon size={13} />
                      <span>รันตัวอย่าง</span>
                    </button>
                  </div>
                </div>

                {previewState !== "idle" && (
                  <AttemptStepper
                    status={previewState}
                    sending={false}
                  />
                )}

                {hintStep > 0 && (
                  <div className="preview-hint-box" aria-live="polite">
                    <strong>คำใบ้ระดับ {hintStep}:</strong> {sampleHints[hintStep - 1]}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Key Features */}
        <section id="features" className="landing-section">
          <div className="landing-container">
            <div className="section-intro">
              <span className="eyebrow">ความสามารถหลัก</span>
              <h2>ออกแบบมาเพื่อการฝึกเขียนโปรแกรมอย่างมีระบบ</h2>
              <p>ทุกเครื่องมือช่วยให้คุณโฟกัสกับการคิดวิเคราะห์ ทดลองแก้ปัญหา และเห็นความก้าวหน้าของตัวเองได้อย่างชัดเจน</p>
            </div>

            <div className="features-grid">
              <article className="feature-card">
                <div className="feature-card-head">
                  <div className="feature-icon"><CodeIcon size={22} /></div>
                  <span className="available-chip">พร้อมใช้งาน</span>
                </div>
                <h3>Editor สำหรับ C และ C++</h3>
                <p>รองรับการเขียนโค้ดด้วย Monaco Editor พร้อมตัวเลือกช่องข้อความสำหรับอุปกรณ์สัมผัส และบันทึกแบบร่างในเบราว์เซอร์อัตโนมัติ</p>
              </article>

              <article className="feature-card">
                <div className="feature-card-head">
                  <div className="feature-icon"><TerminalIcon size={22} /></div>
                  <span className="available-chip">พร้อมใช้งาน</span>
                </div>
                <h3>แยกรันตัวอย่างและส่งตรวจจริง</h3>
                <p>ตรวจสอบกับตัวอย่างที่เปิดเผยก่อนส่งเข้าชุดทดสอบเต็ม แสดงผลคิวแบบเรียลไทม์และจำนวนผ่าน/รวมโดยไม่เปิดเผยชุดทดสอบลับ</p>
              </article>

              <article className="feature-card">
                <div className="feature-card-head">
                  <div className="feature-icon"><LightbulbIcon size={22} /></div>
                  <span className="available-chip">พร้อมใช้งาน</span>
                </div>
                <h3>คำใบ้ทีละขั้น ไม่เฉลยทันที</h3>
                <p>ระบบจะไม่แสดงคำใบ้อัตโนมัติ นักศึกษาเลือกขอทีละระดับได้สูงสุด 3 ขั้น เพื่อฝึกคิดต่อยอดด้วยตัวเอง</p>
              </article>

              <article className="feature-card">
                <div className="feature-card-head">
                  <div className="feature-icon"><BarChartIcon size={22} /></div>
                  <span className="available-chip">พร้อมใช้งาน</span>
                </div>
                <h3>สรุปความก้าวหน้าและประวัติ</h3>
                <p>ติดตามจำนวนโจทย์ที่ผ่าน ครั้งที่ส่งตรวจ การขอคำใบ้ ความคืบหน้ารายหัวข้อ และรายการโจทย์แนะนำพร้อมเหตุผล</p>
              </article>

              <article className="feature-card">
                <div className="feature-card-head">
                  <div className="feature-icon"><BookOpenIcon size={22} /></div>
                  <span className="available-chip">พร้อมใช้งาน</span>
                </div>
                <h3>อ่านง่ายทั้งไทยและอังกฤษ</h3>
                <p>แสดงข้อความข้อผิดพลาดจากคอมไพเลอร์แบบขยายดูได้ พร้อมคำแนะนำภาษาไทยที่เข้าใจง่ายและคัดลอกข้อความได้สะดวก</p>
              </article>

              <article className="feature-card" id="roadmap">
                <div className="feature-card-head">
                  <div className="feature-icon"><LayersIcon size={22} /></div>
                  <span className="upcoming-chip">แผน V2 · เร็วๆ นี้</span>
                </div>
                <h3>วงจรการเรียนรู้แบบมีโครงสร้าง</h3>
                <p>กำลังพัฒนาแบบเช็กทักษะก่อนเรียน บทเรียนสั้น การทบทวนตามระยะเวลา และระดับความเข้าใจรายทักษะ (เปิดใช้เมื่อระบบพร้อม)</p>
              </article>
            </div>
          </div>
        </section>

        {/* Workflow */}
        <section id="workflow" className="landing-section is-alt">
          <div className="landing-container">
            <div className="section-intro">
              <span className="eyebrow">ขั้นตอนการเรียน</span>
              <h2>เริ่มต้นได้ใน 3 ขั้นตอนง่ายๆ</h2>
              <p>ไม่ต้องตั้งค่าคอมไพเลอร์ในเครื่อง เปิดเบราว์เซอร์แล้วเริ่มฝึกแก้โจทย์ได้ทันที</p>
            </div>
            <div className="steps-grid">
              <article className="step-card">
                <span className="step-number">01</span>
                <h3>เลือกรายวิชาและโจทย์</h3>
                <p>เลือกดูโจทย์ตามหัวข้อและระดับความยาก อ่านเงื่อนไข ข้อจำกัด และตัวอย่างข้อมูลเข้า-ออกได้อย่างชัดเจน</p>
              </article>
              <article className="step-card">
                <span className="step-number">02</span>
                <h3>เขียนโค้ดและทดสอบ</h3>
                <p>แก้ไขโค้ดภาษา C หรือ C++ รันตัวอย่างเพื่อเช็กแนวคิด แล้วส่งตรวจกับชุดทดสอบทั้งหมดเมื่อมั่นใจ</p>
              </article>
              <article className="step-card">
                <span className="step-number">03</span>
                <h3>รับคำใบ้และต่อยอด</h3>
                <p>หากติดปัญหา ลองอ่านข้อความคอมไพเลอร์หรือขอคำใบ้ทีละขั้น จากนั้นดูโจทย์แนะนำเพื่อฝึกต่ออย่างต่อเนื่อง</p>
              </article>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="landing-section">
          <div className="landing-container">
            <div className="cta-banner">
              <CompassIcon size={32} style={{ color: "#a7f3d0" }} />
              <h2>พร้อมเริ่มต้นฝึกแก้โจทย์แล้วหรือยัง?</h2>
              <p>ดูรายวิชาที่เปิดให้ฝึกได้ทันที หรือเข้าสู่ระบบเพื่อบันทึกความก้าวหน้าและส่งโค้ดตรวจ</p>
              <div className="button-group" style={{ justifyContent: "center" }}>
                <button type="button" className="primary-button btn-lg" style={{ background: "#fff", color: "var(--emerald-800)" }} onClick={onLogin}>
                  เข้าสู่ระบบเพื่อเริ่มใช้งาน
                </button>
                <button type="button" className="secondary-button btn-lg" onClick={onBrowse}>
                  ดูรายวิชาทั้งหมด
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <Brand />
          <p>แพลตฟอร์มฝึกแก้โจทย์โครงสร้างข้อมูลและอัลกอริทึม (C / C++) · โครงงานปริญญานิพนธ์</p>
          <div className="button-group" style={{ gap: 16 }}>
            <button type="button" className="ghost-button btn-sm" onClick={onBrowse}>รายวิชา</button>
            <button type="button" className="ghost-button btn-sm" onClick={onDemo}>เว็บตัวอย่าง</button>
            <button type="button" className="ghost-button btn-sm" onClick={onLogin}>เข้าสู่ระบบ</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
