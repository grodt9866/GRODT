rm -rf fr; node render.mjs $PWD/out.html fr range 0 23.5 30 & node render.mjs $PWD/out.html fr range 23.5 47.1 30 & wait
ffmpeg -v error -y -framerate 30 -i fr/f%05d.jpg -i mix_raw.wav -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -af loudnorm=I=-14.5:TP=-2:LRA=7 -ar 48000 -c:a aac -b:a 192k -movflags +faststart -shortest v.mp4
