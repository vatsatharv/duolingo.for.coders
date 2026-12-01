import { Navigate } from "react-router-dom";
import { BookOpen, ChartColumn, CodeXml } from "lucide-react";
import { Badge, LinkButton } from "../components/ui";
import { useAuth } from "../auth";
import { appName } from "../config";
import { languages } from "../data";
import { usePageTitle } from "../hooks";

const features = [
  { icon: BookOpen, title: "Short lessons", text: "Learn one idea at a time with clear explanations and small examples." },
  { icon: CodeXml, title: "Practise in your browser", text: "Write code in the editor, run it and get feedback straight away." },
  { icon: ChartColumn, title: "See your progress", text: "Track finished lessons, solved problems and topics to revisit." },
];

export default function Landing() {
  usePageTitle();
  const { session } = useAuth();
  if (session) return <Navigate to="/dashboard" replace />;

  return (
    <div className="landing">
      <section className="hero">
        <h1>Learn programming by writing code</h1>
        <p className="muted">{appName} gives you short lessons and hands-on practice in the languages students use most. No setup needed.</p>
        <div className="button-row">
          <LinkButton to="/register">Create a free account</LinkButton>
          <LinkButton to="/login" variant="secondary">Log in</LinkButton>
        </div>
      </section>

      <div className="grid-3">
        {features.map(({ icon: Icon, title, text }) => (
          <section key={title} className="card stack">
            <Icon size={22} aria-hidden="true" />
            <h3>{title}</h3>
            <p className="muted">{text}</p>
          </section>
        ))}
      </div>

      <section className="card stack">
        <h2 className="section-title">Languages you can learn</h2>
        <div className="badges">
          {languages.map((l) => <Badge key={l.id}>{l.name}</Badge>)}
        </div>
      </section>

      <section className="card stack">
        <h2 className="section-title">How it works</h2>
        <ol className="steps">
          <li>Create an account.</li>
          <li>Choose a language and open your first lesson.</li>
          <li>Practise with quizzes and coding questions.</li>
          <li>Review the topics that need more work.</li>
        </ol>
      </section>
    </div>
  );
}
