#!/usr/bin/env python3
"""Chef Knife's post log, schedule and publisher (Kai, Jan 1, 2027). Chef Knife channels only, hard-coded below.
Kai: "post four videos a day ... 12 AM 6 AM, 12 PM 6 PM" and "a long video every other day". No Claude usage here.
  ck.py claim <ID> "<topic>"     a video job takes its slot and topic (refuses a topic we already did)
  ck.py host <file> <name.mp4>   puts a finished file on the ck-media branch, prints its URL
  ck.py finish <ID> <meta.json>  a finished, approved-by-Audrey video becomes "ready" (see playbook, FINISH)
  ck.py next                     the only publisher: posts what is ready, then starts the videos that are missing
  ck.py status                   prints the log
  ck.py ready-for-team           exit 0 once Kai approved and something is live (the helper jobs sleep until then)
  ck.py watchdog                 problems with slots that should be live (exit 1 if any)
  ck.py numbers <out.json>       read only: our videos of the last 8 days with Buffer's numbers
  ck.py milestones <state.json>  view milestones, each told once (exit 1 when there is a new one)
One file per video in brands/chef-knife/posts/. States: making -> ready -> posting -> scheduled (Shorts) or queued (long).
Env for next: GH_TOKEN, REPO, CK_BUFFER_API_KEY, DRY_RUN=true to only print."""
import datetime as dt, json, os, re, subprocess, sys, tempfile, time, urllib.error, urllib.request
from pathlib import Path
from zoneinfo import ZoneInfo

DEN = ZoneInfo("America/Denver")
ROOT = Path(__file__).resolve().parents[2]
BRAND, QUEUE = ROOT / "brands/chef-knife", ROOT / "tools/yt-studio/queue"
POSTS = BRAND / "posts"
ORG, TIKTOK = "6b385546cd52109964f55176", "6b385777ff36e1dda27e69d9"  # @chef.knife70, never another channel
HOURS, LONG_HOUR = (0, 6, 12, 18), 9
ID = re.compile(r"^CK-(20\d\d-\d\d-\d\d)-(00|06|12|18|long)$|^CK-sample-[a-z0-9-]{2,40}$")
WF, MAX_RUNNING, MAX_TRIES = "chef-knife.yml", 3, 6
MIN_SCORE = 8
STOP = set("a an the of in on to is it its what why how when your you really happens inside does do and with for that this".split())


def now():
    return dt.datetime.now(DEN)


def at(day, hour):
    return dt.datetime(day.year, day.month, day.day, hour, tzinfo=DEN)


def live_time(pid):
    """Go-live time in an ID; None for a sample."""
    m = ID.match(pid)
    if not m:
        sys.exit(f"bad id {pid}")
    if not m.group(1):
        return None
    return at(dt.date.fromisoformat(m.group(1)), LONG_HOUR if m.group(2) == "long" else int(m.group(2)))


def control():
    return json.loads((BRAND / "control.json").read_text())


def load():
    return {p.stem: json.loads(p.read_text()) for p in sorted(POSTS.glob("CK-*.json"))}


def write(pid, d):
    (POSTS / f"{pid}.json").write_text(json.dumps(d, indent=1, ensure_ascii=False) + "\n")


def git(*a, cwd=ROOT, ok=False):
    r = subprocess.run(["git", "-C", str(cwd), *a], capture_output=True, text=True)
    if r.returncode and not ok:
        raise RuntimeError(f"git {a[0]}: {r.stderr.strip()[-300:]}")
    return r


def pull():
    git("pull", "-q", "--rebase", "--autostash")


def push(paths, msg):
    git("add", "-A", "--", *map(str, paths))
    if git("diff", "--cached", "--quiet", ok=True).returncode == 0:
        return
    git("commit", "-qm", msg + "\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>")
    for i in range(6):
        if git("push", "-q", "origin", "HEAD:main", ok=True).returncode == 0:
            return
        time.sleep(2 + 3 * i)
        pull()
    raise RuntimeError("could not push to main")


def key_words(t):
    return {re.sub(r"(ing|es|s)$", "", w) for w in re.findall(r"[a-z]+", t.lower())} - STOP - {""}


def twin(pid, topic, posts):
    """An earlier video on the same subject."""
    w = key_words(topic)
    for k, p in posts.items():
        o = key_words(p.get("topic", ""))
        if k != pid and w and o and len(w & o) / min(len(w), len(o)) >= 0.75 and ("long" in k) == ("long" in pid):
            return k
    return None


def claim(pid, topic):
    live_time(pid)
    pull()
    posts = load()
    have = posts.get(pid, {})
    if have.get("state") in ("ready", "posting", "scheduled", "queued"):
        sys.exit(f"STOP: {pid} is already {have['state']}. Make nothing.")
    t = twin(pid, topic, posts)
    if t:
        sys.exit(f"TAKEN: {t} is already about \"{posts[t]['topic']}\". Pick another subject and claim again.")
    write(pid, {**have, "id": pid, "state": "making", "topic": topic, "claimed": now().isoformat(timespec="seconds"), "run": os.environ.get("RUN_URL", "")})
    push([POSTS], f"Chef Knife: claim {pid} ({topic[:60]})")
    posts = load()
    t = twin(pid, topic, posts)  # two jobs picked the same subject in the same minute: the earlier claim keeps it
    if t and posts[t].get("claimed", "") <= posts[pid]["claimed"]:
        (POSTS / f"{pid}.json").unlink()
        push([POSTS], f"Chef Knife: {pid} gives its subject back")
        sys.exit(f"TAKEN: {t} claimed it first. Pick another subject and claim again.")
    print("CLAIMED", pid)


def host(src, name):
    if not re.fullmatch(r"ck-[a-z0-9-]{4,80}\.(mp4|jpg)", name):
        sys.exit("name must look like ck-20270103-06-steak.mp4")
    size = os.path.getsize(src)
    if size > 95e6:
        sys.exit("over 95 MB")
    url = git("remote", "get-url", "origin").stdout.strip()
    auth = git("config", "--get-all", "http.https://github.com/.extraheader", ok=True).stdout.strip().splitlines()
    cfg = ["-c", f"http.https://github.com/.extraheader={auth[-1]}"] if auth else []
    for i in range(5):
        with tempfile.TemporaryDirectory() as tmp:
            w = f"{tmp}/m"
            got = subprocess.run(["git", *cfg, "clone", "-q", "--depth", "1", "--branch", "ck-media", url, w], capture_output=True, text=True)
            if got.returncode:
                if "not found" not in got.stderr:
                    time.sleep(5); continue
                subprocess.run(["git", "init", "-q", "-b", "ck-media", w], check=True)
                git("remote", "add", "origin", url, cwd=w)
            keep = (now() - dt.timedelta(days=30)).strftime("%Y%m%d")
            for f in Path(w).glob("ck-*"):
                m = re.search(r"\d{8}", f.name)
                if m and m.group(0) < keep:
                    f.unlink()
            Path(w, name).write_bytes(Path(src).read_bytes())
            git("add", "-A", cwd=w)
            if git("diff", "--cached", "--quiet", cwd=w, ok=True).returncode:
                git("-c", "user.name=Chef Knife agents", "-c", "user.email=noreply@anthropic.com", "commit", "-qm", f"Add {name}", cwd=w)
            if git(*cfg, "push", "-q", "origin", "HEAD:ck-media", cwd=w, ok=True).returncode == 0:
                break
        time.sleep(5 + 5 * i)
    else:
        sys.exit("ERROR could not push to ck-media")
    link = f"https://raw.githubusercontent.com/grodt9866/GRODT/ck-media/{name}"
    for _ in range(30):
        if served(link) == size:
            print("URL", link); return
        time.sleep(10)
    sys.exit("ERROR the link is not serving the file yet: " + link)


def served(link):
    try:
        with urllib.request.urlopen(urllib.request.Request(link, method="HEAD"), timeout=20) as r:
            return int(r.headers.get("content-length") or 0)
    except (urllib.error.URLError, ValueError, TimeoutError):
        return 0


def problems(pid, m):
    """Why a finished video may not go out."""
    long = pid.endswith("-long")
    need = ["topic", "title", "video", "seconds", "audrey", "atlas", "youtube_title", "youtube_text"] + (["thumbnail"] if long else ["caption"])
    bad = [f"missing {k}" for k in need if not m.get(k)]
    if bad:
        return bad
    if m["atlas"] != "APPROVED":
        bad.append("Atlas has not approved it")
    a = m["audrey"]
    if not isinstance(a, dict) or not a or min(float(v) for v in a.values()) < MIN_SCORE:
        bad.append(f"Audrey: every score must be {MIN_SCORE} or more")
    lo, hi = (300, 780) if long else (14, 62)
    if not lo <= float(m["seconds"]) <= hi:
        bad.append(f"length must be {lo}-{hi} s")
    for k in ("video", "youtube_video", "thumbnail"):
        if m.get(k) and (not m[k].startswith("https://raw.githubusercontent.com/grodt9866/GRODT/ck-media/") or not served(m[k])):
            bad.append(f"{k} is not on ck-media")
    if not long and (len(m["caption"]) > 600 or "http" in m["caption"]):
        bad.append("caption: 600 characters at most, no links")
    if len(m["youtube_title"]) > 100 or long == ("#shorts" in m["youtube_title"].lower()):
        bad.append("youtube_title: 100 characters at most; Shorts end with #Shorts, long videos never")
    return bad


def finish(pid, path):
    live_time(pid)
    m = json.loads(Path(path).read_text())
    bad = problems(pid, m)
    if bad:
        sys.exit("NOT READY:\n- " + "\n- ".join(bad))
    pull()
    have = load().get(pid, {})
    if have.get("state") in ("posting", "scheduled", "queued"):
        sys.exit(f"STOP: {pid} is already {have['state']}")
    write(pid, {**have, **m, "id": pid, "state": "ready", "ready": now().isoformat(timespec="seconds")})
    push([POSTS], f"Chef Knife: {pid} ready")
    print("READY", pid)


class Buffer:
    """Buffer's MCP endpoint, the same calls as brands/benchwarmer/checks/buffer-post.mjs."""
    def __init__(self):
        self.key, self.sid, self.n = os.environ.get("CK_BUFFER_API_KEY", "").strip(), None, 0
        if not self.key:
            raise RuntimeError("CK_BUFFER_API_KEY is missing")
        self.rpc("initialize", {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "chef-knife", "version": "1"}})
        self.rpc("notifications/initialized", {}, True)

    def rpc(self, method, params, notify=False):
        self.n += 1
        h = {"Content-Type": "application/json", "Accept": "application/json, text/event-stream", "Authorization": "Bearer " + self.key, "User-Agent": "grodt"}
        if self.sid:
            h["mcp-session-id"] = self.sid
        body = {"jsonrpc": "2.0", "method": method, "params": params, **({} if notify else {"id": self.n})}
        try:
            with urllib.request.urlopen(urllib.request.Request("https://mcp.buffer.com/mcp", json.dumps(body).encode(), h), timeout=90) as r:
                self.sid = r.headers.get("mcp-session-id") or self.sid
                t = r.read().decode().strip()
        except urllib.error.HTTPError as e:
            raise RuntimeError(f"{method} HTTP {e.code} {e.read()[:200]!r}")
        if notify:
            return None
        if not t.startswith("{"):
            t = [l for l in t.splitlines() if l.startswith("data:")][-1][5:]
        j = json.loads(t)
        if j.get("error"):
            raise RuntimeError(f"{method}: {str(j['error'])[:300]}")
        return j["result"]

    def tool(self, name, args):
        r = self.rpc("tools/call", {"name": name, "arguments": args})
        txt = "\n".join(c.get("text", "") for c in r.get("content", []))
        if r.get("isError"):
            raise RuntimeError(f"{name}: {txt[:400]}")
        return json.JSONDecoder().raw_decode(txt.strip())[0]

    def posts(self, back=3, metrics=False):
        d = self.tool("list_posts", {"organizationId": ORG, "channelIds": [TIKTOK], "first": 100, **({"includeMetrics": True} if metrics else {}),
                                     "dueAt": {"start": (now() - dt.timedelta(days=back)).isoformat(), "end": (now() + dt.timedelta(days=20)).isoformat()}})
        edges = d.get("edges") if "edges" in d else (d.get("posts") or {}).get("edges")
        if edges is None:
            raise RuntimeError("could not read Buffer's list; posting nothing")
        return [e.get("node", e) for e in edges]

    def schedule(self, p, due):
        a = self.tool("upload_asset", {"organizationId": ORG, "url": p["video"], "name": p["id"] + ".mp4"})
        for _ in range(40):
            st = self.tool("list_assets", {"organizationId": ORG, "ids": [a["id"]]})
            st = st if isinstance(st, list) else st.get("assets", [])
            if st and st[0]["status"] == "ready":
                break
            if st and st[0]["status"] == "failed":
                raise RuntimeError("Buffer could not take the file")
            time.sleep(30)
        else:
            raise RuntimeError("Buffer never finished reading the file")
        r = self.tool("create_post", {"channelId": TIKTOK, "schedulingType": "automatic", "mode": "customScheduled", "dueAt": due.isoformat(), "text": p["caption"],
                                      "assets": [{"video": {"id": a["id"]}}], "metadata": {"tiktok": {"title": p["title"][:90], "isAiGenerated": True}}})
        return r.get("id") or (r.get("post") or {}).get("id")


def same_text(a, b):
    return " ".join(a.split())[:80] == " ".join(b.split())[:80]


def slots(start, hours):
    d, out = start.date(), []
    for i in range(hours // 24 + 2):
        for h in HOURS:
            t = at(d + dt.timedelta(days=i), h)
            if start < t <= start + dt.timedelta(hours=hours):
                out.append(t)
    return out


def taken(posts):
    return {p["slot"] for p in posts.values() if p.get("slot") and p["state"] in ("posting", "scheduled")}


def pick_slot(pid, posts, t):
    """Its own slot if there is still time, otherwise the next empty one."""
    used, own = taken(posts), live_time(pid)
    for s in ([own] if own else []) + slots(t, 24 * 9):
        if s.isoformat() not in used and s > t + dt.timedelta(minutes=25):
            return s
    return None


def long_days(anchor, t, hours):
    """Every other day from the anchor, in the coming hours."""
    a, out = dt.date.fromisoformat(anchor), []
    for i in range(hours // 24 + 2):
        d = t.date() + dt.timedelta(days=i)
        if d >= a and (d - a).days % 2 == 0 and t < at(d, LONG_HOUR) <= t + dt.timedelta(hours=hours):
            out.append(d)
    return out


def missing(posts, ctl, t, runs):
    """IDs to start now: the next 24 hours of Shorts and the next long video, soonest first."""
    used = taken(posts)
    want = [(s, f"CK-{s:%Y-%m-%d}-{s:%H}") for s in slots(t + dt.timedelta(minutes=90), 24) if s.isoformat() not in used]
    want += [(at(d, LONG_HOUR), f"CK-{d}-long") for d in long_days(ctl["long_anchor"], t + dt.timedelta(minutes=90), 46)] if ctl.get("long_anchor") else []
    active = [r for r in runs if r["status"] != "completed"]
    room, go = MAX_RUNNING - len(active), []
    for _, pid in sorted(want):
        mine = [r for r in runs if r["display_title"] == f"Chef Knife: {pid}"]
        if pid in ctl.get("hold", {}):
            print("ON HOLD:", pid); continue
        if posts.get(pid, {}).get("state") in ("ready", "posting", "scheduled", "queued") or any(r["status"] != "completed" for r in mine):
            continue
        if len(mine) >= MAX_TRIES:
            print("OUT OF TRIES:", pid); continue
        if len(go) < room:
            go.append(pid)
    return go


def youtube_file(p):
    """YouTube goes through YouTube Studio on Kai's Mac (tools/yt-studio/README.md), like the other two brands."""
    long = p["id"].endswith("-long")
    d = {"brand": "CHEF KNIFE", "title": p["youtube_title"], "text": p["youtube_text"], "video": p.get("youtube_video") or p["video"], "made": p["ready"],
         "go_live": live_time(p["id"]).isoformat() if long else p["slot"]}
    if long:
        d |= {"kind": "long", "thumbnail": p["thumbnail"], "note": "LONG VIDEO (16:9): no #Shorts, normal video on Chef Knife only."}
    f = QUEUE / f"ck-{p['id']}.json"
    if not f.exists() and not (QUEUE / "done" / f.name).exists():
        f.write_text(json.dumps(d, indent=1, ensure_ascii=False) + "\n")


def publish(dry):
    posts, t, bad = load(), now(), False
    # Buffer's free plan allows about 2,000 requests a month: call it only to post, or once per video after its slot to see that it went out
    due = [p for p in posts.values() if p["state"] == "scheduled" and not p.get("sent") and t - dt.timedelta(days=3) < dt.datetime.fromisoformat(p["slot"]) < t - dt.timedelta(minutes=10)]
    if not due and not any(p["state"] in ("ready", "posting") for p in posts.values()):
        return posts, bad
    buf = Buffer()
    live = buf.posts()
    print("Buffer holds", sum(x["status"] == "scheduled" for x in live), "scheduled TikToks")
    for pid, p in posts.items():  # a post Buffer could not deliver goes back in line, twice at most
        hit = next((x for x in live if x["id"] == p.get("buffer")), None)
        if p["state"] == "scheduled" and not p.get("sent") and hit and hit["status"] == "sent" and not dry:
            p.update(sent=hit.get("sentAt"), link=hit.get("externalLink")); write(pid, p); push([POSTS], f"Chef Knife: {pid} is live")
        if p["state"] == "scheduled" and hit and hit["status"] == "error":
            print("FAILED ON TIKTOK:", pid); bad = True
            if not dry and p.get("retries", 0) < 2:
                p.update(state="ready", slot=None, buffer=None, retries=p.get("retries", 0) + 1); write(pid, p)
                push([POSTS], f"Chef Knife: {pid} failed on TikTok, trying again")
    order = sorted((p for p in posts.values() if p["state"] in ("ready", "posting")), key=lambda p: (live_time(p["id"]) or t, p["id"]))
    for p in order:
        pid = p["id"]
        if pid in control().get("hold", {}):  # Kai wants to see it first
            print("ON HOLD, not posted:", pid); continue
        try:
            if pid.endswith("-long"):
                print("long video to the YouTube queue:", pid)
                if not dry:
                    youtube_file(p); p["state"] = "queued"; write(pid, p); push([POSTS, QUEUE], f"Chef Knife: {pid} in the YouTube queue")
                continue
            hit = next((x for x in live if x["status"] in ("scheduled", "sending", "sent") and same_text(x.get("text") or "", p["caption"])), None)
            s = dt.datetime.fromisoformat(p["slot"]) if hit and p.get("slot") else pick_slot(pid, posts, now())
            if s is None:
                print("no free slot for", pid); continue
            print(pid, "->", s.strftime("%a %b %d %I:%M %p"), "(already in Buffer)" if hit else "")
            if dry:
                p.update(state="scheduled", slot=s.isoformat()); continue
            p.update(state="posting", slot=s.isoformat()); write(pid, p); push([POSTS], f"Chef Knife: posting {pid}")
            p["buffer"] = hit["id"] if hit else buf.schedule(p, s)
            p["state"] = "scheduled"; write(pid, p)
            if not p.get("retries"):
                youtube_file(p)
            push([POSTS, QUEUE], f"Chef Knife: {pid} scheduled for {s:%b %d %I %p}")
        except Exception as e:  # one video's trouble never stops the others
            print("FAILED:", pid, str(e).replace(buf.key, "***")); bad = True
    return posts, bad


def live_slots(posts, t):
    """Slots already past, from the first video we ever posted."""
    return sorted(p["slot"] for p in posts.values() if p.get("slot") and p["state"] == "scheduled" and dt.datetime.fromisoformat(p["slot"]) <= t)


def check_slots(posts, ctl, live, t, waiting):
    """What a viewer would notice: an empty slot, a failed post, a YouTube video still waiting on the Mac."""
    old, out = live_slots(posts, t), []
    first = dt.datetime.fromisoformat(old[0]) if old else None
    sent = [dt.datetime.fromisoformat((x.get("dueAt") or x.get("sentAt")).replace("Z", "+00:00")) for x in live if x["status"] == "sent"]
    for s in slots(t - dt.timedelta(hours=14), 14):
        if first and first <= s <= t - dt.timedelta(minutes=40) and not any(abs(x - s) < dt.timedelta(minutes=30) for x in sent):
            out.append(f"{s:%a %I %p}: nothing went live on TikTok")
    if sum(x["status"] == "error" for x in live) >= 2:
        out.append("TikTok refused 2 or more videos in the last 3 days")
    for d in long_days(ctl["long_anchor"], t - dt.timedelta(hours=14), 14) if ctl.get("long_anchor") else []:
        if f"CK-{d}-long" not in ctl.get("hold", {}) and posts.get(f"CK-{d}-long", {}).get("state") != "queued":
            out.append(f"{d:%a}: no long video was ready")
    late = [n for n, g in waiting if dt.datetime.fromisoformat(g) < t - dt.timedelta(hours=26)]
    if late:
        out.append(f"{len(late)} YouTube video(s) still waiting for the Mac. Keep Chrome open on the Mac at 7:09 PM")
    return out


def watchdog():
    q = [(f.name, json.loads(f.read_text()).get("go_live")) for f in QUEUE.glob("ck-*.json")]
    bad = check_slots(load(), control(), Buffer().posts(), now(), [x for x in q if x[1]])
    print("\n".join("Chef Knife: " + b for b in bad) or "Chef Knife: every slot is live.")
    if bad:
        sys.exit(1)


def metric_rows():
    by = {p.get("buffer"): p for p in load().values()}
    return [{**{k: by.get(x["id"], {}).get(k) for k in ("id", "topic", "format", "family", "seconds", "audrey", "slot")}, "buffer": x["id"], "status": x["status"], "sent": x.get("sentAt"),
             "link": x.get("externalLink"), "metrics": x.get("metrics"), "metrics_at": x.get("metricsUpdatedAt")} for x in Buffer().posts(8, True)]


def views(row):
    """Buffer gives metrics as a list of {type or name, value}, or as a plain object. None = not available, never a guess."""
    m = row.get("metrics")
    for x in m if isinstance(m, list) else [{"type": k, "value": v} for k, v in (m or {}).items()]:
        if str(x.get("type") or x.get("name") or "").lower() in ("views", "view", "plays", "video_views", "videoviews") and isinstance(x.get("value"), (int, float)):
            return int(x["value"])
    return None


def milestones(path):
    f = Path(path)
    told = json.loads(f.read_text()) if f.exists() else {}
    new = []
    for r in metric_rows():
        v, had = views(r), told.get(r["buffer"], 0)
        top = max([m for m in (1000, 10000, 50000, 100000, 500000, 1000000) if v and v >= m], default=0)
        if top > had:
            told[r["buffer"]] = top
            new.append(f"\U0001F389 Chef Knife: \"{r['topic']}\" passed {top:,} views on TikTok {r['link'] or ''}")
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(json.dumps(told, indent=1) + "\n")
    print("\n".join(new) or "No new milestone.")
    if new:
        sys.exit(1)


def next_up():
    dry, repo = os.environ.get("DRY_RUN") == "true", os.environ["REPO"]
    if not dry:
        pull()
    ctl = control()
    if ctl["paused"]:
        return print("Chef Knife is paused.")
    if not ctl["approved"] and dry:
        print("Buffer answers; Chef Knife TikToks in it:", len(Buffer().posts()))
    if not ctl["approved"]:
        return print("Waiting for Kai's yes on the first video; nothing posts. Ready:", [k for k, p in load().items() if p["state"] == "ready"])
    posts, bad = publish(dry)
    since = (now() - dt.timedelta(days=3)).astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    r = subprocess.run(["gh", "api", f"repos/{repo}/actions/workflows/{WF}/runs?per_page=100&created=%3E{since}"], capture_output=True, text=True)
    if r.returncode:
        sys.exit("can't read the runs; starting nothing: " + r.stderr[:200])
    for pid in missing(posts, ctl, now(), json.loads(r.stdout)["workflow_runs"]):
        print("start", pid)
        if not dry:
            g = subprocess.run(["gh", "api", "-X", "POST", f"repos/{repo}/actions/workflows/{WF}/dispatches", "-f", "ref=main", "-f", f"inputs[id]={pid}"], capture_output=True, text=True)
            if g.returncode:
                print("  FAILED", g.stderr[:200]); bad = True
    if bad:
        sys.exit(1)


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["claim"] and len(a) == 3: claim(a[1], a[2])
    elif a[:1] == ["host"] and len(a) == 3: host(a[1], a[2])
    elif a[:1] == ["finish"] and len(a) == 3: finish(a[1], a[2])
    elif a == ["next"]: next_up()
    elif a == ["status"]:
        for k, p in load().items():
            print(k, p["state"], p.get("slot", ""), "|", p.get("topic", ""))
    elif a == ["ready-for-team"]: sys.exit(0 if control()["approved"] and not control()["paused"] and live_slots(load(), now()) else 1)
    elif a == ["watchdog"]: watchdog()
    elif a[:1] == ["numbers"] and len(a) == 2: Path(a[1]).write_text(json.dumps(metric_rows(), indent=1, ensure_ascii=False))
    elif a[:1] == ["milestones"] and len(a) == 2: milestones(a[1])
    else: sys.exit(__doc__)
