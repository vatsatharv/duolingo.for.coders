import { useEffect, useState } from "react";
import { getLeaderboard } from "../api";
import { EmptyState, ErrorMessage, PageLoading } from "../components/ui";
import { usePageTitle, useProfile, useStored, useSubmissions } from "../hooks";
import { LeaderboardRow } from "../types";
import { estimateXp } from "../utils";

type Scope = "global" | "university";

// Optional screen (features.gamification in config.ts). Rankings come from the backend.
export default function Leaderboard() {
  usePageTitle("Leaderboard");
  const [scope, setScope] = useState<Scope>("global");
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [profile] = useProfile();
  const [done] = useStored<string[]>("redcap-done", []);
  const [subs] = useSubmissions();

  const eligible = scope === "global" || profile.verification === "verified";
  const myXp = estimateXp(done.length, new Set(subs.filter((s) => s.solved).map((s) => s.questionId)).size);

  useEffect(() => {
    if (!eligible) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    getLeaderboard(scope)
      .then((data) => { if (!cancelled) setRows(data); })
      .catch((err) => { if (!cancelled) setError(err instanceof Error ? err.message : "Could not load the leaderboard."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [scope, eligible, attempt]);

  const ranked = [...rows.map((r) => ({ ...r, you: false })), { name: profile.name || "You", xp: myXp, you: true }]
    .sort((a, b) => b.xp - a.xp || a.name.localeCompare(b.name));

  return (
    <>
      <h1 className="page-title">Leaderboard</h1>
      <p className="muted page-sub">See how your XP compares. Rankings update as people learn.</p>

      <div className="segmented" role="group" aria-label="Leaderboard scope">
        <button aria-pressed={scope === "global"} onClick={() => setScope("global")}>Global</button>
        <button aria-pressed={scope === "university"} onClick={() => setScope("university")}>My university</button>
      </div>

      {!eligible ? (
        <section className="card">
          <EmptyState
            title="University leaderboard is not available yet"
            text="It opens once your university is verified. Add your university details on the Profile page."
          />
        </section>
      ) : loading ? (
        <section className="card"><PageLoading /></section>
      ) : error ? (
        <ErrorMessage message={error} onRetry={() => setAttempt(attempt + 1)} />
      ) : (
        <section className="card table-wrap">
          <table>
            <thead><tr><th>Rank</th><th>Name</th><th>XP</th></tr></thead>
            <tbody>
              {ranked.map((row, i) => (
                <tr key={`${row.name}-${i}`} className={row.you ? "you" : undefined}>
                  <td>{i + 1}</td>
                  <td>{row.name}{row.you ? " (you)" : ""}</td>
                  <td>{row.xp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
}
