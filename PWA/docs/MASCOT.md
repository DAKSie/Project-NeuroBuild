# The mascot

The default buddy is an original character, drawn and animated in
`src/components/buddy/renderers/SvgRenderer.tsx`. Its name and renderer are set in
`src/config/buddy.ts` (`BUDDY_NAME`, `BUDDY_RENDERER`).

## Moods

`idle`, `talking`, `thinking`, `cheering`, `encouraging`, `waving`, `listening`. Screens set them through
`useBuddyMood().setMood(mood, { holdMs })`. Anything spoken through `src/lib/tts.ts` switches the
buddy to `talking` and back; with no voice (or sound off) the talking is timed from the text length.

## Change the character

Edit the shapes in `SvgRenderer.tsx`. Parts are marked with `data-part`: body, left-eye, right-eye,
eyelid, mouth (`closed`, `open`, `round`), cheeks, arm, scarf, thought-dots, sparkles, heart. Colors
come from the tokens in `src/styles/tokens.css`. Keep it calm: no sad face, no fast repeats.

## Rive

1. In Figma, build the character with one layer per moving part and export each part as SVG.
2. In the Rive editor, import the SVGs, rig them, and animate each mood.
3. Create a state machine named exactly `BuddyStateMachine` with these inputs:

   | Input       | Type    | Used for    |
   | ----------- | ------- | ----------- |
   | `talking`   | boolean | talking     |
   | `thinking`  | boolean | thinking    |
   | `cheer`     | trigger | cheering    |
   | `encourage` | trigger | encouraging |
   | `wave`      | trigger | waving      |

4. Export for runtime and save as `public/mascot/buddy.riv`.
5. Set `BUDDY_RENDERER = 'rive'` and run `pnpm build`.

The Rive runtime (`.wasm`) is bundled and precached. Keep `@rive-app/canvas` pinned to the version
`@rive-app/react-canvas` depends on, or the runtime and the code will not match.

## Lottie

Add `idle.lottie`, `talking.lottie`, `thinking.lottie`, `cheering.lottie`, `encouraging.lottie` and
`waving.lottie` to `public/mascot/`, then set `BUDDY_RENDERER = 'lottie'`.

**Reminder:** all six files must come from one consistent character set. Check each animation's
license and credit its author in `CREDITS.md`.

`listening` has no Rive input or Lottie file of its own: Lottie plays `idle.lottie`.

## Fallback

If a file is missing or will not load, the SVG buddy appears instead, without a message.
Reduced motion keeps only blinking and mouth shapes for the SVG buddy; a Rive or Lottie file has to
be authored calmly, as it is played as made.
