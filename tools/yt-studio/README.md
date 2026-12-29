# YouTube Studio uploads (Mac, Kai's Chrome): the Shorts Buffer has no room for
Kai, Dec 27, 2026: "keep posting as many as you can". Buffer takes one YouTube Short a day and Windsor one upload a day. YouTube Studio has room for the rest, free. First done Dec 27, 2026 (bath fan, shower floor).

1. WHAT IS WAITING: topics.md lines from the last 21 days whose YT field says "pending". Nothing waiting: end silently. At most 2 uploads a run.
2. NO DUPLICATES. Open the Shorts list first: https://studio.youtube.com/channel/UC-nvwlbJP30HGVsPlQzY9wQ/videos/short?authuser=0 (scroll or filter by title). Also check Buffer's YouTube queue (org 6b10adf8999eacb414486037, channel 6b1245008541f09ecb3cd82b; sent, sending, scheduled). Topic already there: fix the topics.md line, don't upload.
3. RIGHT CHANNEL: it must be HardHat (hard hat icon). `authuser=0` is Hard Hat; other accounts in this Chrome are Benchwarmer and Kai's own. Wrong or signed out: stop and tell Kai.
4. UPLOAD: open .../videos/upload?d=ud&authuser=0. In the page, fetch the raw.githubusercontent.com media URL, make a File, set it on `ytcp-uploads-dialog input[type=file]` with DataTransfer, dispatch change. Never click "Select files".
5. DETAILS: the two `#textbox` fields (focus, selectAllChildren, execCommand insertText). Title and description come from the Short's YouTube text (playbooks/short.md STEP 7): never add a claim. Not made for kids. `#toggle-button` (Show more), then Altered content = YES.
6. `#next-button` three times, `#second-container-expand-button` (Schedule). TIME is a list, not a text box: click it, pick the exact item. DATE: click it, pick the day. Check both on a screenshot before pressing Schedule.
7. WHEN: 3:00 PM Denver on the first day with no other Studio upload. Never within 2 hours of another Short.
8. "We're still checking your content": press "Got it" and keep the schedule; look again on the next run. A real problem in Notices (copyright, restriction): tell Kai.
9. LOG: set the topics.md YT field to "studio <url> scheduled <time>", commit, push. If Buffer still holds a failed copy of it, save that one as a draft so it can't be re-queued.
