"""Cut sprites (RGBA) out of the approved reference sheets by component index."""
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
R="renders/p03"; PAPER=(244,241,234)
_cache={}
TOL={"R4_owner":5}
def _sheet(name, tol=None, min_area=600):
    tol=tol or TOL.get(name,14)
    if name in _cache: return _cache[name]
    im=Image.open(f"{R}/{name}.png").convert("RGB"); a=np.asarray(im).astype(int)
    bg=np.median(a[:40,:40].reshape(-1,3),axis=0)
    near=(np.abs(a-bg).sum(axis=2)<tol*3); lab,_=ndi.label(near)
    border=set(lab[0,:])|set(lab[-1,:])|set(lab[:,0])|set(lab[:,-1]); border.discard(0)
    fg=ndi.binary_opening(~np.isin(lab,list(border)),iterations=1)
    lab2,n=ndi.label(ndi.binary_dilation(fg,iterations=6)); items=[]
    for i,sl in enumerate(ndi.find_objects(lab2),1):
        if int((lab2[sl]==i).sum())>=min_area: items.append(([sl[1].start,sl[0].start,sl[1].stop,sl[0].stop],i))
    items.sort(key=lambda b:(round(b[0][1]/200),b[0][0]))
    # shift sheet paper to canvas paper
    arr=np.clip(a+(np.array(PAPER)-bg),0,255).astype(np.uint8)
    _cache[name]=(arr,fg,lab2,items); return _cache[name]
def sprite(name, ids):
    arr,fg,lab2,items=_sheet(name); ids=[ids] if isinstance(ids,int) else ids
    boxes=[items[i][0] for i in ids]; labels=[items[i][1] for i in ids]
    x0=min(b[0] for b in boxes); y0=min(b[1] for b in boxes); x1=max(b[2] for b in boxes); y1=max(b[3] for b in boxes)
    m=(np.isin(lab2[y0:y1,x0:x1],labels)&ndi.binary_dilation(fg,iterations=2)[y0:y1,x0:x1]).astype(np.uint8)*255
    mask=Image.fromarray(m).filter(ImageFilter.GaussianBlur(1.0))
    im=Image.fromarray(arr[y0:y1,x0:x1]).convert("RGBA"); im.putalpha(mask); return im
