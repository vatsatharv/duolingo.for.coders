import { PrismaClient as GeneratedPrismaClient } from '../src/generated/prisma/client.ts';
import { PrismaPg } from '@prisma/adapter-pg';
import pgPkg from 'pg';
const { Pool } = pgPkg;
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new GeneratedPrismaClient({ adapter });

async function main() {
  console.log('🌱 Seeding database...');

  // Create Python course (idempotent - only creates if not exists)
  const pythonCourse = await prisma.course.upsert({
    where: { slug: 'python-fundamentals' },
    update: {},
    create: {
      title: 'Python Fundamentals',
      description: 'Learn Python programming from basics to advanced concepts. Perfect for beginners.',
      slug: 'python-fundamentals',
    },
  });
  console.log(`✓ Course: ${pythonCourse.title}`);

  // Create Introduction chapter
  const introChapter = await prisma.chapter.upsert({
    where: { 
      courseId_order: { 
        courseId: pythonCourse.id, 
        order: 1 
      } 
    },
    update: {},
    create: {
      title: 'Introduction to Python',
      order: 1,
      courseId: pythonCourse.id,
    },
  });
  console.log(`  ✓ Chapter: ${introChapter.title}`);

  // Create "Getting Started" lesson
  const gettingStartedLesson = await prisma.lesson.upsert({
    where: { 
      chapterId_order: { 
        chapterId: introChapter.id, 
        order: 1 
      } 
    },
    update: {},
    create: {
      title: 'Getting Started with Python',
      order: 1,
      chapterId: introChapter.id,
      content: `# Getting Started with Python

Python is a high-level, interpreted programming language known for its simplicity and readability. It's an excellent choice for beginners and professionals alike.

## Why Learn Python?

- **Easy to read and write**: Python's syntax is clean and intuitive
- **Versatile**: Used in web development, data science, AI, automation, and more
- **Large community**: Extensive libraries and helpful community support
- **In-demand skill**: One of the most popular programming languages

## Your First Python Program

The traditional first program in any language is "Hello, World!". In Python, it's remarkably simple:

\`\`\`python
print("Hello, World!")
\`\`\`

That's it! Just one line. The \`print()\` function displays text to the screen.

## Key Concepts

1. **No semicolons**: Unlike many languages, Python doesn't require semicolons at the end of lines
2. **Indentation matters**: Python uses indentation to define code blocks
3. **Dynamic typing**: You don't need to declare variable types
4. **Interactive**: You can run Python code line by line in the interpreter

Try running your first Python program and see the output. Welcome to the world of programming!`,
    },
  });
  console.log(`    ✓ Lesson: ${gettingStartedLesson.title}`);

  // Create "Hello World" problem
  const helloWorldProblem = await prisma.problem.findFirst({
    where: { 
      lessonId: gettingStartedLesson.id,
      title: 'Print Hello World',
    },
  });

  let problem;
  if (!helloWorldProblem) {
    problem = await prisma.problem.create({
      data: {
        title: 'Print Hello World',
        description: `Write a Python program that prints "Hello, World!" to the console.

**Requirements:**
- Use the \`print()\` function
- The output must be exactly: Hello, World!
- Include the comma and exclamation mark

**Example Output:**
\`\`\`
Hello, World!
\`\`\``,
        difficulty: 'Easy',
        lessonId: gettingStartedLesson.id,
      },
    });
    console.log(`      ✓ Problem: ${problem.title}`);

    // Create test cases for the problem
    await prisma.testCase.createMany({
      data: [
        {
          problemId: problem.id,
          input: '',
          expected: 'Hello, World!',
          isSample: true, // This is visible to learners
        },
        {
          problemId: problem.id,
          input: '',
          expected: 'Hello, World!',
          isSample: false, // Hidden test case
        },
      ],
    });
    console.log(`        ✓ Test cases created (1 sample, 1 hidden)`);
  } else {
    console.log(`      ✓ Problem already exists: ${helloWorldProblem.title}`);
  }

  // Create Variables chapter
  const variablesChapter = await prisma.chapter.upsert({
    where: { 
      courseId_order: { 
        courseId: pythonCourse.id, 
        order: 2 
      } 
    },
    update: {},
    create: {
      title: 'Variables and Data Types',
      order: 2,
      courseId: pythonCourse.id,
    },
  });
  console.log(`  ✓ Chapter: ${variablesChapter.title}`);

  // Create "Understanding Variables" lesson
  const variablesLesson = await prisma.lesson.upsert({
    where: { 
      chapterId_order: { 
        chapterId: variablesChapter.id, 
        order: 1 
      } 
    },
    update: {},
    create: {
      title: 'Understanding Variables',
      order: 1,
      chapterId: variablesChapter.id,
      content: `# Understanding Variables

Variables are containers for storing data values. In Python, you don't need to declare variables before using them.

## Creating Variables

\`\`\`python
name = "Alice"
age = 25
height = 5.6
is_student = True
\`\`\`

## Variable Naming Rules

1. Must start with a letter or underscore
2. Cannot start with a number
3. Can only contain alphanumeric characters and underscores (A-z, 0-9, _)
4. Case-sensitive (age, Age, and AGE are different variables)

## Data Types

Python has several built-in data types:

- **str**: Text (strings) - \`"Hello"\`
- **int**: Whole numbers - \`42\`
- **float**: Decimal numbers - \`3.14\`
- **bool**: True or False values - \`True\`, \`False\`

## Reassigning Variables

You can change a variable's value at any time:

\`\`\`python
score = 10
print(score)  # Output: 10

score = 20
print(score)  # Output: 20
\`\`\`

Variables are fundamental to programming. Master them, and you're on your way!`,
    },
  });
  console.log(`    ✓ Lesson: ${variablesLesson.title}`);

  // Create "Variable Assignment" problem
  const variablesProblem = await prisma.problem.findFirst({
    where: { 
      lessonId: variablesLesson.id,
      title: 'Create and Print Variables',
    },
  });

  if (!variablesProblem) {
    const varProblem = await prisma.problem.create({
      data: {
        title: 'Create and Print Variables',
        description: `Create three variables and print them on separate lines.

**Requirements:**
1. Create a variable \`name\` with the value "Python"
2. Create a variable \`version\` with the value 3
3. Create a variable \`is_fun\` with the value True
4. Print all three variables, each on a new line

**Example Output:**
\`\`\`
Python
3
True
\`\`\``,
        difficulty: 'Easy',
        lessonId: variablesLesson.id,
      },
    });
    console.log(`      ✓ Problem: ${varProblem.title}`);

    await prisma.testCase.createMany({
      data: [
        {
          problemId: varProblem.id,
          input: '',
          expected: 'Python\\n3\\nTrue',
          isSample: true,
        },
      ],
    });
    console.log(`        ✓ Test case created`);
  } else {
    console.log(`      ✓ Problem already exists: ${variablesProblem.title}`);
  }

  console.log('\\n✅ Seed completed successfully!');
  console.log(`\\nCreated structure:`);
  console.log(`  • 1 Course: ${pythonCourse.title}`);
  console.log(`  • 2 Chapters`);
  console.log(`  • 2 Lessons`);
  console.log(`  • 2 Problems with test cases`);
}

main()
  .then(async () => {
    await pool.end();
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Seed failed:', e);
    await pool.end();
    await prisma.$disconnect();
    process.exit(1);
  });
