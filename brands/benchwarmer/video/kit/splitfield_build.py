#!/usr/bin/env python3
"""python3 splitfield_build.py main.js lines.json out.html   -> one self-contained page (engine + scenes + end card)"""
import base64, os, sys
K = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(K, '..', '..', 'assets'); main, lines, out = sys.argv[1:4]
b = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
fonts = ''.join(f"@font-face{{font-family:Inter;font-weight:{w};src:url(data:font/otf;base64,{b(os.path.join(A, f'Inter-{n}.otf'))})}}" for w, n in ((900, 'Black'), (800, 'ExtraBold'), (700, 'Bold')))
open(out, 'w').write(f"<!DOCTYPE html><meta charset=utf-8><style>{fonts}body{{margin:0}}</style><canvas id=c width=1080 height=1920></canvas><script>const LINES={open(lines).read()},ENDCARD='data:image/png;base64,{b(os.path.join(A, 'endcard-1080x1920.png'))}',WMARK='data:image/png;base64,{b(os.path.join(A, 'watermark.png'))}';\n{open(os.path.join(K, 'splitfield.js')).read()}\n{open(main).read()}</script>")
