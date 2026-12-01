import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { ConfirmDialog } from "../components/Modal";
import { useToast } from "../components/Toast";
import { Badge, Button, Field } from "../components/ui";
import { languages } from "../data";
import { usePageTitle, useProfile } from "../hooks";
import { Difficulty, OutletContext, ProfileData, Theme, Verification } from "../types";
import { isEmail, PROGRESS_KEYS } from "../utils";

const verificationText: Record<Verification, { label: string; tone: "muted" | "neutral" | "success"; note: string }> = {
  none: { label: "Registered user", tone: "muted", note: "Add a university email or institution code to be verified as a university member." },
  pending: { label: "Verification pending", tone: "neutral", note: "We are checking your university details. This can take a little while." },
  verified: { label: "Verified university member", tone: "success", note: "Your university is verified." },
};

export default function Profile() {
  usePageTitle("Profile");
  const { theme, setTheme } = useOutletContext<OutletContext>();
  const [profile, setProfile] = useProfile();
  const [form, setForm] = useState<ProfileData>(profile);
  const [errors, setErrors] = useState<{ name?: string; email?: string; universityEmail?: string }>({});
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const notify = useToast();

  function update<K extends keyof ProfileData>(field: K, value: ProfileData[K]) {
    setForm({ ...form, [field]: value });
    setSaved(false);
  }

  function save() {
    const next: typeof errors = {};
    if (!form.name.trim()) next.name = "Enter your name.";
    if (!isEmail(form.email)) next.email = "Enter a valid email address.";
    if (form.universityEmail.trim() && !isEmail(form.universityEmail)) next.universityEmail = "Enter a valid email address, or leave this empty.";
    setErrors(next);
    if (Object.keys(next).length > 0) {
      setSaved(false);
      return;
    }
    // Setting a university email or code starts verification. The backend moves it on to "verified".
    const hasInstitution = Boolean(form.universityEmail.trim() || form.institutionCode.trim());
    const verification: Verification = form.verification === "verified" ? "verified" : hasInstitution ? "pending" : "none";
    setProfile({ ...form, name: form.name.trim(), verification });
    setForm({ ...form, name: form.name.trim(), verification });
    setSaved(true);
  }

  function resetProgress() {
    try {
      PROGRESS_KEYS.forEach((key) => localStorage.removeItem(key));
    } catch {
      notify("Could not reset your progress.", "error");
      setConfirmReset(false);
      return;
    }
    // A full reload makes every page start from the cleared data.
    window.location.assign("/dashboard");
  }

  const status = verificationText[form.verification];

  return (
    <>
      <h1 className="page-title">Profile</h1>
      <p className="muted page-sub">Your details and learning preferences.</p>

      <section className="card form">
        <Field id="name" label="Name" value={form.name} error={errors.name} onChange={(e) => update("name", e.target.value)} />
        <Field id="email" label="Email" type="email" value={form.email} error={errors.email} onChange={(e) => update("email", e.target.value)} />

        <label htmlFor="lang">Preferred language</label>
        <select id="lang" className="select" value={form.preferredLanguageId} onChange={(e) => update("preferredLanguageId", e.target.value)}>
          {languages.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>

        <label htmlFor="diff">Usual difficulty</label>
        <select id="diff" className="select" value={form.defaultDifficulty} onChange={(e) => update("defaultDifficulty", e.target.value as Difficulty)}>
          <option>Easy</option><option>Medium</option><option>Hard</option>
        </select>

        <label htmlFor="theme">Appearance</label>
        <select id="theme" className="select" value={theme} onChange={(e) => setTheme(e.target.value as Theme)}>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>

        <div className="button-row">
          <Button onClick={save}>Save changes</Button>
          {saved && <span className="text-success" role="status">Saved</span>}
        </div>
      </section>

      <section className="card form">
        <h3>University</h3>
        <p><Badge tone={status.tone}>{status.label}</Badge></p>
        <p className="small muted">{status.note}</p>
        <Field id="uni-email" label="University email" type="email" value={form.universityEmail} error={errors.universityEmail} onChange={(e) => update("universityEmail", e.target.value)} />
        <Field id="inst-code" label="Institution code" value={form.institutionCode} onChange={(e) => update("institutionCode", e.target.value)} />
        <div className="button-row">
          <Button onClick={save}>Save changes</Button>
        </div>
      </section>

      <section className="card stack">
        <h3>Reset my progress</h3>
        <p className="muted">Clears finished lessons, submissions, drafts and your lists. Your account details are kept.</p>
        <div className="button-row">
          <Button variant="danger" onClick={() => setConfirmReset(true)}>Reset my progress</Button>
        </div>
      </section>

      {confirmReset && (
        <ConfirmDialog
          title="Reset your progress?"
          message="This removes your finished lessons, submissions and saved code. It cannot be undone."
          confirmLabel="Yes, reset"
          onConfirm={resetProgress}
          onCancel={() => setConfirmReset(false)}
        />
      )}
    </>
  );
}
