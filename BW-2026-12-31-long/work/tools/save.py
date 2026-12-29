import json,re,sys,shutil,subprocess
D='/home/runner/.claude/projects/-home-runner-work-GRODT-GRODT/da10a0b9-dbec-460f-bc1d-a83d0d53d2f0/tool-results/'
i=int(sys.argv[1])
for s in sys.argv[2:]:
    d=json.load(open(D+'mcp-Speko-audio_synthesize-'+s+'.txt'))
    m=re.search(r'saved to (\S+\.wav)',d[0]['text']).group(1)
    j=json.loads(d[1]['text'])
    shutil.copy(m,f'/tmp/bw/jj/vo/raw_{i}.wav')
    print(i,j['duration_seconds'],j['balance_after_usd'])
    i+=1
