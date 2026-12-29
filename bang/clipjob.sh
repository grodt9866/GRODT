set -e
cd /home/claude/long
python3 - <<'PY' > clipjobs.txt
import json
for c in json.load(open("clips.json")): print(c["slug"],c["t0"],c["t1"],c["banner"],sep="|")
PY
while IFS='|' read slug t0 t1 banner; do
  mkdir -p clipB_$slug
  CLIPSTART=$t0 V=1 BANNER="$banner" node render.mjs range clipB_$slug $t0 $t1 30 > clipB_$slug/log 2>&1
  V=1 BANNER="" node render.mjs end clipB_$slug $t1 75 >> clipB_$slug/log 2>&1
done < clipjobs.txt
echo ALLDONE
