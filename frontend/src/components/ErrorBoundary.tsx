import { Component, ReactNode } from "react";
import { Button } from "./ui";

interface State { hasError: boolean }

// Shows a friendly page instead of a blank screen if something crashes while rendering.
export default class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error(error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="app">
        <section className="card empty" role="alert" style={{ marginTop: 48 }}>
          <h1 className="page-title">Something went wrong</h1>
          <p className="muted">The page could not be shown. Reload to try again.</p>
          <Button onClick={() => window.location.assign("/")}>Reload</Button>
        </section>
      </div>
    );
  }
}
