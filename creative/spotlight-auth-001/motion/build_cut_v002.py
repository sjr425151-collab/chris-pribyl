"""Flagship M-001 founder cut v002: every shot in motion. 1080x1920, constant 30 fps, silent.
Each clip is conformed, background-matched to the paper colour, and cut on motion.
CTA copy fades in as composited type; logo is a labelled PLACEHOLDER."""
import os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
R="renders/p03"; OUT="motion/cut_v002"; W,H,FPS=1080,1920,30; PAPER=(244,241,234)
F="/usr/share/fonts/opentype/inter/"; os.makedirs(OUT,exist_ok=True)
def run(a): subprocess.run(["ffmpeg","-v","error","-y"]+a,check=True)
def bg_gain(src,t):
    p=f"{OUT}/_probe.png"; run(["-ss",str(t),"-i",src,"-frames:v","1",p]); im=Image.open(p).convert("RGB")
    w,h=im.size; patch=im.crop((int(w*.05),int(h*.9),int(w*.25),int(h*.97))).resize((1,1),Image.BOX).getpixel((0,0))
    return [min(max(PAPER[i]/max(patch[i],1),0.9),1.1) for i in range(3)]
def conform(src,out,start,dur,speed=1.0):
    g=bg_gain(src,start)
    vf=(f"scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H},"
        f"colorchannelmixer=rr={g[0]:.4f}:gg={g[1]:.4f}:bb={g[2]:.4f},setpts=PTS/{speed},fps={FPS}")
    run(["-ss",str(start),"-t",str(dur*speed),"-i",src,"-an","-vf",vf,"-c:v","libx264","-pix_fmt","yuv420p","-crf","17",out])
PLAN=[("SHOT_F01",3.5,1.5,1),("BENCH_S1_seedance_2_5",0.35,3.7,1),("SHOT_F04",0.4,1.7,1),("SHOT_F05",0.3,2.1,1),
      ("SHOT_F06",0.4,1.8,1),("BENCH_S2_minimax_h3",0.5,2.3,1),("SHOT_F08",0.4,1.8,1),("SHOT_F09",0.4,1.6,1),
      ("../../motion/calendar_fill",0.15,3.1,1.25),("SHOT_F10",0.3,2.3,1),("SHOT_F11b",0.0,3.6,1)]
skip=set(sys.argv[1:])   # shot names to fall back to a held still
parts=[]
for i,(n,st,du,sp) in enumerate(PLAN):
    out=f"{OUT}/p{i:02d}.mp4"; src=f"{R}/{n}.mp4"
    if n in skip:
        still=f"{R}/{n.replace('SHOT_','')}"; png=[x for x in os.listdir(R) if x.startswith(n.replace('SHOT_','')) and x.endswith('.png')][-1]
        im=Image.open(f"{R}/{png}").convert("RGB"); w,h=im.size; tw=round(h*9/16); im=im.crop(((w-tw)//2,0,(w-tw)//2+tw,h)).resize((W,H),Image.LANCZOS); im.save(f"{OUT}/_s.png")
        run(["-loop","1","-i",f"{OUT}/_s.png","-t",str(du),"-vf",f"zoompan=z='1+0.0006*on':x='iw/2-(iw/zoom/2)':y='ih*0.4-(ih/zoom*0.4)':d=1:s={W}x{H}:fps={FPS}","-c:v","libx264","-pix_fmt","yuv420p","-crf","17",out])
    else: conform(src,out,st,du,sp)
    parts.append(out)
# CTA overlay: transparent PNG with type, faded in over the last part
ov=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(ov); big=ImageFont.truetype(F+"Inter-Bold.otf",78); sm=ImageFont.truetype(F+"Inter-Regular.otf",38)
ph="SPOTLIGHT MARKETING  ·  PLACEHOLDER LOGO"; bw=d.textlength(ph,font=sm); y0=int(H*0.142)
d.rounded_rectangle([(W-bw)/2-24,y0,(W+bw)/2+24,y0+68],14,outline=(91,107,140,255),width=3); d.text(((W-bw)/2,y0+11),ph,font=sm,fill=(91,107,140,255))
y=int(H*0.200)
for line in ["Submit your info.","Schedule a call."]:
    bw=d.textlength(line,font=big); d.text(((W-bw)/2,y),line,font=big,fill=(31,42,68,255)); y+=94
ov.save(f"{OUT}/cta.png"); last=parts[-1]; tmp=f"{OUT}/_cta.mp4"
run(["-i",last,"-loop","1","-t","3.6","-i",f"{OUT}/cta.png","-filter_complex","[1:v]format=rgba,fade=t=in:st=0.5:d=0.4:alpha=1[o];[0:v][o]overlay=shortest=1","-c:v","libx264","-pix_fmt","yuv420p","-crf","17",tmp]); os.replace(tmp,last)
with open(f"{OUT}/list.txt","w") as fh: fh.writelines(f"file '{os.path.basename(x)}'\n" for x in parts)
final="motion/AD-M001-founder-cut_v002.mp4"
run(["-f","concat","-safe","0","-i",f"{OUT}/list.txt","-c:v","libx264","-pix_fmt","yuv420p","-crf","18","-r",str(FPS),"-movflags","+faststart",final]); print("wrote",final)
