import { Link } from "react-router-dom";
import { Button } from "./ui";
import { Status, WorkItem } from "../types";
import { findLanguage, findTopic, lessonPath, questionsForTopic } from "../utils";

interface Props {
  item: WorkItem;
  status: Status;
  done: string[];
  onStatus: (value: Status) => void;
  onRemove: () => void;
}

export default function ImprovementCard({ item, status, done, onStatus, onRemove }: Props) {
  const language = findLanguage(item.languageId);
  const topic = language && findTopic(language, item.topicId);
  if (!language || !topic) return null;

  const firstOpen = topic.lessons.findIndex((l) => !done.includes(l.id));
  const allDone = firstOpen === -1;
  const lessonIndex = allDone ? 0 : firstOpen;
  const practice = questionsForTopic(item.languageId, item.topicId).slice(0, 2);

  return (
    <article className="card">
      <div className="card-top">
        <div>
          <h3>{topic.name}</h3>
          <p className="muted small">{language.name} · {item.manual ? "Added by you" : "Found from your practice"}</p>
        </div>
        <select className="select" value={status} onChange={(e) => onStatus(e.target.value as Status)} aria-label={`Status for ${topic.name}`}>
          <option>Not started</option>
          <option>In progress</option>
          <option>Getting better</option>
        </select>
      </div>

      <p>{item.reason}</p>

      <div className="suggestions">
        <p className="small muted">{allDone ? "Review a lesson" : "Recommended lesson"}</p>
        <Link to={lessonPath({ languageId: language.id, topicId: topic.id, lessonIndex })}>{topic.name}: {topic.lessons[lessonIndex].title}</Link>

        <p className="small muted">Suggested practice</p>
        {practice.length > 0 ? (
          practice.map((q) => (
            <Link key={q.id} to={`/practice?language=${language.id}&topic=${topic.id}&question=${q.id}`}>{q.title} ({q.difficulty})</Link>
          ))
        ) : (
          <span className="muted">No questions for this topic yet.</span>
        )}
      </div>

      <Button variant="secondary" small onClick={onRemove}>{item.manual ? "Remove from my list" : "Dismiss"}</Button>
    </article>
  );
}
