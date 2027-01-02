#!/usr/bin/env python3
"""Start the next video the moment one goes live (Kai, Dec 31, 2026: "after each video gets posted, we start making the next one immediately").
Same number of videos as before; each slot's next one just starts about a day sooner. No Claude usage by itself.
  next_up.py start                  wait for the coming go-live times and start each slot's next video
  next_up.py backup hh|bw <job>     the old morning start: prints skip, run or resume for today's slot
Env: GH_TOKEN, REPO; start also PRIVATE (clone of the private audrey repo), BW_OFF, DRY_RUN=true to only print;
     backup bw also PRIVATE_TOKEN (reads the private posts.json)."""
import datetime as dt, json, os, subprocess, sys, time
import catch_up as c

DAY = dt.timedelta(days=1)
# (brand, job): (go-live hour, weekdays it posts or None, slot word)
LIVE = {("hh", "short-noon"): (12, None, "noon"), ("hh", "short-evening"): (18, None, "evening"), ("hh", "long"): (9, (0, 2, 4), "long"),
        ("bw", "short-noon"): (12, None, "noon"), ("bw", "short-evening"): (0, None, "evening"), ("bw", "short-game"): (18, None, "game"), ("bw", "long"): (9, (6, 1, 3), "long")}
BACK, AHEAD = dt.timedelta(hours=3), dt.timedelta(hours=4)
SLOT = {"short-noon": "noon", "short-evening": "evening", "short-game": "game", "long": "long"}
BRAND = {"hh": "Hard Hat", "bw": "Benchwarmer"}
POSTS = "brands/benchwarmer/data/posts.json"


def due(now):
    """[(go-live time, brand, job, day of the next video)] close to now, in order."""
    out = []
    for (brand, job), (hour, days, _) in LIVE.items():
        for off in (-1, 0, 1):
            d = now.date() + off * DAY
            t = dt.datetime(d.year, d.month, d.day, hour, tzinfo=c.DEN)
            if not now - BACK <= t <= now + AHEAD or (days and d.weekday() not in days):
                continue
            if hour == 0:
                nxt = d  # Benchwarmer's evening video of day X goes live at midnight after X, so at 12 AM the next one is today's
            else:
                nxt = d + DAY
                while days and nxt.weekday() not in days:
                    nxt += DAY
            out.append((t, brand, job, str(nxt)))
    return sorted(out)


def title(brand, job, day):
    return f"{BRAND[brand]}: {job} for {day}"


def verdict(brand, job, day, topics, posts, runs):
    """What the old start time should do for its slot."""
    if c.finished(brand, day, SLOT[job], topics, posts):
        return "skip"
    mine = [r for r in runs if r["display_title"] == title(brand, job, day)]
    if any(r["status"] != "completed" for r in mine):
        return "skip"
    return "resume" if mine else "run"


def sh(*a, env=None):
    r = subprocess.run(a, capture_output=True, text=True, env=env)
    if r.returncode:
        raise RuntimeError(f"{' '.join(a[:3])}: {r.stderr[:200]}")
    return r.stdout


def load_posts(text):
    raw = json.loads(text)
    raw = raw if isinstance(raw, list) else raw.get("posts", raw)
    return {p["id"]: p for p in (raw.values() if isinstance(raw, dict) else raw)}


def runs_of(brand):
    since = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=4)).strftime("%Y-%m-%dT%H:%M:%SZ")
    path = f"repos/{os.environ['REPO']}/actions/workflows/{c.WF[brand]}/runs?per_page=100&event=workflow_dispatch&created=%3E{since}"
    return json.loads(sh("gh", "api", path))["workflow_runs"]


def free_claim(day, slot):
    """A dead early run's claim would make the new run stop."""
    path = f"repos/{os.environ['REPO']}/contents/claims/{day}-{slot}"
    r = c.api(path)
    if r.returncode == 0:
        c.api("-X", "DELETE", path, "-f", f"message=Next up: free the {day} {slot} claim", "-f", "sha=" + json.loads(r.stdout)["sha"])


def start():
    dry, private, repo = os.environ.get("DRY_RUN") == "true", os.environ["PRIVATE"], os.environ["REPO"]
    off, bad = os.environ.get("BW_OFF", "").split(","), False
    for t, brand, job, day in due(dt.datetime.now(c.DEN)):
        wait = (t - dt.datetime.now(c.DEN)).total_seconds() + 60
        print(f"{t:%a %I:%M %p}: next {title(brand, job, day)}", flush=True)
        if wait > 0 and not dry:
            time.sleep(wait)
        try:
            if not dry:
                sh("git", "pull", "-q", "--rebase"); sh("git", "-C", private, "pull", "-q", "--rebase")
            if brand == "bw" and (json.load(open(f"{private}/brands/benchwarmer/data/control.json")).get("paused") or "all" in off or job in off):
                print("  Benchwarmer is paused or this job is switched off"); continue
            v = verdict(brand, job, day, open("topics.md", encoding="utf-8").read(), load_posts(open(f"{private}/{POSTS}").read()), runs_of(brand))
            if v != "run":  # finished, being made, or already tried: the old start time and the Catch-up workflow take it from there
                print("  already made or already started"); continue
            if dry:
                print("  would start it"); continue
            extra = [] if brand == "hh" else ["-f", f"inputs[post]=BW-{day}-{SLOT[job]}"]
            sh("gh", "api", "-X", "POST", f"repos/{repo}/actions/workflows/{c.WF[brand]}/dispatches", "-f", "ref=main", "-f", f"inputs[job]={job}",
               "-f", "inputs[dry_run]=false", "-f", f"inputs[ahead]={day}", *extra)
            print("  started")
        except Exception as e:  # one slot's trouble never stops the others
            print("  FAILED:", e); bad = True
    sys.exit(1 if bad else 0)


def backup(brand, job):
    day = str(dt.datetime.now(c.DEN).date())
    try:
        posts = {}
        if brand == "bw":
            posts = load_posts(sh("gh", "api", "-H", "Accept: application/vnd.github.raw", f"repos/grodt9866/audrey/contents/{POSTS}",
                                  env={**os.environ, "GH_TOKEN": os.environ["PRIVATE_TOKEN"]}))
        v = verdict(brand, job, day, open("topics.md", encoding="utf-8").read(), posts, runs_of(brand))
        if v == "resume" and brand == "hh":
            free_claim(day, SLOT[job])
    except Exception as e:  # can't tell: run as before; the job's own claim and duplicate checks still apply
        print("backup check failed:", e, file=sys.stderr); v = "run"
    print(v)


if __name__ == "__main__":
    start() if sys.argv[1] == "start" else backup(sys.argv[2], sys.argv[3])
