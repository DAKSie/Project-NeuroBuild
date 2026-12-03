# Practice tracks

GabAi covers reading and spelling. These are practice routes, **not diagnoses**. The app does not
screen or label any child. The tags below exist only in code, mock data and these docs.

| Tag   | Shown to the child | Practices                       | Games                                                                | Evidence                                                                              |
| ----- | ------------------ | ------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| PHON  | Sound Lab          | Phonological awareness          | Rhyme Match, Sound Blender, Sound Chop                               | Strong, especially when sounds are linked to letters                                  |
| ORTHO | Word Wall          | Sight words, patterns, spelling | Flash and Find, Which Looks Right, Pattern Hunt, Underline Detective | Moderate for explicit pattern teaching and spelling practice                          |
| RAN   | Speedy Names       | Naming speed and fluency        | Name the Row, Switch Row (letters and colors), Syllable Trail        | Mixed or exploratory: naming speed predicts reading, but training it may not transfer |
| DUAL  | Sound and Speed    | Sounds and speed together       | Blend then Race, Chunk Reader                                        | Exploratory as a combined routine                                                     |

Star map groups: Sounds (PHON), Words (ORTHO, shared words and stories), Speed (RAN and DUAL).

## Difficulty (`src/lib/difficulty.ts`)

- Starting band 1 to 6 from grade, or from age when the grade is "Not sure". Theme band (young,
  middle, older) comes from age alone.
- Each track moves up after 3 successes in a row and down after 2 hard misses, one band at a time.
- The warm-up nudges Sound Lab and Word Wall by one. Naming warm-ups are self-paced taps, so they
  do not move Speedy Names.
- Underline Detective has 8 sentences per band and language, with themes by age. Bands 1 to 3 copy
  the word; bands 4 to 6 recall it.
- The other games run easier to harder in list order and are marked for all ages. Their difficulty
  numbers are provisional and their pictures are shared by all ages.

## Routing (`src/lib/skillRouter.ts`)

- Each tag keeps a rolling accuracy and response time. A track needs practice only after two or more
  tries with a low estimate.
- Sounds only: more Sound Lab. Naming only: Speedy Names with Word Wall. Words only: Word Wall.
  Sounds and naming: Sound and Speed, taking turns with single tracks. Otherwise they rotate.
- Never the same game twice in a row; never more than two speed games in a row.
- The buddy only words the suggestion.

## Logged on the device

Games: tag, activity, correct, response time, hints, level and day. Underline Detective: typed text,
target, edit distance, error type, hints, mode and difficulty. Used for routing and plain-language
tips in Grown-up settings. The child sees no scores, and speed earns no extra XP.

## Limits

The microphone is scripted unless the experimental option is on. Items, syllable splits and all
Filipino wording need review by a reading specialist and a fluent speaker.
