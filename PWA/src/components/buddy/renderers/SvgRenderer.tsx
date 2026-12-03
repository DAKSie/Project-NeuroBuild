/** The default mascot: an original round creature with a scarf, drawn and animated here. */
import confetti from 'canvas-confetti';
import { motion, useReducedMotion, type Transition } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import type { Mood, RendererProps } from './types';

const LINE = 'var(--text)';
const EASE: Transition = { duration: 0.25, ease: 'easeInOut' };
const loop = (duration: number, repeat = Infinity): Transition => ({
  duration,
  repeat,
  ease: 'easeInOut',
});

type Mouth = 'closed' | 'open' | 'round';
const TALK: [Mouth, number][] = [
  ['open', 220],
  ['closed', 180],
  ['round', 240],
  ['closed', 160],
  ['open', 260],
  ['round', 200],
];

/** Mouth shapes in a speech-like rhythm while talking. */
function useMouth(mood: Mood, paused: boolean): Mouth {
  const [step, setStep] = useState(0);
  const talking = mood === 'talking' && !paused;
  useEffect(() => {
    if (!talking) return;
    const next = setTimeout(() => setStep((s) => s + 1), TALK[step % TALK.length][1]);
    return () => clearTimeout(next);
  }, [talking, step]);
  if (talking) return TALK[step % TALK.length][0];
  return mood === 'cheering' ? 'open' : mood === 'thinking' ? 'round' : 'closed';
}

/** Runs `tick` at random moments between `min` and `max` milliseconds apart. */
function useNowAndThen(active: boolean, min: number, max: number, tick: () => void) {
  const latest = useRef(tick);
  latest.current = tick;
  useEffect(() => {
    if (!active) return;
    let timer: ReturnType<typeof setTimeout>;
    const plan = () => {
      timer = setTimeout(
        () => {
          latest.current();
          plan();
        },
        min + Math.random() * (max - min),
      );
    };
    plan();
    return () => clearTimeout(timer);
  }, [active, min, max]);
}

function useEyes(mood: Mood, paused: boolean, still: boolean) {
  const [blink, setBlink] = useState(false);
  const [glance, setGlance] = useState(0);
  useNowAndThen(!paused, 3000, 6000, () => setBlink(true));
  useEffect(() => {
    if (!blink) return;
    const open = setTimeout(() => setBlink(false), 150);
    return () => clearTimeout(open);
  }, [blink]);
  useNowAndThen(!paused && !still && mood === 'idle', 2000, 4500, () =>
    setGlance((g) => (g ? 0 : Math.random() < 0.5 ? -2.5 : 2.5)),
  );
  const look = mood === 'thinking' ? { x: 3, y: -4 } : { x: mood === 'idle' ? glance : 0, y: 0 };
  return { blink, look };
}

const star = (x: number, y: number, r: number) =>
  `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;

export default function SvgRenderer({ mood, px, paused, onReady }: RendererProps) {
  const reduced = useReducedMotion() ?? false;
  const move = !paused && !reduced;
  const mouth = useMouth(mood, paused);
  const { blink, look } = useEyes(mood, paused, reduced);
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => onReady?.(), [onReady]);

  useEffect(() => {
    if (mood !== 'cheering' || !move || !ref.current) return;
    const box = ref.current.getBoundingClientRect();
    void confetti({
      particleCount: 24,
      spread: 70,
      startVelocity: 18,
      scalar: 0.8,
      // The app's accents (canvas cannot read CSS variables): calm, no neon.
      colors: ['#E0A526', '#2F6F9F', '#16706F', '#A35A00', '#7A4FA0'],
      origin: {
        x: (box.left + box.width / 2) / window.innerWidth || 0.5,
        y: (box.top + box.height / 3) / window.innerHeight || 0.4,
      },
      disableForReducedMotion: true,
    });
    return () => {
      confetti.reset();
    };
  }, [mood, move]);

  const body = !move
    ? { animate: { y: 0, rotate: 0 }, transition: EASE }
    : {
        idle: { animate: { y: 0, rotate: [-2, 2, -2] }, transition: loop(6) },
        talking: { animate: { y: [0, -1.5, 0], rotate: 0 }, transition: loop(0.9) },
        thinking: { animate: { y: 0, rotate: -3 }, transition: EASE },
        cheering: { animate: { y: [0, -8, 0], rotate: 0 }, transition: loop(0.8, 2) },
        encouraging: { animate: { y: [0, 4, 0], rotate: 0 }, transition: loop(1.2, 1) },
        waving: { animate: { y: 0, rotate: 2 }, transition: EASE },
        // Leaning in.
        listening: { animate: { y: 3, rotate: 7 }, transition: EASE },
      }[mood];

  const leftArm = mood === 'cheering' ? 115 : 0;
  const rightArm =
    mood === 'cheering'
      ? -115
      : mood === 'thinking'
        ? 100
        : mood === 'waving'
          ? move
            ? [-100, -130, -100, -130, -100]
            : -115
          : 0;

  return (
    <svg ref={ref} viewBox="0 0 120 120" width={px} height={px} data-mood={mood} overflow="visible">
      <motion.g {...body} style={{ originX: 0.5, originY: 1 }}>
        <motion.g
          animate={{ scaleY: move ? [1, 1.03, 1] : 1 }}
          transition={move ? loop(3.5) : EASE}
          style={{ originX: 0.5, originY: 1 }}
        >
          {mood === 'listening' && (
            <motion.g
              data-part="ears"
              fill="var(--surface)"
              stroke={LINE}
              strokeWidth="3"
              initial={{ scale: move ? 0.4 : 1 }}
              animate={{ scale: 1 }}
              transition={EASE}
              style={{ originY: 1 }}
            >
              <ellipse cx="34" cy="24" rx="9" ry="15" transform="rotate(-28 34 24)" />
              <ellipse cx="86" cy="24" rx="9" ry="15" transform="rotate(28 86 24)" />
            </motion.g>
          )}
          <path
            data-part="body"
            d="M60 18C88 18 100 42 100 70C100 98 84 110 60 110C36 110 20 98 20 70C20 42 32 18 60 18Z"
            fill="var(--surface)"
            stroke={LINE}
            strokeWidth="3"
          />
          <path d="M92 74C90 96 76 106 58 107C80 112 99 100 98 72Z" fill="var(--border)" />
          <g data-part="cheeks" fill="var(--retry)" opacity="0.35">
            <ellipse cx="36" cy="66" rx="7" ry="4.5" />
            <ellipse cx="84" cy="66" rx="7" ry="4.5" />
          </g>
          {[44, 76].map((x) => (
            <g key={x} data-part={x < 60 ? 'left-eye' : 'right-eye'}>
              <ellipse
                cx={x}
                cy="52"
                rx="9"
                ry="10"
                fill="var(--bg)"
                stroke={LINE}
                strokeWidth="2"
              />
              <motion.g animate={look} transition={EASE}>
                <circle cx={x} cy="53" r="5" fill={LINE} />
                <circle cx={x + 1.8} cy="51" r="1.7" fill="var(--bg)" />
              </motion.g>
              <motion.ellipse
                data-part="eyelid"
                cx={x}
                cy="52"
                rx="10"
                ry="11"
                fill="var(--surface)"
                initial={false}
                animate={{ scaleY: blink ? 1 : 0 }}
                transition={{ duration: 0.08 }}
                style={{ originY: 0 }}
              />
              {blink && (
                <path d={`M${x - 8} 57q8 5 16 0`} fill="none" stroke={LINE} strokeWidth="2" />
              )}
            </g>
          ))}
          <g
            data-part="mouth"
            data-shape={mouth}
            stroke={LINE}
            strokeWidth="2.5"
            strokeLinecap="round"
          >
            {mouth === 'closed' && <path d="M50 70q10 9 20 0" fill="none" />}
            {mouth === 'open' && <path d="M49 69q11 3 22 0q-2 14 -11 14t-11 -14Z" fill={LINE} />}
            {mouth === 'round' && <ellipse cx="60" cy="74" rx="4.5" ry="5" fill={LINE} />}
          </g>
          <g
            data-part="scarf"
            fill="var(--team)"
            stroke={LINE}
            strokeWidth="2"
            strokeLinejoin="round"
          >
            <path d="M27 87Q60 101 93 87L91 96Q60 110 29 96Z" />
            <path d="M74 97l8 16q-6 4 -12 1l-3 -15Z" />
          </g>
          {/* Arms: a thick outline with a lighter stroke inside. */}
          {(
            [
              ['M26 74q-13 6 -13 19', leftArm, 1],
              ['M94 74q13 6 13 19', rightArm, 0],
            ] as const
          ).map(([d, angle, originX]) => (
            <motion.g
              key={d}
              data-part="arm"
              fill="none"
              strokeLinecap="round"
              initial={false}
              animate={{ rotate: typeof angle === 'number' ? angle : [...angle] }}
              transition={Array.isArray(angle) ? { duration: 1.8, ease: 'easeInOut' } : EASE}
              style={{ originX, originY: 0 }}
            >
              <path d={d} stroke={LINE} strokeWidth="12" />
              <path d={d} stroke="var(--surface)" strokeWidth="7" />
            </motion.g>
          ))}
        </motion.g>
      </motion.g>

      {mood === 'thinking' && (
        <g data-part="thought-dots" fill="var(--text-2)">
          {[
            [97, 30, 3],
            [105, 19, 4],
            [114, 6, 5],
          ].map(([cx, cy, r], i) => (
            <motion.circle
              key={r}
              cx={cx}
              cy={cy}
              r={r}
              initial={{ opacity: 0.3 }}
              animate={{ opacity: move ? [0.3, 1, 0.3] : 1 }}
              transition={move ? { ...loop(1.8), delay: i * 0.3 } : EASE}
            />
          ))}
        </g>
      )}
      {mood === 'cheering' && (
        <g data-part="sparkles" fill="var(--xp)">
          {[
            [12, 28, 9],
            [106, 22, 11],
            [96, 4, 6],
          ].map(([x, y, r], i) => (
            <motion.path
              key={x}
              d={star(x, y, r)}
              initial={{ scale: move ? 0 : 1 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: i * 0.2 }}
            />
          ))}
        </g>
      )}
      {mood === 'encouraging' && (
        <motion.path
          data-part="heart"
          d="M104 34C92 26 92 14 99 14Q103 14 104 19Q105 14 109 14C116 14 116 26 104 34Z"
          fill="var(--retry)"
          initial={{ opacity: 0, y: move ? 6 : 0 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        />
      )}
    </svg>
  );
}
