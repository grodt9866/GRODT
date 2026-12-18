#!/usr/bin/env python3
"""Finish a Google Flow clip for TikTok Shop: 1080x1920, captions, #ad + AI badges, clean audio.
Usage: finish.py clip.mp4 out.mp4 plan.json
plan.json: {"beats":[{"until":2.6,"lines":[["M18 tools dying","white"],["before lunch?","gold"]]}, ...]}
The last beat runs to the end. Max 2 lines, about 16 characters each, so nothing covers the product."""
import json,subprocess,sys,tempfile,os
from PIL import Image,ImageDraw,ImageFont
F="/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf"
def font(size,w):
    try:
        f=ImageFont.truetype(F,size); f.set_variation_by_name(w); return f
    except OSError:
        return ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Bold.otf",size)
COL={"white":"white","gold":(255,196,0,255)}
def card(path,lines):
    im=Image.new("RGBA",(1080,1920),(0,0,0,0)); d=ImageDraw.Draw(im); y=270
    for t,c in lines:
        s=84
        while d.textlength(t,font=font(s,b"ExtraBold"))>940: s-=4
        d.text((540,y),t,font=font(s,b"ExtraBold"),fill=COL[c],anchor="ma",stroke_width=9,stroke_fill=(0,0,0,255)); y+=104
    for t,yy in(("#ad · I earn a commission if you buy",150),("AI-generated video",206)):
        f=font(34,b"SemiBold"); w=d.textlength(t,font=f)
        d.rounded_rectangle((540-w/2-20,yy,540+w/2+20,yy+50),12,fill=(0,0,0,190)); d.text((540,yy+25),t,font=f,fill="white",anchor="mm")
    im.save(path)
src,out,plan=sys.argv[1:4]; beats=json.load(open(plan))["beats"]; tmp=tempfile.mkdtemp()
cmd=["ffmpeg","-v","error","-y","-i",src]; g="[0:v]scale=1080:1920:flags=lanczos[v0];"; t0=0
for i,b in enumerate(beats):
    p=os.path.join(tmp,f"{i}.png"); card(p,b["lines"]); cmd+=["-i",p]
    end=999 if i==len(beats)-1 else b["until"]
    g+=f"[v{i}][{i+1}]overlay=enable='gte(t,{t0})*lt(t,{end})'[v{i+1}];"; t0=end
g+="[0:a]acompressor=threshold=-24dB:ratio=4:attack=2:release=120,loudnorm=I=-18:TP=-2:LRA=9[a]"
cmd+=["-filter_complex",g,"-map",f"[v{len(beats)}]","-map","[a]","-c:v","libx264","-crf","18","-maxrate","3200k","-bufsize","6400k","-pix_fmt","yuv420p","-c:a","aac","-b:a","160k","-ar","48000","-movflags","+faststart",out]
subprocess.run(cmd,check=True)
