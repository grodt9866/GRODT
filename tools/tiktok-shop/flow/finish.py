#!/usr/bin/env python3
"""Finish a Google Flow clip for TikTok Shop: 1080x1920, captions, #ad + AI badges, clean audio.
Usage: finish.py clip.mp4 out.mp4 plan.json
plan.json: {"beats":[{"until":2.6,"lines":[["M18 tools dying","white"],["before lunch?","gold"]]}, ...]}
"format":"boots" (Kai's standard format, Dec 18, 2026) needs also "closeup":{"x":0.42,"y":0.59,"zoom":1.6} and "seed":<new number each video>:
 trims the slow first half second, cuts to a moving close-up centred on x,y (0-1 of the frame) during beat 2, cuts back for beat 3, original music on the beat.
 Optional "caption_size" (default 84): use 70 when big text would cover the top of the product.
 Optional on any beat, "shade":0.55: a soft dark patch only behind that beat's caption (0-1, how dark at its centre), for gold text on a bright sky. It hugs the words, so the open sky is not greyed.
 Beats are then always 0-2.4, 2.4-4.8, 4.8-end. The last beat runs to the end. Max 2 lines, about 16 characters each, so nothing covers the product."""
import json,subprocess,sys,tempfile,os
from PIL import Image,ImageDraw,ImageFont,ImageFilter
F="/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf"
def font(size,w):
    try:
        f=ImageFont.truetype(F,size); f.set_variation_by_name(w); return f
    except OSError:
        return ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Bold.otf",size)
COL={"white":"white","gold":(255,196,0,255)}
def card(path,lines,shade=0):
    im=Image.new("RGBA",(1080,1920),(0,0,0,0)); d=ImageDraw.Draw(im); y=420; S=P.get("caption_size",84); step=round(S*1.24)
    if shade:
        m=Image.new("L",(1080,1920),0); w=min(max(d.textlength(t,font=font(S,b"ExtraBold")) for t,_ in lines),940)/2+150
        ImageDraw.Draw(m).rounded_rectangle((540-w,y-60,540+w,y+step*len(lines)),90,fill=round(255*shade))
        im.paste((0,0,0,255),(0,0),m.filter(ImageFilter.GaussianBlur(50))); d=ImageDraw.Draw(im)
    for t,c in lines:
        s=S
        while d.textlength(t,font=font(s,b"ExtraBold"))>940: s-=4
        d.text((540,y),t,font=font(s,b"ExtraBold"),fill=COL[c],anchor="ma",stroke_width=9,stroke_fill=(0,0,0,255)); y+=step
    for t,yy in(("#ad · I earn a commission if you buy",272),("AI-generated video",340)):
        f=font(42,b"SemiBold"); w=d.textlength(t,font=f)
        d.rounded_rectangle((540-w/2-22,yy,540+w/2+22,yy+58),14,fill=(0,0,0,190)); d.text((540,yy+29),t,font=f,fill="white",anchor="mm")
    im.save(path)
src,out,plan=sys.argv[1:4]; P=json.load(open(plan)); beats=P["beats"]; tmp=tempfile.mkdtemp(); AF="acompressor=threshold=-24dB:ratio=4:attack=2:release=120,loudnorm=I=-18:TP=-2:LRA=9"
if P.get("format")=="boots":
    assert len(beats)==3,"this format has exactly 3 beats"
    beats[0]["until"],beats[1]["until"]=2.4,4.8; c=P["closeup"]; z=c["zoom"]; cut=os.path.join(tmp,"cut.mp4"); wav=os.path.join(tmp,"m.wav"); mix=os.path.join(tmp,"mix.mov")
    x=min(max(c["x"]-.5/z,0),1-1/z); y=min(max(c["y"]-.5/z,0),1-1/z)
    subprocess.run(["ffmpeg","-v","error","-y","-ss","0.5","-i",src,"-filter_complex",f"[0:v]scale=1080:1920:flags=lanczos,split[a][b];[b]crop=iw/{z}:ih/{z}:iw*{x}:ih*{y},scale=1080:1920:flags=lanczos,unsharp=5:5:0.6[c];[a][c]overlay=enable='gte(t,2.399)*lt(t,4.799)'[v]","-map","[v]","-map","0:a","-c:v","libx264","-crf","12","-preset","fast","-pix_fmt","yuv420p","-c:a","pcm_s16le","-f","mov",cut],check=True)
    subprocess.run([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),"music.py"),cut,wav,str(P["seed"])],check=True)
    subprocess.run(["ffmpeg","-v","error","-y","-i",cut,"-i",wav,"-map","0:v","-map","1:a","-c:v","copy","-c:a","pcm_s16le",mix],check=True); src=mix; AF="loudnorm=I=-15:TP=-2.5:LRA=9"
cmd=["ffmpeg","-v","error","-y","-i",src]; g="[0:v]scale=1080:1920:flags=lanczos[v0];"; t0=0
for i,b in enumerate(beats):
    p=os.path.join(tmp,f"{i}.png"); card(p,b["lines"],b.get("shade",0)); cmd+=["-i",p]
    end=999 if i==len(beats)-1 else b["until"]
    g+=f"[v{i}][{i+1}]overlay=enable='gte(t,{t0})*lt(t,{end})'[v{i+1}];"; t0=end
g+=f"[0:a]{AF}[a]"
cmd+=["-filter_complex",g,"-map",f"[v{len(beats)}]","-map","[a]","-c:v","libx264","-crf","18","-maxrate","3200k","-bufsize","6400k","-pix_fmt","yuv420p","-c:a","aac","-b:a","160k","-ar","48000","-movflags","+faststart",out]
subprocess.run(cmd,check=True)
