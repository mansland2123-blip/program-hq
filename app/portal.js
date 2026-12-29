// The only code that changes a save. Works on a copy in memory, checks it, backs up the original, then writes.
const fs=require('fs'),path=require('path');
const TB=new Uint32Array(256).map((_,i)=>{let v=i<<24;for(let k=0;k<8;k++)v=v&0x80000000?v<<1^0x04C11DB7:v<<1;return v>>>0});
const crc=(b,a,z)=>{let v=0xffffffff;for(let i=a;i<z;i++)v=(v<<8^TB[(v>>>24^b[i])&255])>>>0;return v};
const NONE=65535;
// rows about the person follow him; rows about a team or a finished game stay with the roster spot
const PERSON='PSOF PSDE PSKI PSKP PSNG PSOL AAPL OSPA PLAC TPRC HEIS PSRN INJY SINJ INJR TRAN PPRO'.split(' ');
const STATS='PSOF PSDE PSKI PSKP PSNG PSOL'.split(' '),LEFT='PSRN HEIS PLAC PRST PSRA MCOV EASP AAPL OSPA TPRC SDEF SOFF SKIC SRET SNGM SOLN SINJ INJR DCHT PPRO'.split(' ').concat(STATS);
const CAPS=['TSI1','TSI2','TMPI','TPIO','DCAP','OCAP'];
class Save{
  constructor(buf){const b=this.b=Buffer.from(buf);if(b.length<1e6||b.toString('latin1',0,2)!=='DB')throw Error('That is not a dynasty save.');
    this.size=b.readUInt32BE(8);const n=b.readUInt32BE(16),base=24+8*n;this.T={};const nm=o=>b.toString('latin1',o,o+4).split('').reverse().join('');
    for(let i=0;i<n;i++){const o=base+b.readUInt32BE(28+8*i),nf=b[o+28],F={};for(let f=0;f<nf;f++){const q=o+40+16*f;F[nm(q+8)]={ty:b.readUInt32BE(q),o:b.readUInt32BE(q+4),w:b.readUInt32BE(q+12)}}
      this.T[nm(24+8*i)]={off:o,len:b.readUInt32BE(o+8),bits:b.readUInt32BE(o+12),max:b.readUInt16BE(o+20),n:b.readUInt16BE(o+22),at:o+40+16*nf,F}}
    this.order=Object.entries(this.T).map(([k,t])=>[t.off,k]).sort((x,y)=>x[0]-y[0]);
    for(const k of['PLAY','TRAN','DCHT','TEAM','SEAI'])if(!this.T[k])throw Error('This save is missing a piece the portal needs.')}
  row(t,i){t=this.T[t];return t.at+i*t.len}
  dead(t,i){const x=this.T[t];return x.bits%8>0&&(this.b[this.row(t,i)+x.len-1]&1)===1}
  get(t,i,k){const f=this.T[t].F[k];let v=0,p=f.o,l=f.w;const r=this.row(t,i);while(l>0){const n=Math.min(8-(p&7),l);v=v*2**n+(this.b[r+(p>>3)]>>8-(p&7)-n&(1<<n)-1);p+=n;l-=n}return v}
  put(t,i,vals){const r=this.row(t,i);for(const k in vals){const f=this.T[t].F[k];let v=vals[k];if(!f||!Number.isInteger(v)||v<0||v>=2**f.w)throw Error('Bad value for '+t+'.'+k);
    for(let p=f.o+f.w-1;p>=f.o;p--){const m=128>>(p&7),q=r+(p>>3);if(v%2)this.b[q]|=m;else this.b[q]&=~m;v=Math.floor(v/2)}}}
  *each(t){const x=this.T[t];if(x)for(let i=0;i<x.n;i++)if(!this.dead(t,i))yield i}
  free(t){const o=this.T[t].off+24;return[this.b.readUInt16BE(o),this.b.readUInt16BE(o+2)]}
  setFree(t,n,f){const o=this.T[t].off+24;this.b.writeUInt16BE(n,o);this.b.writeUInt16BE(f,o+2)}
  add(t,vals){const x=this.T[t],[n,f]=this.free(t);let i;if(n){i=f;this.setFree(t,n-1,this.b.readUInt16BE(this.row(t,i)))}else{if(x.n>=x.max)throw Error('The game’s transfer list is full this season.');i=x.n++;this.b.writeUInt16BE(x.n,x.off+22)}
    const r=this.row(t,i);this.b.fill(0,r,r+x.len);this.put(t,i,vals)}
  del(t,i){const[n,f]=this.free(t),r=this.row(t,i);this.b.writeUInt16BE(f,r);this.b[r+this.T[t].len-1]|=1;this.setFree(t,n+1,i)}
  spans(){return this.order.map(([o,k],j)=>[o,k,j+1<this.order.length?this.order[j+1][0]:this.size-4])}
  seal(){for(const[o,,z]of this.spans()){this.b.writeUInt32BE(crc(this.b,o+4,o+36),o+36);this.b.writeUInt32BE(crc(this.b,o+40,z),z)}}
  players(){const P={};for(const i of this.each('PLAY')){const id=this.get('PLAY',i,'PGID');P[id]={i,id,team:this.get('PLAY',i,'TGID'),pos:this.get('PLAY',i,'PPOS'),ovr:this.get('PLAY',i,'POVR'),no:this.get('PLAY',i,'PJEN'),tag:this.T.PLAY.F.PTYP?this.get('PLAY',i,'PTYP'):0,last:this.str(i,'PLNA'),first:this.str(i,'PFNA')}}return P}
  str(i,k){const f=this.T.PLAY.F[k],r=this.row('PLAY',i)+(f.o>>3),s=this.b.toString('latin1',r,r+(f.w>>3));return s.split('\0')[0]}
  bad(){const E=new Set,b=this.b;for(const[o,k,z]of this.spans()){if(crc(b,o+4,o+36)!==b.readUInt32BE(o+36)||crc(b,o+40,z)!==b.readUInt32BE(z))E.add('checksum '+k);let[n,f]=this.free(k),c=0;while(f!==NONE&&c<=n){if(f>=this.T[k].n||!this.dead(k,f))break;c++;f=b.readUInt16BE(this.row(k,f))}if(c!==n)E.add('free rows '+k)}
    const P=this.players(),live=[...this.each('PLAY')].length,J=new Set,tr=new Set,sit=new Set;if(Object.keys(P).length!==live)E.add('two players share an ID');
    for(const p of Object.values(P)){if(Math.floor(p.id/70)!==p.team)E.add('player on the wrong team '+p.id);const j=p.team+':'+p.no;if(J.has(j))E.add('same jersey twice '+j);J.add(j)}
    for(const i of this.each('TRAN')){const id=this.get('TRAN',i,'PGID');if(tr.has(id)||!P[id])E.add('transfer record '+id);tr.add(id);if(!this.get('TRAN',i,'TRYR')&&P[id]?.tag!==1)sit.add(id)}
    const D=new Set;for(const i of this.each('DCHT')){const id=this.get('DCHT',i,'PGID'),t=this.get('DCHT',i,'TGID'),k=[t,this.get('DCHT',i,'PPOS'),this.get('DCHT',i,'ddep')].join(':');if(!P[id]||P[id].team!==t||sit.has(id)||D.has(k))E.add('depth chart '+id);D.add(k)}
    for(const t of STATS){const s=new Set;for(const i of this.each(t)){const k=this.get(t,i,'PGID')+':'+this.get(t,i,'SEYR');if(s.has(k))E.add('season listed twice '+t+k);s.add(k)}}
    return E}
}
const refs=(s,t,ids,f)=>{if(!s.T[t]?.F.PGID)return;for(const i of[...s.each(t)]){const id=s.get(t,i,'PGID');if(ids.includes(id))f(i,id)}};
const record=(s,id,from,sit,row)=>{const v={TRAC:1,PGID:id,PTID:from,TRYR:sit?0:1};row==null?s.add('TRAN',v):s.put('TRAN',row,v)};
const tranRow=(s,id)=>{for(const i of s.each('TRAN'))if(s.get('TRAN',i,'PGID')===id)return i;return null};
// the week players leave: the first offseason week, when rosters have open spots
const portalWeek=s=>s.get('SEAI',0,'SEWN')===s.get('SEAI',0,'SEOW');
const roomy=s=>{const P=Object.values(s.players());return P.length<new Set(P.map(p=>p.team)).size*66};
// earlier the same week: the game has tagged who graduates (3) and who transfers (1), but rosters are still full
const tagged=s=>{const P=Object.values(s.players());return P.filter(p=>p.tag===3).length>new Set(P.map(p=>p.team)).size*5};
// a player joins by trading places with someone already leaving, who then leaves from the other school
function early(s,id,to){const P=s.players(),p=P[id];if(!p)throw Error('That player is no longer in the save.');if(p.team===to)throw Error(p.first+' '+p.last+' is already there.');if(p.tag)throw Error(p.first+' '+p.last+' is already leaving his school.');
  const M=Object.values(P).filter(x=>x.team===to),L=M.filter(x=>x.tag===3);let come=0;for(const i of s.each('TRAN'))if(!s.get('TRAN',i,'TRYR')&&s.get('TRAN',i,'PTID')===to&&P[s.get('TRAN',i,'PGID')]?.tag===1)come++;
  if(!L.length||M.filter(x=>!x.tag).length+come>=70)throw Error('That team has no open roster spot.');
  const b=L.sort((x,y)=>(y.pos===p.pos)-(x.pos===p.pos)||x.ovr-y.ovr||x.id-y.id)[0];return swap(s,id,b.id,true)}
function swap(s,a,b,leaving){const P=s.players(),A=P[a],B=P[b];if(!A||!B)throw Error('A player in that trade is no longer in the save.');if(A.team===B.team)throw Error('Those players are already teammates.');if(!leaving&&A.pos!==B.pos)throw Error('Both players in a trade must play the same position.');
  const ra=tranRow(s,a),rb=tranRow(s,b);for(const t of PERSON)refs(s,t,[a,b],(i,id)=>{const to=id===a?b:a,v={PGID:to};if(s.T[t].F.TGID)v.TGID=Math.floor(to/70);s.put(t,i,v)});
  const num=(t,want,mine,gone)=>Object.values(P).some(p=>p.team===t&&p.id!==gone&&p.no===want)?mine:want;
  s.put('PLAY',A.i,{PGID:b,TGID:B.team,POID:a,PJEN:num(B.team,A.no,B.no,b)});s.put('PLAY',B.i,{PGID:a,TGID:A.team,POID:b,PJEN:num(A.team,B.no,A.no,a)});record(s,b,A.team,0,ra);if(!leaving)record(s,a,B.team,0,rb);
  if(A.pos!==B.pos){refs(s,'DCHT',[b],i=>s.del('DCHT',i));return[[a,b],[b,a]]}
  const Q=s.players();for(const t of[A.team,B.team]){const d=[...s.each('DCHT')].filter(i=>s.get('DCHT',i,'TGID')===t&&s.get('DCHT',i,'PPOS')===A.pos).map(i=>[s.get('DCHT',i,'ddep'),i,s.get('DCHT',i,'PGID')]).sort((x,y)=>x[0]-y[0]);
    const o=d.map(x=>x[2]).sort((x,y)=>(Q[x].pos!==A.pos)-(Q[y].pos!==A.pos)||Q[y].ovr-Q[x].ovr);d.forEach((x,k)=>s.put('DCHT',x[1],{PGID:o[k]}))}
  return[[a,b],[b,a]]}
const RANGE=p=>p<1?[1,19]:p<3?[20,49]:p<4?[80,89,10,19,1,9]:p<5?[80,89,40,49]:p<10?[50,79]:p<13?[90,99,50,79]:p<16?[40,59,90,99]:p<19?[20,39,1,19]:[1,49];
function move(s,id,to,sit){const P=s.players(),p=P[id];if(!p)throw Error('That player is no longer in the save.');if(p.team===to)throw Error(p.first+' '+p.last+' is already there.');
  const mates=Object.values(P).filter(x=>x.team===to);if(mates.length<30)throw Error('That team is not in the game’s roster list.');if(mates.length>=70)throw Error('That team has no open roster spot.');
  if(Object.values(P).filter(x=>x.team===p.team).length<=40)throw Error('That would leave his old team with too few players.');
  const used=new Set(mates.map(x=>x.id)),left={};for(const t of LEFT)if(s.T[t]?.F.PGID)for(const i of s.each(t)){const k=s.get(t,i,'PGID');if(Math.floor(k/70)===to)left[k]=(left[k]||0)+1}
  let nid=null;for(let k=to*70;k<to*70+70;k++)if(!used.has(k)&&(nid==null||(left[k]||0)<(left[nid]||0)))nid=k; // the open spot with the least old history on it
  for(const t of STATS)refs(s,t,[nid],i=>s.del(t,i));
  const tr=tranRow(s,id);refs(s,'DCHT',[id],i=>s.del('DCHT',i));
  for(const i of s.each('TEAM'))if(s.get('TEAM',i,'TGID')===p.team)for(const c of CAPS)if(s.get('TEAM',i,c)===id)s.put('TEAM',i,{[c]:NONE});
  for(const t of PERSON)refs(s,t,[id],i=>s.put(t,i,s.T[t].F.TGID?{PGID:nid,TGID:to}:{PGID:nid}));
  const nos=new Set(mates.map(x=>x.no));let no=p.no;if(nos.has(no)||no<1){const R=[...RANGE(p.pos),1,99];no=0;for(let k=0;k<R.length&&!no;k+=2)for(let n=R[k];n<=R[k+1];n++)if(!nos.has(n)){no=n;break}}
  s.put('PLAY',p.i,{PGID:nid,TGID:to,POID:id,PJEN:no});record(s,nid,p.team,sit,tr);return[[id,nid]]}
/* moves: [{id,last,to,sit}] or [{id,last,swap}] ; returns the new bytes and where each player's ID went */
function plan(buf,moves,anyWeek){const s=new Save(buf),was=s.bad();const soon=!anyWeek&&portalWeek(s)&&!roomy(s);if(soon&&!tagged(s))throw Error('Players have not decided yet. Advance once more in the game, then save and try again.');if(soon&&moves?.some?.(m=>m.swap!=null))throw Error('Trades are not part of the transfer portal.');if(!anyWeek&&!portalWeek(s))throw Error('The transfer portal is only open during portal week, right after the season.');if([...was].some(x=>/^checksum/.test(x)))throw Error('This save does not pass the game’s own error check, so it was left alone.');
  if(!Array.isArray(moves)||!moves.length||moves.length>30)throw Error('Pick between 1 and 30 moves.');
  const now={},org={},at=i=>now[i]??i;const P0=s.players();for(const m of moves){for(const i of[m.id,m.swap].filter(x=>x!=null))if(!P0[i])throw Error('That player is no longer in the save.');if(P0[m.id].last!==m.last)throw Error('The save changed. Pick your moves again.');
    const pro=[];for(const i of s.each('PPRO'))pro.push(s.get('PPRO',i,'PGID'));if([m.id,m.swap].some(i=>i!=null&&pro.includes(at(i))))throw Error('A player who is deciding whether to stay cannot move yet. Finish that stage in the game first.');
    for(const[f,t]of m.swap!=null?swap(s,at(m.id),at(m.swap)):soon?early(s,at(m.id),m.to):move(s,at(m.id),m.to,m.sit)){const o=org[f]??f;now[o]=t;(org.next??={})[t]=o}Object.assign(org,org.next);delete org.next}
  s.seal();const out=new Save(s.b),worse=[...out.bad()].filter(x=>!was.has(x));if(worse.length)throw Error('The result did not pass the save check ('+worse[0]+'). Nothing was changed.');
  const a=Object.keys(P0).length,b=Object.keys(out.players()).length;if(a!==b||s.b.length!==buf.length)throw Error('The result did not pass the save check. Nothing was changed.');
  return{buf:s.b,ids:now}}
/* ---------- coordinators ---------- */
const COF=['CCID','TGID','COPS','CNID','CFUC','CCWN','CCOL','CTYR'],word=(s,t,i,k)=>{const f=s.T[t].F[k],r=s.row(t,i)+(f.o>>3);return s.b.toString('latin1',r,r+(f.w>>3)).split('\0')[0]};
function staffs(s){for(const k of['COCH','CONT','CSKL','CPRF'])if(!s.T[k])throw Error('This save is missing its coaching records.');const co={},ct={};for(const i of s.each('COCH')){const o={i};for(const k of COF)o[k]=s.get('COCH',i,k);o.last=word(s,'COCH',i,'CLNM');co[o.CCID]=o}
  let open=0;for(const i of s.each('CONT')){const id=s.get('CONT',i,'CCID');if(id===NONE)open++;else ct[id]={i,CNID:s.get('CONT',i,'CNID'),TGID:s.get('CONT',i,'TGID'),COPS:s.get('CONT',i,'COPS'),yrs:s.get('CONT',i,'CCYR')}}return{co,ct,open}}
function badStaff(s){const E=new Set,{co,ct}=staffs(s),J={},N=new Set,sk=new Set,pf=new Set;for(const i of s.each('CSKL'))sk.add(s.get('CSKL',i,'CCID'));for(const i of s.each('CPRF'))pf.add(s.get('CPRF',i,'CCID'));
  let n=0;for(const i of s.each('CONT')){n++;const c=s.get('CONT',i,'CNID');if(N.has(c))E.add('contract twice '+c);N.add(c)}
  for(const id in ct){const k=ct[id],c=co[id];if(!c||c.TGID!==k.TGID||c.COPS!==k.COPS||c.CNID!==k.CNID)E.add('contract '+k.CNID)}
  for(const c of Object.values(co)){if(c.TGID>=1000)continue;const k=c.TGID+':'+c.COPS;if(J[k])E.add('two coaches in one job '+k);J[k]=1;if(!ct[c.CCID])E.add('no contract '+c.CCID);if(!sk.has(c.CCID)||!pf.has(c.CCID))E.add('no coach skills '+c.CCID)}
  for(const k in J){const t=k.split(':')[0];for(const j of[0,1,2])if(!J[t+':'+j])E.add('open job '+t+':'+j)}E.n=n;return E}
/* Swap a coordinator the way the game records its own hires: he takes over the job's contract. If he had a job, yours takes that one. */
function hire(s,job,id){const yr=s.get('SEAI',0,'SEYR'),{co,ct}=staffs(s),me=Object.values(co).find(c=>c.CFUC===1),N=co[id];const O=Object.values(co).find(c=>c.TGID===me.TGID&&c.COPS===job);
  if(!N||N.CFUC||N.COPS!==job||N.TGID===me.TGID)throw Error('That coach cannot take this job.');if(!O||!ct[O.CCID])throw Error('That job is not set up in the save yet. Advance once more in the game, then save.');const a=ct[O.CCID],b=ct[id];if(N.TGID<1000&&!b)throw Error('That coach has no contract in the save, so he was left alone.');
  const was=c=>c.TGID<1000&&(c.CCWN+c.CCOL>0||c.CTYR>0)?{PTID:c.TGID,CLTF:c.TGID,PPID:c.COPS,PCTW:c.CCWN,PCTL:c.CCOL}:{},zero={CCBB:0,CCOL:0,CCWN:0,CCYR:0,COCT:0,CCSW:0,CTYR:0};
  const sign=(c,k)=>{s.put('COCH',c.i,{...was(c),...zero,TGID:k.TGID,CNID:k.CNID,CCFY:yr+Math.max(1,k.yrs),...(c.TGID<1000?{CFRE:3}:{})});s.put('CONT',k.i,{CCID:c.CCID,ROCI:NONE})};
  sign(N,a);if(b)sign(O,b);else s.put('COCH',O.i,{...was(O),TGID:1023,CNID:1023,CCFY:yr,CFRE:4})}
function planStaff(buf,list){const s=new Save(buf);if(!portalWeek(s))throw Error('Coordinators can only be hired in the offseason, right after the season.');const was=s.bad();if([...was].some(x=>/^checksum/.test(x)))throw Error('This save does not pass the game’s own error check, so it was left alone.');
  if(!Array.isArray(list)||!list.length||list.length>2||new Set(list.map(x=>x.job)).size!==list.length||list.some(x=>x.job!==1&&x.job!==2))throw Error('Pick one coach for each job.');
  const {co,open}=staffs(s),me=Object.values(co).find(c=>c.CFUC===1),b0=badStaff(s);if(!me||me.COPS!==0||me.TGID>=1000)throw Error('Only the head coach picks the coordinators.');if(open||b0.size)throw Error('The game is still filling coaching staffs. Advance once more in the game, then save and try again.');
  for(const x of list){if(!co[x.id]||co[x.id].last!==x.last)throw Error('The save changed. Pick your coaches again.');hire(s,x.job,x.id)}
  s.seal();const out=new Save(s.b),b1=badStaff(out),worse=[...out.bad()].filter(x=>!was.has(x)).concat([...b1]);if(worse.length||b1.n!==b0.n||s.b.length!==buf.length)throw Error('The result did not pass the save check ('+(worse[0]||'size')+'). Nothing was changed.');return{buf:s.b}}
/* ---------- files ---------- */
const slot=(root,f)=>path.join(root,path.basename(path.dirname(f)).replace(/[^\w.-]/g,'_'));
const backups=(root,f)=>{const d=slot(root,f);try{return fs.readdirSync(d).filter(n=>/^\d+\.sav$/.test(n)).map(n=>({n,at:+n.slice(0,-4)})).sort((a,b)=>b.at-a.at)}catch{return[]}};
function backup(root,f,buf){const d=slot(root,f);fs.mkdirSync(d,{recursive:true});let t=Date.now();while(fs.existsSync(path.join(d,t+'.sav')))t++;const p=path.join(d,t+'.sav');fs.writeFileSync(p,buf);if(!fs.readFileSync(p).equals(buf))throw Error('The backup could not be made, so nothing was changed.');for(const x of backups(root,f).slice(20))fs.rmSync(path.join(d,x.n))}
function write(f,buf){const t=f+'.phq';try{const h=fs.openSync(t,'w');try{fs.writeFileSync(h,buf);fs.fsyncSync(h)}finally{fs.closeSync(h)}fs.renameSync(t,f)}catch(e){try{fs.rmSync(t,{force:true})}catch{}throw Error('Windows would not let the save be changed. Leave the dynasty in the game, then try again.')}if(!fs.readFileSync(f).equals(buf))throw Error('The save did not write correctly. Restore the backup.')}
const same=(f,m)=>{if(Math.floor(fs.statSync(f).mtimeMs)!==m)throw Error('The game saved again since you picked these. Check your moves and try once more.')};
function apply(root,f,m,moves,make=plan){same(f,m);const old=fs.readFileSync(f),r=make(old,moves);backup(root,f,old);same(f,m);write(f,r.buf);return r.ids}
function restore(root,f,n){if(!backups(root,f).some(x=>x.n===n))throw Error('That backup is gone.');const b=fs.readFileSync(path.join(slot(root,f),n));new Save(b);backup(root,f,fs.readFileSync(f));write(f,b)}
module.exports={Save,plan,planStaff,badStaff,applyStaff:(r,f,m,l)=>apply(r,f,m,l,planStaff),apply,restore,backups};
