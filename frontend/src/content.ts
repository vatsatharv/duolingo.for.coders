import { LessonContent } from "./types";

// Written lesson text, keyed by lesson id ("language/topic/index").
// Lessons that are not listed here show generated placeholder text (see getLessonContent in utils.ts).
// Later this comes from GET /lessons/:id.
export const lessonContent: Record<string, LessonContent> = {
  "python/introduction-to-python/0": {
    paragraphs: [
      "Python is a beginner-friendly language known for readable code. A Python program is a list of instructions that run from top to bottom.",
      "The print function shows a value on the screen. Text is written inside quotes, while numbers are written as they are.",
    ],
    code: 'print("Hello, Redcap!")\nprint(2 + 3)',
    keyPoints: [
      "Python runs one line at a time, from top to bottom.",
      "print() displays text and numbers.",
      "Text must be written inside quotes.",
    ],
  },
  "python/introduction-to-python/1": {
    paragraphs: [
      "Programs usually mix text and numbers. You can give print several values at once, separated by commas.",
      "Lines that start with # are comments. Python ignores them, so use them to explain your code to the next reader.",
    ],
    code: '# Print a short profile\nname = "Asha"\nage = 19\nprint("Name:", name)\nprint("Age:", age)',
    keyPoints: [
      "Separate several values in print with commas.",
      "Comments start with # and are ignored.",
      "Short, clear examples are the best way to learn a new idea.",
    ],
  },
  "python/introduction-to-python/2": {
    paragraphs: [
      "Most beginner errors come from small typing slips. Python reports the line number where it got confused, so start reading there.",
      "Two mistakes show up most often: forgetting a closing quote or bracket, and mixing up indentation.",
    ],
    code: '# Wrong: the quote is never closed\n# print("Hello)\n\n# Right\nprint("Hello")',
    keyPoints: [
      "Read the error message from the bottom up.",
      "Check quotes and brackets are closed.",
      "Keep indentation consistent: use four spaces.",
    ],
  },
  "python/variables-and-data-types/0": {
    paragraphs: [
      "A variable is a name that points to a value. You create one by writing the name, an equals sign and the value.",
      "Variable names can use letters, numbers and underscores, but cannot start with a number.",
    ],
    code: 'score = 10\nplayer_name = "Asha"\nprint(player_name, score)',
    keyPoints: [
      "Use = to store a value in a name.",
      "Choose names that describe the value.",
      "Names are case sensitive: score and Score are different.",
    ],
  },
  "python/variables-and-data-types/1": {
    paragraphs: [
      "Python has a few core types: int for whole numbers, float for decimals, str for text and bool for True or False.",
      "Use type() to check what a value is, and int(), float() or str() to convert between types.",
    ],
    code: "price = 49.5\nquantity = 3\ntotal = price * quantity\nprint(total)\nprint(type(total))",
    keyPoints: [
      "int, float, str and bool cover most beginner programs.",
      "type() tells you what a value is.",
      "Converting types is done with int(), float() and str().",
    ],
  },
  "python/variables-and-data-types/2": {
    paragraphs: [
      "Input from a user always arrives as text, so numbers must be converted before you do any maths.",
      "Adding a string and a number causes a TypeError. Convert one of them first so both are the same type.",
    ],
    code: 'age = input("Age: ")\nnext_year = int(age) + 1\nprint("Next year:", next_year)',
    keyPoints: [
      "input() always returns text.",
      "Convert with int() before calculating.",
      "A TypeError usually means two types were mixed.",
    ],
  },
};
