import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LearningService {
  constructor(private readonly prisma: PrismaService) {}

  listCourses() {
    return this.prisma.course.findMany({
      orderBy: { createdAt: 'asc' },
      select: { id: true, title: true, description: true, slug: true, createdAt: true },
    });
  }

  async getCourse(id: string) {
    const course = await this.prisma.course.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        description: true,
        slug: true,
        createdAt: true,
        chapters: {
          orderBy: { order: 'asc' },
          select: { id: true, title: true, order: true },
        },
      },
    });
    if (!course) throw new NotFoundException('Course not found');
    return course;
  }

  async listChapters(courseId: string) {
    const course = await this.prisma.course.findUnique({ where: { id: courseId }, select: { id: true } });
    if (!course) throw new NotFoundException('Course not found');
    return this.prisma.chapter.findMany({
      where: { courseId },
      orderBy: { order: 'asc' },
      select: { id: true, title: true, order: true, courseId: true },
    });
  }

  async listLessons(chapterId: string) {
    const chapter = await this.prisma.chapter.findUnique({ where: { id: chapterId }, select: { id: true } });
    if (!chapter) throw new NotFoundException('Chapter not found');
    return this.prisma.lesson.findMany({
      where: { chapterId },
      orderBy: { order: 'asc' },
      select: { id: true, title: true, content: true, order: true, chapterId: true },
    });
  }

  async getLesson(id: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id },
      select: { id: true, title: true, content: true, order: true, chapterId: true },
    });
    if (!lesson) throw new NotFoundException('Lesson not found');
    return lesson;
  }

  async listProblems(lessonId: string) {
    const lesson = await this.prisma.lesson.findUnique({ where: { id: lessonId }, select: { id: true } });
    if (!lesson) throw new NotFoundException('Lesson not found');
    return this.prisma.problem.findMany({
      where: { lessonId },
      orderBy: { id: 'asc' },
      select: { id: true, title: true, description: true, difficulty: true, lessonId: true },
    });
  }
}

