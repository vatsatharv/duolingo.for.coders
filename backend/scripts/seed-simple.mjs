import pkg from 'pg';
const { Client } = pkg;
import dotenv from 'dotenv';

dotenv.config();

const client = new Client({
  connectionString: process.env.DATABASE_URL,
});

async function main() {
  await client.connect();
  console.log('🌱 Seeding database...');

  try {
    // Check if Python course already exists
    const courseCheck = await client.query(
      'SELECT id FROM "Course" WHERE slug = $1',
      ['python-fundamentals']
    );

    let courseId;
    if (courseCheck.rows.length > 0) {
      courseId = courseCheck.rows[0].id;
      console.log('✓ Course already exists: Python Fundamentals');
    } else {
      const courseResult = await client.query(
        'INSERT INTO "Course" (id, title, description, slug, "createdAt") VALUES (gen_random_uuid()::text, $1, $2, $3, NOW()) RETURNING id',
        ['Python Fundamentals', 'Learn Python programming from basics to advanced concepts. Perfect for beginners.', 'python-fundamentals']
      );
      courseId = courseResult.rows[0].id;
      console.log('✓ Course created: Python Fundamentals');
    }

    // Chapter 1: Introduction
    const chapter1Check = await client.query(
      'SELECT id FROM "Chapter" WHERE "courseId" = $1 AND "order" = $2',
      [courseId, 1]
    );

    let chapter1Id;
    if (chapter1Check.rows.length > 0) {
      chapter1Id = chapter1Check.rows[0].id;
      console.log('  ✓ Chapter 1 already exists');
    } else {
      const chapter1Result = await client.query(
        'INSERT INTO "Chapter" (id, title, "order", "courseId") VALUES (gen_random_uuid()::text, $1, $2, $3) RETURNING id',
        ['Introduction to Python', 1, courseId]
      );
      chapter1Id = chapter1Result.rows[0].id;
      console.log('  ✓ Chapter 1 created: Introduction to Python');
    }

    // Lesson 1
    const lesson1Check = await client.query(
      'SELECT id FROM "Lesson" WHERE "chapterId" = $1 AND "order" = $2',
      [chapter1Id, 1]
    );

    let lesson1Id;
    const lessonContent = `# Getting Started with Python

Python is a high-level, interpreted programming language known for its simplicity and readability.

## Why Learn Python?

- **Easy to read and write**: Python's syntax is clean and intuitive
- **Versatile**: Used in web development, data science, AI, automation, and more
- **Large community**: Extensive libraries and helpful community support

## Your First Python Program

\`\`\`python
print("Hello, World!")
\`\`\`

That's it! Just one line.`;

    if (lesson1Check.rows.length > 0) {
      lesson1Id = lesson1Check.rows[0].id;
      console.log('    ✓ Lesson 1 already exists');
    } else {
      const lesson1Result = await client.query(
        'INSERT INTO "Lesson" (id, title, content, "order", "chapterId") VALUES (gen_random_uuid()::text, $1, $2, $3, $4) RETURNING id',
        ['Getting Started with Python', lessonContent, 1, chapter1Id]
      );
      lesson1Id = lesson1Result.rows[0].id;
      console.log('    ✓ Lesson 1 created: Getting Started with Python');
    }

    // Problem 1
    const problem1Check = await client.query(
      'SELECT id FROM "Problem" WHERE "lessonId" = $1 AND title = $2',
      [lesson1Id, 'Print Hello World']
    );

    let problem1Id;
    if (problem1Check.rows.length > 0) {
      problem1Id = problem1Check.rows[0].id;
      console.log('      ✓ Problem 1 already exists');
    } else {
      const problem1Result = await client.query(
        'INSERT INTO "Problem" (id, title, description, difficulty, "lessonId") VALUES (gen_random_uuid()::text, $1, $2, $3, $4) RETURNING id',
        ['Print Hello World', 'Write a Python program that prints "Hello, World!" to the console.', 'Easy', lesson1Id]
      );
      problem1Id = problem1Result.rows[0].id;
      console.log('      ✓ Problem 1 created: Print Hello World');

      // Test cases
      await client.query(
        'INSERT INTO "TestCase" (id, "problemId", input, expected, "isSample") VALUES (gen_random_uuid()::text, $1, $2, $3, $4), (gen_random_uuid()::text, $1, $2, $3, $5)',
        [problem1Id, '', 'Hello, World!', true, false]
      );
      console.log('        ✓ Test cases created');
    }

    // Chapter 2
    const chapter2Check = await client.query(
      'SELECT id FROM "Chapter" WHERE "courseId" = $1 AND "order" = $2',
      [courseId, 2]
    );

    let chapter2Id;
    if (chapter2Check.rows.length > 0) {
      chapter2Id = chapter2Check.rows[0].id;
      console.log('  ✓ Chapter 2 already exists');
    } else {
      const chapter2Result = await client.query(
        'INSERT INTO "Chapter" (id, title, "order", "courseId") VALUES (gen_random_uuid()::text, $1, $2, $3) RETURNING id',
        ['Variables and Data Types', 2, courseId]
      );
      chapter2Id = chapter2Result.rows[0].id;
      console.log('  ✓ Chapter 2 created: Variables and Data Types');
    }

    // Lesson 2
    const lesson2Check = await client.query(
      'SELECT id FROM "Lesson" WHERE "chapterId" = $1 AND "order" = $2',
      [chapter2Id, 1]
    );

    let lesson2Id;
    const lesson2Content = `# Understanding Variables

Variables are containers for storing data values.

\`\`\`python
name = "Alice"
age = 25
\`\`\`

Variables are fundamental to programming!`;

    if (lesson2Check.rows.length > 0) {
      lesson2Id = lesson2Check.rows[0].id;
      console.log('    ✓ Lesson 2 already exists');
    } else {
      const lesson2Result = await client.query(
        'INSERT INTO "Lesson" (id, title, content, "order", "chapterId") VALUES (gen_random_uuid()::text, $1, $2, $3, $4) RETURNING id',
        ['Understanding Variables', lesson2Content, 1, chapter2Id]
      );
      lesson2Id = lesson2Result.rows[0].id;
      console.log('    ✓ Lesson 2 created: Understanding Variables');
    }

    // Problem 2
    const problem2Check = await client.query(
      'SELECT id FROM "Problem" WHERE "lessonId" = $1 AND title = $2',
      [lesson2Id, 'Create and Print Variables']
    );

    if (problem2Check.rows.length === 0) {
      const problem2Result = await client.query(
        'INSERT INTO "Problem" (id, title, description, difficulty, "lessonId") VALUES (gen_random_uuid()::text, $1, $2, $3, $4) RETURNING id',
        ['Create and Print Variables', 'Create three variables and print them.', 'Easy', lesson2Id]
      );
      const problem2Id = problem2Result.rows[0].id;
      console.log('      ✓ Problem 2 created: Create and Print Variables');

      await client.query(
        'INSERT INTO "TestCase" (id, "problemId", input, expected, "isSample") VALUES (gen_random_uuid()::text, $1, $2, $3, $4)',
        [problem2Id, '', 'Python\\n3\\nTrue', true]
      );
      console.log('        ✓ Test case created');
    } else {
      console.log('      ✓ Problem 2 already exists');
    }

    console.log('\\n✅ Seed completed successfully!');
    console.log('Created: 1 Course, 2 Chapters, 2 Lessons, 2 Problems');

  } catch (error) {
    console.error('❌ Seed failed:', error);
    throw error;
  } finally {
    await client.end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
