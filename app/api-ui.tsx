"use client";

import { useEffect, useState } from "react";
import { errorMessage, pageSize } from "./api";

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

export function ApiNotice({ error, retry }: { error: unknown; retry?: () => void }) {
  return (
    <div className="notice">
      <p role="status">{error ? errorMessage(error) : "กำลังโหลด…"}</p>
      {error != null && retry && <button className="secondary-button" onClick={retry}>ลองใหม่</button>}
    </div>
  );
}

export function Pagination({ offset, count, change }: {
  offset: number; count: number; change: (offset: number) => void;
}) {
  return (
    <nav className="live-actions" aria-label="เปลี่ยนหน้ารายการ">
      {offset > 0 && <button className="secondary-button" onClick={() => change(offset - pageSize)}>ก่อนหน้า</button>}
      {count === pageSize && offset < 10000 && (
        <button className="secondary-button" onClick={() => change(offset + pageSize)}>ถัดไป</button>
      )}
    </nav>
  );
}
