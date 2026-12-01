import { useEffect, useMemo, useState } from "react";
import { appName, tagline } from "./config";
import { defaultProfile, initialSubmissions } from "./data";
import { ProfileData, Submission } from "./types";

// Works like useState, but keeps the value in localStorage.
// Swap this for API calls when the backend is ready.
export function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? (JSON.parse(saved) as T) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage can be full or blocked (private mode). The app keeps working without saving.
    }
  }, [key, value]);

  return [value, setValue] as const;
}

// Profile with defaults filled in, so older saved profiles never miss a field.
export function useProfile() {
  const [stored, setStored] = useStored<ProfileData>("redcap-profile", defaultProfile);
  return [{ ...defaultProfile, ...stored }, setStored] as const;
}

// Submissions, always newest first.
export function useSubmissions() {
  const [raw, setRaw] = useStored<Submission[]>("redcap-submissions", initialSubmissions);
  const sorted = useMemo(() => [...raw].sort((a, b) => Date.parse(b.date) - Date.parse(a.date)), [raw]);
  return [sorted, setRaw] as const;
}

// Sets the browser tab title for the current page.
export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${appName}` : `${appName} · ${tagline}`;
  }, [title]);
}
