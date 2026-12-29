#!/usr/bin/env python3
"""Rebook YouTube Shorts that Buffer refused (Kai, Dec 28, 2026: "Fix the problem stop letting it happen").
Buffer Free sends 1 Short per channel per 24 h, and on Dec 28, 2026 it paused all Free YouTube posts until 1 AM Denver
(status.buffer.com), so both brands' evening Shorts died and nothing retried them. Runs with Catch-up. No Claude usage.
It only moves a post that already failed with the daily-limit message; it never creates, edits text or deletes.
Env: BUFFER_API_KEY, BW_BUFFER_API_KEY, DRY_RUN=true to only print."""
import datetime as dt, json, os, sys, urllib.request
from zoneinfo import ZoneInfo

DEN = ZoneInfo("America/Denver")
GAP = dt.timedelta(hours=24, minutes=10)
LOOK_BACK = dt.timedelta(days=4)
OPEN, CLOSE = (18, 20), (22, 30)   # evening window, Denver
BRANDS = {
    "Hard Hat": ("BUFFER_API_KEY", "6b10adf8999eacb414486037", "6b1245008541f09ecb3cd82b"),
    "Benchwarmer": ("BW_BUFFER_API_KEY", "6b1ecf0bf0b65000139ee0d2", "6b1ecfddce80d47a499f6484"),
}


def ts(s):
    return dt.datetime.fromisoformat(s.replace("Z", "+00:00"))


def when(p):
    s = p.get("sentAt") or p.get("dueAt")
    return ts(s) if s else None


def key(p):
    return " ".join((p.get("text") or "").split())[:60]


def refused(posts, now):
    """Posts Buffer refused for the daily limit, oldest first, that aren't live or booked in another copy."""
    done = {key(p) for p in posts if p["status"] in ("sent", "sending", "scheduled")}
    out = [p for p in posts if p["status"] == "error" and "daily posting limit" in ((p.get("error") or {}).get("message") or "")
           and when(p) and now - LOOK_BACK <= when(p) <= now and key(p) not in done]
    return sorted(out, key=when)


def slot(taken, now):
    """First evening time at least GAP from every Buffer post already sent or booked. Uploads made outside Buffer don't count."""
    t = (now + dt.timedelta(minutes=20)).astimezone(DEN).replace(second=0, microsecond=0)
    t += dt.timedelta(minutes=-t.minute % 10)
    for _ in range(6 * 24 * 21):
        if OPEN <= (t.hour, t.minute) <= CLOSE and all(abs(t - x) >= GAP for x in taken):
            return t
        t = (t.astimezone(dt.timezone.utc) + dt.timedelta(minutes=10)).astimezone(DEN)
    return None


def plan(posts, now):
    taken = [when(p) for p in posts if p.get("via") != "network" and p["status"] in ("sent", "sending", "scheduled") and when(p)]
    moves = []
    for p in refused(posts, now):
        t = slot(taken, now)
        if t:
            moves.append((p, t)); taken.append(t)
    return moves


class Buffer:
    def __init__(self, k):
        self.k, self.sid, self.n = k, None, 0
        self.rpc("initialize", {"protocolVersion": "2025-03-26", "capabilities": {}, "clientInfo": {"name": "yt-guard", "version": "1"}})
        self.rpc("notifications/initialized", {}, True)

    def rpc(self, method, params, notify=False):
        self.n += 1
        body = {"jsonrpc": "2.0", "method": method, "params": params, **({} if notify else {"id": self.n})}
        h = {"Authorization": "Bearer " + self.k, "Content-Type": "application/json", "Accept": "application/json, text/event-stream"}
        if self.sid:
            h["Mcp-Session-Id"] = self.sid
        r = urllib.request.urlopen(urllib.request.Request("https://mcp.buffer.com/mcp", json.dumps(body).encode(), h), timeout=120)
        self.sid = r.headers.get("Mcp-Session-Id") or self.sid
        raw = r.read().decode()
        if notify:
            return None
        m = json.loads(raw) if raw.lstrip().startswith("{") else [json.loads(l[5:]) for l in raw.splitlines() if l.startswith("data:")][-1]
        if "error" in m:
            raise RuntimeError(str(m["error"])[:300])
        return m["result"]

    def tool(self, name, args):
        r = self.rpc("tools/call", {"name": name, "arguments": args})
        text = "".join(c.get("text", "") for c in r.get("content", []))
        if r.get("isError"):
            raise RuntimeError(text[:300])
        return json.JSONDecoder().raw_decode(text.lstrip())[0]


def main():
    dry, now, failed = os.environ.get("DRY_RUN") == "true", dt.datetime.now(dt.timezone.utc), False
    for brand, (env, org, chan) in BRANDS.items():
        k = (os.environ.get(env) or "").strip()
        if not k:
            print(f"{brand}: {env} missing"); failed = True; continue
        try:
            b = Buffer(k)
            r = b.tool("list_posts", {"organizationId": org, "channelIds": [chan], "first": 100,
                                      "dueAt": {"start": (now - LOOK_BACK).strftime("%Y-%m-%dT%H:%M:%SZ"), "end": (now + dt.timedelta(days=30)).strftime("%Y-%m-%dT%H:%M:%SZ")}})
            posts = [e["node"] for e in r["edges"]]
            moves = plan(posts, now)
            print(f"{brand}: {len(posts)} YouTube posts read, {len(moves)} refused to rebook")
            for p, t in moves:
                print(f"  {p['id']} -> {t.isoformat()}  {key(p)}")
                if dry:
                    continue
                got = b.tool("edit_post", {"postId": p["id"], "mode": "customScheduled", "dueAt": t.isoformat()})
                if got.get("status") != "scheduled":
                    raise RuntimeError(f"{p['id']} is {got.get('status')}, not scheduled")
                print("  booked")
        except Exception as e:  # one brand's trouble never blocks the other; the next run tries again
            print(f"{brand}: FAILED {e}"); failed = True
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
