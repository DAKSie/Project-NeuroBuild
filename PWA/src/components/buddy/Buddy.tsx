import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { BUDDY_RENDERER, type RendererName } from '../../config/buddy';
import SvgRenderer from './renderers/SvgRenderer';
import type { BuddyRenderer, Mood } from './renderers/types';

export type { Mood };

const SIZES = { sm: 56, md: 96, lg: 160 } as const;

// Loaded only when chosen, so the default buddy costs nothing extra to start.
const FILE_RENDERERS: Record<Exclude<RendererName, 'svg'>, BuddyRenderer> = {
  rive: lazy(() => import('./renderers/RiveRenderer')),
  lottie: lazy(() => import('./renderers/DotLottieRenderer')),
};

class Guard extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** True while the tab is hidden or the buddy is scrolled out of view. */
function useUnseen() {
  const ref = useRef<HTMLSpanElement>(null);
  const [hidden, setHidden] = useState(false);
  const [away, setAway] = useState(false);
  useEffect(() => {
    const check = () => setHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', check);
    const watcher =
      typeof IntersectionObserver === 'undefined'
        ? undefined
        : new IntersectionObserver(([entry]) => setAway(!entry.isIntersecting));
    if (ref.current) watcher?.observe(ref.current);
    return () => {
      document.removeEventListener('visibilitychange', check);
      watcher?.disconnect();
    };
  }, []);
  return { ref, unseen: hidden || away };
}

interface Props {
  mood: Mood;
  size?: keyof typeof SIZES;
  onReady?: () => void;
  /** No animation: for a second buddy on a screen that already has a lively one. */
  still?: boolean;
  renderer?: RendererName;
}

export function Buddy({ mood, size = 'md', onReady, still, renderer = BUDDY_RENDERER }: Props) {
  const [failed, setFailed] = useState(false);
  const [fail] = useState(() => () => setFailed(true));
  const { ref, unseen } = useUnseen();
  const props = { mood, px: SIZES[size], paused: unseen || Boolean(still), onReady, onFail: fail };
  const svg = <SvgRenderer {...props} />;
  const File = renderer === 'svg' || failed ? null : FILE_RENDERERS[renderer];
  return (
    <span ref={ref} aria-hidden="true" className="inline-block shrink-0 leading-none">
      {File ? (
        <Guard onFail={fail}>
          <Suspense fallback={svg}>
            <File {...props} />
          </Suspense>
        </Guard>
      ) : (
        svg
      )}
    </span>
  );
}
