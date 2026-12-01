import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Check } from "lucide-react";
import { completeLesson } from "../api";
import { getBackendLessonId } from "../backendMapping";
import { useBackendLesson } from "../backendHooks";
import Breadcrumbs from "../components/Breadcrumbs";
import TheorySection from "../components/TheorySection";
import { useToast } from "../components/Toast";
import { Button, LinkButton, PageLoading } from "../components/ui";
import { usePageTitle, useStored } from "../hooks";
import { LessonRef, WorkItem } from "../types";
import { adjacentLessons, getLessonContent, lessonPath, questionsForTopic, resolveLesson } from "../utils";

export default function LessonPage() {
  const params = useParams();
  const ref: LessonRef = {
    languageId: params.languageId ?? "",
    topicId: params.topicId ?? "",
    lessonIndex: Number(params.lessonIndex),
  };

  const [done, setDone] = useStored<string[]>("redcap-done", []);
  const [, setRecent] = useStored<LessonRef[]>("redcap-recent", []);
  const [manual, setManual] = useStored<WorkItem[]>("redcap-manual", []);
  const [saving, setSaving] = useState(false);
  const notify = useToast();

  const found = resolveLesson(ref);
  
  // Phase 5: Check if this lesson has backend integration
  const backendLessonId = found ? getBackendLessonId(found.lesson.id) : undefined;
  const { lesson: backendLesson, loading: backendLoading } = useBackendLesson(backendLessonId);
  
  usePageTitle(found ? `${found.topic.name}: ${found.lesson.title}` : "Lesson not found");

  // Remember the lesson so the dashboard can show it.
  useEffect(() => {
    if (!found) return;
    setRecent((list) => [ref, ...list.filter((r) => !(r.languageId === ref.languageId && r.topicId === ref.topicId && r.lessonIndex === ref.lessonIndex))].slice(0, 6));
  }, [params.languageId, params.topicId, params.lessonIndex, !!found]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!found) {
    return (
      <>
        <h1 className="page-title">Lesson not found</h1>
        <Link to="/learning-path">Back to the learning path</Link>
      </>
    );
  }

  const { language, topic, lesson } = found;
  const isDone = done.includes(lesson.id);
  const inList = manual.some((m) => m.languageId === language.id && m.topicId === topic.id);
  const hasPractice = questionsForTopic(language.id, topic.id).length > 0;
  
  // Phase 5: Use backend content if available, otherwise fall back to local content
  const { content, placeholder } = backendLesson?.content 
    ? { 
        content: { 
          paragraphs: backendLesson.content.split('\n\n').filter(p => p.trim()),
          keyPoints: ["Content from backend database"],
        }, 
        placeholder: false 
      }
    : getLessonContent(language, topic, ref.lessonIndex);
  
  const { prev, next } = adjacentLessons(ref);
  const prevLesson = prev && resolveLesson(prev);
  const nextLesson = next && resolveLesson(next);

  // Phase 5: Use backend UUID for completion if available, otherwise use local ID
  async function toggleDone() {
    if (isDone) {
      setDone(done.filter((id) => id !== lesson.id));
      return;
    }
    setSaving(true);
    try {
      // Use backend lesson UUID if available for proper XP tracking
      const lessonIdForApi = backendLessonId || lesson.id;
      await completeLesson(lessonIdForApi);
      setDone([...done, lesson.id]);
      notify("Lesson marked as complete.", "success");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not save your progress. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  }
  
  // Show loading state only when backend is being fetched
  if (backendLessonId && backendLoading) {
    return <PageLoading />;
  }

  return (
    <>
      <Breadcrumbs items={[
        { label: "Learning path", to: "/learning-path" },
        { label: language.name, to: `/learning-path/${language.id}` },
        { label: topic.name },
      ]} />
      <h1 className="page-title">{topic.name}: {lesson.title}</h1>
      <p className="muted page-sub">{language.name}</p>

      <TheorySection content={content} placeholder={placeholder} />

      <div className="button-row">
        <Button variant={isDone ? "secondary" : "primary"} onClick={toggleDone} loading={saving}>
          {isDone ? <><Check size={16} /> Completed</> : "Mark as complete"}
        </Button>
        <LinkButton variant="secondary" to={`/practice?language=${language.id}&topic=${topic.id}`}>Practise this topic</LinkButton>
        <Button
          variant="secondary"
          disabled={inList}
          onClick={() => setManual([...manual, { languageId: language.id, topicId: topic.id, manual: true, reason: "You marked this topic as one to work on." }])}
        >
          {inList ? "In Things to work on" : "Add to Things to work on"}
        </Button>
      </div>
      {!hasPractice && <p className="muted small">There are no practice questions for this topic yet.</p>}

      <nav className="lesson-nav" aria-label="Lesson navigation">
        {prev && prevLesson ? (
          <LinkButton variant="secondary" to={lessonPath(prev)} aria-label={`Previous lesson: ${prevLesson.lesson.title}`}>← Previous</LinkButton>
        ) : <span />}
        {next && nextLesson ? (
          <LinkButton variant={isDone ? "primary" : "secondary"} to={lessonPath(next)} aria-label={`Next lesson: ${nextLesson.lesson.title}`}>Next lesson →</LinkButton>
        ) : <span />}
      </nav>

      <section className="card">
        <h3>Lessons in {topic.name}</h3>
        <ul className="plain-list">
          {topic.lessons.map((l, i) => (
            <li key={l.id}>
              <Link to={lessonPath({ languageId: language.id, topicId: topic.id, lessonIndex: i })} className={i === ref.lessonIndex ? "current-link" : ""} aria-current={i === ref.lessonIndex ? "page" : undefined}>
                {l.title}
              </Link>
              {done.includes(l.id) && <span className="text-success small"> · Done</span>}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
