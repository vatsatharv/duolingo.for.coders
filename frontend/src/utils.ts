import { lessonContent } from "./content";
import { languages, questions } from "./data";
import {
  Language, LessonContent, LessonRef, Question, Submission, SubmitResult, TestResult, Topic, WorkItem,
} from "./types";

export const findLanguage = (id: string) => languages.find((l) => l.id === id);
export const findTopic = (lang: Language, topicId: string) => lang.topics.find((t) => t.id === topicId);
export const lessonPath = (ref: LessonRef) => `/learn/${ref.languageId}/${ref.topicId}/${ref.lessonIndex}`;

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export const average = (nums: number[]) =>
  nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;

export function formatTime(seconds: number) {
  if (seconds < 60) return `${Math.round(seconds)}s`;
  return `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s`;
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export function languageProgress(lang: Language, done: string[]) {
  const ids = lang.topics.flatMap((t) => t.lessons.map((l) => l.id));
  const count = ids.filter((id) => done.includes(id)).length;
  return { done: count, total: ids.length, percent: ids.length ? Math.round((count / ids.length) * 100) : 0 };
}

export function topicProgress(topic: Topic, done: string[]) {
  return topic.lessons.filter((l) => done.includes(l.id)).length;
}

// Next lessons the student has not completed yet, in order.
export function nextLessons(lang: Language, done: string[], count: number) {
  const list: { ref: LessonRef; title: string; topicName: string }[] = [];
  for (const topic of lang.topics) {
    topic.lessons.forEach((lesson, i) => {
      if (!done.includes(lesson.id)) {
        list.push({ ref: { languageId: lang.id, topicId: topic.id, lessonIndex: i }, title: lesson.title, topicName: topic.name });
      }
    });
  }
  return list.slice(0, count);
}

export function resolveLesson(ref: LessonRef) {
  const language = findLanguage(ref.languageId);
  const topic = language && findTopic(language, ref.topicId);
  const lesson = topic?.lessons[ref.lessonIndex];
  if (!language || !topic || !lesson) return undefined;
  return { language, topic, lesson };
}

// "java/arrays/2" -> { languageId: "java", topicId: "arrays", lessonIndex: 2 }
export function refFromLessonId(id: string): LessonRef {
  const [languageId = "", topicId = "", index = "0"] = id.split("/");
  return { languageId, topicId, lessonIndex: Number(index) };
}

// Every lesson of a language in reading order. Used for Previous / Next buttons.
export function lessonSequence(lang: Language): LessonRef[] {
  return lang.topics.flatMap((topic) =>
    topic.lessons.map((_, i): LessonRef => ({ languageId: lang.id, topicId: topic.id, lessonIndex: i }))
  );
}

export function adjacentLessons(ref: LessonRef): { prev?: LessonRef; next?: LessonRef } {
  const language = findLanguage(ref.languageId);
  if (!language) return {};
  const list = lessonSequence(language);
  const at = list.findIndex((r) => r.topicId === ref.topicId && r.lessonIndex === ref.lessonIndex);
  if (at === -1) return {};
  return { prev: list[at - 1], next: list[at + 1] };
}

// Written text if we have it, otherwise generated placeholder text.
export function getLessonContent(language: Language, topic: Topic, lessonIndex: number): { content: LessonContent; placeholder: boolean } {
  const lesson = topic.lessons[lessonIndex];
  const written = lesson && lessonContent[lesson.id];
  if (written) return { content: written, placeholder: false };

  const name = topic.name.toLowerCase();
  const byKind: string[][] = [
    [`This lesson introduces ${name} in ${language.name}. Read the idea first, then study the example.`, "Try changing the example yourself to see how the result changes."],
    [`Here we look at ${name} in ${language.name} through small worked examples.`, "Follow each step slowly and predict the result before you run it."],
    [`Beginners often trip up on a few things when learning ${name}. Knowing them early saves time.`, "When something breaks, read the error message and check the line it points to."],
  ];
  return {
    placeholder: true,
    content: {
      paragraphs: byKind[lessonIndex] ?? byKind[0],
      code: language.example,
      keyPoints: ["Start with the smallest working example.", "Change one thing at a time.", "Use Practice to check what you learned."],
    },
  };
}

export const questionsForTopic = (languageId: string, topicId: string): Question[] =>
  questions.filter((q) => q.languageId === languageId && q.topicId === topicId);

// Placeholder check. The real version runs the code on the backend (never decide this in the browser).
export function checkSolution(code: string, q: Question, mode: "run" | "submit" = "submit"): SubmitResult {
  if (code.trim() === q.starter.trim()) {
    return { status: "wrong_answer", passed: false, output: "No changes found.", feedback: "Write your solution in the editor, then try again.", tests: [], timeMs: 0 };
  }
  const lower = code.toLowerCase();
  const tests: TestResult[] = q.mustInclude.map((word) => ({
    name: `Uses "${word}"`,
    passed: lower.includes(word.toLowerCase()),
    hidden: false,
  }));
  const visiblePass = tests.every((t) => t.passed);
  tests.push({ name: "Hidden tests", passed: visiblePass, hidden: true });

  if (!visiblePass) {
    const missing = q.mustInclude.filter((word) => !lower.includes(word.toLowerCase()));
    return {
      status: "wrong_answer",
      passed: false,
      output: "Test 1 failed.",
      feedback: `Your answer does not use ${missing.map((m) => `"${m}"`).join(", ")} yet. ${q.hint}`,
      tests,
      timeMs: 12,
    };
  }
  return {
    status: "passed",
    passed: true,
    output: mode === "run" ? "Ran without errors. All visible tests passed." : "All tests passed.",
    feedback: mode === "run" ? "Looks good. Submit when you are ready." : "Nice work. Try another question or a harder one.",
    tests,
    timeMs: 12,
  };
}

export function checkQuiz(q: Question, choice: number): SubmitResult {
  const passed = choice === q.answerIndex;
  return {
    status: passed ? "passed" : "wrong_answer",
    passed,
    output: passed ? "Correct." : "Not correct.",
    feedback: passed ? "Nice work. Try another question." : `Have another look. ${q.hint}`,
    tests: [],
  };
}

// What the live preview shows for HTML and CSS questions.
export function buildPreview(languageId: string, code: string, q: Question) {
  if (languageId === "css") return `<style>${code}</style>${q.previewHtml ?? "<p>Your styles apply here.</p>"}`;
  return code;
}

// Topics where the student has several unsuccessful submissions or needs many attempts.
export function findAutoItems(subs: Submission[]): WorkItem[] {
  const groups = new Map<string, Submission[]>();
  subs.forEach((s) => {
    const key = `${s.languageId}/${s.topicId}`;
    groups.set(key, [...(groups.get(key) ?? []), s]);
  });

  const items: WorkItem[] = [];
  groups.forEach((list, key) => {
    const [languageId, topicId] = key.split("/");
    const failed = list.filter((s) => !s.solved).length;
    const avgAttempts = average(list.map((s) => s.attempts));
    if (failed >= 2) {
      items.push({ languageId, topicId, manual: false, reason: `${failed} of ${list.length} submissions here were not successful.` });
    } else if (avgAttempts >= 3) {
      items.push({ languageId, topicId, manual: false, reason: `Questions here took about ${avgAttempts.toFixed(1)} attempts on average.` });
    }
  });
  return items;
}

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

// Number of days in a row (ending today or yesterday) with at least one submission.
export function streakFromSubmissions(subs: Submission[], today: Date = new Date()): number {
  const days = new Set(subs.map((s) => dayKey(new Date(s.date))));
  const d = new Date(today);
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let count = 0;
  while (days.has(dayKey(d))) {
    count += 1;
    d.setDate(d.getDate() - 1);
  }
  return count;
}

// Submissions per day for the last 7 days, oldest first.
export function weeklyActivity(subs: Submission[], today: Date = new Date()) {
  const result: { label: string; count: number }[] = [];
  for (let back = 6; back >= 0; back--) {
    const d = new Date(today);
    d.setDate(d.getDate() - back);
    const key = dayKey(d);
    result.push({
      label: d.toLocaleDateString("en-IN", { weekday: "short" }),
      count: subs.filter((s) => dayKey(new Date(s.date)) === key).length,
    });
  }
  return result;
}

// Display-only estimates for the optional XP screens. The backend owns real XP and levels.
export const estimateXp = (lessonsDone: number, problemsSolved: number) => lessonsDone * 10 + problemsSolved * 20;
export const levelFor = (xp: number) => Math.floor(xp / 100) + 1;

// Everything the "Reset my progress" button clears. Profile and theme are kept.
export const PROGRESS_KEYS = [
  "redcap-done", "redcap-recent", "redcap-selected", "redcap-difficulty", "redcap-manual",
  "redcap-status", "redcap-dismissed", "redcap-submissions", "redcap-drafts", "redcap-attempts",
];
