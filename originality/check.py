#!/usr/bin/env python3
"""Is this video too much like our last ones? See originality/README.md.
check.py check plan.json   compare with the last 5 of the same brand and kind (exit 1 on FAIL)
check.py add plan.json     add it to log.jsonl (the full script is not stored)"""
import json, re, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
LOG = HERE / "log.jsonl"
NOTES = HERE / "kai-notes.md"
OPENINGS = {"danger", "surprise", "how-does-it", "wrong-then-right", "freeze-before", "argument"}
STYLES = {"night", "weather", "golden", "macro", "one-take", "first-person", "side-by-side", "time-lapse", "slow-motion"}
NEED = ["brand", "kind", "date", "title", "format", "opening", "setting", "beats", "hook", "take", "music", "desc", "script"]
KEEP = NEED[:-1] + ["story", "scene", "style"]
IMAGINED = re.compile(r"\b(picture|imagine|say you|say a|let's say|what if|suppose)\b", re.I)
STORY = re.compile(r"\b(on my (last )?(job|crew|site)|my (crew|boss|foreman)|(guy|kid|man) on (my|our) crew|"
                   r"(i|we)('ve| have)? (once |just |actually )?(saw|seen|worked|had a (guy|client|customer|job))|"
                   r"(last|the other) (week|month|year|day) (on|at) (a|the|my|our) (job|site)|years in the trades?|"
                   r"when i (was|started|worked))\b", re.I)


def style(row):
    return (str(row.get("style") or "").strip().lower().split() or [""])[0].strip(":,.")


def words(s):
    return re.findall(r"[a-z0-9']+", str(s).lower().replace("\u2019", "'"))


def overlap(a, b):
    a, b = set(words(a)), set(words(b))
    return len(a & b) / min(len(a), len(b)) if min(len(a), len(b)) >= 4 else 0


def same(a, b):
    return words(a) == words(b)


def recent(plan):
    rows = [json.loads(l) for l in LOG.read_text().splitlines() if l.strip()] if LOG.exists() else []
    rows = [r for r in rows if r["brand"] == plan["brand"] and r["kind"] == plan["kind"] and r["title"] != plan["title"]]
    return rows[-5:]


def check(plan):
    out = [f"missing: {k}" for k in NEED if not str(plan.get(k, "")).strip()]
    if out:
        return out
    if plan["brand"] not in ("hardhat", "benchwarmer", "chef-knife") or plan["kind"] not in ("short", "long"):
        return ["brand must be hardhat, benchwarmer or chef-knife, kind must be short or long"]
    if plan["opening"] not in OPENINGS:
        out.append("opening must be one of: " + ", ".join(sorted(OPENINGS)))
    if style(plan) not in STYLES:
        out.append("style must start with one of: " + ", ".join(sorted(STYLES)))
    if len(words(plan["take"])) < 5:
        out.append("take: too short to be an opinion")
    elif " ".join(words(plan["take"])) not in " ".join(words(plan["script"])):
        out.append("take: that line is not in the script")
    ids = {m[0]: m[1] for m in re.findall(r"^(K\d+) \| (\w+)", NOTES.read_text(), re.M)} if NOTES.exists() else {}
    story = plan.get("story") or ""
    if story and ids.get(story) != "unused":
        out.append(f"story: {story} is not an unused note in kai-notes.md")
    hit = STORY.search(plan["script"].replace("\u2019", "'"))
    if hit and not story:
        out.append(f'MADE-UP STORY: "{hit.group(0)}" with no kai-notes id. Must be fixed')
    scene = plan.get("scene") or ""
    if scene:
        if plan["brand"] != "hardhat":
            out.append("scene: imagined scenes are for Hard Hat only")
        if not IMAGINED.search(scene.replace("\u2019", "'")):
            out.append('scene: must be plainly imagined ("picture", "imagine", "say you"). Must be fixed')
        if " ".join(words(scene)) not in " ".join(words(plan["script"])):
            out.append("scene: that line is not in the script")
    past = recent(plan)
    if scene and past and words(past[-1].get("scene", ""))[:2] == words(scene)[:2]:
        out.append("scene: same lead-in as the last one")
    if past:
        last = past[-1]
        for k in ("opening", "setting", "music"):
            if same(plan[k], last[k]):
                out.append(f'{k}: same as the last one ("{last["title"]}")')
    used = [r["title"] for r in past[-3:] if style(r) and style(r) == style(plan)]
    if used:
        out.append(f'style: {style(plan)} was just used ("{used[-1]}")')
    for r in past:
        for k, limit in (("hook", .7), ("take", .7), ("desc", .7), ("scene", .7)):
            if overlap(plan.get(k, ""), r.get(k, "")) >= limit:
                out.append(f'{k}: nearly the same as "{r["title"]}"')
    if len(past) >= 3 and all(str(r["beats"]) == str(plan["beats"]) for r in past[-3:]):
        out.append(f'beats: {plan["beats"]} again, same as the last three')
    return out


def main():
    if len(sys.argv) != 3 or sys.argv[1] not in ("check", "add"):
        sys.exit(__doc__)
    plan = json.loads(Path(sys.argv[2]).read_text())
    if sys.argv[1] == "check":
        bad = check(plan)
        print("\n".join("FAIL " + b for b in bad) or "OK different enough")
        sys.exit(1 if bad else 0)
    missing = [k for k in NEED[:-1] if not str(plan.get(k, "")).strip()]
    if missing:
        sys.exit("missing: " + ", ".join(missing))
    old = LOG.read_text() if LOG.exists() else ""
    if any(json.loads(l)["title"] == plan["title"] and json.loads(l)["date"] == plan["date"] for l in old.splitlines() if l.strip()):
        print("already logged")
        return
    with LOG.open("a") as f:
        f.write(json.dumps({k: plan.get(k, "") for k in KEEP}, ensure_ascii=False) + "\n")
    print("logged")


if __name__ == "__main__":
    main()
