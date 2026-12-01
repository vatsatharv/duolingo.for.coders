import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Breadcrumbs from "../components/Breadcrumbs";
import LanguageCard from "../components/LanguageCard";
import ProgressBar from "../components/ProgressBar";
import TopicList from "../components/TopicList";
import { EmptyState } from "../components/ui";
import { languages } from "../data";
import { usePageTitle, useStored } from "../hooks";
import { Difficulty } from "../types";
import { findLanguage, languageProgress } from "../utils";

export default function LearningPath() {
  const { languageId } = useParams();
  const [done] = useStored<string[]>("redcap-done", []);
  const [selected, setSelected] = useStored<string[]>("redcap-selected", []);
  const [difficulties, setDifficulties] = useStored<Record<string, Difficulty>>("redcap-difficulty", {});
  const [query, setQuery] = useState("");

  const language = languageId ? findLanguage(languageId) : undefined;
  usePageTitle(language ? language.name : languageId ? "Language not found" : "Learning path");

  if (languageId && !language) {
    return (
      <>
        <h1 className="page-title">Language not found</h1>
        <Link to="/learning-path">Back to the learning path</Link>
      </>
    );
  }

  const text = query.trim().toLowerCase();

  if (!language) {
    const shown = languages.filter((l) => !text || l.name.toLowerCase().includes(text) || l.blurb.toLowerCase().includes(text));
    return (
      <>
        <h1 className="page-title">Learning path</h1>
        <p className="muted page-sub">Choose a language to see its topics and lessons.</p>
        <input type="search" className="input search" placeholder="Search languages" aria-label="Search languages" value={query} onChange={(e) => setQuery(e.target.value)} />
        {shown.length === 0 ? (
          <section className="card"><EmptyState title="No languages found" text={`Nothing matches "${query}". Try a different word.`} /></section>
        ) : (
          <div className="grid-auto">
            {shown.map((l) => <LanguageCard key={l.id} language={l} done={done} />)}
          </div>
        )}
      </>
    );
  }

  const progress = languageProgress(language, done);
  const topics = language.topics.filter((t) => !text || t.name.toLowerCase().includes(text));

  function toggleLesson(lessonId: string) {
    setSelected(selected.includes(lessonId) ? selected.filter((id) => id !== lessonId) : [...selected, lessonId]);
  }

  return (
    <>
      <Breadcrumbs items={[{ label: "Learning path", to: "/learning-path" }, { label: language.name }]} />
      <h1 className="page-title">{language.name}</h1>
      <p className="muted">{language.blurb}</p>
      <ProgressBar percent={progress.percent} label={`${language.name} progress`} />
      <p className="muted small page-sub">{progress.done} of {progress.total} lessons done. Tick the lessons you want to learn to add them to your plan, and set a difficulty for each topic.</p>
      <input type="search" className="input search" placeholder="Search topics" aria-label="Search topics" value={query} onChange={(e) => setQuery(e.target.value)} />

      {topics.length === 0 ? (
        <section className="card"><EmptyState title="No topics found" text={`Nothing matches "${query}".`} /></section>
      ) : (
        <TopicList
          language={{ ...language, topics }}
          done={done}
          selected={selected}
          difficulties={difficulties}
          expandAll={text.length > 0}
          onToggleLesson={toggleLesson}
          onDifficulty={(key, value) => setDifficulties({ ...difficulties, [key]: value })}
        />
      )}
    </>
  );
}
