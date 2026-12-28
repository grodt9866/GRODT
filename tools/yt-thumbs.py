#!/usr/bin/env python3
"""Sets the custom YouTube thumbnail on every long video, for both brands. No Claude, Mac or Chrome needed.
Kai, Dec 23, 2026: "Fix the thumbnails make them consistently able to post".

The long-video jobs save <dir>/<date>.jpg + <date>.json ({"title", "video_id" or "youtube_id", ...}). Several times a day
.github/workflows/yt-thumbs.yml runs this: it compares each recent video's LIVE thumbnail with the .jpg, sets it through
Windsor if it differs, checks again, and writes "status": "done" in the .json. Anything missed is picked up on the next run.
YouTube refuses custom thumbnails until a channel is phone-verified (youtube.com/verify): then only the newest video is
tried per run, and the rest are filled in by themselves once the channel is verified.
YouTube also caps how many thumbnails a channel can upload in about a day, and Windsor's daily YouTube quota can run out.
Both clear by themselves, so that brand just waits for the next run. Kai is emailed only if a video from today or yesterday
is held up, or if one has waited over WAIT_HOURS. A scheduled video shows no public picture until it goes live, so before
then its thumbnail is sent once (again only if the .jpg changes) and checked after go-live. With no time in the .json, 9 AM
Denver is assumed; YouTube's answer also says if the video isn't public yet (an i9.ytimg.com link), and that is never an error.
Test: python3 tools/test_yt_thumbs.py
Usage: yt-thumbs.py [--dry]      Env: WINDSOR_API_KEY, BW_WINDSOR_API_KEY
"""
import datetime, glob, hashlib, io, json, os, subprocess, sys, time, urllib.request, zoneinfo
from PIL import Image

DRY = "--dry" in sys.argv
RESET = os.environ.get("RESET", "")  # a Hard Hat date whose thumbnail to set again, for testing or after a redesign
DAYS = 21
WAIT_HOURS = 48
RESEND_HOURS = 6  # for a video still not public after its go-live time
LIMITS = ("uploaded too many thumbnails", "daily youtube api quota")
RAW = "https://raw.githubusercontent.com/grodt9866/GRODT/"
BRANDS = [("Hard Hat", "thumbs", "144256", "WINDSOR_API_KEY"),
          ("Benchwarmer", "brands/benchwarmer/thumbs", "237429", "BW_WINDSOR_API_KEY")]


class Windsor:
    def __init__(self, key):
        self.h = {"Authorization": "Bearer " + key, "Content-Type": "application/json", "User-Agent": "yt-thumbs/1.0",
                  "Accept": "application/json, text/event-stream"}
        self.n = 0
        self.rpc("initialize", {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "yt-thumbs", "version": "1"}})
        self.rpc("notifications/initialized", None, notify=True)

    def rpc(self, method, params, notify=False):
        body = {"jsonrpc": "2.0", "method": method}
        if params is not None: body["params"] = params
        if not notify:
            self.n += 1; body["id"] = self.n
        with urllib.request.urlopen(urllib.request.Request("https://mcp.windsor.ai/", json.dumps(body).encode(), self.h), timeout=180) as r:
            sid = r.headers.get("mcp-session-id")
            if sid: self.h["Mcp-Session-Id"] = sid
            text = r.read().decode()
        if notify: return None
        msgs = [text] if text.lstrip().startswith("{") else [l[5:] for l in text.splitlines() if l.startswith("data:")]
        for m in map(json.loads, (m for m in msgs if m.strip())):
            if m.get("id") == self.n:
                if "error" in m: raise RuntimeError(m["error"].get("message"))
                return m["result"]
        raise RuntimeError("no answer from Windsor")

    def call(self, name, args):
        r = self.rpc("tools/call", {"name": name, "arguments": args})
        text = " ".join(c.get("text", "") for c in r.get("content", []))
        # Windsor reports a failed action as a normal answer that contains the error, so read the text too
        if r.get("isError") or any(k in text.lower() for k in ("error calling tool", "refused", '"error": "', '"error":"', '"succeeded":false', '"success":false', '"success": false')):
            raise RuntimeError(text)
        return text

    def set_thumb(self, account, video, url):
        return self.call("execute_action", {"connector": "youtube", "account": account, "action": "update_video_thumbnail",
                                            "params": {"video_id": video, "image_url": url}})

    def find(self, account, title):
        t = self.call("get_data", {"connector": "youtube", "accounts": [account], "fields": ["video", "video_title"], "date_preset": "last_30dT"})
        return next((r["video"] for r in json.loads(t).get("data", []) if (r.get("video_title") or "").strip() == title.strip()), None)


def small(im):
    px = list(im.convert("L").resize((96, 54)).tobytes()); m = sum(px) / len(px)
    return [p - m for p in px]


def is_live(video, jpg):
    """True/False: the live thumbnail is / isn't our image. None: YouTube shows no image yet."""
    try:
        req = urllib.request.Request(f"https://i.ytimg.com/vi/{video}/hqdefault.jpg?t={int(time.time())}", headers={"User-Agent": "Mozilla/5.0"})
        im = Image.open(io.BytesIO(urllib.request.urlopen(req, timeout=30).read()))
    except Exception:
        return None
    if im.size == (480, 360): im = im.crop((0, 45, 480, 315))
    a, b = small(im), small(Image.open(jpg))
    d = (sum(x * x for x in a) * sum(y * y for y in b)) ** .5
    return d > 0 and sum(x * y for x, y in zip(a, b)) / d > .93


def clock(): return datetime.datetime.now(datetime.timezone.utc)


def go_live(d, date):
    """When the video goes public: "09:00 America/Denver" (Hard Hat) or a full time. Without a usable time, 9 AM Denver."""
    try:
        if d.get("goes_live"): return datetime.datetime.fromisoformat(d["goes_live"]).astimezone(zoneinfo.ZoneInfo("America/Denver"))
        clock, zone = d["go_live"].split()
        return datetime.datetime.fromisoformat(f"{date}T{clock}").replace(tzinfo=zoneinfo.ZoneInfo(zone))
    except (AttributeError, KeyError, TypeError, ValueError, zoneinfo.ZoneInfoNotFoundError):
        return go_live({"go_live": "09:00 America/Denver"}, date)


def main():
    bad = []
    now = clock()
    # Link to this exact commit: the /main/ link can serve the previous picture for 5 minutes after a redesign (Dec 23, 2026)
    raw = RAW + subprocess.run(["git", "rev-parse", "HEAD"], capture_output=True, text=True, check=True).stdout.strip() + "/"
    since = (datetime.date.today() - datetime.timedelta(days=DAYS)).isoformat()
    for brand, folder, account, env in BRANDS:
        w = None
        for f in sorted(glob.glob(folder + "/2*.json"), reverse=True):
            date, jpg = os.path.basename(f)[:-5], f[:-5] + ".jpg"
            if len(date) != 10 or date < since or not os.path.exists(jpg): continue
            d = json.load(open(f)); video = d.get("video_id") or d.get("youtube_id")
            tag = f"{brand} {date} {d.get('title', '')!r}"

            pic = hashlib.sha1(open(jpg, "rb").read()).hexdigest()[:12]
            scheduled = now < go_live(d, date) + datetime.timedelta(minutes=10)
            held = d.get("private_since") and now < datetime.datetime.fromisoformat(d["private_since"]) + datetime.timedelta(hours=RESEND_HOURS)

            def save(status, sent=None, private=False):
                if (d.get("status") != status or sent) and not DRY:
                    if sent: d["sent"] = sent
                    if private: d["private_since"] = now.isoformat(timespec="seconds")
                    else: d.pop("private_since", None)
                    d["status"] = status; d["video_id"] = video
                    if status.startswith("waiting: limit"): d.setdefault("waiting_since", now.isoformat(timespec="seconds"))
                    else: d.pop("waiting_since", None)
                    open(f, "w").write(json.dumps(d, ensure_ascii=False, indent=1) + "\n")

            live = is_live(video, jpg) if video else None
            if live and not (brand == "Hard Hat" and date == RESET): print("live  ", tag); save("done"); continue
            if (scheduled or held) and video and d.get("status") == "accepted" and d.get("sent") == pic:
                print("sent   ", tag, "(checked after it goes live)"); continue
            if DRY: print("NOT SET", tag, video); continue
            try:
                if not w:
                    if not os.environ.get(env): raise RuntimeError(f"secret {env} is missing")
                    w = Windsor(os.environ[env])
                if not video:
                    video = w.find(account, d.get("title", ""))
                    if not video: print("no video on YouTube with this title, skipped:", tag); continue
                    if is_live(video, jpg): print("live  ", tag); save("done"); continue
                answer = w.set_thumb(account, video, raw + jpg); private = "//i9.ytimg.com/" in answer
                print("windsor says:", answer[:200])
                if scheduled or private:
                    print("SENT   ", tag, "(checked after it goes live)"); save("accepted", pic, private); continue
                for _ in range(6):
                    time.sleep(10); live = is_live(video, jpg)
                    if live: break
                if not live and d.get("status") == "accepted": raise RuntimeError("accepted twice but the video still shows another picture")
                # YouTube's image servers can lag, so the next run re-checks anything not showing yet
                print("SET   ", tag, "(showing)" if live else "(accepted, not showing yet)"); save("done" if live else "accepted")
            except Exception as e:
                msg = str(e)[:400]
                if "have permissions to upload and set custom video thumbnails" in msg:
                    print(f"::warning::{brand}: YouTube refuses custom thumbnails until the channel is phone-verified at youtube.com/verify. The rest fill in by themselves after that.")
                    save("waiting: channel not verified"); break
                if any(k in msg.lower() for k in LIMITS):
                    waited = now - datetime.datetime.fromisoformat(d.get("waiting_since") or now.isoformat())
                    new = date >= (now.date() - datetime.timedelta(days=1)).isoformat()
                    if video: save("waiting: limit")
                    if video and (new or waited > datetime.timedelta(hours=WAIT_HOURS)):
                        print(f"::error::{tag}: still waiting on a limit: {msg}"); bad.append(tag)
                    else: print(f"::warning::{tag}: waiting on a limit, the next run tries again: {msg}")
                    break
                print(f"::error::{tag}: {msg}"); bad.append(tag)
    if bad: sys.exit(1)  # GitHub emails Kai; the next run tries again


if __name__ == "__main__": main()
