export type Theme = "light" | "dark";
export type Difficulty = "Easy" | "Medium" | "Hard";
export type Status = "Not started" | "In progress" | "Getting better";
export type QuestionKind = "coding" | "quiz";
export type Verification = "none" | "pending" | "verified";

export interface LessonContent {
  paragraphs: string[];
  code?: string;
  keyPoints: string[];
}

export interface Lesson {
  id: string; // "java/arrays/0"
  title: string;
}

export interface Topic {
  id: string;
  name: string;
  lessons: Lesson[];
}

export interface Language {
  id: string;
  name: string;
  blurb: string;
  monaco: string; // language id used by Monaco editor
  example: string; // small code sample shown in lessons
  topics: Topic[];
}

export interface LessonRef {
  languageId: string;
  topicId: string;
  lessonIndex: number;
}

export interface Question {
  id: string;
  title: string;
  description: string;
  languageId: string;
  topicId: string;
  difficulty: Difficulty;
  kind: QuestionKind;
  starter: string; // coding questions
  mustInclude: string[]; // mock check only. The backend runs real test cases.
  hint: string;
  options?: string[]; // quiz questions
  answerIndex?: number; // mock only. The backend decides the correct answer.
  previewHtml?: string; // CSS questions: markup the student's CSS is applied to
}

export interface Submission {
  id: string;
  questionId: string;
  title: string;
  languageId: string;
  topicId: string;
  difficulty: Difficulty;
  solved: boolean;
  attempts: number;
  timeSeconds: number;
  date: string; // ISO string
  code?: string;
}

export type SubmitStatus = "passed" | "wrong_answer" | "compile_error" | "runtime_error" | "timeout";

export interface TestResult {
  name: string;
  passed: boolean;
  hidden: boolean; // hidden tests only show pass or fail, never their contents
}

export interface SubmitResult {
  status: SubmitStatus;
  passed: boolean;
  output: string;
  feedback: string;
  tests: TestResult[];
  timeMs?: number;
}

export interface WorkItem {
  languageId: string;
  topicId: string;
  reason: string;
  manual: boolean;
}

export interface ProfileData {
  name: string;
  email: string;
  preferredLanguageId: string;
  defaultDifficulty: Difficulty;
  universityEmail: string;
  institutionCode: string;
  verification: Verification;
}

export interface Session {
  token: string;
  email: string;
  name: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  universityEmail?: string;
  institutionCode?: string;
}

export interface AppNotification {
  id: string;
  text: string;
}

export interface LeaderboardRow {
  name: string;
  xp: number;
}

export interface OutletContext {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}
