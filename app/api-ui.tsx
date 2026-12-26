"use client";

import { useEffect, useState } from "react";
import { ApiError, errorMessage, pageSize } from "./api";
import { AlertTriangleIcon, ArrowLeftIcon, ArrowRightIcon, LoaderIcon, RefreshIcon, XCircleIcon } from "./icons";

export function useApiData<T>(load: (signal: AbortSignal) => Promise<T>, enabled = true) {
  const [state, setState] = useState<{ data?: T; error?: unknown }>({});
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    load(controller.signal).then(
      (data) => { if (!controller.signal.aborted) setState({ data }); },
      (error: unknown) => { if (!controller.signal.aborted) setState({ error }); },
    );
    return () => controller.abort();
  }, [load, enabled, revision]);
  return { ...state, retry: () => { setState({}); setRevision((value) => value + 1); } };
}

function noticeTone(error: unknown): { tone: "error" | "warning" | "info"; title: string } {
  if (!error) return { tone: "info", title: "กำลังโหลดข้อมูล" };
  if (error instanceof ApiError) {
    if (error.status === 401) return { tone: "warning", title: "เซสชันหมดอายุ" };
    if (error.status === 403) return { tone: "warning", title: "ไม่มีสิทธิ์ทำรายการ" };
    if (error.status === 423) return { tone: "warning", title: "ยังใช้ส่วนนี้ไม่ได้" };
    if (error.status === 429) return { tone: "warning", title: "คำขอถี่เกินไป" };
    if (error.status === 404) return { tone: "info", title: "ไม่พบข้อมูล" };
  }
  return { tone: "error", title: "เกิดข้อผิดพลาด" };
}

export function ApiNotice({ error, retry, retryLabel = "ลองใหม่" }: { error: unknown; retry?: () => void; retryLabel?: string }) {
  const { tone, title } = noticeTone(error);
  const Icon = !error ? LoaderIcon : tone === "warning" ? AlertTriangleIcon : XCircleIcon;
  return (
    <div className={`notice notice-${tone}`}>
      <div className="notice-body" role="status">
        <Icon size={18} className="notice-icon" />
        <div className="notice-text">
          <strong>{title}</strong>
          <span>{error ? errorMessage(error) : "กรุณารอสักครู่ ระบบกำลังดึงข้อมูลล่าสุด…"}</span>
        </div>
      </div>
      {error != null && retry && (
        <button type="button" className="secondary-button btn-sm" onClick={retry}>
          <RefreshIcon size={14} />
          <span>{retryLabel}</span>
        </button>
      )}
    </div>
  );
}

export function Pagination({ offset, count, change }: {
  offset: number; count: number; change: (offset: number) => void;
}) {
  if (offset === 0 && count < pageSize) return null;
  return (
    <nav className="button-group" style={{ justifyContent: "space-between", paddingTop: 16 }} aria-label="เปลี่ยนหน้ารายการ">
      <div>
        {offset > 0 && (
          <button type="button" className="secondary-button btn-sm" onClick={() => change(offset - pageSize)}>
            <ArrowLeftIcon size={14} />
            <span>ก่อนหน้า</span>
          </button>
        )}
      </div>
      <div>
        {count === pageSize && offset < 10000 && (
          <button type="button" className="secondary-button btn-sm" onClick={() => change(offset + pageSize)}>
            <span>ถัดไป</span>
            <ArrowRightIcon size={14} />
          </button>
        )}
      </div>
    </nav>
  );
}
