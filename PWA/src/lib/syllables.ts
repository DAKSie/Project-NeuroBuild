/**
 * A rough syllable split: right for most plain Filipino words, approximate for English.
 * shortcut: rule-based; store hand-checked splits per item if reviewers find wrong ones.
 */
export function syllables(word: string): string[] {
  const parts = word.match(
    /[^aeiou]*[aeiou](?:ng(?![aeiou])|(?!ng[aeiou])[^aeiou](?=[^aeiou]|$))?/gi,
  );
  if (!parts) return [word];
  const rest = word.slice(parts.join('').length);
  parts[parts.length - 1] += rest;
  return parts;
}
