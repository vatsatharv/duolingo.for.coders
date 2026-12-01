import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { requestPasswordReset } from "../api";
import { Button, ErrorMessage, Field } from "../components/ui";
import { usePageTitle } from "../hooks";
import { isEmail } from "../utils";

export default function ForgotPassword() {
  usePageTitle("Reset password");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError("");
    if (!isEmail(email)) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await requestPasswordReset(email);
      setSent(true);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not send the email. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card auth-card stack">
      <h1 className="page-title">Reset your password</h1>
      {sent ? (
        <div className="stack" role="status">
          <p>If an account exists for {email}, we have sent a link to reset the password.</p>
          <Link to="/login">Back to log in</Link>
        </div>
      ) : (
        <>
          <p className="muted">Enter your email and we will send you a reset link.</p>
          {formError && <ErrorMessage message={formError} />}
          <form className="form" onSubmit={handleSubmit} noValidate>
            <Field id="email" label="Email" type="email" autoComplete="email" value={email} error={error} onChange={(e) => setEmail(e.target.value)} />
            <div className="button-row">
              <Button type="submit" block loading={busy}>Send reset link</Button>
            </div>
          </form>
          <p className="small"><Link to="/login">Back to log in</Link></p>
        </>
      )}
    </section>
  );
}
