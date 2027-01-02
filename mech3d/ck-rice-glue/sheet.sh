#!/bin/bash
# sheet.sh video.mp4 out.jpg  -> 20 frames at exact times, labelled
v=$1;o=$2;d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $v);t=$(mktemp -d)
for i in $(seq 0 19); do s=$(python3 -c "print(round(0.2+($d-0.4)*$i/19,2))"); ffmpeg -v error -y -ss $s -i $v -frames:v 1 -vf "scale=270:480,drawtext=text='$s s':x=6:y=6:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.6" $t/$(printf %02d $i).jpg; done
ffmpeg -v error -y -i $t/%02d.jpg -vf tile=10x2:padding=4 -frames:v 1 $o
