import { Link } from "react-router-dom";
import { useBackendCourses } from "../backendHooks";
import { usePageTitle } from "../hooks";
import { EmptyState, ErrorMessage, PageLoading } from "../components/ui";
import { BookOpen } from "lucide-react";

export default function Courses() {
  usePageTitle("Courses");
  const { courses, loading, error } = useBackendCourses();

  if (loading) return <PageLoading />;
  if (error) return <ErrorMessage message={error} />;
  if (courses.length === 0) {
    return (
      <section className="card">
        <EmptyState 
          title="No courses available" 
          text="Courses will appear here once they are added to the system." 
        />
      </section>
    );
  }

  return (
    <>
      <h1 className="page-title">Available Courses</h1>
      <p className="muted page-sub">Choose a course to start learning</p>

      <div className="grid-auto">
        {courses.map((course) => (
          <Link 
            key={course.id} 
            to={`/courses/${course.id}`} 
            className="card hover-card"
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
              <BookOpen size={24} style={{ color: "var(--primary)", flexShrink: 0, marginTop: "4px" }} />
              <div>
                <h3>{course.title}</h3>
                {course.description && <p className="muted">{course.description}</p>}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
