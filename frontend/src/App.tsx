import { lazy, useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth";
import ErrorBoundary from "./components/ErrorBoundary";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicLayout from "./components/PublicLayout";
import ScrollToTop from "./components/ScrollToTop";
import { ToastProvider } from "./components/Toast";
import { features } from "./config";
import { useStored } from "./hooks";
import { useSyncProgress } from "./syncHooks";
import { Theme } from "./types";
import "./App.css";

// Each page is loaded when it is first opened, which keeps the first download small.
const Landing = lazy(() => import("./pages/Landing"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const LearningPath = lazy(() => import("./pages/LearningPath"));
const LessonPage = lazy(() => import("./pages/LessonPage"));
const Practice = lazy(() => import("./pages/Practice"));
const Performance = lazy(() => import("./pages/Performance"));
const ThingsToWorkOn = lazy(() => import("./pages/ThingsToWorkOn"));
const Profile = lazy(() => import("./pages/Profile"));
const Leaderboard = lazy(() => import("./pages/Leaderboard"));
const Quests = lazy(() => import("./pages/Quests"));
const Courses = lazy(() => import("./pages/Courses"));
const CourseDetail = lazy(() => import("./pages/CourseDetail"));
const BackendLessonPage = lazy(() => import("./pages/BackendLessonPage"));

// First visit follows the computer's light or dark setting. After that the saved choice wins.
function systemTheme(): Theme {
  try {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  } catch {
    return "light";
  }
}

export default function App() {
  const [theme, setTheme] = useStored<Theme>("redcap-theme", systemTheme());
  
  // Sync progress from backend on load
  useSyncProgress();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <ToastProvider>
      <AuthProvider>
        <ErrorBoundary>
          <ScrollToTop />
          <Routes>
            <Route element={<PublicLayout theme={theme} setTheme={setTheme} />}>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="*" element={<NotFound />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route element={<Layout theme={theme} setTheme={setTheme} />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/courses" element={<Courses />} />
                <Route path="/courses/:courseId" element={<CourseDetail />} />
                <Route path="/backend-lesson/:lessonId" element={<BackendLessonPage />} />
                <Route path="/learning-path" element={<LearningPath />} />
                <Route path="/learning-path/:languageId" element={<LearningPath />} />
                <Route path="/learn/:languageId/:topicId/:lessonIndex" element={<LessonPage />} />
                <Route path="/practice" element={<Practice />} />
                <Route path="/performance" element={<Performance />} />
                <Route path="/things-to-work-on" element={<ThingsToWorkOn />} />
                <Route path="/profile" element={<Profile />} />
                {features.gamification && <Route path="/leaderboard" element={<Leaderboard />} />}
                {features.gamification && <Route path="/quests" element={<Quests />} />}
              </Route>
            </Route>
          </Routes>
        </ErrorBoundary>
      </AuthProvider>
    </ToastProvider>
  );
}
