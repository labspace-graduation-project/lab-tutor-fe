import { editor } from "monaco-editor/editor/editor.api.js";
import "monaco-editor/languages/definitions/cpp/register.js";

globalThis.MonacoEnvironment = {
  getWorker: () => new Worker(
    new URL("monaco-editor/editor/editor.worker.js", import.meta.url),
    { type: "module" },
  ),
};

export { editor };
