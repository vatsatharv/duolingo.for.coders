import { KeyboardEvent, lazy, Suspense, useEffect, useRef, useState } from "react";
import { useOutletContext, useSearchParams } from "react-router-dom";
import { Check } from "lucide-react";
import { checkQuizAnswer, runCode, submitSolution } from "../api";
import Preview from "../components/Preview";
import QuizPanel from "../components/QuizPanel";
import TestResults from "../components/TestResults";
import { useToast } from "../components/Toast";
import { Badge, Button, DifficultyBadge, EmptyState, ErrorMessage, PageLoading } from "../components/ui";
import { languages, questions } from "../data";
import { usePageTitle, useProfile, useStored, useSubmissions } from "../hooks";
import { OutletContext, SubmitResult } from "../types";
import { buildPreview, findLanguage } from "../utils";

// Monaco is large, so it only loads when a coding question is opened.
const CodeEditor = lazy(() => import("../components/CodeEditor"));

type Busy = "run" | "submit" | null;

export default function Practice() {
  usePageTitle("Practice");
  const { theme } = useOutletContext<OutletContext>();
  const [params, setParams] = useSearchParams();
  const [profile] = useProfile();
  const [subs, setSubs] = useSubmissions();
  const [drafts, setDrafts] = useStored<Record<string, string>>("redcap-drafts", {});
  const [attempts, setAttempts] = useStored<Record<string, number>>("redcap-attempts", {});
  const notify = useToast();

  // Links from lessons and cards point at a topic or question, so the profile defaults only apply to a plain visit.
  const questionId = params.get("question") ?? "";
  const topicId = params.get("topic") ?? "";
  const focused = Boolean(questionId || topicId);
  const languageId = params.get("language") ?? (focused ? "all" : profile.preferredLanguageId);
  const difficulty = params.get("difficulty") ?? (focused ? "All" : profile.defaultDifficulty);

  const [result, setResult] = useState<SubmitResult | null>(null);
  const [resultMode, setResultMode] = useState<"run" | "submit">("submit");
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [choice, setChoice] = useState<number | null>(null);
  const startedAt = useRef(Date.now());

  const visible = questions.filter(
    (q) =>
      (languageId === "all" || q.languageId === languageId) &&
      (difficulty === "All" || q.difficulty === difficulty) &&
      (!topicId || q.topicId === topicId)
  );
  const selected = visible.find((q) => q.id === questionId) ?? visible[0];
  const language = selected && findLanguage(selected.languageId);
  const filterLanguage = languageId !== "all" ? findLanguage(languageId) : undefined;
  const solvedIds = new Set(subs.filter((s) => s.solved).map((s) => s.questionId));

  // Start fresh whenever a different question opens.
  useEffect(() => {
    setResult(null);
    setError("");
    setShowHint(false);
    setChoice(null);
    startedAt.current = Date.now();
  }, [selected?.id]);

  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value === "") next.delete(key);
    else next.set(key, value);
    if (key === "language") next.delete("topic");
    next.delete("question");
    setParams(next);
  }

  function selectQuestion(id: string) {
    const next = new URLSearchParams(params);
    next.set("question", id);
    setParams(next);
  }

  function clearFilters() {
    setParams({ language: "all", difficulty: "All" });
  }

  async function execute(mode: "run" | "submit") {
    if (!selected || busy) return;
    setBusy(mode);
    setError("");
    try {
      let response: SubmitResult;
      const code = drafts[selected.id] ?? selected.starter;
      if (selected.kind === "quiz") {
        if (choice === null) {
          setError("Choose an answer first.");
          return;
        }
        response = await checkQuizAnswer(selected, choice);
      } else {
        response = mode === "run" ? await runCode(code, selected) : await submitSolution(code, selected);
      }
      setResult(response);
      setResultMode(mode);

      // Running code only shows output. Submitting (or answering a quiz) is what gets recorded.
      if (mode === "submit" || selected.kind === "quiz") {
        const attemptNumber = (attempts[selected.id] ?? 0) + 1;
        setAttempts({ ...attempts, [selected.id]: attemptNumber });
        setSubs((list) => [
          {
            id: `s${Date.now()}`,
            questionId: selected.id,
            title: selected.title,
            languageId: selected.languageId,
            topicId: selected.topicId,
            difficulty: selected.difficulty,
            solved: response.passed,
            attempts: attemptNumber,
            timeSeconds: Math.round((Date.now() - startedAt.current) / 1000),
            date: new Date().toISOString(),
            code: selected.kind === "coding" ? code : undefined,
          },
          ...list,
        ]);
        if (response.passed) notify("Solved. Nice work.", "success");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  // Ctrl+Enter (or Cmd+Enter) submits, even while typing in the editor.
  function onEditorKey(e: KeyboardEvent<HTMLDivElement>) {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      void execute("submit");
    }
  }

  return (
    <>
      <h1 className="page-title">Practice</h1>
      <p className="muted page-sub">Pick a question, write your answer and submit as many times as you need.</p>

      <div className="filters">
        <select className="select" value={languageId} onChange={(e) => setFilter("language", e.target.value)} aria-label="Language">
          <option value="all">All languages</option>
          {languages.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
        {filterLanguage && (
          <select className="select" value={topicId} onChange={(e) => setFilter("topic", e.target.value)} aria-label="Topic">
            <option value="">All topics</option>
            {filterLanguage.topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        )}
        <select className="select" value={difficulty} onChange={(e) => setFilter("difficulty", e.target.value)} aria-label="Difficulty">
          <option>All</option><option>Easy</option><option>Medium</option><option>Hard</option>
        </select>
        <Button variant="secondary" small onClick={clearFilters}>Clear filters</Button>
      </div>

      {!selected || !language ? (
        <section className="card">
          <EmptyState
            title="No questions match these filters"
            text="Try a different language, topic or difficulty."
            action={<Button variant="secondary" onClick={clearFilters}>Clear filters</Button>}
          />
        </section>
      ) : (
        <div className="practice-layout">
          <ul className="card question-list">
            {visible.map((q) => (
              <li key={q.id}>
                <button className={q.id === selected.id ? "question-btn active" : "question-btn"} onClick={() => selectQuestion(q.id)} aria-current={q.id === selected.id ? "true" : undefined}>
                  <span className="question-meta">
                    <span>{q.title}</span>
                    {solvedIds.has(q.id) && <span className="text-success"><Check size={16} aria-label="Solved" /></span>}
                  </span>
                  <span className="small muted">{findLanguage(q.languageId)?.name} · {q.difficulty}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className="stack">
            <section className="card">
              <h2 className="big">{selected.title}</h2>
              <p>{selected.description}</p>
              <div className="badges">
                <Badge>{language.name}</Badge>
                <DifficultyBadge level={selected.difficulty} />
                <Badge tone="muted">{selected.kind === "quiz" ? "Quiz" : "Coding"}</Badge>
              </div>
              <p className="small muted">Attempts so far: {attempts[selected.id] ?? 0}</p>
            </section>

            {selected.kind === "quiz" ? (
              <QuizPanel question={selected} choice={choice} disabled={busy !== null} onChoose={setChoice} />
            ) : (
              <>
                <div onKeyDownCapture={onEditorKey}>
                  <Suspense fallback={<section className="card"><PageLoading /></section>}>
                    <CodeEditor
                      language={language.monaco}
                      theme={theme}
                      value={drafts[selected.id] ?? selected.starter}
                      onChange={(value) => setDrafts({ ...drafts, [selected.id]: value })}
                    />
                  </Suspense>
                </div>
                <p className="small muted">Tip: press Ctrl+Enter to submit.</p>
                {(language.id === "html" || language.id === "css") && (
                  <Preview html={buildPreview(language.id, drafts[selected.id] ?? selected.starter, selected)} />
                )}
              </>
            )}

            <div className="button-row">
              {selected.kind === "quiz" ? (
                <Button onClick={() => execute("submit")} loading={busy === "submit"}>Check answer</Button>
              ) : (
                <>
                  <Button variant="secondary" onClick={() => execute("run")} loading={busy === "run"} disabled={busy === "submit"}>Run code</Button>
                  <Button onClick={() => execute("submit")} loading={busy === "submit"} disabled={busy === "run"}>{busy === "submit" ? "Checking…" : "Submit code"}</Button>
                  <Button variant="secondary" onClick={() => setDrafts({ ...drafts, [selected.id]: selected.starter })}>Reset code</Button>
                </>
              )}
              <Button variant="secondary" onClick={() => setShowHint(!showHint)} aria-expanded={showHint}>{showHint ? "Hide hint" : "Show hint"}</Button>
            </div>

            {showHint && (
              <section className="card">
                <p><strong>Hint:</strong> {selected.hint}</p>
              </section>
            )}

            {error && <ErrorMessage message={error} />}

            {result && (
              <section className={result.passed ? "card result result-ok" : "card result result-bad"} aria-live="polite">
                <h3>{result.passed ? (resultMode === "run" ? "Looks good" : "Solved") : "Not quite yet"}</h3>
                <p><strong>Output:</strong></p>
                <pre className="console">{result.output}</pre>
                <p>{result.feedback}</p>
                <TestResults tests={result.tests} />
                {result.timeMs !== undefined && result.tests.length > 0 && <p className="small muted">Finished in {result.timeMs} ms.</p>}
              </section>
            )}
          </div>
        </div>
      )}
    </>
  );
}
