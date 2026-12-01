import { useEffect, useState } from "react";
import Editor, { loader } from "@monaco-editor/react";
import { Theme } from "../types";

interface Props {
  language: string;
  value: string;
  theme: Theme;
  onChange: (value: string) => void;
}

export default function CodeEditor({ language, value, theme, onChange }: Props) {
  const [failed, setFailed] = useState(false);

  // Monaco is downloaded from a CDN. If that fails (offline or blocked), use a plain text box instead.
  useEffect(() => {
    loader.init().catch(() => setFailed(true));

    // The Monaco loader also leaves an unhandled rejection behind when the download fails.
    // We already handle the failure above, so hide that duplicate error.
    const hideLoaderError = (e: PromiseRejectionEvent) => {
      if (e.reason instanceof Event) e.preventDefault();
    };
    window.addEventListener("unhandledrejection", hideLoaderError);
    return () => window.removeEventListener("unhandledrejection", hideLoaderError);
  }, []);

  if (failed) {
    return (
      <div className="editor-box">
        <textarea
          className="editor-fallback"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          aria-label="Code editor"
        />
        <p className="small muted editor-note">The code editor could not load, so this is a simple text box. Check your internet connection and reload to get the full editor.</p>
      </div>
    );
  }

  return (
    <div className="editor-box">
      <Editor
        height="320px"
        language={language}
        value={value}
        theme={theme === "dark" ? "vs-dark" : "light"}
        onChange={(v) => onChange(v ?? "")}
        options={{ minimap: { enabled: false }, fontSize: 14, scrollBeyondLastLine: false, ariaLabel: "Code editor" }}
      />
    </div>
  );
}
