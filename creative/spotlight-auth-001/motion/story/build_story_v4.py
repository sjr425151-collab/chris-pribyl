"""AD-M001 story cut v004. Same continuous "follow the offer" structure as v003, with Meta-ready type
(large two-line captions inside the Reels safe area, CTA button) and richer deterministic animation
(blinks, squash/stretch, pose crossfades, ghost trails, ripples, animated form, ringing handsets,
live voice bubbles, colour-morphing appointment cards). 1080x1920 @30fps, silent."""
import math, subprocess, sys
sys.path.insert(0, "motion/story")
import numpy as np
from scipy import ndimage as ndi
from PIL import Image, ImageDraw, ImageFont
from sprites import sprite, PAPER
W,H,FPS,DUR=1080,1920,30,24.6
INK,SLATE,STONE,AMBER,WHITE,FACE=(31,42,68),(91,107,140),(217,212,199),(242,179,61),(251,250,246),(247,245,240)
FX="/usr/share/fonts/opentype/inter/InterDisplay-ExtraBold.otf"; FS="/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"
def clamp(x,a=0.0,b=1.0): return max(a,min(b,x))
def prog(t,t0,d): return clamp((t-t0)/d)
def eio(p): return p*p*(3-2*p)
def eout(p): return 1-(1-p)**3
def back(p,s=1.6): p-=1; return p*p*((s+1)*p+s)+1
def pop(t,t0,d=0.3): return 0 if t<t0 else back(prog(t,t0,d))
def lerp(a,b,p): return a+(b-a)*p
def mix(c1,c2,p): return tuple(int(lerp(a,b,p)) for a,b in zip(c1,c2))
def bez(p0,p1,c,p): q=1-p; return (q*q*p0[0]+2*q*p*c[0]+p*p*p1[0], q*q*p0[1]+2*q*p*c[1]+p*p*p1[1])
def pulse(t,t0,d=0.35,amp=0.07): return 1+amp*math.sin(math.pi*prog(t,t0,d)) if t>=t0 else 1
def find_eyes(sp):
    a=np.asarray(sp.convert("RGB")).astype(int); al=np.asarray(sp.getchannel("A")); lab,n=ndi.label((a.sum(axis=2)<230)&(al>200)); out=[]
    for i,sl in enumerate(ndi.find_objects(lab),1):
        h=sl[0].stop-sl[0].start; w=sl[1].stop-sl[1].start; area=(lab[sl]==i).sum()
        if 60<area<900 and 0.6<w/h<1.6 and area/(w*h)>0.6: out.append((sl[1].start,sl[0].start,sl[1].stop,sl[0].stop))
    return out if len(out)==2 else []
def blinked(sp):
    ey=find_eyes(sp)
    if not ey: return sp
    im=sp.copy(); d=ImageDraw.Draw(im)
    for x0,y0,x1,y1 in ey:
        d.rectangle([x0-3,y0-3,x1+3,y1+3],fill=FACE+(255,)); my=(y0+y1)//2; d.rounded_rectangle([x0-1,my-2,x1+1,my+3],2,fill=INK+(255,))
    return im
S=dict(scout_toss=sprite("R1_scout_turn",9), scout_cheer=sprite("R1_scout_turn",12), scout_point=sprite("R1_scout_turn",10),
 relay_idle=sprite("R2_relay_turn",12), relay_listen=sprite("R2_relay_turn",0), relay_hand=sprite("R2_relay_turn",9), relay_nod=sprite("R2_relay_turn",10),
 flyer=sprite("R5_props",0), ph_form=sprite("R5_props",3), ph_pick=sprite("R5_props",4), note=sprite("R5_props",5),
 handset=sprite("R5_props",[12,13,14]), tray=sprite("R5_props",18), owner=sprite("R4_owner",[6,10,11,12]))
for k in ("scout_toss","scout_point","relay_idle","relay_listen","relay_hand"): S[k+"_b"]=blinked(S[k])
STAND=[sprite("R3_customers",i) for i in (1,0,2,3,4)]; PHONE=[sprite("R3_customers",i) for i in (5,6,7,8,9)]
def proc(w,h,fn,ss=3):
    im=Image.new("RGBA",(int(w*ss),int(h*ss)),(0,0,0,0)); fn(ImageDraw.Draw(im),ss); return im.resize((int(w),int(h)),Image.LANCZOS)
S["shadow"]=proc(260,34,lambda d,ss:d.ellipse([0,0,260*ss,34*ss],fill=(214,208,196,255)))
S["dot"]=proc(12,12,lambda d,ss:d.ellipse([0,0,12*ss,12*ss],fill=AMBER+(255,)))
def card_sprite(col):
    def fn(d,ss):
        d.rounded_rectangle([0,0,96*ss,60*ss],12*ss,fill=col+(255,)); d.rounded_rectangle([14*ss,15*ss,62*ss,24*ss],4*ss,fill=INK+(255,)); d.rounded_rectangle([14*ss,34*ss,46*ss,43*ss],4*ss,fill=mix(SLATE,INK,0.2)+(255,))
    return proc(96,60,fn)
CARDS=[card_sprite(mix(STONE,AMBER,i/6)) for i in range(7)]
# ---------- layout: five zones, camera targets, content inside the Reels-safe band (text 290-500, action 540-1240)
Z=[0,1500,3000,4500,6400]
SC=(540,Z[0]+990); PX=[140,340,540,740,940]; PFEET=Z[1]+1262; PSC=0.62
UI=(240,Z[1]+765); HS=[(540,Z[1]+800),(740,Z[1]+800),(940,Z[1]+800)]
RL=(540,Z[2]+900); IN_L=[(185,Z[2]+760),(185,Z[2]+900),(185,Z[2]+1040)]; BUB=[(885,Z[2]+760),(885,Z[2]+900),(885,Z[2]+1040)]; IN_T=[(440,Z[2]+600),(640,Z[2]+600)]
CAL=dict(x=60,y=Z[3]+560,w=650,h=640,head=96,cols=5,rows=5,gap=12,pad=24); SLOTS=[(1,0),(3,1),(0,2)]; TRAY=(895,Z[3]+640); OWN=(895,Z[3]+1235)
CAMK=[(0,Z[0]),(1.4,Z[0]),(3.1,Z[1]),(6.4,Z[1]),(8.4,Z[2]),(12.5,Z[2]),(14.3,Z[3]),(18.7,Z[3]),(19.9,Z[4])]
def cam_at(t):
    for (t0,y0),(t1,y1) in zip(CAMK,CAMK[1:]):
        if t<=t1: return lerp(y0,y1,eio(prog(t,t0,t1-t0)))
    return CAMK[-1][1]
def cal_cell(c,r):
    cw=(CAL["w"]-2*CAL["pad"]-(CAL["cols"]-1)*CAL["gap"])/CAL["cols"]; ch=(CAL["h"]-CAL["head"]-2*CAL["pad"]-(CAL["rows"]-1)*CAL["gap"])/CAL["rows"]
    return (CAL["x"]+CAL["pad"]+c*(cw+CAL["gap"])+cw/2, CAL["y"]+CAL["head"]+CAL["pad"]+r*(ch+CAL["gap"])+ch/2, cw, ch)
def _cal(d,ss):
    w,h=CAL["w"],CAL["h"]; d.rounded_rectangle([8*ss,14*ss,(w+8)*ss,(h+14)*ss],30*ss,fill=(228,223,212,255))
    d.rounded_rectangle([0,0,w*ss,h*ss],30*ss,fill=STONE+(255,)); d.rounded_rectangle([0,0,w*ss,CAL["head"]*ss],30*ss,fill=INK+(255,)); d.rectangle([0,(CAL["head"]-30)*ss,w*ss,CAL["head"]*ss],fill=INK+(255,))
    for i in range(5): d.rounded_rectangle([(40+i*118)*ss,38*ss,(110+i*118)*ss,56*ss],9*ss,fill=mix(INK,SLATE,0.55)+(255,))
    for c in range(CAL["cols"]):
        for r in range(CAL["rows"]):
            cx,cy,cw,ch=cal_cell(c,r); cx-=CAL["x"]; cy-=CAL["y"]; d.rounded_rectangle([(cx-cw/2)*ss,(cy-ch/2)*ss,(cx+cw/2)*ss,(cy+ch/2)*ss],10*ss,fill=WHITE+(255,))
S["cal"]=proc(CAL["w"]+10,CAL["h"]+16,_cal,ss=2)
class Frame:
    def __init__(s,cam): s.im=Image.new("RGB",(W,H),PAPER); s.cam=cam
    def put(s,name,cx,cy,scale=1.0,anchor="c",alpha=1.0,world=True,sx=None,sy=None,rot=0):
        sp=name if isinstance(name,Image.Image) else S[name]
        if scale<=0.02 or alpha<=0.01: return
        w=max(1,round(sp.width*scale*(sx or 1))); h=max(1,round(sp.height*scale*(sy or 1))); y=cy-(s.cam if world else 0)
        top=y-h/2 if anchor=="c" else y-h
        if top>H+80 or top+h<-80: return
        im=sp.resize((w,h),Image.LANCZOS)
        if rot:
            im=im.rotate(rot,resample=Image.BICUBIC,expand=True); top-= (im.height-h)/2; w=im.width
        if alpha<1: im.putalpha(im.getchannel("A").point(lambda v:int(v*alpha)))
        s.im.paste(im,(round(cx-w/2),round(top)),im)
    def layer(s,x,y,w,h,fn,world=True,alpha=1.0,ss=2):
        y-= s.cam if world else 0
        if y>H or y+h<0 or alpha<=0.01 or w<6 or h<6: return
        im=Image.new("RGBA",(int(w*ss),int(h*ss)),(0,0,0,0)); fn(ImageDraw.Draw(im),ss); im=im.resize((int(w),int(h)),Image.LANCZOS)
        if alpha<1: im.putalpha(im.getchannel("A").point(lambda v:int(v*alpha)))
        s.im.paste(im,(round(x),round(y)),im)
    def ripple(s,cx,cy,t,t0,r1=70,d=0.5,col=AMBER):
        p=prog(t,t0,d)
        if t<t0 or p>=1: return
        r=lerp(12,r1,eout(p)); a=int(255*(1-p))
        s.layer(cx-r-8,cy-r-8,2*r+16,2*r+16,lambda dr,ss:dr.ellipse([8*ss,8*ss,(2*r+8)*ss,(2*r+8)*ss],outline=col+(a,),width=int(6*ss*(1-p)+2)))
    def dots(s,pts,upto=1.0,fade=1.0):
        for x,y in pts[:int(len(pts)*upto)]: s.put("dot",x,y,1.0,alpha=fade)
def path_pts(p0,p1,c,n=24): return [bez(p0,p1,c,i/n) for i in range(1,n)]
def fly(f,t,name,pos,scale,rot=0,ghost=True):
    if ghost:
        for k,a in ((2,0.14),(1,0.3)):
            x,y=pos(t-k/FPS); f.put(name,x,y,scale,alpha=a,rot=rot)
    x,y=pos(t); f.put(name,x,y,scale,rot=rot)
def char(f,base,t,cx,cy,scale,phase=0.0,sx=None,sy=None,alpha=1.0):
    bl=(t+phase)%2.9<0.12 and (base+"_b") in S
    f.put(base+"_b" if bl else base,cx,cy,scale,sx=sx,sy=sy,alpha=alpha)
# ---------- Meta-ready type: big two-line captions, key phrase on an amber chip, inside the safe area
def caption(f,t,t0,t1,lines,size=84,y0=300):
    if t<t0-0.01 or t>t1: return
    for i,(txt,hi) in enumerate(lines):
        a=min(prog(t,t0+0.12*i,0.28),1-prog(t,t1-0.25,0.25)); rise=(1-eout(prog(t,t0+0.12*i,0.35)))*36
        if a<=0.01: continue
        font=ImageFont.truetype(FX,size); tw=ImageDraw.Draw(Image.new("RGB",(4,4))).textlength(txt,font=font); lh=size+26
        def fn(d,ss,txt=txt,hi=hi,font=None):
            fo=ImageFont.truetype(FX,size*ss)
            if hi: d.rounded_rectangle([0,4*ss,(tw+56)*ss,(lh-2)*ss],20*ss,fill=AMBER+(255,))
            d.text((28*ss,8*ss),txt,font=fo,fill=INK+(255,))
        f.layer((W-tw-56)/2,y0+i*(lh+8)+rise,tw+56,lh,fn,world=False,alpha=a)
CAPS=[(0.1,1.9,[("Your AI sends",False),("your offer out",True)]),(3.5,6.3,[("People visit your site",False),("or call you",True)]),
      (8.7,12.3,[("Your AI agent",False),("answers & qualifies",True)]),(14.5,18.6,[("Qualified leads land",False),("on your calendar",True)])]
def phone_ui(f,t):
    """Big phone over the two web visitors: site -> form fills -> submit -> sent."""
    t0=3.7; sc=0.82*pop(t,t0,0.35)*pulse(t,5.45,0.25,-0.04)
    if t<t0 or t>7.3: return
    pw,ph=250*sc,430*sc; a=1-prog(t,6.7,0.5); slide=eio(prog(t,4.3,0.35))
    def fn(d,ss):
        k=ss*sc
        d.rounded_rectangle([0,0,250*k,430*k],40*k,fill=INK+(255,)); d.rounded_rectangle([14*k,34*k,236*k,416*k],26*k,fill=WHITE+(255,)); d.rounded_rectangle([98*k,12*k,152*k,22*k],5*k,fill=WHITE+(255,))
        if slide<1:   # website view
            al=int(255*(1-slide)); d.rounded_rectangle([30*k,52*k,220*k,150*k],12*k,fill=SLATE+(al,))
            for j in range(3): d.rounded_rectangle([(30+j*66)*k,166*k,(88+j*66)*k,226*k],9*k,fill=STONE+(al,))
            d.rounded_rectangle([62*k,250*k,188*k,292*k],21*k,fill=AMBER+(al,))
        if slide>0:   # form view
            al=int(255*slide)
            for j in range(3):
                y=(70+j*78)*k; d.rounded_rectangle([30*k,y,220*k,y+54*k],12*k,fill=STONE+(al,))
                fp=eout(prog(t,4.55+0.26*j,0.3))
                if fp>0: d.rounded_rectangle([44*k,y+20*k,(44+lerp(0,[120,150,96][j],fp))*k,y+34*k],7*k,fill=INK+(al,))
            sent=prog(t,5.6,0.2); d.rounded_rectangle([30*k,318*k,220*k,376*k],28*k,fill=mix(AMBER,SLATE,sent)+(al,))
            if sent>0: d.line([(104*k,347*k),(120*k,362*k),(148*k,332*k)],fill=WHITE+(al,),width=int(8*k),joint="curve")
    f.layer(UI[0]-pw/2,UI[1]-ph/2,pw+2,ph+2,fn,alpha=a)
    if 5.3<=t<5.65: f.layer(UI[0]+20,UI[1]+125*sc,60,60,lambda d,ss:d.ellipse([4*ss,4*ss,56*ss,56*ss],fill=INK+(110,)))   # tap
    f.ripple(UI[0],UI[1]+132*sc,t,5.45,90,0.5)
def bubble(f,t,cx,cy,t0,i):
    sc=pop(t,t0,0.3)*(1-prog(t,11.2,0.3))
    if t<t0 or sc<=0.02: return
    w,h=170*sc,116*sc
    def fn(d,ss):
        k=ss*sc; d.rounded_rectangle([0,0,170*k,96*k],30*k,fill=INK+(255,)); d.polygon([(22*k,84*k),(8*k,116*k),(54*k,92*k)],fill=INK+(255,))
        for j in range(7):
            hh=(10+26*abs(math.sin(t*7.5+j*0.9+i*1.7))*(0.5+0.5*math.sin(j*1.3+1)**2))*k; x=(34+j*17)*k
            d.rounded_rectangle([x,48*k-hh,x+9*k,48*k+hh],4*k,fill=AMBER+(255,))
    f.layer(cx-w/2,cy-h/2,w+2,h+2,fn)
def render(t):
    f=Frame(cam_at(t)); bob=lambda ph=0,amp=9: math.sin(t*2.3+ph)*amp
    # ===== zone 1: the marketing AI sends the offer
    OFF0=(SC[0],SC[1]-400)
    offer=[(lambda tt,i=i,x=x: bez(OFF0,(x,PFEET-PSC*330),(x+(x-540)*0.9,SC[1]-120),eio(prog(tt,0.95+0.07*i,2.15)))) for i,x in enumerate(PX)]
    for i,x in enumerate(PX):
        f.dots(path_pts(OFF0,(x,PFEET-PSC*330),(x+(x-540)*0.9,SC[1]-120)),eio(prog(t,0.95+0.07*i,2.15)),fade=1-prog(t,5.6,0.6))
    ant=math.sin(math.pi*prog(t,0.18,0.34)) if t<0.52 else 0; rel=math.sin(math.pi*prog(t,0.52,0.3)) if t>=0.52 else 0
    f.put("shadow",SC[0],SC[1]+300,1.15*(1-0.05*rel))
    if t<0.62:
        char(f,"scout_toss",t,SC[0],SC[1]+ant*26-rel*30,1.15,sy=1-0.07*ant+0.06*rel,sx=1+0.05*ant-0.04*rel)
        f.put("flyer",SC[0],SC[1]-350+ant*26-eout(prog(t,0.52,0.3))*50,0.6)
    else:
        xf=prog(t,0.62,0.14)
        if xf<1: f.put("scout_toss",SC[0],SC[1]-rel*30,1.15,alpha=1-xf)
        f.put("scout_cheer",SC[0],SC[1]+bob()-rel*30,1.15,alpha=xf,sy=1+0.02*math.sin(t*2.3))
        if t<0.95: f.put("flyer",SC[0],SC[1]-400,0.6*pulse(t,0.7,0.25,0.25))
    f.ripple(OFF0[0],OFF0[1],t,0.9,150,0.55)
    for i,x in enumerate(PX):
        if 0.95<=t and prog(t,0.95+0.07*i,2.15)<1:
            fly(f,t,"flyer",offer[i],lerp(0.5,0.24,eout(prog(t,0.95,0.6))),rot=8*math.sin(t*5+i))
    # ===== zone 2: website path and call path (items first, people on top)
    phone_ui(f,t)
    web=[]; calls=[]
    for i,b in enumerate(IN_T):
        a=(UI[0]+130+50*i,UI[1]-150+70*i); t1=6.15+0.2*i
        web.append((lambda tt,a=a,b=b,i=i,t1=t1: bez(a,b,(a[0]+220,(a[1]+b[1])/2),eio(prog(tt,t1,2.15)))))
        f.dots(path_pts(a,b,(a[0]+220,(a[1]+b[1])/2)),eio(prog(t,t1,2.15)),fade=1-prog(t,11.3,0.5))
    for i,(a,b) in enumerate(zip(HS,IN_L)):
        t1=6.25+0.16*i; c=(a[0]-60+40*i,(a[1]+b[1])/2+180)
        calls.append((lambda tt,a=a,b=b,c=c,t1=t1: bez(a,b,c,eio(prog(tt,t1,2.1)))))
        f.dots(path_pts(a,b,c),eio(prog(t,t1,2.1)),fade=1-prog(t,11.3,0.5))
    absorb=lambda i: eio(prog(t,11.25+0.11*i,0.45))
    for i,pos in enumerate(web):
        t0=5.7+0.2*i
        if t>=t0:
            ab=absorb(i); x,y=pos(t); x,y=lerp(x,RL[0],ab),lerp(y,RL[1]-40,ab)
            if 6.15+0.2*i<t<8.4: fly(f,t,"note",pos,0.42)
            else: f.put("note",x,y,0.42*pop(t,t0)*(1-ab)*pulse(t,8.35+0.2*i,0.3))
            f.ripple(IN_T[i][0],IN_T[i][1],t,8.3+0.2*i,60,0.45)
    for i,pos in enumerate(calls):
        t0=3.9+0.25*i
        if t>=t0:
            ab=absorb(i+2); x,y=pos(t); x,y=lerp(x,RL[0],ab),lerp(y,RL[1]-40,ab); arrive=6.25+0.16*i+2.1
            ring=(t<arrive+2.4); rot=9*math.sin(t*22+i)*(0.5+0.5*math.sin(t*3+i)) if ring else 0
            if 6.25+0.16*i<t<arrive: fly(f,t,"handset",pos,0.46,rot=rot)
            else: f.put("handset",x,y,0.46*pop(t,t0)*(1-ab),rot=rot)
            if t<6.3: f.ripple(HS[i][0],HS[i][1],(t-t0)%0.9+t0,t0,62,0.6)
    for i,x in enumerate(PX):
        land=0.95+0.07*i+2.15; hop=math.sin(math.pi*prog(t,land,0.36))*22 if t>=land else 0; br=1+0.008*math.sin(t*2+i)
        xf=prog(t,land,0.14)
        if xf<1: f.put(STAND[i],x,PFEET-hop,PSC,anchor="b",sy=br,alpha=1.0)
        if xf>0: f.put(PHONE[i],x,PFEET-hop,PSC,anchor="b",sy=br,alpha=xf)
        f.ripple(x,PFEET-PSC*330,t,land,58,0.45)
    # ===== zone 3: the AI agent answers and qualifies
    take=sum(math.sin(math.pi*prog(t,11.25+0.11*i+0.3,0.25)) for i in range(5) if t>=11.25+0.11*i+0.3)
    f.put("shadow",RL[0],RL[1]+252,1.15)
    ry=RL[1]+bob(1.0,8); rs=1.0+0.035*min(take,1.5)
    if t<11.0: char(f,"relay_listen",t,RL[0],ry,rs,phase=1.1,sy=1+0.012*math.sin(t*2.3+1))
    elif t<12.35:
        xf=prog(t,11.0,0.14); f.put("relay_listen",RL[0],ry,rs,alpha=1-xf) if xf<1 else None; f.put("relay_nod",RL[0],ry+6*math.sin(t*9),rs,alpha=xf)
    else:
        xf=prog(t,12.35,0.14); f.put("relay_nod",RL[0],ry,rs,alpha=1-xf) if xf<1 else None; char(f,"relay_hand",t,RL[0]+22,ry,1.0,phase=0.4,alpha=xf)
    for i,b in enumerate(BUB): bubble(f,t,b[0],b[1],6.25+0.16*i+2.1+0.15,i)
    # ===== zone 4: qualified leads land on the calendar
    f.put("cal",CAL["x"]+(CAL["w"]+10)/2,CAL["y"]+(CAL["h"]+16)/2,1.0)
    f.put("tray",TRAY[0],TRAY[1],0.62)
    hand=(RL[0]+215,RL[1]-22)
    outs=[("slot",SLOTS[0]),("slot",SLOTS[1]),("tray",0),("slot",SLOTS[2]),("tray",1)]
    for i,(kind,tg) in enumerate(outs):
        t0=12.6+0.42*i; p=prog(t,t0,2.0)
        if kind=="slot": cx,cy,cw,ch=cal_cell(*tg); end=(cx,cy)
        else: end=(TRAY[0]-30+tg*60,TRAY[1]-30)
        ctrl=(end[0]+(200 if kind=="tray" else -90),(hand[1]+end[1])/2-60)
        pos=lambda tt,end=end,ctrl=ctrl,t0=t0: bez(hand,end,ctrl,eio(prog(tt,t0,2.0)))
        if 0<p<1:
            f.dots(path_pts(hand,end,ctrl,20),eio(p))
            tone=CARDS[int(6*eio(prog(p,0.45,0.4)))] if kind=="slot" else CARDS[0]
            fly(f,t,tone,pos,0.86*pop(t,t0,0.22),rot=6*math.sin(t*6+i))
        elif p>=1:
            tl=t0+2.0
            if kind=="slot":
                sc=max(back(prog(t,tl,0.32),1.2),0.12); bw,bh=cw*0.9*sc,ch*0.72*sc; dr=eout(prog(t,tl+0.12,0.3))
                def fn(d,ss,bw=bw,bh=bh,dr=dr):
                    d.rounded_rectangle([0,0,bw*ss,bh*ss],14*ss,fill=AMBER+(255,))
                    pts=[(bw*0.34,bh*0.52),(bw*0.45,bh*0.72),(bw*0.68,bh*0.3)]
                    if dr>0:
                        seg=[pts[0]]; seg.append(tuple(lerp(a,b,min(dr*2,1)) for a,b in zip(pts[0],pts[1])))
                        if dr>0.5: seg.append(tuple(lerp(a,b,(dr-0.5)*2) for a,b in zip(pts[1],pts[2])))
                        d.line([(x*ss,y*ss) for x,y in seg],fill=WHITE+(255,),width=int(8*ss),joint="curve")
                f.layer(end[0]-bw/2,end[1]-bh/2,bw+2,bh+2,fn); f.ripple(end[0],end[1],t,tl,95,0.55)
            else: f.put(CARDS[0],end[0],end[1],0.66,rot=-6+12*tg)
    if t>=16.7:
        hop=math.sin(math.pi*prog(t,16.7,0.4))*26
        f.put("owner",OWN[0],OWN[1]-hop,0.78*pop(t,16.7,0.36),anchor="b",sy=1+0.008*math.sin(t*2)); f.ripple(OWN[0]+95,OWN[1]-440,t,17.0,70,0.5)
    # ===== zone 5: call to action
    cy=Z[4]+790
    char(f,"scout_point",t,150,cy+bob(0,7),0.6,phase=0.3); f.put("relay_nod" if 22.2<t<23.3 else "relay_idle",945,cy+bob(2,7),0.56)
    f.put("ph_form",420,cy,0.86*pulse(t,20.7,0.45)); f.put("ph_pick",690,cy,0.86*pulse(t,21.5,0.45))
    f.dots([(535+13*i,cy) for i in range(4)],prog(t,21.1,0.4))
    for x,lab,t0 in ((420,"1  Your info",20.7),(690,"2  Pick a time",21.5)):
        a=prog(t,t0,0.3); font=ImageFont.truetype(FS,36); tw=ImageDraw.Draw(Image.new("RGB",(4,4))).textlength(lab,font=font)
        f.layer(x-tw/2,cy+205,tw+4,52,lambda d,ss,lab=lab:d.text((0,2*ss),lab,font=ImageFont.truetype(FS,36*ss),fill=SLATE+(255,)),alpha=a)
    bt=21.9
    if t>=bt:                                                    # CTA button
        sc=pop(t,bt,0.35)*(1+0.025*math.sin((t-bt)*5)); bw,bh=600*sc,116*sc; font_sz=52
        def fn(d,ss):
            k=ss*sc; d.rounded_rectangle([0,8*k,600*k,124*k],58*k,fill=mix(AMBER,INK,0.25)+(255,)); d.rounded_rectangle([0,0,600*k,116*k],58*k,fill=AMBER+(255,))
            fo=ImageFont.truetype(FX,int(font_sz*k)); tx="Schedule a call"; tw=d.textlength(tx,font=fo); d.text(((600*k-tw)/2,26*k),tx,font=fo,fill=INK+(255,))
        f.layer((W-bw)/2,cy+290+(1-sc)*40,bw+2,bh+12*sc+2,fn)
    # ===== screen-space type
    for t0,t1,lines in CAPS: caption(f,t,t0,t1,lines)
    caption(f,t,20.1,99,[("Want this for",False),("your business?",True)])
    a=prog(t,20.3,0.4)
    if a>0:
        lab="SPOTLIGHT MARKETING  ·  PLACEHOLDER LOGO"; font=ImageFont.truetype(FS,30); tw=ImageDraw.Draw(Image.new("RGB",(4,4))).textlength(lab,font=font)
        f.layer((W-tw)/2,Z[4]+548,tw+4,44,lambda d,ss:d.text((0,2*ss),lab,font=ImageFont.truetype(FS,30*ss),fill=SLATE+(255,)),alpha=a)
    return f.im
if __name__=="__main__":
    if len(sys.argv)>2 and sys.argv[1]=="still":
        for tt in sys.argv[2:]: render(float(tt)).save(f"/tmp/claude-0/st_{tt}.png")
        sys.exit()
    out=sys.argv[1] if len(sys.argv)>1 else "motion/AD-M001-story_v004.mp4"
    ff=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-c:v","libx264","-pix_fmt","yuv420p","-crf","16","-movflags","+faststart",out],stdin=subprocess.PIPE)
    for k in range(int(DUR*FPS)): ff.stdin.write(render(k/FPS).tobytes())
    ff.stdin.close(); ff.wait(); print("wrote",out)
