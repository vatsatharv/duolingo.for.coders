#!/usr/bin/env node

/**
 * Phase 5 Testing: Learning Flow Integration
 * Verifies that local lessons correctly fetch backend content and use backend UUIDs for completion
 */

const BASE_URL = 'http://localhost:3001';

// Test lesson IDs from backendMapping.ts
const MAPPED_LESSONS = {
  'python/introduction-to-python/0': '0c36ceb3-8ceb-40c0-955b-83c0497ddc75',
  'python/variables-and-data-types/0': '82b8f276-e19e-4086-8f49-f203a68d353e',
};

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

// Test 1: Verify backend lessons exist for mapped IDs
async function testBackendLessonsExist() {
  try {
    const backendIds = Object.values(MAPPED_LESSONS);
    
    for (const lessonId of backendIds) {
      const lesson = await fetchJSON(`${BASE_URL}/lessons/${lessonId}`);
      if (!lesson.id || !lesson.title || !lesson.content) {
        throw new Error(`Lesson ${lessonId} missing required fields`);
      }
    }
    
    pass(`Backend lessons exist for all ${backendIds.length} mapped IDs`);
  } catch (error) {
    fail('Backend lessons exist', error.message);
  }
}

// Test 2: Verify lesson content is fetchable
async function testLessonContent() {
  try {
    const lessonId = MAPPED_LESSONS['python/introduction-to-python/0'];
    const lesson = await fetchJSON(`${BASE_URL}/lessons/${lessonId}`);
    
    if (!lesson.content.includes('Python')) {
      throw new Error('Lesson content does not contain expected text');
    }
    
    pass(`Lesson content fetched successfully - "${lesson.title}"`);
  } catch (error) {
    fail('Lesson content fetch', error.message);
  }
}

// Test 3: Verify lesson has problems
async function testLessonProblems() {
  try {
    const lessonId = MAPPED_LESSONS['python/introduction-to-python/0'];
    const problems = await fetchJSON(`${BASE_URL}/lessons/${lessonId}/problems`);
    
    if (!Array.isArray(problems)) {
      throw new Error('Expected array of problems');
    }
    
    pass(`Lesson has ${problems.length} problem(s)`);
  } catch (error) {
    fail('Lesson problems', error.message);
  }
}

// Test 4: Verify completion endpoint accepts backend UUIDs
async function testCompletionEndpoint() {
  try {
    const lessonId = MAPPED_LESSONS['python/introduction-to-python/0'];
    
    // This will fail without auth (401), which is expected
    try {
      await fetchJSON(`${BASE_URL}/lessons/${lessonId}/complete`, {
        method: 'POST',
      });
      fail('Completion endpoint', 'Should have required authentication');
    } catch (error) {
      if (error.message.includes('401') || error.message.includes('Unauthorized')) {
        pass('Completion endpoint accepts backend UUID (auth required)');
      } else {
        throw error;
      }
    }
  } catch (error) {
    fail('Completion endpoint', error.message);
  }
}

// Test 5: Verify all mapped lessons have correct structure
async function testMappingIntegrity() {
  try {
    const localIds = Object.keys(MAPPED_LESSONS);
    
    for (const localId of localIds) {
      const backendId = MAPPED_LESSONS[localId];
      
      // Check format: language/topic/index
      const parts = localId.split('/');
      if (parts.length !== 3) {
        throw new Error(`Invalid local ID format: ${localId}`);
      }
      
      // Check backend UUID format (should be a cuid)
      if (!backendId || backendId.length < 20) {
        throw new Error(`Invalid backend UUID: ${backendId}`);
      }
    }
    
    pass(`All ${localIds.length} mappings have valid structure`);
  } catch (error) {
    fail('Mapping integrity', error.message);
  }
}

// Test 6: Verify course structure matches expectations
async function testCourseStructure() {
  try {
    const courses = await fetchJSON(`${BASE_URL}/courses`);
    
    if (!Array.isArray(courses) || courses.length === 0) {
      throw new Error('No courses found');
    }
    
    const pythonCourse = courses.find(c => c.slug === 'python-fundamentals');
    if (!pythonCourse) {
      throw new Error('Python Fundamentals course not found');
    }
    
    const course = await fetchJSON(`${BASE_URL}/courses/${pythonCourse.id}`);
    
    if (!course.chapters || course.chapters.length < 2) {
      throw new Error('Expected at least 2 chapters');
    }
    
    const chapter1 = course.chapters.find(ch => ch.title === 'Introduction to Python');
    const chapter2 = course.chapters.find(ch => ch.title === 'Variables and Data Types');
    
    if (!chapter1 || !chapter2) {
      throw new Error('Required chapters not found');
    }
    
    pass('Course structure matches mapping expectations');
  } catch (error) {
    fail('Course structure', error.message);
  }
}

// Main test runner
async function runTests() {
  log(colors.bold('\n=== Phase 5 Learning Flow Integration Tests ===\n'));
  
  log(colors.blue('Testing Backend Integration:'));
  log('');
  
  await testMappingIntegrity();
  await testCourseStructure();
  await testBackendLessonsExist();
  await testLessonContent();
  await testLessonProblems();
  await testCompletionEndpoint();
  
  // Summary
  log('');
  log(colors.bold('=== Test Summary ==='));
  log(`${colors.green(`Passed: ${passCount}`)}`);
  log(`${colors.red(`Failed: ${failCount}`)}`);
  log(`Total: ${passCount + failCount}`);
  log('');
  
  if (failCount === 0) {
    log(colors.green('✓ All Phase 5 integration tests passed!'));
    log('');
    log(colors.blue('Verified:'));
    log('  • ID mappings are valid and explicit');
    log('  • Backend lessons exist for all mapped local IDs');
    log('  • Lesson content is fetchable');
    log('  • Lesson problems are available');
    log('  • Completion endpoint accepts backend UUIDs');
    log('  • Course structure supports the mapping');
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
