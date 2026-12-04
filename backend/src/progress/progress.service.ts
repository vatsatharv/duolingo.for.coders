import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthenticatedUser } from '../auth/auth.types';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class ProgressService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly users: UsersService,
    private readonly config: ConfigService,
  ) {}

  async completeLesson(authUser: AuthenticatedUser, lessonId: string) {
    const lesson = await this.prisma.lesson.findUnique({ where: { id: lessonId }, select: { id: true } });
    if (!lesson) throw new NotFoundException('Lesson not found');

    const user = await this.users.ensureLocalUser(authUser);
    const xp = this.config.get<number>('XP_PER_LESSON', 10);
    const reference = `lesson:${lessonId}`;

    try {
      await this.prisma.$transaction(async (tx) => {
        const progress = await tx.userProgress.upsert({
          where: { userId: user.id },
          create: { userId: user.id },
          update: {},
        });
        await tx.lessonCompletion.create({
          data: { userId: user.id, lessonId, progressId: progress.id },
        });
        await tx.userProgress.update({
          where: { id: progress.id },
          data: { completedLessons: { increment: 1 }, totalXp: { increment: xp } },
        });
        await tx.xpTransaction.create({
          data: { userId: user.id, amount: xp, reason: 'lesson_completion', reference },
        });
      });
      return { lessonId, completed: true, alreadyCompleted: false, awardedXp: xp };
    } catch (error) {
      if ((error as { code?: string }).code === 'P2002') {
        return { lessonId, completed: true, alreadyCompleted: true, awardedXp: 0 };
      }
      throw error;
    }
  }

  /**
   * Calculate current learning streak from lesson completions.
   * A streak counts consecutive days with at least one lesson completion,
   * ending today or yesterday.
   */
  async getStreak(authUser: AuthenticatedUser): Promise<{ streak: number }> {
    const user = await this.users.ensureLocalUser(authUser);

    // Get all lesson completion dates for the user
    const completions = await this.prisma.lessonCompletion.findMany({
      where: { userId: user.id },
      select: { completedAt: true },
      orderBy: { completedAt: 'desc' },
    });

    // Also include submissions for problem solving activity
    const submissions = await this.prisma.submission.findMany({
      where: { userId: user.id },
      select: { createdAt: true },
      orderBy: { createdAt: 'desc' },
    });

    // Combine all activity dates
    const allDates = [
      ...completions.map((c) => c.completedAt),
      ...submissions.map((s) => s.createdAt),
    ];

    const streak = this.calculateConsecutiveDays(allDates);
    return { streak };
  }

  /**
   * Calculate consecutive days with activity, ending today or yesterday.
   * Uses UTC dates to avoid timezone issues.
   */
  private calculateConsecutiveDays(dates: Date[]): number {
    if (dates.length === 0) return 0;

    // Convert dates to day keys (YYYY-MM-DD in UTC)
    const dayKey = (d: Date) => {
      const utc = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
      return utc.toISOString().split('T')[0];
    };

    const uniqueDays = new Set(dates.map(dayKey));
    const sortedDays = Array.from(uniqueDays).sort().reverse();

    if (sortedDays.length === 0) return 0;

    // Check if streak includes today or yesterday
    const today = new Date();
    const todayKey = dayKey(today);
    
    const yesterday = new Date(today);
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    const yesterdayKey = dayKey(yesterday);

    // Start counting from today or yesterday
    if (sortedDays[0] !== todayKey && sortedDays[0] !== yesterdayKey) {
      return 0;
    }

    // Count consecutive days
    let streak = 0;
    let currentDay = sortedDays[0];

    for (let i = 0; i < sortedDays.length; i++) {
      const expectedDay = new Date(today);
      expectedDay.setUTCDate(expectedDay.getUTCDate() - i);
      const expectedKey = dayKey(expectedDay);

      if (sortedDays.includes(expectedKey)) {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  }
}

