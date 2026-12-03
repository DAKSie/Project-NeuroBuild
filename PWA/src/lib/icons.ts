/**
 * Every icon in the app, by meaning. Two sets only: "ph" (Phosphor, follows currentColor) for
 * functional icons and "fluent-emoji-flat" (colorful) for avatars, stickers and rewards.
 * `pnpm icons:check` verifies each name against Iconify.
 */
export const ICONS = {
  home: 'ph:house',
  play: 'ph:play-circle',
  friends: 'ph:users',
  me: 'ph:user-circle',
  buddy: 'ph:smiley',
  teamQuest: 'ph:users-three',
  speaker: 'ph:speaker-high',
  microphone: 'ph:microphone',
  ear: 'ph:ear',
  hint: 'ph:lightbulb',
  check: 'ph:check',
  done: 'ph:check-circle',
  retry: 'ph:arrow-counter-clockwise',
  refresh: 'ph:arrows-clockwise',
  back: 'ph:arrow-left',
  forward: 'ph:arrow-right',
  settings: 'ph:sliders-horizontal',
  easier: 'ph:text-aa',
  lock: 'ph:lock',
  block: 'ph:prohibit',
  report: 'ph:flag',
  install: 'ph:download-simple',
  pointer: 'ph:hand-pointing',
  pencil: 'ph:pencil-simple',
  privacy: 'ph:shield-check',
  device: 'ph:device-mobile',
  handshake: 'ph:handshake',
  freeze: 'ph:snowflake',
  starEmpty: 'ph:star',
  reading: 'ph:book-open',
  numbers: 'ph:math-operations',
  handwriting: 'ph:pencil-line',

  xp: 'fluent-emoji-flat:star',
  star: 'fluent-emoji-flat:glowing-star',
  streak: 'fluent-emoji-flat:seedling',
  trophy: 'fluent-emoji-flat:trophy',
  celebrate: 'fluent-emoji-flat:party-popper',
  rainbow: 'fluent-emoji-flat:rainbow',
  rocket: 'fluent-emoji-flat:rocket',

  avatarFox: 'fluent-emoji-flat:fox',
  avatarPanda: 'fluent-emoji-flat:panda',
  avatarFrog: 'fluent-emoji-flat:frog',
  avatarOwl: 'fluent-emoji-flat:owl',
  avatarTurtle: 'fluent-emoji-flat:turtle',
  avatarLion: 'fluent-emoji-flat:lion',

  stickerStar: 'fluent-emoji-flat:star',
  stickerBalloon: 'fluent-emoji-flat:balloon',
  stickerRainbow: 'fluent-emoji-flat:rainbow',
  stickerTurtle: 'fluent-emoji-flat:turtle',
  stickerHeart: 'fluent-emoji-flat:red-heart',
  stickerRocket: 'fluent-emoji-flat:rocket',
} as const;

export type IconName = keyof typeof ICONS;
