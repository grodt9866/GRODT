import json
d=json.load(open("audio/timing2.json"));W=d["words"];C=d["chapters"]
def T(k,ph):
    import re;n=lambda s:re.sub(r"[^a-z0-9]","",s.lower());toks=[n(x) for x in ph.split()]
    ws=[w for w in W if w[3]==k]
    for i in range(len(ws)):
        if all(i+j<len(ws) and n(ws[i+j][0])==toks[j] for j in range(len(toks))): return ws[i][1]
    raise Exception(ph)
clips=[
 {"slug":"what-is-a-square","t0":C[1][1]-0.15,"t1":C[1][2]+0.15,"banner":"What roofers mean by a “square”"},
 {"slug":"pitch-multiplier","t0":T(3,"now each pitch")-0.2,"t1":C[3][2]+0.15,"banner":"Why steep roofs need more shingles"},
 {"slug":"shingle-myths","t0":C[6][1]-0.15,"t1":C[6][2]+0.15,"banner":"Shingle myth or fact?"},
]
for c in clips: c["dur"]=round(c["t1"]-c["t0"],2)
json.dump(clips,open("clips.json","w"),indent=1);print(clips)
