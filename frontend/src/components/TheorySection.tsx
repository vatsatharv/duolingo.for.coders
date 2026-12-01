import { LessonContent } from "../types";

interface Props {
  content: LessonContent;
  placeholder?: boolean;
}

export default function TheorySection({ content, placeholder }: Props) {
  return (
    <section className="card">
      {content.paragraphs.map((text, i) => <p key={i}>{text}</p>)}
      {content.code && (
        <>
          <h3>Example</h3>
          <pre className="code-block"><code>{content.code}</code></pre>
        </>
      )}
      {content.keyPoints.length > 0 && (
        <>
          <h3>Key points</h3>
          <ul className="key-points">
            {content.keyPoints.map((point, i) => <li key={i}>{point}</li>)}
          </ul>
        </>
      )}
      {placeholder && <p className="small muted">Full lesson text for this topic is coming soon.</p>}
    </section>
  );
}
