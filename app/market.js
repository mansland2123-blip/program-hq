'use strict';
/* ---------- transfer portal screen ---------- */
const RNG=[['all','Any rating'],['o90','90 and up'],['o80','80 and up'],['o70','70 and up'],['b80','80 to 89'],['b70','70 to 79'],['b60','60 to 69'],['u80','80 and below'],['u70','70 and below'],['u60','60 and below']],inR=(o,r)=>{const n=+r.slice(1);return r==='all'||(r[0]==='o'?o>=n:r[0]==='u'?o<=n:o>=n&&o<n+10)},SRT={hi:['Best first',(a,b)=>b.ovr-a.ovr],lo:['Lowest first',(a,b)=>a.ovr-b.ovr],sp:['Fastest first',(a,b)=>b.spd-a.spd||b.ovr-a.ovr],yo:['Youngest first',(a,b)=>a.yr-b.yr||b.ovr-a.ovr]};
let pf={g:'all',r:'all',s:'hi',n:60,y:'all',q:''},moves=[],pm='in';
const spots=t=>W.spots[t]??70,teamList=()=>Object.values(W.teams).filter(t=>W.size[t.TGID]>=30).sort((a,b)=>a.TDNA.localeCompare(b.TDNA));
const fixMoves=()=>{if(!W.off){moves=[];if(pm==='out')pm='in'}moves=moves.filter(m=>W.P[m.id]?.last===m.last&&(m.swap==null||W.P[m.swap]?.last===m.sl))};
const inn=()=>moves.filter(m=>W.P[m.id].team!==T()),outt=()=>moves.filter(m=>W.P[m.id].team===T());
const room=()=>spots(T())+outt().length-inn().filter(m=>m.swap==null).length;
const tline=p=>`${W.teams[p.team]?.TDNA||''} ${p.pos}, ${p.rs?'RS ':''}${YR[p.yr]}, ${p.ovr}`;
const seasonLine=p=>{const y=Object.keys(p.car).sort().at(-1),o=p.car[y]?.o;if(!o)return'';return o.saya>300?`${o.saya.toLocaleString()} pass yds, ${o.satd} TD`:o.suya>200?`${o.suya.toLocaleString()} rush yds, ${o.sutd} TD`:o.scya>100?`${o.scca} catches, ${o.scya.toLocaleString()} yds`:''};
const sel=(id,a,v,l)=>`<select class="fld" id="${id}" aria-label="${l}" style="flex:0 1 auto;width:auto;max-width:100%">${a.map(([k,n])=>`<option value="${k}" ${String(k)===String(v)?'selected':''}>${esc(String(n))}</option>`).join('')}</select>`;
function moveCard(m,i){const p=W.P[m.id],ours=p.team===T();const mates=W.roster.filter(x=>x.pos===p.pos&&!W.pro.has(x.id)&&!moves.some(o=>o!==m&&(o.id===x.id||o.swap===x.id))).sort((a,b)=>a.ovr-b.ovr);
  return`<div style="border-top:1px solid var(--ln);padding:12px 0"><div style="display:flex;gap:10px;align-items:baseline"><b style="flex:1">${esc(p.name)}</b><button class="lk sm" data-mvx="${i}">Remove</button></div><div class="sm mut" style="margin-bottom:8px">${esc(tline(p))}, ${ours?'leaving':'joining'}</div>
   ${ours?sel('mt-'+i,[['','Choose his new school'],...teamList().filter(t=>t.TGID!==T()&&spots(t.TGID)>0).map(t=>[t.TGID,t.TDNA])],m.to??'','New school'):m.trade?sel('ms-'+i,[['','Who goes back?'],...mates.map(x=>[x.id,`${x.name}, ${x.ovr}`])],m.swap??'','Who goes back'):''}
   ${m.trade||W.early?'':`<label class="sm" style="font-weight:400;margin:8px 0 0"><input type="checkbox" id="sit-${i}" ${m.sit?'checked':''}> Sits out next season</label>`}</div>`}
const ready=()=>W.off&&moves.length&&moves.every(m=>m.trade?m.swap!=null:m.to!=null)&&room()>=0;
const did=x=>{const p=Object.values(W.P).find(p=>p.name===x.name&&p.st===x.st&&p.team===x.to);return p?'<span class="good">In the save</span>':x.y<W.year?'<span class="mut">Past season</span>':'<span class="bad">Not in this save</span>'};
const veil=h=>{$('#modal').innerHTML=`<div class="veil" role="dialog" aria-modal="true"><div class="card">${h}</div></div>`;$('#modal button')?.focus()},shut=()=>{$('#modal').innerHTML=''};
async function loadBk(){const w=W;if(cur&&!cur.starter){w.bk=await HQ.backups(cur.path).catch(()=>[]);if(tab==='portal'&&w===W)render()}}
const HOLD='Save your dynasty in NCAA 14 and go back to the game’s main menu first. If you stay in the dynasty, the next save in the game wipes this out.';
Object.assign(ACT,{shut,free(){S.free=!S.free;moves=moves.filter(m=>W.P[m.id].team===T()||willCome(W.P[m.id]));persist();render()},pmore(){pf.n+=100;render()},
 moveask(){if(!ready())return;veil(`<h2 style="font-size:32px;margin-bottom:10px">Apply ${pl(moves.length,'move')}?</h2><ul style="padding-left:18px">${moves.map(m=>{const p=W.P[m.id];return`<li>${esc(p.name)}: ${esc(W.teams[p.team].TDNA)} to ${esc(m.trade?W.t.TDNA:W.teams[m.to].TDNA)}${m.trade?`, for ${esc(W.P[m.swap].name)}`:m.sit?', sits out next season':''}</li>`}).join('')}</ul><p>${HOLD}</p><p class="mut">This changes your save. A backup is made first.</p><div class="row" style="margin:0"><button class="btn go" data-act="movego">I’m at the main menu, apply</button><button class="btn" data-act="shut">Cancel</button></div>`)},
 async movego(){shut();const list=moves.map(m=>({id:m.id,last:m.last,...(m.trade?{swap:m.swap}:{to:m.to,sit:!!m.sit})})),info=moves.flatMap(m=>{const p=W.P[m.id],o=m.trade?W.P[m.swap]:null,r=(x,to)=>({id:x.id,last:x.last,name:x.name,first:x.first,st:x.st,pos:x.pos,ovr:x.ovr,from:x.team,f:W.teams[x.team].TDNA,to,sit:!!m.sit,y:W.year,told:!!S.th[pid(x)]?.told});return o?[r(p,T()),r(o,p.team)]:[r(p,m.to)]});
  if(busy)return toast('One moment, the save is loading. Try again.');busy=true;let r;try{r=await HQ.transfer(cur.path,cur.m,list)}catch(e){r={ok:false,msg:e.message}}
  if(!r.ok){busy=false;toast(r.msg);render();return}
  const s0=S,talks=Object.fromEntries(info.map(x=>[x.name+x.st,S.th[`x:${x.id}:${x.last}`]]));for(const x of info){const a=`p:${x.id}:${x.last}`,n=r.ids[x.id],b=`p:${n}:${x.last}`;x.nid=n;if(a!==b){const t=S.th[a];if(t){delete S.th[a];t.id=b;S.th[b]=t}for(const k of S.bm)if(k.id===a){k.id=b;k.ref=n}}}
  persist();moves=[];try{INFO=await HQ.info();const s=INFO.saves.find(x=>x.path===cur.path)||{...cur,m:r.m};await openSave(s,true)}catch(e){toast(e.message)}busy=false;
  if(S===s0||S){S.tx??=[];const wk=W.last?.wk||0;for(const x of info){S.tx.push({name:x.name,st:x.st,to:x.to,f:x.f,y:x.y});const us=x.to===T(),p=W.P[x.nid],role=PWORD[x.pos]||x.pos;
    S.ev.push({y:W.year,wk,m:'Transfers',h:us?`${x.name} transfers to ${W.t.TDNA}`:`${x.name} leaves for ${W.teams[x.to].TDNA}`,b:us?`The ${x.ovr}-rated ${role} comes over from ${x.f}${x.sit?' and will sit out a season':''}.`:`The ${x.ovr}-rated ${role} is moving on from ${x.f}.`});
    moved1(x,p,talks[x.name+x.st])}
   persist()}pm='log';await loadBk();render(1);toast('Done. Load the dynasty in NCAA 14 to see it.')},
 async bkgo(){const n=bkPick;shut();if(busy)return;busy=true;const r=await HQ.restore(cur.path,n);try{if(r.ok){INFO=await HQ.info();const s=INFO.saves.find(x=>x.path===cur.path);if(s)await openSave(s,true)}}catch(e){toast(e.message)}busy=false;await loadBk();render();toast(r.ok?'Backup restored. Load the dynasty in NCAA 14.':r.msg)}});
let bkPick=null;
document.addEventListener('click',e=>{const d=e.target.closest('button')?.dataset;if(!d)return;
  if(d.tab==='portal'){loadBk()}else if(d.pmode){pm=d.pmode;pf.q='';pf.n=60;render(1);if(pm==='log')loadBk()}
  else if(d.mv){const p=W.P[d.mv],trade=false;if(!W.off||p.team!==T()&&!willCome(p))return;moves.push({id:p.id,last:p.last,trade,to:p.team===T()?null:T(),sit:false,swap:null});render()}
  else if(d.mvx!=null){moves.splice(+d.mvx,1);render()}
  else if(d.bk){bkPick=d.bk;const b=W.bk.find(x=>x.n===d.bk);veil(`<h2 style="font-size:32px;margin-bottom:10px">Restore this backup?</h2><p>Your dynasty goes back to how it was on ${esc(new Date(b.at).toLocaleString())}. Anything you played after that is undone.</p><p>${HOLD}</p><div class="row" style="margin:0"><button class="btn go" data-act="bkgo">Restore backup</button><button class="btn" data-act="shut">Cancel</button></div>`)}});
document.addEventListener('change',e=>{const i=e.target.id||'',v=e.target.value,k=+i.split('-')[1];if(i==='pf-g')pf.g=v;else if(i==='pf-y')pf.y=v;else if(i==='pf-r')pf.r=v;else if(i==='pf-s')pf.s=v;else if(/^mt-/.test(i))moves[k].to=v===''?null:+v;else if(/^ms-/.test(i)){moves[k].swap=v===''?null:+v;moves[k].sl=W.P[v]?.last}else if(/^sit-/.test(i))moves[k].sit=e.target.checked;else return;if(/^pf-/.test(i))pf.n=60;render()});
document.addEventListener('submit',e=>{if(e.target.dataset.form==='pq'){pf.q=e.target.elements.t.value.trim();pf.n=60;render()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#modal [data-act=shut]'))shut()});
