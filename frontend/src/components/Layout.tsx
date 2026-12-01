import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import Footer from "./Footer";
import Header from "./Header";
import Sidebar from "./Sidebar";
import { PageLoading } from "./ui";
import { OutletContext, Theme } from "../types";

interface Props {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

// Layout for logged-in pages: header, sidebar, page, footer.
export default function Layout({ theme, setTheme }: Props) {
  const context: OutletContext = { theme, setTheme };
  return (
    <div className="app">
      <a className="skip-link" href="#main">Skip to content</a>
      <Header theme={theme} onToggleTheme={() => setTheme(theme === "light" ? "dark" : "light")} />
      <div className="shell">
        <Sidebar />
        <main id="main" className="main">
          <Suspense fallback={<PageLoading />}>
            <Outlet context={context} />
          </Suspense>
        </main>
      </div>
      <Footer />
    </div>
  );
}
