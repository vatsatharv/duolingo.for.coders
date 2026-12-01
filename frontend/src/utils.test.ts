import { describe, expect, it } from "vitest";
import { languages, questions } from "./data";
import { Submission } from "./types";
import {
  adjacentLessons, checkQuiz, checkSolution, findAutoItems, getLessonContent, isEmail,
  languageProgress, refFromLessonId, streakFromSubmissions,
} from "./utils";

const sub = (over: Partial<Submission>): Submission => ({
  id: "x", questionId: "q1", title: "T", languageId: "java", topicId: "arrays", difficulty: "Easy",
  solved: true, attempts: 1, timeSeconds: 60, date: "2026-11-08T09:00:00", ...over,
});

describe("question data", () => {
  it("points every question at a real topic", () => {
    for (const q of questions) {
      const lang = languages.find((l) => l.id === q.languageId);
      expect(lang, `${q.id} language`).toBeDefined();
      expect(lang!.topics.some((t) => t.id === q.topicId), `${q.id} topic`).toBe(true);
    }
  });

  it("has an Easy question for every language", () => {
    for (const l of languages) {
      expect(questions.some((q) => q.languageId === l.id && q.difficulty === "Easy"), l.id).toBe(true);
    }
  });

  it("uses unique ids and valid quiz answers", () => {
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
    for (const q of questions.filter((x) => x.kind === "quiz")) {
      expect(q.options && q.answerIndex !== undefined && q.answerIndex < q.options.length, q.id).toBe(true);
    }
  });
});

describe("checkSolution (mock)", () => {
  const sql = questions.find((q) => q.id === "q6")!;

  it("rejects the untouched starter code", () => {
    const result = checkSolution(sql.starter, sql);
    expect(result.passed).toBe(false);
    expect(result.output).toMatch(/no changes/i);
  });

  it("ignores letter case, so lowercase SQL passes", () => {
    const result = checkSolution("select name from students where city = 'Cuttack';", sql);
    expect(result.passed).toBe(true);
    expect(result.status).toBe("passed");
  });

  it("lists failed tests and a hint when something is missing", () => {
    const result = checkSolution("select name from students;", sql);
    expect(result.passed).toBe(false);
    expect(result.tests.some((t) => !t.passed)).toBe(true);
    expect(result.feedback).toContain(sql.hint);
  });

  it("marks hidden tests as hidden", () => {
    const result = checkSolution("select name from students where city = 'Cuttack';", sql);
    expect(result.tests.find((t) => t.hidden)).toBeDefined();
  });
});

describe("checkQuiz (mock)", () => {
  const quiz = questions.find((q) => q.id === "qz1")!;
  it("accepts the right choice and rejects a wrong one", () => {
    expect(checkQuiz(quiz, quiz.answerIndex!).passed).toBe(true);
    expect(checkQuiz(quiz, 1).passed).toBe(false);
  });
});

describe("lessons", () => {
  it("finds previous and next lessons", () => {
    const first = adjacentLessons({ languageId: "python", topicId: "introduction-to-python", lessonIndex: 0 });
    expect(first.prev).toBeUndefined();
    expect(first.next).toEqual({ languageId: "python", topicId: "introduction-to-python", lessonIndex: 1 });

    const last = adjacentLessons({ languageId: "python", topicId: "file-handling", lessonIndex: 2 });
    expect(last.next).toBeUndefined();
    expect(last.prev).toBeDefined();
  });

  it("reads a lesson id back into a reference", () => {
    expect(refFromLessonId("java/arrays/2")).toEqual({ languageId: "java", topicId: "arrays", lessonIndex: 2 });
  });

  it("uses written text when it exists and a placeholder otherwise", () => {
    const python = languages.find((l) => l.id === "python")!;
    expect(getLessonContent(python, python.topics[0], 0).placeholder).toBe(false);
    const java = languages.find((l) => l.id === "java")!;
    expect(getLessonContent(java, java.topics[0], 0).placeholder).toBe(true);
  });

  it("counts progress without dividing by zero", () => {
    const java = languages.find((l) => l.id === "java")!;
    expect(languageProgress(java, []).percent).toBe(0);
    expect(languageProgress(java, [java.topics[0].lessons[0].id]).done).toBe(1);
  });
});

describe("streaks and suggestions", () => {
  const today = new Date(2026, 10, 8, 12, 0, 0);

  it("counts consecutive days ending today", () => {
    const subs = [sub({ date: "2026-11-08T09:00:00" }), sub({ date: "2026-11-07T09:00:00" })];
    expect(streakFromSubmissions(subs, today)).toBe(2);
  });

  it("stops at a gap and returns 0 with no activity", () => {
    expect(streakFromSubmissions([sub({ date: "2026-11-08T09:00:00" }), sub({ date: "2026-11-06T09:00:00" })], today)).toBe(1);
    expect(streakFromSubmissions([], today)).toBe(0);
  });

  it("suggests topics with repeated failures", () => {
    const items = findAutoItems([sub({ solved: false }), sub({ solved: false, id: "y" })]);
    expect(items).toHaveLength(1);
    expect(items[0].topicId).toBe("arrays");
  });
});

describe("isEmail", () => {
  it("accepts normal addresses and rejects broken ones", () => {
    expect(isEmail("asha@kiit.ac.in")).toBe(true);
    expect(isEmail("asha@kiit")).toBe(false);
    expect(isEmail("not an email")).toBe(false);
  });
});
