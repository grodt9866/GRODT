#!/usr/bin/env python3
"""Keep 3D stand-ins coming (Kai, Dec 31, 2026: "Why do we stop making videos?"). A failed backup used to end there, so the list stayed empty.
While fewer than WANT stand-ins are unused, start ONE backup job: the unfinished REDO that was worked on longest ago, else a new topic.
Never two at once, at most PER_DAY starts in 24 hours (each uses Claude for up to 5 hours). Quality bar unchanged (playbooks/backup.md).
Env: GH_TOKEN, REPO, BUFFER_API_KEY, DRY_RUN=true to only print."""
import datetime as dt, glob, json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", "..")
WANT, PER_DAY = 2, 3


def pick(redos, topics, made):
    """redos: [(last commit time, slug)]; topics: backup_topics.json list; made: slugs that already have a mech3d folder."""
    if redos:
        slug = min(redos)[1]
        return f"redo {slug.replace('-', ' ')}, folder mech3d {slug}"
    return next((t["topic"] for t in topics if t["slug"] not in made), None)


def decide(ready, runs, now, redos, topics, made):
    mine = [r for r in runs if r["display_title"].endswith(": short-backup")]
    if ready >= WANT: return None, f"{ready} stand-ins ready"
    if any(r["status"] != "completed" for r in mine): return None, "a backup is already being made"
    day = [r for r in mine if now - dt.datetime.fromisoformat(r["created_at"].replace("Z", "+00:00")) < dt.timedelta(hours=24)]
    if len(day) >= PER_DAY: return None, f"{len(day)} backups started in the last 24 hours, next one later"
    t = pick(redos, topics, made)
    return t, f"{ready} stand-ins ready" if t else "NO TOPICS LEFT: add some to tools/tiktok-shop/backup_topics.json"


def main():
    sys.path.insert(0, os.path.join(ROOT, "tools", "tiktok-shop"))
    import fallback as f
    if f.SHOP_ONLY:
        return print("TikTok is shop videos only since Jan 1, 2027: no stand-ins needed, nothing to start")
    repo, now = os.environ["REPO"], dt.datetime.now(dt.timezone.utc)
    videos = json.load(open(f"{ROOT}/tools/tiktok-shop/reserve.json", encoding="utf-8"))["videos"]
    ready = 0
    if videos:
        b, posts, cur = f.Buffer(os.environ["BUFFER_API_KEY"].strip()), [], None
        while True:
            a = {"organizationId": f.ORG, "channelIds": [f.CHAN], "first": 100}
            r = b.tool("list_posts", {**a, **({"after": cur} if cur else {})})
            posts += [e["node"] for e in r["edges"]]
            if not r["pageInfo"]["hasNextPage"]: break
            cur = r["pageInfo"]["endCursor"]
        ready = len(f.unused(videos, posts))
    api = lambda *a: subprocess.run(["gh", "api", *a], capture_output=True, text=True, check=True).stdout
    runs = json.loads(api(f"repos/{repo}/actions/workflows/hardhat-agents.yml/runs?event=workflow_dispatch&per_page=50"))["workflow_runs"]
    redos = []
    for p in glob.glob(f"{ROOT}/mech3d/*/REDO.md"):
        slug = os.path.basename(os.path.dirname(p))
        redos.append((json.loads(api(f"repos/{repo}/commits?path=mech3d/{slug}&per_page=1"))[0]["commit"]["committer"]["date"], slug))
    made = {os.path.basename(os.path.dirname(p)) for p in glob.glob(f"{ROOT}/mech3d/*/")}
    topics = json.load(open(f"{ROOT}/tools/tiktok-shop/backup_topics.json", encoding="utf-8"))["topics"]
    t, why = decide(ready, runs, now, redos, topics, made)
    print(why, "->", t or "nothing to start")
    if t and os.environ.get("DRY_RUN") != "true":
        api("-X", "POST", f"repos/{repo}/actions/workflows/hardhat-agents.yml/dispatches", "-f", "ref=main", "-f", "inputs[job]=short-backup",
            "-f", f"inputs[topic]={t}", "-f", "inputs[dry_run]=false")
        print("started")


if __name__ == "__main__":
    main()
