import json,sys
src,timing,out=sys.argv[1:4]
open(out,'w').write(open(src).read().replace('/*TIMING*/null', json.dumps(json.load(open(timing)))))
