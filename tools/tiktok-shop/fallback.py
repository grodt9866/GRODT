#!/usr/bin/env python3
"""6 AM and 6 PM TikTok stand-in (both slots since Kai, Dec 28, 2026, 10:16 PM: "Shop at 6 AM and 6 PM", "6 am if the shop video fails, a normal video goes up") (Kai, Dec 28, 2026: "if the shop video fails, then a normal video gets posted in its place until the shop video can pass").
On GitHub before each slot: if no shop video is scheduled for today's 6 AM or 6 PM, book the next Short from reserve.json there. No Claude usage.
Reads slots.json ("<date> 6AM" or "<date>" for 6 PM = "shop": the Mac run confirmed it in TikTok Studio) and Buffer. Books at most one post per slot, never within 5 hours
of another TikTok post, and never a Short that is already on TikTok. It never moves the 12 AM or 12 PM Shorts.
Env: BUFFER_API_KEY, DRY_RUN=true to only print. NOW=<ISO time> for tests."""
import datetime as dt, json, os, sys, time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "catch-up"))
from yt_guard import Buffer, DEN, key, when

HERE = os.path.dirname(os.path.abspath(__file__))
ORG, CHAN = "6b10adf8999eacb414486037", "6b1244458541f09ecb3cd386"   # Hard Hat, TikTok hardhat258
GAP = dt.timedelta(hours=5)
# slot: (hour, opens, last). Before it opens the shop run may still pass; after 6:50 it is too close to the next Short
SLOTS = {"6AM": (6, dt.time(3, 0), dt.time(6, 50)), "6PM": (18, dt.time(14, 0), dt.time(18, 50))}
LOW = 2
# Kai, Jan 1, 2027, 6:10 PM: "the shop videos are passing now tik tok only posts shop videos".
# True: no stand-ins. Any normal video a job still books on TikTok in Buffer is saved as a draft (never deleted). Shop videos are in TikTok Studio, not Buffer.
SHOP_ONLY = True


def shop_set(day, slots, log, slot="6PM"):
    """True when a shop video holds today's slot, by slots.json or a scheduled line in log.json."""
    if slots.get(f"{day} {slot}") == "shop" or (slot == "6PM" and slots.get(day) == "shop"):
        return True
    rows = []
    def walk(o):
        if isinstance(o, list):
            for x in o: walk(x)
        elif isinstance(o, dict):
            if "slot" in o and "result" in o: rows.append(o)
            else:
                for x in o.values(): walk(x)
    walk(log)
    return any((r.get("date") == day or day in str(r["slot"])) and slot in str(r["slot"]).replace(" ", "")
               and str(r["result"]).lower().startswith(("scheduled", "posted")) for r in rows)


def unused(videos, posts):
    on = {key(p) for p in posts if p["status"] in ("sent", "sending", "scheduled")}
    # New style only (Kai, Dec 29, 2026: deleted a stand-in "because it did not use the new animation style")
    return [v for v in videos if v.get("look") == "3D" and key(v) not in on]


def to_hold(posts):
    """Every post still waiting in Buffer for TikTok. Sent, sending, failed and draft posts are left alone."""
    return [p for p in posts if p["status"] == "scheduled"]


def hold_all(b, dry):
    posts, cur = [], None
    while True:
        r = b.tool("list_posts", {"organizationId": ORG, "channelIds": [CHAN], "status": ["scheduled"], "first": 100, **({"after": cur} if cur else {})})
        posts += [e["node"] for e in r["edges"]]
        if not r["pageInfo"]["hasNextPage"]: break
        cur = r["pageInfo"]["endCursor"]
    bad = 0
    for p in to_hold(posts):
        print("TikTok is shop videos only, saving as draft:", p["id"], p.get("dueAt"), key(p))
        if not dry:
            got = b.tool("edit_post", {"postId": p["id"], "saveToDraft": True})
            bad += got.get("status") != "draft"
    print(f"{len(posts)} normal TikTok posts were waiting")
    if bad: sys.exit(f"{bad} could not be saved as a draft")


def decide(now, slots, log, videos, posts):
    """(video, time, why). video None = nothing to do."""
    now = now.astimezone(DEN); day = str(now.date())
    slot = next((s for s, (_, a, z) in SLOTS.items() if a <= now.time() <= z), None)
    if not slot:
        return None, None, "outside 3:00-6:50 AM and 2:00-6:50 PM Denver"
    if shop_set(day, slots, log, slot):
        return None, None, f"a shop video holds today's {slot}"
    at = max(now.replace(hour=SLOTS[slot][0], minute=0, second=0, microsecond=0), (now + dt.timedelta(minutes=6)).replace(second=0, microsecond=0))
    for p in posts:
        if p["status"] in ("sent", "sending", "scheduled") and when(p) and abs(when(p) - at) < GAP:
            return None, None, f"another TikTok post is within 5 hours ({when(p).astimezone(DEN):%I:%M %p})"
    left = unused(videos, posts)
    return (left[0], at, f"no shop video for {slot}") if left else (None, None, "EMPTY: no stand-ins left")


def main():
    dry = os.environ.get("DRY_RUN") == "true"
    if SHOP_ONLY:
        return hold_all(Buffer(os.environ["BUFFER_API_KEY"].strip()), dry)
    now = dt.datetime.fromisoformat(os.environ["NOW"]) if dry and os.environ.get("NOW") else dt.datetime.now(DEN)
    load = lambda f: json.load(open(os.path.join(HERE, f), encoding="utf-8"))
    slots, log, videos = load("slots.json")["slots"], load("log.json"), load("reserve.json")["videos"]
    b = Buffer(os.environ["BUFFER_API_KEY"].strip())
    posts, cur = [], None
    while True:
        a = {"organizationId": ORG, "channelIds": [CHAN], "first": 100, "dueAt": {"start": "2026-12-02T07:00:00Z", "end": (now + dt.timedelta(days=14)).astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}}
        r = b.tool("list_posts", {**a, **({"after": cur} if cur else {})})
        posts += [e["node"] for e in r["edges"]]
        if not r["pageInfo"]["hasNextPage"]: break
        cur = r["pageInfo"]["endCursor"]
    v, at, why = decide(now, slots, log, videos, posts)
    left = len(unused(videos, posts))
    print(f"{len(posts)} TikTok posts read, {left} stand-ins left. {why}")
    if not v:
        sys.exit(1 if why.startswith("EMPTY") else 0)
    print(f"Stand-in: {v['title']} at {at:%a %b %d %I:%M %p}")
    if dry:
        return
    asset = b.tool("upload_asset", {"organizationId": ORG, "url": v["url"], "name": v["url"].rsplit("/", 1)[-1]})
    aid = asset["id"]
    for _ in range(40):
        if asset.get("status") == "ready": break
        if asset.get("status") == "failed": sys.exit("Buffer couldn't take the file")
        time.sleep(10)
        got = b.tool("list_assets", {"organizationId": ORG, "ids": [aid]})
        asset = got[0] if isinstance(got, list) else (got.get("assets") or [got])[0]
    else:
        sys.exit("the file never became ready")
    at = max(at, dt.datetime.now(DEN).replace(second=0, microsecond=0) + dt.timedelta(minutes=3))
    p = b.tool("create_post", {"channelId": CHAN, "schedulingType": "automatic", "mode": "customScheduled", "dueAt": at.isoformat(), "text": v["text"],
                               "assets": [{"video": {"id": aid}}], "metadata": {"tiktok": {"title": v["title"], "isAiGenerated": True}}})
    if p.get("status") != "scheduled":
        sys.exit(f"Buffer answered {p.get('status')}, not scheduled")
    print("booked", p["id"])
    if left - 1 < LOW:
        print(f"Only {left - 1} stand-ins left: add more to reserve.json"); sys.exit(1)


if __name__ == "__main__":
    main()
