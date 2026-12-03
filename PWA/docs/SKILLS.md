# Practice tracks

These are practice routes, **not diagnoses**. The app does not screen, test or label any child. The
tags below exist only in code, mock data and these docs.

| Tag   | Shown to the child | Practices                       | Games                                           | Evidence                                                                              |
| ----- | ------------------ | ------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------- |
| PHON  | Sound Lab          | Phonological awareness          | Rhyme Match, Sound Blender, Sound Chop          | Strong, especially when sounds are linked to letters                                  |
| ORTHO | Word Wall          | Sight words and letter patterns | Flash and Find, Which Looks Right, Pattern Hunt | Moderate for explicit pattern teaching and repeated reading                           |
| RAN   | Speedy Names       | Naming speed and fluency        | Name the Row, Switch Row, Syllable Trail        | Mixed or exploratory: naming speed predicts reading, but training it may not transfer |
| DUAL  | Sound and Speed    | Sounds and speed together       | Blend then Race, Chunk Reader                   | Exploratory as a combined routine                                                     |

## Routing (`src/lib/skillRouter.ts`)

- Each tag keeps a rolling accuracy (a generous Beta estimate that slowly forgets) and a rolling
  response time. A track needs practice only after two or more tries with a low estimate.
- Sounds only: more Sound Lab. Naming only: Speedy Names with Word Wall. Words only: Word Wall.
  Sounds and naming: Sound and Speed, taking turns with single tracks. Otherwise the tracks rotate.
- Never the same game twice in a row; never more than two speed games in a row.
- The buddy only words the suggestion. It never mentions a tag.

## Logged on the device

Tag, activity id, correct, response time, hints used, level and day. It is meant for a future
grown-up weekly view (skills practiced). The child sees no scores, and speed earns no extra XP.

## Limits of this prototype

Nothing listens to the child: the microphone is scripted and naming is self-paced taps. Speech
voices say single letter sounds poorly. Items and Filipino wording need review by a reading
specialist and a fluent speaker.
