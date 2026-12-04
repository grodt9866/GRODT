#!/usr/bin/env python3
"""Kalshi BTC 15-minute recorder.

Read-only: it never places orders. Every few seconds it:
  * reads BTC/USD from 3 public feeds (Coinbase, Kraken, Bitstamp) and averages
    them into a "stand-in" price,
  * reads the open Kalshi KXBTC15M market (target price, YES cost, time left),
  * prints one log line,
  * when a window closes, waits for Kalshi's result, then saves the window to
    data/windows.jsonl and writes an Obsidian note to vault/windows/.
It also writes dashboard/state.json for the dashboard.

  python recorder.py          # live (needs internet)
  python recorder.py --demo   # simulated data, fast clock, no internet
"""
import argparse, json, math, os, random, sys, time, urllib.request
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

ROOT = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(ROOT, "data")
VAULT = os.path.join(ROOT, "vault", "windows")
STATE = os.path.join(ROOT, "dashboard", "state.json")
WINDOWS = os.path.join(DATA, "windows.jsonl")
ET = ZoneInfo("America/New_York")
KALSHI = "https://api.elections.kalshi.com/trade-api/v2"
SERIES = "KXBTC15M"
GOAL_DAYS = 7
UA = {"User-Agent": "btc-window-recorder/1.0"}


def get_json(url, timeout=6):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.load(r)


# ---------- price feeds ----------
def coinbase():
    return float(get_json("https://api.coinbase.com/v2/prices/BTC-USD/spot")["data"]["amount"])

def kraken():
    d = get_json("https://api.kraken.com/0/public/Ticker?pair=XBTUSD")["result"]
    return float(next(iter(d.values()))["c"][0])

def bitstamp():
    return float(get_json("https://www.bitstamp.net/api/v2/ticker/btcusd/")["last"])

FEEDS = [coinbase, kraken, bitstamp]


def cents(m, key):
    """Kalshi returns prices as integer cents or, newer, as *_dollars strings."""
    if m.get(key + "_dollars") not in (None, ""):
        return float(m[key + "_dollars"]) * 100
    v = m.get(key)
    return float(v) if v is not None else None


def parse_time(s):
    return datetime.fromisoformat(s.replace("Z", "+00:00"))


class LiveSource:
    def now(self):
        return datetime.now(timezone.utc)

    def price(self):
        vals = []
        for f in FEEDS:
            try:
                vals.append(f())
            except Exception:
                pass
        return (sum(vals) / len(vals) if vals else None), len(vals)

    def market(self):
        d = get_json(f"{KALSHI}/markets?series_ticker={SERIES}&status=open&limit=20")
        ms = sorted(d.get("markets", []), key=lambda m: m["close_time"])
        if not ms:
            return None
        m = ms[0]
        return {
            "ticker": m["ticker"],
            "target": m.get("floor_strike") or m.get("cap_strike"),
            "yes_bid": cents(m, "yes_bid"),
            "yes_ask": cents(m, "yes_ask"),
            "open": parse_time(m["open_time"]),
            "close": parse_time(m["close_time"]),
        }

    def result(self, ticker):
        m = get_json(f"{KALSHI}/markets/{ticker}")["market"]
        if m.get("result") in ("yes", "no"):
            ev = m.get("expiration_value")
            return {"result": "Up" if m["result"] == "yes" else "Down",
                    "settle": float(ev) if ev not in (None, "") else None}
        return None


class DemoSource:
    """Random-walk BTC and a fake 15-minute market. 1 real second = 60 demo seconds."""
    SPEED = 60

    def __init__(self):
        self.t0 = time.time()
        self.start = datetime.now(timezone.utc)
        self.btc = 64800.0
        self.cur = None
        self.done = {}

    def now(self):
        return self.start + timedelta(seconds=(time.time() - self.t0) * self.SPEED)

    def price(self):
        self.btc += random.gauss(0, 18)
        return self.btc + random.gauss(0, 2), 3

    def market(self):
        now = self.now()
        op = now.replace(minute=now.minute - now.minute % 15, second=0, microsecond=0)
        cl = op + timedelta(minutes=15)
        if not self.cur or self.cur["close"] != cl:
            self.cur = {"open": op, "close": cl, "target": round(self.btc, 2),
                        "ticker": f"{SERIES}-{cl.astimezone(ET):%y%b%d%H%M}".upper()}
        left = (cl - now).total_seconds()
        z = (self.btc - self.cur["target"]) / (20 * math.sqrt(max(left, 1) / 60) * 2.2)
        p = 100 / (1 + math.exp(-1.7 * z))
        self.cur["yes_bid"] = max(0, round(p - 0.5, 1))
        self.cur["yes_ask"] = min(100, round(p + 0.5, 1))
        return dict(self.cur)

    def result(self, ticker):
        return None  # demo settles in finish() from its own price


def fmt_left(sec):
    sec = max(0, int(sec))
    return f"{sec // 60:02d}:{sec % 60:02d}"


def load_windows():
    if not os.path.exists(WINDOWS):
        return []
    with open(WINDOWS) as f:
        return [json.loads(l) for l in f if l.strip()]


def write_note(w):
    os.makedirs(VAULT, exist_ok=True)
    close_et = datetime.fromisoformat(w["close"]).astimezone(ET)
    path = os.path.join(VAULT, f"{close_et:%Y-%m-%d %H%M}.md")
    agree = "yes" if w["standin_agrees"] else "NO"
    lines = [
        "---", f"ticker: {w['ticker']}", f"result: {w['result']}",
        f"target: {w['target']}", f"standin_close: {w['standin_close']}",
        f"settle: {w['settle']}", f"yes_at_open: {w['yes_at_open']}",
        f"standin_agrees: {agree}", "tags: [kalshi, btc15m]", "---", "",
        f"# {w['ticker']} → {w['result']}", "",
        f"- Window: {datetime.fromisoformat(w['open']).astimezone(ET):%H:%M}–{close_et:%H:%M} ET",
        f"- Target: ${w['target']:,.2f}",
        f"- Stand-in at open / close: ${w['standin_open']:,.2f} / ${w['standin_close']:,.2f}",
        f"- YES cost at open: {w['yes_at_open']}¢",
        f"- Stand-in agrees with Kalshi: {agree}", "",
        "## Path (stand-in, every sample)", "",
        ", ".join(f"{p:.0f}" for p in w["path"][::max(1, len(w["path"]) // 30)]), "",
    ]
    with open(path, "w") as f:
        f.write("\n".join(lines))
    return path


def write_state(windows, cur, ticks, live):
    os.makedirs(os.path.dirname(STATE), exist_ok=True)
    days = 0.0
    if windows:
        span = datetime.fromisoformat(windows[-1]["close"]) - datetime.fromisoformat(windows[0]["open"])
        days = span.total_seconds() / 86400
    notes = len(os.listdir(VAULT)) if os.path.isdir(VAULT) else 0
    state = {"updated": datetime.now(timezone.utc).isoformat(), "live": live,
             "goal_days": GOAL_DAYS, "days_recorded": round(days, 2),
             "notes": notes, "current": cur, "ticks": ticks[-600:],
             "windows": [{k: v for k, v in w.items() if k != "path"} for w in windows]}
    tmp = STATE + ".tmp"
    with open(tmp, "w") as f:
        json.dump(state, f)
    os.replace(tmp, STATE)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--demo", action="store_true", help="simulated data, no internet")
    ap.add_argument("--interval", type=float, default=None, help="seconds between samples")
    a = ap.parse_args()
    src = DemoSource() if a.demo else LiveSource()
    interval = a.interval or (0.5 if a.demo else 30)
    os.makedirs(DATA, exist_ok=True)
    windows = load_windows()
    ticks, cur, pending = [], None, []
    print(f"Kalshi recorder ({'DEMO' if a.demo else 'live'}) - Ctrl+C to stop. {len(windows)} windows on file.")

    def finish(w, res):
        w.update(res)
        w["standin_agrees"] = (w["standin_close"] >= w["target"]) == (w["result"] == "Up")
        windows.append(w)
        with open(WINDOWS, "a") as f:
            f.write(json.dumps(w) + "\n")
        p = write_note(w)
        print(f"   Saved note: {os.path.basename(p)}  (result: {w['result']})")

    while True:
        try:
            now = src.now()
            btc, n = src.price()
            m = src.market()
            # close the previous window when the market rolls over
            if cur and (not m or m["ticker"] != cur["ticker"]):
                if a.demo:
                    finish(cur, {"result": "Up" if btc >= cur["target"] else "Down", "settle": round(btc, 2)})
                else:
                    pending.append(cur)
                cur = None
            for w in list(pending):
                try:
                    r = src.result(w["ticker"])
                except Exception:
                    r = None
                if r:
                    pending.remove(w)
                    finish(w, r)
            if m and btc:
                if not cur:
                    cur = {"ticker": m["ticker"], "open": m["open"].isoformat(),
                           "close": m["close"].isoformat(), "target": m["target"],
                           "standin_open": round(btc, 2), "yes_at_open": m["yes_ask"], "path": []}
                cur["standin_close"] = round(btc, 2)
                cur["path"].append(round(btc, 2))
                left = (m["close"] - now).total_seconds()
                ticks.append({"t": now.isoformat(), "btc": round(btc, 2), "target": m["target"]})
                et = now.astimezone(ET)
                print(f"{et:%H:%M:%S}  BTC ${btc:,.2f} ({n}/3 feeds) | {m['ticker']}  "
                      f"Yes {m['yes_bid']}c/{m['yes_ask']}c  target ${m['target']:,.2f}  {fmt_left(left)} left")
                state_cur = {"ticker": m["ticker"], "btc": round(btc, 2), "feeds": n,
                             "target": m["target"], "yes_bid": m["yes_bid"], "yes_ask": m["yes_ask"],
                             "close": m["close"].isoformat(), "now": now.isoformat(),
                             "seconds_left": left}
            else:
                state_cur = None
                print(f"{now.astimezone(ET):%H:%M:%S}  waiting (btc={btc}, market={'ok' if m else 'none'})")
            write_state(windows, state_cur, ticks, True)
        except KeyboardInterrupt:
            raise
        except Exception as e:
            print("error:", e, file=sys.stderr)
        time.sleep(interval)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\nstopped")
