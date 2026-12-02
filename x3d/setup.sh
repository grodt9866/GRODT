#!/bin/bash
# One-time setup in a fresh session. Prints READY (or what's missing) and nothing else.
set -e
cd "$(dirname "$0")"
if [ ! -f package/build/three.module.js ]; then
  npm pack three@0.170.0 --silent >/dev/null 2>&1
  tar xzf three-0.170.0.tgz && rm -f three-0.170.0.tgz
fi
python3 -c "import playwright, numpy, PIL" 2>/dev/null || pip install -q --break-system-packages playwright numpy pillow >/dev/null 2>&1
test -x /usr/bin/google-chrome || { echo "MISSING /usr/bin/google-chrome"; exit 1; }
command -v ffmpeg >/dev/null || { echo "MISSING ffmpeg"; exit 1; }
mkdir -p cache scenes scripts
echo READY
