import { Suspense } from "react";
import { Link, Outlet } from "react-router-dom";
import Brand from "./Brand";
import Footer from "./Footer";
import ThemeToggle from "./ThemeToggle";
import { LinkButton, PageLoading } from "./ui";
import { useAuth } from "../auth";
import { Theme } from "../types";

interface Props {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

// Layout for pages anyone can open: landing, log in, sign up, 404.
export default function PublicLayout({ theme, setTheme }: Props) {
  const { session } = useAuth();
  return (
    <div className="app">
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="header">
        <Brand to={session ? "/dashboard" : "/"} />
        <div className="header-actions">
          <ThemeToggle theme={theme} onToggle={() => setTheme(theme === "light" ? "dark" : "light")} />
          {session ? (
            <LinkButton to="/dashboard" small>Go to dashboard</LinkButton>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">Log in</Link>
              <LinkButton to="/register" small>Sign up</LinkButton>
            </>
          )}
        </div>
      </header>
      <main id="main" className="public-main">
        <Suspense fallback={<PageLoading />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
