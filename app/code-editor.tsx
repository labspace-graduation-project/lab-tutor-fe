"use client";

import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";
import { languageLabel, type Language } from "./api";

const touchInput = "(any-pointer: coarse)";

function watchTouchInput(update: () => void) {
  const media = window.matchMedia(touchInput);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

type EditorProps = {
  language: Language;
  code: string;
  onChange: (code: string) => void;
};

export function CodeEditor({ language, code, onChange, revision }: EditorProps & { revision: number }) {
  const touchDevice = useSyncExternalStore(
    watchTouchInput, () => window.matchMedia(touchInput).matches, () => true,
  );
  const [plain, setPlain] = useState<boolean | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const usePlain = loadFailed || (plain ?? touchDevice);
  const label = `โค้ด ${languageLabel[language]}`;

  return (
    <>
      <div className="editor-mode">
        {loadFailed ? (
          <p role="status">โหลด Monaco ไม่สำเร็จ เขียนโค้ดต่อในช่องข้อความได้</p>
        ) : (
          <button className="secondary-button" onClick={() => setPlain(!usePlain)}>
            {usePlain ? "ใช้ Monaco" : "ใช้ช่องข้อความ"}
          </button>
        )}
      </div>
      <div className="code-wrap mock-editor">
        {usePlain ? (
          <>
            <label className="sr-only" htmlFor="code-editor">{label}</label>
            <textarea id="code-editor" spellCheck={false} autoCapitalize="off" autoCorrect="off"
              value={code} onChange={(event) => onChange(event.target.value)} />
          </>
        ) : (
          <MonacoEditor key={`${language}:${revision}`} language={language} code={code} onChange={onChange}
            onLoadError={() => setLoadFailed(true)} />
        )}
      </div>
    </>
  );
}

function MonacoEditor({ language, code, onChange, onLoadError }: EditorProps & { onLoadError: () => void }) {
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const currentCode = useEffectEvent(() => code);
  const changeCode = useEffectEvent((value: string) => onChange(value));
  const reportError = useEffectEvent(() => onLoadError());

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    let active = true;
    let dispose: (() => void) | undefined;

    void import("./monaco").then(({ editor }) => {
      if (!active) return;
      const instance = editor.create(element, {
        value: currentCode(),
        language,
        ariaLabel: `โค้ด ${languageLabel[language]}`,
        automaticLayout: true,
        fontSize: 14,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        tabFocusMode: true,
      });
      const listener = instance.onDidChangeModelContent(() => changeCode(instance.getValue()));
      dispose = () => {
        listener.dispose();
        instance.dispose();
      };
      setReady(true);
    }).catch(() => {
      if (active) reportError();
    });

    return () => {
      active = false;
      dispose?.();
    };
  }, [language]);

  return (
    <div className="monaco-editor-frame">
      {!ready && <p role="status">กำลังโหลดตัวแก้ไขโค้ด…</p>}
      <div className="monaco-editor-host" ref={container} />
    </div>
  );
}
