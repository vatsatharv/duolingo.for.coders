#!/usr/bin/env node

/**
 * Test script for Phase 4 - Backend API Integration
 * Tests all 9 API endpoints: public and authenticated
 */

const BASE_URL = 'http://localhost:3001';

// Color output helpers
const colors = {
  green: (text) => `\x1b[32m${text}\x1b[0m`,
  red: (text) => `\x1b[31m${text}\x1b[0m`,
  yellow: (text) => `\x1b[33m${text}\x1b[0m`,
  blue: (text) => `\x1b[34m${text}\x1b[0m`,
  bold: (text) => `\x1b[1m${text}\x1b[0m`,
};

let passCount = 0;
let failCount = 0;

function log(message) {
  console.log(message);
}

function pass(testName) {
  passCount++;
  log(colors.green(`✓ ${testName}`));
}

function fail(testName, error) {
  failCount++;
  log(colors.red(`✗ ${testName}`));
  log(colors.red(`  Error: ${error}`));
}

async function fetchJSON(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${await response.text()}`);
  }
  
  return response.json();
}

// Test 1: GET /courses (public)
async function testGetCourses() {
  try {
    const courses = await fetchJSON(`${BASE_URL}/courses`);
    if (!Array.isArray(courses)) {
      throw new Error('Expected array of courses');
    }
    if (courses.length === 0) {
      throw new Error('No courses returned');
    }
    pass(`GET /courses - Returns ${courses.length} course(s)`);
    return courses[0]; // Return first course for next tests
  } catch (error) {
    fail('GET /courses', error.message);
    return null;
  }
}

// Test 2: GET /courses/:id (public)
async function testGetCourse(courseId) {
  try {
    const course = await fetchJSON(`${BASE_URL}/courses/${courseId}`);
    if (!course.id || !course.title) {
      throw new Error('Missing course fields');
    }
    pass(`GET /courses/:id - ${course.title}`);
    return course;
  } catch (error) {
    fail('GET /courses/:id', error.message);
    return null;
  }
}

// Test 3: GET /courses/:id/chapters (public)
async function testGetCourseChapters(courseId) {
  try {
    const course = await fetchJSON(`${BASE_URL}/courses/${courseId}`);
    if (!course.chapters || !Array.isArray(course.chapters)) {
      throw new Error('No chapters in course response');
    }
    pass(`GET /courses/:id (with chapters) - ${course.chapters.length} chapter(s)`);
    return course.chapters[0]; // Return first chapter
  } catch (error) {
    fail('GET /courses/:id (with chapters)', error.message);
    return null;
  }
}

// Test 4: GET /chapters/:id/lessons (public)
async function testGetChapterLessons(chapterId) {
  try {
    const lessons = await fetchJSON(`${BASE_URL}/chapters/${chapterId}/lessons`);
    if (!Array.isArray(lessons)) {
      throw new Error('Expected array of lessons');
    }
    pass(`GET /chapters/:id/lessons - ${lessons.length} lesson(s)`);
    return lessons[0]; // Return first lesson
  } catch (error) {
    fail('GET /chapters/:id/lessons', error.message);
    return null;
  }
}

// Test 5: GET /lessons/:id (public)
async function testGetLesson(lessonId) {
  try {
    const lesson = await fetchJSON(`${BASE_URL}/lessons/${lessonId}`);
    if (!lesson.id || !lesson.title) {
      throw new Error('Missing lesson fields');
    }
    pass(`GET /lessons/:id - ${lesson.title}`);
    return lesson;
  } catch (error) {
    fail('GET /lessons/:id', error.message);
    return null;
  }
}

// Test 6: GET /lessons/:id/problems (public)
async function testGetLessonProblems(lessonId) {
  try {
    const problems = await fetchJSON(`${BASE_URL}/lessons/${lessonId}/problems`);
    if (!Array.isArray(problems)) {
      throw new Error('Expected array of problems');
    }
    pass(`GET /lessons/:id/problems - ${problems.length} problem(s)`);
    return problems;
  } catch (error) {
    fail('GET /lessons/:id/problems', error.message);
    return [];
  }
}

// Test 7: GET /users/me (authenticated - should fail without token)
async function testGetMeWithoutAuth() {
  try {
    await fetchJSON(`${BASE_URL}/users/me`);
    fail('GET /users/me (no auth)', 'Should have required authentication');
  } catch (error) {
    if (error.message.includes('401') || error.message.includes('Unauthorized')) {
      pass('GET /users/me (no auth) - Correctly requires authentication');
    } else {
      fail('GET /users/me (no auth)', error.message);
    }
  }
}

// Test 8: GET /users/me/progress (authenticated - should fail without token)
async function testGetMyProgressWithoutAuth() {
  try {
    await fetchJSON(`${BASE_URL}/users/me/progress`);
    fail('GET /users/me/progress (no auth)', 'Should have required authentication');
  } catch (error) {
    if (error.message.includes('401') || error.message.includes('Unauthorized')) {
      pass('GET /users/me/progress (no auth) - Correctly requires authentication');
    } else {
      fail('GET /users/me/progress (no auth)', error.message);
    }
  }
}

// Test 9: POST /lessons/:id/complete (authenticated - should fail without token)
async function testCompleteLessonWithoutAuth(lessonId) {
  try {
    await fetchJSON(`${BASE_URL}/lessons/${lessonId}/complete`, {
      method: 'POST',
    });
    fail('POST /lessons/:id/complete (no auth)', 'Should have required authentication');
  } catch (error) {
    if (error.message.includes('401') || error.message.includes('Unauthorized')) {
      pass('POST /lessons/:id/complete (no auth) - Correctly requires authentication');
    } else {
      fail('POST /lessons/:id/complete (no auth)', error.message);
    }
  }
}

// Main test runner
async function runTests() {
  log(colors.bold('\n=== Phase 4 API Endpoint Testing ===\n'));
  
  log(colors.blue('Testing Public Endpoints:'));
  log('');
  
  // Test public endpoints in sequence
  const course = await testGetCourses();
  if (!course) {
    log(colors.red('\nCannot continue - no course data available\n'));
    return;
  }
  
  await testGetCourse(course.id);
  
  const chapter = await testGetCourseChapters(course.id);
  if (!chapter) {
    log(colors.red('\nCannot continue - no chapter data available\n'));
    return;
  }
  
  const lesson = await testGetChapterLessons(chapter.id);
  if (!lesson) {
    log(colors.red('\nCannot continue - no lesson data available\n'));
    return;
  }
  
  await testGetLesson(lesson.id);
  await testGetLessonProblems(lesson.id);
  
  log('');
  log(colors.blue('Testing Authenticated Endpoints (without auth):'));
  log('');
  
  // Test that authenticated endpoints correctly require auth
  await testGetMeWithoutAuth();
  await testGetMyProgressWithoutAuth();
  await testCompleteLessonWithoutAuth(lesson.id);
  
  // Summary
  log('');
  log(colors.bold('=== Test Summary ==='));
  log(`${colors.green(`Passed: ${passCount}`)}`);
  log(`${colors.red(`Failed: ${failCount}`)}`);
  log(`Total: ${passCount + failCount}`);
  log('');
  
  if (failCount === 0) {
    log(colors.green('✓ All tests passed!'));
  } else {
    log(colors.yellow(`⚠ ${failCount} test(s) failed`));
  }
  
  process.exit(failCount === 0 ? 0 : 1);
}

// Run the tests
runTests().catch((error) => {
  log(colors.red(`\nFatal error: ${error.message}`));
  process.exit(1);
});
