import { NotFoundException } from '@nestjs/common';
import { ProgressService } from './progress.service';

const authUser = { id: 'supabase-user-id', claims: {} };
const localUser = { id: 'local-user-id' };

describe('ProgressService', () => {
  it('returns 404 when completing a missing lesson', async () => {
    const prisma = { lesson: { findUnique: jest.fn().mockResolvedValue(null) } };
    const service = new ProgressService(
      prisma as never,
      { ensureLocalUser: jest.fn() } as never,
      { get: jest.fn().mockReturnValue(10) } as never,
    );

    await expect(service.completeLesson(authUser, 'missing-lesson')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('awards XP only on the first completion and is idempotent after a unique conflict', async () => {
    const tx = {
      userProgress: {
        upsert: jest.fn().mockResolvedValue({ id: 'progress-1' }),
        update: jest.fn(),
      },
      lessonCompletion: { create: jest.fn() },
      xpTransaction: { create: jest.fn() },
    };
    const prisma = {
      lesson: { findUnique: jest.fn().mockResolvedValue({ id: 'lesson-1' }) },
      $transaction: jest.fn().mockImplementation(async (callback: (value: typeof tx) => unknown) => callback(tx)),
    };
    const users = { ensureLocalUser: jest.fn().mockResolvedValue(localUser) };
    const service = new ProgressService(
      prisma as never,
      users as never,
      { get: jest.fn().mockReturnValue(10) } as never,
    );

    await expect(service.completeLesson(authUser, 'lesson-1')).resolves.toEqual({
      lessonId: 'lesson-1',
      completed: true,
      alreadyCompleted: false,
      awardedXp: 10,
    });

    prisma.$transaction.mockRejectedValueOnce({ code: 'P2002' });
    await expect(service.completeLesson(authUser, 'lesson-1')).resolves.toEqual({
      lessonId: 'lesson-1',
      completed: true,
      alreadyCompleted: true,
      awardedXp: 0,
    });
    expect(tx.xpTransaction.create).toHaveBeenCalledTimes(1);
  });
});

