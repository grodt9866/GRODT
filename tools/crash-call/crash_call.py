#!/usr/bin/env python3
"""Phone Kai when a GitHub job that makes a post dies (Kai, Dec 20, 2026: "A crash would be something to make a call about").
No Claude usage: GitHub API + Speko API only. Modes:
  crash_call.py run <run_id>   one finished run (workflow_run trigger)
  crash_call.py sweep          5:05 AM: crashes held back overnight (10 PM to 5 AM Denver), in one call
Env: GH_TOKEN, REPO, SPEKO_API_KEY, PRIVATE (clone of the private audrey repo), DRY_RUN=true to place no call.
This repo is public: the phone number and the caller's script live in PRIVATE/department/data/call.json and are never printed."""
import datetime as dt, json, os, re, subprocess, sys, urllib.error, urllib.request
from zoneinfo import ZoneInfo

DEN = ZoneInfo("America/Denver")
REPO, PRIVATE = os.environ["REPO"], os.environ["PRIVATE"]
DRY = os.environ.get("DRY_RUN", "false") == "true"
WORKFLOWS = {"hardhat-agents.yml": "Hard Hat", "benchwarmer.yml": "Benchwarmer", "chef-knife.yml": "Chef Knife"}
JOBS = {"long": "long YouTube video", "short-noon": "noon Short", "short-evening": "evening Short",
        "carousel-am": "morning carousel", "carousel-pm": "evening carousel", "short-game": "6 PM You Make the Call video"}
STATE = f"{PRIVATE}/department/data/crash-calls.json"
MAX_CALLS_A_DAY = 3


def gh(path):
    return subprocess.run(["gh", "api", path], capture_output=True, text=True)


def ts(s):
    return dt.datetime.fromisoformat(s.replace("Z", "+00:00"))


def job_of(run, wf, log):
    """run-name is "<brand>: <job or cron>"; older runs fall back to the log."""
    tail = run.get("display_title", "").split(": ", 1)[-1].split(" for ")[0].strip()
    if tail in JOBS:
        return tail
    text = open(f".github/workflows/{wf}", encoding="utf-8").read()
    m = re.search(r'"' + re.escape(tail) + r'"\) JOB=([a-z-]+)', text)
    if m:
        return m.group(1)
    m = re.search(r'running BENCHWARMER job "([a-z-]+)"', log) or re.search(r"BW_JOB: ([a-z-]+)", log)
    return m.group(1) if m else None


def crash(run):
    """None when the run is fine, was skipped, or only reported a problem by itself."""
    wf = run["path"].split("/")[-1].split("@")[0]
    if wf not in WORKFLOWS or run["conclusion"] in ("success", "skipped", "neutral", None):
        return None
    jobs = json.loads(gh(f"repos/{REPO}/actions/runs/{run['id']}/jobs").stdout or "{}").get("jobs", [])
    for j in jobs:
        if j["conclusion"] in ("success", "skipped"):
            continue
        mins = (ts(j["completed_at"]) - ts(j["started_at"])).total_seconds() / 60 if j.get("completed_at") else 0
        if j["conclusion"] == "cancelled" and mins < 330:
            continue  # stopped by hand
        claude = next((s for s in j["steps"] if s["name"] == "Run Claude"), None)
        if claude and claude["conclusion"] == "success":
            continue  # the job finished and raised its own flag: GitHub emails that
        log = gh(f"repos/{REPO}/actions/jobs/{j['id']}/logs").stdout or ""
        name = job_of(run, wf, log)
        if name and name not in JOBS:
            continue  # reports and checks: no call
        if re.search(r"You.ve hit your \w* ?limit", log):
            why, kind = "Claude's usage limit was reached", "limit"
        elif mins >= 330:
            why, kind = "it ran out of time", "crash"
        elif claude and claude["status"] == "in_progress" or j["conclusion"] == "failure" and not log:
            why, kind = "GitHub's server lost contact partway through", "crash"
        elif not claude or claude["conclusion"] in (None, "skipped"):
            why, kind = "it failed while setting up", "crash"
        else:
            why, kind = "it stopped with an error", "crash"
        brand = WORKFLOWS[wf]
        tries = run.get("run_attempt", 1)
        return {"id": run["id"] if tries == 1 else run["id"] * 10 + tries, "run": run["id"], "tries": tries, "what": f"{brand} {JOBS.get(name, 'posting')}", "brand": brand, "job": name, "why": why,
                "kind": kind, "at": (ts(j["completed_at"]) if j.get("completed_at") else ts(run["updated_at"])).astimezone(DEN)}
    return None


def restart(c):
    """A GitHub server that died (not Claude's limit, not an error in the job) gets ONE automatic restart (Kai, Dec 20, 2026: "Fix what did badly")."""
    if DRY or c["tries"] != 1 or "lost contact" not in c["why"]:
        return False
    age = (dt.datetime.now(DEN) - c["at"]).total_seconds()
    if age > 5400:
        return False
    r = subprocess.run(["gh", "api", "-X", "POST", f"repos/{REPO}/actions/runs/{c['run']}/rerun-failed-jobs"], capture_output=True, text=True)
    print(f"Restart of {c['run']}:", "started" if r.returncode == 0 else r.stderr.strip()[:200])
    return r.returncode == 0


def save(state, msg):
    json.dump(state, open(STATE, "w"), indent=1)
    if DRY:
        return
    g = ["git", "-C", PRIVATE, "-c", "user.name=GRODT crash call", "-c", "user.email=noreply@anthropic.com"]
    subprocess.run(g + ["add", "department/data/crash-calls.json"], check=True)
    if subprocess.run(g + ["commit", "-qm", msg]).returncode == 0:
        for _ in range(3):
            subprocess.run(g + ["pull", "-q", "--rebase"])
            if subprocess.run(g + ["push", "-q"]).returncode == 0:
                break


def main():
    now = dt.datetime.now(DEN)
    night = now.hour >= 22 or now.hour < 5
    if sys.argv[1] == "run":
        runs = [json.loads(gh(f"repos/{REPO}/actions/runs/{int(sys.argv[2])}").stdout)]
        # GitHub drops a waiting check when several finish together, so each check also looks back 3 hours.
        for wf in WORKFLOWS if not DRY else []:
            got = json.loads(gh(f"repos/{REPO}/actions/workflows/{wf}/runs?per_page=30").stdout or "{}")
            runs += [r for r in got.get("workflow_runs", []) if r["status"] == "completed" and r["id"] != runs[0]["id"]
                     and (now - ts(r["updated_at"])).total_seconds() < 10800]
    else:
        if now.hour < 5 or now.hour >= 12:
            return print("Not the morning sweep's hours; nothing to do.")
        since = (now - dt.timedelta(days=1)).replace(hour=22, minute=0, second=0, microsecond=0)
        until = now.replace(hour=5, minute=0, second=0, microsecond=0)
        day = (since - dt.timedelta(hours=8)).astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        runs = []
        for wf in WORKFLOWS:
            got = json.loads(gh(f"repos/{REPO}/actions/workflows/{wf}/runs?per_page=100&created=%3E{day}").stdout or "{}")
            runs += [r for r in got.get("workflow_runs", []) if r["status"] == "completed" and since <= ts(r["updated_at"]).astimezone(DEN) < until]
    found = [c for c in map(crash, runs) if c]
    try:
        state = json.load(open(STATE))
    except FileNotFoundError:
        state = {"calls": []}
    told = {i for c in state["calls"] for i in c["runs"]}
    found = [c for c in found if c["id"] not in told]
    for c in found:
        print(f"CRASH {c['id']}: {c['what']}, {c['why']}, {c['at']:%a %I:%M %p}")
    if not found:
        return print("No new crash.")
    for c in found:
        c["restarted"] = sys.argv[1] == "run" and restart(c)
    if night and not DRY:
        return print("10 PM to 5 AM: the 5:05 AM sweep will call about it.")
    recent = [c for c in state["calls"] if (now - ts(c["t"])).total_seconds() < 86400]
    if all(c["kind"] == "limit" for c in found) and any(c["kind"] == "limit" for c in recent):
        return print("Already called about the usage limit in the last 24 hours.")
    if len(recent) >= MAX_CALLS_A_DAY:
        return print("Already 3 calls in 24 hours; GitHub still emails each failure.")

    cfg = json.load(open(f"{PRIVATE}/department/data/call.json"))
    first = found[0]
    more = f" and {len(found) - 1} more" if len(found) > 1 else ""
    facts = " ".join(f"The {c['what']} job stopped at {c['at']:%-I:%M %p on %A} because {c['why']}." for c in found)
    facts += " What it was making may not have posted."
    back = [c["what"] for c in found if c["restarted"]]
    if back:
        facts += f" GitHub has already been told to restart the {' and the '.join(back)} job by itself, so it may still go out late."
    if any(c["brand"] == "Hard Hat" and c["job"] in ("long", "short-noon", "short-evening") for c in found):
        facts += " For Hard Hat Shorts and long videos, a Claude backup checks later and remakes the video, unless the usage limit is what stopped it."
    if any(c["brand"] == "Benchwarmer" and not c["restarted"] for c in found):
        facts += " Benchwarmer has no automatic backup, so nothing will remake its video unless Kai asks."
    facts += " Kai doesn't need to do anything unless it stops again." if len(back) == len(found) else " The one thing Kai should do is open the Claude app and tell Claude to restart it" + (
        ", once his usage limit has reset." if any(c["kind"] == "limit" for c in found) else ".")
    body = {"to": cfg["to"], "agentId": cfg["agentId"], "systemPrompt": cfg["systemPrompt"] + "\n\nDETAILS FOR THIS CALL (only use these facts): " + facts,
            "firstMessage": f"Hello Kai, it's GRODT, your AI assistant. Sorry to bother you, sir: the {first['what']} job{more} stopped before finishing, because {first['why']}. Have you got a moment?",
            "maxDurationSeconds": 240, "timezone": "America/Denver",
            "metadata": {"source": "github-crash-call", "issue_keys": [f"crash-{c['id']}" for c in found]}}
    print("Would say:" if DRY else "Calling:", body["firstMessage"], "|", facts)
    req = urllib.request.Request("https://api.speko.dev/v1/sessions" + ("?limit=1" if DRY else "/phone"), method="GET" if DRY else "POST",
                                 data=None if DRY else json.dumps(body).encode(),
                                 headers={"Authorization": "Bearer " + os.environ["SPEKO_API_KEY"], "Content-Type": "application/json", "User-Agent": "grodt-crash-call"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            print("Speko answered", r.status)
    except urllib.error.HTTPError as e:
        code = re.search(r'"code"\s*:\s*"([A-Z_]+)"', e.read().decode(errors="replace"))
        sys.exit(f"Speko refused: {e.code} {code.group(1) if code else ''}")
    if not DRY:
        kinds = "limit" if all(c["kind"] == "limit" for c in found) else "crash"
        state["calls"] = state["calls"][-50:] + [{"t": now.isoformat(), "kind": kinds, "runs": [c["id"] for c in found], "what": [c["what"] for c in found]}]
        save(state, "Crash call: " + ", ".join(c["what"] for c in found))


main()
