export function LevelMeter({ level, label }: { level: number; label: string }) {
  const percent = Math.round(level * 100);
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="h-5 overflow-hidden rounded-full border-[1.5px] border-line bg-bg"
    >
      <div className="h-full bg-team" style={{ width: `${percent}%` }} />
    </div>
  );
}
