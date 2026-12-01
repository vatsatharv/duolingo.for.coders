import { Link, useParams } from "react-router-dom";
import { useBackendCourse, useBackendChapterLessons } from "../backendHooks";
import { usePageTitle } from "../hooks";
import { EmptyState, ErrorMessage, PageLoading } from "../components/ui";
import Breadcrumbs from "../components/Breadcrumbs";
import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

export default function CourseDetail() {
  const { courseId } = useParams<{ courseId: string }>();
  const { course, loading, error } = useBackendCourse(courseId);
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set());

  usePageTitle(course?.title ?? "Course");

  if (loading) return <PageLoading />;
  if (error) return <ErrorMessage message={error} />;
  if (!course) {
    return (
      <>
        <h1 className="page-title">Course not found</h1>
        <Link to="/courses">Back to courses</Link>
      </>
    );
  }

  const toggleChapter = (chapterId: string) => {
    const next = new Set(expandedChapters);
    if (next.has(chapterId)) {
      next.delete(chapterId);
    } else {
      next.add(chapterId);
    }
    setExpandedChapters(next);
  };

  return (
    <>
      <Breadcrumbs items={[
        { label: "Courses", to: "/courses" },
        { label: course.title },
      ]} />
      <h1 className="page-title">{course.title}</h1>
      {course.description && <p className="muted page-sub">{course.description}</p>}

      <div className="stack">
        {course.chapters.length === 0 ? (
          <section className="card">
            <EmptyState 
              title="No chapters yet" 
              text="Chapters will appear here once they are added." 
            />
          </section>
        ) : (
          course.chapters.map((chapter) => (
            <ChapterSection
              key={chapter.id}
              chapter={chapter}
              courseId={course.id}
              expanded={expandedChapters.has(chapter.id)}
              onToggle={() => toggleChapter(chapter.id)}
            />
          ))
        )}
      </div>
    </>
  );
}

function ChapterSection({
  chapter,
  courseId,
  expanded,
  onToggle,
}: {
  chapter: { id: string; title: string; order: number };
  courseId: string;
  expanded: boolean;
  onToggle: () => void;
}) {
  const { lessons, loading } = useBackendChapterLessons(expanded ? chapter.id : undefined);

  return (
    <section className="card">
      <button
        onClick={onToggle}
        style={{
          all: "unset",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          width: "100%",
        }}
      >
        {expanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
        <h3>{chapter.title}</h3>
      </button>

      {expanded && (
        <div style={{ marginTop: "16px", paddingLeft: "28px" }}>
          {loading ? (
            <p className="muted">Loading lessons...</p>
          ) : lessons.length === 0 ? (
            <p className="muted">No lessons in this chapter yet.</p>
          ) : (
            <ul className="plain-list">
              {lessons.map((lesson) => (
                <li key={lesson.id}>
                  <Link to={`/backend-lesson/${lesson.id}`}>
                    {lesson.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
