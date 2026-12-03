# Microphone test on real devices

**Automated tests cannot prove that a real microphone works.** They use a fake recognizer. This
checklist must be done by hand.

The mic needs **https** (or `localhost`). A phone opening your computer's IP address over http will
not work: use a deploy preview or an https tunnel.

## Android phone, Chrome

- [ ] Open `https://YOUR-ADDRESS/#/dev/mic`. "Secure context" says yes.
- [ ] Tap "Request microphone" and allow it.
- [ ] Speak. The level meter moves and the peak rises above 10%. (Note the active input name.)
- [ ] Pick `fil-PH`, tap "Start listening", speak. Note the result or error code.
- [ ] Repeat with `en-US` (and `tl-PH`, `en-PH`). Note which work.
- [ ] Say three Filipino words and record what came back:

  | Said   | Heard | Confidence |
  | ------ | ----- | ---------- |
  | puno   |       |            |
  | bahay  |       |            |
  | saging |       |            |

- [ ] Say three English words:

  | Said   | Heard | Confidence |
  | ------ | ----- | ---------- |
  | frog   |       |            |
  | house  |       |            |
  | banana |       |            |

- [ ] In the app, use "Say it" on a story: the voice finishes before the mic starts.
- [ ] Block the mic in site settings and try "Say it": it says so and offers record and compare.
- [ ] Turn on airplane mode and try: it reports the problem, with no pretend success.
- [ ] Tap "Copy diagnostics" and paste the report into chat.

## iPhone, Safari

- [ ] Repeat every step above. On iOS, Siri or Dictation may need to be on for recognition.
- [ ] Record and compare: "Hear yourself" plays your take.
- [ ] Tap "Copy diagnostics" and paste the report.

## Afterwards

Fill in the browser table in `DECISIONS.md`.
