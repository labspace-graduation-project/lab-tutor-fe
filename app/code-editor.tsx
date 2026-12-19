"use client";

import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";
import { languageLabel, type Language } from "./api";
import { LoaderIcon, TerminalIcon } from "./icons";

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

export function useEditorMode() {
  const touchDevice = useSyncExternalStore(
    watchTouchInput, () => window.matchMedia(touchInput).matches, () => true,
  );
  const [plain, setPlain] = useState<boolean | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const usePlain = loadFailed || (plain ?? touchDevice);
  return {
    usePlain,
    loadFailed,
    toggle: () => setPlain(!usePlain),
    fail: () => setLoadFailed(true),
  };
}

export function CodeEditor({
  language,
  code,
  onChange,
  revision,
  mode,
}: EditorProps & { revision: number; mode?: ReturnType<typeof useEditorMode> }) {
  const fallbackMode = useEditorMode();
  const active = mode ?? fallbackMode;
  const label = `โค้ด ${languageLabel[language]}`;

  return (
    <div className="code-surface">
      {active.loadFailed && (
        <div className="notice notice-warning" style={{ margin: "10px 14px 0", borderRadius: "var(--radius-sm)" }}>
          <div className="notice-body" role="status">
            <TerminalIcon size={16} className="notice-icon" />
            <span>โหลด Monaco ไม่สำเร็จ คุณสามารถเขียนโค้ดต่อในช่องข้อความได้ทันที</span>
          </div>
        </div>
      )}
      {active.usePlain ? (
        <>
          <label className="sr-only" htmlFor="code-editor">{label}</label>
          <textarea
            id="code-editor"
            className="plain-editor"
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            value={code}
            onChange={(event) => onChange(event.target.value)}
          />
        </>
      ) : (
        <MonacoEditor
          key={`${language}:${revision}`}
          language={language}
          code={code}
          onChange={onChange}
          onLoadError={active.fail}
        />
      )}
    </div>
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
        lineHeight: 23,
        padding: { top: 14, bottom: 14 },
        fontFamily: '"JetBrains Mono", "Cascadia Code", Consolas, "Liberation Mono", monospace',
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
      {!ready && (
        <p className="monaco-editor-loading" role="status">
          <LoaderIcon size={16} />
          <span>กำลังโหลดตัวแก้ไขโค้ด…</span>
        </p>
      )}
      <div className="monaco-editor-host" ref={container} />
    </div>
  );
}
