"""Pacing check for a Bang Motion timeline (see EDITING.md).
usage: python3 pacecheck.py <info.json> [--short]
Uses SFX cues as the visual-change markers (every pop/whoosh/stamp in engine.html is tied to something
appearing or moving). Prints WARN/FAIL lines; exit code 1 if any FAIL."""
import json, sys
info = json.load(open(sys.argv[1])); short = "--short" in sys.argv
D = info["D"]; chapters = info.get("chapters", [])
WARN_GAP, FAIL_GAP = (3.0, 4.5) if short else (6.0, 8.0)
JOLTS = {"stamp", "slash", "hit", "chapter"}
cues = sorted((t, typ) for typ, t, g in info["SFX"] if typ != "drop")
drops = sorted(t for typ, t, g in info["SFX"] if typ == "drop")
bad = 0
times = [0.0] + [t for t, _ in cues] + [D]
for a, b in zip(times, times[1:]):
    gap = b - a
    if gap > FAIL_GAP: print(f"FAIL  {a:7.2f}-{b:7.2f}s  {gap:4.1f}s with no visual change"); bad += 1
    elif gap > WARN_GAP: print(f"WARN  {a:7.2f}-{b:7.2f}s  {gap:4.1f}s with no visual change")
# too busy: more than 4 cues inside any 1.5 s window = visual mush risk
big = [t for t, typ in cues if typ != "tick"]  # ticks are counters/tallies, meant to be rapid
i = 0
while i < len(big):
    n = sum(1 for t in big[i:] if t - big[i] <= 1.5)
    if n > 4: print(f"WARN  {big[i]:7.2f}s  {n} cues in 1.5 s (visual mush?)"); i += n
    else: i += 1
# jolts and drops per chapter
bounds = [(c.get("start", 0), (chapters[k+1]["start"] if k+1 < len(chapters) else D), c.get("title", k))
          for k, c in enumerate(chapters)] or [(0, D, "all")]
for a, b, name in bounds:
    j = sum(1 for t, typ in cues if a <= t < b and typ in JOLTS)
    d = sum(1 for t in drops if a <= t < b)
    if j > 4: print(f"WARN  chapter '{name}': {j} big jolts (save them for the key moments)")
    if d > (2 if short else 1): print(f"FAIL  chapter '{name}': {d} music drops (max {2 if short else 1})"); bad += 1
# re-engagement (MrBeast manual): a big jolt in the first 30 s, and within +-30 s of every 3-minute mark
jolt_t = [t for t, typ in cues if typ in JOLTS] + drops
if not any(t <= 30 for t in jolt_t): print("WARN  no big jolt/surprise in the first 30 s"); 
if not short:
    m = 180
    while m < D - 60:
        if not any(abs(t - m) <= 30 for t in jolt_t):
            print(f"FAIL  no re-engagement beat near {m//60}:00 (add a surprise + stamp/slam/musicDrop within 30 s)"); bad += 1
        m += 180
print(f"{len(cues)} visual cues over {D:.1f}s = one every {D/max(1,len(cues)):.1f}s; {len(drops)} music drops; {'FAIL' if bad else 'OK'}")
sys.exit(1 if bad else 0)
