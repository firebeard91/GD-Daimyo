/* ================= PLAYER ACTIONS ================= */
$('#panel').addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b||busy)return;const act=b.dataset.act,f=G.player;if(!/^sel/.test(act))UNDO=null;
 if(act==='way'){const a=selArmy();if(a){G.wayMode=G.wayMode===a.id?null:a.id;if(G.wayMode)toast('Tap the province to march to. Esc to cancel.')}return render()}
 if(act==='wayclr'){const a=selArmy();if(a)delete a.dest;return render()}
 if(act==='selA'){picked.clear();G.sailing=false;G.sel={k:'a',id:+b.dataset.id};const a=selArmy();if(a)mvShow(G.p[a.p].x,G.p[a.p].y)}
 else if(act==='selP'){G.sel={k:'p',id:+b.dataset.id};mvShow(G.p[G.sel.id].x,G.p[G.sel.id].y)}
 else if(act==='selG'){G.sel={k:'g',id:+b.dataset.id};const g=selAgent();if(g)mvShow(G.p[g.p].x,G.p[g.p].y)}
 else if(act==='selF'){G.sel={k:'f',id:+b.dataset.id};const x=selFleet();if(x)mvShow(G.p[x.p].x,G.p[x.p].y)}
 else if(act==='tutoff'){G.tut.on=false}
 else if(act==='tax'){G.fac[f].tax=+b.dataset.v}
 else if(act==='bld'){const p=G.p[G.sel.id],k=b.dataset.b,lv=p.b[k]+p.q.filter(q=>q.k===k).length,c=BLD[k].cost[lv];if(G.gold[f]>=c&&p.q.length<3){G.gold[f]-=c;const t=(lv+1)*2-(has(governor(p),'builder')?1:0);p.q.push({k,lv:lv+1,turns:Math.max(1,t),total:Math.max(1,t),cost:c});tut('build');AU.sfx('build')}}
 else if(act==='unq'){const p=G.p[G.sel.id],q=p.q.splice(+b.dataset.i,1)[0];if(q){G.gold[f]+=Math.round(q.cost*(q.turns===q.total?1:.5));p.q.forEach(x=>{if(x.k===q.k&&x.lv>q.lv)x.lv--})}}
 else if(act==='convert'){const p=G.p[G.sel.id];if(G.gold[f]>=500){G.gold[f]-=500;p.q.push({k:'convert',turns:6,total:6,cost:500})}}
 else if(act==='rec'){const p=G.p[G.sel.id],t=b.dataset.t,d=U[t];if(G.gold[f]<d.cost||(p.pool[t]||0)<1||p.train.length>=3)return;G.gold[f]-=d.cost;p.pool[t]-=1;p.train.push(t);tut('recruit');AU.sfx('click')}
 else if(act==='arec'){const a=selArmy(),p=G.p[a.p],t=b.dataset.t,d=U[t];if(G.gold[f]<d.cost||(p.pool[t]||0)<1||p.train.length>=3)return;G.gold[f]-=d.cost;p.pool[t]-=1;p.train.push(t+'@'+a.id);tut('recruit');AU.sfx('click')}
 else if(act==='gtake'){const a=selArmy(),p=G.p[a.p],i=+b.dataset.i;if(a.u.length<20&&p.gar[i]){a.u.push(p.gar.splice(i,1)[0]);picked.clear()}}
 else if(act==='gleave'){const a=selArmy(),p=G.p[a.p],room=garTpl(p).length+2;const mv=a.u.filter((u,i)=>picked.has(i)&&!U[u.t].gen&&!u.m).slice(0,Math.max(0,room-p.gar.length));a.u=a.u.filter(u=>!mv.includes(u));p.gar.push(...mv);picked.clear();if(!a.u.length){G.armies=G.armies.filter(x=>x!==a);G.sel={k:'p',id:p.id}}}
 else if(act==='ship'){const p=G.p[G.sel.id],t=b.dataset.t;if(G.gold[f]<SHIP[t].cost||p.train.length>=3)return;G.gold[f]-=SHIP[t].cost;p.train.push('ship:'+t)}
 else if(act==='merc'){const a=selArmy(),t=b.dataset.t,rg=regionOf(a.p),c=Math.round(U[t].cost*1.3);if(G.gold[f]<c||(G.merc[rg][t]||0)<1||a.u.length>=20)return;G.gold[f]-=c;G.merc[rg][t]-=1;a.u.push(mu(t,1,1));AU.sfx('click')}
 else if(act==='agent'){const p=G.p[G.sel.id],t=b.dataset.t;G.gold[f]-=AG[t].cost;const g={id:G.nid++,f,t,p:p.id,mp:0,xp:0,lvl:1,name:pick(FAC[f].lord)+' '+pick(['the Fox','Greycloak','the Quiet','Silvertongue','the Pale','Longshanks','the Wanderer','the Devout'])};G.agents.push(g);G.sel={k:'g',id:g.id}}
 else if(act==='hire'){busy=true;await hire(G.sel.id);busy=false}
 else if(act==='fam'){busy=true;await appointFamily(G.sel.id);busy=false}
 else if(act==='tog'){const i=+b.dataset.i;picked.has(i)?picked.delete(i):picked.add(i)}
 else if(act==='mergeU'){const a=selArmy();let gone=0;for(const l of mergeGroups(a)){const us=l.map(i=>a.u[i]),max=umen(us[0].t);let pool=us.reduce((s2,u)=>s2+u.n,0);const xpw=us.reduce((s2,u)=>s2+u.n*(u.xp||0),0)/pool,need=Math.ceil(pool/max);us.sort((x,y)=>y.n-x.n).forEach((u,k)=>{if(k<need){u.n=Math.min(max,pool);pool-=u.n;u.xp=Math.floor(xpw)}else{u.n=0;gone++}})}
  a.u=a.u.filter(u=>u.n>0);picked.clear();toast(gone?`Merged: ${gone} unit${gone>1?'s':''} folded into fuller ranks.`:'Nothing to merge.');AU.sfx('click')}
 else if(act==='refill'){const a=selArmy(),pk=a.u.filter((u,i)=>picked.has(i)),list=pk.length?pk:a.u,c=refillCost(a,list);if(G.gold[f]<c)return;G.gold[f]-=c;list.forEach(u=>u.n=umen(u.t));toast(`Ranks refilled for ${c} gold.`);AU.sfx('click')}
 else if(act==='exA'){const a=selArmy(),o=G.armies.find(x=>x.id===+b.dataset.id);if(o){picked.clear();await exchangeArmies(a,o)}}
 else if(act==='split'){const a=selArmy();const units=a.u.filter((u,i)=>picked.has(i));a.u=a.u.filter((u,i)=>!picked.has(i));const keepG=a.u.some(u=>u.t==='general');
  const n={id:G.nid++,f,p:a.p,u:units,gid:keepG?null:a.gid,mp:a.mp,crus:false};if(!keepG)a.gid=null;G.armies.push(n);picked.clear();G.sel={k:'a',id:n.id}}
 else if(act==='disband'){const a=selArmy();a.u=a.u.filter((u,i)=>!picked.has(i));if(!a.u.some(u=>u.t==='general'))a.gid=null;picked.clear();if(!a.u.length){G.armies=G.armies.filter(x=>x!==a);G.sel=null}}
 else if(act==='gift'){const g=genOf(selArmy());if(g&&G.gold[f]>=200){G.gold[f]-=200;g.loyal=Math.min(10,g.loyal+2)}}
 else if(act==='sail'){G.sailing=!G.sailing;if(G.sailing)toast('Click a cyan-striped coast to sail there with the fleet.')}
 else if(act==='assault'){const a=selArmy();busy=true;render();await attack(a,a.p);busy=false;checkEnd()}
 else if(act==='works'){const a=selArmy();busy=true;await siegeScreen(a,G.p[a.p]);busy=false}
 else if(act==='lift'){const a=selArmy(),q=G.p[a.p];retreat(a,q.id);if(!armiesAt(q.id,q.siege&&q.siege.f).length)q.siege=null;log(`The siege of ${q.name} is lifted.`)}
 else if(act==='sally'){await sallyOut(G.p[G.sel.id],f);checkEnd()}
 else if(act==='mission'){const ag=selAgent();const a=agentActions(ag)[+b.dataset.i];if(a){busy=true;await doMission(ag,a);busy=false}}
 else if(act==='dismiss'){const ag=selAgent();G.agents=G.agents.filter(x=>x!==ag);G.sel=null}
 else if(act==='crusjoin'){busy=true;await joinCrusade(f);busy=false}
 render()});
async function hire(pid){const f=G.player,p=G.p[pid],cs=[candidate(f,pid),candidate(f,pid),candidate(f,pid)];
 const v=await modal(`<h2>Hire a commander</h2><p>Three captains seek service in ${esc(p.name)} for 300 gold. Perks apply to every unit they lead; hired men need gold and victories to stay loyal.</p><div class="cands">${cs.map((c,i)=>`<button class="cand" data-pick="${i}">${portrait(c,f,54)}<span><b>${esc(c.first+' '+c.sur)}</b>, age ${c.age} · loyalty ${c.loyal} · management ${c.mgmt}<br><small>${perkList(c)}</small></span></button>`).join('')}</div>`,[{t:'Cancel',v:-1,cls:'ghost'}],{picker:true});
 if(v<0||G.gold[f]<300)return;G.gold[f]-=300;const c=newChar(f,{...cs[v],fam:false,role:'cmd'});placeCommander(c,pid)}
function placeCommander(c,pid){const lead=armiesAt(pid,c.f).find(a=>!genOf(a)&&a.u.length<20);
 if(lead){lead.gid=c.id;if(!lead.u.some(u=>u.t==='general'))lead.u.unshift(mu('general'));G.sel={k:'a',id:lead.id};log(`${charName(c)} takes command of the army at ${G.p[pid].name}.`,'',[c.f])}
 else{const a=newArmy(c.f,pid,[],c.id);a.mp=0;G.sel={k:'a',id:a.id};log(`${charName(c)} raises his banner at ${G.p[pid].name}.`,'',[c.f])}}
async function appointFamily(pid){const f=G.player,fam=idleFamily(f);
 const v=await modal(`<h2>Appoint a family member</h2><p>Family generals are always loyal and cost nothing to hire, but if they die the dynasty suffers.</p><div class="cands">${fam.map((c,i)=>`<button class="cand" data-pick="${i}">${portrait(c,f,54)}<span><b>${esc(charName(c))}</b>, age ${c.age}${c.role==='king'?' · ruler':c.role==='heir'?' · heir':''}<br><small>${perkList(c)}</small></span></button>`).join('')}</div>`,[{t:'Cancel',v:-1,cls:'ghost'}],{picker:true});
 if(v>=0)placeCommander(fam[v],pid)}
$('#cbar').addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(!b)return;const k=b.dataset.b;AU.sfx('click');
 if(k==='end'){tut('end');endTurn()}else if(k==='dip')diplomacy();else if(k==='fam')familyTree(G.player);else if(k==='help')help();else if(k==='ency')encyclopedia();else if(k==='set')settings();
 else if(k==='save'){save();savesScreen(true)}else if(k==='sum')reopenSummary();else if(k==='undo')undoMove();else if(k==='recall')recruitAll();
 else if(k==='menu'){if(!busy){save();showMenu()}}});
// ---------- map mouse commands: left-click selects / deselects, right-click gives the selected army, fleet or agent an order (after a confirmation) ----------
function mapPid(e){const r=svg.getBoundingClientRect(),x=clamp(Math.floor((e.clientX-r.left)/r.width*MW),0,MW-1),y=clamp(Math.floor((e.clientY-r.top)/r.height*MH),0,MH-1);
 const ag=e.target.closest&&e.target.closest('.army');if(ag){const t=G.armies.find(z=>z.id===+ag.dataset.a);if(t)return t.p}
 let pid=grid[y*MW+x];if(pid<0&&selFleet()){let bd=1e9;FANCH.forEach((p,i)=>{if(p){const d=Math.hypot(p[0]-x,p[1]-y);if(d<bd&&d<40){bd=d;pid=i}}})}return pid}
function planOrder(id){const a=selArmy(),ag=selAgent(),fl=selFleet(),f=G.player,q=G.p[id];if(!q)return null;const nm=`<b>${esc(q.name)}</b>`;
 if(ag&&ag.f===f){if(id===ag.p)return null;const d=agentReach(ag).get(id);return d?{t:`Send the ${AG[ag.t].n.toLowerCase()} to ${esc(q.name)}?`,d:`Your ${AG[ag.t].n.toLowerCase()} travels to ${nm}, using ${d} of ${ag.mp} movement.`,b:'Send'}:{bad:`Your agent cannot reach ${q.name} this turn.`}}
 if(fl&&fl.f===f){if(id===fl.p)return null;return fl.mp>0&&fleetReach(fl).includes(id)?{t:`Sail to ${esc(q.name)}?`,d:`The fleet (${fl.s.length} ships) sails to the waters off ${nm}.`,b:'Set sail'}:{bad:'The fleet cannot reach there this turn.'}}
 if(a&&a.f===f){const g=genOf(a),who=g?`${esc(charName(g))}’s army`:'The army';if(a.mp<=0)return{bad:'This army has no movement left this turn.'};
  if(G.sailing)return sailTargets(a).includes(id)?{t:`Embark for ${esc(q.name)}?`,d:`${who} (${a.u.length} units) boards ship and lands at ${nm}.`,b:'Embark'}:{bad:'Your ships cannot carry the army there.'};
  if(id===a.p)return null;const e=reach(a).get(id);if(!e)return{bad:'Too far to reach this turn. Mountains, rivers and enemy land slow an army.'};
  if(e.kind==='move')return{t:`March to ${esc(q.name)}?`,d:`${who} (${a.u.length} units) marches to ${nm}.`,b:'March'};
  if(e.kind==='relief')return{t:`Relieve ${esc(q.name)}?`,d:`${who} (${a.u.length} units) marches to ${nm} and attacks the besiegers.`,b:'Relieve',war:1};
  if(q.o!==f&&!atWar(f,q.o))return{bad:`You are at peace with ${FAC[q.o].name}. Declare war in Diplomacy first.`};
  const foes=G.armies.filter(x=>x.p===id&&x.f!==f&&atWar(f,x.f)),walled=q.b.walls>0&&q.o!==f&&!foes.length;
  return{t:`Attack ${esc(q.name)}?`,d:`${who} (${a.u.length} units) attacks ${foes.length?`the ${foes.length>1?foes.length+' enemy armies':'enemy army'} at `:''}${nm}${q.o!=='reb'?`, held by the ${esc(FAC[q.o].name)}`:', held by independent lords'}.${walled?' Its walls will need a siege unless you bring siege equipment.':''}`,b:'Attack',war:1}}
 return{bad:'Left-click one of your armies, fleets or agents to select it, then right-click where it should go.'}}
async function orderTo(id){if(busy)return;const p=planOrder(id);if(!p)return;if(p.bad){toast(p.bad);return}
 if(SET.confirm!==false){const ok=await modal(`<h2>${p.t}</h2><p>${p.d}</p>`,[{t:'Cancel',v:0,cls:'ghost'},{t:p.b,v:1,cls:p.war?'war':''}]);if(!ok)return}
 await clickProv(id)}
function selectAt(e){const ag=e.target.closest('.army'),gt=e.target.closest('.agent'),ft=e.target.closest('.fleet'),s=G.sel,same=(k,id)=>s&&s.k===k&&s.id===id;G.sailing=false;
 if(ft){const id=+ft.dataset.fl;G.sel=same('f',id)?null:{k:'f',id};return render()}
 if(gt){const id=+gt.dataset.g;G.sel=same('g',id)?null:{k:'g',id};return render()}
 if(ag){const id=+ag.dataset.a;picked.clear();G.sel=same('a',id)?null:{k:'a',id};if(G.sel)tut('select');return render()}
 const pid=mapPid(e);G.sel=pid<0||same('p',pid)?null:{k:'p',id:pid};render()}
let mapPT='mouse';mapview.addEventListener('pointerdown',e=>{mapPT=e.pointerType},true);
svg.addEventListener('click',async e=>{if(busy||!G)return;
 if(mapPT!=='mouse'){// touch: tapping a destination for the selected unit gives the order (after confirming); anything else selects
  const own=e.target.closest('.army,.agent,.fleet'),ownArmy=own&&own.classList.contains('army')&&G.armies.find(z=>z.id===+own.dataset.a&&z.f===G.player);
  if(!ownArmy&&!(own&&!own.classList.contains('army'))){const pid=mapPid(e),p=pid>=0&&planOrder(pid);if(p&&!p.bad){await orderTo(pid);return}}}
 selectAt(e)});
mapview.addEventListener('contextmenu',e=>{if(!G||$('#camp').hidden)return;e.preventDefault();if(busy||MV.moved)return;const pid=mapPid(e);if(pid<0){toast('No province there.');return}orderTo(pid)});
async function clickProv(id){const a=selArmy(),ag=selAgent(),fl=selFleet(),f=G.player;
 if(G.wayMode!=null){const w=G.armies.find(x=>x.id===G.wayMode);G.wayMode=null;if(w&&w.f===f)return setDest(w,id)}
 if(ag&&ag.f===f&&id!==ag.p){const d=agentReach(ag).get(id);if(d){ag.mp-=d;ag.p=id;return render()}}
 if(fl&&fl.f===f&&fl.mp>0&&id!==fl.p&&fleetReach(fl).includes(id)){busy=true;await moveFleet(fl,id);busy=false;return render()}
 if(a&&a.f===f&&a.mp>0){
  if(G.sailing){G.sailing=false;if(sailTargets(a).includes(id)){busy=true;render();await sail(a,id);busy=false;checkEnd();return render()}}
  else{const rc=reach(a),e=rc.get(id);if(e){const path=pathTo(rc,id);busy=true;
    if(e.kind==='move'){undoSnap(f);delete a.dest;await marchAlong(a,path,rc);undoCheck();tut('move');busy=false;const r=G.armies.find(x=>x.id===a.id)||G.armies.find(x=>x.p===id&&x.f===f);if(r)G.sel={k:'a',id:r.id};picked.clear();return render()}
    const q=G.p[id];if(q.o==='pap'&&!atWar(f,'pap')){busy=false;if(!await papalAttack(f))return render();busy=true}if(q.o!==f&&!atWar(f,q.o)){busy=false;toast(`You are at peace with ${FAC[q.o].name}. Declare war in Diplomacy first.`);return}
    await marchAlong(a,path.slice(0,-1),rc);if(!G.armies.includes(a)){busy=false;return render()}
    render();if(e.kind==='relief')await runBattle(mkBattle('relief',a,q),{cancel:true});else{tut('battle');await attack(a,id)}
    busy=false;checkEnd();return render()}
   if(id!==a.p)toast('Too far to reach this turn. Mountains, rivers and enemy land slow an army.')}}
 G.sel={k:'p',id};G.sailing=false;render()}
async function marchAlong(a,path,rc){if(!path.length)return a;const pts=[[G.p[a.p].x,G.p[a.p].y]];let cur=a;
 for(const st of path){const c=rc.get(st).c-(rc.get(rc.get(st).prev)?.c||0);pts.push([G.p[st].x,G.p[st].y]);cur=moveArmy(cur,st,c);if(!cur)break}
 if(SET.anim!=='off')await animMoves([{a:cur||a,pts}]);AU.sfx('march');return cur}
function moveArmy(a,to,cost=3){const from=G.p[a.p];a.mp=Math.max(0,a.mp-cost);a.p=to;if(from.siege&&from.siege.f===a.f&&!armiesAt(from.id,a.f).length)from.siege=null;
 const o=isHuman(a.f)?null:G.armies.find(x=>x!==a&&x.f===a.f&&x.p===to&&x.u.length+a.u.length<=20);
 if(o){o.u.push(...a.u);if(!genOf(o)||(genOf(a)&&genOf(a).stars>genOf(o).stars))o.gid=a.gid||o.gid;o.mp=Math.min(o.mp,a.mp);o.crus=o.crus||a.crus;G.armies=G.armies.filter(x=>x!==a);return o}return a}
async function animMoves(list){const vis=visible(G.player),items=list.filter(m=>m.pts.length>1&&(m.a.f===G.player||m.pts.some(([x,y])=>{const g=grid[(y|0)*MW+(x|0)];return g>=0&&vis.has(g)})));if(!items.length)return;
 renderOverlay();const per=SET.anim==='fast'?110:260;
 const gs=items.map(m=>{svg.querySelectorAll(`.army[data-a="${m.a.id}"]`).forEach(n=>n.style.opacity=0);const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML=`<path d="M0 6V-24" stroke="#2b2115" stroke-width="2"/><path d="M1-24h21l-5 7 5 7H1z" fill="${FAC[m.a.f].color}" stroke="#2b2115" stroke-width="1.3"/>`;svg.appendChild(g);return{g,pts:m.pts}});
 const T=per*Math.max(...items.map(m=>m.pts.length-1));const t0=performance.now();
 await new Promise(res=>{const step=now=>{const k=clamp((now-t0)/T,0,1);for(const o of gs){const segs=o.pts.length-1,u=Math.min(segs,k*T/per),i=Math.min(segs-1,Math.floor(u)),f=u-i,[x0,y0]=o.pts[i],[x1,y1]=o.pts[i+1];o.g.setAttribute('transform',`translate(${lerp(x0,x1,f)+12} ${lerp(y0,y1,f)-8})`)}if(k<1)requestAnimationFrame(step);else res()};requestAnimationFrame(step)});
 gs.forEach(o=>o.g.remove())}
/* ---------- naval ---------- */
const fleetStr=x=>x.s.reduce((t,s)=>t+SHIP[s.t].str*s.hp/100,0)*fx(x.f,'ship',1);
const fleetCap=x=>x.s.reduce((t,s)=>t+SHIP[s.t].cap,0);
function fleetAt(f,pid){return G.fleets.find(x=>x.f===f&&x.p===pid)}
function sailTargets(a){const fl=fleetAt(a.f,a.p);if(!fl||fleetCap(fl)<a.u.length||a.mp<maxMp(a)||fl.mp<=0||G.p[a.p].o!==a.f)return[];return fleetReach(fl).filter(j=>{const q=G.p[j];return q.o===a.f||atWar(a.f,q.o)})}
async function sail(a,id){const fl=fleetAt(a.f,a.p),q=G.p[id];const from=[[G.p[a.p].x,G.p[a.p].y],FANCH[a.p],FANCH[id],[q.x,q.y]];
 fl.mp=0;await moveFleet(fl,id,true);if(!G.fleets.includes(fl)){a.mp=0;return}
 if(SET.anim!=='off')await animMoves([{a,pts:from}]);
 if(q.o===a.f){a.p=id;a.mp=0;log(`An army lands at ${q.name}.`,'',[a.f]);return}
 await attack(a,id,{naval:true})}
async function moveFleet(x,to,carrying){const d=SEAD[x.p][to];x.mp=Math.max(0,x.mp-d);x.p=to;
 const foes=G.fleets.filter(y=>y.p===to&&y.f!==x.f&&atWar(x.f,y.f));if(foes.length)await navalBattle(x,foes);
 updBlockades()}
async function navalBattle(x,foes){if(isHuman(x.f)||foes.some(y=>isHuman(y.f)))return navalScreen(x,foes);return navalAuto(x,foes)}
async function navalAuto(x,foes){const sa=fleetStr(x),sd=foes.reduce((t,y)=>t+fleetStr(y),0)*(isHuman(foes[0].f)?1:DIFF[G.diff].str),r=sa/(sa+sd+1e-9)+(R()-.5)*.2,win=r>.5,dom=Math.abs(r-.5)*2;
 const hit=(fl,fr)=>{fl.s.forEach(s=>s.hp-=Math.round(100*fr*(.6+R()*.8)));fl.s=fl.s.filter(s=>s.hp>10)};
 if(win){hit(x,.4*(1-dom));foes.forEach(y=>hit(y,.6+dom))}else{foes.forEach(y=>hit(y,.4*(1-dom)));hit(x,.6+dom)}
 G.fleets=G.fleets.filter(y=>y.s.length);const loser=win?foes:[x];for(const y of loser)if(G.fleets.includes(y)){const home=owned(y.f).filter(p=>COAST[p.id]).sort((a,b)=>SEAD[y.p][a.id]-SEAD[y.p][b.id])[0];if(home&&SEAD[y.p][home.id]<200)y.p=home.id;else G.fleets=G.fleets.filter(z=>z!==y)}
 const hs=[x.f,foes[0].f].filter(isHuman);AU.sfx('boom');
 if(hs.length)await modal(`<h2>Sea battle off ${esc(G.p[x.p].name)}</h2><p>${esc(FAC[win?x.f:foes[0].f].name)} wins the battle at sea${dom>.5?', sinking most of the enemy':''}.</p>`,[{t:'Continue',v:1}]);
 else if(hs.length===0&&(isHuman(G.p[x.p].o)))log(`Sea battle off ${G.p[x.p].name}.`)}
function updBlockades(){for(const p of G.p)p.blockade=COAST[p.id]&&p.o!=='reb'&&G.fleets.some(x=>x.p===p.id&&x.f!==p.o&&atWar(x.f,p.o))}

