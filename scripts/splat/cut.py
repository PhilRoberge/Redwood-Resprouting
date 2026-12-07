import numpy as np, sys
from PIL import Image
a=np.load('all.npy'); xyz=a[:,:3]; op=1/(1+np.exp(-a[:,54])); sc=np.exp(a[:,55:58]).max(1)
rgb=np.clip(0.5+0.28209479*a[:,6:9],0,1)
AX=np.array([0.15,-0.16]); NB=[np.array([-0.52,-0.40])]
r=np.hypot(xyz[:,0]-AX[0],xyz[:,2]-AX[1]); y=xyz[:,1]
near=r<0.7
print('ground y pct near axis', np.percentile(y[near&(op>0.3)],[90,95,98,99]))
G=float(sys.argv[1]) if len(sys.argv)>1 else 1.15
top=-1.25
# crown radius profile: cone from top to y=-0.35, then constant, trunk zone narrower
t=np.clip((y-top)/(-0.35-top),0,1)
R=np.where(y<0.25, 0.08+0.36*t, 0.30)
m=(r<R)&(y>top)&(y<G)
for nb in NB:
    m&= r < np.hypot(xyz[:,0]-nb[0],xyz[:,2]-nb[1])*0.95
# ground plinth
lum=rgb.mean(1); sat=rgb.max(1)-rgb.min(1)
plinth=(r<0.42)&(y>=G-0.06)&(y<G+0.08)
m|=plinth
low=(y>G-0.25)  # base zone: drop pale grey road/gravel splats
m&=~(low&(lum>0.55)&(sat<0.12))
m&=~(low&(r>0.42))
m&=(op>0.05)&(sc<0.08)
print('kept',m.sum())
np.save('mask.npy',m)
def view(theta,name,W=500):
    c,s=np.cos(theta),np.sin(theta)
    P=xyz[m]-[AX[0],0,AX[1]]
    u=c*P[:,0]+s*P[:,2]; dep=-s*P[:,0]+c*P[:,2]; v=P[:,1]
    o=np.argsort(-dep) # far first
    lu=(-0.8,0.8); lv=(-1.35,G+0.15); H=int(W*(lv[1]-lv[0])/(lu[1]-lu[0]))
    iu=((u-lu[0])/(lu[1]-lu[0])*(W-1)).astype(int); iv=((v-lv[0])/(lv[1]-lv[0])*(H-1)).astype(int)
    img=np.full((H,W,3),[0.106,0.227,0.153])
    C=rgb[m]; O=op[m]
    for i in o:
        if 0<=iu[i]<W and 0<=iv[i]<H:
            img[iv[i],iu[i]]=img[iv[i],iu[i]]*(1-O[i])+C[i]*O[i]
    return Image.fromarray((img*255).astype(np.uint8))
import sys
if 'noview' in sys.argv: raise SystemExit
ims=[view(t,None) for t in [0,np.pi/2,np.pi,3*np.pi/2]]
out=Image.new('RGB',(sum(i.width for i in ims)+30,ims[0].height),(0,0,0))
x=0
for i in ims: out.paste(i,(x,0)); x+=i.width+10
out.save('cut.png')
