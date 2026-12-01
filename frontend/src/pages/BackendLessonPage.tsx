import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useBackendLesson, useBackendLessonProblems, useBackendUserProgress } from "../backendHooks";
import { completeLesson } from "../api";
import { usePageTitle } from "../hooks";
import { Button, EmptyState, ErrorMessage, PageLoading } from "../components/ui";
import { useToast } from "../components/Toast";
import { Check } from "lucide-react";
import ReactMarkdown from "react-markdown";

export default function BackendLessonPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const { lesson, loading, error } = useBackendLesson(lessonId);
  const { problems, loading: problemsLoading } = useBackendLessonProblems(lessonId);
  const { progress, refresh: refreshProgress } = useBackendUserProgress();
  const [completing, setCompleting] = useState(false);
  const notify = useToast();

  usePageTitle(lesson?.title ?? "Lesson");

  if (loading) return <PageLoading />;
  if (error) return <ErrorMessage message={error} />;
  if (!lesson) {
    return (
      <>
        <h1 className="page-title">Lesson not found</h1>
        <Link to="/courses">Back to courses</Link>
      </>
    );
  }

  const isCompleted = progress?.lessonCompletions.some((lc) => lc.lessonId === lesson.id) ?? false;

  const handleComplete = async () => {
    if (!lessonId) return;
    setCompleting(true);
    try {
      const result = await completeLesson(lessonId);
      if (result.alreadyCompleted) {
        notify("You already completed this lesson.", "success");
      } else {
        notify(`Lesson completed! +${result.awardedXp} XP`, "success");
      }
      refreshProgress();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to complete lesson", "error");
    } finally {
      setCompleting(false);
    }
  };

  return (
    <>
      <h1 className="page-title">{lesson.title}</h1>
      
      <section className="card">
        {lesson.content ? (
          <div className="markdown-content">
            <ReactMarkdown>{lesson.content}</ReactMarkdown>
          </div>
        ) : (
          <p className="muted">No content available for this lesson yet.</p>
        )}
      </section>

      <div className="button-row">
        <Button 
          variant={isCompleted ? "secondary" : "primary"} 
          onClick={handleComplete}
          loading={completing}
          disabled={isCompleted && !completing}
        >
          {isCompleted ? <><Check size={16} /> Completed</> : "Mark as complete"}
        </Button>
      </div>

      {problemsLoading ? (
        <section className="card">
          <p className="muted">Loading problems...</p>
        </section>
      ) : problems.length > 0 ? (
        <section className="card">
          <h3>Practice Problems</h3>
          <ul className="plain-list">
            {problems.map((problem) => (
              <li key={problem.id}>
                <strong>{problem.title}</strong>
                <span className="muted"> - {problem.difficulty}</span>
                <p className="small muted">{problem.description.substring(0, 100)}...</p>
              </li>
            ))}
          </ul>
          <p className="small muted" style={{ marginTop: "16px" }}>
            Note: Code execution for problems will be available in the next phase.
          </p>
        </section>
      ) : null}

      <div style={{ marginTop: "24px" }}>
        <Link to="/courses">← Back to courses</Link>
      </div>
    </>
  );
}
