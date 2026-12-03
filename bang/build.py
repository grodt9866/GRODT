import json
t=json.load(open("audio/timing2.json"))
open("out.html","w").write(open("engine.html").read().replace("__TIMING__",json.dumps(t)))
