import { NotFoundException } from '@nestjs/common';
import { LearningService } from './learning.service';

describe('LearningService', () => {
  it('returns 404 when a requested course does not exist', async () => {
    const prisma = {
      course: { findUnique: jest.fn().mockResolvedValue(null) },
    };
    const service = new LearningService(prisma as never);

    await expect(service.getCourse('missing-course')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('selects learner-safe problem fields without test cases', async () => {
    const prisma = {
      lesson: { findUnique: jest.fn().mockResolvedValue({ id: 'lesson-1' }) },
      problem: { findMany: jest.fn().mockResolvedValue([{ id: 'problem-1' }]) },
    };
    const service = new LearningService(prisma as never);

    await service.listProblems('lesson-1');
    expect(prisma.problem.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        select: {
          id: true,
          title: true,
          description: true,
          difficulty: true,
          lessonId: true,
        },
      }),
    );
  });
});

