"""AD-M001 "follow the offer" story cut. One continuous world; the camera follows the offer from the
marketing AI to people, their website/call responses to the AI agent, and qualified ones onto the schedule.
Deterministic: sprites cut from approved reference sheets + procedural props. 1080x1920 @30fps, silent."""
import math, subprocess, sys
sys.path.insert(0, "motion/story")
from PIL import Image, ImageDraw, ImageFont
from sprites import sprite, PAPER
W,H,FPS=1080,1920,30
INK,SLATE,STONE,AMBER,WHITE=(31,42,68),(91,107,140),(217,212,199),(242,179,61),(251,250,246)
FB="/usr/share/fonts/opentype/inter/Inter-Bold.otf"; FR="/usr/share/fonts/opentype/inter/Inter-Regular.otf"
# ---------- helpers
def clamp(x,a=0.0,b=1.0): return max(a,min(b,x))
def prog(t,t0,d): return clamp((t-t0)/d)
def eio(p): return p*p*(3-2*p)
def eout(p): return 1-(1-p)**3
def back(p,s=1.3): p-=1; return p*p*((s+1)*p+s)+1
def pop(t,t0,d=0.28): p=prog(t,t0,d); return 0 if t<t0 else back(p)
def lerp(a,b,p): return a+(b-a)*p
def bez(p0,p1,c,p): q=1-p; return (q*q*p0[0]+2*q*p*c[0]+p*p*p1[0], q*q*p0[1]+2*q*p*c[1]+p*p*p1[1])
def proc(w,h,fn,ss=3):
    im=Image.new("RGBA",(w*ss,h*ss),(0,0,0,0)); fn(ImageDraw.Draw(im),ss); return im.resize((w,h),Image.LANCZOS)
# ---------- sprites
S=dict(
 scout_toss=sprite("R1_scout_turn",9), scout_cheer=sprite("R1_scout_turn",12), scout_point=sprite("R1_scout_turn",10),
 relay_idle=sprite("R2_relay_turn",12), relay_listen=sprite("R2_relay_turn",0), relay_hand=sprite("R2_relay_turn",9), relay_nod=sprite("R2_relay_turn",10),
 flyer=sprite("R5_props",0), ph_web=sprite("R5_props",2), ph_form=sprite("R5_props",3), ph_pick=sprite("R5_props",4),
 note=sprite("R5_props",5), handset=sprite("R5_props",[12,13,14]), bubble=sprite("R5_props",15), tray=sprite("R5_props",18),
 owner=sprite("R4_owner",[6,10,11,12]))
STAND=[sprite("R3_customers",i) for i in (1,0,2,3,4)]; PHONE=[sprite("R3_customers",i) for i in (5,6,7,8,9)]
def _shadow(d,ss): d.ellipse([0,0,260*ss,34*ss],fill=(214,208,196,255))
S["shadow"]=proc(260,34,_shadow)
def _card(d,ss):
    d.rounded_rectangle([0,0,96*ss,64*ss],10*ss,fill=STONE+(255,)); d.rounded_rectangle([14*ss,16*ss,60*ss,24*ss],4*ss,fill=INK+(255,)); d.rounded_rectangle([14*ss,36*ss,44*ss,44*ss],4*ss,fill=SLATE+(255,))
S["card"]=proc(96,64,_card)
def _block(d,ss):
    d.rounded_rectangle([0,0,96*ss,56*ss],12*ss,fill=AMBER+(255,)); d.line([(30*ss,28*ss),(42*ss,40*ss),(66*ss,16*ss)],fill=WHITE+(255,),width=7*ss,joint="curve")
S["block"]=proc(96,56,_block)
def _dot(d,ss): d.ellipse([0,0,12*ss,12*ss],fill=AMBER+(255,))
S["dot"]=proc(12,12,_dot)
CAL=dict(x=70,y=4400,w=640,h=620,head=92,cols=5,rows=5,gap=12,pad=24)
def cal_cell(c,r):
    cw=(CAL["w"]-2*CAL["pad"]-(CAL["cols"]-1)*CAL["gap"])/CAL["cols"]; ch=(CAL["h"]-CAL["head"]-2*CAL["pad"]-(CAL["rows"]-1)*CAL["gap"])/CAL["rows"]
    return (CAL["x"]+CAL["pad"]+c*(cw+CAL["gap"])+cw/2, CAL["y"]+CAL["head"]+CAL["pad"]+r*(ch+CAL["gap"])+ch/2, cw, ch)
def _cal(d,ss):
    w,h=CAL["w"],CAL["h"]; d.rounded_rectangle([8*ss,14*ss,(w+8)*ss,(h+14)*ss],30*ss,fill=(228,223,212,255))
    d.rounded_rectangle([0,0,w*ss,h*ss],30*ss,fill=STONE+(255,)); d.rounded_rectangle([0,0,w*ss,CAL["head"]*ss],30*ss,fill=INK+(255,)); d.rectangle([0,(CAL["head"]-30)*ss,w*ss,CAL["head"]*ss],fill=INK+(255,))
    for c in range(CAL["cols"]):
        for r in range(CAL["rows"]):
            cx,cy,cw,ch=cal_cell(c,r); cx-=CAL["x"]; cy-=CAL["y"]; d.rounded_rectangle([(cx-cw/2)*ss,(cy-ch/2)*ss,(cx+cw/2)*ss,(cy+ch/2)*ss],10*ss,fill=WHITE+(255,))
S["cal"]=proc(CAL["w"]+10,CAL["h"]+16,_cal,ss=2)
# ---------- drawing
class Frame:
    def __init__(s,cam): s.im=Image.new("RGB",(W,H),PAPER); s.cam=cam
    def put(s,name,cx,cy,scale=1.0,anchor="c",alpha=1.0,world=True,sy=None):
        sp=name if isinstance(name,Image.Image) else S[name]
        if scale<=0.02 or alpha<=0.01: return
        w=max(1,round(sp.width*scale)); h=max(1,round(sp.height*(sy if sy else scale)))
        y=cy-(s.cam if world else 0)
        top=y-h/2 if anchor=="c" else y-h
        if top>H or top+h<0: return
        im=sp.resize((w,h),Image.LANCZOS)
        if alpha<1: im.putalpha(im.getchannel("A").point(lambda v:int(v*alpha)))
        s.im.paste(im,(round(cx-w/2),round(top)),im)
    def dots(s,pts,upto=1.0):
        n=int(len(pts)*upto)
        for x,y in pts[:n]: s.put("dot",x,y,1.0)
    def text(s,txt,y,size,fill,alpha=1.0,font=FB,pill=False):
        if alpha<=0.01: return
        f=ImageFont.truetype(font,size); layer=Image.new("RGBA",(W,size+30),(0,0,0,0)); d=ImageDraw.Draw(layer)
        tw=d.textlength(txt,font=f)
        if pill: d.rounded_rectangle([(W-tw)/2-28,0,(W+tw)/2+28,size+28],22,fill=PAPER+(int(238*alpha),))
        d.text(((W-tw)/2,6),txt,font=f,fill=fill+(int(255*alpha),)); s.im.paste(layer,(0,int(y)),layer)
def path_pts(p0,p1,c,n=26): return [bez(p0,p1,c,i/n) for i in range(1,n)]
# ---------- world layout
SC=(540,860)                                  # Scout centre
PX=[140,340,540,740,940]; PFEET=2530          # people
WEBP=(240,1935)                               # website/phone above the two tappers
HS=[(540,1950),(740,1950),(940,1950)]         # handsets above the three callers
RL=(540,3410)                                 # Relay centre
IN_L=[(190,3250),(190,3410),(190,3570)]       # calls arrive left of Relay
BUB=[(880,3250),(880,3410),(880,3570)]        # conversation bubbles right
IN_T=[(440,3080),(640,3080)]                  # web leads arrive above Relay
SLOTS=[(1,0),(3,1),(0,2)]; TRAY=(900,4480); OWN=(900,5130)
CTA=6200                                       # CTA zone top (camera target)
CAMK=[(0,0),(1.3,0),(3.2,1350),(6.3,1350),(8.4,2650),(12.2,2650),(14.0,4000),(18.6,4000),(19.8,CTA)]
def cam_at(t):
    for (t0,y0),(t1,y1) in zip(CAMK,CAMK[1:]):
        if t<=t1: return lerp(y0,y1,eio(prog(t,t0,t1-t0))) if t1>t0 else y1
    return CAMK[-1][1]
CAPS=[(0.0,3.0,"Your AI puts your offer out"),(3.5,6.2,"People visit your site, or call"),(8.6,12.0,"Your AI agent answers and qualifies"),(14.2,18.4,"Qualified leads land on your schedule")]
DUR=24.0
def render(t):
    f=Frame(cam_at(t)); bob=lambda ph=0,amp=10: math.sin(t*2.4+ph)*amp
    # ---- persistent trails (world space)
    for i,x in enumerate(PX):                                    # offers -> people
        tr=path_pts((SC[0],SC[1]-460),(x,PFEET-330),(x+(x-540)*0.5,SC[1]-520)); f.dots(tr,eout(prog(t,1.0+0.08*i,2.0)))
    for i,(a,b) in enumerate(zip(HS,IN_L)):                      # calls -> agent
        f.dots(path_pts(a,b,(a[0]-80,(a[1]+b[1])/2+120)),eio(prog(t,6.2+0.15*i,2.0)))
    for i,b in enumerate(IN_T):                                  # web leads -> agent
        a=(WEBP[0]+(-40+80*i),WEBP[1]-200); f.dots(path_pts(a,b,(120+80*i,(a[1]+b[1])/2)),eio(prog(t,6.0+0.2*i,2.2)))
    # ---- zone 1: Scout sends the offer
    sy=SC[1]+bob()
    f.put("shadow",SC[0],SC[1]+305,1.15)
    if t<0.75:
        lift=eout(prog(t,0.35,0.4))*-70
        f.put("scout_toss",SC[0],sy,1.15); f.put("flyer",SC[0],SC[1]-390+lift,0.62)
    else:
        f.put("scout_cheer",SC[0],sy,1.15)
    for i,x in enumerate(PX):                                    # five offers fly to five people
        p=eio(prog(t,1.0+0.08*i,2.0))
        if 0.75<=t and p<1:
            cx,cy=bez((SC[0],SC[1]-460),(x,PFEET-330),(x+(x-540)*0.5,SC[1]-520),p) if t>=1.0 else (SC[0],SC[1]-460)
            f.put("flyer",cx,cy,lerp(0.62,0.26,eout(prog(t,0.75,0.5))))
    # ---- zone 2: people respond
    # website path (two tappers)
    w0=3.7
    if t>=w0 and t<6.0+2.2:
        sc=0.85*pop(t,w0)
        name="ph_web" if t<4.5 else "ph_form"
        if t>=4.5: sc*=1+0.05*math.sin(math.pi*prog(t,4.5,0.25))
        if t>=5.4: sc*=1+0.04*math.sin(math.pi*prog(t,5.4,0.3))            # submit tap
        fade=1-prog(t,7.2,0.6)
        f.put(name,WEBP[0],WEBP[1],sc,alpha=fade)
    for i,b in enumerate(IN_T):                                  # two web leads
        t0=5.6+0.2*i; a=(WEBP[0]+(-40+80*i),WEBP[1]-200)
        if t>=t0:
            p=eio(prog(t,6.0+0.2*i,2.2)); cx,cy=bez(a,b,(120+80*i,(a[1]+b[1])/2),p) if t>=6.0+0.2*i else a
            gone=prog(t,12.3,0.4)
            f.put("note",cx,cy,0.44*pop(t,t0)*(1-gone))
    # call path (three callers)
    for i,(a,b) in enumerate(zip(HS,IN_L)):
        t0=3.9+0.25*i
        if t>=t0:
            p=eio(prog(t,6.2+0.15*i,2.0)); cx,cy=bez(a,b,(a[0]-80,(a[1]+b[1])/2+120),p)
            ring=1+0.07*math.sin(t*14+i) if p<1 and t<10.6 else 1
            gone=prog(t,12.3,0.4)
            f.put("handset",cx,cy,0.5*pop(t,t0)*ring*(1-gone))
    # people drawn last in this zone so travelling inquiries pass behind them
    for i,x in enumerate(PX):
        land=3.0+0.08*i
        if t<land: f.put(STAND[i],x,PFEET,0.74,anchor="b")
        else:
            k=1+0.06*math.sin(math.pi*prog(t,land,0.3)); f.put(PHONE[i],x,PFEET,0.74*k,anchor="b")
            f.put("flyer",x,PFEET-470,0.26*(1-eout(prog(t,land,0.5))))     # offer absorbed into phone
    # ---- zone 3: the AI agent answers and qualifies
    ry=RL[1]+bob(1.0,8)
    f.put("shadow",RL[0],RL[1]+250,1.15)
    rpose="relay_listen" if t<10.9 else ("relay_nod" if t<12.2 else "relay_hand")
    f.put(rpose,RL[0]+(20 if rpose=="relay_hand" else 0),ry,1.0)
    for i,b in enumerate(BUB):                                   # one conversation per call
        t0=8.5+0.35*i
        if t>=t0:
            pulse=1+0.05*math.sin(t*9+i*2) if t<10.8 else 1
            f.put("bubble",b[0],b[1],0.5*pop(t,t0)*pulse*(1-prog(t,12.3,0.4)))
    # ---- zone 4: qualified leads land on the schedule
    f.put("cal",CAL["x"]+(CAL["w"]+10)/2,CAL["y"]+(CAL["h"]+16)/2,1.0)
    f.put("tray",TRAY[0],TRAY[1],0.62)
    hand=(RL[0]+190,RL[1]-20)
    outs=[("slot",SLOTS[0]),("slot",SLOTS[1]),("tray",0),("slot",SLOTS[2]),("tray",1)]
    for i,(kind,tg) in enumerate(outs):
        t0=12.5+0.42*i; p=prog(t,t0,1.9)
        if kind=="slot": cx,cy,cw,ch=cal_cell(*tg); end=(cx,cy)
        else: end=(TRAY[0]-34+tg*68,TRAY[1]-34)
        ctrl=(end[0]+(160 if kind=="tray" else -60),(hand[1]+end[1])/2-80)
        f.dots(path_pts(hand,end,ctrl,22),eio(p)) if 0<p<1 else None
        if 0<p<1:
            x,y=bez(hand,end,ctrl,eio(p)); f.put("card",x,y,0.85*pop(t,t0,0.2))
        elif p>=1:
            if kind=="slot": f.put("block",end[0],end[1],min(cw/96*0.9,1.2)*back(prog(t,t0+1.9,0.3),0.9))
            else: f.put("card",end[0],end[1],0.7)
    if t>=16.4:                                                  # the owner sees a booked week
        f.put("owner",OWN[0],OWN[1],0.78*pop(t,16.4,0.35),anchor="b")
    # ---- zone 5: call to action
    cy=CTA+820
    f.put("scout_point",120,cy+bob(0,6),0.56); f.put("relay_nod" if t>21.6 else "relay_idle",975,cy+bob(2,6),0.52)
    s1=1+0.06*math.sin(math.pi*prog(t,20.6,0.5)); s2=1+0.06*math.sin(math.pi*prog(t,21.7,0.5))
    f.put("ph_form",400,cy,0.82*s1); f.put("ph_pick",690,cy,0.82*s2)
    f.dots([(512+12*i*1.6,cy) for i in range(4)],prog(t,21.1,0.5))
    # ---- screen-space type (composited, never generated)
    for t0,t1,txt in CAPS:
        a=min(prog(t,t0,0.3),1-prog(t,t1-0.3,0.3))
        f.text(txt,292,54,INK,a,pill=True)
    a=prog(t,20.1,0.4)
    if a>0:
        f.text("SPOTLIGHT MARKETING  ·  PLACEHOLDER LOGO",290,34,SLATE,a,FR)
        f.text("Submit your info.",372,80,INK,a); f.text("Schedule a call.",468,80,INK,a)
        f.text("1  Your info",cy-CTA+250-0,34,SLATE,prog(t,20.6,0.3),FR) if False else None
    return f.im
if __name__=="__main__":
    if len(sys.argv)>2 and sys.argv[1]=="still":
        for tt in sys.argv[2:]: render(float(tt)).save(f"/tmp/claude-0/st_{tt}.png")
        sys.exit()
    out=sys.argv[1] if len(sys.argv)>1 else "motion/AD-M001-story_v003.mp4"
    ff=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-c:v","libx264","-pix_fmt","yuv420p","-crf","17","-movflags","+faststart",out],stdin=subprocess.PIPE)
    for k in range(int(DUR*FPS)): ff.stdin.write(render(k/FPS).tobytes())
    ff.stdin.close(); ff.wait(); print("wrote",out)
