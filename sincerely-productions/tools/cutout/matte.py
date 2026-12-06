import os
# Cutout + clean plate for silhouette-01. Deterministic: ML structure mask (BiRefNet-lite, ml.npy)
# refined at the edges by a physical luminance alpha against the estimated backdrop.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
SRC=os.path.join(os.path.dirname(__file__),'../../src/assets/photos/silhouette-01.jpg')
import os; D=os.environ.get('CUTOUT_WORK','/tmp/cutout/'); os.makedirs(D,exist_ok=True)
I=np.asarray(Image.open(SRC).convert('RGB'),dtype=np.float32)
L=I.mean(2); H,W=L.shape
m=np.load(D+'ml.npy')

# 1. backdrop estimate (filled under the subject): multi-scale normalized convolution of sure-background
sure_bg=(m<0.02)&nd.binary_erosion(m<0.5,iterations=12)
# the watermark (brighter than the wall) and the rose are not wall: drop strong local outliers
med=nd.median_filter(L,size=21)
sure_bg&=np.abs(L-med)<10
def fill(img,mask,sigmas=(6,15,40,120,320)):
    out=np.zeros_like(img); done=np.zeros(img.shape,bool)
    for s in sigmas:
        w=nd.gaussian_filter(mask.astype(np.float32),s,mode='nearest')
        v=nd.gaussian_filter(np.where(mask,img,0),s,mode='nearest')
        ok=(w>0.15)&~done
        out[ok]=v[ok]/w[ok]; done|=ok
    out[~done]=img[mask].mean()
    # blend scales softly so no seams
    return nd.gaussian_filter(out,3)
B=fill(L,sure_bg)
Bc=np.stack([fill(I[...,c],sure_bg) for c in range(3)],2)

# 2. physical alpha for dark detail (hair strands, fingers): how far below the wall a pixel sits
FD=28.0  # the darkest foreground (hair, hands)
ac=np.clip((B-L)/(B-FD),0,1)
# 3. combine: structure from the model, edge detail from luminance, only near the subject
near=nd.binary_dilation(m>0.25,iterations=30)
core=nd.binary_erosion(m>0.6,iterations=6)
alpha=np.where(near,np.maximum(m,ac),0)
# dark edges (hair, hands, black cuffs): the physical alpha is exact there, the model's is soft;
# using it removes the light rim the model's softer edge would leave
dark_edge=(nd.minimum_filter(L,size=9)<80)&~core&(m<0.9)&(L>B-60)
alpha=np.where(near&dark_edge,ac,alpha)
# where the model is certain AND the pixel is clearly not wall-bright, it is fully opaque
alpha=np.where(core,1.0,alpha)
# hair gaps: model said "subject" but the pixel is wall-bright and dark context surrounds it ->
# trust the luminance alpha (lets the wall/type show between strands). Limited to the head region.
head=np.zeros_like(m,bool); head[380:715,480:980]=True
wallish=(L>B-14)
alpha=np.where(head & wallish & ~nd.binary_erosion(m>0.6,iterations=30), ac, alpha)
# keep only the subject: largest connected component of the solid mask (drops the rose, stray specks)
lab,n=nd.label(alpha>0.08)
sizes=nd.sum(np.ones_like(alpha),lab,range(1,n+1))
keep=np.isin(lab,1+np.argsort(sizes)[::-1][:1])
# hands/fingers that touch the frame edge can form separate pieces: keep big pieces touching the subject's dilation
for i in np.argsort(sizes)[::-1][1:]:
    if sizes[i]>400: keep|=lab==(i+1)
alpha=np.where(nd.binary_dilation(keep,iterations=2),alpha,0)
alpha=np.clip(alpha,0,1)
alpha[alpha<0.02]=0

# 4. decontaminate: recover foreground colour from I = a*F + (1-a)*Bc
a3=alpha[...,None]
F=np.where(a3>0.02,(I-(1-a3)*Bc)/np.maximum(a3,0.02),I)
F=np.clip(F,0,255)
rgba=np.dstack([F,alpha*255]).round().astype(np.uint8)
Image.fromarray(rgba,'RGBA').save(D+'cutout.png',optimize=True)

# 5. clean plate: subject replaced by the wall, with the wall's own grain; watermark kept
hole=nd.binary_dilation(alpha>0.01,iterations=10)
grain=I-np.stack([nd.gaussian_filter(I[...,c],2) for c in range(3)],2)
sd=grain[sure_bg].std(); rng=np.random.default_rng(22)
noise=nd.gaussian_filter(rng.normal(0,1,(H,W)),0.7); noise*=sd/noise.std()
fillc=Bc+noise[...,None]
soft=nd.gaussian_filter(hole.astype(np.float32),4)[...,None]
plate=np.clip(I*(1-soft)+fillc*soft,0,255).astype(np.uint8)
Image.fromarray(plate).save(D+'plate.jpg',quality=92)
np.save(D+'alpha.npy',alpha)
print('wall mean',round(float(B[sure_bg].mean()),1),'grain sd',round(float(sd),2),'alpha>0.5 px',int((alpha>0.5).sum()))
print('wall colour samples (corners):',[tuple(int(v) for v in Bc[y,x]) for y,x in [(20,600),(1780,40),(1780,1160),(900,40)]])

# review sheets: over black, over mid grey, over red (shows halos), and crops
def comp(bg):
    return (F*a3+np.array(bg,np.float32)*(1-a3)).astype(np.uint8)
for name,bg in [('black',(12,11,10)),('red',(200,30,30))]:
    Image.fromarray(comp(bg)).save(D+f'over-{name}.png')
crops={'hair':(380,820,470,990),'lhand':(100,520,0,260),'rhand':(40,560,980,1200),'sleeveL':(560,1000,120,560),'hem':(1450,1800,350,1050)}
for k,(y0,y1,x0,x1) in crops.items():
    a=Image.fromarray(comp((200,30,30))[y0:y1,x0:x1]); b=Image.fromarray(I[y0:y1,x0:x1].astype(np.uint8))
    s=Image.new('RGB',(a.width*2+10,a.height),(255,255,255)); s.paste(b,(0,0)); s.paste(a,(a.width+10,0))
    s=s.resize((s.width*2,s.height*2),Image.LANCZOS) if s.width<600 else s
    s.save(D+f'crop-{k}.png')
