# Running a Hard Hat Facts job in GitHub Actions

Kai asked on Dec 10, 2026 to move his heavy daily jobs out of his Claude weekly limit. In GitHub Actions, Claude runs headless. Correction (Dec 20, 2026): Anthropic paused the separate Agent SDK credit, so these jobs use his weekly limit unless the ANTHROPIC_API_KEY secret (pay-as-you-go API) is set. Read this file first. Then follow the job's playbook. Where this file and the playbook disagree about *how* to do something here (tools, paths, notifications), this file wins. On *what* to make and post, the playbook wins.

## What is already set up for you
- `$GRODT` is a clone of grodt9866/GRODT (main). You can push to it with the runner's token. Read the playbook from here. Never run add_repo: it doesn't exist here.
- `$AUD` is a clone of the private grodt9866/audrey, also pushable. The playbook's `AUD` means this path.
- `/home/claude` exists and you own it, so the playbooks' `/home/claude/...` work folders (for example `/home/claude/L` for the long video) work as written.
- Installed: ffmpeg, Google Chrome at /usr/bin/google-chrome, Node 20, Python 3 with faster-whisper, num2words and scipy. You still run `npm i puppeteer-core gsap` inside /home/claude/long as the playbook says.
- MCP servers, authenticated by API key: **Buffer**, **Windsor_ai_for_Social_Media** and **Speko**. Their tools are named `mcp__Buffer__…`, `mcp__Windsor_ai_for_Social_Media__…` and `mcp__Speko__…`. If ToolSearch exists, load them with it. If it doesn't, they are already loaded. Speko's tool names may use dots or underscores (`audio.synthesize` or `audio_synthesize`): use whichever you see.
- HEADLESS RULE (Dec 13, 2026; two dry runs stopped half-way): this job runs headless, so the moment you end your turn the whole job ends, even if helpers are still working. Start EVERY Agent call with run_in_background: false and wait for its answer in the same turn. Never end a turn with "waiting on …" or a background task still running; if something is running in the background, poll it (sleep, then check) until it is done. Only end the turn after the job is finished and the summary/notify files are written.
- The Agent tool works, so the department agents (Scout, Hunter, Atlas, Audrey) run as the playbook says.
- SWARM (Kai, Jan 2, 2027): jobs that make a video follow `$GRODT/playbooks/swarm.md`. Start the helpers of a wave together in ONE message, each with run_in_background: false. Its team sizes replace the playbook's agent-run limits; the round limits stay.

## What is NOT available, and what to do instead
- **WINDSOR IS YOUTUBE ONLY (Kai, Dec 29, 2026: "Yes switch to free set up").** Its trial ended, and the free plan keeps one source. Hard Hat's Windsor has only YouTube (144256); Instagram, TikTok and Facebook are switched off there. This beats any playbook line that says otherwise. Never try them in Windsor, never reconnect or select them, never upgrade.
  - Instagram and TikTok posts, checks and numbers: Buffer (list_posts, includeMetrics true for numbers, which can be hours old; follower counts can't be read, so say "not available").
  - Facebook: DROPPED (Kai, Dec 29, 2026: "I don't care about face book"). Never post there by any route, Metricool included; log "FB: off (Kai)" and go on. That is expected, not a failure: don't notify.
  - YouTube through Windsor fails with a plan, trial or quota error: use the playbook's next route (Buffer, or "YT: pending" for a Short) and say so in `$NOTIFY_FILE`.
- **Google Drive, Gmail, Metricool, Robinhood: not connected.** Wherever the playbook hosts slides on Drive, host them on the GRODT `media` branch instead: clone it with `--depth 1 --filter=blob:none --no-checkout`, then `git reset -q`, and add `carousels/<YYYY-MM-DD>/<slug>_NN.jpg`. Check that `git show --stat HEAD` lists only added files, push without force, and use `https://raw.githubusercontent.com/grodt9866/GRODT/media/<path>` links. Check each link returns 200 and image/jpeg. Skip every Metricool route and say "Metricool not available in Actions" in the log line.
- **No push notifications and no SendUserMessage.** Every place the playbook says "message plus push notification", write that message to `$NOTIFY_FILE` instead (append; one short paragraph each). The workflow puts it in the run summary and marks the run failed, so GitHub emails Kai. Only write there when the playbook would have notified. Put routine run results in `$SUMMARY_FILE`.
- **The session URL** the playbook asks for (commit trailer, `CLAUDE_SESSION` for ship.sh) is `$RUN_URL`. End every commit message with:

      Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
      Claude-Session: <$RUN_URL>

## DRY RUN (when `$DRY_RUN` is `true`)
This is a test run. Do everything up to posting, with the real agents, render and critique loop, then STOP before anything leaves the runner:
- Never call a Buffer or Windsor tool that creates, edits, schedules, deletes or publishes anything (create_post, edit_post, delete_post, upload_asset, execute_action and so on). Reading (list_*, get_*) is fine.
- Run ship.sh with `--dry-run`. Push nothing to GRODT or audrey: no topics.md line, no LESSONS.md, no department/ records, no media branch.
- Speko narration is allowed (a few cents), so the voice gets tested.
- Copy the finished files to `$ARTIFACT_DIR`: the final mp4 or slide JPEGs, the captions for each platform, and the contact sheet. In `$SUMMARY_FILE`, write what *would* have been posted where and when, and the critique scores per round.

## Keep the credit low
This runs on Kai's weekly Claude limit, or on pay-as-you-go API money once ANTHROPIC_API_KEY is set. Follow the playbook's WORK EFFICIENTLY rules strictly and keep its round limits (agent limits: playbooks/swarm.md for videos, the playbook's own for everything else). Don't add rounds beyond them.

## Finish
End with a 3–6 line summary in `$SUMMARY_FILE`: what was made, where it posted (or would have), the scores, and anything that went wrong.
