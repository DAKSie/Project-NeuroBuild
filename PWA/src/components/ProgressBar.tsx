interface Props {
  value: number;
  max: number;
  label: string;
  accent?: string;
}

export function ProgressBar({ value, max, label, accent = 'var(--track, var(--team))' }: Props) {
  return (
    <div>
      <div className="flex justify-between gap-2 text-sm">
        <span>{label}</span>
        <span>
          {value} / {max}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        className="h-5 overflow-hidden rounded-full border-[1.5px] border-line bg-bg"
      >
        <div
          className="h-full rounded-full transition-[width] duration-500"
          style={{ width: `${(Math.min(value, max) / max) * 100}%`, background: accent }}
        />
      </div>
    </div>
  );
}
