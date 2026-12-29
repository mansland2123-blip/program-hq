'use strict';
/* Every class you sign, how you got each player, and what became of him.
   Stars, ranks, commitments, ratings and depth come from the save. Expectations are Program HQ's projection, saved the day he committed. */
let cy=null;
const ckey=()=>W.year+':'+T();
function track(){S.cls??={};const k=ckey(),C=S.cls[k]??={y:W.year,t:T(),n:W.t.TDNA,p:{}};
  for(const r of W.board){const id=pkey(r.name,r.st),mine=isMine(r),t=S.th[rid(r)],top=r.sch.filter(s=>s.t!==W.t).slice(0,3).map(s=>s.t.TDNA);let e=C.p[id];
    if(!e){const J=rRoad(r);e=C.p[id]={n:r.name,f:r.first,l:r.last,st:r.st,pos:r.pos,s:r.stars,rk:r.rk,prk:r.prk,w0:W.wkn,u0:r.us,road:Object.fromEntries(J.map(j=>[j.y,[j.lo,j.mid,j.hi]]))};if(mine){e.pre=1;if(W.fresh)e.inh=1}}
    if(!mine&&!r.to){e.sch=top;e.u=r.us;if(r.pts)e.pts=Math.max(e.pts||0,r.pts);delete e.cw;delete e.to}
    e.rk=r.rk;e.prk=r.prk;e.s=r.stars;if(t){e.rap=t.rap;e.tx=t.msgs.filter(m=>m.me).length}
    if(r.to){if(e.to!==r.to.TDNA){e.to=r.to.TDNA;e.cw=W.wkn}e.me=mine?1:0;if(!e.sch)e.sch=top}else e.me=0}
  // once a class is in the books, only keep the ones you signed and the ones you lost
  for(const q in S.cls)if(S.cls[q].y<W.year){for(const i in S.cls[q].p){const e=S.cls[q].p[i];if(!e.me&&!(e.to&&(e.tx||e.u0>=0&&e.u0<4)))delete S.cls[q].p[i]}if(!Object.keys(S.cls[q].p).length)delete S.cls[q]}}
const clsOf=p=>{const k=akey(p);let hit=null;for(const q in S.cls||{}){const e=S.cls[q].p[k];if(e?.me)hit={e,c:S.cls[q]}}return hit};
const nth=n=>['1st','2nd','3rd'][n]||n+1+'th';
function how(e,c){if(e.inh)return`Committed to ${c.n} before you got the job. You kept him.`;if(e.pre)return'Already committed when Program HQ first saw him.';
  const a=[];a.push(e.u0<0?'You were not on his list at first.':e.u0===0?'You led for him from the start.':`You started ${nth(e.u0)} on his list.`);if(e.sch?.length)a.push(`${e.me?'Beat out':'Also in it:'} ${listy(e.sch)}.`);if(e.tx)a.push(`${pl(e.tx,'text')} from you.`);if(e.cw!=null)a.push(`${e.me?'Committed':'Chose '+e.to} in week ${e.cw}.`);return a.join(' ')}
function nowOf(id,e,c){const p=byKey()[id];if(p){const g=grp(p.pos),mine=p.team===T(),i=room4(p.team,g).indexOf(p),r=e.road[p.yr]||e.road[3],v=!r?['','']:p.ovr>=r[2]&&r[2]>r[1]?['Better than you hoped','good']:p.ovr>=r[1]?['Ahead of schedule','good']:p.ovr>=r[0]?['On track','']:['Behind','bad'];return{p,o:p.ovr,st:i<(SLOT[g]||1),v,t:`${mine?'':'Now at '+W.teams[p.team].TDNA+'. '}${i<(SLOT[g]||1)?'Starts':nth(i)+' '+GN[g]}, ${p.rs?'redshirt ':''}${YR[p.yr].toLowerCase()}`,x:r}}
  const a=S.al?.[id];if(a)return{a,o:a.ovr,v:a.hon.length?[pl(a.hon.length,'honor'),'good']:['Finished',''],t:`Last played for you in ${a.y}`};
  return{v:['',''],t:c.y===W.year?'Arrives next season':'No longer in the game',wait:c.y===W.year}}
function pastClasses(){const L=Object.values(S.cls||{}).sort((a,b)=>b.y-a.y);if(!L.length)return'<p class="mut">Your classes show up here once you have recruits on your board.</p>';
  const c=L.find(x=>x.y+':'+x.t===cy)||L[0],E=Object.entries(c.p),X=E.filter(x=>x[1].me).map(([i,e])=>[i,e,nowOf(i,e,c)]).sort((a,b)=>(b[2].o||0)-(a[2].o||0)||a[1].rk-b[1].rk),lost=E.filter(([,e])=>!e.me&&e.to).map(([i,e])=>[i,e,nowOf(i,e,c)]).sort((a,b)=>(b[2].o||0)-(a[2].o||0)||a[1].rk-b[1].rk),here=X.filter(x=>x[2].p?.team===T()),up=X.filter(x=>x[2].v[1]==='good').length,avg=X.length?X.reduce((s,x)=>s+x[1].s,0)/X.length:0;
  const who=(i,e,n)=>`<span class="pr">${n.p?pj(n.p):n.a?jb(W.teams[n.a.tid]||W.t,n.a.no):face(e.n)}<span>${n.p?plink(n.p):n.a?`<button class="lk" data-al="${i}">${esc(e.n)}</button>`:`<b>${esc(e.n)}</b>`}<small>${CAP(GN[grp(e.pos)]||e.pos)}, ${esc(e.st)}</small></span></span>`;
  const row=([i,e,n])=>`<tr><td>${who(i,e,n)}</td><td>${stars(e.s)}<br><span class="sm mut">No. ${e.rk}</span></td><td class="hw">${esc(how(e,c))}</td><td>${esc(n.t)}</td><td class="n">${n.o?`<b class="bn">${n.o}</b>`:''}</td><td class="${n.v[1]}" ${n.x?tip(`Expected about ${n.x[1]} by now, between ${n.x[0]} and ${n.x[2]}`):''}>${n.v[0]}</td></tr>`;
  const tb=a=>`<div class="scroll"><table><tr><th>Player</th><th>Rated</th><th>How it went</th><th>Now</th><th class="n">Overall</th><th>Against expectations</th></tr>${a.map(row).join('')}</table></div>`;
  return(L.length>1?`<div class="pills">${L.map(x=>`<button data-cy="${x.y}:${x.t}" aria-pressed="${x===c}">${x.y}${x.n!==W.t.TDNA?', '+esc(x.n):''}</button>`).join('')}</div>`:'')
  +`<div class="recap"><div><b>${X.length}</b><span>signed or committed</span></div><div><b>${avg.toFixed(1)}</b><span>average stars</span></div><div><b>${here.filter(x=>x[2].st).length}</b><span>starting for you now</span></div><div><b>${up}</b><span>beating expectations</span></div></div>`
  +sect(`The ${c.y} class`,c.y===W.year?'Still being put together. Their story gets filled in as they play.':'How you got them, and what they turned into.',X.length?tb(X):'<p class="mut">Nobody has committed yet.</p>')+(lost.length?sect('The ones who got away','You were after them and they picked somebody else.',tb(lost)):'')
  +'<p class="sm mut note">Tracking starts with the class on your board when you first use this version, so older players will not have a recruiting story. Expectations are Program HQ’s projection from the day he was first seen.</p>'}
function storyOf(p){const h=clsOf(p);if(!h)return'';const{e,c}=h,n=nowOf(akey(p),e,c);return sect('How he got here',`${e.s}-star, No. ${e.rk} in the ${c.y} class.`,`<p>${esc(how(e,c))}</p>${n.x?`<p>${n.v[0]?`<b class="${n.v[1]}">${n.v[0]}.</b> `:''}He was expected to be around ${n.x[1]} by this point. He is ${p.ovr}.</p>`:''}`)}
document.addEventListener('click',e=>{const d=e.target.closest('button')?.dataset;if(d?.cy){cy=d.cy;render(1)}});
