import { Question } from "../types";

interface Props {
  question: Question;
  choice: number | null;
  disabled?: boolean;
  onChoose: (index: number) => void;
}

// Multiple-choice question. The page decides when the answer is checked.
export default function QuizPanel({ question, choice, disabled, onChoose }: Props) {
  return (
    <section className="card">
      <fieldset className="quiz">
        <legend className="sr-only">Choose an answer</legend>
        {(question.options ?? []).map((option, i) => (
          <label key={option} className={choice === i ? "option selected" : "option"}>
            <input
              type="radio"
              name={`quiz-${question.id}`}
              value={option}
              checked={choice === i}
              disabled={disabled}
              onChange={() => onChoose(i)}
              aria-label={option}
            />
            <span>{option}</span>
          </label>
        ))}
      </fieldset>
    </section>
  );
}
