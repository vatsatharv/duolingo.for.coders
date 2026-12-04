import { Injectable } from '@nestjs/common';
import { AuthenticatedUser } from '../auth/auth.types';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async ensureLocalUser(authUser: AuthenticatedUser) {
    const metadata = (authUser.claims.user_metadata ?? {}) as Record<string, unknown>;
    const email = authUser.email ?? `${authUser.id}@supabase.local`;
    const username = `user_${authUser.id.replace(/[^a-zA-Z0-9_]/g, '').slice(0, 40)}`;
    const displayName =
      typeof metadata.display_name === 'string'
        ? metadata.display_name
        : typeof metadata.name === 'string'
          ? metadata.name
          : undefined;

    return this.prisma.user.upsert({
      where: { authUserId: authUser.id },
      create: { authUserId: authUser.id, email, username, displayName },
      update: { email, ...(displayName ? { displayName } : {}) },
      select: {
        id: true,
        authUserId: true,
        email: true,
        username: true,
        displayName: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async getMe(authUser: AuthenticatedUser) {
    return this.ensureLocalUser(authUser);
  }

  async getProgress(authUser: AuthenticatedUser) {
    const user = await this.ensureLocalUser(authUser);
    const progress = await this.prisma.userProgress.findUnique({
      where: { userId: user.id },
      select: {
        totalXp: true,
        completedLessons: true,
        updatedAt: true,
        lessonCompletions: {
          orderBy: { completedAt: 'desc' },
          select: { lessonId: true, completedAt: true },
        },
      },
    });

    return progress ?? {
      totalXp: 0,
      completedLessons: 0,
      updatedAt: null,
      lessonCompletions: [],
    };
  }
}

