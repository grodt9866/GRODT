import numpy as np,soundfile as sf,subprocess,json,parselmouth
SR=24000;out=[];off=[];t=0
gap=[.35,.45,.3,.2,.25,.45,.25,.45,.2,.5,.5,.55,.55,.4,.45,.4,.35,.45,.45,.35,.4,.3,.5,.55,.45,.6,.4,.5,.6,.45,0]
for i in range(31):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'raw/raw_{i}.wav','-ac','1','-ar',str(SR),'tmp.wav'],check=True)
    a,_=sf.read('tmp.wav',dtype='float32');nz=np.where(abs(a)>.01)[0];s=max(0,nz[0]-240);e=min(len(a),nz[-1]+900)
    p=parselmouth.Sound('tmp.wav').to_pitch(pitch_floor=70,pitch_ceiling=400).selected_array['frequency'];print(i,'f0',int(np.median(p[p>0])),'head',round(s/SR,2),'len',round((e-s)/SR,2))
    off.append(round(t-s/SR,3));out.append(a[s:e]);t+=(e-s)/SR;g=int(gap[i]*SR) if i!=14 else int(round((143.624+.02-t)*SR));out.append(np.zeros(g,np.float32));t+=g/SR
out.append(np.zeros(int(1.6*SR),np.float32));a=np.concatenate(out);sf.write('vo_dry.wav',a,SR);D=len(a)/SR
subprocess.run(['ffmpeg','-v','error','-y','-i','vo_dry.wav','-af','highpass=f=80,equalizer=f=3500:t=q:w=1.2:g=2,deesser=i=0.35,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=1.5','vo.wav'],check=True)
open('off.js','w').write(f'const OFF_={json.dumps(off)},DUR={D:.3f};');json.dump([off,D],open('off.json','w'));print(off,D)
