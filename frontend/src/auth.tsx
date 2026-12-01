import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "./supabaseClient";
import { useToast } from "./components/Toast";
import { RegisterInput, Session } from "./types";

interface AuthValue {
  session: Session | null;
  login: (email: string, password: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const notify = useToast();

  // Initialize session from Supabase on mount
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: supabaseSession } }) => {
      if (supabaseSession) {
        setSession({
          token: supabaseSession.access_token,
          email: supabaseSession.user.email ?? "",
          name: supabaseSession.user.user_metadata?.name ?? supabaseSession.user.email ?? "User",
        });
      }
      setLoading(false);
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, supabaseSession) => {
      if (supabaseSession) {
        setSession({
          token: supabaseSession.access_token,
          email: supabaseSession.user.email ?? "",
          name: supabaseSession.user.user_metadata?.name ?? supabaseSession.user.email ?? "User",
        });
      } else {
        setSession(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // api.ts fires this event when the server answers 401 (for example, the token expired).
  useEffect(() => {
    const onExpired = () => {
      setSession(null);
      notify("Your session expired. Please log in again.", "error");
    };
    window.addEventListener("redcap:unauthorized", onExpired);
    return () => window.removeEventListener("redcap:unauthorized", onExpired);
  }, [notify]);

  const register = useCallback(async (input: RegisterInput) => {
    const { data, error } = await supabase.auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        data: {
          name: input.name,
          university_email: input.universityEmail,
          institution_code: input.institutionCode,
        },
      },
    });

    if (error) throw new Error(error.message);
    if (!data.session) {
      throw new Error("Registration successful, but no session was created. Please check your email for verification.");
    }

    setSession({
      token: data.session.access_token,
      email: data.session.user.email ?? "",
      name: data.session.user.user_metadata?.name ?? data.session.user.email ?? "User",
    });
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw new Error(error.message);
    if (!data.session) throw new Error("Login failed. No session created.");

    setSession({
      token: data.session.access_token,
      email: data.session.user.email ?? "",
      name: data.session.user.user_metadata?.name ?? data.session.user.email ?? "User",
    });
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
  }, []);

  const value = useMemo(() => ({ session, login, register, logout }), [session, login, register, logout]);

  // Show nothing while loading initial session
  if (loading) {
    return null;
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside <AuthProvider>.");
  return value;
}
