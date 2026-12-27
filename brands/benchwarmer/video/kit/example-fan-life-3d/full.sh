rm -rf fr; node render.mjs $PWD/out.html fr range 0 25.2 30 & node render.mjs $PWD/out.html fr range 25.2 50.4 30 & wait
ls fr | wc -l
ffmpeg -v error -y -framerate 30 -i fr/f%05d.jpg -i mix_raw.wav -vf "scale=in_range=pc:out_range=tv,format=yuv420p" -c:v libx264 -preset medium -crf 19 -color_range tv -af loudnorm=I=-14.8:TP=-3:LRA=7,alimiter=limit=0.72:level=false -ar 48000 -c:a aac -b:a 192k -movflags +faststart -shortest v3.mp4
