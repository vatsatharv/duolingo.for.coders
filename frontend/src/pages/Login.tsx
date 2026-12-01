import { FormEvent, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { Button, ErrorMessage, Field } from "../components/ui";
import { useAuth } from "../auth";
import { usePageTitle } from "../hooks";
import { isEmail } from "../utils";

export default function Login() {
  usePageTitle("Log in");
  const { session, login } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  if (session) return <Navigate to={from} replace />;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const next: { email?: string; password?: string } = {};
    if (!isEmail(email)) next.email = "Enter a valid email address.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    setFormError("");
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    try {
      await login(email, password);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not log in. Please try again.");
      setBusy(false);
    }
  }

  return (
    <section className="card auth-card stack">
      <h1 className="page-title">Log in</h1>
      <p className="muted">Welcome back. Log in to continue learning.</p>
      {formError && <ErrorMessage message={formError} />}
      <form className="form" onSubmit={handleSubmit} noValidate>
        <Field id="email" label="Email" type="email" autoComplete="email" value={email} error={errors.email} onChange={(e) => setEmail(e.target.value)} />
        <Field id="password" label="Password" type="password" autoComplete="current-password" value={password} error={errors.password} onChange={(e) => setPassword(e.target.value)} />
        <div className="button-row">
          <Button type="submit" block loading={busy}>{busy ? "Logging in…" : "Log in"}</Button>
        </div>
      </form>
      <div className="auth-links small">
        <Link to="/forgot-password">Forgot your password?</Link>
        <span>New here? <Link to="/register">Create an account</Link></span>
      </div>
    </section>
  );
}
