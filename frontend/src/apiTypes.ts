// Backend API response types
// These match the NestJS backend DTOs and Prisma models

export interface BackendCourse {
  id: string;
  title: string;
  description: string | null;
  slug: string;
  createdAt: string;
}

export interface BackendChapter {
  id: string;
  title: string;
  order: number;
  courseId: string;
}

export interface BackendLesson {
  id: string;
  title: string;
  content: string | null;
  order: number;
  chapterId: string;
}

export interface BackendProblem {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  lessonId: string;
}

export interface BackendCourseWithChapters extends BackendCourse {
  chapters: BackendChapter[];
}

export interface BackendUser {
  id: string;
  authUserId: string;
  email: string;
  username: string;
  displayName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BackendLessonCompletion {
  lessonId: string;
  completedAt: string;
}

export interface BackendUserProgress {
  totalXp: number;
  completedLessons: number;
  updatedAt: string | null;
  lessonCompletions: BackendLessonCompletion[];
}

export interface BackendLessonCompleteResponse {
  lessonId: string;
  completed: true;
  alreadyCompleted: boolean;
  awardedXp: number;
}
