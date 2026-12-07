import numpy as np
a=np.load('all.npy'); m=np.load('mask.npy'); s=a[m]
AX=np.array([0.15,-0.16]); G=1.15
p=s[:,:3].copy(); p[:,0]-=AX[0]; p[:,2]-=AX[1]; p[:,1]-=G
# rotate 180 deg about X so +y is up: (x,y,z)->(x,-y,-z)
p[:,1]*=-1; p[:,2]*=-1
# quats (w,x,y,z) -> q' = qx(180) * q = (0,1,0,0)*(w,x,y,z) = (-x, w, -z, y)
w,x,y,z=s[:,58],s[:,59],s[:,60],s[:,61]
q=np.stack([-x,w,-z,y],1); q/=np.linalg.norm(q,axis=1,keepdims=True)
sc=np.exp(s[:,55:58])
rgb=np.clip(0.5+0.28209479*s[:,6:9],0,1); al=1/(1+np.exp(-s[:,54]))
# draw order: bigger/opaque first is what antimatter15 does
order=np.argsort(-(sc.prod(1)*al))
rec=np.zeros(len(s),dtype=[('p','<f4',3),('s','<f4',3),('c','u1',4),('r','u1',4)])
rec['p']=p; rec['s']=sc
rec['c']=np.clip(np.concatenate([rgb,al[:,None]],1)*255,0,255).astype(np.uint8)
rec['r']=np.clip(q*128+128,0,255).astype(np.uint8)
rec=rec[order]
out='assets/3d/redwood.splat'
import os; os.makedirs(os.path.dirname(out),exist_ok=True)
rec.tofile(out); print(len(rec), os.path.getsize(out), 'height', p[:,1].max(), p[:,1].min())
