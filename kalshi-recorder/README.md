# Kalshi BTC 15-minute recorder

A rebuild of the setup in the "thx claude" TikTok: a Python script that records
Kalshi's **BTC Up or Down, 15 minutes** markets (`KXBTC15M`) next to a
3-feed BTC price, saves every window as an Obsidian note, and shows it all on a
dashboard (scoreboard, results grid, BTC-vs-target chart, a 3D torus and a
radial clock of every window by time of day and day).

**It only reads data. It never places orders and needs no Kalshi account or keys.**
In the video this is "Phase 1-2": record a full week first ("Day 7.0 of 7. Ready
for Phase 3: model + backtest"). The 99.6% figure in the video is
"stand-in agrees", i.e. how often their own 3-feed BTC price called the window
the same way Kalshi settled it. It is a data-quality check, not a win rate.

## Run it (Python 3.9+, no packages needed)

```bash
python recorder.py          # live: Coinbase + Kraken + Bitstamp + Kalshi public API, samples every 30 s
python serve.py             # in a second terminal, then open http://localhost:8765
```

Leave the recorder running for 7 days. Each closed window is:
- appended to `data/windows.jsonl`
- written as a note in `vault/windows/YYYY-MM-DD HHMM.md` (open `vault/` as an Obsidian vault)

Try it offline first:

```bash
python seed_demo.py         # 7 days of fake windows
python recorder.py --demo   # fake live market, clock runs 60x
python serve.py
```

## Dashboard panels

| Panel | Meaning |
|---|---|
| BTC · stand-in | average of the 3 feeds, and how far it is from the window's target |
| Yes (up) costs | Kalshi YES ask, about the market's chance BTC closes at or above the target |
| Scoreboard | windows recorded, % that settled Up, stand-in agreement, average stand-in minus settle price, days recorded |
| Results · latest 35 | each window: start time, YES cost at open, move vs target; green Up, red Down, gold dot = stand-in disagreed |
| Torus | around the ring = time of day, around the tube = day; spike length = size of the move |
| Clock | rings = days out from the center, angle = time of day, gold sweep = now |

## Notes

- Kalshi settles these markets on the CF Benchmarks BTC index averaged over the
  final minute, so a spot average will occasionally disagree on very close windows.
- Field names come from Kalshi's public `trade-api/v2/markets` endpoint
  (`floor_strike`, `yes_bid`/`yes_ask` or `*_dollars`, `result`, `expiration_value`).
  If Kalshi changes them, adjust `LiveSource.market()` / `result()` in `recorder.py`.
- Phase 3 (a model and backtest on the recorded windows) is not built. Prediction
  markets are risky; backtest on the recorded data before risking money.
