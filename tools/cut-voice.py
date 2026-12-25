"""Cuts Lofi's recordings into one small file per line, for public/voice.
usage: cut-voice.py script.json raw-folder transcripts.json...
Each group in the script is one recording, raw-folder/<group>.mp3. The transcripts hold when each word was said."""
import json, re, subprocess, sys, pathlib
import numpy as np
script, raw, *trs = sys.argv[1:]
script, raw = json.load(open(script)), pathlib.Path(raw)
out = pathlib.Path(__file__).parent.parent / "public/voice"
RATE = 44100
squash = lambda t: re.sub(r"[^a-z0-9]", "", re.sub(r"/ˈ?swiːskæn/", "suiscan", re.sub(r"/wɔːl/", "wal", t.replace("/swiː/", "sui"))).lower())
def name(text):
    """The same short code lib/voice.ts works out, so nothing has to be looked up."""
    h = 0x811C9DC5
    for b in text.lower().encode("utf-16-le")[::2]: h = ((h ^ b) * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"
words = [ [w for w in t["words"] if w["type"] == "word"] for f in trs for t in json.load(open(f)).get("transcripts", []) ]
seen, bad = {}, []
for group, g in script.items():
    mine = next((w for w in words if squash("".join(x["text"] for x in w if "[" not in x["text"] and "]" not in x["text"]).replace("bored", "")) == squash("".join(g["lines"]))), None)
    f = raw / f"{group}.mp3"
    if mine is None or not f.exists(): bad.append(group); continue
    pcm = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
    said = [w for w in mine if "[" not in w["text"] and "]" not in w["text"]]
    cuts, i = [], 0
    for line in g["lines"]:
        want, got, start = squash(line), "", i
        while got != want and i < len(said): got += squash(said[i]["text"]); i += 1
        assert got == want, (group, line, got)
        cuts.append((said[start]["start"], said[i - 1]["end"]))
    loud = np.abs(pcm); block = RATE // 100
    env = np.array([loud[k : k + block].max() for k in range(0, len(loud) - block, block)])
    floor = max(0.012, np.percentile(env, 95) * 0.035)
    gain = 0.16 / np.sqrt(np.mean(pcm[loud > floor] ** 2)); 
    for k, (line, (a, b)) in enumerate(zip(g["lines"], cuts)):
        lo = cuts[k - 1][1] if k else 0
        hi = cuts[k + 1][0] if k + 1 < len(cuts) else len(pcm) / RATE
        # Out to the nearest quiet moment on each side, without touching the neighbours.
        s, e = int(a * 100), int(b * 100)
        while s > lo * 100 and s > 0 and env[min(s, len(env) - 1)] > floor: s -= 1
        while e < hi * 100 and e < len(env) - 1 and env[e] > floor: e += 1
        s, e = max(int(lo * 100), s - 4), min(int(hi * 100), e + 10)
        x = pcm[s * block : e * block].copy() * gain
        x = np.tanh(x * 1.05) * 0.95
        n = min(len(x) // 4, RATE // 80); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
        assert seen.setdefault(name(line), line).lower() == line.lower(), "two lines share a code"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-b:a", "56k", "-map_metadata", "-1", out / f"{name(line)}.mp3"], input=x.tobytes(), check=True)
        print(f"{group:20}{len(x)/RATE:5.1f}s {len(line)/(len(x)/RATE):4.0f}/s  edge {env[max(0,s)]/floor:4.1f} {env[min(e,len(env)-1)]/floor:4.1f}  {line}")
have = sorted(p.stem for p in out.glob("*.mp3"))
(out / "index.json").write_text(json.dumps(have))
print("lines", len(have), "missing groups", bad)
