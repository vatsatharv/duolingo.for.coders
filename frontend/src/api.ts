import { supabase } from "./supabaseClient";
import { checkQuiz, checkSolution } from "./utils";
import { defaultProfile, globalBoard, universityBoard } from "./data";
import { LeaderboardRow, ProfileData, Question, SubmitResult } from "./types";
import type {
  BackendCourse,
  BackendCourseWithChapters,
  BackendChapter,
  BackendLesson,
  BackendProblem,
  BackendUser,
  BackendUserProgress,
  BackendLessonCompleteResponse,
} from "./apiTypes";

// All backend calls go through this file.
//
// - If VITE_API_URL is set (see .env.example) every function calls the real REST API.
// - If it is not set, every function uses a local mock so the UI works without a backend.
//
// Authentication is handled by Supabase directly. Access tokens are retrieved from the
// current Supabase session and attached to API requests automatically.

const BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") ?? "";
const useMock = !BASE;

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const wait = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

// ---- Real API helper ----

async function request<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  // Get the current Supabase session token
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token;

  let response: Response;
  try {
    response = await fetch(`${BASE}${path}`, {
      method: options.method ?? "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new ApiError("Could not reach the server. Check your internet connection and try again.", 0);
  }

  if (response.status === 401 && token) {
    // Token expired or invalid: fire event so AuthProvider logs the user out
    window.dispatchEvent(new Event("redcap:unauthorized"));
  }
  if (!response.ok) {
    let message = "Something went wrong. Please try again.";
    try {
      const data = (await response.json()) as { message?: string };
      if (data.message) message = data.message;
    } catch { /* response had no JSON body */ }
    throw new ApiError(message, response.status);
  }
  return (response.status === 204 ? undefined : await response.json()) as T;
}

// ---- Mock helpers (used only when VITE_API_URL is not set) ----

const PROFILE_KEY = "redcap-profile";

function writeProfile(email: string, name: string, universityEmail: string, institutionCode: string) {
  let existing: Partial<ProfileData> = {};
  try { existing = JSON.parse(localStorage.getItem(PROFILE_KEY) ?? "{}") as Partial<ProfileData>; } catch { /* ignore */ }
  const verification = universityEmail || institutionCode ? "pending" : "none";
  const profile: ProfileData = { 
    ...defaultProfile, 
    ...existing, 
    name, 
    email, 
    universityEmail, 
    institutionCode, 
    verification 
  };
  try { localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)); } catch { /* storage unavailable */ }
}

// ---- Authentication ----

export async function requestPasswordReset(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  if (error) throw new Error(error.message);
}

// ---- User API ----

export async function getMe(): Promise<BackendUser> {
  if (!useMock) return request<BackendUser>("/users/me");
  await wait();
  throw new ApiError("Mock user data not implemented. Configure VITE_API_URL.", 501);
}

export async function getMyProgress(): Promise<BackendUserProgress> {
  if (!useMock) return request<BackendUserProgress>("/users/me/progress");
  await wait();
  return {
    totalXp: 0,
    completedLessons: 0,
    updatedAt: null,
    lessonCompletions: [],
  };
}

// ---- Learning API ----

export async function getCourses(): Promise<BackendCourse[]> {
  if (!useMock) return request<BackendCourse[]>("/courses");
  await wait();
  return [];
}

export async function getCourse(courseId: string): Promise<BackendCourseWithChapters> {
  if (!useMock) return request<BackendCourseWithChapters>(`/courses/${courseId}`);
  await wait();
  throw new ApiError("Course not found", 404);
}

export async function getCourseChapters(courseId: string): Promise<BackendChapter[]> {
  if (!useMock) return request<BackendChapter[]>(`/courses/${courseId}/chapters`);
  await wait();
  return [];
}

export async function getChapterLessons(chapterId: string): Promise<BackendLesson[]> {
  if (!useMock) return request<BackendLesson[]>(`/chapters/${chapterId}/lessons`);
  await wait();
  return [];
}

export async function getLesson(lessonId: string): Promise<BackendLesson> {
  if (!useMock) return request<BackendLesson>(`/lessons/${lessonId}`);
  await wait();
  throw new ApiError("Lesson not found", 404);
}

export async function getLessonProblems(lessonId: string): Promise<BackendProblem[]> {
  if (!useMock) return request<BackendProblem[]>(`/lessons/${lessonId}/problems`);
  await wait();
  return [];
}

export async function completeLesson(lessonId: string): Promise<BackendLessonCompleteResponse> {
  if (!useMock) return request<BackendLessonCompleteResponse>(`/lessons/${lessonId}/complete`, { method: "POST" });
  await wait(200);
  return {
    lessonId,
    completed: true,
    alreadyCompleted: false,
    awardedXp: 10,
  };
}

// ---- Coding and quizzes ----
// The backend must decide whether the answer is correct. The checks below are mock only.

export async function runCode(code: string, question: Question): Promise<SubmitResult> {
  if (!useMock) {
    return request<SubmitResult>("/submissions", { method: "POST", body: { questionId: question.id, languageId: question.languageId, code, run: true } });
  }
  await wait();
  return checkSolution(code, question, "run");
}

export async function submitSolution(code: string, question: Question): Promise<SubmitResult> {
  if (!useMock) {
    return request<SubmitResult>("/submissions", { method: "POST", body: { questionId: question.id, languageId: question.languageId, code } });
  }
  await wait();
  return checkSolution(code, question, "submit");
}

export async function checkQuizAnswer(question: Question, choice: number): Promise<SubmitResult> {
  if (!useMock) {
    return request<SubmitResult>("/submissions", { method: "POST", body: { questionId: question.id, answer: choice } });
  }
  await wait(250);
  return checkQuiz(question, choice);
}

// ---- Leaderboards (optional screen) ----

export async function getLeaderboard(scope: "global" | "university"): Promise<LeaderboardRow[]> {
  if (!useMock) return request<LeaderboardRow[]>(`/leaderboards/${scope}`);
  await wait(250);
  return scope === "global" ? globalBoard : universityBoard;
}

// ---- Mock-only: Profile management ----
// In the real app, profile data comes from the backend via /users/me

export function readProfile(): ProfileData {
  if (useMock) {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      return raw ? { ...defaultProfile, ...(JSON.parse(raw) as Partial<ProfileData>) } : defaultProfile;
    } catch {
      return defaultProfile;
    }
  }
  return defaultProfile;
}

export function saveProfile(profile: ProfileData) {
  if (useMock) {
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)); } catch { /* storage unavailable */ }
  }
}

// ---- Streak Tracking ----

export async function getStreak(): Promise<{ streak: number }> {
  return request<{ streak: number }>("/progress/streak");
}
