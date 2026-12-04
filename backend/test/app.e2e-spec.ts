import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { AuthService } from './../src/auth/auth.service';
import { HttpExceptionFilter } from './../src/common/filters/http-exception.filter';
import { LearningService } from './../src/learning/learning.service';
import { PrismaService } from './../src/prisma/prisma.service';
import { ProgressService } from './../src/progress/progress.service';
import { UsersService } from './../src/users/users.service';

describe('Backend HTTP API (e2e, isolated mocks)', () => {
  let app: INestApplication<App>;
  const authUser = { id: 'supabase-user-id', email: 'learner@example.com', claims: {} };
  const prismaMock = { $queryRaw: jest.fn().mockResolvedValue([{ result: 1 }]) };
  const authMock = { verifyAccessToken: jest.fn().mockResolvedValue(authUser) };
  const learningMock = {
    listCourses: jest.fn().mockResolvedValue([]),
    getCourse: jest.fn().mockResolvedValue({ id: 'course-1', title: 'Intro' }),
    listChapters: jest.fn().mockResolvedValue([]),
    listLessons: jest.fn().mockResolvedValue([]),
    getLesson: jest.fn().mockResolvedValue({ id: 'lesson-1', title: 'Variables' }),
    listProblems: jest.fn().mockResolvedValue([
      { id: 'problem-1', title: 'Print', description: 'Print a value', difficulty: 'easy', lessonId: 'lesson-1' },
    ]),
  };
  const usersMock = {
    getMe: jest.fn().mockResolvedValue({ id: 'local-user-1', username: 'learner' }),
    getProgress: jest.fn().mockResolvedValue({ totalXp: 0, completedLessons: 0, lessonCompletions: [] }),
  };
  const progressMock = {
    completeLesson: jest.fn().mockResolvedValue({
      lessonId: 'lesson-1', completed: true, alreadyCompleted: false, awardedXp: 10,
    }),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService).useValue(prismaMock)
      .overrideProvider(AuthService).useValue(authMock)
      .overrideProvider(LearningService).useValue(learningMock)
      .overrideProvider(UsersService).useValue(usersMock)
      .overrideProvider(ProgressService).useValue(progressMock)
      .compile();

    app = moduleFixture.createNestApplication();
    const configService = app.get(ConfigService);
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }));
    app.useGlobalFilters(new HttpExceptionFilter(configService));
    const swaggerConfig = new DocumentBuilder().setTitle('Duolingo for Coders API').setVersion('1.0').build();
    SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, swaggerConfig));
    await app.init();
  });

  afterAll(async () => app.close());

  it('serves the root endpoint', () =>
    request(app.getHttpServer()).get('/').expect(200).expect('Hello World!'));

  it('returns healthy status using the mocked database query', () =>
    request(app.getHttpServer()).get('/health').expect(200).expect({ status: 'ok', database: 'up' }));

  it('serves Swagger UI', () =>
    request(app.getHttpServer()).get('/api/docs').expect(200).expect((response) => {
      if (!response.text.includes('swagger-ui')) throw new Error('Swagger UI was not rendered');
    }));

  it('serves public learning routes without authentication', async () => {
    await request(app.getHttpServer()).get('/courses').expect(200).expect([]);
    await request(app.getHttpServer()).get('/courses/course-1/chapters').expect(200).expect([]);
    await request(app.getHttpServer()).get('/chapters/chapter-1/lessons').expect(200).expect([]);
    await request(app.getHttpServer()).get('/lessons/lesson-1').expect(200);
    await request(app.getHttpServer()).get('/lessons/lesson-1/problems').expect(200).expect([
      { id: 'problem-1', title: 'Print', description: 'Print a value', difficulty: 'easy', lessonId: 'lesson-1' },
    ]);
  });

  it('rejects missing and malformed bearer tokens', async () => {
    await request(app.getHttpServer()).get('/users/me').expect(401);
    await request(app.getHttpServer()).get('/users/me').set('Authorization', 'Basic invalid').expect(401);
  });

  it('serves authenticated user and progress routes with a verified-user mock', async () => {
    await request(app.getHttpServer()).get('/users/me').set('Authorization', 'Bearer test-token')
      .expect(200).expect({ id: 'local-user-1', username: 'learner' });
    await request(app.getHttpServer()).get('/users/me/progress').set('Authorization', 'Bearer test-token')
      .expect(200).expect({ totalXp: 0, completedLessons: 0, lessonCompletions: [] });
  });

  it('completes a lesson through the authenticated HTTP route', () =>
    request(app.getHttpServer()).post('/lessons/lesson-1/complete').set('Authorization', 'Bearer test-token')
      .expect(201).expect({ lessonId: 'lesson-1', completed: true, alreadyCompleted: false, awardedXp: 10 }));
});
