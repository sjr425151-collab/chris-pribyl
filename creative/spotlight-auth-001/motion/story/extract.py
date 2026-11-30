"""Find sprite components on the approved reference sheets (flood-fill the paper from the border)."""
import sys, json, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
R="renders/p03"
def components(name, tol=14, min_area=600):
    im=Image.open(f"{R}/{name}.png").convert("RGB"); a=np.asarray(im).astype(int)
    bg=np.median(a[:40,:40].reshape(-1,3),axis=0)
    near=(np.abs(a-bg).sum(axis=2)<tol*3)
    lab,_=ndi.label(near); border=set(lab[0,:])|set(lab[-1,:])|set(lab[:,0])|set(lab[:,-1]); border.discard(0)
    paper=np.isin(lab,list(border)); fg=~paper
    fg=ndi.binary_opening(fg,iterations=1)
    lab2,n=ndi.label(ndi.binary_dilation(fg,iterations=6))
    boxes=[]
    for i,sl in enumerate(ndi.find_objects(lab2),1):
        area=int((lab2[sl]==i).sum())
        if area>=min_area: boxes.append([sl[1].start,sl[0].start,sl[1].stop,sl[0].stop])
    boxes.sort(key=lambda b:(round(b[1]/200),b[0]))
    return im,fg,bg,boxes
if __name__=="__main__":
    out={}
    for name in sys.argv[1:]:
        im,fg,bg,boxes=components(name); out[name]=boxes; d=ImageDraw.Draw(im); f=ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Bold.otf",36)
        for k,b in enumerate(boxes): d.rectangle(b,outline=(255,0,80),width=3); d.text((b[0]+4,b[1]+2),str(k),font=f,fill=(255,0,80))
        im.thumbnail((1400,1400)); im.save(f"/tmp/claude-0/lab_{name}.jpg",quality=80)
    json.dump(out,open("motion/story/boxes.json","w")); print({k:len(v) for k,v in out.items()})
