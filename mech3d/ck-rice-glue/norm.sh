#!/bin/bash
# norm.sh in.wav out.wav -> -14 LUFS
I=$(ffmpeg -hide_banner -i "$1" -af ebur128 -f null - 2>&1 | grep -E '^\s+I:' | tail -1 | awk '{print $2}')
G=$(python3 -c "print(-14-($I))")
ffmpeg -v error -y -i "$1" -af "volume=${G}dB,alimiter=limit=0.89:level=false" -ar 48000 "$2"
ffmpeg -hide_banner -i "$2" -af ebur128 -f null - 2>&1 | grep -E '^\s+I:' | tail -1
