# Generating speech clips

> **TODO before any commercial use:** the generated audio must be replaced with human recordings
> or a commercially licensed voice. The MMS models used here are licensed **CC-BY-NC-4.0
> (non-commercial)**. This is for the prototype only.

No account, card or API key is needed. The first run downloads the models (a few hundred MB with
the Python packages).

## Commands (from the `PWA/` folder)

```
pnpm audio:manifest
cd tools/audio && python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python generate_audio.py --lang fil --limit 5
```

On Windows activate with `.venv\Scripts\activate`. Use Python 3.10 to 3.12.

Then open `tools/audio/review.html` in a browser. If it sounds fine, run again without `--limit`:

```
python generate_audio.py --only-missing
```

Then run `pnpm build` (or restart `pnpm dev`) so the app picks the clips up.

| Flag                 | Meaning                                                |
| -------------------- | ------------------------------------------------------ |
| `--lang fil` or `en` | Only that language (default both)                      |
| `--limit N`          | Only the first N items                                 |
| `--only-missing`     | Skip clips that already exist                          |
| `--out PATH`         | Output folder (default `../../public/audio`)           |
| `--slow`             | Speak every clip slowly (items marked slow always are) |

**MP3 or WAV:** with [ffmpeg](https://ffmpeg.org) on the PATH, clips are loudness-normalized mono
MP3 at 64 kbps. Without it they are peak-normalized WAV, several times larger. Install ffmpeg
before a full run: every clip is precached for offline use, and the build warns above 25 MB.
Delete the old `.wav` files before remaking them as MP3.

## Google Colab (no local Python)

1. Run `pnpm audio:manifest`.
2. In a new notebook, upload `tools/audio/manifest.json`, `generate_audio.py`,
   `review_template.html` and `requirements.txt`.
3. Run:

   ```
   !pip install -q -r requirements.txt
   !python generate_audio.py --lang fil --limit 5 --out /content/audio
   ```

4. Listen with `from IPython.display import Audio; Audio('/content/audio/fil/FILE.mp3')`
   (Colab has ffmpeg).
5. Run again without `--limit`, then `!zip -r audio.zip audio` and download it.
6. Unzip into `PWA/public/audio/` so you have `public/audio/fil/...`, and run `pnpm build`.

## Review

`review.html` lists every clip with its text and a player. Mark each **Approve** or **Needs fix**
(remembered in that browser) and press **Download review results** to save a JSON file.

## Human recordings

Put a recording at `public/audio/override/{lang}/{id}.mp3` (id as shown in the review page). It
always wins over the generated clip.

## Notes

- Models are cached in `tools/audio/models/`, which is git-ignored. Never commit model files.
  Generated clips in `public/audio` can be committed.
- Single letters and invented syllables are the weakest clips. Check Sound Blender, Sound Chop and
  Syllable Trail carefully.
