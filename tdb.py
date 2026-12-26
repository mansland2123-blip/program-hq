"""Read-only parser for EA TDB databases (big-endian, as in NCAA 14 PS3 saves)."""
import struct
class Table:
    def __init__(s,d,name,off):
        s.d=d;s.name=name;s.off=off
        s.reclen,s.recbits=struct.unpack_from('>II',d,off+8)
        s.maxrec,s.nrec=struct.unpack_from('>HH',d,off+20)
        s.nf=d[off+28];s.fields=[]
        for i in range(s.nf):
            t,o,n,b=struct.unpack_from('>II4sI',d,off+40+16*i)
            s.fields.append((n.decode('latin1')[::-1],t,o,b))
        s.data=off+40+16*s.nf
    def rows(s,limit=None):
        for r in range(min(s.nrec,limit or s.nrec)):
            b=s.d[s.data+r*s.reclen:s.data+(r+1)*s.reclen]
            v=int.from_bytes(b,'big');tot=len(b)*8;out={}
            for n,t,o,w in s.fields:
                if t in(0,1):
                    x=b[o//8:(o+w)//8]
                    out[n]=x.split(b'\0')[0].decode('latin1') if t==0 else x.hex()
                else:
                    x=(v>>(tot-o-w))&((1<<w)-1)
                    if t==4:x=struct.unpack('>f',x.to_bytes(4,'big'))[0]
                    elif t==2 and x>>(w-1):x-=1<<w
                    out[n]=x
            yield out
def load(path):
    d=open(path,'rb').read()
    assert d[:2]==b'DB','not a TDB file'
    size,_,n=struct.unpack_from('>III',d,8)
    base=24+8*n;T={}
    for i in range(n):
        nm,o=struct.unpack_from('>4sI',d,24+8*i)
        nm=nm.decode('latin1')[::-1];T[nm]=Table(d,nm,base+o)
    return T
