import { useRef, type PointerEvent } from 'react';
import { resample } from '../lib/check';
import type { Point } from '../mock/activities';

interface Props {
  guide: Point[][];
  drawn: Point[][];
  onChange: (drawn: Point[][]) => void;
  label: string;
}

const STEPS_PER_STROKE = 4;

/** Keyboard tracing: each press inks the next quarter of the next guide stroke. */
export function nextBit(guide: Point[][], step: number): Point[] | null {
  const stroke = guide[Math.floor(step / STEPS_PER_STROKE)];
  if (!stroke) return null;
  const points = resample(stroke, 1);
  const size = (points.length - 1) / STEPS_PER_STROKE;
  const from = step % STEPS_PER_STROKE;
  return points.slice(Math.floor(from * size), Math.ceil((from + 1) * size) + 1);
}

const line = (points: Point[]) => points.map((p) => p.join(',')).join(' ');

/** An SVG drawing pad on the same 100 x 100 grid as the guide paths. */
export function TraceCanvas({ guide, drawn, onChange, label }: Props) {
  const active = useRef(false);
  const steps = useRef(0);
  if (drawn.length === 0) steps.current = 0;

  const pointOf = (e: PointerEvent<SVGSVGElement>): Point => {
    const box = e.currentTarget.getBoundingClientRect();
    const at = (v: number) => Math.round(Math.min(100, Math.max(0, v * 100)) * 10) / 10;
    return [at((e.clientX - box.left) / box.width), at((e.clientY - box.top) / box.height)];
  };

  return (
    <svg
      viewBox="0 0 100 100"
      role="application"
      aria-label={label}
      tabIndex={0}
      className="aspect-square w-full touch-none rounded-card border-[1.5px] border-line bg-surface select-none"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        active.current = true;
        onChange([...drawn, [pointOf(e)]]);
      }}
      onPointerMove={(e) => {
        if (!active.current) return;
        const stroke = drawn.at(-1);
        if (!stroke) return;
        const next = pointOf(e);
        const last = stroke[stroke.length - 1];
        // Skip tiny jitters so a shaky hand is not counted as extra scribble.
        if (Math.hypot(next[0] - last[0], next[1] - last[1]) < 1.5) return;
        onChange([...drawn.slice(0, -1), [...stroke, next]]);
      }}
      onPointerUp={() => (active.current = false)}
      onPointerCancel={() => (active.current = false)}
      onKeyDown={(e) => {
        if (![' ', 'Enter', 'ArrowRight', 'ArrowDown'].includes(e.key)) return;
        e.preventDefault();
        const bit = nextBit(guide, steps.current);
        if (!bit) return;
        steps.current += 1;
        onChange([...drawn, bit]);
      }}
    >
      {guide.map((stroke, i) => (
        <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polyline points={line(stroke)} stroke="var(--border)" strokeWidth="11" />
          <polyline
            points={line(stroke)}
            stroke="var(--text-2)"
            strokeWidth="1"
            strokeDasharray="0.5 4"
          />
          <circle cx={stroke[0][0]} cy={stroke[0][1]} r="4" fill="var(--success)" />
        </g>
      ))}
      {drawn.map((stroke, i) => (
        <polyline
          key={i}
          points={line(stroke.length > 1 ? stroke : [stroke[0], stroke[0]])}
          fill="none"
          stroke="var(--text)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
