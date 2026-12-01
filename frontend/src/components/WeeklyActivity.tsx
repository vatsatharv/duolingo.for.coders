interface Props {
  days: { label: string; count: number }[];
}

// Seven simple bars: submissions per day for the last week.
export default function WeeklyActivity({ days }: Props) {
  const max = Math.max(1, ...days.map((d) => d.count));
  return (
    <div className="week" role="img" aria-label={`Submissions per day: ${days.map((d) => `${d.label} ${d.count}`).join(", ")}`}>
      {days.map((d, i) => (
        <div key={`${d.label}-${i}`} className="week-col">
          <span className="small muted">{d.count}</span>
          <div className="week-bar" style={{ height: `${(d.count / max) * 80}px` }} />
          <span className="small muted">{d.label}</span>
        </div>
      ))}
    </div>
  );
}
