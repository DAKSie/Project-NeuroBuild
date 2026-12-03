import type { ComponentType } from 'react';

export const MOODS = [
  'idle',
  'talking',
  'thinking',
  'cheering',
  'encouraging',
  'waving',
  'listening',
] as const;
export type Mood = (typeof MOODS)[number];

export interface RendererProps {
  mood: Mood;
  /** Width and height in pixels. */
  px: number;
  /** True while hidden, off screen or deliberately still. */
  paused: boolean;
  onReady?: () => void;
  /** Call when the mascot file cannot be used: the SVG buddy takes over. */
  onFail: () => void;
}

export type BuddyRenderer = ComponentType<RendererProps>;
