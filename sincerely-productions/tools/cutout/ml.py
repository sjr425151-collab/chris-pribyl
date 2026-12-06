import os
import numpy as np, onnxruntime as ort, sys, time
from PIL import Image
SRC=os.path.join(os.path.dirname(__file__),'../../src/assets/photos/silhouette-01.jpg')
import os; D=os.environ.get('CUTOUT_WORK','/tmp/cutout/'); os.makedirs(D,exist_ok=True)
im=Image.open(SRC).convert('RGB'); W,H=im.size
x=np.asarray(im.resize((1024,1024),Image.BICUBIC),dtype=np.float32)/255
x=(x-np.array([0.485,0.456,0.406],np.float32))/np.array([0.229,0.224,0.225],np.float32)
x=x.transpose(2,0,1)[None]
so=ort.SessionOptions(); so.intra_op_num_threads=4
s=ort.InferenceSession(D+'model/birefnet_lite.onnx',so,providers=['CPUExecutionProvider'])
t=time.time(); y=s.run(None,{'input_image':x})[0][0,0]; print('infer',round(time.time()-t,1),'s range',y.min(),y.max())
if y.min()<0 or y.max()>1: y=1/(1+np.exp(-y))
m=np.asarray(Image.fromarray((y*255).astype(np.uint8)).resize((W,H),Image.BILINEAR),dtype=np.float32)/255
np.save(D+'ml.npy',m)
Image.fromarray((m*255).astype(np.uint8)).save(D+'ml.png')
