i=0; L=""; for x in "smooth:SMOOTH CARTOON" "clay:CLAY" "bobble:BOBBLEHEAD" "felt:FUZZY PUPPET" "comic:COMIC BOOK" "paper:PAPER CUTOUT"; do i=$((i+1)); s=${x%%:*}; n=${x#*:}
 T="pad=720:1384:0:0:0x101318,drawtext=fontfile=Anton-Regular.ttf:text='$i  $n':fontcolor=0xFFD21F:fontsize=64:x=(w-text_w)/2:y=1280+(104-text_h)/2"
 ffmpeg -loglevel error -y -framerate 24 -i f/$s/%04d.jpg -vf "$T,tpad=stop_mode=clone:stop_duration=0.3,format=yuv420p" -c:v libx264 -crf 17 -r 24 c$i.mp4; echo "file c$i.mp4" >> l.txt; done
ffmpeg -loglevel error -y -f concat -i l.txt -c copy -movflags +faststart fan-styles.mp4; rm l.txt
A=""; F=""; for k in 1 2 3 4 5 6; do A="$A -i c$k.mp4"; F="$F[$((k-1))]scale=360:640[v$k];"; done
ffmpeg -loglevel error -y -ss 3.92 -i c1.mp4 -ss 3.92 -i c2.mp4 -ss 3.92 -i c3.mp4 -ss 3.92 -i c4.mp4 -ss 3.92 -i c5.mp4 -ss 3.92 -i c6.mp4 -filter_complex "$(for k in 0 1 2 3 4 5; do printf '[%d]scale=540:1038[v%d];' $k $k; done)[v0][v1][v2]hstack=3[a];[v3][v4][v5]hstack=3[b];[a][b]vstack" -frames:v 1 -q:v 2 fan-styles-sheet.jpg
