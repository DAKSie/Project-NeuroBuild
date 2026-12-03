import type { IconName } from '../lib/icons';
import { AppIcon } from './AppIcon';
interface Props {
  value: number;
  onChange: (value: number) => void;
  label: string;
  marker?: IconName;
}

export const LINE_MAX = 10;
const LABELLED = [0, 5, LINE_MAX];

/** A native range input: pointer drag, whole-number snapping and arrow keys come with it. */
export function NumberLine({ value, onChange, label, marker = 'stickerBalloon' }: Props) {
  return (
    <div className="number-line">
      <span
        aria-hidden="true"
        className="marker"
        style={{ left: `calc(28px + (100% - 56px) * ${value / LINE_MAX})` }}
      >
        <AppIcon name={marker} size={44} decorative />
      </span>
      <input
        type="range"
        min={0}
        max={LINE_MAX}
        step={1}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <div aria-hidden="true" className="relative h-12">
        {Array.from({ length: LINE_MAX + 1 }, (_, n) => (
          <span
            key={n}
            className="absolute top-0 flex -translate-x-1/2 flex-col items-center"
            style={{ left: `calc(28px + (100% - 56px) * ${n / LINE_MAX})` }}
          >
            <span className={`w-0.5 bg-ink ${LABELLED.includes(n) ? 'h-5' : 'h-3'}`} />
            {LABELLED.includes(n) && <span className="text-xl font-bold">{n}</span>}
          </span>
        ))}
      </div>
    </div>
  );
}
