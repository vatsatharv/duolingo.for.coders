import { FormEvent, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Button, ErrorMessage, Field } from "../components/ui";
import { useAuth } from "../auth";
import { usePageTitle } from "../hooks";
import { isEmail } from "../utils";

interface Errors {
  name?: string;
  email?: string;
  password?: string;
  confirm?: string;
  universityEmail?: string;
}

export default function Register() {
  usePageTitle("Create account");
  const { session, register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [universityEmail, setUniversityEmail] = useState("");
  const [institutionCode, setInstitutionCode] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  if (session) return <Navigate to="/dashboard" replace />;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const next: Errors = {};
    if (!name.trim()) next.name = "Enter your name.";
    if (!isEmail(email)) next.email = "Enter a valid email address.";
    if (password.length < 8) next.password = "Use at least 8 characters.";
    if (confirm !== password) next.confirm = "The passwords do not match.";
    if (universityEmail.trim() && !isEmail(universityEmail)) next.universityEmail = "Enter a valid email address, or leave this empty.";
    setErrors(next);
    setFormError("");
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    try {
      await register({ name, email, password, universityEmail, institutionCode });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not create your account. Please try again.");
      setBusy(false);
    }
  }

  return (
    <section className="card auth-card stack">
      <h1 className="page-title">Create your account</h1>
      <p className="muted">It is free and takes a minute.</p>
      {formError && <ErrorMessage message={formError} />}
      <form className="form" onSubmit={handleSubmit} noValidate>
        <Field id="name" label="Name" autoComplete="name" value={name} error={errors.name} onChange={(e) => setName(e.target.value)} />
        <Field id="email" label="Email" type="email" autoComplete="email" value={email} error={errors.email} onChange={(e) => setEmail(e.target.value)} />
        <Field id="password" label="Password" type="password" autoComplete="new-password" hint="At least 8 characters." value={password} error={errors.password} onChange={(e) => setPassword(e.target.value)} />
        <Field id="confirm" label="Confirm password" type="password" autoComplete="new-password" value={confirm} error={errors.confirm} onChange={(e) => setConfirm(e.target.value)} />
        <Field id="university-email" label="University email (optional)" type="email" hint="Used to verify that you belong to your university." value={universityEmail} error={errors.universityEmail} onChange={(e) => setUniversityEmail(e.target.value)} />
        <Field id="institution-code" label="Institution code (optional)" hint="If your university gave you a code, enter it here." value={institutionCode} onChange={(e) => setInstitutionCode(e.target.value)} />
        <div className="button-row">
          <Button type="submit" block loading={busy}>{busy ? "Creating account…" : "Create account"}</Button>
        </div>
      </form>
      <p className="small">Already have an account? <Link to="/login">Log in</Link></p>
    </section>
  );
}
