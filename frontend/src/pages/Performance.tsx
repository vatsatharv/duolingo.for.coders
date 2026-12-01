import { useState } from "react";
import PerformanceChart from "../components/PerformanceChart";
import SubmissionHistory from "../components/SubmissionHistory";
import WeeklyActivity from "../components/WeeklyActivity";
import { EmptyState, LinkButton } from "../components/ui";
import { languages } from "../data";
import { usePageTitle, useSubmissions } from "../hooks";
import { Difficulty } from "../types";
import { average, formatTime, weeklyActivity } from "../utils";

const levels: Difficulty[] = ["Easy", "Medium", "Hard"];

export default function Performance() {
  usePageTitle("Performance");
  const [allSubs] = useSubmissions();
  const [languageId, setLanguageId] = useState("all");

  const subs = languageId === "all" ? allSubs : allSubs.filter((s) => s.languageId === languageId);
  const solvedQuestions = new Set(subs.filter((s) => s.solved).map((s) => s.questionId)).size;
  const byLevel = levels.map((level) => {
    const list = subs.filter((s) => s.difficulty === level);
    return {
      label: level,
      total: list.length,
      solved: list.filter((s) => s.solved).length,
      avgAttempts: average(list.map((s) => s.attempts)),
      avgTime: average(list.map((s) => s.timeSeconds)),
    };
  });

  return (
    <>
      <h1 className="page-title">Performance</h1>
      <p className="muted page-sub">A look at how your practice is going. It is here to help you, not to rank you.</p>

      <div className="filters">
        <select className="select" value={languageId} onChange={(e) => setLanguageId(e.target.value)} aria-label="Language">
          <option value="all">All languages</option>
          {languages.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </div>

      {subs.length === 0 ? (
        <section className="card">
          <EmptyState
            title="No submissions to show yet"
            text={languageId === "all" ? "Submit a practice question and your results will appear here." : "You have not submitted anything in this language yet."}
            action={<LinkButton to="/practice">Go to Practice</LinkButton>}
          />
        </section>
      ) : (
        <>
          <div className="grid-4">
            <div className="card stat"><strong>{subs.length}</strong><span className="muted">Code submissions</span></div>
            <div className="card stat"><strong>{solvedQuestions}</strong><span className="muted">Problems solved</span></div>
            <div className="card stat"><strong>{formatTime(average(subs.map((s) => s.timeSeconds)))}</strong><span className="muted">Average time taken</span></div>
            <div className="card stat"><strong>{average(subs.map((s) => s.attempts)).toFixed(1)}</strong><span className="muted">Average attempts</span></div>
          </div>

          <div className="grid-2">
            <section className="card">
              <h3>Results by difficulty</h3>
              <PerformanceChart rows={byLevel} />
            </section>

            <section className="card">
              <h3>Averages by difficulty</h3>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Difficulty</th><th>Avg attempts</th><th>Avg time</th></tr></thead>
                  <tbody>
                    {byLevel.map((row) => (
                      <tr key={row.label}>
                        <td>{row.label}</td>
                        <td>{row.total ? row.avgAttempts.toFixed(1) : "–"}</td>
                        <td>{row.total ? formatTime(row.avgTime) : "–"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <section className="card">
            <h3>Submissions this week</h3>
            <WeeklyActivity days={weeklyActivity(subs)} />
          </section>

          <section className="card">
            <h3>Recent activity</h3>
            <SubmissionHistory submissions={subs.slice(0, 15)} />
          </section>
        </>
      )}
    </>
  );
}
