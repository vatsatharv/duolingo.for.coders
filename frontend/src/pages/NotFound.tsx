import { LinkButton } from "../components/ui";
import { useAuth } from "../auth";
import { usePageTitle } from "../hooks";

export default function NotFound() {
  usePageTitle("Page not found");
  const { session } = useAuth();
  return (
    <section className="card empty">
      <h1 className="page-title">Page not found</h1>
      <p className="muted">The page you are looking for does not exist or has moved.</p>
      <LinkButton to={session ? "/dashboard" : "/"}>{session ? "Go to dashboard" : "Go to home"}</LinkButton>
    </section>
  );
}
