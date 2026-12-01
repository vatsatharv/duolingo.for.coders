import { Link } from "react-router-dom";
import { BookOpen, CircleCheck, Gauge } from "lucide-react";
import ProgressBar from "../components/ProgressBar";
import { EmptyState, PageLoading, ErrorMessage } from "../components/ui";
import { features } from "../config";
import { languages } from "../data";
import { usePageTitle, useProfile, useStored, useSubmissions } from "../hooks";
import { useBackendUser, useBackendUserProgress, useBackendCourses, useBackendStreak } from "../backendHooks";
import { LessonRef } from "../types";
import {
  estimateXp, findLanguage, formatDate, languageProgress, lessonPath, levelFor, nextLessons,
  refFromLessonId, resolveLesson, streakFromSubmissions,
} from "../utils";

export default function Dashboard() {
  usePageTitle("Dashboard");
  const [done] = useStored<string[]>("redcap-done", []);
  const [recent] = useStored<LessonRef[]>("redcap-recent", []);
  const [selected] = useStored<string[]>("redcap-selected", []);
  const [subs] = useSubmissions();
  const [profile] = useProfile();
  
  // Backend data
  const { user, loading: userLoading } = useBackendUser();
  const { progress, loading: progressLoading } = useBackendUserProgress();
  const { courses, loading: coursesLoading } = useBackendCourses();
  const { streak: backendStreak } = useBackendStreak();

  if (userLoading || progressLoading) return <PageLoading />;

  const displayName = user?.displayName || user?.username || profile.name.split(" ")[0] || "there";
  const totalXp = progress?.totalXp ?? 0;
  const completedLessonsCount = progress?.completedLessons ?? 0;
  const streak = backendStreak ?? streakFromSubmissions(subs);

  const preferred = findLanguage(profile.preferredLanguageId) ?? languages[0];
  const current: LessonRef = recent[0] ?? { languageId: preferred.id, topicId: preferred.topics[0].id, lessonIndex: 0 };
  const language = findLanguage(current.languageId) ?? preferred;
  const currentLesson = resolveLesson(current);
  const progressPercent = languageProgress(language, done);
  const upNext = nextLessons(language, done, 3);

  const plan = selected
    .filter((id) => !done.includes(id))
    .map(refFromLessonId)
    .flatMap((ref) => {
      const found = resolveLesson(ref);
      return found ? [{ ref, ...found }] : [];
    })
    .slice(0, 5);

  const totalLessons = languages.reduce((sum, l) => sum + languageProgress(l, done).total, 0);
  const overall = totalLessons ? Math.round((done.length / totalLessons) * 100) : 0;
  const solved = new Set(subs.filter((s) => s.solved).map((s) => s.questionId)).size;
  const xp = totalXp; // Use backend XP as source of truth

  return (
    <>
      <h1 className="page-title">Welcome back, {displayName}</h1>
      <p className="muted page-sub">Pick up where you left off.</p>

      {/* Backend Courses Section */}
      {!coursesLoading && courses.length > 0 && (
        <section className="card">
          <h3>Available Courses</h3>
          <p className="muted">Start learning with our structured courses</p>
          <div style={{ marginTop: "16px" }}>
            {courses.slice(0, 3).map((course) => (
              <Link key={course.id} to={`/courses/${course.id}`} style={{ display: "block", marginBottom: "8px" }}>
                {course.title}
              </Link>
            ))}
            {courses.length > 3 && (
              <Link to="/courses" className="small" style={{ marginTop: "8px", display: "block" }}>
                View all courses →
              </Link>
            )}
          </div>
        </section>
      )}

      <section className="card highlight">
        <p className="eyebrow">CONTINUE LEARNING</p>
        <h2 className="big">{language.name} fundamentals</h2>
        {currentLesson && <p className="muted">{currentLesson.topic.name}: {currentLesson.lesson.title}</p>}
        <ProgressBar percent={progressPercent.percent} label={`${language.name} progress`} />
        <p className="muted">{progressPercent.percent}% completed</p>
        <Link to={lessonPath(current)} className="btn btn-primary btn-block">Continue lesson →</Link>
      </section>

      <div className="grid-3">
        <div className="card stat"><Gauge size={20} /><strong>{overall}%</strong><span className="muted">Overall progress</span></div>
        <div className="card stat"><BookOpen size={20} /><strong>{completedLessonsCount > 0 ? completedLessonsCount : done.length}</strong><span className="muted">Lessons completed</span></div>
        <div className="card stat"><CircleCheck size={20} /><strong>{solved}</strong><span className="muted">Problems solved</span></div>
      </div>

      {features.gamification && (
        <div className="grid-3">
          <div className="card stat"><strong>{xp}</strong><span className="muted">XP</span></div>
          <div className="card stat"><strong>{levelFor(xp)}</strong><span className="muted">Level</span></div>
          <div className="card stat"><strong>{streak}</strong><span className="muted">Day streak</span></div>
        </div>
      )}

      <div className="grid-2">
        <section className="card">
          <h3>Up next</h3>
          {upNext.length === 0 && <p className="muted">You have finished every lesson in {language.name}.</p>}
          <ul className="plain-list">
            {upNext.map((item) => (
              <li key={item.ref.topicId + item.ref.lessonIndex}>
                <Link to={lessonPath(item.ref)}>{item.topicName}: {item.title}</Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h3>My plan</h3>
          {plan.length === 0 ? (
            <p className="muted">Tick lessons on the <Link to="/learning-path">Learning path</Link> to build your plan.</p>
          ) : (
            <ul className="plain-list">
              {plan.map((item) => (
                <li key={item.lesson.id}>
                  <Link to={lessonPath(item.ref)}>{item.language.name} · {item.topic.name}: {item.lesson.title}</Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid-2">
        <section className="card">
          <h3>Recently opened lessons</h3>
          {recent.length === 0 && <p className="muted">Lessons you open will show up here.</p>}
          <ul className="plain-list">
            {recent.slice(0, 4).map((ref) => {
              const found = resolveLesson(ref);
              if (!found) return null;
              return (
                <li key={found.lesson.id}>
                  <Link to={lessonPath(ref)}>{found.language.name} · {found.topic.name}: {found.lesson.title}</Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="card">
          <h3>Recently attempted questions</h3>
          {subs.length === 0 ? (
            <EmptyState title="No attempts yet" text="Questions you try in Practice will show up here." />
          ) : (
            <ul className="plain-list">
              {subs.slice(0, 4).map((s) => (
                <li key={s.id} className="row-between">
                  <Link to={`/practice?language=${s.languageId}&topic=${s.topicId}&question=${s.questionId}`}>{s.title}</Link>
                  <span className={s.solved ? "text-success small" : "text-error small"}>
                    {s.solved ? "Solved" : "Not solved"} · {formatDate(s.date)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
