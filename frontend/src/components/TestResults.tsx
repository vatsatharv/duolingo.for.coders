import { Check, X } from "lucide-react";
import { TestResult } from "../types";

// Pass / fail list under the editor. Hidden tests only show a result, never their contents.
export default function TestResults({ tests }: { tests: TestResult[] }) {
  if (tests.length === 0) return null;
  return (
    <ul className="plain-list test-list" aria-label="Test results">
      {tests.map((t) => (
        <li key={t.name} className={t.passed ? "text-success" : "text-error"}>
          {t.passed ? <Check size={16} aria-hidden="true" /> : <X size={16} aria-hidden="true" />}
          <span>{t.name}{t.hidden ? " (details are hidden)" : ""}</span>
          <span className="sr-only">{t.passed ? "passed" : "failed"}</span>
        </li>
      ))}
    </ul>
  );
}
