#!/usr/bin/env python3
"""Fill data/ and vault/ with 7 days of simulated windows so the dashboard has history."""
import json, math, os, random, sys
from datetime import datetime, timedelta, timezone
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import recorder as R

random.seed(7)
os.makedirs(R.DATA, exist_ok=True)
end = datetime.now(timezone.utc).replace(second=0, microsecond=0)
end -= timedelta(minutes=end.minute % 15)
t = end - timedelta(days=7)
btc = 64800.0
with open(R.WINDOWS, "w") as f:
    while t < end:
        target = round(btc, 2); path = []
        for _ in range(30):
            btc += random.gauss(0, 22); path.append(round(btc, 2))
        settle = round(btc + random.gauss(0, 6), 2)
        standin = path[-1]
        w = {"ticker": f"KXBTC15M-{(t + timedelta(minutes=15)).astimezone(R.ET):%y%b%d%H%M}".upper(),
             "open": t.isoformat(), "close": (t + timedelta(minutes=15)).isoformat(),
             "target": target, "standin_open": path[0], "standin_close": standin,
             "yes_at_open": round(random.uniform(35, 65), 1), "path": path,
             "result": "Up" if settle >= target else "Down", "settle": settle}
        w["standin_agrees"] = (standin >= target) == (w["result"] == "Up")
        f.write(json.dumps(w) + "\n")
        R.write_note(w)
        t += timedelta(minutes=15)
ws = R.load_windows()
R.write_state(ws, None, [], False)
print(len(ws), "demo windows written")
