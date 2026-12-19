"use client";

import { useState, type ReactNode } from "react";
import { difficultyLabel, statusLabel, type AttemptStatus, type Difficulty } from "./api";
import {
  AlertTriangleIcon, CheckCircleIcon, CheckIcon, ChevronDownIcon, ClockIcon, CopyIcon, LoaderIcon, XCircleIcon,
} from "./icons";

export function StatusBadge({ status, label }: { status: AttemptStatus; label?: string }) {
  const tone = statusTone(status);
  const text = label ?? statusLabel[status];
  return (
    <span className={`status-badge status-${tone}`}>
      <StatusIcon status={status} size={14} />
      <span>{text}</span>
    </span>
  );
}

export function statusTone(status: AttemptStatus): "pending" | "running" | "success" | "warning" | "timeout" | "error" {
  switch (status) {
    case "queued": return "pending";
    case "running": return "running";
    case "accepted": return "success";
    case "wrong_answer": return "warning";
    case "time_limit": return "timeout";
    case "compile_error":
    case "runtime_error":
    case "judging_error": return "error";
  }
}

function StatusIcon({ status, size = 14 }: { status: AttemptStatus; size?: number }) {
  switch (status) {
    case "queued": return <ClockIcon size={size} />;
    case "running": return <LoaderIcon size={size} />;
    case "accepted": return <CheckCircleIcon size={size} />;
    case "wrong_answer": return <AlertTriangleIcon size={size} />;
    case "time_limit": return <ClockIcon size={size} />;
    case "compile_error":
    case "runtime_error":
    case "judging_error": return <XCircleIcon size={size} />;
  }
}

export function statusGuidance(status: AttemptStatus): string | null {
  switch (status) {
    case "queued": return "คำขอของคุณอยู่ในคิวแล้ว ระบบจะเริ่มตรวจให้อัตโนมัติ ไม่ต้องกดส่งซ้ำ";
    case "running": return "กำลังคอมไพล์และทดสอบโค้ดของคุณกับชุดทดสอบ…";
    case "accepted": return "เยี่ยมมาก! โค้ดของคุณผ่านกรณีทดสอบตามที่กำหนดแล้ว";
    case "wrong_answer": return "ผลลัพธ์ยังไม่ตรงกับค่าที่คาดหวัง ลองตรวจสอบเงื่อนไขขอบเขต ค่าติดลบ หรือกรณีพิเศษดู";
    case "time_limit": return "โปรแกรมทำงานนานเกินกำหนด ลองตรวจว่ามีลูปไม่รู้จบหรือขั้นตอนที่ช้าเกินไปหรือไม่";
    case "compile_error": return "โค้ดไม่สามารถคอมไพล์ได้ ตรวจสอบบรรทัดที่ระบุในข้อความด้านล่าง เช่น เครื่องหมาย ; วงเล็บ หรือชื่อตัวแปร";
    case "runtime_error": return "โปรแกรมหยุดทำงานกะทันหันขณะรัน ลองตรวจการเข้าถึงอาร์เรย์เกินขอบเขต การหารด้วยศูนย์ หรือชนิดข้อมูล";
    case "judging_error": return "ระบบตรวจขัดข้องชั่วคราว โค้ดของคุณปลอดภัยดี ลองส่งอีกครั้งในอีกสักครู่";
  }
}

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return <span className={`diff-badge diff-${difficulty}`}>{difficultyLabel[difficulty]}</span>;
}

export function AttemptStepper({ status, sending }: { status?: AttemptStatus; sending: boolean }) {
  const step = sending ? 1 : !status ? 0 : status === "queued" ? 1 : status === "running" ? 2 : 3;
  const tone = status ? statusTone(status) : sending ? "running" : "pending";
  const failed = step === 3 && tone !== "success";
  const steps = [
    { id: 1, label: sending ? "กำลังส่ง" : "ส่งเข้าคิว" },
    { id: 2, label: "กำลังตรวจ" },
    { id: 3, label: failed ? "มีข้อสังเกต" : "สรุปผล" },
  ];
  return (
    <ol className="attempt-stepper" aria-label="สถานะขั้นตอนการตรวจ">
      {steps.map((item) => {
        const done = step > item.id || (step === 3 && item.id === 3 && !failed);
        const active = step === item.id && !done;
        const isError = item.id === 3 && failed;
        return (
          <li
            key={item.id}
            className={`stepper-item${done ? " is-done" : ""}${active ? " is-active" : ""}${isError ? " is-error" : ""}`}
          >
            <span className="stepper-dot" aria-hidden="true">
              {done ? <CheckIcon size={11} /> : isError ? "!" : active ? <LoaderIcon size={11} /> : item.id}
            </span>
            <span className="stepper-label">{item.label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function ExpandableLog({
  title,
  content,
  defaultOpen = true,
  tone = "error",
  summary,
}: {
  title: string;
  content: string;
  defaultOpen?: boolean;
  tone?: "error" | "neutral";
  summary?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be blocked in insecure contexts.
    }
  }

  return (
    <div className={`log-box log-${tone}`}>
      <div className="log-header">
        <button
          type="button"
          className="log-toggle"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          <ChevronDownIcon size={16} className={`log-chevron${open ? " is-open" : ""}`} />
          <span className="log-title">{title}</span>
          {summary && <span className="log-summary">{summary}</span>}
        </button>
        <button type="button" className="log-copy" onClick={() => void copy()} aria-label="คัดลอกข้อความ">
          {copied ? <><CheckIcon size={14} /><span>คัดลอกแล้ว</span></> : <><CopyIcon size={14} /><span>คัดลอก</span></>}
        </button>
      </div>
      {open && (
        <pre className="log-content" tabIndex={0}>
          <code>{content}</code>
        </pre>
      )}
    </div>
  );
}

export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const safeMax = max > 0 ? max : 1;
  const percent = Math.max(0, Math.min(100, Math.round((value / safeMax) * 100)));
  return (
    <div className="progress-bar-wrap">
      <div
        className="progress-track"
        role="progressbar"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
      >
        <span className="progress-fill" style={{ width: `${percent}%` }} />
      </div>
      <span className="progress-percent">{percent}%</span>
    </div>
  );
}

export function Skeleton({ className = "", width, height }: { className?: string; width?: string; height?: string }) {
  return <span className={`skeleton ${className}`.trim()} style={{ width, height }} aria-hidden="true" />;
}

export function CardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="skeleton-stack" aria-busy="true" aria-label="กำลังโหลดข้อมูล">
      {Array.from({ length: count }).map((_, index) => (
        <div className="skeleton-card" key={index}>
          <Skeleton width="35%" height="20px" />
          <Skeleton width="80%" height="15px" />
          <Skeleton width="55%" height="14px" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon" aria-hidden="true">{icon}</div>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}
