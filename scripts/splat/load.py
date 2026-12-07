import numpy as np, sys
def load(path):
    with open(path,'rb') as f:
        hdr=b''
        while not hdr.endswith(b'end_header\n'): hdr+=f.readline()
        props=[l.split()[-1].decode() for l in hdr.split(b'\n') if l.startswith(b'property')]
        n=int([l for l in hdr.split(b'\n') if l.startswith(b'element vertex')][0].split()[-1])
        a=np.fromfile(f,dtype=np.float32,count=n*len(props)).reshape(n,len(props))
    return props,a
