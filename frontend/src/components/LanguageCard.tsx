import { Link } from "react-router-dom";
import ProgressBar from "./ProgressBar";
import { Language } from "../types";
import { languageProgress } from "../utils";

export default function LanguageCard({ language, done }: { language: Language; done: string[] }) {
  const progress = languageProgress(language, done);
  return (
    <Link to={`/learning-path/${language.id}`} className="card language-card">
      <h3>{language.name}</h3>
      <p className="muted">{language.blurb}</p>
      <ProgressBar percent={progress.percent} />
      <p className="small muted">{progress.done} of {progress.total} lessons done</p>
    </Link>
  );
}
