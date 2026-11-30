"""AD-M001 v005: the corrected story, compiled from many small clips.
Agency ads put the client in front of local buyers -> traffic flows into the funnel -> leads call or take
a quiz -> AI agents answer calls and screen leads -> qualified leads are booked -> owner shows up -> CTA.
Each shot is rendered to its own clip (motion/v5/clips/Sxx_*.mp4) so any shot can be replaced on its own.
Deterministic shots are drawn in code; hero character shots are AI-generated clips with composited type."""
import json, math, os, subprocess, sys
sys.path.insert(0,"motion/story")
from PIL import Image, ImageDraw, ImageFont
from build_story_v4 import (Frame,S,STAND,PHONE,CARDS,W,H,FPS,INK,SLATE,STONE,AMBER,WHITE,PAPER,FX,FS,
                            clamp,prog,eio,eout,back,pop,lerp,mix,bez,pulse,path_pts,fly,char)
OUT="motion/v5/clips"; RV="renders/v5"
def run(a): subprocess.run(["ffmpeg","-v","error","-y"]+a,check=True)
def tlen(txt,font): return ImageDraw.Draw(Image.new("RGB",(4,4))).textlength(txt,font=font)
# ---------- Meta-ready type: two short lines, key phrase on an amber chip, auto-fitted to the safe width
def caption(f,t,lines,y0=300,instant=False,maxw=900):
    size=84
    while max(tlen(tx,ImageFont.truetype(FX,size)) for tx,_ in lines)+56>maxw: size-=2
    lh=size+26
    for i,(txt,hi) in enumerate(lines):
        a=1.0 if instant else prog(t,0.02+0.08*i,0.16); rise=0 if instant else (1-eout(prog(t,0.02+0.08*i,0.22)))*28
        tw=tlen(txt,ImageFont.truetype(FX,size))
        def fn(d,ss,txt=txt,hi=hi,tw=tw):
            if hi: d.rounded_rectangle([0,4*ss,(tw+56)*ss,(lh-2)*ss],20*ss,fill=AMBER+(255,))
            d.text((28*ss,8*ss),txt,font=ImageFont.truetype(FX,size*ss),fill=INK+(255,))
        f.layer((W-tw-56)/2,y0+i*(lh+8)+rise,tw+56,lh,fn,world=False,alpha=a)
def label(f,txt,cx,y,size=34,col=SLATE,alpha=1.0):
    font=ImageFont.truetype(FS,size); tw=tlen(txt,font)
    f.layer(cx-tw/2,y,tw+4,size+16,lambda d,ss:d.text((0,2*ss),txt,font=ImageFont.truetype(FS,size*ss),fill=col+(255,)),world=False,alpha=alpha)
# ---------- procedural props
def storefront(d,k,x,y,w):
    h=w*0.82; d.rounded_rectangle([x,y+h*0.30,x+w,y+h],8*k,fill=STONE+(255,))
    d.rounded_rectangle([x+w*0.22,y,x+w*0.78,y+h*0.16],6*k,fill=mix(STONE,WHITE,0.4)+(255,))
    n=6
    for i in range(n):
        d.rounded_rectangle([x-w*0.04+i*(w*1.08/n),y+h*0.20,x-w*0.04+(i+1)*(w*1.08/n),y+h*0.44],7*k,fill=(INK if i%2==0 else SLATE)+(255,))
    d.rounded_rectangle([x+w*0.12,y+h*0.58,x+w*0.34,y+h],6*k,fill=INK+(255,)); d.ellipse([x+w*0.28,y+h*0.78,x+w*0.31,y+h*0.81],fill=AMBER+(255,))
    d.rounded_rectangle([x+w*0.44,y+h*0.56,x+w*0.88,y+h*0.86],6*k,fill=WHITE+(255,))
def funnel(f,cx,top,w=420,h=230,alpha=1.0):
    def fn(d,ss):
        d.polygon([(0,26*ss),(w*ss,26*ss),((w/2+62)*ss,h*ss),((w/2-62)*ss,h*ss)],fill=STONE+(255,))
        d.rounded_rectangle([0,0,w*ss,46*ss],23*ss,fill=INK+(255,)); d.rounded_rectangle([18*ss,12*ss,(w-18)*ss,34*ss],11*ss,fill=mix(INK,SLATE,0.5)+(255,))
        d.rounded_rectangle([(w/2-62)*ss,(h-26)*ss,(w/2+62)*ss,h*ss],10*ss,fill=SLATE+(255,))
    f.layer(cx-w/2,top,w,h,fn,world=False,alpha=alpha)
_cal={}
def calendar(f,x,y,w,h,cols=5,rows=5):
    key=(w,h,cols,rows); head=h*0.15; pad=w*0.04; gap=w*0.02
    cw=(w-2*pad-(cols-1)*gap)/cols; ch=(h-head-2*pad-(rows-1)*gap)/rows
    cells=[[(x+pad+c*(cw+gap)+cw/2,y+head+pad+r*(ch+gap)+ch/2) for c in range(cols)] for r in range(rows)]
    if key not in _cal:
        im=Image.new("RGBA",(int((w+12)*2),int((h+18)*2)),(0,0,0,0)); d=ImageDraw.Draw(im); k=2
        d.rounded_rectangle([8*k,14*k,(w+8)*k,(h+14)*k],34*k,fill=(228,223,212,255)); d.rounded_rectangle([0,0,w*k,h*k],34*k,fill=STONE+(255,))
        d.rounded_rectangle([0,0,w*k,head*k],34*k,fill=INK+(255,)); d.rectangle([0,(head-34)*k,w*k,head*k],fill=INK+(255,))
        for c in range(cols): d.rounded_rectangle([(pad+c*(cw+gap)+cw*0.2)*k,head*0.4*k,(pad+c*(cw+gap)+cw*0.8)*k,head*0.62*k],8*k,fill=mix(INK,SLATE,0.55)+(255,))
        for r in range(rows):
            for c in range(cols):
                cx,cy=cells[r][c]; d.rounded_rectangle([(cx-x-cw/2)*k,(cy-y-ch/2)*k,(cx-x+cw/2)*k,(cy-y+ch/2)*k],12*k,fill=WHITE+(255,))
        _cal[key]=im.resize((int(w+12),int(h+18)),Image.LANCZOS)
    f.put(_cal[key],x+(w+12)/2,y+(h+18)/2,1.0,world=False)
    return cells,cw,ch
def booked(f,t,t0,cx,cy,cw,ch,ripple=True):
    if t<t0: return
    sc=max(back(prog(t,t0,0.3),1.4),0.12); bw,bh=cw*0.88*sc,ch*0.7*sc; dr=eout(prog(t,t0+0.1,0.28))
    def fn(d,ss):
        d.rounded_rectangle([0,0,bw*ss,bh*ss],min(16,bh/2.2)*ss,fill=AMBER+(255,)); pts=[(bw*0.34,bh*0.52),(bw*0.45,bh*0.72),(bw*0.68,bh*0.3)]
        if dr>0:
            seg=[pts[0],tuple(lerp(a,b,min(dr*2,1)) for a,b in zip(pts[0],pts[1]))]
            if dr>0.5: seg.append(tuple(lerp(a,b,(dr-0.5)*2) for a,b in zip(pts[1],pts[2])))
            d.line([(px*ss,py*ss) for px,py in seg],fill=WHITE+(255,),width=max(int(bh*0.12*ss),4),joint="curve")
    f.layer(cx-bw/2,cy-bh/2,bw+2,bh+2,fn,world=False)
    if ripple: f.ripple(cx,cy,t,t0,cw*0.8,0.5)
def quiz_card(d,k,w,h,q,sel,progv,tapglow=0):
    d.rounded_rectangle([8*k,14*k,(w+8)*k,(h+14)*k],36*k,fill=(228,223,212,255)); d.rounded_rectangle([0,0,w*k,h*k],36*k,fill=STONE+(255,))
    d.rounded_rectangle([w*0.07*k,h*0.07*k,w*0.93*k,h*0.21*k],20*k,fill=INK+(255,))
    d.rounded_rectangle([w*0.12*k,h*0.12*k,(w*0.12+w*[0.52,0.62,0.44][q%3])*k,h*0.16*k],8*k,fill=mix(INK,WHITE,0.75)+(255,))
    for j in range(3):
        y0=h*(0.28+j*0.18); on=(sel==j); col=AMBER if on else WHITE
        d.rounded_rectangle([w*0.07*k,y0*k,w*0.93*k,(y0+h*0.14)*k],(h*0.07)*k,fill=col+(255,))
        d.rounded_rectangle([w*0.14*k,(y0+h*0.055)*k,(w*0.14+w*[0.38,0.5,0.3][(j+q)%3])*k,(y0+h*0.085)*k],6*k,fill=(INK if on else mix(STONE,SLATE,0.3))+(255,))
        if on: d.line([(w*0.78*k,(y0+h*0.07)*k),(w*0.815*k,(y0+h*0.1)*k),(w*0.87*k,(y0+h*0.04)*k)],fill=WHITE+(255,),width=int(9*k),joint="curve")
    d.rounded_rectangle([w*0.07*k,h*0.87*k,w*0.93*k,h*0.905*k],8*k,fill=mix(STONE,SLATE,0.35)+(255,))
    d.rounded_rectangle([w*0.07*k,h*0.87*k,(w*0.07+w*0.86*progv)*k,h*0.905*k],8*k,fill=AMBER+(255,))
# ---------- deterministic shots: each returns a frame for local time t
def s01_hook(t):
    f=Frame(0); cells,cw,ch=calendar(f,110,560,860,680)
    order=[(0,1),(1,3),(2,0),(0,4),(3,2),(1,0),(4,3),(2,2),(3,4),(4,1)]
    for i,(r,c) in enumerate(order): booked(f,t,0.28+0.115*i,*cells[r][c],cw,ch)
    caption(f,t,[("Business owners:",False),("want more booked calls?",True)],instant=True); return f.im
def s03_ad(t):
    f=Frame(0); pw,ph=430,720; px,py=(W-pw)/2,540; sw,sh=pw-36,ph-70
    f.layer(px,py,pw,ph,lambda d,ss:(d.rounded_rectangle([0,0,pw*ss,ph*ss],58*ss,fill=INK+(255,)),d.rounded_rectangle([(pw/2-44)*ss,16*ss,(pw/2+44)*ss,30*ss],7*ss,fill=WHITE+(255,))),world=False)
    scroll=lerp(520,0,eout(prog(t,0.0,0.85))); tap=t>=1.25
    def fn(d,ss):
        k=ss; d.rectangle([0,0,sw*k,sh*k],fill=WHITE+(255,))
        def post(y,h,ad=False):
            y-=0
            d.ellipse([18*k,y*k,62*k,(y+44)*k],fill=(SLATE if ad else STONE)+(255,)); d.rounded_rectangle([76*k,(y+8)*k,220*k,(y+22)*k],7*k,fill=(INK if ad else STONE)+(255,))
            if ad: d.rounded_rectangle([76*k,(y+28)*k,168*k,(y+40)*k],6*k,fill=AMBER+(255,))
            d.rounded_rectangle([18*k,(y+58)*k,(sw-18)*k,(y+58+h)*k],18*k,fill=(mix(PAPER,AMBER,0.16) if ad else mix(STONE,WHITE,0.45))+(255,))
            if ad:
                storefront(d,k,(sw/2-120)*k,(y+84)*k,240*k)
                bsc=1+0.06*math.sin(math.pi*prog(t,1.25,0.3)) if tap else 1; bw=230*bsc
                d.rounded_rectangle([(sw/2-bw/2)*k,(y+h-22)*k,(sw/2+bw/2)*k,(y+h+36)*k],29*k,fill=AMBER+(255,)); d.rounded_rectangle([(sw/2-60)*k,(y+h+1)*k,(sw/2+60)*k,(y+h+13)*k],6*k,fill=INK+(255,))
        post(-430+scroll*1.0-90,250); post(70+scroll,330,ad=True); post(520+scroll,250)
    im=Image.new("RGBA",(int(sw*2),int(sh*2)),(0,0,0,0)); fn(ImageDraw.Draw(im),2)
    mask=Image.new("L",im.size,0); ImageDraw.Draw(mask).rounded_rectangle([0,0,im.width,im.height],44*2,fill=255); im.putalpha(mask)
    f.put(im.resize((int(sw),int(sh)),Image.LANCZOS),W/2,py+46+sh/2,1.0,world=False)
    bx,by=W/2,py+46+70+330+7
    if 1.05<=t: f.layer(bx+10,by-6+ (1-eout(prog(t,1.05,0.2)))*60,64,64,lambda d,ss:d.ellipse([4*ss,4*ss,60*ss,60*ss],fill=INK+(120,)),world=False,alpha=1-prog(t,1.5,0.2))
    f.ripple(bx,by,t,1.25,130,0.55); f.ripple(bx,by,t,1.45,190,0.6)
    caption(f,t,[("Our ads pull in",False),("real traffic",True)]); return f.im
PXS=[150,345,540,735,930]
def s04_traffic(t):
    f=Frame(0); mouth=(540,1010)
    funnel(f,540,985,440,235)
    for i,x in enumerate(PXS):
        for j in range(7):
            t0=0.22+0.16*j+0.05*i; p=prog(t,t0,0.85)
            if 0<p<1:
                a=(x,800); b=(540+(i-2)*62,1000); x1,y1=bez(a,b,(x,930),eio(p)); f.put("dot",x1,y1,1.5,world=False)
            q=prog(t,t0+0.85,0.4)
            if 0<q<1: f.put("dot",lerp(540+(i-2)*62,540+(i-2)*14,q),lerp(1000,1150,q),1.5,world=False,alpha=1-0.5*q)
    for j in range(8):
        q=prog(t,0.9+0.13*j,0.4)
        if 0<q<1: f.put("dot",540,lerp(1215,1300,q),1.6,world=False,alpha=1-q)
    for i,x in enumerate(PXS):
        hop=math.sin(math.pi*prog(t,0.05+0.06*i,0.32))*16
        f.put(PHONE[i],x,812-hop,0.44,anchor="b",world=False); f.ripple(x,700,t,0.1+0.06*i,46,0.45)
    caption(f,t,[("and send it straight",False),("into your funnel",True)]); return f.im
def mini_quiz(f,cx,cy,sc,t):
    w,h=230*sc,270*sc
    if sc>0.05: f.layer(cx-w/2,cy-h/2,w+10,h+16,lambda d,ss:quiz_card(d,ss*sc,230,270,0,1,0.6),world=False)
def s05_split(t):
    f=Frame(0); funnel(f,540,548,380,200); A=(540,752); L=(290,1040); R=(790,1040)
    pl=path_pts(A,L,(300,800),20); pr=path_pts(A,R,(780,800),20)
    f.dots(pl,eout(prog(t,0.15,0.6))); f.dots(pr,eout(prog(t,0.3,0.6)))
    sl=pop(t,0.7,0.32); sr=pop(t,0.85,0.32)
    for cx,sc in ((L[0],sl),(R[0],sr)):
        if sc>0.05: f.layer(cx-150*sc,1040-150*sc,300*sc,300*sc,lambda d,ss,sc=sc:d.rounded_rectangle([0,0,300*sc*ss,300*sc*ss],60*sc*ss,fill=mix(PAPER,STONE,0.55)+(255,)),world=False)
    f.put("handset",L[0],L[1],0.72*sl,world=False,rot=9*math.sin(t*22)*(1 if t>0.9 else 0)); f.ripple(L[0],L[1],t,0.75,170,0.5)
    mini_quiz(f,R[0],R[1],0.86*sr,t); f.ripple(R[0],R[1],t,0.9,170,0.5)
    label(f,"Call",L[0],1205,40,INK,prog(t,0.85,0.2)); label(f,"Quiz form",R[0],1205,40,INK,prog(t,1.0,0.2))
    caption(f,t,[("Leads call you",False),("or take a quick quiz",True)]); return f.im
def s07_quiz(t):
    f=Frame(0); w,h=700,680; x,y=(W-w)/2,555
    steps=[(0.45,1),(1.35,0)]; q=0 if t<1.1 else 1; slide=eio(prog(t,0.95,0.3)) if t<1.25 else 1
    sel=-1
    if q==0 and t>=steps[0][0]: sel=steps[0][1]
    if q==1 and t>=steps[1][0]: sel=steps[1][1]
    pv=lerp(0.33,0.66,eout(prog(t,0.5,0.35))) if t<1.35 else lerp(0.66,1.0,eout(prog(t,1.4,0.35)))
    off=0 if t<0.95 else (-(slide)*60 if t<1.1 else (1-eout(prog(t,1.1,0.25)))*60); al=1 if t<0.95 else (1-slide*0.9 if t<1.1 else prog(t,1.1,0.2)*0.9+0.1)
    f.layer(x+off,y,w+10,h+16,lambda d,ss:quiz_card(d,ss,w,h,q,sel,pv),world=False,alpha=clamp(al))
    for (t0,j) in steps:
        ty=y+h*(0.28+j*0.18)+h*0.07
        if t0-0.22<=t<t0+0.2: f.layer(x+w*0.6,ty-10+(1-eout(prog(t,t0-0.22,0.2)))*70,64,64,lambda d,ss:d.ellipse([4*ss,4*ss,60*ss,60*ss],fill=INK+(120,)),world=False)
        f.ripple(x+w*0.62,ty,t,t0,120,0.5)
    if t>=1.75:
        sc=pop(t,1.75,0.34); f.layer(x+w-70-70*sc,y-10-70*sc+70,150*sc,150*sc,lambda d,ss:(d.ellipse([0,0,150*sc*ss,150*sc*ss],fill=AMBER+(255,)),d.line([(42*sc*ss,78*sc*ss),(66*sc*ss,102*sc*ss),(110*sc*ss,50*sc*ss)],fill=WHITE+(255,),width=int(16*sc*ss),joint="curve")),world=False)
        f.ripple(x+w-70,y+65,t,1.8,150,0.5)
    caption(f,t,[("A quick quiz",False),("screens each lead",True)]); return f.im
def s09_sort(t):
    f=Frame(0); hand=(430,870)
    f.put("shadow",230,1150,1.1,world=False); char(f,"relay_hand",t,250,900+math.sin(t*2.3)*8,1.0)
    cells,cw,ch=calendar(f,700,570,300,290,3,3); f.put("tray",850,1090,0.74,world=False)
    outs=[("ok",(0,1)),("ok",(1,2)),("no",0),("ok",(2,0)),("no",1)]
    for i,(kind,tg) in enumerate(outs):
        t0=0.15+0.27*i; p=prog(t,t0,0.95)
        end=cells[tg[0]][tg[1]] if kind=="ok" else (850-34+tg*68,1052)
        ctrl=((hand[0]+end[0])/2,min(hand[1],end[1])-150 if kind=="ok" else hand[1]+40)
        pos=lambda tt,end=end,ctrl=ctrl,t0=t0: bez(hand,end,ctrl,eio(prog(tt,t0,0.95)))
        if 0<p<1:
            f.dots(path_pts(hand,end,ctrl,16),eio(p)); tone=CARDS[int(6*eio(prog(p,0.3,0.4)))] if kind=="ok" else CARDS[0]
            fly(f,t,tone,pos,0.9*pop(t,t0,0.2),rot=7*math.sin(t*6+i))
        elif p>=1:
            if kind=="ok": booked(f,t,t0+0.95,end[0],end[1],cw,ch)
            else: f.put(CARDS[0],end[0],end[1],0.7,world=False,rot=-6+12*tg)
    label(f,"Good fit",850,880,38,INK,prog(t,0.9,0.2)); label(f,"Not a fit",850,1205,38,SLATE,prog(t,1.1,0.2))
    caption(f,t,[("Good fits",False),("move forward",True)]); return f.im
def s10_book(t):
    f=Frame(0); cells,cw,ch=calendar(f,110,560,860,680)
    for r,c in ((0,3),(2,4),(3,1)): booked(f,-1+2,1-1,*cells[r][c],cw,ch,ripple=False)
    for i,(r,c) in enumerate(((0,1),(1,2),(2,0),(4,3))):
        t0=0.12+0.34*i; end=cells[r][c]; st=(-80,760+90*i); ctrl=(200,end[1]-220)
        pos=lambda tt,end=end,st=st,ctrl=ctrl,t0=t0: bez(st,end,ctrl,eio(prog(tt,t0,0.8)))
        p=prog(t,t0,0.8)
        if 0<p<1: fly(f,t,CARDS[6],pos,lerp(1.5,1.0,p),rot=10*math.sin(t*5+i))
        elif p>=1: booked(f,t,t0+0.8,end[0],end[1],cw,ch)
    caption(f,t,[("Then they're booked",False),("on your calendar",True)]); return f.im
def s12_system(t):
    f=Frame(0); xs=[150,410,670,930]; y=880; names=["Ads","Funnel","AI agents","Booked"]
    for i in range(3): f.dots([(xs[i]+105+ (xs[i+1]-xs[i]-210)*j/4,y) for j in range(5)],prog(t,0.3+0.32*i,0.25))
    for i,x in enumerate(xs):
        sc=pop(t,0.08+0.32*i,0.32)
        if sc<=0.05: continue
        f.layer(x-95*sc,y-95*sc,190*sc,190*sc,lambda d,ss,sc=sc:d.rounded_rectangle([0,0,190*sc*ss,190*sc*ss],44*sc*ss,fill=mix(PAPER,STONE,0.6)+(255,)),world=False)
        if i==0: f.put("flyer",x,y,0.58*sc,world=False)
        elif i==1: funnel(f,x,y-52*sc,130*sc,104*sc)
        elif i==2: f.put("relay_idle",x,y+4,0.36*sc,world=False)
        else: f.layer(x-58*sc,y-58*sc,120*sc,120*sc,lambda d,ss,sc=sc:(d.rounded_rectangle([0,0,116*sc*ss,116*sc*ss],20*sc*ss,fill=WHITE+(255,)),d.rounded_rectangle([0,0,116*sc*ss,30*sc*ss],14*sc*ss,fill=INK+(255,)),d.rounded_rectangle([20*sc*ss,48*sc*ss,96*sc*ss,96*sc*ss],12*sc*ss,fill=AMBER+(255,)),d.line([(40*sc*ss,72*sc*ss),(54*sc*ss,86*sc*ss),(78*sc*ss,58*sc*ss)],fill=WHITE+(255,),width=int(9*sc*ss),joint="curve")),world=False)
        f.ripple(x,y,t,0.1+0.32*i,130,0.45); label(f,names[i],x,y+112,36,INK,prog(t,0.2+0.32*i,0.2))
    caption(f,t,[("One client",False),("acquisition system",True)]); return f.im
def s13_cta(t):
    f=Frame(0); cy=830
    char(f,"scout_point",t,150,cy+math.sin(t*2.3)*7,0.6,phase=0.3); f.put("relay_nod" if 1.9<t<2.9 else "relay_idle",945,cy+math.sin(t*2.3+2)*7,0.56,world=False)
    f.put("ph_form",420,cy,0.86*pulse(t,0.5,0.45),world=False); f.put("ph_pick",690,cy,0.86*pulse(t,1.2,0.45),world=False)
    f.dots([(535+13*i,cy) for i in range(4)],prog(t,0.9,0.35))
    label(f,"1  Your info",420,cy+200,36,SLATE,prog(t,0.5,0.25)); label(f,"2  Pick a time",690,cy+200,36,SLATE,prog(t,1.2,0.25))
    if t>=1.5:
        sc=pop(t,1.5,0.35)*(1+0.025*math.sin((t-1.5)*5)); bw,bh=640*sc,120*sc
        def fn(d,ss):
            k=ss*sc; d.rounded_rectangle([0,8*k,640*k,128*k],60*k,fill=mix(AMBER,INK,0.25)+(255,)); d.rounded_rectangle([0,0,640*k,120*k],60*k,fill=AMBER+(255,))
            fo=ImageFont.truetype(FX,int(56*k)); tx="Schedule a call"; tw=d.textlength(tx,font=fo); d.text(((640*k-tw)/2,26*k),tx,font=fo,fill=INK+(255,))
        f.layer((W-bw)/2,cy+282+(1-sc)*40,bw+2,bh+12*sc+2,fn,world=False)
    label(f,"SPOTLIGHT MARKETING  ·  PLACEHOLDER LOGO",W/2,548,30,SLATE,prog(t,0.3,0.3))
    caption(f,t,[("Want this for",False),("your business?",True)]); return f.im
# ---------- AI-generated hero shots: conform, colour-match, composite caption
def gen_frames(src,start,dur):
    probe=f"{OUT}/_p.png"; run(["-ss",str(start),"-i",src,"-frames:v","1",probe]); im=Image.open(probe).convert("RGB"); w,h=im.size
    patch=im.crop((int(w*.05),int(h*.9),int(w*.25),int(h*.97))).resize((1,1),Image.BOX).getpixel((0,0)); g=[min(max(PAPER[i]/max(patch[i],1),0.9),1.1) for i in range(3)]
    vf=f"scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H},colorchannelmixer=rr={g[0]:.4f}:gg={g[1]:.4f}:bb={g[2]:.4f},fps={FPS}"
    raw=subprocess.run(["ffmpeg","-v","error","-ss",str(start),"-t",str(dur),"-i",src,"-an","-vf",vf,"-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True,check=True).stdout
    n=W*H*3; return [Image.frombytes("RGB",(W,H),raw[i:i+n]) for i in range(0,len(raw)-n+1,n)]
def gen_shot(name,start,lines):
    def make(dur):
        frames=gen_frames(f"{RV}/{name}.mp4",start,dur); out=[]
        for k,im in enumerate(frames):
            f=Frame(0); f.im=im; caption(f,k/FPS,lines); out.append(f.im)
        return out
    return make
SHOTS=[("S01_hook_calendar",1.9,"code",s01_hook),
       ("S02_spotlight",2.3,"ai",gen_shot("G1_spotlight",0.4,[("We put your business",False),("in front of local buyers",True)])),
       ("S03_ad_in_feed",2.0,"code",s03_ad),("S04_traffic_to_funnel",2.0,"code",s04_traffic),("S05_call_or_quiz",1.8,"code",s05_split),
       ("S06_ai_answers_call",2.3,"ai",gen_shot("G2_call",0.4,[("AI agents answer",False),("your calls",True)])),
       ("S07_quiz_screening",2.5,"code",s07_quiz),
       ("S08_ai_prequalifies",2.3,"ai",gen_shot("G3_quiz",0.4,[("Leads get screened",False),("and pre-qualified",True)])),
       ("S09_sorting",2.0,"code",s09_sort),("S10_booking",2.3,"code",s10_book),
       ("S11_owner",2.3,"ai",gen_shot("G4_owner",0.4,[("You just show up",False),("to the call",True)])),
       ("S12_system",2.0,"code",s12_system),("S13_cta",4.0,"code",s13_cta)]
def encode(frames,out):
    ff=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-c:v","libx264","-pix_fmt","yuv420p","-crf","16",out],stdin=subprocess.PIPE)
    for im in frames: ff.stdin.write(im.tobytes())
    ff.stdin.close(); ff.wait()
if __name__=="__main__":
    args=sys.argv[1:]
    if args and args[0]=="still":
        for a in args[1:]:
            sid,tt=a.split("@"); fn=[s for s in SHOTS if s[0].startswith(sid)][0]
            (fn[3](float(tt)) if fn[2]=="code" else fn[3](fn[1])[int(float(tt)*FPS)]).save(f"/tmp/claude-0/v5_{sid}_{tt}.png")
        sys.exit()
    only=[a for a in args if a.startswith("S")]; skip_ai="--no-ai" in args; manifest=[]
    for sid,dur,kind,fn in SHOTS:
        out=f"{OUT}/{sid}.mp4"; manifest.append({"shot":sid,"duration_s":dur,"type":kind,"clip":out})
        if (only and not any(sid.startswith(o) for o in only)) or (kind=="ai" and skip_ai): continue
        encode([fn(k/FPS) for k in range(int(dur*FPS))] if kind=="code" else fn(dur),out); print("rendered",sid)
    json.dump(manifest,open("motion/v5/shotlist.json","w"),indent=1)
    if "--concat" in args:
        open(f"{OUT}/list.txt","w").writelines(f"file '{m['shot']}.mp4'\n" for m in manifest)
        run(["-f","concat","-safe","0","-i",f"{OUT}/list.txt","-c:v","libx264","-pix_fmt","yuv420p","-crf","17","-r",str(FPS),"-movflags","+faststart","motion/AD-M001-v005.mp4"]); print("wrote motion/AD-M001-v005.mp4")
