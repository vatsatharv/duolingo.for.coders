import ProgressBar from "../components/ProgressBar";
import { Badge } from "../components/ui";
import { usePageTitle, useStored, useSubmissions } from "../hooks";

// Optional screen (features.gamification in config.ts).
// Progress is worked out from local data for now. Later: GET /me/quests and GET /me/achievements.
export default function Quests() {
  usePageTitle("Quests");
  const [done] = useStored<string[]>("redcap-done", []);
  const [subs] = useSubmissions();
  const solved = new Set(subs.filter((s) => s.solved).map((s) => s.questionId)).size;

  const quests = [
    { id: "lessons", title: "Complete 3 lessons", progress: Math.min(done.length, 3), target: 3 },
    { id: "solve", title: "Solve 5 problems", progress: Math.min(solved, 5), target: 5 },
    { id: "submit", title: "Make 10 submissions", progress: Math.min(subs.length, 10), target: 10 },
  ];
  const achievements = [
    { id: "first-lesson", name: "First lesson", text: "Complete any lesson.", earned: done.length >= 1 },
    { id: "first-solve", name: "First solved problem", text: "Solve a practice question.", earned: solved >= 1 },
    { id: "ten-lessons", name: "Ten lessons", text: "Complete ten lessons.", earned: done.length >= 10 },
  ];

  return (
    <>
      <h1 className="page-title">Quests and achievements</h1>
      <p className="muted page-sub">Small goals to keep you moving.</p>

      <section className="card stack">
        <h2 className="section-title">Current quests</h2>
        {quests.map((q) => (
          <div key={q.id}>
            <div className="chart-label">
              <span>{q.title}</span>
              <span className="muted small">{q.progress} of {q.target}</span>
            </div>
            <ProgressBar percent={Math.round((q.progress / q.target) * 100)} label={q.title} />
          </div>
        ))}
      </section>

      <section className="card stack">
        <h2 className="section-title">Achievements</h2>
        <ul className="plain-list">
          {achievements.map((a) => (
            <li key={a.id} className="row-between">
              <span><strong>{a.name}</strong> <span className="muted small">{a.text}</span></span>
              <Badge tone={a.earned ? "success" : "muted"}>{a.earned ? "Earned" : "Not yet"}</Badge>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
