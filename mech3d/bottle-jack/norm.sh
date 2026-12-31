#!/bin/bash
# two-pass loudnorm to -14 LUFS, then remux
J=$(ffmpeg -hide_banner -i mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true -ar 48000 mixn.wav
ffmpeg -v error -y -i out.mp4 -i mixn.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest outn.mp4 && mv outn.mp4 out.mp4
