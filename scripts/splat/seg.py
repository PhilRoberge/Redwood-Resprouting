import numpy as np
a=np.load('all.npy'); xyz=a[:,:3]; op=1/(1+np.exp(-a[:,54])); sc=np.exp(a[:,55:58]).max(1)
box=(abs(xyz[:,0]-0.1)<1.0)&(abs(xyz[:,2]+0.2)<1.0)&(xyz[:,1]>-1.4)&(xyz[:,1]<1.4)
idx=np.where(box)[0]; P=xyz[idx]
# trunk axis by height slices
c=np.array([0.17,-0.2]); axis=[]
for y in np.arange(-1.2,1.25,0.1):
    s=(P[:,1]>=y)&(P[:,1]<y+0.1)
    for it in range(4):
        d=np.hypot(P[s,0]-c[0],P[s,2]-c[1]); k=d<(0.3 if y>-0.2 else 0.2)
        if k.sum()<30: break
        c=np.median(P[s][k][:,[0,2]],0)
    axis.append((y+0.05,c[0],c[1],k.sum()))
for r in axis: print('%.2f %.3f %.3f %d'%r)
np.save('axis.npy',np.array(axis))
