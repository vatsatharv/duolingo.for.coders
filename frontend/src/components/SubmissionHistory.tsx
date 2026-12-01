import { useState } from "react";
import { Modal } from "./Modal";
import { Button, DifficultyBadge, EmptyState } from "./ui";
import { Submission } from "../types";
import { findLanguage, formatDate, formatTime } from "../utils";

export default function SubmissionHistory({ submissions }: { submissions: Submission[] }) {
  const [viewing, setViewing] = useState<Submission | null>(null);

  if (submissions.length === 0) {
    return <EmptyState title="No submissions yet" text="Try a question in Practice and it will show up here." />;
  }

  return (
    <>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Question</th><th>Language</th><th>Difficulty</th><th>Result</th><th>Attempts</th><th>Time</th><th>Date</th><th>Code</th>
            </tr>
          </thead>
          <tbody>
            {submissions.map((s) => (
              <tr key={s.id}>
                <td>{s.title}</td>
                <td>{findLanguage(s.languageId)?.name}</td>
                <td><DifficultyBadge level={s.difficulty} /></td>
                <td className={s.solved ? "text-success" : "text-error"}>{s.solved ? "Solved" : "Not solved"}</td>
                <td>{s.attempts}</td>
                <td>{formatTime(s.timeSeconds)}</td>
                <td>{formatDate(s.date)}</td>
                <td>
                  {s.code ? (
                    <Button variant="secondary" small onClick={() => setViewing(s)} aria-label={`View code for ${s.title}`}>View</Button>
                  ) : (
                    <span className="muted">–</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {viewing && (
        <Modal title={`Your code: ${viewing.title}`} onClose={() => setViewing(null)}>
          <pre className="code-block"><code>{viewing.code}</code></pre>
        </Modal>
      )}
    </>
  );
}
