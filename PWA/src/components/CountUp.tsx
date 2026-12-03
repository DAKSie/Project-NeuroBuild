import { animate, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';

/** Counts up from 0 with a gentle spring. */
export function CountUp({ to }: { to: number }) {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const controls = animate(0, to, {
      type: 'spring',
      duration: 1,
      bounce: 0.2,
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => controls.stop();
  }, [to, reduced]);
  return (
    <>
      <span aria-hidden="true">{reduced ? to : value}</span>
      <span className="sr-only">{to}</span>
    </>
  );
}
