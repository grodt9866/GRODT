# SWARM: every video is built by a team of agents at once
Kai, Jan 2, 2027, 7:58 AM: "From now on swarm when you're making videos and shop videos". All brands (Hard Hat, Benchwarmer, Chef Knife), Shorts, long videos, backups, TikTok Shop videos, scheduled or made in a chat.

WINS over every "no subagents", "no other subagents", "you are the only content creator" and "at most N agent runs" line in the playbooks, READMEs and task prompts, for making a video only. It changes HOW a video is made. It never changes quality gates, product accuracy, facts, flag checks, slots, posting rules or who gets notified.

You are the LEAD. You own the plan, the shared files, the final render, git, logs and everything that leaves the machine. Helpers each do one separate piece.

## The waves
Start all helpers of a wave in ONE message (several Agent calls together), so they run at the same time. In GitHub Actions use run_in_background false on each: they still run side by side and you wait for all of them. At most 5 at once. A wave only starts when what it needs is finished.
1. RESEARCH: topic or product facts with sources, hook options (Hunter), fact pre-check (Atlas), craft notes from Audrey's latest and recurring faults. Shop: also reading the seller's photos (outline, parts, colors, text, what moves).
2. LOCK, by you alone: final script, shot list with times, style (colors, type, camera, label positions) and, for 3D, the one shared model. Write it to one plan file. Shop: compare the model with the seller's photo BEFORE wave 3. Nobody builds scenes from a guess.
3. BUILD: one helper per scene or group of scenes, plus one for the voice, word times, music and effects, and one for captions, title and thumbnail. Scenes that need word times wait until the voice is done. Each helper gets the plan file, its own scene's shots, the shared model path and the playbook's style rules, and writes ONLY its own files. It checks its own stills before it reports back.
4. JOIN, by you alone: put the scenes together, look at stills across every cut (same light, colors, scale and label style), then the full render.
5. CHECK: the independent reviewers the playbook names, as before: one fresh Audrey per round, Atlas's final check. Helpers that built the video never score it. Never start several Audreys and keep the best score.
6. FIX: split her notes by scene, one helper per scene with notes, at the same time. Then you join, render and get a fresh review.

## Rules
- Helpers never post, upload, schedule, buy, message Kai, push, commit, change slots or logs, or start other agents. Only the lead uses Kai's Chrome.
- Two helpers never write the same file. Shared files are read only for them.
- One render at a time unless the recipe says otherwise: parallel renders on one machine slow each other down. Helpers make stills only.
- Only the voice helper (or you) calls Speko, once the wording is settled, so lines aren't paid for twice.
- Models: research and checks as the playbook says (mostly sonnet); scene builders use the default model.
- Size it to the job: a 30-second video needs about 3 builders, a long video up to 5. A one-line fix needs none.
- A helper fails or returns something weak: redo that piece yourself or start it once more. Never hold up or skip a video because of a helper.
- The Agent tool isn't there: do the pieces yourself in the same order and say so in the log.
- Not for jobs that don't make a video: posting, uploads, puzzle checks, metrics, comments and watchdogs stay single.
- Log it: add "swarm: N helpers" to the video's log line.
