import type { ReactNode } from 'react';

export const TEXT_STYLES = ['wide', 'standard', 'italic', 'cursive'] as const;
export type TextStyle = (typeof TEXT_STYLES)[number];

export const READING_FONT: Record<TextStyle, string> = {
  wide: "'Lexend', sans-serif",
  standard: "'Inter', sans-serif",
  italic: "'Inter', sans-serif",
  cursive: "'Playpen Sans', cursive",
};

export function TextBlock({ textStyle, children }: { textStyle: TextStyle; children: ReactNode }) {
  return (
    <p
      className="text-block m-0 rounded-card border-[1.5px] border-line bg-surface p-4"
      data-style={textStyle}
      style={{ fontFamily: READING_FONT[textStyle] }}
    >
      {children}
    </p>
  );
}
