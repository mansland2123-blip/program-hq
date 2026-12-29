'use strict';
/* The people: players in the portal, players on their way out, and everyone who ever played for you.
   Ratings, depth, records and moves come from the save. Interest, trust and what they say are Program HQ's own. */
const pkey=(n,st)=>hash(n+'|'+st).toString(36),akey=p=>pkey(p.name,p.st);
const byKey=()=>{if(!W.bk2){W.bk2={};for(const p of Object.values(W.P))W.bk2[akey(p)]??=p}return W.bk2};
/* everyone at a school who plays the position, best first */
const room4=(tid,g)=>{const c=W.rm??={},k=tid+g;if(!c[k]){W.tp??=Object.values(W.P).reduce((a,p)=>((a[p.team]??=[]).push(p),a),{});c[k]=(W.tp[tid]||[]).filter(p=>grp(p.pos)===g).sort((a,b)=>b.ovr-a.ovr)}return c[k]};
const SLOT={QB:1,HB:1,FB:1,WR:3,TE:1,OT:2,OG:2,C:1,DE:2,DT:2,LB:3,CB:2,S:2,K:1,P:1};
const stays=p=>!p.tag&&(W.off&&!W.early||p.yr<3); // after rosters empty, everybody left is coming back
const ahead=(p,tid)=>room4(tid,grp(p.pos)).filter(x=>x!==p&&stays(x)&&x.ovr>=p.ovr).length;
const starts=(p,tid)=>ahead(p,tid)<(SLOT[grp(p.pos)]||1);
const winp=t=>t.TSWI+t.TSLO?t.TSWI/(t.TSWI+t.TSLO):.5;

/* ---------- a player at another school ---------- */
const PWANT={time:'playing time',win:'winning',home:'being closer to home',pro:'getting ready for the next level'};
function fit(p){const c=W.ft??={};if(c[p.id])return c[p.id];const us=W.t,them=W.teams[p.team],g=grp(p.pos),sl=SLOT[g]||1,a=ahead(p,T()),b=ahead(p,p.team),cl=v=>Math.max(4,Math.min(96,Math.round(v)));
  const f={time:cl(a<sl?92-a*4:62-(a-sl)*20),win:cl(50+(winp(us)-winp(them))*42+(us.TROV-them.TROV)*1.6),home:p.st===W.home?90:34,pro:cl(38+(us.TROV-72)*1.9+(us.TROV-them.TROV)*1.1)};
  const pull=cl((b<sl?62:16)+(winp(them)-.5)*34+(p.yr===2&&b<sl?6:0));const ks=p.st===W.home?['time','win','home','pro']:['time','win','pro'],h=hash('tw'+p.name+p.st),w0=b>=sl?'time':ks[h%ks.length],r=ks.filter(k=>k!==w0),w1=r[(h>>>4)%r.length],rest=ks.filter(k=>k!==w0&&k!==w1);
  const base=.46*f[w0]+.26*f[w1]+.28*rest.reduce((s,k)=>s+f[k],0)/rest.length-(pull-38)*.38-(b<sl&&p.ovr>=85?7:0);return c[p.id]={f,pull,w:[w0,w1],a,b,sl,base:Math.min(62,cl(base))}}
const xid=p=>`x:${p.id}:${p.last}`;
const xThread=p=>{const t=thread(xid(p),'target',p.name,'');t.sub=`${p.pos}, ${W.teams[p.team].TDNA}`;if(!t.set){t.set=1;t.rap=40}return t};
const interest=p=>{const t=S.th[xid(p)];return t?.yes?100:Math.max(2,Math.min(97,Math.round(fit(p).base+((t?.rap??40)-40)*.85)))};
const mind=p=>{const t=S.th[xid(p)],i=interest(p);return t?.yes?['Coming','good']:t?.no>2?['Done talking','bad']:i>=68?['Wants in','good']:i>=50?['Listening','']:i>=32?['Unsure','mut']:['Happy where he is','bad']};
const free=()=>!!S.free,willCome=p=>free()||!!S.th[xid(p)]?.yes;
const others=p=>{const g=grp(p.pos),L=(W.need??={})[g]??=Object.values(W.teams).filter(t=>(W.size[t.TGID]||0)>=30&&LOGOID[t.TDNA]).map(t=>[t,room4(t.TGID,g).filter(stays)[0]?.ovr||0]);return L.filter(([t,o])=>o<p.ovr&&t.TGID!==p.team&&t!==W.t&&t.TROV>=W.teams[p.team].TROV-4).map(x=>x[0]).sort((a,b)=>hash(p.name+a.TGID)-hash(p.name+b.TGID)).slice(0,3)};
const STY={brief:['Ok.','Yeah.','Alright.'],hype:['Okay Coach!','For real?','Say less.'],polite:['Thank you, Coach.','I appreciate that.','Yes sir.'],skeptic:['Everybody says that.','I’ve heard that one before.','Ok. Keep going.']};
const sty=p=>VOICE[hash('v'+p.name+p.st)%4];
KIND.target={ref:t=>{const p=W.P[t.id.split(':')[1]];return p&&p.last===t.id.split(':')[2]&&p.team!==T()?p:null},
 over:t=>'He is not at that school anymore.',
 options(t,p){if(!W.off)return[];const F=fit(p),us=W.t.TDNA,th=W.teams[p.team].TDNA,g=GN[grp(p.pos)],top=room4(T(),grp(p.pos)).filter(stays)[0],aa=new Set(Object.keys(W.aa).filter(i=>W.aa[i].some(x=>/^All-America /.test(x)))).size;
  if(t.yes)return[['ready','Tell him what’s next','Paperwork first, then your playbook. Welcome.'],['num','Ask what number he wants','What number are you wearing for us?'],['truth2','Set the tone','Nobody is given anything here. Come ready to work.']];if(t.no>2)return[];
  return[!t.used.intro?['intro','Introduce yourself',`${p.first}, this is ${coachName()}, ${jobWord()} at ${us}. I’d like to talk about your future, if you’re open to it.`]:['feel',`Ask how he feels about ${th}`,`How are you feeling about things at ${th}? Be real with me.`],
   ['time','Pitch playing time',F.a<F.sl?(top?`Our best ${g} coming back is a ${top.ovr}. You’d walk in and play.`:`We don’t have a ${g} coming back. You’d walk in and play.`):`I’ve got ${pl(F.a,g)} ahead of you today. I think you can pass them.`],
   ['win','Pitch winning',W.first||W.fresh?`We’re building something at ${us}. I want you to be a reason it works.`:`We went ${W.W}-${W.L}. Come win games that matter.`],
   p.st===W.home?['home','Pitch coming home',`Your family is close by. They could be at every home game.`]:null,
   ['pro','Pitch development',aa?`We had ${pl(aa,'All-American')} this season. I’ll have the same plan for you.`:`I’ll build a plan around you, and I’ll show it to you before you sign anything.`],
   ['truth','Be honest about the depth chart',F.a<F.sl?`Nobody is handed a job here, but on paper it’s yours to lose.`:`Straight up, you’d be No. ${F.a+1} on the chart today. You’d have to earn it.`],
   F.a>=F.sl||F.a>0?['promise','Promise him the starting job','You come here, you start. You have my word.']:null,
   ['who','Ask who else is calling','Who else is on you right now?'],
   ['come','Ask him to come',`I want you at ${us}, ${p.first}. Are you in?`]].filter(Boolean)},
 reply(t,p,k){const F=fit(p),n=t.used[k]=(t.used[k]||0)+1,sd=t.id+k+n,v=sty(p)[0],o=pick(STY[v],sd),us=W.t.TDNA,th=W.teams[p.team].TDNA,i=interest(p);
  if(k==='ready'||k==='num'||k==='truth2')return[3,{ready:`${o} I already told my family.`,num:pick([`${p.no} if it’s open. If not, I’ll earn it.`,'Whatever’s clean. I’m not picky.'],sd),truth2:'That’s why I picked you.'}[k]];
  if(n>2&&k!=='come')return[-3,pick(['You already told me that, Coach.','We’ve been over this one.'],sd)];
  if(k==='intro')return[6,F.b>=F.sl?pick([`${o} I figured somebody would call. I’m tired of standing there on Saturdays.`,`${o} I’m listening. I’ve got ${pl(F.b,'guy')} ahead of me at ${th}.`],sd):pick([`${o} I start here though. It’d take a lot.`,`${o} I’m good at ${th}, but I’ll hear you out.`],sd)];
  if(k==='feel')return[4,F.b>=F.sl?`${o} Honestly? I love the guys. But I didn’t come here to watch. What I care about is ${PWANT[F.w[0]]}.`:F.pull>60?`${o} I like it. I play, we ${winp(W.teams[p.team])>=.5?'win':'fight'}, my teammates are here. You’d have to give me a reason. Start with ${PWANT[F.w[0]]}.`:`${o} It’s fine. Not great. ${PWANT[F.w[0]][0].toUpperCase()+PWANT[F.w[0]].slice(1)} matters to me and I’m not sure I have it.`];
  if(k==='truth')return[n===1?11:1,F.a<F.sl?`${o} That’s all I want. A real shot.`:`${o} Nobody else has been that honest with me. I respect it.`];
  if(k==='promise'){t.prom='start';return[n===1?18:1,`${o} You’re giving me your word on that? I’m going to remember it.`]}
  if(k==='who'){const L=others(p);return[1,L.length?`${o} ${listy(L.map(x=>x.TDNA))} called too. ${i>=60?'But I like talking to you.':'I haven’t decided anything.'}`:`${o} It’s been quiet. You’re the main one.`]}
  if(k==='come')return KIND.target.ask(t,p,o,n);
  const good=F.f[k]>=60,hit=F.w[0]===k?9:F.w[1]===k?6:2;
  if(!good)return[k===F.w[0]?-4:-1,{time:`${o} But I can count, Coach. ${pl(F.a,'guy')} ahead of me. That’s what I have now.`,win:`${o} We’re ${rec(W.teams[p.team])} here though. Is it really better there?`,pro:`${o} I don’t see that yet. Show me who you’ve sent.`,home:`${o} It’s far, though.`}[k]];
  return[hit,hit>5?`${o} ${pick([`That’s the thing I care about most.`,`That gets my attention.`,`Ok, that’s what I needed to hear.`],sd)}`:`${o} That’s good, but I’m thinking more about ${PWANT[F.w[0]]}.`]},
 ask(t,p,o,n){const i=interest(p),F=fit(p),us=W.t.TDNA;if(!t.msgs.filter(m=>m.me).length||t.msgs.filter(m=>m.me).length<2)return[-3,'Coach, we just started talking. Slow down.'];
  if(i>=68){t.yes=1;return[8,pick([`I’m in. Let me tell the coaches here first, they deserve that. Then send me the paperwork.`,`Yeah. Let’s do it. I’m coming to ${us}.`,`My mom’s going to cry, but yes. I’m in, Coach.`],p.name)]}
  t.no=(t.no||0)+1;if(t.no>2)return[-8,'I’m going to stop you there, Coach. I’m staying. Good luck next season.'];
  return i>=50?[0,`I’m close. I’m still stuck on ${PWANT[F.w[0]]}.`]:[-5,F.pull>60?`I’ve got a good thing here, Coach. It’s a no for now.`:`I’m not there. You haven’t sold me on ${PWANT[F.w[0]]}.`]},
 after(t,p,k){if(k==='come'&&!t.yes)KIND.target.ask(t,p,'',1);if(k==='promise')t.prom='start';t.used[k]=(t.used[k]||0)+1},
 who(t,p){const F=fit(p),i=interest(p);return`You are ${p.name}, ${YR[p.yr].toLowerCase()} ${PWORD[p.pos]||p.pos} at ${W.teams[p.team].TDNA} (${rec(W.teams[p.team])}), ${p.ovr} overall, from ${p.st}. It is transfer portal week and a coach from another school is texting you. ${F.b>=F.sl?`${pl(F.b,'teammate')} at your position are ahead of you.`:'You start at your school.'} At ${W.t.TDNA} ${F.a?`${pl(F.a,'returning player')} would be ahead of you`:'you would be the best at your position'}. You care most about ${PWANT[F.w[0]]}, then ${PWANT[F.w[1]]}. ${others(p).length?`Also calling: ${others(p).map(x=>x.TDNA).join(', ')}.`:''} Texting style: ${sty(p)[1]} Trust in this coach is ${t.rap}/100. ${t.yes?'You have already agreed to transfer to him.':`If he asks you to come right now, your answer is ${i>=68&&t.msgs.filter(m=>m.me).length>1?'yes':i>=50?'not yet, and say what is missing':'no, politely'}. Never agree unless that answer is yes.`} Never discuss money.`}};

/* ---------- your own players, when the portal is on the table ---------- */
function ownTalk(t,p){if(t.q==='newguy')return[['open','Say it’s an open job','It’s a competition. Best player plays, and I’ll tell you to your face either way.'],['yours','Tell him the job is his','You’re my guy. He’s here to push you, not replace you.'],['push2','Challenge him','Then go win it.']];
  if(p.going||p.tag===1)return[['bye','Wish him luck','I get it. Thank you for everything you gave us. My phone is always on.'],['why2','Ask why he’s leaving','Help me understand it. What did we miss?']];
  if(p.tag===3)return[['bye','Thank him','Thank you for everything. You left this place better.'],['next2','Ask what’s next','What’s next for you?']];
  if(!W.off)return null;const n=ahead(p,T());
  return[dayOne()&&!t.used.intro?['intro','Introduce yourself',`${p.first}, it’s ${coachName()}. I’m the new ${jobWord()}. I’m glad you’re here.`]:null,['role','Ask about his role','Are you happy with where you are here?'],['snaps','Ask him to stay and compete','I want you here. Come compete for that job.'],t.told?null:['move','Tell him it’s time to move on',n>=(SLOT[grp(p.pos)]||1)?`I’m not going to lie to you. I’ve got ${pl(n,'player')} ahead of you. I’ll help you find a place where you play.`:'I think a fresh start somewhere else is best for both of us. I’ll help you find it.'],['life','Ask how he’s doing','Forget football for a minute. How are you doing?']].filter(Boolean)}
function ownReply(t,p,k){if(!p||!['open','yours','push2','bye','why2','next2','role','snaps','move'].includes(k))return null;const n=t.used[k]=(t.used[k]||0)+1,sd=t.id+k+n,a=ahead(p,T()),low=a>=(SLOT[grp(p.pos)]||1);
  if(['open','yours','push2'].includes(k))delete t.q;if(k==='yours')t.prom='start';
  if(n>2)return[-2,'I heard you the first time, Coach.'];
  if(k==='move'){t.told=1;if(low)return[4,pick(['I figured. Thank you for telling me yourself. Can you make some calls for me?','I kind of knew. I’d rather hear it from you than read it.'],sd)];bump({locker:-4});return[-14,pick(['Are you serious? I play for you. Ok. I’ll find somewhere that wants me.','Wow. After everything? Alright, Coach.'],sd)]}
  return{open:[4,'That’s fair. That’s all I wanted to hear.'],yours:[9,'Appreciate that, Coach. I’m holding you to it.'],push2:[/Chip|Relentless|Perfectionist/.test(pers(p)[0])?7:-3,/Chip|Relentless|Perfectionist/.test(pers(p)[0])?'Say no more.':'Ok. I guess I know where I stand.'],
   bye:[12,pick(['That means a lot. I’ll be watching every week.','Thank you for everything, Coach. For real.','I didn’t think you’d say that. Thank you.'],sd)],why2:[3,low?`I want to play. That’s it. I had ${pl(a,'guy')} ahead of me and I’m not getting younger.`:'It was hard. I just need something new. It’s not about you.'],next2:[6,pick(['Training, then we’ll see who calls.','Finishing my degree first. My mom made that clear.','Take a week off. Then get back to work.'],sd)],
   role:[2,low?pick(['Honestly, no. I think I can play. I just need somebody to let me.','I’m trying to be patient. It’s hard to watch.'],sd):'I’m good, Coach. I want more, but I’m good.'],snaps:[low?6:3,low?'If it’s a real competition, I’ll stay and fight for it.':'I wasn’t going anywhere.']}[k]}
const ownWho=(t,p)=>p.tag===1?`You have decided to transfer${p.going?` to ${W.teams[p.going]?.TDNA}`:''}. That is final. `:p.tag===3?'Your college career just ended. ':t.q==='newguy'?'The coach just brought in a transfer at your position and you want to know where you stand. ':W.off?`It is transfer portal week. ${ahead(p,T())} returning teammates are ahead of you at your position. `:'';

/* what the portal does to your phone */
function portalInbox(){S.pd??={};const once1=(k,f)=>{if(!S.pd[k]){S.pd[k]=1;f()}};
  if(W.off){for(const p of W.roster.filter(p=>p.tag===1).slice(0,5))once1('g'+akey(p)+W.year,()=>say(plThread(p),pick([`Coach, I wanted to tell you before it’s out there. I’m transferring${p.going?` to ${W.teams[p.going].TDNA}`:''}.`,`This is hard to type. I’m in the portal${p.going?` and I’m going to ${W.teams[p.going].TDNA}`:''}. Thank you for the shot.`],p.name)));
    if(!W.fresh)for(const p of W.roster.filter(p=>p.tag===3).slice(0,3))once1('s'+akey(p)+W.year,()=>say(plThread(p),pick(['That’s it for me, Coach. Turned in my gear today. Thank you.','Walked through the stadium one last time. I’ll miss it.','Can’t believe it’s over. Keep my number.'],p.name)))}
  if(W.played.length>2&&!W.fresh)for(const id in S.th){const t=S.th[id],p=t.kind==='player'&&t.prom==='start'&&ref(t);if(!p||t.kept===W.year)continue;t.kept=W.year;const d=W.depth[p.pos]||[],i=d.indexOf(p);
    if(i>=0&&i<(['WR'].includes(p.pos)?3:['CB','DT'].includes(p.pos)?2:1)){t.rap=Math.min(100,t.rap+10);say(t,'You said I’d start, and you meant it. I won’t forget that.');delete t.prom}
    else{t.rap=Math.max(0,t.rap-22);bump({locker:-6});say(t,'You gave me your word that I’d start. I’m standing on the sideline. What happened?');delete t.prom;S.ev.push({y:W.year,wk:W.last.wk,m:'Locker room',h:`${p.name} was promised a starting job`,b:`${W.played.length} games in, he is not at the top of the depth chart, and people around ${W.t.TDNA} have noticed.`})}}}
/* after a move goes into the save */
function moved1(x,p,old){const us=x.to===T(),g=grp(x.pos);
  if(us&&p){const t=plThread(p);if(old){t.msgs=old.msgs.concat(t.msgs);t.rap=Math.max(old.rap,60);if(old.prom)t.prom=old.prom;delete S.th[old.id]}
    say(t,pick([`Coach, it’s official. I’m done at ${x.f} and I’m coming to ${W.t.TDNA}.`,`Just told them at ${x.f}. I’m all yours, Coach.`,`Paperwork is in. When do I get my playbook?`],x.name));
    const m=room4(T(),g).filter(q=>q!==p&&stays(q)&&!W.moved.some(v=>v.p===q))[0];if(m&&m.ovr<=x.ovr+4){const mt2=plThread(m);mt2.q='newguy';mt2.rap=Math.max(0,mt2.rap-6);say(mt2,pick([`Saw we got ${x.name}. Same position as me. Am I still your guy?`,`So ${x.name} is coming in. Where does that leave me, Coach?`],m.name))}}
  else if(!us){const k=pkey(x.name,x.st),a=S.al[k];if(!a)return;const t=alThread(a);if(x.told){t.rap=Math.min(100,t.rap+6);say(t,`Made it to ${a.at||W.teams[x.to].TDNA}. Thank you for being straight with me and helping me get here.`)}
    else{t.rap=Math.max(0,t.rap-25);bump({locker:-5});say(t,'I found out from my phone, Coach. Not from you. That one stings.');S.ev.push({y:W.year,wk:W.last?.wk||0,m:'Locker room',h:`${x.name} says nobody told him`,b:`Teammates are asking whether they would hear it from the coach first.`})}}}

/* ---------- everyone who played for you ---------- */
const sRow=(p,y)=>{const c=p.car[y],o=c?.o,d=c?.d,k=c?.k,a=[];if(o){if(o.saat)a.push(`${o.sacm}/${o.saat}, ${o.saya.toLocaleString()} yards, ${o.satd} TD, ${o.sain} INT`);if(o.suat)a.push(`${o.suat} rushes, ${o.suya.toLocaleString()} yards, ${o.sutd} TD`);if(o.scca)a.push(`${o.scca} catches, ${o.scya.toLocaleString()} yards, ${o.sctd} TD`)}if(d&&d.sdta+d.sdht)a.push(`${d.sdta+d.sdht} tackles, ${d.slsk+d.slhs/2} sacks, ${d.ssin} INT`);if(k){if(k.skfa)a.push(`${k.skfm}/${k.skfa} field goals, long ${k.skfL}`);if(k.spat)a.push(`${k.spat} punts, ${(k.spya/k.spat).toFixed(1)} average`)}return a.join('. ')};
const snap=(p,o)=>({id:p.id,name:p.name,first:p.first,last:p.last,no:p.no,pos:p.pos,st:p.st,ovr:p.ovr,yr:p.yr,h:p.h,w:p.w,t:W.t.TDNA,tid:T(),y0:o?.y0||W.year,y:W.year,os:{...o?.os,[W.year]:p.ovr},rows:Object.keys(p.car).sort().map(y=>[2013+ +y,sRow(p,y)]).filter(r=>r[1]),line:careerLine(p),hon:[...new Set([...(o?.hon||[]).filter(h=>!/ record: |front-runner$/.test(h)),...honors(p)])],g:o?.g||W.played.length>0&&!W.fresh?1:0});
const alId=a=>'a:'+a.k,alThread=a=>{const t=thread(alId(a),'alum',a.name,'');t.sub=`${a.pos}, ${a.t} ${a.y0===a.y?a.y:a.y0+' to '+a.y}`;return t};
/* where he is today: still in the save somewhere, or done with college football */
const whereNow=a=>{const p=byKey()[a.k];return p&&p.team!==a.tid||p&&p.team!==T()&&W.teams[p.team]?p:null};
const LIFE=[['in a pro training camp',88],['playing professionally overseas',84],['coaching high school football back home',0],['selling insurance and coaching his kid brother’s team',0],['in graduate school',0],['working in construction management',0],['a fifth grade teacher',0],['running his family’s restaurant',0],['on a college strength staff',0],['a firefighter',0],['calling high school games on local radio',0]];
const lifeOf=a=>a.ovr>=90?LIFE[0][0]:a.ovr>=85&&hash(a.k)%2?LIFE[1][0]:LIFE[2+hash('life'+a.k)%9][0];
function grad(o,out){const a=S.al[o.k]={...o,out};const old=S.th[`p:${o.id}:${o.last}`];if(old&&old.kind==='player'){delete S.th[old.id];const nid=alId(a),was=S.th[nid];old.id=nid;old.kind='alum';if(was)old.msgs=was.msgs.concat(old.msgs);delete old.q;S.th[nid]=old;alThread(a)}return a}
function squad(prev){S.al??={};const now={};for(const p of W.roster)now[akey(p)]=p;
  for(const k in S.al)if(now[k]){const a=S.al[k],t=S.th[alId(a)];if(t){delete S.th[t.id];t.id=pid(now[k]);t.kind='player';t.sub=`${now[k].pos}, ${YR[now[k].yr]}`;if(!S.th[t.id])S.th[t.id]=t}delete S.al[k]}
  if(!S.sq&&W.from&&W.first){const o=oldStop();if(o?.ok)for(const p of Object.values(W.P))if(p.team===W.from.TGID&&p.yr>0){const s=snap(p);s.t=W.from.TDNA;s.tid=W.from.TGID;s.hon=W.hAll[p.id]||[];s.k=akey(p);s.g=1;S.al[s.k]=s;s.out=W.year;grad(s,W.year)}}
  if(isAhead(prev)||!S.sq){for(const k in S.sq||{}){const o=S.sq[k];if(!now[k]&&(o.g||S.legs[o.id+':'+o.last]||S.th[`p:${o.id}:${o.last}`]?.msgs.some(m=>m.me)))grad(o,W.year)}
    const q={};for(const k in now)q[k]={...snap(now[k],S.sq?.[k]),k};S.sq=q}
  for(const k in S.legs){const l=S.legs[k];l.k2??=pkey(l.name,l.st);if(l.out&&!now[l.k2]&&!S.al[l.k2])S.al[l.k2]={id:l.id,name:l.name,first:l.name.split(' ')[0],last:l.last,no:l.no,pos:l.pos,st:l.st,ovr:l.ovr,yr:3,t:l.t,tid:l.tid,y0:l.y0,y:l.y,os:{},rows:[],line:l.line,hon:l.hon,g:1,out:l.out,k:l.k2};
    else if(S.al[l.k2])S.al[l.k2].hon=[...new Set([...l.hon,...S.al[l.k2].hon])]}
  const A=Object.values(S.al);if(A.length>500)A.sort((a,b)=>(b.hon.length*9+b.ovr+(S.th[alId(b)]?40:0))-(a.hon.length*9+a.ovr+(S.th[alId(a)]?40:0))).slice(500).forEach(a=>delete S.al[a.k]);
  for(const a of Object.values(S.al)){const p=whereNow(a);a.at=p?W.teams[p.team].TDNA:''}
  const g=W.last;if(g&&!W.fresh&&S.alG!==g.key){S.alG=g.key;const big=g.bowl||Math.abs(g.mar)>=28,L=A.filter(a=>S.al[a.k]&&(a.hon.length||S.th[alId(a)]?.msgs.length)&&a.tid===T());if(big&&L.length){const a=pick(L,g.key);say(alThread(a),g.win?pick([`Watched the whole thing. ${g.us}-${g.them}! I still get chills when we run out, Coach.`,`${g.opp.TDNA} had no chance. Tell the ${GN[grp(a.pos)]}s I said good job.`],g.key):pick(['Tough one. We had a few of those too. You always got us back up.','Head up, Coach. Tell the guys it’s one game.'],g.key))}}}
KIND.alum={ref:t=>S.al[t.id.slice(2)]||null,over:()=>'He is not in your records anymore.',
 options(t,a){const p=whereNow(a),c=W.board.find(r=>!r.to&&r.st===a.st&&r.us>=0),best=a.hon[0];
  return[p?['how',`Ask about ${W.teams[p.team].TDNA}`,`How is it going at ${W.teams[p.team].TDNA}?`]:['catch','Catch up','It’s been too long. What are you up to these days?'],['proud','Tell him you’re proud','I don’t say it enough. I’m proud of you.'],['memory','Bring up the old days',best?`I still tell people about you. ${best.replace(/^(\d{4}) (.*)$/,'$2, $1')}.`:`I was watching some old film. You were on it.`],W.off?null:['speak','Ask him to talk to the team',p?'Send the guys a message for me? They still ask about you.':'Would you come talk to the guys this week? They need to hear from you.'],c?['help',`Ask him to call ${c.name}`,`There’s a kid from ${c.st} I’m after, ${c.name}. Would you give him a call?`]:null,['advice','Ask him for honesty','You played for me. What could I have done better?']].filter(Boolean)},
 reply(t,a,k){const n=t.used[k]=(t.used[k]||0)+1,sd=t.id+k+n+W.year,p=whereNow(a);if(n>3)return[0,'Ha. You’re getting old, Coach. You told me that already.'];
  if(k==='speak'){const y='sp'+W.year;if(S.pd[y])return[1,'I just talked to them! Let them breathe, Coach.'];S.pd[y]=1;bump({locker:6});return[5,pick(['Say the time. I’ll be there.','For you? Done. I know exactly what I’m going to say.'],sd)]}
  if(k==='help'){const c=W.board.find(r=>!r.to&&r.st===a.st&&r.us>=0);if(c){const ct=recThread(c);if(!ct.used.alum){ct.used.alum=1;ct.rap=Math.min(100,ct.rap+7);say(ct,`${a.name} called me. He said you never lied to him. That stuck with me.`)}}return[4,'I’ll call him tonight. I know what he’s going to ask before he asks it.']}
  return{how:p&&[4,starts(p,p.team)?`Good! I’m playing a lot. ${sRow(p,W.yi)?'Look up my numbers.':''} Still miss the old locker room though.`:'It’s alright. Waiting my turn. You taught me how to do that.'],catch:[5,`I’m ${lifeOf(a)}. ${pick(['Knees feel ninety years old. Worth it.','I still wake up at five. That’s your fault.','Life’s good, Coach.'],sd)}`],proud:[8,pick(['Man. You’re going to make me cry at work.','That means more than you know, Coach.'],sd)],memory:[6,pick(['We thought we couldn’t be beat. We were almost right.','I still have the jersey. My mom framed it.','Those were the best days. I didn’t know it then.'],sd)],advice:[4,t.rap>=60?'Nothing. Ok, maybe fewer five a.m. runs.':'Talk to the guys who don’t play. They’re listening harder than anybody.']}[k]||[1,'Good to hear from you, Coach.']},
 who(t,a){const p=whereNow(a);return`You are ${a.name}, a former ${PWORD[a.pos]||a.pos} who played for this coach at ${a.t} (${a.y0===a.y?a.y:a.y0+' to '+a.y}). ${a.line?`Career: ${a.line}.`:''} ${a.hon.length?`Honors: ${a.hon.join('; ')}.`:''} ${p?`You now play at ${W.teams[p.team].TDNA}, ${p.ovr} overall.`:`You are done with college football and now you are ${lifeOf(a)}.`} Trust in this coach is ${t.rap}/100. Do not claim any other pro career or award.`}};

/* ---------- finding anybody ---------- */
const PEO=[['all','Everyone'],['staff','Staff'],['coach','Coaches'],['player','Players'],['rec','Recruits'],['portal','Portal'],['alum','Former players']];
let cf='all',ctq='';
function folk(q,f){q=(q||'').trim().toLowerCase();const hit=s=>q.split(/\s+/).every(w=>s.toLowerCase().includes(w)),out=[],add=(k,L)=>{if(f==='all'||f===k)out.push([k,L.filter(x=>!q||hit(x.n+' '+x.s))])};const C=contacts();
  const co=c=>({n:c.name,s:coSub(c)+(c.t?`, ${c.sw}-${c.sl}`:'')+(c.id===S.mentor?', brought you in':'')+', '+cp(c)[1].toLowerCase(),go:`data-textc="${c.id}"`,pg:`data-c="${c.id}"`,i:c.t?lg(c.t,'mdl'):face(c.name)});
  add('staff',[...C.filter(c=>c.t===W.t).map(co),{n:'Your agent',s:'Career',go:'data-agent="1"',i:face('Your Agent')}]);add('coach',C.filter(c=>c.t!==W.t).map(co));
  if(f==='all'||f==='portal'){const L=Object.values(S.th).filter(t=>t.kind==='target'&&ref(t)).map(ref);add('portal',L.map(p=>({n:p.name,s:`${p.pos}, ${W.teams[p.team].TDNA}, ${mind(p)[0].toLowerCase()}`,go:`data-textx="${p.id}"`,pg:`data-p="${p.id}"`,i:pj(p)})))}
  add('rec',W.board.filter(r=>!gone(r)).map(r=>({n:r.name,s:`${r.stars}-star ${GN[grp(r.pos)]||r.pos}, ${r.st}${isMine(r)?', committed to you':''}`,go:`data-text="${r.id}"`,pg:`data-r="${r.id}"`,i:face(r.name)})));
  add('player',W.roster.map(p=>({n:p.name,s:`${CAP(PWORD[p.pos]||p.pos)}, ${YR[p.yr].toLowerCase()}, ${p.ovr}`,go:`data-textp="${p.id}"`,pg:`data-p="${p.id}"`,i:pj(p)})));
  add('alum',Object.values(S.al).sort((a,b)=>b.hon.length-a.hon.length||b.ovr-a.ovr).map(a=>({n:a.name,s:`${CAP(PWORD[a.pos]||a.pos)}, ${a.t} ${a.y0===a.y?a.y:a.y0+' to '+a.y}${a.at?`, now at ${a.at}`:''}`,go:`data-texta="${a.k}"`,pg:`data-al="${a.k}"`,i:jb(W.teams[a.tid]||W.t,a.no)})));
  return out.filter(g=>g[1].length)}
const crow=x=>`<div class="ct"><button class="ctm" ${x.go}>${x.i}<span><b>${esc(x.n)}</b><small>${esc(x.s)}</small></span></button>${x.pg?`<button class="lk sm" ${x.pg}>Profile</button>`:''}</div>`;
function ctl(){const q=ctq,G=folk(q,cf),cap=cf==='all'&&!q?6:q?40:200,names=Object.fromEntries(PEO);return G.map(([k,L])=>`<div class="cg"><h4>${names[k]} <span class="mut">${L.length}</span></h4>${L.slice(0,cap).map(crow).join('')}${L.length>cap?`<button class="lk sm more" data-cf="${k}">All ${L.length}</button>`:''}</div>`).join('')||`<p class="mut" style="padding:18px">${q?`Nobody in your phone matches “${esc(q)}”.`:'Nobody here yet.'}</p>`}
/* the search box in the top bar covers the whole country */
function gfind(q){q=q.trim().toLowerCase();if(q.length<2)return'';const ws=q.split(/\s+/),hit=s=>{s=s.toLowerCase();return ws.every(w=>s.includes(w))},out=[];
  for(const t of Object.values(W.teams))if(LOGOID[t.TDNA]&&hit(t.TDNA+' '+t.TMNA))out.push([4,`data-tmp="${t.TGID}"`,lg(t),t.TDNA+' '+t.TMNA,rec(t)]);
  for(const c of Object.values(W.coaches))if(!c.me&&hit(c.name))out.push([3,`data-c="${c.id}"`,c.t?lg(c.t):face(c.name),c.name,coSub(c)]);
  for(const p of Object.values(W.P))if(W.teams[p.team]&&hit(p.name))out.push([(p.team===T()?5:0)+p.ovr/100,`data-p="${p.id}"`,pj(p),p.name,`${p.pos}, ${W.teams[p.team].TDNA}, ${p.ovr}`]);
  for(const r of new Set([...W.board,...W.prospects]))if(hit(r.name))out.push([2.5,`data-r="${r.id}"`,face(r.name),r.name,`${r.stars}-star ${r.pos} recruit, ${r.st}`]);
  for(const a of Object.values(S.al))if(hit(a.name)&&!a.at)out.push([4.5,`data-al="${a.k}"`,jb(W.teams[a.tid]||W.t,a.no),a.name,`Played for you at ${a.t}`]);
  return out.sort((a,b)=>b[0]-a[0]).slice(0,9).map(o=>`<button ${o[1]}>${o[2]}<span><b>${esc(o[3])}</b><small>${esc(o[4])}</small></span></button>`).join('')||`<p class="mut">No player, coach, recruit or school matches.</p>`}
document.addEventListener('input',e=>{const i=e.target;if(i.id==='ctq'){ctq=i.value;$('#ctl').innerHTML=ctl();loadLogos()}else if(i.id==='gq'){$('#gr').innerHTML=gfind(i.value);loadLogos()}else if(i.id==='lgq'){lq=i.value;$('#alist').innerHTML=alist()}});
const gshut=()=>{const g=$('#gr');if(g){g.innerHTML='';const q=$('#gq');q.value='';q.blur()}};
document.addEventListener('click',e=>{const b=e.target.closest('button'),d=b?.dataset;if($('#gr')?.innerHTML&&(!e.target.closest('.gs')||b))gshut();if(!d)return;
  if(d.textx){const p=W.P[d.textx];if(p)go('msg',{k:'t',id:xThread(p).id})}else if(d.texta){const a=S.al[d.texta];if(a)go('msg',{k:'t',id:alThread(a).id})}else if(d.al)go('legends',{k:'a',id:d.al});else if(d.cf){cf=d.cf;mt='contacts';render()}else if(d.tmp)go('nation',{k:'tm',id:+d.tmp})});
document.addEventListener('keydown',e=>{if(e.target.id==='gq'){if(e.key==='Enter')$('#gr button')?.click();else if(e.key==='Escape')gshut();else if(e.key==='ArrowDown')$('#gr button')?.focus()}else if(e.key==='k'&&e.ctrlKey){e.preventDefault();$('#gq')?.focus()}});
