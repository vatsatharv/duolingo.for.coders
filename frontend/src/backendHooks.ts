import { useEffect, useState, useCallback } from "react";
import * as api from "./api";
import type {
  BackendCourse,
  BackendCourseWithChapters,
  BackendChapter,
  BackendLesson,
  BackendProblem,
  BackendUser,
  BackendUserProgress,
} from "./apiTypes";

// Hook to fetch data from backend with loading and error states

export function useBackendCourses() {
  const [courses, setCourses] = useState<BackendCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    
    api.getCourses()
      .then((data) => {
        if (!cancelled) {
          setCourses(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load courses");
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, []);

  return { courses, loading, error };
}

export function useBackendCourse(courseId: string | undefined) {
  const [course, setCourse] = useState<BackendCourseWithChapters | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!courseId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    
    api.getCourse(courseId)
      .then((data) => {
        if (!cancelled) {
          setCourse(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load course");
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, [courseId]);

  return { course, loading, error };
}

export function useBackendChapterLessons(chapterId: string | undefined) {
  const [lessons, setLessons] = useState<BackendLesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!chapterId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    
    api.getChapterLessons(chapterId)
      .then((data) => {
        if (!cancelled) {
          setLessons(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load lessons");
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, [chapterId]);

  return { lessons, loading, error };
}

export function useBackendLesson(lessonId: string | undefined) {
  const [lesson, setLesson] = useState<BackendLesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!lessonId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    
    api.getLesson(lessonId)
      .then((data) => {
        if (!cancelled) {
          setLesson(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load lesson");
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, [lessonId]);

  return { lesson, loading, error };
}

export function useBackendLessonProblems(lessonId: string | undefined) {
  const [problems, setProblems] = useState<BackendProblem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!lessonId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    
    api.getLessonProblems(lessonId)
      .then((data) => {
        if (!cancelled) {
          setProblems(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load problems");
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, [lessonId]);

  return { problems, loading, error };
}

export function useBackendUser() {
  const [user, setUser] = useState<BackendUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    
    api.getMe()
      .then((data) => {
        if (!cancelled) {
          setUser(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load user");
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, []);

  return { user, loading, error };
}

export function useBackendUserProgress() {
  const [progress, setProgress] = useState<BackendUserProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    
    api.getMyProgress()
      .then((data) => {
        if (!cancelled) {
          setProgress(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load progress");
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, []);

  return { progress, loading, error, refresh: () => {
    setLoading(true);
    api.getMyProgress().then(setProgress).finally(() => setLoading(false));
  }};
}

export function useBackendStreak() {
  const [streak, setStreak] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    
    api.getStreak()
      .then((data) => {
        if (!cancelled) {
          setStreak(data.streak);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load streak");
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, []);

  const refresh = useCallback(() => {
    setLoading(true);
    api.getStreak()
      .then((data) => setStreak(data.streak))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load streak"))
      .finally(() => setLoading(false));
  }, []);

  return { streak, loading, error, refresh };
}
