'use strict';
/* Texting coaches and showing interest in schools, from the player's side.
   Depth charts, ratings, records and stats come from the save. What coaches say, how much a school wants
   the player and who hears about it are RTG HQ's own. Nothing here changes the save. */
RNAV.splice(2,0,['msg','Messages'],['schools','Schools']);I.schools='M3 9l9-5 9 5-9 5zM7 11.5V16c3 2.5 7 2.5 10 0v-4.5M21 9v6';
const wkKey=()=>(W.me.hs?'hs':'')+W.year+'-'+W.wkn,openSeason=()=>W.me.off||W.me.hs; // schools can only recruit a college player once the season is over
const hcOf=id=>Object.values(W.coaches).find(c=>c.t?.TGID===id&&c.role==='HC');
const myStaff=()=>W.staff.filter(c=>c.role==='HC'||c.role===(kind()==='df'?'DC':'OC')).sort((a,b)=>(b.role==='HC')-(a.role==='HC'));
const wasT=()=>W.me.moved?W.teams[Math.floor(W.me.was/70)]:null,oldHC=()=>wasT()&&wasT()!==W.t?hcOf(wasT().TGID):null;
const side2=c=>c.hs||c.t===W.t?'mine':c===oldHC()?'old':'away';

/* ---------- how a school lines up with him: next year's depth chart, from the save ---------- */
const NEED={WR:3,CB:2,DT:2};
function fit(t){const p=me(),at=W.bestOf(t.TGID).filter(x=>x.pos===p.pos&&x.id!==p.id),back=at.filter(x=>x.yr<3),n=NEED[p.pos]||1,bar=back[n-1]||null,better=back.filter(x=>x.ovr>=p.ovr).length;
  const gap=bar?p.ovr-bar.ovr:12,th=S.th[kid(hcOf(t.TGID)||{id:'x',last:'x'})],r=statRank(),hot=r&&r<=10?12:r&&r<=30?5:0;
  const real=W.me.sch?.find(x=>x.t===t);if(W.me.hs){const v=real?Math.min(96,46+real.s/20):p.ovr<50?20:Math.round(30+(p.ovr-t.TROV)*1.6);
    return{back,bar,better,n,real,want:Math.max(3,Math.min(96,Math.round(v+((th?.rap??55)-55)*.3))),spot:back.length?`${pl(back.length,GN[grp(p.pos)]||'player')} due back`:'Wide open'}}
  const want=Math.max(3,Math.min(98,Math.round(52+gap*3.4-Math.max(0,t.TROV-80)*1.3+hot+((th?.rap??55)-55)*.4+((S.likes||[]).includes(t.TGID)?4:0))));
  return{back,bar,better,n,want,spot:better<n?(gap>=5?'You would start':'You would compete to start'):`You would sit behind ${pl(better,'player')}`}}
const statRank=()=>natRank({qb:'saya',rb:'suya',wr:'scya'}[kind()]||'')||0;
const wantWord=n=>n<30?'Not looking':n<55?'Keeping an eye on you':n<78?'Interested':'Wants you';
let FBS=null;const schoolList=()=>FBS?.w===W?FBS.l:(FBS={w:W,l:Object.values(W.teams).filter(t=>t!==W.t&&W.size[t.TGID]>=30&&W.confs[t.CGID]&&!/^(Generic|High School)$/.test(W.confs[t.CGID])&&hcOf(t.TGID))}).l;

/* ---------- what he can say ---------- */
const lastMine=()=>myGames().at(-1);
const dynOpt=options;options=t=>{if(!W.me)return dynOpt(t);const c=ref(t);return c?rtgOptions(c):[]};
function rtgOptions(c){const p=me(),us=W.t.TDNA,g=lastMine(),n=W.next,s=side2(c),x=c.t&&c.t!==W.t?fit(c.t):null;
  if(s==='mine')return[
    S.rum&&S.rum.y===W.year&&!S.rum.ok&&c.role==='HC'?['sorry','Clear the air',`Coach, about ${S.rum.n}. I should have come to you first.`]:null,
    ['role','Ask where you stand',starts()?'Coach, where do I stand with you right now?':'Coach, what do I have to do to get on the field more?'],
    g?['game','Ask about your last game',`Did you get a chance to watch my tape from ${g.opp.TDNA}?`]:null,
    n?['next',`Ask about ${n.opp.TDNA}`,`What should I be looking for against ${n.opp.TDNA}?`]:null,
    ['better','Ask what to work on','What’s the one thing you want me to get better at?'],
    ['life','Just talk','How’s your week going, Coach?'],
    ['thanks','Say thanks','Just wanted to say thanks for believing in me.']].filter(Boolean);
  if(s==='old')return[['check','Check in',`Hey Coach. Just checking on you and the guys at ${c.t.TDNA}.`],['thanks','Say thanks',`Thank you for everything at ${c.t.TDNA}. I mean it.`],['why','Explain why you left','I never really told you why I left. It wasn’t about you.']];
  if(!c.t)return[['check','Check in','Hey Coach, hope you’re doing all right.']];
  if(!openSeason())return[['hi','Introduce yourself',`Hi Coach ${c.last}, this is ${p.name}, ${PWORD[p.pos]||p.pos} at ${us}. I like what you’re doing at ${c.t.TDNA}.`],['watch','Ask if they’ve seen you play','Have you all seen any of my games this year?'],['after','Ask to talk after the season','Would you be open to talking once the season is over?']];
  return[['hi','Introduce yourself',`Hi Coach ${c.last}, this is ${p.name}, ${PWORD[p.pos]||p.pos} at ${us}. I’m interested in ${c.t.TDNA}.`],['spot','Ask about playing time','If I came there, where would I be on the depth chart?'],['win','Ask about winning',`Where is ${c.t.TDNA} headed next season?`],['why','Ask why they want you','Why do you think I’d fit there?'],['visit','Ask about a visit','Could I come see campus?'],['offer','Ask if they have a spot','Straight up, Coach. Do you have a spot for me?']]}
const dynGuess=guess;guess=(t,txt)=>{if(!W.me)return dynGuess(t,txt);const c=ref(t);if(!c)return null;const s=txt.toLowerCase(),has=rtgOptions(c).map(o=>o[0]);
  for(const[k,r]of[['sorry',/sorry|apolog|rumou?r|clear the air/],['offer',/offer|spot for me|scholarship/],['visit',/visit|campus|come see/],['after',/after the season|off ?season|later/],['why',/why/],['game',/game|tape|film|last week|how did i/],['next',/next|this week|scout|prepare|look(ing)? for/],['better',/better|work on|improve|practice/],['role',/play(ing)? time|snaps|start|depth|stand|bench|role/],['spot',/play(ing)? time|snaps|start|depth|role/],['win',/win|champion|title|headed/],['watch',/seen|watch/],['thanks',/thank|appreciate|grateful/]])if(has.includes(k)&&r.test(s))return k;
  return has.find(k=>['life','check','hi'].includes(k))||has[0]};

/* ---------- what they say back ---------- */
const UP=['Love that. ','Good question. ','Ha! ','Short version. ','Let’s go! ',''],DOWN=['Keep your head up. ','Let’s slow it down. ','Well, I’ve seen worse. ','I watched it twice. ','We’re going to fix it! ','I’ll be straight with you. '];
const RTN={PTHA:'throwing accuracy',PTHP:'arm strength',PAWR:'awareness',PCAR:'ball security',PBTK:'breaking tackles',PCTH:'catching',PACC:'acceleration',PAGI:'agility',PPBK:'pass blocking',PRBK:'run blocking',PSTR:'strength',PTAK:'tackling',PKAC:'kicking accuracy',PKPR:'leg strength'};
const RTK={qb:['PTHA','PTHP','PAWR','PAGI'],rb:['PCAR','PBTK','PAWR','PAGI'],wr:['PCTH','PAWR','PACC','PAGI'],ol:['PPBK','PRBK','PSTR','PAWR'],st:['PKAC','PKPR'],df:['PTAK','PAWR','PSTR','PACC']};
const weak=()=>RTK[kind()].map(k=>[RTN[k],W.me.rt[k]]).filter(x=>x[1]>10).sort((a,b)=>a[1]-b[1])[0];
const dynReply=reply;reply=(t,k)=>W.me?rtgReply(t,ref(t),k):dynReply(t,k);
function rtgReply(t,c,k){const u=k+'@'+wkKey(),i=cpi(c),s=side2(c);if(t.used[u])return[0,cv(c,'repeat')];t.used[u]=1;const up=UP[i],dn=DOWN[i],p=me();
  if(s==='mine')return mineSays(c,k,up,dn,p);
  if(s==='old')return{check:()=>[4,`${up}We’re ${rec(c.t)}. The guys still ask about you. How’s ${W.t.TDNA}?`],thanks:()=>[6,'You earned everything you got here. Go be great. I’ll be watching.'],why:()=>[5,'I appreciate you telling me. I didn’t love it, but I get it. No hard feelings.']}[k]();
  if(!c.t)return[3,'Doing fine. Looking for the next one. Appreciate you checking on me.'];
  const f=fit(c.t),T2=c.t.TDNA,g=lastMine(),ln=g&&say1(g),bar=f.bar;
  if(!openSeason())return{
    hi:()=>[f.want>=55?5:2,f.want>=55?`${up}I know who you are. I can’t talk about ${T2} with you while the season is going. Finish what you started.`:'Appreciate the note. You know I can’t get into anything during the season. Good luck the rest of the way.'],
    watch:()=>[f.want>=55?5:1,ln&&f.want>=30?`Everybody saw ${ln} against ${g.opp.TDNA}. That’s all I can say right now.`:'We watch everybody. That’s all I can say during the season.'],
    after:()=>{if(f.want<30)return[0,'We’re pretty set at your position. I don’t want to waste your time.'];(S.later??={})[c.t.TGID]=W.year;return[6,'When the season’s over, my phone is on. Not before.']}}[k]();
  return{
    hi:()=>[5,f.want>=55?`${up}Glad you reached out. We’ve got you on our list.`:`Good to hear from you. I’ll be honest, ${f.better>=f.n?`we’re deep at ${GN[grp(p.pos)]||'your spot'}`:'we’re still sorting out what we need'}.`],
    spot:()=>W.me.hs?[4,f.back.length?`We have ${listy(f.back.slice(0,2).map(x=>x.name))} due back. Nobody gets a spot handed to them here, but nobody gets held back either.`:'The room is wide open. Whoever is best plays.']:f.better<f.n?[5,bar?`${bar.name} is back, and ${bar.ovr<p.ovr?'you’re better right now':'it would be close'}. ${f.spot}.`:`Nobody at your position is coming back. ${f.spot}.`]:[1,`${bar.name} is back and I like ${bar.last} a lot. ${f.spot} to begin with.`],
    win:()=>rec(c.t)==='0-0'?[3,`${up}We have a chance to be really good, and I think you’d make us better.`]:[3,`We went ${rec(c.t)}${c.t.TCRK>0&&c.t.TCRK<=25?` and we’re No. ${c.t.TCRK}`:''}. ${c.t.TSWI>=9?'Come help us finish it.':'I’d rather have people who want to build it than people who show up after.'}`],
    why:()=>[4,W.me.hs&&!ln?`${up}Because my staff keeps bringing up your name.`:ln?`${ln} against ${g.opp.TDNA}. I don’t need a long speech after that.`:`Because of what I see when I watch you. ${up}`.trim()],
    visit:()=>f.want>=45?(((S.vis??={})[c.t.TGID]=W.year),[8,`Come see us. Bring your family. I want you to meet the ${GN[grp(p.pos)]||'position'} room.`]):[0,'Let me see where we are with numbers first.'],
    offer:()=>W.me.hs?(f.want>=62?[7,g?'We want you here. Keep playing the way you’re playing and keep your grades up.':'We want you here. Go have a great season and keep your grades up.']:f.want>=45?[2,'You’re on our board. I want to see more of your season first.']:[-1,'Not right now. Send me your film in a few weeks and I’ll watch it myself.']):f.want>=62?(((S.offers??={})[c.t.TGID]=W.year),[9,`Yes. There’s a spot at ${T2} with your name on it.`]):f.want>=45?[2,'Not yet. You’re close. Give me a little time.']:[-2,'Not right now, and I’d rather tell you than string you along.']}[k]()}
function mineSays(c,k,up,dn,p){const g=lastMine(),gr=g?grade(g):null,n=W.next,D=W.depth[p.pos]||[],ahead=D[spot()-2],beh=D[spot()],ln=g&&say1(g),tr=W.me.trust,hc=c.role==='HC';
  return{
    sorry:()=>{S.rum.ok=1;bump({admin:9,locker:3});return[8,'I’m glad you said something. We’re good. Next time, my door first.']},
    role:()=>starts()?[4,`${up}You’re my starter.${tr>=1000?' You have all the trust I can give.':tr!=null&&tr<400?' But I need to see more before I open it up for you.':''}${beh?` ${beh.last} is pushing you, and that’s good for both of you.`:''}`]:
      [2,ahead?`${ahead.name} is ahead of you right now. ${ahead.ovr-p.ovr>4?'It isn’t close yet, and I won’t pretend it is.':'It’s closer than you think. Win a week of practice.'}`:'We’re still figuring out where you fit. Keep showing up early.'],
    game:()=>gr===1?[6,`${up}${ln[0].toUpperCase()+ln.slice(1)}. ${g.win?'That’s what I’ve been waiting on.':'You did your part. We have to get you more help.'}`]:gr===-1?[3,`${dn}${ln?ln[0].toUpperCase()+ln.slice(1)+'. ':''}You’re better than that, and you know it.`]:[3,`${ln?`${ln[0].toUpperCase()+ln.slice(1)}. `:''}${g.win?'Solid. We won, and there’s more in there.':'There were plays to be made. Come watch it with me.'}`],
    next:()=>{const b=W.bestOf(n.opp.TGID),foe=kind()==='df'||kind()==='st'?b.find(x=>['QB','HB','WR'].includes(x.pos)):b.find(x=>['LE','RE','DT','LOLB','MLB','ROLB','CB','FS','SS'].includes(x.pos));return[4,`${rec(n.opp)==='0-0'?`${n.opp.TDNA} hasn’t played yet, so we’re going in blind. Trust your eyes.`:`They’re ${rec(n.opp)}.`}${foe?` Find ${foe.name}, No. ${foe.no}, before every snap. That’s their best ${kind()==='df'||kind()==='st'?'weapon':'defender'}.`:''} ${W.sc[n.opp.TGID]?.g?`They give up ${(W.sc[n.opp.TGID].pa/W.sc[n.opp.TGID].g).toFixed(1)} a game.`:''}`.trim()]},
    better:()=>{const w=weak();bump({admin:2});return[5,w?`Your ${w[0]}. You’re at ${w[1]}, and that’s the one I’d spend my time on.${W.me.skill?' You’ve got skill points sitting there. Use them.':''}`:'Your eyes. See it a second faster.']},
    life:()=>[4,['Good! My daughter had a recital. I cried. Don’t tell the team. How are classes?','Long, but good. Are you sleeping enough? That’s part of the job too.','I locked my keys in the truck. Twice. So better than mine is going, I hope.','Film. You?','Best week of the year, same as last week! You eating enough?','Busy. Go to class.'][cpi(c)]],
    thanks:()=>{bump({admin:3});return[6,hc?'You did that yourself. I just get to watch. Appreciate you.':'Means a lot. Now come early tomorrow and we’ll get a few extra reps.']}}[k]()}

/* ---------- word gets around: contacting other schools during the season ---------- */
const dynSend=send;send=async(t,k,txt)=>{const s0=S;await dynSend(t,k,txt);if(!W.me||S!==s0)return;const c=ref(t);if(!c||side2(c)!=='away'||!c.t||openSeason())return;
  const id=c.t.TGID,key='lk:'+wkKey()+':'+id;S.leak??={};if(S.leak[key])return;S.leak[key]=1;
  if(hash(key+W.me.key)%3===0&&!(S.rum&&S.rum.y===W.year&&S.rum.wk===W.wkn)){S.rum={id,n:c.t.TDNA,y:W.year,wk:W.wkn};bump({admin:-9,locker:-5,media:4});const h=myStaff()[0];if(h)say(coThread(h),`I’m hearing you’ve been talking to ${c.t.TDNA}. I’d rather hear it from you.`);persist();render()}};
const pf0=feed;feed=()=>{const F=pf0();if(!W.me||!S.rum||S.rum.y!==W.year)return F;const p=me();F.push({o:S.rum.wk*10+709,h:`${S.rum.n} linked to ${p.last}`,b:`People close to ${W.t.TDNA} say ${p.name} has been in touch with ${S.rum.n}. No player can move until the season is over.`,m:'Rumor'});return F.sort((a,b)=>b.o-a.o)};
const rq0=questions;questions=c=>{const Q=rq0(c),r=S.rum;if(!W.me||!r||r.y!==W.year||r.q&&r.q!==c.k)return Q;r.q=c.k;const L=me().last,us=W.t.TDNA;
  return[{s:30,q:`There are reports you’ve been in touch with ${r.n}. Are you planning to leave ${us}?`,a:[A('No. I’m here, and I’m focused on this team.',{locker:7,admin:6,media:-1},`${L}: “I’m here”`),A('I’ll think about all that when the season is over.',{media:4,locker:-3,admin:-3},`${L} leaves the door open`),A('Who told you that?',{media:-5,fans:2},`${L} turns the question around`)]},...Q].slice(0,4)};

/* ---------- texts that arrive on their own ---------- */
function rtgInbox(){const g=lastMine(),first=!S.rin,H=myStaff()[0];S.rin??={};const p=me(),once=(k,c,x)=>{if(!c||S.rin[k])return;S.rin[k]=1;say(coThread(c),x)};
  if(H){if(W.me.moved||S.mv===W.year)once('hello:'+T(),H,`Glad you’re here, ${p.first}. This number is always on. Text me about anything.`);
    if(g&&!g.past&&g===W.last){const gr=grade(g);once('g:'+g.key,H,gr===1?(g.win?`Big day against ${g.opp.TDNA}. Enjoy it tonight, then it’s over.`:`I know that one hurts. You gave us a chance against ${g.opp.TDNA}.`):gr===-1?`Tough one against ${g.opp.TDNA}. Come see me tomorrow and we’ll watch it together.`:g.win?`Good win over ${g.opp.TDNA}. Get some rest.`:`We’ll fix it. Be ready to work.`)}
    else if(first&&!g)once('start:'+T(),H,`${p.first}, it’s Coach ${H.last}. Save this number.`)}
  if(W.me.hs){for(const x of W.me.sch.slice(0,3)){const c=hcOf(x.t.TGID);once('hs:'+x.t.TGID,c,`${p.first}, this is Coach ${c?.last} at ${x.t.TDNA}. We’ve been watching you at ${W.t.TDNA}, and we like what we see. How’s school going?`)}return}
  if(openSeason())for(const id of new Set([...(S.likes||[]),...Object.keys(S.later||{}).filter(i=>S.later[i]===W.year).map(Number)])){const t=W.teams[id],c=t&&t!==W.t&&hcOf(id);if(c&&fit(t).want>=45)once('off:'+W.year+':'+id,c,`${p.first}, Coach ${c.last} at ${t.TDNA}. Season’s over, so now I can say it: I’d like to talk.`)}
}

/* ---------- AI coaches, when a key is connected ---------- */
const chat0=aiChat;aiChat=async t=>{if(!W.me)return chat0(t);const c=ref(t);if(!c)return null;const s=side2(c),f=c.t&&c.t!==W.t?fit(c.t):null,x=cp(c);
  const who=`You are ${c.name}, ${c.t?`${CR[c.role].toLowerCase()} at ${c.t.TDNA} (${rec(c.t)})`:'a coach between jobs'}, texting with the player ${me().name}. Personality: ${x[1]}. ${x[2]} `+(s==='mine'?`The player is on your team.${W.me.trust!=null?` In the game your trust in the player is ${W.me.trust} out of 1000.`:''}${S.rum&&S.rum.y===W.year&&!S.rum.ok?` You heard the player has been in touch with ${S.rum.n}, and it bothers you.`:''}`:s==='old'?'You coached this player before the transfer.':openSeason()?`${W.me.hs?'The player is a high school student you may recruit. Keep it to football, school and family.':'The season is over, so you may recruit the player.'} Your returning depth at the position: ${f.back.slice(0,3).map(p=>p.name+' '+p.ovr).join(', ')||'nobody'}. ${f.spot}. Your interest: ${wantWord(f.want)}. Do not say the transfer is done or offer money.`:'The season is still going, so you may be friendly but must not recruit the player or promise anything. Say so if asked.');
  return rtgAsk(who+' Reply as this coach in a text message, one to three short sentences. trust_change is an integer from -8 to 10 for how the text changes your trust in the player.','Conversation so far:\n'+t.msgs.slice(-12).map(m=>(m.me?'Player: ':'You: ')+m.t).join('\n')+'\n\nWrite your next text.',obj({reply:str,trust_change:int}))};

const realBars=()=>{const L=W.me.sch,mx=L[0]?.s||1;return(L.map(x=>`<div class="sch ${x.t===W.me.to?'me':''}"><span>${esc(x.t.TDNA)}</span><span class="bar"><i style="width:${x.s/mx*100}%"></i></span><span class="n">${x.s}</span></div>`).join('')||'<p class="mut">No schools yet.</p>')+'<p class="sm mut" style="margin:10px 0 0">Recruiting points, straight from your save.</p>'};
/* ---------- screens ---------- */
let sq='',sf2='fit';
Object.assign(RV,{
msg(){const L=[...myStaff(),oldHC(),...(W.me.sch||[]).map(x=>hcOf(x.t.TGID))].filter(Boolean),ids=new Set(L.map(kid));
  for(const t of Object.values(S.th).filter(t=>t.kind==='coach'&&(t.msgs.length||view?.id===t.id)).sort((a,b)=>b.at-a.at)){const c=ref(t);if(c&&!ids.has(t.id)){ids.add(t.id);L.push(c)}}
  if(!L.length)return hd('Messages')+'<div class="card"><p class="mut" style="margin:0">No coaches found in this save.</p></div>';
  const c=(view?.k==='t'&&L.find(c=>kid(c)===view.id))||L.find(c=>S.th[kid(c)]?.un)||L[0],t=coThread(c),s=side2(c);if(t.un){t.un=0;persist()}
  const warn=s==='away'&&c.t&&!openSeason();
  return hd('Messages',AI.on?AINAME()+' is answering in character':'Tap a line to send it, or type your own')+`<div class="phone"><div class="list">${L.map(x=>{const h=S.th[kid(x)];return`<button data-textc="${x.id}" aria-current="${x===c}"><b>${esc(x.name)}</b> <span class="sm mut">${x===oldHC()?'Your old coach':esc(coSub(x))}</span><span class="pv">${esc(h?.msgs.at(-1)?.t||'Say hello')}</span>${h?.un?`<span class="dot">${h.un}</span>`:''}</button>`}).join('')}</div>
  <div class="chat"><div class="chead"><div><h2>${esc(c.name)}</h2><span class="sm mut">${esc(coSub(c))}. ${cp(c)[1]}.</span></div>${meter(s==='away'?'Relationship':'Bond',t.rap,'')}</div>
  <div class="log" id="log">${t.msgs.map(m=>`<div class="bub ${m.me?'me':''}">${esc(m.t)}</div>`).join('')}${AI.busy?'<div class="bub mut">typing…</div>':''}</div>
  ${warn?`<p class="sm mut" style="padding:10px 20px 0;margin:0">The season is still on, so ${esc(c.last)} can’t recruit you. If word gets out, your own coaches will hear about it.</p>`:''}
  <div class="opts">${options(t).map(o=>`<button class="btn" data-po="${o[0]}" data-th="${esc(t.id)}" title="${esc(o[2])}" ${AI.busy?'disabled':''}>${esc(o[1])}</button>`).join('')}</div><form class="send" data-form="pchat" data-th="${esc(t.id)}"><input name="t" maxlength="600" autocomplete="off" placeholder="Text Coach ${esc(c.last)}" aria-label="Message" ${AI.busy?'disabled':''}><button class="btn go" ${AI.busy?'disabled':''}>Send</button></form></div></div>
  <p class="sm mut" style="margin:12px 0 0">Coach personalities and conversations are made up by RTG HQ. They don’t change anything in the game.${W.me.hs?' Your high school coach is made up too, because the save doesn’t name one.':''}</p>`},
schools(){const L=S.likes??=[],p=me(),on=openSeason(),all=schoolList(),q=sq.toLowerCase(),PN=GN[grp(p.pos)]||'player';
  const tag=t=>S.offers?.[t.TGID]===W.year?'<b class="good">They have a spot for you</b>':S.vis?.[t.TGID]===W.year?'<b class="acc">Visit invite</b>':'';
  const mine=L.map(i=>W.teams[i]).filter(t=>t&&t!==W.t&&hcOf(t.TGID)),card=(t,i)=>{const f=fit(t),x=tc(t),c=hcOf(t.TGID);return`<article class="scard"><div class="sbar" style="background:${x.a};color:${x.on}"><span class="big">${i+1}</span><div><div class="big">${esc(t.TDNA)}</div><span class="sm">${rk(t)?'No. '+t.TCRK+', ':''}${rec(t)}, Coach ${esc(c.last)}</span></div></div>
    <div class="sbody">${meter('Their interest in you',f.want,wantWord(f.want))}<p style="margin:0 0 4px">${W.me.hs&&f.back[0]?`${f.spot}, led by ${esc(f.back[0].name)} (${f.back[0].ovr}).`:`${f.spot}. ${f.back[0]?`${esc(f.back[0].name)} (${f.back[0].ovr}) is due back.`:`No ${PN} is due back.`}`}</p>${tag(t)}
    <div class="row" style="margin:12px 0 0"><button class="btn go" data-textc="${c.id}">Text Coach ${esc(c.last)}</button>${i?`<button class="btn" data-lup="${t.TGID}">Move up</button>`:''}<button class="btn" data-like="${t.TGID}">Remove</button></div></div></article>`};
  let R=q?all.filter(t=>(t.TDNA+' '+t.TMNA+' '+(W.confs[t.CGID]||'')).toLowerCase().includes(q)):sf2==='top'?all.filter(t=>t.TCRK>0&&t.TCRK<=25):all;const F=new Map(R.map(t=>[t,fit(t)]));
  R=R.slice().sort(sf2==='top'&&!q?(a,b)=>a.TCRK-b.TCRK:sf2==='all'&&!q?(a,b)=>a.TDNA.localeCompare(b.TDNA):(a,b)=>F.get(b).want-F.get(a).want||b.TROV-a.TROV);if(sf2==='fit'&&!q)R=R.slice(0,25);
  return hd('Schools',W.me.hs?(W.me.to?`Committed to ${esc(W.me.to.TDNA)}`:'You’re uncommitted'):on?'The season is over. Coaches can recruit you now.':'Your list is private until you text somebody')+
  (W.me.hs?`<div class="two"><div class="card"><h3>Recruiting you in the game</h3>${realBars()}</div><div class="card"><h3>Show interest</h3><p>Add schools to your list, then text their coaches. The better you get along, the more interested they get here.</p><p class="mut" style="margin:0">Your list stays in RTG HQ. It doesn’t change who recruits you in the game.</p></div></div>`:'')+
  (mine.length?`<div class="scards">${mine.map(card).join('')}</div>`:W.me.hs?'':`<div class="card"><h3>Build your list</h3><p class="mut" style="margin:0">Add up to five schools you’d want to play for. ${on?'Then text their coaches.':'Nobody sees it. Once your season ends, those coaches can reach out to you.'}</p></div>`)+
  `<div class="grid"><section class="card scroll"><form data-form="sq" class="row"><input class="fld" name="t" value="${esc(sq)}" placeholder="Search schools or conferences" aria-label="Search schools" autocomplete="off"><button class="btn">Search</button></form>${q?'':`<div class="tabs">${[['fit','Best fits'],['top','Top 25'],['all','Every school']].map(([k,l])=>`<button data-sf2="${k}" aria-pressed="${sf2===k}">${l}</button>`).join('')}</div>`}
  ${R.length?`<table><tr><th>School</th><th class="n">Record</th><th>${W.me.hs?'At your position':'Your spot next year'}</th><th>Interest in you</th><th></th></tr>${R.map(t=>{const f=F.get(t);return`<tr><td><b>${rk(t)}${esc(t.TDNA)}</b><br><span class="sm mut">${esc(W.confs[t.CGID]||'')}</span></td><td class="n">${rec(t)}</td><td>${f.spot}</td><td>${wantWord(f.want)}</td><td class="n"><button class="btn ${L.includes(t.TGID)?'':'go'}" data-like="${t.TGID}">${L.includes(t.TGID)?'Remove':'Add'}</button></td></tr>`}).join('')}</table>`:'<p class="mut">No schools match that.</p>'}</section>
  <aside><div class="card"><h3>How this works</h3><p>Who is due back at your position comes from your save. It counts everybody who isn’t a senior.</p><p>${W.me.hs?'For schools recruiting you in the game, interest starts from their real points. For everybody else it’s RTG HQ’s own guess.':'How much a school wants you is RTG HQ’s own guess, from your rating, your stats, their depth chart and how you get along with the coach.'}</p><p class="mut" style="margin:0">Nothing here moves you in the game.</p></div></aside></div>`}});
document.addEventListener('click',e=>{const d=e.target.closest('button')?.dataset;if(!d||!W?.me)return;
  if(d.po){const t=S.th[d.th],o=options(t).find(x=>x[0]===d.po);view={k:'t',id:t.id};if(o)send(t,o[0],o[2])}
  else if(d.like){const i=+d.like,L=S.likes??=[],a=L.indexOf(i);if(a>=0)L.splice(a,1);else if(L.length>=5)return toast('Your list is full. Remove a school first.');else L.push(i);persist();render()}
  else if(d.lup){const L=S.likes,a=L.indexOf(+d.lup);if(a>0){[L[a-1],L[a]]=[L[a],L[a-1]];persist();render()}}
  else if(d.sf2){sf2=d.sf2;render()}});
document.addEventListener('submit',e=>{const f=e.target,k=f.dataset.form;if(k==='sq'){sq=f.elements.t.value.trim();render()}else if(k==='pchat'){const v=f.elements.t.value.trim(),t=S.th[f.dataset.th];if(!v||!t)return;view={k:'t',id:t.id};f.elements.t.value='';send(t,null,v)}},true);

/* ---------- numbers the game keeps for a Road to Glory player ---------- */
function keepPoints(){const m=W.me,L=S.pts??=[],e={y:W.year,w:W.wkn,s:m.skill,t:m.trust,r:m.raw},i=L.findIndex(x=>x.y===e.y&&x.w===e.w);if(i>=0)L[i]=e;else L.push(e);L.sort((a,b)=>a.y-b.y||a.w-b.w)}
const pointsCard=()=>{const m=W.me;if(m.hs)return`<div class="card"><h3>${m.to?`Committed to ${esc(m.to.TDNA)}`:'Who’s recruiting you'}</h3>${realBars()}<button class="btn" data-tab="schools" style="margin-top:8px">See schools</button></div>`;const L=(S.pts||[]).slice(-6).reverse(),up=L[1]?m.legend-L[1].r[1]:0;return`<div class="card"><h3>From your save</h3>${meter('Coach trust',m.trust/10,`${m.trust.toLocaleString()} / 1,000`)}<div class="m"><div><span>Skill points</span><b>${m.skill.toLocaleString()}</b></div></div><div class="m"><div><span>Legend score</span><b>${m.legend.toLocaleString()}${up>0?` <span class="good">+${up.toLocaleString()}</span>`:''}</b></div></div>${L.length>1?`<table><tr><th>Week</th><th class="n">Trust</th><th class="n">Skill</th><th class="n">Legend</th></tr>${L.map(x=>`<tr><td>${x.y===W.year?'':x.y+', '}${x.w}</td><td class="n">${x.t.toLocaleString()}</td><td class="n">${x.s.toLocaleString()}</td><td class="n">${x.r[1].toLocaleString()}</td></tr>`).join('')}</table>`:'<p class="sm mut" style="margin:0">Your week-by-week record starts here.</p>'}</div>`};
