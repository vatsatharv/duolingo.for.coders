import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { Difficulty, Language } from "../types";
import { topicProgress } from "../utils";

interface Props {
  language: Language;
  done: string[];
  selected: string[];
  difficulties: Record<string, Difficulty>;
  expandAll?: boolean;
  onToggleLesson: (lessonId: string) => void;
  onDifficulty: (topicKey: string, value: Difficulty) => void;
}

export default function TopicList({ language, done, selected, difficulties, expandAll, onToggleLesson, onDifficulty }: Props) {
  return (
    <div className="stack">
      {language.topics.map((topic, topicIndex) => {
        const topicKey = `${language.id}/${topic.id}`;
        const difficulty = difficulties[topicKey] ?? "Easy";
        return (
          <details key={topic.id} className="card topic" open={topicIndex === 0 || expandAll}>
            <summary>
              <span className="topic-name">{topic.name}</span>
              <span className="small muted">{topicProgress(topic, done)} of {topic.lessons.length} done</span>
            </summary>

            <div className="topic-controls">
              <label className="small muted" htmlFor={`diff-${topic.id}`}>Difficulty for this topic</label>
              <select id={`diff-${topic.id}`} className="select" value={difficulty} onChange={(e) => onDifficulty(topicKey, e.target.value as Difficulty)}>
                <option>Easy</option>
                <option>Medium</option>
                <option>Hard</option>
              </select>
              <Link className="btn btn-secondary btn-sm" to={`/practice?language=${language.id}&topic=${topic.id}&difficulty=${difficulty}`}>
                Practise
              </Link>
            </div>

            <ul className="lesson-list">
              {topic.lessons.map((lesson, i) => (
                <li key={lesson.id}>
                  <label className="check">
                    <input type="checkbox" checked={selected.includes(lesson.id)} onChange={() => onToggleLesson(lesson.id)} />
                    <span className="sr-only">Add {lesson.title} to my plan</span>
                  </label>
                  <Link to={`/learn/${language.id}/${topic.id}/${i}`} className="lesson-link">{lesson.title}</Link>
                  {done.includes(lesson.id) && <span className="done-mark"><Check size={16} /> Done</span>}
                </li>
              ))}
            </ul>
          </details>
        );
      })}
    </div>
  );
}
