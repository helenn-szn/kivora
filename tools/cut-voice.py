"""Cuts Lofi's recordings into passages for public/voice.
usage: cut-voice.py units.json raw-folder recordings.json transcripts-folder
units.json      every passage he says, line by line (tools/voice-units.mts)
recordings.json what each raw recording was asked to say, line by line: {name: {lines, says}}
Passages already in public/voice are left alone. A passage recorded in one go is kept in one piece, with his own pauses. One made of separate takes is joined with a short, even pause."""
import glob, json, re, subprocess, sys, pathlib
import numpy as np
units, raw, asked = json.load(open(sys.argv[1])), pathlib.Path(sys.argv[2]), json.load(open(sys.argv[3]))
out = pathlib.Path(__file__).parent.parent / "public/voice"
RATE, GAP = 44100, 0.32
block = RATE // 100
squash = lambda t: re.sub(r"[^a-z0-9]", "", t.lower())

def name(lines):
    """The same short code lib/voice.ts works out, so nothing has to be looked up."""
    h = 0x811C9DC5
    for b in "|".join(lines).lower().encode("utf-16-le")[::2]: h = ((h ^ b) * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"
def spoken(words):
    """Drops the stage directions, which can be more than one word: [long pause]."""
    found, inside = [], False
    for w in words:
        inside = inside or "[" in w["text"]
        if not inside: found.append(w)
        if "]" in w["text"]: inside = False
    return found

heard = {}
for f in glob.glob(sys.argv[4] + "/*"):
    try: got = json.load(open(f))
    except ValueError: continue
    for t in got.get("transcripts") or []:
        s = spoken([w for w in t["words"] if w["type"] == "word"])
        heard[squash("".join(w["text"] for w in s))] = s

class Take:
    def __init__(self, key, g):
        words = heard.get(squash("".join(g["says"])))
        assert words, f"no timings for {key}"
        self.key, self.lines, self.at, i = key, g["lines"], [], 0
        for say in g["says"]:
            got, start = "", i
            while got != squash(say) and i < len(words): got += squash(words[i]["text"]); i += 1
            assert got == squash(say), (key, say, got)
            self.at.append((words[start]["start"], words[i - 1]["end"]))
        self.pcm = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", raw / f"{key}.mp3", "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
        loud = np.abs(self.pcm)
        self.env = np.array([loud[k : k + block].max() for k in range(0, len(loud) - block, block)])
        self.floor = max(0.012, np.percentile(self.env, 95) * 0.035)
        self.gain = 0.15 / np.sqrt(np.mean(self.pcm[loud > self.floor] ** 2))
    def cut(self, i, j):
        """Lines i to j, out to the nearest quiet moment on each side without touching the neighbours."""
        a, b = self.at[i][0], self.at[j][1]
        lo = self.at[i - 1][1] if i else 0
        hi = self.at[j + 1][0] if j + 1 < len(self.at) else len(self.pcm) / RATE
        s, e = int(a * 100), min(int(b * 100), len(self.env) - 1)
        while s > lo * 100 and self.env[min(s, len(self.env) - 1)] > self.floor: s -= 1
        while e < hi * 100 and e < len(self.env) - 1 and self.env[e] > self.floor: e += 1
        s, e = max(int(lo * 100), s - 4), min(int(hi * 100), e + 12)
        x = np.tanh(self.pcm[s * block : e * block] * self.gain * 1.05) * 0.95
        n = min(len(x) // 4, RATE // 60)
        x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
        return x, [max(0, self.at[k][0] - s / 100) for k in range(i, j + 1)]

takes = [Take(k, g) for k, g in asked.items() if (raw / f"{k}.mp3").exists()]
had = json.loads((out / "index.json").read_text())
wanted = {name(lines) for lines in units}
for old in out.glob("*.mp3"):
    if old.stem not in wanted: old.unlink()
# What's already recorded stays as it is, so only new passages need their raw recordings.
index = {f: had[f] for f in (name(lines) for lines in units) if f in had and (out / f"{f}.mp3").exists()}
missing, whole, joined, kept = [], 0, 0, set(index)
for lines in units:
    if name(lines) in kept: continue
    best = None
    for t in takes:
        for i in range(len(t.lines) - len(lines) + 1):
            if t.lines[i : i + len(lines)] == lines: best = (t, i); break
        if best: break
    if best and re.search(r"-p\d+$|^t-", best[0].key):
        x, at = best[0].cut(best[1], best[1] + len(lines) - 1); whole += 1
    else:
        where = [best and (best[0], best[1] + k) or next(((t, t.lines.index(l)) for t in takes if l in t.lines), None) for k, l in enumerate(lines)]
        if None in where: missing.append(lines); continue
        x, at, joined = np.zeros(0, np.float32), [], joined + 1
        for t, i in where:
            piece, first = t.cut(i, i)
            if len(x): x = np.concatenate([x, np.zeros(int(GAP * RATE), np.float32)])
            at.append(len(x) / RATE + first[0]); x = np.concatenate([x, piece])
    f = name(lines)
    assert f not in index, ("two passages share a code", lines)
    index[f] = [0] + [round(float(a), 2) for a in at[1:]]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-b:a", "48k", "-map_metadata", "-1", out / f"{f}.mp3"], input=x.astype(np.float32).tobytes(), check=True)
    print(f"{len(x)/RATE:5.1f}s {len(' '.join(lines))/(len(x)/RATE):4.0f}/s {at and [round(a,1) for a in at]} {lines[0][:50]}")
(out / "index.json").write_text(json.dumps(index, separators=(",", ":")))
print("passages", len(index), "kept", len(kept), "whole", whole, "joined", joined, "missing", missing)
