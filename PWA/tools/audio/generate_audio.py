"""Makes spoken clips for the app with Meta's MMS voices. Prototype use only (CC-BY-NC-4.0).

Reads manifest.json (pnpm audio:manifest) and writes {out}/{lang}/{id}.mp3, or .wav without ffmpeg.
"""

import argparse
import json
import shutil
import subprocess
import tempfile
from pathlib import Path

import numpy as np
import torch
from scipy.io import wavfile
from transformers import AutoTokenizer, VitsModel

HERE = Path(__file__).resolve().parent
MODELS = {"fil": "facebook/mms-tts-tgl", "en": "facebook/mms-tts-eng"}
SLOW_RATE = 0.75
SYLLABLE_PAUSE = 0.35
MAX_PRECACHE_MB = 25


def trim(wave, rate, floor=0.01, pad=0.05):
    """Cuts leading and trailing silence, keeping a short breath on each side."""
    loud = np.flatnonzero(np.abs(wave) > floor * max(np.abs(wave).max(), 1e-9))
    if loud.size == 0:
        return wave
    edge = int(pad * rate)
    return wave[max(loud[0] - edge, 0) : loud[-1] + edge]


class Voice:
    def __init__(self, lang, device):
        name = MODELS[lang]
        print(f"Loading {name} (the first run downloads it)...", flush=True)
        cache = HERE / "models"
        self.tokenizer = AutoTokenizer.from_pretrained(name, cache_dir=cache)
        self.model = VitsModel.from_pretrained(name, cache_dir=cache).to(device).eval()
        self.device = device
        self.rate = self.model.config.sampling_rate
        self.can_slow = hasattr(self.model, "speaking_rate")
        self.normal = getattr(self.model, "speaking_rate", 1.0)

    def say(self, text, slow):
        if self.can_slow:
            self.model.speaking_rate = self.normal * (SLOW_RATE if slow else 1.0)
        inputs = self.tokenizer(text, return_tensors="pt").to(self.device)
        if inputs["input_ids"].shape[-1] == 0:
            raise ValueError(f"nothing speakable in {text!r}")
        torch.manual_seed(0)
        with torch.no_grad():
            wave = self.model(**inputs).waveform[0].cpu().numpy()
        return trim(wave, self.rate)

    def clip(self, item, slow):
        parts = item.get("syllables")
        if not parts:
            wave = self.say(item["text"], slow)
        else:
            pause = np.zeros(int(SYLLABLE_PAUSE * (1 if self.can_slow else 1.6) * self.rate), np.float32)
            pieces = []
            for syllable in parts:
                pieces += [self.say(syllable, slow), pause]
            wave = np.concatenate(pieces[:-1])
        peak = np.abs(wave).max()
        return wave * (0.89 / peak) if peak > 0 else wave


def save(wave, rate, target, ffmpeg):
    target.parent.mkdir(parents=True, exist_ok=True)
    pcm = (np.clip(wave, -1, 1) * 32767).astype(np.int16)
    if not ffmpeg:
        wavfile.write(target.with_suffix(".wav"), rate, pcm)
        return
    with tempfile.TemporaryDirectory() as folder:
        raw = Path(folder) / "clip.wav"
        wavfile.write(raw, rate, pcm)
        subprocess.run(
            [ffmpeg, "-y", "-loglevel", "error", "-i", str(raw), "-af", "loudnorm=I=-18:TP=-1.5",
             "-ac", "1", "-ar", "22050", "-b:a", "64k", str(target.with_suffix(".mp3"))],
            check=True,
        )


def review_page(items, out):
    """A page that works from disk: listen, mark, download the verdicts."""
    rows = []
    for item in items:
        for ext in ("mp3", "wav"):
            clip = out / item["lang"] / f"{item['id']}.{ext}"
            if clip.exists():
                src = Path("../../public/audio") / item["lang"] / clip.name
                if out != (HERE / "../../public/audio").resolve():
                    src = clip.as_uri()
                rows.append({"key": f"{item['lang']}/{item['id']}", "text": item["text"], "src": str(src).replace("\\", "/")})
                break
    template = (HERE / "review_template.html").read_text(encoding="utf-8")
    data = json.dumps(rows, ensure_ascii=False).replace("</", "<\\/")
    (HERE / "review.html").write_text(template.replace("/*CLIPS*/[]", data), encoding="utf-8")
    return len(rows)


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--lang", choices=sorted(MODELS), help="only this language (default: both)")
    parser.add_argument("--limit", type=int, help="only the first N items, for a quick test")
    parser.add_argument("--only-missing", action="store_true", help="skip clips that already exist")
    parser.add_argument("--out", default=str(HERE / "../../public/audio"))
    parser.add_argument("--slow", action="store_true", help="speak every clip slowly")
    args = parser.parse_args()

    manifest = json.loads((HERE / "manifest.json").read_text(encoding="utf-8"))
    out = Path(args.out).resolve()
    todo = [i for i in manifest if not args.lang or i["lang"] == args.lang][: args.limit]
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        print("ffmpeg is not installed: saving WAV files with peak normalization instead of MP3.")
    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"{len(todo)} clips on {device}.")

    voices, made, skipped, failed = {}, 0, 0, []
    for number, item in enumerate(todo, 1):
        target = out / item["lang"] / item["id"]
        exists = any(Path(f"{target}.{ext}").exists() for ext in ("mp3", "wav"))
        if args.only_missing and exists:
            skipped += 1
            continue
        try:
            if item["lang"] not in voices:
                voices[item["lang"]] = Voice(item["lang"], device)
            voice = voices[item["lang"]]
            wave = voice.clip(item, args.slow or item.get("slow", False))
            save(wave, voice.rate, Path(f"{target}.x"), ffmpeg)
            made += 1
            print(f"[{number}/{len(todo)}] {item['lang']}/{item['id']}", flush=True)
        except Exception as error:  # one bad item must not stop the batch
            failed.append(f"{item['lang']}/{item['id']}: {error}")
            print(f"[{number}/{len(todo)}] FAILED {failed[-1]}", flush=True)

    shown = review_page(manifest, out)
    size = sum(f.stat().st_size for f in out.rglob("*") if f.suffix in (".mp3", ".wav")) / 1e6
    print(f"\nDone: {made} made, {skipped} skipped, {len(failed)} failed.")
    print(f"Review {shown} clips: {HERE / 'review.html'}")
    print(f"Audio folder size: {size:.1f} MB")
    if size > MAX_PRECACHE_MB:
        print(f"WARNING: over {MAX_PRECACHE_MB} MB. Offline precaching will be heavy; use ffmpeg for MP3.")
    print("Rebuild the app (pnpm build) to include new clips.")
    raise SystemExit(1 if failed else 0)


if __name__ == "__main__":
    main()
