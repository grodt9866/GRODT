#!/usr/bin/env python3
"""Multi-shot TikTok Shop edit (v3, Kai, Dec 24, 2026: "Make the videos better then"). Replaces finish.py's one-clip layout.
Usage: shots.py plan.json voice.wav words.json out.mp4
plan.json: {"shots":[{"clip":"a.mp4","in":0.5,"to":1.6,"x":.5,"y":.5,"zoom":1.0,"push":.06}, ...],  "to" = when this shot ends in the finished video
            "headline":[["COIL","white"],["NAILER","gold"]], "headline_until":1.5, "headline_y":470, "caption_y":1330, "gold":["120","5.5"], "end":0.35}
x,y = centre of the crop (0-1), zoom 1 = full frame, push = extra zoom over the shot (never the only motion: the clip itself must move).
words.json: [{"w":"word","s":0.0,"e":0.2}, ...] timed on voice.wav. Captions: 1-3 words, last word of the phrase never left alone at a cut.
The one-line disclosure stays on screen the whole time; TikTok's own AI and commission labels go on as well."""
import json,subprocess,sys,os,tempfile,numpy as np
from PIL import Image,ImageDraw,ImageFont
FT="/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf"
def font(s,w=b"ExtraBold"):
    f=ImageFont.truetype(FT,s); f.set_variation_by_name(w); return f
P=json.load(open(sys.argv[1])); V,WORDS,OUT=sys.argv[2],json.load(open(sys.argv[3])),sys.argv[4]; T=tempfile.mkdtemp(); FPS=30
DUR=round((max(w["e"] for w in WORDS)+P.get("end",.35))*FPS)/FPS; P["shots"][-1]["to"]=DUR
COL={"white":(255,255,255,255),"gold":(255,196,0,255)}; GOLD={g.lower() for g in P.get("gold",[])}
clean=lambda w:"".join(c for c in w.lower() if c.isalnum() or c in ".$-")
parts=[]; t0=0
for i,s in enumerate(P["shots"]):
    n=round((s["to"]-t0)*FPS); z=s.get("zoom",1); pu=s.get("push",0); x,y=s.get("x",.5),s.get("y",.5); p=f"{T}/{i}.mp4"
    src=float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",s["clip"]],capture_output=True,text=True).stdout)
    assert s["in"]+n/FPS<=src+.02,f"shot {i} runs past the end of its clip: never freeze or loop"
    # smooth crop on an upscaled frame, so the push has no pixel jitter
    vf=f"fps={FPS},scale=2160:3840:flags=lanczos,zoompan=z='{z}*(1+{pu}*on/{max(n,1)})':x='min(max(iw*{x}-iw/zoom/2,0),iw-iw/zoom)':y='min(max(ih*{y}-ih/zoom/2,0),ih-ih/zoom)':d=1:s=1080x1920:fps={FPS},unsharp=5:5:{.5 if z>1.15 else .2},format=yuv420p"
    subprocess.run(["ffmpeg","-v","error","-y","-ss",str(s["in"]),"-i",s["clip"],"-an","-vf",vf,"-frames:v",str(n),"-c:v","libx264","-crf","12","-preset","veryfast",p],check=True)
    subprocess.run(["ffmpeg","-v","error","-y","-ss",str(s["in"]),"-t",str(n/FPS),"-i",s["clip"],"-vn","-ac","1","-ar","48000",f"{T}/{i}.wav"],check=True)
    parts.append((p,n)); t0+=n/FPS
open(f"{T}/l.txt","w").write("".join(f"file '{p}'\n" for p,_ in parts)); subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",f"{T}/l.txt","-c","copy",f"{T}/v.mp4"],check=True)
# caption groups: up to 3 words / 16 characters, break on punctuation or a pause
G=[]; g=[]
for i,w in enumerate(WORDS):
    if g and (len(g)>=3 or len(" ".join(a["w"] for a in g))+len(w["w"])>16 or g[-1]["w"][-1] in ".,!?" or w["s"]-g[-1]["e"]>.25): G.append(g); g=[]
    g.append(w)
G.append(g)
def outline(d,xy,t,f,c,anchor): d.text(xy,t,font=f,fill=c,anchor=anchor,stroke_width=10,stroke_fill=(0,0,0,255))
def frame(t):
    im=Image.new("RGBA",(1080,1920),(0,0,0,0)); d=ImageDraw.Draw(im)
    f=font(40,b"SemiBold"); s=P.get("disclosure","#ad · I earn a commission · AI-generated video"); w=d.textlength(s,font=f); d.rounded_rectangle((540-w/2-20,274,540+w/2+20,328),14,fill=(0,0,0,175)); d.text((540,301),s,font=f,fill="white",anchor="mm")
    if t<P.get("headline_until",1.5):
        y=P.get("headline_y",350)
        for l,c in P["headline"]:
            z=150
            while d.textlength(l,font=font(z,b"Black"))>960: z-=4
            outline(d,(540,y),l,font(z,b"Black"),COL[c],"ma"); y+=round(z*1.08)
    for i,q in enumerate(G):
        nxt=G[i+1][0]["s"] if i+1<len(G) else DUR
        if q[0]["s"]-.04<=t<min(nxt-.04,q[-1]["e"]+.35) and t>=P.get("captions_from",0):
            k=1+.12*max(0,1-(t-q[0]["s"]+.04)/.1); z=92
            while d.textlength(" ".join(a["w"] for a in q),font=font(z))>940: z-=4
            f=font(round(z*k)); sp=d.textlength(" ",font=f); x=540-(sum(d.textlength(a["w"],font=f) for a in q)+sp*(len(q)-1))/2
            for a in q: outline(d,(x,P.get("caption_y",1330)),a["w"],f,COL["gold" if clean(a["w"]).strip(".") in GOLD else "white"],"ls"); x+=d.textlength(a["w"],font=f)+sp
    return im
# sound: voice up front, the clip's own job-site sound low, a soft thump on every cut (add the TikTok sound in Studio)
R=48000; N=int(DUR*R); rd=lambda p:np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar",str(R),"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32)
fit=lambda a:np.pad(a[:N],(0,max(0,N-len(a)))); bed=fit(np.concatenate([rd(f"{T}/{i}.wav") for i in range(len(parts))])); v=fit(rd(V)); db=lambda x:10**(x/20); r=lambda a:np.sqrt(np.mean(a**2)+1e-12)
v=v/r(v[np.abs(v)>.01])*.16; bed=bed/max(r(bed),1e-4)*.16*db(-24 if r(bed)>1e-4 else -90); fx=np.zeros(N); c=0
for _,n in parts[:-1]:
    c+=n/FPS; i=int((c-.02)*R); d=np.arange(int(.16*R))/R; b=np.sin(2*np.pi*(55*d+60*(1-np.exp(-d*30))/30))*np.exp(-d*26)*.13; b=b[:N-i]; fx[i:i+len(b)]+=b
import wave; m=np.tanh((v+bed+fx)*1.1); w=wave.open(f"{T}/a.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((np.clip(m,-1,1)*32767).astype("<i2").tobytes()); w.close()
ff=subprocess.Popen(["ffmpeg","-v","error","-y","-i",f"{T}/v.mp4","-f","rawvideo","-pix_fmt","rgba","-s","1080x1920","-r",str(FPS),"-i","-","-i",f"{T}/a.wav","-filter_complex","[0:v][1:v]overlay=format=auto,format=yuv420p[v]","-map","[v]","-map","2:a","-c:v","libx264","-b:v","2100k","-maxrate","3500k","-bufsize","5000k","-preset","slow","-af","acompressor=threshold=0.12:ratio=3:attack=5:release=80:makeup=2.6,aresample=192000,alimiter=limit=0.7:level=false:attack=2:release=60,aresample=48000","-c:a","aac","-b:a","128k","-t",str(DUR),"-movflags","+faststart",OUT],stdin=subprocess.PIPE)
for i in range(round(DUR*FPS)): ff.stdin.write(frame(i/FPS).tobytes())
ff.stdin.close(); assert ff.wait()==0; print("ok",DUR,"s,",len(parts),"shots,",os.path.getsize(OUT)//1000,"KB, captions:"," | ".join(" ".join(a["w"] for a in q) for q in G))
