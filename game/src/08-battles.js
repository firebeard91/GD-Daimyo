/* ================= BATTLES (campaign side) ================= */
function sideUnits(b,s){const S=b[s];return[...S.armies.flatMap(a=>a.u),...(S.gar||[])]}
const listUnits=us=>{const c={};us.forEach(u=>{c[U[u.t].n]=(c[U[u.t].n]||0)+1});return Object.entries(c).map(([k,v])=>`<li>${v}× ${esc(k)}</li>`).join('')};
function mkBattle(kind,a,q,naval){const cap=24,att=[a],late=new Set(),allies=new Set();let n=a.u.length;
 let df,dA=[],gar=[];if(kind==='relief'||kind==='sally'){df=q.siege.f;dA=armiesAt(q.id,df)}else{df=q.o;dA=armiesAt(q.id,df);gar=q.gar}
 if(!naval&&kind!=='sally')for(const x of G.armies)if(x!==a&&x.p!==q.id&&ADJ[q.id].includes(x.p)&&n+x.u.length<=cap&&(x.f===a.f&&G.p[x.p].o===a.f||isAlly(x.f,a.f)&&atWar(x.f,df))){att.push(x);n+=x.u.length;late.add(x.id);if(x.f!==a.f)allies.add(x.id)}
 let m=dA.reduce((s,x)=>s+x.u.length,0)+gar.length;
 if(kind!=='sally')for(const x of G.armies)if(!dA.includes(x)&&x.p!==q.id&&ADJ[q.id].includes(x.p)&&!G.p[x.p].siege&&m+x.u.length<=cap&&(x.f===df&&G.p[x.p].o===df||df!=='reb'&&isAlly(x.f,df)&&atWar(x.f,a.f))){dA.push(x);m+=x.u.length;late.add(x.id);if(x.f!==df)allies.add(x.id)}
 const walled=kind==='assault'&&q.b.walls>0;
 return{kind,att:{f:a.f,armies:att},def:{f:df,armies:dA,gar},prov:q,siege:walled,eq:walled&&a.p===q.id?eqLevel(q):0,eqs:walled&&a.p===q.id?{...eqOf(q)}:{lad:0,ram:0,cat:0,tower:0},main:a,naval:!!naval,late,allies,river:!naval&&kind!=='sally'&&EDGE[wk(a.p,q.id)]?.river}}
function hasSiegeKit(a,q){return(q.siege&&q.siege.f===a.f&&Object.values(eqOf(q)).some(Boolean))||a.u.some(u=>U[u.t].wall)}
async function attack(a,qid,opt={}){const q=G.p[qid],besieging=a.p===qid,walled=q.b.walls>0;
 if(walled&&q.o!==a.f&&!hasSiegeKit(a,q)){if(!besieging){startSiege(a,q);if(isHuman(a.f)){toast('The walls are too strong to storm bare-handed: build siege equipment first.');await siegeScreen(a,q)}}else if(isHuman(a.f))toast('Build at least one piece of siege equipment before assaulting.');return}
 const b=mkBattle(walled?'assault':'field',a,q,opt.naval);
 if(walled&&!besieging&&!isHuman(a.f)){const ds=pdef(q,a.u,0);if(!(a.u.some(u=>U[u.t].wall)||astr(a)>ds*2.6)){startSiege(a,q);return}}
 const r=await runBattle(b,{cancel:isHuman(a.f)&&!besieging,besiege:walled&&!besieging&&isHuman(a.f)});
 if(r==='besiege'){startSiege(a,q);if(isHuman(a.f))await siegeScreen(a,q)}}
function startSiege(a,q){a.p=q.id;a.mp=0;if(!q.siege||q.siege.f!==a.f)q.siege={f:a.f,t:0,eq:{lad:0,ram:0,cat:0,tower:0},works:[]};AU.sfx('horn');
 if(!isHuman(a.f))aiSiegeWorks(a,q);
 if(isHuman(a.f)||isHuman(q.o))log(`${FAC[a.f].name} lays siege to ${q.name}.`,isHuman(q.o)?'war':'',[a.f,q.o])}
function workTurns(a,k){const g=genOf(a);let t=SWORKS[k].turns;if(has(g,'engineer'))t=Math.ceil(t/2);if(has(g,'engineerR'))t=Math.max(1,t-1);return t}
async function exchangeArmies(a,o){const L=[a.u.slice(),o.u.slice()],ga=genOf(a),go=genOf(o),nm=(x,g)=>esc(g?charName(g):'Captain’s company');let msg='';
 const col=(k,arm,g)=>`<div class="exc"><div class="ph">${portrait(g,arm.f,40)}<div><b>${nm(arm,g)}</b><br><small>${L[k].length}/20 units · ${fmt(L[k].reduce((s2,u)=>s2+u.n,0))} men</small></div></div><div class="units">${L[k].map((u,i)=>{const d=U[u.t];return`<button class="uc" data-ex="${k}" data-i="${i}" data-ut="${u.t}" ${d.gen?'disabled':''}>${glyph(d)}<span class="men">${u.n}</span>${esc(d.n)}${u.m?' <small>(merc)</small>':''}<span class="hp"><i style="width:${Math.round(u.n/umen(u.t)*100)}%"></i></span><small style="display:block;color:#6b501c">${d.gen?'general':k?'← move':'move →'}</small></button>`}).join('')}</div></div>`;
 const draw=box=>{box.querySelector('#exw').innerHTML=col(0,a,ga)+col(1,o,go);box.querySelector('#exm').textContent=msg};
 const v=await modal(`<h2>Merge or exchange units</h2><p>Click a unit to move it to the other army. Generals stay with their armies. Each army holds up to 20 units.</p><div class="exgrid" id="exw"></div><p class="hint" id="exm"></p><div class="acts"><button class="sm ghost" data-exall="1">Move everything into the left army</button><button class="sm ghost" data-exall="0">Move everything into the right army</button></div>`,
  [{t:'Cancel',v:0,cls:'ghost'},{t:'Confirm',v:1}],{wide:true,onOpen:box=>{draw(box);box.addEventListener('click',e=>{const b=e.target.closest('[data-ex],[data-exall]');if(!b)return;e.stopPropagation();
   if(b.dataset.exall!=null){const to=b.dataset.exall==='1'?0:1,from=1-to,mv=L[from].filter(u=>!U[u.t].gen),room=20-L[to].length;const take=mv.slice(0,room);L[to].push(...take);L[from]=L[from].filter(u=>!take.includes(u));msg=take.length<mv.length?`Only ${room} units fit; the rest stay.`:''}
   else{const k=+b.dataset.ex,i=+b.dataset.i,u=L[k][i];if(U[u.t].gen)return;if(L[1-k].length>=20){msg='That army is full (20 units).';}else{L[k].splice(i,1);L[1-k].push(u);msg=''}}AU.sfx('click');draw(box)})}});
 if(!v)return;a.u=L[0];o.u=L[1];
 for(const x of [a,o]){if(!x.u.some(u=>!U[u.t].gen)){const other=x===a?o:a;const gu=x.u.filter(u=>U[u.t].gen);if(!other.u.some(u=>U[u.t].gen)&&gu.length){other.u.push(...gu);other.gid=x.gid}G.armies=G.armies.filter(y=>y!==x);G.sel={k:'a',id:other.id};toast('The armies are merged.')}}
 o.mp=a.mp=Math.min(a.mp,o.mp);render()}
function queueWork(a,q,k){const S=q.siege,ai=!isHuman(a.f),c=Math.round(SWORKS[k].cost*(ai?.5:1));const free=ai&&(k==='lad'||k==='ram')&&G.gold[a.f]<-400;if(a.f!=='reb'&&!free&&(ai?G.gold[a.f]<-400:G.gold[a.f]<c))return false;if(a.f!=='reb'&&!free)G.gold[a.f]-=c;S.works.push({k,left:workTurns(a,k),total:workTurns(a,k)});return true}
async function siegeScreen(a,q){if(!q.siege||!G.armies.includes(a))return;const f=a.f;
 const body=()=>{const S=q.siege,e=S.eq,left=Math.max(0,siegeLen(q)-S.t),crews=Math.min(3,1+Math.floor(armiesAt(q.id,f).reduce((t,x)=>t+x.u.length,0)/7)),ds=pdef(q,a.u,eqLevel(q)),my=armiesAt(q.id,f).reduce((t,x)=>t+astr(x),0);
  return`<div class="vs"><div><b>${shield(f,22)} Besiegers</b><p>${fmt(my)} strength · ${crews} work crew${crews>1?'s':''}</p></div><div><b>${shield(q.o,22)} ${esc(q.name)}</b><p>${['No walls','Palisade','Stone walls','Citadel'][q.b.walls]} · ${q.gar.length} garrison units${armiesAt(q.id,q.o).length?' + an army':''}<br>Defence ${fmt(ds)} · surrenders in about ${left} month${left===1?'':'s'}</p></div></div>
  <h3>Siege equipment ready</h3><div class="kv"><span>Ladders</span><b>${e.lad?'Yes':'No'}</b><span>Battering rams</span><b>${e.ram}</b><span>Catapults</span><b>${e.cat}</b><span>Siege towers</span><b>${e.tower}</b></div>
  ${S.works.length?`<h3>Being built</h3>${S.works.map((w,i)=>`<div class="row"><span class="nm">${SWORKS[w.k].n}${i>=crews?' <small>(waiting for a crew)</small>':''}</span><b>${w.left} month${w.left===1?'':'s'}</b></div>`).join('')}`:''}
  <h3>Build equipment</h3><div class="rec">${Object.entries(SWORKS).map(([k,w])=>`<button data-sw="${k}" ${G.gold[f]<w.cost||(k==='lad'&&(e.lad||S.works.some(x=>x.k==='lad')))?'disabled':''}><span></span><span><b>${w.n}</b><small>${w.cost} gold · ${workTurns(a,k)} month${workTurns(a,k)>1?'s':''} · ${esc(w.d)}</small></span></button>`).join('')}</div>
  <p class="hint">Your treasury: ${fmt(G.gold[f])} gold. Crews work on up to ${crews} item${crews>1?'s':''} at a time (more men, more crews). ${a.u.some(u=>U[u.t].wall)?'Your siege guns can also batter the walls. ':''}Without ladders, rams, towers or a breach your men cannot get over the walls. Defenders starve from the second month${seasonOf(G.month)==='winter'?', faster in winter':''}.</p>`};
 const v=await modal(`<h2>Siege of ${esc(q.name)}</h2><div id="swb">${body()}</div>`,[{t:'Lift the siege',v:'lift',cls:'ghost'},...(hasSiegeKit(a,q)?[{t:'Assault now',v:'assault',cls:'war'}]:[]),{t:'Continue the siege',v:'wait'}],{onOpen:box=>{box.onclick=e=>{const b=e.target.closest('[data-sw]');if(!b)return;if(queueWork(a,q,b.dataset.sw)){AU.sfx('build');box.querySelector('#swb').innerHTML=body()}}}});
 if(v==='assault'){busy=true;render();await attack(a,q.id);busy=false;checkEnd()}else if(v==='lift'){retreat(a,q.id);if(!armiesAt(q.id,f).length)q.siege=null;log(`The siege of ${q.name} is lifted.`,'',[f])}
 render()}
function battleTitle(b){return{assault:`${b.siege?'Assault on':'Battle of'} ${b.prov.name}`,field:`Battle of ${b.prov.name}`,relief:`Relief of ${b.prov.name}`,sally:`Sally at ${b.prov.name}`}[b.kind]}
async function runBattle(b,o={}){UNDO=null;const hs=[b.att.f,b.def.f].filter(isHuman);let mode='auto';
 if(hs.length&&!(hs.length===1&&hs[0]===b.def.f&&SET.autoDef==='auto'&&!o.cancel)){const A=sideUnits(b,'att'),D=sideUnits(b,'def'),sa=A.reduce((s,u)=>s+ustr(u),0),sd=D.reduce((s,u)=>s+ustr(u),0)*(b.siege?wallM(b.prov,A,b.eq):1),pa=sa/(sa+sd+1e-9)*100;
  const gA=genOf(b.main),hvh=hs.length===2;
  const intro=b.kind==='assault'&&b.siege?`<p>${b.eq?`Your siege works give you ${['','ladders','ladders and a battering ram','ladders, a ram and two siege towers'][b.eq]}.`:'<b>No siege equipment yet:</b> your men cannot cross the walls unless your guns breach them. Besiege for a turn or more to build ladders, then a ram, then towers.'}${A.some(u=>U[u.t].wall)?' Your siege guns can batter the gate and walls.':''} Attackers can also win by holding the town square.</p>`:b.kind==='relief'?'<p>An army marches to break the siege.</p>':b.kind==='sally'?'<p>The garrison rides out to break the siege lines.</p>':`<p>${TERR[terr(b.prov.id)].n} battlefield${b.river?`, across the ${b.river}`:''}.</p>`;
  const ra=b.att.armies.filter(x=>b.late.has(x.id)).length,rd=b.def.armies.filter(x=>b.late.has(x.id)).length;
  if(!b.wxO)b.wxO=rollWx(b.prov,b.siege?'plains':null);b.waits=b.waits||0;
  for(;;){const wn=WXN[b.wxO],canWait=hs.includes(b.att.f)&&b.waits<2;
  mode=await modal(`<h2>${esc(battleTitle(b))}</h2>${intro}<div class="wxf"><span style="font-size:26px">${wn[0]}</span><div><b>${seasonOf(G.month||0).replace(/^./,c=>c.toUpperCase())} · ${wn[1]}</b><br><small>${wn[2]}</small></div></div>${ra||rd?`<p class="hint">Reinforcements will march in from neighbouring provinces: ${ra} attacking, ${rd} defending${b.allies.size?' (including allies)':''}.</p>`:''}${b.naval?'<p class="hint">An amphibious landing.</p>':''}
  <div class="vs"><div><b>${shield(b.att.f,22)} ${esc(FAC[b.att.f].name)} (attacking)</b><div style="display:flex;gap:8px;align-items:center;margin-top:4px">${portrait(gA,b.att.f,40)}<small>${gA?`${esc(charName(gA))} ${'★'.repeat(gA.stars)}`:'A captain leads'}</small></div><ul>${listUnits(A)}</ul></div><div><b>${shield(b.def.f,22)} ${esc(FAC[b.def.f].name)} (defending)</b><div style="display:flex;gap:8px;align-items:center;margin-top:4px">${portrait((b.def.armies.map(genOf).find(Boolean)||null),b.def.f,40)}<small>${(b.def.armies.map(genOf).find(Boolean)||null)?esc(charName((b.def.armies.map(genOf).find(Boolean)||null))):b.def.gar.length?'The garrison':'A captain leads'}</small></div><ul>${listUnits(D)}</ul></div></div>
  <div class="odds"><i style="width:${pa}%;background:${FAC[b.att.f].color}"></i><i style="flex:1;background:${FAC[b.def.f].color}"></i></div><p class="hint">Estimated balance of power${hvh?'. Two human clans: both can command, taking turns at the controls (pause to give orders).':''}</p>`,
  [...(o.cancel?[{t:'Withdraw',v:'cancel',cls:'ghost'}]:[]),...(o.besiege?[{t:'Besiege (recommended)',v:'besiege',cls:'ghost'}]:[]),...(canWait?[{t:`Wait for other conditions (${2-b.waits} left)`,v:'wait',cls:'ghost'}]:[]),{t:'Auto-resolve',v:'auto',cls:'ghost'},{t:'Fight the battle',v:'fight'}]);
  if(mode==='wait'){b.waits++;const old=b.wxO;let n=0;do{b.wxO=rollWx(b.prov,b.siege?'plains':null)}while(b.wxO===old&&n++<6);toast(`You wait. ${WXN[b.wxO][1]} now.`);continue}break}
  if(mode==='cancel'||mode==='besiege')return mode}
 b.main.mp=0;const ctrl=hs.includes(b.att.f)?b.att.f:hs[0];
 const res=mode==='fight'?await tactical(b,ctrl,hs.length===2):autoResolve(b);
 const won=res.win==='att'?b.att.f:b.def.f;
 if(hs.length&&mode==='auto'){AU.sfx(isHuman(won)?'cheer':'horn');await modal(`<h2>${isHuman(won)?(hs.length===2?FAC[won].name+' wins':'Victory'):'Defeat'} at ${esc(b.prov.name)}</h2><p>${esc(res.txt)}</p>`,[{t:'Continue',v:1}])}
 await prisoners(b,res);await aftermath(b,res);return res}
function autoResolve(b){const A=sideUnits(b,'att'),D=sideUnits(b,'def');const bon=f=>isHuman(f)?1:f==='reb'?.9:DIFF[G.diff].str;
 const gb=ar=>Math.max(1,...ar.map(genBonus));const men=us=>us.reduce((s,u)=>s+u.n,0),mA=men(A),mD=men(D);
 const sa=A.reduce((s,u)=>s+ustr(u),0)*bon(b.att.f)*gb(b.att.armies),sd=D.reduce((s,u)=>s+ustr(u),0)*bon(b.def.f)*(b.siege?wallM(b.prov,A,b.eq):1)*gb(b.def.armies)*(b.river?1.12:1);
 const r=sa/(sa+sd+1e-9)+(R()-.5)*.16,win=r>.5?'att':'def',dom=Math.abs(r-.5)*2;
 const lose=clamp(.38+dom*.85,.38,1),wl=clamp(.42*(1-dom)*Math.min(sa,sd)/Math.max(sa,sd,1)+.05,.04,.45);
 const hit=(us,fr)=>us.forEach(u=>{u.n=Math.max(0,Math.round(u.n*(1-clamp(fr*(.7+R()*.6),0,1))))});
 hit(win==='att'?A:D,wl);hit(win==='att'?D:A,lose);(win==='att'?A:D).forEach(u=>{if(R()<.3&&u.xp<3)u.xp++});
 const lost=(win==='att'?mD-men(D):mA-men(A));
 return{win,ratio:win==='att'?sa/(sd+1):sd/(sa+1),capt:Math.round(lost*.15),txt:`The ${win==='att'?'attackers':'defenders'} carried the day. ${dom>.6?'It was a rout.':dom>.25?'A clear win.':'It was a close-fought thing.'}`}}
async function prisoners(b,res){const P=res.capt||0;if(P<10)return;const wf=res.win==='att'?b.att.f:b.def.f,lf=res.win==='att'?b.def.f:b.att.f,lA=res.win==='att'?b.def.armies:b.att.armies;
 const gw=genOf(res.win==='att'?b.main:b.def.armies[0]),ransom=lf==='reb'||FAC[lf].ev?0:Math.min(G.gold[lf]||0,P*5);
 let v;if(isHuman(wf))v=await modal(`<h2>${fmt(P)} prisoners</h2><p>Your men have taken ${fmt(P)} prisoners from ${esc(FAC[lf].name)}.</p><ul><li><b>Ransom</b>: ${ransom?`${fmt(ransom)} gold; the men return to their army`:'they cannot pay'}</li><li><b>Release</b>: the men go home; your reputation rises</li><li><b>Execute</b>: they never fight again; your reputation and your general’s name suffer</li></ul>`,[{t:'Execute',v:'ex',cls:'war'},{t:'Release',v:'rel',cls:'ghost'},...(ransom?[{t:'Ransom',v:'ran'}]:[])]);
 else v=ransom&&R()<.6?'ran':R()<(G.fac[wf]&&G.fac[wf].pers==='aggressive'?.4:.15)?'ex':'rel';
 const back=()=>{let left=P;for(const a of lA)for(const u of a.u){if(left<=0)break;const room=umen(u.t)-u.n,g=Math.min(room,left);u.n+=g;left-=g}};
 if(v==='ran'){G.gold[lf]-=ransom;G.gold[wf]+=ransom;back()}else if(v==='rel'){back();repAdj(wf,3);addTrait(gw,'merciful',.3)}else{repAdj(wf,-8);addTrait(gw,'cruel',.5);if(!isHuman(wf)&&isHuman(lf))log(`${FAC[wf].name} executed ${P} of your captured men.`,'war',[lf])}}
async function aftermath(b,res){const q=b.prov,a=b.main,pv=isHuman(b.att.f)||isHuman(b.def.f);
 const all=[...b.att.armies,...b.def.armies],wins=res.win==='att'?b.att.armies:b.def.armies,loses=res.win==='att'?b.def.armies:b.att.armies;
 for(const ar of all){ar.u=ar.u.filter(u=>u.n>=1);const g=genOf(ar);if(g&&!ar.u.some(u=>u.t==='general'))die(g,'has fallen in battle')}
 if(b.def.gar)q.gar=q.gar.filter(u=>u.n>=1);
 for(const w of wins){const g=genOf(w);gainXp(g);if(g){if(!g.fam)g.loyal=Math.min(10,g.loyal+1);addRet(g,.2);if((res.ratio||1)<1.4)addTrait(g,'brave',.35)}}
 for(const l of loses){const g=genOf(l);if(g){if(!g.fam)g.loyal=Math.max(0,g.loyal-1);addTrait(g,'coward',.15)}}
 G.armies=G.armies.filter(x=>x.u.length);
 const besiegers=()=>q.siege?armiesAt(q.id,q.siege.f):[];
 if(b.kind==='relief'||b.kind==='sally'){
  if(res.win==='att'){for(const x of besiegers())retreat(x,q.id);q.siege=null;if(b.kind==='relief'&&G.armies.includes(a)){a.p=q.id;a.mp=0}if(pv)log(`The siege of ${q.name} has been broken.`,isHuman(b.att.f)?'good':'war',[b.att.f,b.def.f])}
  else if(pv)log(`The ${b.kind} at ${q.name} was beaten back.`,isHuman(b.def.f)?'good':'war',[b.att.f,b.def.f]);return}
 if(res.win==='att'){for(const da of armiesAt(q.id,q.o))retreat(da,q.id);await capture(q,b.att.f,G.armies.includes(a)?a:null)}
 else{if(G.armies.includes(a)&&a.p===q.id){retreat(a,q.id);if(!besiegers().length)q.siege=null}
  if(pv)log(`${FAC[b.def.f].name} held ${q.name} against ${FAC[b.att.f].name}.`,isHuman(b.def.f)?'good':'war',[b.att.f,b.def.f])}}
async function capture(q,f,main){const old=q.o;q.o=f;q.gar=[];q.siege=null;q.train=[];q.q=[];q.conq=4;q.incite=0;q.sabo=0;
 for(const x of G.armies.filter(x=>x.p===q.id&&x.f!==f))retreat(x,q.id);
 if(main){main.p=q.id;main.mp=0}
 if(isHuman(f)||isHuman(old))log(`${FAC[f].name} took ${q.name} from ${FAC[old].name}.`,isHuman(f)?'good':'war',[f,old]);
 if(G.pope.crus&&G.pope.crus.target===q.id)endCrusade(f);
 if(old==='pap'){G.fac.pap.alive=false;Object.keys(G.war).filter(k=>k.split('|').includes('pap')).forEach(k=>delete G.war[k]);if(!G.fac[f].excom)excommunicate(f,'for seizing Kyoto');log(`The ${FAC[f].name} have taken Kyoto! The shogun flees to Ōmi, and the court calls on loyal lords to punish the usurpers.`,'war');if(!G.pope.crus&&realms().some(o=>relOf(o)==='cat'&&o!==f)){G.pope.crus={target:q.id,endT:G.turn+36,ends:G.year+3,start:G.turn};G.pope.next=G.turn+40;log(`The emperor issues a mandate to drive the usurpers from Kyoto!`,'good')}}
 else if(q.name==='Kyoto'&&G.fac[f]&&G.fac[f].stand!=null&&!G.fac[f].jo){G.fac[f].jo=1;G.fac[f].stand=Math.min(100,G.fac[f].stand+20);repAdj(f,8);log(`The ${FAC[f].name} march into Kyoto and restore order in the capital (+20 court standing).`,'good')}
 const g=genOf(main),loot=Math.round(q.w*2*(has(g,'brutal')?1.5:1));
 const blds=Object.entries(q.b).filter(([k,v])=>v>0).map(([k,v])=>`${BLD[k]?BLD[k].n:k} ${v}`).join(', ')||'none';
 const L={occ:0,lootocc:loot,loot:Math.round(loot*1.6),sack:Math.round(loot*.7)};
 let v;if(isHuman(f))v=await modal(`<h2>${esc(q.name)} is yours</h2><p>What is to be done with the town?</p>
  <ul class="choice"><li><b>Occupy</b>: no plunder. The people settle quickly (best public order) and your name is respected.</li>
  <li><b>Loot and occupy</b>: ${fmt(L.lootocc)} gold. Some wealth and people are lost and order is shaky for a while.</li>
  <li><b>Loot and withdraw</b>: ${fmt(L.loot)} gold. Strip the town bare and march out; it is left to the local lords and your army falls back.</li>
  <li><b>Sack</b>: ${fmt(L.sack)} gold. Fire and slaughter: every building drops a level (now: ${esc(blds)}), many people die and order collapses.</li></ul>`,
  [{t:'Sack',v:'sack',cls:'war'},{t:'Loot and withdraw',v:'loot',cls:'war'},{t:'Loot and occupy',v:'lootocc',cls:'ghost'},{t:'Occupy',v:'occ'}]);
 else{const pr=G.fac[f]&&G.fac[f].pers,r=R();v=pr==='aggressive'?(r<.2?'sack':r<.6?'lootocc':'occ'):pr==='merchant'?(r<.5?'lootocc':'occ'):G.diff>=2&&r<.3?'lootocc':'occ'}
 if(v!=='occ')G.gold[f]+=L[v];
 if(v==='occ'){q.conq=3;repAdj(f,1);addTrait(g,'merciful',.12)}
 else if(v==='lootocc'){q.w=Math.round(q.w*.9);q.pop=Math.round(q.pop*.88);q.conq=5;repAdj(f,-1)}
 else if(v==='sack'){for(const k in q.b)if(q.b[k]>0)q.b[k]--;q.w=Math.round(q.w*.8);q.pop=Math.round(q.pop*.7);q.conq=8;repAdj(f,-5);addTrait(g,'cruel',.35);if(isHuman(f)||isHuman(old))log(`${q.name} was sacked; its buildings lie in ruins.`,'war',[f,old])}
 else if(v==='loot'){q.w=Math.round(q.w*.85);q.pop=Math.round(q.pop*.82);repAdj(f,-3);addTrait(g,'cruel',.15);q.o='reb';q.gar=garTpl(q).map(t=>mu(t,.25));q.conq=0;if(main)retreat(main,q.id);if(isHuman(f))log(`${q.name} was looted and abandoned to the local lords.`,'war',[f,old]);
  if(old!=='reb'){memory(old,f,'war',10);if(G.fac[old].cap===q.id){const n=owned(old).sort((x,y)=>y.pop-x.pop)[0];if(n)G.fac[old].cap=n.id}if(!owned(old).length)eliminate(old)}AU.sfx('cheer');return}
 q.gar=garTpl(q).map(t=>mu(t,.35));AU.sfx('cheer');
 if(old!=='reb'){memory(old,f,'war',10);if(G.fac[old].cap===q.id){const n=owned(old).sort((x,y)=>y.pop-x.pop)[0];if(n)G.fac[old].cap=n.id}
  if(!owned(old).length)eliminate(old)}
 if(G.fac[f].cap==null||G.p[G.fac[f].cap].o!==f)G.fac[f].cap=q.id}
function eliminate(f){G.fac[f].alive=false;G.armies=G.armies.filter(x=>x.f!==f);G.agents=G.agents.filter(x=>x.f!==f);G.fleets=G.fleets.filter(x=>x.f!==f);
 for(const k in G.war)if(k.split('|').includes(f))delete G.war[k];for(const k in G.trade)if(k.split('|').includes(f))delete G.trade[k];for(const k in G.ally)if(k.split('|').includes(f))delete G.ally[k];
 for(const [v,o] of Object.entries(G.vassal))if(v===f||o===f)delete G.vassal[v];log(`${FAC[f].name} has been destroyed!`,isHuman(f)?'war':'good')}
function retreat(ar,from){const opts=ADJ[from].filter(i=>(G.p[i].o===ar.f||ar.f==='reb'&&G.p[i].o==='reb')&&!G.p[i].siege);
 if(!opts.length){G.armies=G.armies.filter(x=>x!==ar);const g=genOf(ar);if(g)die(g,'was captured and executed');if(isHuman(ar.f))log('An army with no road home was cut down.','war',[ar.f]);return}
 ar.p=pick(opts);ar.mp=0}

