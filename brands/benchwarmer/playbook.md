# BENCHWARMER playbook (GitHub Actions jobs)
Benchwarmer only. Never read Hard Hat's playbooks, Quality Standards, topics.md or brand notes for instructions; never touch Hard Hat's accounts, Buffer org 6b10adf8999eacb414486037, Windsor accounts, Speko credit or the `media` ref.
`AUD` = the private audrey clone; `E` = `python3 AUD/brands/benchwarmer/engine/bw.py`. Agent rules: `AUD/brands/benchwarmer/agents/*.md` (read claude.md first, in full).

## Jobs
| Job | Denver time | Does |
|---|---|---|
| `make-am` | 6:30 AM | Research (research.md) → pick today's 3 topics → 3 scripts registered with `E new` → produce the AM video → Audrey loop |
| `make-pm` | 11:30 AM | Produce the PM video → Audrey loop |
| `make-eve` | 2:30 PM | Produce the EVE video → Audrey loop |
| `publish` | every 20 min, 10:40 AM–8:00 PM | For each post whose slot time is within the next 25 min: `E gate ID tiktok` / `youtube`; if YES, schedule it on the Benchwarmer Buffer org (customScheduled at the slot time) and record `E schedule`; after it goes out, `E published` |
| `analytics` | 10:30 PM | analytics.md: read numbers, daily report, Sunday weekly report |
| `check` | on push of `checks/request.txt` | read-only Buffer check (no Claude) |

## Rules every job follows
1. `E export` first. If `control.paused` is true: make drafts only, publish nothing, say so.
2. Publishing needs BOTH Audrey's APPROVED on the newest version AND final approval (`control.approval`: `kai` → Kai approves on the dashboard; `audrey-gate` → `E approve ID --by audrey-gate`). REJECTED never publishes. Always run `E gate` right before scheduling.
3. Benchwarmer's Buffer is a separate account (org 6b1ecf0bf0b65000139ee0d2: YouTube "Benchwarmer" 6b1ecfddce80d47a499f6484, TikTok benchwarmer126 6b1ecfb7ce80d47a499f5c65) reached only through the `Buffer` MCP server configured from the `BW_BUFFER_API_KEY` secret. Use only channel IDs that `list_channels` returns and that are clearly Benchwarmer's (`AUD/brands/registry.json`). If a channel looks like Hard Hat's, stop and notify.
4. Free Buffer plans cap scheduled posts (10 on Hard Hat's plan): schedule no more than the next 4 slots ahead.
5. One try = `E attempt STEP ID`; after a refused 4th try, skip and notify. Every failure: `E error STEP "msg" --post ID`.
6. Video: `brands/benchwarmer/video/README.md`. Voice Kokoro am_michael (free). Hosting: push the mp4 to the git ref `refs/benchwarmer/<ID>` and use `https://raw.githubusercontent.com/grodt9866/GRODT/refs/benchwarmer/<ID>/<file>`.
7. Commit AUD changes under `brands/benchwarmer/` only, then push (fetch + rebase once if rejected).
8. Write anything Kai must see to `$NOTIFY_FILE` (the run then shows a red X and GitHub emails him).
9. Dashboard: artifact f6c4333d-2aba-4820-a5a7-8caeb0d0d2f1 (index.html + state.json). Actions runs can't publish artifacts; a claude.ai session refreshes it with `bw.py export` → publish_files state.json.
