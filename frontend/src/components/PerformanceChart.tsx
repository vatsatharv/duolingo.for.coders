interface Row {
  label: string;
  solved: number;
  total: number;
}

export default function PerformanceChart({ rows }: { rows: Row[] }) {
  return (
    <div className="stack">
      {rows.map((row) => {
        const percent = row.total ? Math.round((row.solved / row.total) * 100) : 0;
        return (
          <div key={row.label}>
            <div className="chart-label">
              <span>{row.label}</span>
              <span className="muted small">{row.solved} of {row.total} solved</span>
            </div>
            <div className="progress" role="progressbar" aria-label={`${row.label} solved`} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
              <div className="progress-fill" style={{ width: `${percent}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
