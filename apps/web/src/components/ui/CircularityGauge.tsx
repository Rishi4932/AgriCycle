type CircularityGaugeProps = { score: number; label: string };

export default function CircularityGauge({ score, label }: CircularityGaugeProps) {
  const bounded = Math.max(0, Math.min(100, Number.isFinite(score) ? score : 0));
  const circumference = 2 * Math.PI * 32;
  return (
    <div className="gauge" role="img" aria-label={`${label}: ${bounded} out of 100`}>
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="32" className="gauge-track" />
        <circle cx="40" cy="40" r="32" className="gauge-value" strokeDasharray={`${circumference * bounded / 100} ${circumference}`} />
      </svg>
      <strong>{bounded}</strong>
    </div>
  );
}