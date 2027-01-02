# CATCH-UP RUN (Hard Hat Shorts and long videos)

**SWARM (Kai, Jan 2, 2027: "From now on swarm when you're making videos and shop videos").** Read `playbooks/swarm.md` in the GRODT repo and build every video that way: a team of helpers at the same time, you as the lead. It wins over any "no subagents", "only content creator" or agent-count limit here. Quality gates and posting rules don't change.
Kai, Dec 27, 2026: "if they miss the time keep working on them till they post". The Catch-up workflow (`.github/workflows/catch-up.yml`) starts this when a slot has no topics.md line and no run is working on it. It keeps starting one, every 2 hours for 30 hours, until the slot is done (Kai, Dec 31, 2026: "Why do we stop making videos?"). A failing Audrey score is never the end: carry on from the saved work.

The prompt names the slot's date. Use that date everywhere the playbook says today, even after midnight.

1. LOOK FOR WHAT IS ALREADY LIVE, before claiming a topic. The last run may have posted and died before logging. Read Buffer list_posts (Instagram, TikTok and YouTube; sent, sending, scheduled and error; from the slot's start until now), Windsor's YouTube posts (it has nothing else since Dec 29, 2026) for the same hours, and `git log origin/media` for a file named with that date and slot.
   - Its video is live or scheduled anywhere: make NO new video. Take the finished file from the `media` branch, post only the platforms that don't have it, write the topics.md line, and stop.
   - You can't tell whether something posted: don't risk a second copy. Write what you found to `$NOTIFY_FILE` and stop.
2. PICK UP THE SAVED WORK. `gh run list` and `gh run download` (artifact `<job>-<run id>`) for the last run of this job. If it has a finished mp4 with its script and captions, continue from it: fix what Audrey named last, score once more, post. Start a new video only if nothing usable was saved.
3. Claim the slot as in STEP 0 (the dead run's claim is already removed), then follow the playbook from where the work stands.
4. POST AS SOON AS IT IS READY; don't wait for tomorrow's slot. Hard Hat Shorts never go to TikTok (Kai, Jan 1, 2027: shop videos only). Benchwarmer's TikTok keeps its own rules: next free 12:00 AM or 12:00 PM slot, never two within 5 hours. A long video goes public as soon as it is uploaded and checked, until 9:00 PM Denver; later than that, at 9:00 AM the next day.
5. The quality rules don't change: a wrong fact or a broken render never posts, late or not.
