set -e
rm -rf ytfr; mkdir ytfr; i=0
for f in $(ls three/fya/*.jpg | sort); do ln -s $PWD/$f ytfr/f$(printf %05d $i).jpg; i=$((i+1)); done
for n in $(seq 282 1619); do ln -s $PWD/three/fr/f$(printf %05d $n).jpg ytfr/f$(printf %05d $i).jpg; i=$((i+1)); done
for f in $(ls three/fyb/*.jpg | sort); do ln -s $PWD/$f ytfr/f$(printf %05d $i).jpg; i=$((i+1)); done
echo frames $i
ffmpeg -v error -y -framerate 30 -i ytfr/f%05d.jpg -i ytmix.wav -map 0:v -map 1:a -c:v libx264 -crf 18 -preset veryfast -pix_fmt yuv420p -c:a aac -b:a 192k -shortest out_yt.mp4
J=$(ffmpeg -hide_banner -i ytmix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i ytmix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true -ar 48000 ytmixn.wav
ffmpeg -v error -y -i out_yt.mp4 -i ytmixn.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest o2.mp4 && mv o2.mp4 out_yt.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 out_yt.mp4
