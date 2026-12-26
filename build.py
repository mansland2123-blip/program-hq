import tdb,gzip,base64
KEEP='SEAI COCH TEAM CONF PLAY PSOF PSDE PSKI BOWL BOFF BDEF WQSC SCHD TSHS CCHH HEIS AAPL MCOV INJY RCPR RCPT RECB RECV RCTC DCHT CPRF CSKL'.split()
src=open('save/USR-DATA','rb').read()[:6275024];d=bytearray(src)
T=tdb.load('save/USR-DATA');offs=sorted(t.off for t in T.values())+[len(d)]
for n,t in T.items():
    nxt=offs[offs.index(t.off)+1]
    if n not in KEEP and nxt>t.data:d[t.data:nxt]=bytes(nxt-t.data)
assert len(d)==len(src)
for n in KEEP:
    t=T[n];e=t.data+t.nrec*t.reclen;assert d[t.off:e]==src[t.off:e],n
open('app/starter.gz','wb').write(gzip.compress(bytes(d),9));print('starter ok')
