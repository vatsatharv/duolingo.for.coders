import { features } from "./config";
import { AppNotification, Difficulty, Language, LeaderboardRow, ProfileData, Question, Submission } from "./types";

const slug = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function makeLanguage(
  id: string,
  name: string,
  blurb: string,
  monaco: string,
  example: string,
  topicNames: string[]
): Language {
  return {
    id,
    name,
    blurb,
    monaco,
    example,
    topics: topicNames.map((topicName) => {
      const topicId = slug(topicName);
      return {
        id: topicId,
        name: topicName,
        lessons: ["The basics", "Worked examples", "Common mistakes"].map((title, i) => ({
          id: `${id}/${topicId}/${i}`,
          title,
        })),
      };
    }),
  };
}

export const languages: Language[] = [
  makeLanguage("python", "Python", "Readable code for beginners, data and automation.", "python",
    'name = "Redcap"\nprint(f"Hello, {name}!")',
    ["Introduction to Python", "Variables and Data Types", "Operators", "Conditional Statements", "Loops", "Functions", "Lists and Tuples", "Dictionaries", "File Handling"]),
  makeLanguage("c", "C", "Low-level basics: memory, pointers and structure.", "c",
    '#include <stdio.h>\n\nint main() {\n    printf("Hello, Redcap!\\n");\n    return 0;\n}',
    ["Introduction to C", "Variables and Data Types", "Operators", "Control Flow", "Loops", "Functions", "Arrays", "Pointers", "Structures", "File Handling"]),
  makeLanguage("cpp", "C++", "C with classes, templates and the standard library.", "cpp",
    '#include <iostream>\n\nint main() {\n    std::cout << "Hello, Redcap!" << std::endl;\n    return 0;\n}',
    ["Introduction to C++", "Variables and Data Types", "Control Flow", "Loops", "Functions", "Arrays and Strings", "Classes and Objects", "Inheritance", "STL Basics"]),
  makeLanguage("java", "Java", "Object-oriented programming that runs anywhere.", "java",
    'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Redcap!");\n    }\n}',
    ["Introduction to Java", "Variables and Data Types", "Operators", "Conditional Statements", "Loops", "Arrays", "Strings", "Object-Oriented Programming", "Collections", "Exception Handling"]),
  makeLanguage("dsa", "DSA", "Data structures and algorithms, step by step.", "java",
    "int[] numbers = {4, 2, 7, 1};\nint largest = numbers[0];\nfor (int n : numbers) {\n    if (n > largest) largest = n;\n}",
    ["Complexity Analysis", "Arrays", "Linked Lists", "Stacks and Queues", "Recursion", "Sorting", "Searching", "Trees", "Graphs", "Hashing"]),
  makeLanguage("sql", "SQL", "Ask questions of your data with queries.", "sql",
    "SELECT name, city\nFROM students\nWHERE city = 'Bhubaneswar'\nORDER BY name;",
    ["Introduction to SQL", "Select Queries", "Filtering Data", "Sorting and Limits", "Aggregation", "Joins", "Subqueries", "Creating Tables"]),
  makeLanguage("html", "HTML", "The structure of every web page.", "html",
    "<h1>Hello, Redcap!</h1>\n<p>This is my first page.</p>",
    ["Introduction to HTML", "Text and Links", "Images and Media", "Lists and Tables", "Forms", "Semantic HTML"]),
  makeLanguage("css", "CSS", "Style and lay out what you build in HTML.", "css",
    "h1 {\n  color: #52745C;\n  font-size: 2rem;\n}",
    ["Introduction to CSS", "Selectors", "Box Model", "Colours and Fonts", "Flexbox", "Grid", "Responsive Design"]),
  makeLanguage("javascript", "JavaScript", "Make web pages interactive.", "javascript",
    'const name = "Redcap";\nconsole.log(`Hello, ${name}!`);',
    ["Introduction to JavaScript", "Variables and Data Types", "Functions", "Arrays", "Objects", "DOM Basics", "Asynchronous JavaScript"]),
  makeLanguage("typescript", "TypeScript", "JavaScript with types to catch mistakes early.", "typescript",
    'function greet(name: string): string {\n  return `Hello, ${name}!`;\n}\n\nconsole.log(greet("Redcap"));',
    ["Introduction to TypeScript", "Basic Types", "Interfaces", "Functions", "Classes", "Generics", "Type Narrowing"]),
  makeLanguage("golang", "Golang", "Simple, fast programs with built-in concurrency.", "go",
    'package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello, Redcap!")\n}',
    ["Introduction to Go", "Variables and Types", "Control Flow", "Functions", "Slices and Maps", "Structs", "Interfaces", "Goroutines"]),
];

// Helpers keep the question list below short and consistent.
type CodingInput = Omit<Question, "kind" | "options" | "answerIndex">;
const coding = (q: CodingInput): Question => ({ ...q, kind: "coding" });

function quiz(
  id: string, title: string, languageId: string, topicId: string, difficulty: Difficulty,
  options: string[], answerIndex: number, hint: string
): Question {
  return { id, title, description: "Choose the best answer.", languageId, topicId, difficulty, kind: "quiz", starter: "", mustInclude: [], hint, options, answerIndex };
}

export const questions: Question[] = [
  coding({ id: "q1", title: "Sum of an array", description: "Write a method that returns the sum of all numbers in an int array.", languageId: "java", topicId: "arrays", difficulty: "Easy",
    starter: "public static int sum(int[] nums) {\n    // your code here\n}", mustInclude: ["return"], hint: "Loop through the array and keep a running total." }),
  coding({ id: "q2", title: "Count the vowels", description: "Return how many vowels (a, e, i, o, u) a string contains.", languageId: "java", topicId: "strings", difficulty: "Medium",
    starter: "public static int countVowels(String text) {\n    // your code here\n}", mustInclude: ["return", "charAt"], hint: "Use charAt inside a loop to look at each letter." }),
  coding({ id: "q3", title: "Number pyramid", description: "Print a pyramid of stars with n rows using nested loops.", languageId: "java", topicId: "loops", difficulty: "Hard",
    starter: "public static void pyramid(int n) {\n    // your code here\n}", mustInclude: ["for", "System.out"], hint: "One loop for rows, an inner loop for spaces and stars." }),
  coding({ id: "q4", title: "Double every number", description: "Return a new array with every number doubled.", languageId: "javascript", topicId: "arrays", difficulty: "Easy",
    starter: "function doubleAll(numbers) {\n  // your code here\n}", mustInclude: ["map", "return"], hint: "Array.map builds a new array from an old one." }),
  coding({ id: "q5", title: "Is it a palindrome?", description: "Return true if a word reads the same forwards and backwards.", languageId: "javascript", topicId: "functions", difficulty: "Medium",
    starter: "function isPalindrome(word) {\n  // your code here\n}", mustInclude: ["return", "reverse"], hint: "Try split, reverse and join." }),
  coding({ id: "q6", title: "Students from one city", description: "Select the names of all students whose city is 'Cuttack'.", languageId: "sql", topicId: "select-queries", difficulty: "Easy",
    starter: "-- your query here\n", mustInclude: ["SELECT", "WHERE"], hint: "Use SELECT ... FROM students WHERE ..." }),
  coding({ id: "q7", title: "Orders with customer names", description: "List each order with the name of the customer who placed it.", languageId: "sql", topicId: "joins", difficulty: "Hard",
    starter: "-- your query here\n", mustInclude: ["JOIN", "ON"], hint: "Join orders to customers using customer_id." }),
  coding({ id: "q8", title: "Largest number", description: "Return the largest value in an int array.", languageId: "c", topicId: "arrays", difficulty: "Medium",
    starter: "int largest(int arr[], int size) {\n    // your code here\n}", mustInclude: ["for", "return"], hint: "Start with the first element and compare the rest." }),

  coding({ id: "q9", title: "Add two numbers", description: "Write a function add(a, b) that returns the sum of its two arguments.", languageId: "python", topicId: "functions", difficulty: "Easy",
    starter: "def add(a, b):\n    # your code here\n", mustInclude: ["return"], hint: "Use return a + b." }),
  coding({ id: "q10", title: "Count the even numbers", description: "Return how many numbers in a list are even.", languageId: "python", topicId: "loops", difficulty: "Medium",
    starter: "def count_evens(numbers):\n    # your code here\n", mustInclude: ["for", "return"], hint: "A number is even when number % 2 == 0." }),
  coding({ id: "q11", title: "Greet by name", description: "Print the greeting Hello, Redcap! using the variable name.", languageId: "python", topicId: "introduction-to-python", difficulty: "Easy",
    starter: 'name = "Redcap"\n# print the greeting below\n', mustInclude: ["print"], hint: 'Try print(f"Hello, {name}!").' }),
  coding({ id: "q12", title: "Add two numbers in C++", description: "Write a function that returns the sum of two ints.", languageId: "cpp", topicId: "functions", difficulty: "Easy",
    starter: "int add(int a, int b) {\n    // your code here\n}", mustInclude: ["return"], hint: "Return a + b." }),
  coding({ id: "q13", title: "Reverse an array", description: "Reverse the elements of an int array in place.", languageId: "dsa", topicId: "arrays", difficulty: "Easy",
    starter: "public static void reverse(int[] arr) {\n    // your code here\n}", mustInclude: ["for"], hint: "Swap the first and last elements, then move inwards." }),
  coding({ id: "q14", title: "Heading and a link", description: "Create a page with an h1 heading and a link to https://example.com.", languageId: "html", topicId: "text-and-links", difficulty: "Easy",
    starter: "<!-- your HTML here -->\n", mustInclude: ["<h1", "<a "], hint: 'A link looks like <a href="https://example.com">text</a>.' }),
  coding({ id: "q15", title: "Centre the paragraph", description: "Style the paragraph so its text is centred and green.", languageId: "css", topicId: "colours-and-fonts", difficulty: "Easy",
    starter: "p {\n  /* your CSS here */\n}", mustInclude: ["text-align", "color"], hint: "Use text-align: center; and color: green;",
    previewHtml: "<h1>Hello</h1><p>Style this paragraph.</p>" }),
  coding({ id: "q16", title: "Typed greeting", description: "Add types to the function and return a greeting string.", languageId: "typescript", topicId: "basic-types", difficulty: "Easy",
    starter: "function greet(name) {\n  // add a type, then return a greeting\n}", mustInclude: [": string", "return"], hint: "Write name: string and give the function a string return type." }),
  coding({ id: "q17", title: "Add two numbers in Go", description: "Write a function that returns the sum of two ints.", languageId: "golang", topicId: "functions", difficulty: "Easy",
    starter: "func add(a int, b int) int {\n    // your code here\n}", mustInclude: ["return"], hint: "Return a + b." }),

  quiz("qz1", "Which keyword defines a function in Python?", "python", "functions", "Easy", ["def", "func", "function", "lambda"], 0, "Python functions start with a short three-letter keyword."),
  quiz("qz2", "What is the index of the first element in a Java array?", "java", "arrays", "Easy", ["0", "1", "-1", "It depends on the array"], 0, "Counting starts at zero."),
  quiz("qz3", "What is the time complexity of finding the largest value in an unsorted array?", "dsa", "complexity-analysis", "Easy", ["O(1)", "O(log n)", "O(n)", "O(n squared)"], 2, "You must look at every element once."),
  quiz("qz4", "Which SQL clause filters rows?", "sql", "select-queries", "Easy", ["WHERE", "ORDER BY", "GROUP BY", "LIMIT"], 0, "It comes right after FROM."),
  quiz("qz5", "Which keyword declares a constant in JavaScript?", "javascript", "variables-and-data-types", "Easy", ["let", "var", "const", "def"], 2, "The name starts with 'con'."),
  quiz("qz6", "Which header gives you std::cout in C++?", "cpp", "introduction-to-c", "Easy", ["<stdio.h>", "<iostream>", "<string>", "<vector>"], 1, "It is about input and output streams."),
  quiz("qz7", "Which line declares a variable with an inferred type in Go?", "golang", "variables-and-types", "Easy", ["x := 5", "var x: 5", "let x = 5", "int x = 5"], 0, "Go has a short declaration operator."),
  quiz("qz8", "Which of these is NOT a basic TypeScript type?", "typescript", "basic-types", "Easy", ["number", "string", "boolean", "char"], 3, "TypeScript has no separate type for a single character."),
  quiz("qz9", "What does the & operator give you in C?", "c", "pointers", "Easy", ["The value", "The address", "The size", "The type"], 1, "Pointers store these."),
  quiz("qz10", "Which tag creates a link in HTML?", "html", "text-and-links", "Easy", ["<a>", "<link>", "<href>", "<url>"], 0, "It stands for anchor."),
  quiz("qz11", "Which symbol selects a class in CSS?", "css", "selectors", "Easy", [".", "#", "*", "&"], 0, "IDs use the other common symbol."),
];

// Example data so Performance and Things to Work On are not empty while designing.
// Controlled by features.demoData in config.ts.
export const seedSubmissions: Submission[] = [
  { id: "s1", questionId: "q1", title: "Sum of an array", languageId: "java", topicId: "arrays", difficulty: "Easy", solved: true, attempts: 1, timeSeconds: 240, date: "2026-10-24T10:20:00" },
  { id: "s2", questionId: "q3", title: "Number pyramid", languageId: "java", topicId: "loops", difficulty: "Hard", solved: false, attempts: 4, timeSeconds: 900, date: "2026-10-25T16:05:00" },
  { id: "s3", questionId: "q2", title: "Count the vowels", languageId: "java", topicId: "strings", difficulty: "Medium", solved: true, attempts: 2, timeSeconds: 420, date: "2026-10-26T09:40:00" },
  { id: "s4", questionId: "q4", title: "Double every number", languageId: "javascript", topicId: "arrays", difficulty: "Easy", solved: true, attempts: 1, timeSeconds: 180, date: "2026-10-27T18:15:00" },
  { id: "s5", questionId: "q5", title: "Is it a palindrome?", languageId: "javascript", topicId: "functions", difficulty: "Medium", solved: true, attempts: 2, timeSeconds: 360, date: "2026-10-28T11:30:00" },
  { id: "s6", questionId: "q7", title: "Orders with customer names", languageId: "sql", topicId: "joins", difficulty: "Hard", solved: false, attempts: 5, timeSeconds: 1200, date: "2026-10-28T20:10:00" },
  { id: "s7", questionId: "q6", title: "Students from one city", languageId: "sql", topicId: "select-queries", difficulty: "Easy", solved: true, attempts: 1, timeSeconds: 150, date: "2026-10-29T08:50:00" },
  { id: "s8", questionId: "q8", title: "Largest number", languageId: "c", topicId: "arrays", difficulty: "Medium", solved: true, attempts: 2, timeSeconds: 480, date: "2026-10-29T17:25:00" },
];

export const initialSubmissions: Submission[] = features.demoData ? seedSubmissions : [];

export const defaultProfile: ProfileData = {
  name: "Student",
  email: "",
  preferredLanguageId: "python",
  defaultDifficulty: "Easy",
  universityEmail: "",
  institutionCode: "",
  verification: "none",
};

// Replace with GET /me/notifications when the backend has it.
export const notifications: AppNotification[] = [
  { id: "n1", text: "Your Java loops practice is waiting in Things to Work On." },
  { id: "n2", text: "New lesson available: SQL joins." },
];

// Sample rows for the leaderboard screens (only shown when features.gamification is on).
export const globalBoard: LeaderboardRow[] = [
  { name: "Ananya R.", xp: 1840 },
  { name: "Rohan M.", xp: 1520 },
  { name: "Priya S.", xp: 1310 },
  { name: "Kabir D.", xp: 980 },
  { name: "Meera T.", xp: 760 },
];
export const universityBoard: LeaderboardRow[] = [
  { name: "Ishaan P.", xp: 1120 },
  { name: "Sana K.", xp: 940 },
  { name: "Dev A.", xp: 610 },
];
