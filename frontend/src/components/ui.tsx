import { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { Link, LinkProps } from "react-router-dom";
import { Difficulty } from "../types";

// Small building blocks used across pages. They only wrap the CSS classes in App.css.

type Variant = "primary" | "secondary" | "danger";

const buttonClass = (variant: Variant, small?: boolean, block?: boolean, extra?: string) =>
  ["btn", `btn-${variant}`, small ? "btn-sm" : "", block ? "btn-block" : "", extra ?? ""].filter(Boolean).join(" ");

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  small?: boolean;
  block?: boolean;
  loading?: boolean;
}

export function Button({ variant = "primary", small, block, loading, disabled, className, children, ...rest }: ButtonProps) {
  return (
    <button className={buttonClass(variant, small, block, className)} disabled={disabled || loading} {...rest}>
      {loading && <Spinner small />}
      {children}
    </button>
  );
}

interface LinkButtonProps extends LinkProps {
  variant?: Variant;
  small?: boolean;
  block?: boolean;
}

export function LinkButton({ variant = "primary", small, block, className, ...rest }: LinkButtonProps) {
  return <Link className={buttonClass(variant, small, block, className)} {...rest} />;
}

export function Badge({ tone = "neutral", children }: { tone?: "neutral" | "success" | "error" | "muted"; children: ReactNode }) {
  return <span className={tone === "neutral" ? "badge" : `badge badge-${tone}`}>{children}</span>;
}

export function DifficultyBadge({ level }: { level: Difficulty }) {
  const tone = level === "Easy" ? "success" : level === "Hard" ? "error" : "neutral";
  return <Badge tone={tone}>{level}</Badge>;
}

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
}

// Label + input + hint + error message, wired together for screen readers.
export function Field({ id, label, error, hint, ...inputProps }: FieldProps) {
  const describedBy = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} className="input" aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...inputProps} />
      {hint && <p id={`${id}-hint`} className="small muted">{hint}</p>}
      {error && <p id={`${id}-error`} className="field-error" role="alert">{error}</p>}
    </div>
  );
}

export function Spinner({ small }: { small?: boolean }) {
  return <span className={small ? "spinner spinner-sm" : "spinner"} role="status" aria-label="Loading" />;
}

export function PageLoading() {
  return (
    <div className="empty" aria-busy="true">
      <Spinner />
      <p className="muted">Loading…</p>
    </div>
  );
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      {text && <p className="muted">{text}</p>}
      {action}
    </div>
  );
}

export function ErrorMessage({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <section className="card result result-bad" role="alert">
      <h3>Something went wrong</h3>
      <p>{message}</p>
      {onRetry && <div className="button-row"><Button variant="secondary" small onClick={onRetry}>Try again</Button></div>}
    </section>
  );
}
