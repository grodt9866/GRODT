npx esbuild main.js --bundle --minify --outfile=b.js --log-level=error && python3 - <<'P'
import base64
w=base64.b64encode(open('/home/claude/grodt/brands/benchwarmer/assets/watermark.png','rb').read()).decode()
e=base64.b64encode(open('/home/claude/grodt/brands/benchwarmer/assets/endcard-1080x1920.png','rb').read()).decode()
open('out.html','w').write('<!doctype html><meta charset=utf8><style>'+open('css.txt').read()+'</style><body><div id=gl></div><svg viewBox="0 0 1080 1920"><line id=ln stroke="#ff6b0f" stroke-width="9" stroke-dasharray="26 16"/></svg><div id=ui></div><div id=wm><img src="data:image/png;base64,'+w+'"></div><img id=end src="data:image/png;base64,'+e+'"><script>'+open('caps.js').read()+'</script><script>'+open('b.js').read().replace('</script','<\\/script')+'</script>')
P
