# map saved Speko results to raw_<i>.wav by billed character count (= len(line text)); ties resolved by order
import glob,json,re,sys,shutil,os
D='/home/runner/.claude/projects/-home-runner-work-GRODT-GRODT/1a64d8b9-ed0b-4a72-a706-8de782d58aec/tool-results/'
out=sys.argv[1]; os.makedirs(out,exist_ok=True)
d=json.load(open('/home/runner/bwlong/w/script_draft.json')); L=[p['t'] for p in d['paras']]
usedf='/home/runner/bwlong/w/used.txt'; used=set(open(usedf).read().split()) if os.path.exists(usedf) else set()
want=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else list(range(len(L)))
fs=sorted([f for f in glob.glob(D+'mcp-Speko-audio_synthesize-*.txt') if f not in used],key=lambda f:int(re.findall(r'-(\d{10,})-',f)[0]))
for f in fs:
    t=open(f).read()
    blob=re.search(r'saved to (\S+\.wav)',t).group(1); q=int(re.search(r'billed_quantity\\?":(\d+)',t).group(1))
    cand=[i for i in want if len(L[i])==q and not os.path.exists(f'{out}/raw_{i}.wav')]
    if not cand: print('NO MATCH',q,f); continue
    shutil.copy(blob,f'{out}/raw_{cand[0]}.wav'); open(usedf,'a').write(f+'\n'); print(cand[0],end=' ')
print()
print('missing',[i for i in want if not os.path.exists(f'{out}/raw_{i}.wav')])
