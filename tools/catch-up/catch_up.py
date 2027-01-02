#!/usr/bin/env python3
"""Restart any posting job whose slot is still unfinished (Kai, Dec 27, 2026: "if they miss the time keep working on them till they post").
No Claude usage by itself: it reads the two brands' own records and starts the normal job again only when needed.
  Hard Hat finished    = topics.md has a line for that date and slot.
  Benchwarmer finished = posts.json shows the slot's post scheduled or published on a platform.
A job is never restarted while one for it is running or queued, and at most MAX_TRIES times per slot (3 until Dec 31, 2026; Kai: "Why do we stop making videos?").
Env: GH_TOKEN, REPO, PRIVATE (clone of the private audrey repo), DRY_RUN=true to only print."""
import datetime as dt, json, os, re, subprocess, sys
from zoneinfo import ZoneInfo

DEN = ZoneInfo("America/Denver")
MAX_TRIES = 12     # really KEEP_H decides: one check every 2 hours for 30 hours
WAIT_MIN = 150      # GitHub starts scheduled jobs up to 95 min late: give the normal run this long to appear
KEEP_H = 30         # stop chasing a slot this long after its start
FROM = "2026-12-27" # slots before this day are history
# job: (start hour, minute, weekdays Mon=0 or None, slot word)
HH = {"long": (0, 40, (0, 2, 4), "long"), "short-noon": (6, 17, None, "noon"), "short-evening": (9, 47, None, "evening")}
BW = {"long": (1, 40, (6, 1, 3), "long"), "carousel-am": (2, 32, None, "carousel-am"), "short-noon": (6, 52, None, "noon"),
      "short-evening": (12, 47, None, "evening"), "short-game": (8, 7, None, "game")}
SKIP = {("bw", "2026-12-27", "noon"), ("bw", "2027-01-01", "game")}  # filled by hand, not in posts.json; the 6 PM game video starts Jan 2
WF = {"hh": "hardhat-agents.yml", "bw": "benchwarmer.yml"}


def ts(s):
    return dt.datetime.fromisoformat(s.replace("Z", "+00:00"))


def cron_jobs(text):
    """cron string -> job, read from the workflow's own case list."""
    return {c: j for c, j in re.findall(r'"([^"\n]+)"\)\s*JOB=([a-z-]+)', text)}


def runs_for(job, start, runs, crons):
    """Runs of this job since the slot's start. Manual restarts carry the job name, scheduled ones the cron string."""
    out = []
    for r in runs:
        tail = r["display_title"].split(": ", 1)[-1].strip()
        if (tail == job or crons.get(tail) == job) and ts(r["created_at"]) >= start - dt.timedelta(minutes=5):
            out.append(r)
    return out


def finished(brand, day, slot, topics, posts):
    if (brand, day, slot) in SKIP:
        return True
    if brand == "hh":
        return re.search(rf"^{day} \| {slot} \|", topics, re.M) is not None
    p = posts.get(f"BW-{day}-{slot}")
    return bool(p and any(x.get("state") in ("scheduled", "published") for x in p["platforms"].values()))


def plan(now, topics, posts, runs, crons):
    """[(brand, job, day, slot)] to start now, plus slots that ran out of tries."""
    go, gave_up = [], []
    for brand, jobs in (("hh", HH), ("bw", BW)):
        for job, (h, m, days, slot) in jobs.items():
            open_days = []
            for back in (1, 0):
                d = now.date() - dt.timedelta(days=back)
                start = dt.datetime(d.year, d.month, d.day, h, m, tzinfo=DEN)
                age = now - start
                if str(d) < FROM or (days and d.weekday() not in days) or not dt.timedelta(minutes=WAIT_MIN) <= age <= dt.timedelta(hours=KEEP_H):
                    continue
                if not finished(brand, str(d), slot, topics, posts):
                    open_days.append((str(d), start))
            for day, start in open_days[-1:]:  # the newest missed slot wins; two days of the same job never pile up
                mine = runs_for(job, start, runs[brand], crons[brand])
                early = [r for r in runs[brand] if r["display_title"].endswith(f": {job} for {day}")]  # started by next_up.py
                if any(r["status"] != "completed" for r in mine + early):
                    continue
                tries = sum(r["event"] == "workflow_dispatch" and r["display_title"].endswith(": " + job) for r in mine)
                (gave_up if tries >= MAX_TRIES else go).append((brand, job, day, slot))
    return go, gave_up


def api(*a):
    return subprocess.run(["gh", "api", *a], capture_output=True, text=True)


def main():
    repo, private = os.environ["REPO"], os.environ["PRIVATE"]
    dry = os.environ.get("DRY_RUN") == "true"
    now = dt.datetime.now(DEN)
    raw = json.load(open(f"{private}/brands/benchwarmer/data/posts.json"))
    raw = raw if isinstance(raw, list) else raw.get("posts", raw)
    posts = {p["id"]: p for p in (raw.values() if isinstance(raw, dict) else raw)}
    paused = json.load(open(f"{private}/brands/benchwarmer/data/control.json")).get("paused")
    since = (now - dt.timedelta(hours=KEEP_H + 2)).astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    runs, crons = {}, {}
    for b, wf in WF.items():
        r = api(f"repos/{repo}/actions/workflows/{wf}/runs?per_page=100&created=%3E{since}")
        if r.returncode:
            sys.exit(f"Can't read the runs of {wf}; starting nothing. {r.stderr[:200]}")
        runs[b] = json.loads(r.stdout)["workflow_runs"]
        crons[b] = cron_jobs(open(f".github/workflows/{wf}", encoding="utf-8").read())
    go, gave_up = plan(now, open("topics.md", encoding="utf-8").read(), posts, runs, crons)
    off = os.environ.get("BW_OFF", "").split(",")
    go = [g for g in go if not (g[0] == "bw" and (paused or "all" in off or g[1] in off))]
    failed = False
    for brand, job, day, slot in go:
        print(f"UNFINISHED: {brand} {day} {slot} -> starting {job} again")
        if dry:
            continue
        if brand == "hh":  # the dead run's claim would make the new run stop
            path = f"repos/{repo}/contents/claims/{day}-{slot}"
            c = api(path)
            if c.returncode == 0:
                api("-X", "DELETE", path, "-f", f"message=Catch-up: free the {day} {slot} claim", "-f", "sha=" + json.loads(c.stdout)["sha"])
        extra = ["-f", f"inputs[catch_up]={day}"] if brand == "hh" else ["-f", f"inputs[post]=BW-{day}-{slot}", "-f", "inputs[catch_up]=true"]
        r = api("-X", "POST", f"repos/{repo}/actions/workflows/{WF[brand]}/dispatches", "-f", "ref=main",
                "-f", f"inputs[job]={job}", "-f", "inputs[dry_run]=false", *extra)
        print("  started" if r.returncode == 0 else "  FAILED: " + r.stderr[:300])
        failed |= r.returncode != 0
    for g in gave_up:
        print("OUT OF TRIES:", *g)
    if not go and not gave_up:
        print("Every due slot is finished or being worked on.")
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    main()
