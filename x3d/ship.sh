#!/bin/bash
# ship.sh — encode a finished render, host it on GitHub, and verify the public URL. One command, one-line output.
#
# usage: bash ship.sh VIDEO.mp4 KIND SLUG CLONE_DIR [--branch NAME] [--dry-run]
#   KIND      noon | eve | long
#   CLONE_DIR the shallow clone of grodt9866/GRODT
#   --branch  override the target branch (testing only)
#   --dry-run encode and check quality, but don't commit or push
# env: CLAUDE_SESSION (optional) adds a "Claude-Session: <url>" commit trailer
#
# Quality rules (never lower than the old manual recipe):
#   - shorts: under 20 MB; long: 1920x1080 under 95 MB
#   - if the render already fits under the cap, the video stream is copied untouched (no re-encode, zero loss)
#   - otherwise two-pass libx264 -preset slow at the largest bitrate that fits (same formula as before)
#   - the result is checked against the render: same duration, resolution, audio present, SSIM >= 0.95
# Last line printed is either "URL <public url>" or "ERROR <reason>".
set -uo pipefail
die() { echo "ERROR $*"; exit 1; }

[ $# -ge 4 ] || die "usage: ship.sh VIDEO KIND SLUG CLONE_DIR [--branch NAME] [--dry-run]"
SRC=$(readlink -f "$1"); KIND=$2; SLUG=$3; CLONE=$(readlink -f "$4"); shift 4
BRANCH=""; DRY=0
while [ $# -gt 0 ]; do case $1 in --branch) BRANCH=$2; shift 2;; --dry-run) DRY=1; shift;; *) die "unknown option $1";; esac; done
[ -f "$SRC" ] || die "no such video $SRC"
DATE=${SHIP_DATE:-$(TZ=America/Denver date +%Y%m%d)}   # SHIP_DATE: a video made ahead (playbooks/ahead.md)
[[ $DATE =~ ^20[0-9]{6}$ ]] || die "SHIP_DATE must be YYYYMMDD"
case $KIND in
  noon|eve) CAP_MB=18.5; LIMIT_MB=20; FILE="reel-$DATE-$KIND-$SLUG.mp4"; DEF_BRANCH=media; SCALE="";;
  long)     CAP_MB=90;   LIMIT_MB=95; FILE="long-$DATE-$SLUG.mp4";      DEF_BRANCH=long;  SCALE="-vf scale=1920:1080:flags=lanczos";;
  *) die "KIND must be noon, eve or long";;
esac
BRANCH=${BRANCH:-$DEF_BRANCH}
WORK=$(mktemp -d); OUT="$WORK/$FILE"; LOG="$WORK/log"

probe() { ffprobe -v error -select_streams "$2" -show_entries "$3" -of csv=p=0 "$1" | head -1 | sed "s/,$//"; }
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$SRC")
SRC_WH=$(probe "$SRC" v:0 stream=width,height)
SRC_MB=$(python3 -c "import os;print(os.path.getsize('$SRC')/1e6)")

# ---- encode
FITS=$(python3 -c "print(int($SRC_MB < $CAP_MB))")
if [ "$KIND" = long ] && [ "$SRC_WH" != "1920,1080" ]; then FITS=0; fi
if [ "$FITS" = 1 ]; then
  MODE="copy (render already fits, no re-encode)"
  ffmpeg -v error -y -i "$SRC" -c copy -movflags +faststart "$OUT" 2>"$LOG" || die "remux failed: $(tail -1 $LOG)"
else
  VB=$(python3 -c "print(int($CAP_MB*8e6/$DUR - 160e3))")
  [ "$VB" -gt 300000 ] || die "video too long for the size cap (bitrate would be $VB bps)"
  MAXR=""; [ "$KIND" != long ] && MAXR="-maxrate $((VB*2)) -bufsize $((VB*4))"
  MODE="two-pass $((VB/1000)) kbps"
  ( cd "$WORK" && \
    ffmpeg -v error -y -i "$SRC" $SCALE -c:v libx264 -preset slow -b:v $VB $MAXR -pass 1 -pix_fmt yuv420p -an -f mp4 /dev/null && \
    ffmpeg -v error -y -i "$SRC" $SCALE -c:v libx264 -preset slow -b:v $VB $MAXR -pass 2 -pix_fmt yuv420p \
           -c:a aac -b:a 160k -movflags +faststart "$OUT" ) 2>"$LOG" || die "encode failed: $(tail -1 $LOG)"
fi

# ---- quality checks
OUT_MB=$(python3 -c "import os;print(round(os.path.getsize('$OUT')/1e6,2))")
OUT_DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT")
OUT_WH=$(probe "$OUT" v:0 stream=width,height)
HAS_A=$(probe "$OUT" a:0 stream=codec_name)
python3 -c "import sys;sys.exit(0 if $OUT_MB < $LIMIT_MB else 1)" || die "file is $OUT_MB MB, over the $LIMIT_MB MB limit"
python3 -c "import sys;sys.exit(0 if abs($OUT_DUR-$DUR) < 0.15 else 1)" || die "duration changed ($DUR -> $OUT_DUR)"
[ -n "$HAS_A" ] || die "no audio track in output"
if [ "$KIND" = long ]; then [ "$OUT_WH" = "1920,1080" ] || die "long video is $OUT_WH, not 1920x1080"
else [ "$OUT_WH" = "$SRC_WH" ] || die "resolution changed ($SRC_WH -> $OUT_WH)"; fi
if [ "$FITS" = 1 ]; then SSIM=1.0000
else
  SSIM=$(ffmpeg -v info -i "$OUT" -i "$SRC" -filter_complex "[1:v]scale=${OUT_WH/,/:}[r];[0:v][r]ssim" -f null - 2>&1 | grep -o 'All:[0-9.]*' | tail -1 | cut -d: -f2)
  [ -n "$SSIM" ] || die "could not measure quality"
  python3 -c "import sys;sys.exit(0 if $SSIM >= 0.95 else 1)" || die "quality too low after encode (SSIM $SSIM < 0.95)"
fi
SUMMARY="$FILE | $OUT_MB MB | ${OUT_WH/,/x} | ${OUT_DUR%.*}s | $MODE | SSIM $SSIM"
if [ $DRY = 1 ]; then echo "DRY-RUN OK $SUMMARY"; echo "FILE $OUT"; exit 0; fi

# ---- commit and push (the branch holds only this one video)
cd "$CLONE" || die "no clone at $CLONE"
git fetch -q --depth 1 origin "$BRANCH" 2>/dev/null && git checkout -q -B "$BRANCH" FETCH_HEAD 2>>"$LOG" \
  || git checkout -q --orphan "$BRANCH" 2>>"$LOG" || die "could not check out $BRANCH"
# keep videos dated today or later (they may be scheduled posts still waiting to publish); remove older ones
# 30 days (was 2, Dec 27, 2026): Shorts can wait up to 2 weeks in Buffer's YouTube queue, and Buffer fetches the file at post time.
# The bath fan, plank floor and trim paint files were deleted while still queued.
KEEP_FROM=$(TZ=America/Denver date -d '-30 days' +%Y%m%d)
for f in *.mp4; do
  [ -e "$f" ] || continue
  d=$(echo "$f" | grep -oE '[0-9]{8}' | head -1)
  if [ -n "$d" ] && [ "$d" -lt "$KEEP_FROM" ]; then git rm -q "$f" 2>/dev/null || rm -f "$f"; fi
done
cp "$OUT" "./$FILE"; git add "$FILE"
MSG="Add $FILE"$'\n\n'"Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
[ -n "${CLAUDE_SESSION:-}" ] && MSG="$MSG"$'\n'"Claude-Session: $CLAUDE_SESSION"
git -c user.name="${GIT_AUTHOR_NAME:-Claude}" -c user.email="${GIT_AUTHOR_EMAIL:-noreply@anthropic.com}" commit -q -m "$MSG" 2>>"$LOG" || die "commit failed: $(tail -1 $LOG)"
FORCE=""; [ "$KIND" = long ] && FORCE="-f"
git -c push.negotiate=true push -q $FORCE origin "$BRANCH" >>"$LOG" 2>&1 || git -c push.negotiate=true push -q -f origin "$BRANCH" >>"$LOG" 2>&1 \
  || die "push failed: $(grep -v negotiat $LOG | tail -1)"
git checkout -q main 2>/dev/null || true

# ---- verify the public URL serves the exact file (retry up to 5 minutes)
BYTES=$(stat -c %s "$OUT")
if [ "$KIND" = long ]; then URL="https://raw.githubusercontent.com/grodt9866/GRODT/$BRANCH/$FILE"
else URL="https://cdn.jsdelivr.net/gh/grodt9866/GRODT@$BRANCH/$FILE"; fi
for i in $(seq 1 30); do
  H=$(curl -sIL -m 20 "$URL" | tr -d '\r')
  CODE=$(echo "$H" | grep -E '^HTTP' | tail -1 | awk '{print $2}')
  LEN=$(echo "$H" | grep -i '^content-length' | tail -1 | awk '{print $2}')
  TYPE=$(echo "$H" | grep -i '^content-type' | tail -1 | awk '{print $2}')
  if [ "$CODE" = 200 ] && [ "$LEN" = "$BYTES" ]; then
    if [ "$KIND" = long ] || [[ "$TYPE" == video/mp4* ]]; then echo "OK $SUMMARY"; echo "URL $URL"; exit 0; fi
  fi
  sleep 10
done
die "URL not serving the file after 5 min (last: HTTP $CODE, $LEN bytes, $TYPE): $URL"
