/* ================= AI ================= */
function aiNear(f,h){if(atWar(f,h))return true;const mine=new Set(owned(h).map(p=>p.id));for(const p of owned(f))for(const j of ADJ[p.id]){if(mine.has(j))return true;for(const k of ADJ[j])if(mine.has(k))return true}return false}
async function aiTurn(f){if(f==='reb'){await rebTurn();return}
 collect(f);const ev=FAC[f].ev;
 if(!ev){const far=SET.aiQuick&&!G.humans.some(h=>aiNear(f,h));if(!far&&G.turn%3===FO.indexOf(f)%3)await aiDiplo(f);aiTax(f);aiBuild(f);if(!far&&G.turn%3===0)aiAgents(f)}
 aiRecruit(f);await aiFleets(f);
 for(const p of owned(f))if(p.siege){const ins=armiesAt(p.id,f),bs=armiesAt(p.id,p.siege.f);if(ins.length&&bs.length&&ins.reduce((s,a)=>s+astr(a),0)>bs.reduce((s,a)=>s+astr(a),0)*1.3){const a=ins.sort((x,y)=>astr(y)-astr(x))[0];await runBattle(mkBattle('sally',a,p))}}
 aiPlan(f);
 let yc=0;for(const a of G.armies.filter(x=>x.f===f)){if(!G.armies.includes(a)||!G.fac[f].alive)continue;await aiMove(a);if(++yc%3===0)await sleep(0);if(!G.humans.some(h=>G.fac[h].alive))return}}
function aiTax(f){const lowO=owned(f).some(p=>order(p)<38);G.fac[f].tax=lowO?0:(G.diff>=2&&owned(f).every(p=>order(p)>65)?2:1)}
function neighbours(f){const s=new Set();owned(f).forEach(p=>ADJ[p.id].forEach(i=>{const o=G.p[i].o;if(o!==f&&o!=='reb'&&G.fac[o]&&G.fac[o].alive)s.add(o)}));return[...s]}
async function aiDiplo(f){const D=DIFF[G.diff],F=G.fac[f],P=PERS[F.pers]||PERS.balanced,my=fstr(f),wars=realms().filter(o=>o!==f&&o!=='reb'&&atWar(f,o)&&!hostileAlways(o));
 for(const o of wars){const k=wk(f,o),len=G.turn-G.war[k];if(FAC[o].ev&&o!=='ake')continue;
  if(isHuman(o)){if(len>4&&my<fstr(o)*.55&&R()<.3*P.peace){const v=await modal(`<h2>${shield(f,30)} ${esc(FAC[f].name)} sues for peace</h2><p>${esc(FAC[o].name)}: their envoys ask for an end to the war${my<fstr(o)*.3?' and offer 400 gold':''}.</p>`,[{t:'Fight on',v:0,cls:'ghost'},{t:'Accept peace',v:1}]);if(v){makePeace(f,o);if(my<fstr(o)*.3){G.gold[f]-=400;G.gold[o]+=400}log(`Peace between ${FAC[o].name} and ${FAC[f].name}.`,'good',[o])}}
   else if(my>fstr(o)*3&&len>6&&R()<.15){const v=await modal(`<h2>${shield(f,30)} ${esc(FAC[f].name)} demands submission</h2><p>${esc(FAC[o].name)}: become their vassal (paying a fifth of your income each turn) and the war ends. Refuse and it continues.</p>`,[{t:'Refuse',v:0,cls:'ghost'},{t:'Submit',v:1}]);if(v){makePeace(f,o);G.vassal[o]=f;log(`${FAC[o].name} becomes a vassal of ${FAC[f].name}.`,'war',[o])}}}
  else if(len>8&&R()<.07*P.peace)makePeace(f,o);
  else if(my>fstr(o)*4&&len>6&&R()<.2&&!isHuman(o)){makePeace(f,o);G.vassal[o]=f;log(`${FAC[o].name} submits to ${FAC[f].name} as a vassal.`)}}
 if(F.excom===false&&P.pope&&wars.some(o=>relOf(o)==='cat')&&F.stand<30){const o=wars.find(x=>relOf(x)==='cat'&&!isHuman(x));if(o)makePeace(f,o)}
 for(const o of neighbours(f)){if(atWar(f,o))continue;const k=wk(f,o),a=att(f,o);
  if(!G.trade[k]&&R()<.06*P.trade&&a>-10){if(isHuman(o)){const v=await modal(`<h2>${shield(f,30)} A trade offer</h2><p>${esc(FAC[f].name)} proposes a trade agreement with ${esc(FAC[o].name)}.</p>`,[{t:'Decline',v:0,cls:'ghost'},{t:'Sign',v:1}]);if(v){G.trade[k]=1;log(`Trade agreement with ${FAC[f].name}.`,'good',[o])}else adjAtt(f,o,-5)}else G.trade[k]=1}
  if(!G.ally[k]&&a>35&&R()<.05){const common=wars.some(w=>atWar(o,w));if(common||R()<.3){if(isHuman(o)){const v=await modal(`<h2>${shield(f,30)} An alliance</h2><p>${esc(FAC[f].name)} (${attLabel(a).toLowerCase()} towards you) proposes an alliance. Allies join each other’s wars and share sight of their lands.</p>`,[{t:'Decline',v:0,cls:'ghost'},{t:'Ally',v:1}]);if(v){G.ally[k]=1;log(`Alliance with ${FAC[f].name}.`,'good',[o])}}else{G.ally[k]=1;log(`${FAC[f].name} and ${FAC[o].name} form an alliance.`)}}}
  if(isHuman(o)&&F.pers==='aggressive'&&my>fstr(o)*2&&R()<.04&&G.turn-(F.lastDemand||0)>10){F.lastDemand=G.turn;const amt=Math.round(clamp(G.gold[o]*.25,200,800)/50)*50;const v=await modal(`<h2>${shield(f,30)} ${esc(FAC[f].name)} demands tribute</h2><p>Pay ${amt} gold, or face their displeasure.</p>`,[{t:'Refuse',v:0,cls:'ghost'},{t:`Pay ${amt}`,v:1}]);
   if(v&&G.gold[o]>=amt){G.gold[o]-=amt;G.gold[f]+=amt;adjAtt(f,o,15)}else{adjAtt(f,o,-20);if(R()<.4)declareWar(f,o)}}
  if(isHuman(o)&&!G.marr[k]&&a>20&&R()<.03){const d=G.chars.find(c=>c.f===f&&c.alive&&c.fam&&!c.male&&!c.sp&&c.age>=16);const s=G.chars.find(c=>c.f===o&&c.alive&&c.fam&&c.male&&!c.sp&&c.age>=16);
   if(d&&s){const v=await modal(`<h2>${shield(f,30)} A marriage proposal</h2><p>${esc(FAC[f].name)} offers the hand of ${esc(d.first)} to ${esc(charName(s))}. A marriage binds the two houses.</p>`,[{t:'Decline',v:0,cls:'ghost'},{t:'Accept',v:1}]);if(v){d.sp=charName(s);s.sp=d.first+' '+FAC[f].dyn;G.marr[k]=1;addClaim(f,o);log(`${charName(s)} marries ${d.first} of ${FAC[f].name}. Your house now has a claim to the throne of ${FAC[f].name}.`,'good',[o])}}}}
 const rebFront=owned(f).some(p=>ADJ[p.id].some(i=>G.p[i].o==='reb'));
 if(wars.length===0&&(!rebFront||R()<.05*D.aggr*P.war)){let best=null,bs=0;
  for(const o of neighbours(f)){if(atWar(f,o)||FAC[o].ev||G.vassal[f]===o||G.vassal[o]===f)continue;const ratio=my/fstr(o),a=att(f,o);const ag=isHuman(o)?D.aggr:1;const s=ratio*ag*P.war*(.7+R()*.6)-a/40-(G.ally[wk(f,o)]?3:0);if(ratio>1.05&&s>bs&&a<30){bs=s;best=o}}
  if(best&&R()<.12*(isHuman(best)?D.aggr:1)*P.war){declareWar(f,best);if(isHuman(best))await modal(`<h2>${shield(f,30)} War!</h2><p>${esc(FAC[f].name)} has declared war on ${esc(FAC[best].name)}.</p>`,[{t:'To arms',v:1}])}}}
function aiBuild(f){const n=G.diff>=2?2:1;let done=0;
 for(const p of owned(f).sort(()=>R()-.5)){if(done>=n||G.gold[f]<700)return;if(p.q.length||p.siege)continue;const o=order(p),cap=capOf(f)===p,opts=[];
  for(const b in BLD){const l=p.b[b];if(l>=maxLvl(p,b))continue;const c=BLD[b].cost[l];if(c>G.gold[f]-400)continue;
   const s={guard:isFront(f,p.id)?.7:.1,market:p.w/100*1.4,farm:1.1,barracks:cap||p.type==='castle'?1.4:.45,stables:p.type==='castle'?1.2:.3,walls:isFront(f,p.id)?1.2:.15,church:o<55?2:relOf(f)==='cat'?.5:.2,port:.5+RES[p.res][1]/40}[b];opts.push({b,c,s:s/(l+1)*(.8+R()*.4)})}
  if(!opts.length)continue;opts.sort((x,y)=>y.s-x.s);const o2=opts[0];G.gold[f]-=o2.c;p.q.push({k:o2.b,lv:p.b[o2.b]+1,turns:(p.b[o2.b]+1)*2,total:(p.b[o2.b]+1)*2,cost:o2.c});done++}}
function aiRecruit(f){const ps=owned(f).filter(p=>!p.siege),maxA=Math.ceil(ps.length/3)+1+(FAC[f].ev?2:0);
 ps.sort((a,b)=>(isFront(f,b.id)-isFront(f,a.id))||((capOf(f)===b)-(capOf(f)===a)));
 for(const p of ps){
  if(!armiesAt(p.id,f).some(a=>genOf(a))&&G.armies.filter(a=>a.f===f&&genOf(a)).length<maxA&&G.gold[f]>700&&isFront(f,p.id)){const fam=idleFamily(f)[0];let c=fam;if(!c){G.gold[f]-=300;c=newChar(f,{...candidate(f,p.id),role:'cmd'})}const ar=newArmy(f,p.id,[],c.id);resetMp(ar);ar.mp=0}
  while(p.train.length<3){if(net(f)<-15&&G.gold[f]<900)return;const arm=armiesAt(p.id,f).find(a=>a.u.length<16)||{u:[]};
   const opts=avail(f,p).filter(t=>(p.pool[t]||0)>=1&&U[t].cost<=G.gold[f]-100&&(net(f)-U[t].up>=-10||G.gold[f]>1200)&&t!=='peasant');if(!opts.length)break;
   const cnt={inf:0,rng:0,cav:0};[...arm.u.map(u=>u.t),...p.train].forEach(t=>{if(U[t]&&!U[t].gen)cnt[ucls(t)]++});const tot=cnt.inf+cnt.rng+cnt.cav+1,want={inf:.45,rng:.3,cav:.25};
   const cls=Object.keys(want).sort((x,y)=>(cnt[x]/tot-want[x])-(cnt[y]/tot-want[y]))[0];
   let pool=opts.filter(t=>ucls(t)===cls&&(t!=='militia'||G.diff===0));if(!pool.length)pool=opts;
   pool.sort((x,y)=>U[y].cost-U[x].cost);const t=G.diff===0?pick(pool):(R()<.7?pool[0]:pick(pool));
   G.gold[f]-=U[t].cost;p.pool[t]-=1;p.train.push(t)}}
 if(G.gold[f]>2500&&realms().some(o=>o!=='reb'&&atWar(f,o)))for(const a of G.armies.filter(x=>x.f===f&&genOf(x)&&x.u.length<16)){const rg=regionOf(a.p);if(!rg)continue;for(const t of MERC[rg].u){if((G.merc[rg][t]||0)>=1&&G.gold[f]>2000&&(!U[t].yr||G.year>=U[t].yr)){G.merc[rg][t]-=1;G.gold[f]-=Math.round(U[t].cost*1.3);a.u.push(mu(t,1,1))}}}}
function aiAgents(f){for(const h of G.humans){if(!G.fac[h].alive||!atWar(f,h)||R()>.03+.02*G.diff)continue;
 if(R()<.5){const ts=G.armies.filter(a=>a.f===h&&genOf(a));if(ts.length&&R()<.35){const g=genOf(pick(ts));die(g,`was murdered by a ${FAC[f].name} assassin`)}}
 else{const bp=owned(h).filter(p=>ADJ[p.id].some(i=>G.p[i].o===f));if(bp.length){const p=pick(bp);p.incite=3;log(`${FAC[f].name} agents stir unrest in ${p.name}.`,'war',[h])}}}
 for(const p of owned(f))if(relShare(p,f)<60&&R()<.3){const r=relOf(f),o=Object.keys(p.rel).filter(k=>k!==r).sort((a,b)=>p.rel[b]-p.rel[a])[0];const d=Math.min(3,p.rel[o]);p.rel[o]-=d;p.rel[r]+=d}}
async function aiFleets(f){const ports=owned(f).filter(p=>p.b.port&&COAST[p.id]&&!p.siege),want=f==='mor'||f==='miy'||f==='oto'?2:1;
 if(ports.length&&G.fleets.filter(x=>x.f===f).length<want&&G.gold[f]>1500){const p=ports[0];if(p.train.length<3){const t=p.b.port>=2?'galley':'cog';G.gold[f]-=SHIP[t].cost;p.train.push('ship:'+t)}}
 for(const x of G.fleets.filter(y=>y.f===f)){if(x.mp<=0)continue;const rr=fleetReach(x);
  const prey=G.fleets.filter(y=>y.f!==f&&atWar(f,y.f)&&rr.includes(y.p)&&fleetStr(y)*1.3<fleetStr(x));if(prey.length){await moveFleet(x,prey[0].p);continue}
  const bl=rr.filter(j=>G.p[j].o!=='reb'&&atWar(f,G.p[j].o)&&!G.fleets.some(y=>y.p===j&&y.f!==f&&fleetStr(y)>fleetStr(x)*.8));if(bl.length&&fleetStr(x)>=15&&R()<.6){await moveFleet(x,pick(bl));continue}
  if(G.p[x.p].o!==f){const h=rr.find(j=>G.p[j].o===f&&G.p[j].b.port);if(h!=null)await moveFleet(x,h)}}}
function aiPlan(f){const F=G.fac[f],D=DIFF[G.diff];let pl=F.plan;
 if(pl&&(G.p[pl.t].o===f||!atWar(f,G.p[pl.t].o)||G.turn-pl.turn>8||G.p[pl.stage].o!==f))pl=null;
 if(!pl){const cands=G.p.filter(q=>q.o!==f&&atWar(f,q.o)&&ADJ[q.id].some(i=>G.p[i].o===f));if(!cands.length){F.plan=null;return}
  const goals=GOALS[f]||[];const sc=q=>(q.w+q.pop/200+(q.o!=='reb'&&capOf(q.o)===q?80:0)+(goals.includes(q.name)?60:0)+(q.o==='reb'?30:0))/(pdef(q)+200)*(D.plan===0?.4+R()*1.2:.85+R()*.3);
  const t=cands.sort((a,b)=>sc(b)-sc(a))[0];const st=ADJ[t.id].filter(i=>G.p[i].o===f).sort((a,b)=>armiesAt(b,f).reduce((s,x)=>s+astr(x),0)-armiesAt(a,f).reduce((s,x)=>s+astr(x),0))[0];pl={t:t.id,stage:st,turn:G.turn}}
 F.plan=pl}
function recMove(a,pts){if(G._moves)G._moves.push({a,pts})}
async function aiMove(a){const f=a.f,D=DIFF[G.diff];let guard=0;
 while(a&&a.mp>0&&G.armies.includes(a)&&guard++<6){const here=G.p[a.p],my=astr(a),pl=G.fac[f]&&G.fac[f].plan;
  if(here.o===f&&seasonOf(G.month||0)==='winter'&&R()<.7)return;
  if(here.o!==f&&!(here.siege&&here.siege.f===f)&&!canPass(a,here)){retreat(a,here.id);return}
  if(here.o!==f&&here.siege&&here.siege.f===f){
   const eq=eqLevel(here),ds=pdef(here,a.u,eq);aiSiegeWorks(a,here);const e=eqOf(here),S=here.siege,building=(S.works||[]).length>0,ready=here.b.walls===0||(here.b.walls===1?(e.ram||e.lad)&&(eq>=2||!building):(e.ram||e.cat||e.tower||a.u.some(u=>U[u.t].wall))&&(eq>=2||!building)),starving=S.t>=siegeLen(here)-2;
   if(ready&&my>ds*D.thr&&!starving){await attack(a,here.id);return}if(eq>=1&&my>ds*D.thr*2.4&&!starving){await attack(a,here.id);return}
   const threat=ADJ[here.id].reduce((s,i)=>s+armiesAt(i).filter(x=>x.f!==f&&atWar(f,x.f)).reduce((t,x)=>t+astr(x),0),0);
   if(my<ds*.3||(D.plan>=2&&threat>my*1.6)){retreat(a,here.id);if(!armiesAt(here.id,f).length)here.siege=null}return}
  for(const i of ADJ[a.p]){const q=G.p[i];if(q.o===f&&q.siege&&q.siege.f!==f){const bs=armiesAt(i,q.siege.f).reduce((s,x)=>s+astr(x),0);if(my>bs*D.thr){await runBattle(mkBattle('relief',a,q));return}}}
  const rc=reach(a);let best=null,bs=0;const crT=a.crus&&G.pope.crus?G.pope.crus.target:null;
  for(const [i,e] of rc){if(e.kind!=='attack')continue;const q=G.p[i];if(q.siege)continue;const ds=pdef(q,a.u,0),walled=q.b.walls>0;
   const relief=D.plan>=2&&walled?ADJ[i].reduce((s,j)=>s+armiesAt(j,q.o).reduce((t,x)=>t+astr(x),0),0):0;
   const need=(walled?ds*1.15:ds)*D.thr*(G.turn<8&&q.o==='reb'?1.25:1)+relief*.8;if(my>need&&a.u.length>=4){const s=(q.w+(q.o!=='reb'&&capOf(q.o)===q?90:0)+(q.o==='reb'?30:0)+(pl&&pl.t===i?120:0)+(crT===i?300:0))/(ds+60)/(1+e.c/10)*(.8+R()*.4);if(s>bs){bs=s;best=i}}}
  if(best!=null&&!(G.diff===0&&R()<.3)){const path=pathTo(rc,best);const pts=[[here.x,here.y]];for(const st of path.slice(0,-1)){pts.push([G.p[st].x,G.p[st].y]);a=moveArmy(a,st,rc.get(st).c-(rc.get(rc.get(st).prev)?.c||0))}recMove(a,pts);await attack(a,best);return}
  if(a.mp===maxMp(a)&&a.u.length>=8&&R()<.4){const st=sailTargets(a).filter(j=>G.p[j].o!==f&&my>pdef(G.p[j],a.u,0)*D.thr*1.3);if(st.length){await sail(a,pick(st));return}}
  let goal=crT??(pl?pl.stage:null);if(goal==null){const s=stepToFront(f,a.p);goal=s}if(goal==null||goal===a.p)return;
  const hd=hops(goal);let mv=null,md=hd[a.p];for(const [i,e] of rc)if(e.kind==='move'&&hd[i]<md){md=hd[i];mv=i}
  if(mv==null)return;const path=pathTo(rc,mv),pts=[[here.x,here.y]];for(const st of path){pts.push([G.p[st].x,G.p[st].y]);a=moveArmy(a,st,rc.get(st).c-(rc.get(rc.get(st).prev)?.c||0));if(a.crus)a.crusIdle=0}recMove(a,pts)}}
function stepToFront(f,start){if(isFront(f,start))return null;const prev=new Map([[start,-1]]),q=[start];
 while(q.length){const id=q.shift();for(const n of ADJ[id]){if(prev.has(n)||G.p[n].o!==f)continue;prev.set(n,id);if(isFront(f,n))return n;q.push(n)}}return null}
async function rebTurn(){for(const a of G.armies.filter(x=>x.f==='reb')){if(!G.armies.includes(a))continue;const here=G.p[a.p],my=astr(a);
  if(here.o!=='reb'){if(!here.siege){here.siege={f:'reb',t:0,eq:{lad:0,ram:0,cat:0,tower:0},works:[]}}if(here.siege.f!=='reb'){retreat(a,here.id);continue}const eq=eqLevel(here),ds=pdef(here,a.u,eq);if(eq>=1&&my>ds*1.3)await attack(a,here.id);continue}
  if(R()<.06){G.armies=G.armies.filter(x=>x!==a);continue}
  const t=ADJ[a.p].map(i=>G.p[i]).filter(q=>q.o!=='reb'&&!q.siege&&my>pdef(q,a.u,0)*.6).sort((x,y)=>pdef(x)-pdef(y))[0];
  if(t){recMove(a,[[here.x,here.y],[t.x,t.y]]);if(t.b.walls)startSiege(a,t);else await attack(a,t.id)}}
 for(const x of G.fleets.filter(y=>y.f==='reb')){const rr=fleetReach(x);if(!rr.length)continue;const tgt=rr.filter(j=>G.p[j].o!=='reb');if(tgt.length)await moveFleet(x,pick(tgt));if(R()<.08)G.fleets=G.fleets.filter(y=>y!==x)}
 for(const x of G.fleets)if(x.f==='reb')x.mp=45;updBlockades()}

function aiSiegeWorks(a,q){if(!a||!q.siege)return;const S=q.siege;S.works=S.works||[];S.eq=S.eq||{lad:0,ram:0,cat:0,tower:0};const has2=k=>S.eq[k]+S.works.filter(w=>w.k===k).length;const f=a.f,g=k=>f==='reb'||G.gold[f]>-400||k==='lad'||k==='ram';
 if(!has2('lad')&&g('lad'))queueWork(a,q,'lad');if(!has2('ram')&&g('ram'))queueWork(a,q,'ram');if(q.b.walls>=1&&has2('cat')<(q.b.walls>=3?2:1)&&g('cat'))queueWork(a,q,'cat');if(q.b.walls>=2&&has2('tower')<1&&g('tower'))queueWork(a,q,'tower')}

/* ================= DIPLOMACY & FAMILY UI ================= */
function dipActions(f,o){const k=wk(f,o),w=atWar(f,o),a=att(f,o),ps=fstr(f),os=fstr(o),P=PERS[G.fac[o].pers]||PERS.balanced,herald=G.chars.some(c=>c.f===f&&c.alive&&has(c,'herald'))?.1:0,rel=a/200+herald+DIFF[G.diff].acc*(isHuman(o)?0:1),acts=[];
 if(FAC[o].ev&&o!=='ake')return[];
 if(w){acts.push({k:'peace',n:'Propose peace',c:.22+(ps/os-1)*.3+rel+(P.peace-1)*.3-(G.turn-G.war[k]<4?.3:0)});acts.push({k:'peaceg',n:'Offer peace and 500 gold',c:.4+(ps/os-1)*.3+rel+(P.peace-1)*.3,cost:500})}
 else{acts.push({k:'war',n:G.ally[k]?'Declare war (breaks alliance!)':'Declare war',c:1,war:1});
  acts.push(G.trade[k]?{k:'untrade',n:'End trade agreement',c:1}:{k:'trade',n:'Propose trade agreement',c:.5+rel*1.2+(P.trade-1)*.3});
  acts.push(G.ally[k]?{k:'unally',n:'Break alliance',c:1}:{k:'ally',n:'Propose alliance',c:-.1+a/80+herald});
  if(!G.access[f+'>'+o]&&!G.ally[k])acts.push({k:'access',n:'Ask for military access',c:.25+a/100+herald});
  if(G.vassal[o]!==f&&ps>os*2.5)acts.push({k:'vassal',n:'Demand they become your vassal',c:-.3+(ps/os)/12+(G.ally[k]?.1:0)});
  acts.push({k:'tribute',n:'Demand 400 gold tribute',c:-.2+(ps/os)/8});
  acts.push({k:'gift',n:'Send a gift (300 gold)',c:1,cost:300});
  const d=G.chars.find(c=>c.f===f&&c.alive&&c.fam&&!c.male&&!c.sp&&c.age>=16),s=G.chars.find(c=>c.f===o&&c.alive&&c.fam&&c.male&&!c.sp&&c.age>=16);
  if(d&&s&&!G.marr[k])acts.push({k:'marry',n:`Offer ${d.first} in marriage to ${charName(s)}`,c:.35+a/100+herald,d:d.id,s:s.id})}
 return acts.map(x=>({...x,c:clamp(x.c,.02,.98)}))}
function diplomacy(){const f=G.player,ps=fstr(f);let open=null;
 const draw=box=>{const rows=realms().filter(o=>o!==f&&o!=='reb').map(o=>{const k=wk(f,o),w=atWar(f,o),a=att(f,o);
  const tags=[w?'<span class="tag w">War</span>':'<span class="tag p">Peace</span>',G.trade[k]?'<span class="tag t">Trade</span>':'',G.ally[k]?'<span class="tag a">Allied</span>':'',G.vassal[o]===f?'<span class="tag v">Your vassal</span>':'',hasClaim(f,o)?'<span class="tag a" title="If their main line dies out, you may inherit their domain">Your claim</span>':'',raided(f,o)?'<span class="tag w">Trade raided</span>':'',G.vassal[f]===o?'<span class="tag v">Your overlord</span>':'',G.access[f+'>'+o]?'<span class="tag n">Access</span>':'',G.marr[k]?'<span class="tag n">Married</span>':'',G.fac[o].excom?'<span class="tag w">Chōteki</span>':''].join(' ');
  const acts=open===o?`<tr><td colspan="5"><div class="dacts">${dipActions(f,o).map((x,i)=>`<button class="sm ${x.war?'war':'lite'}" data-da="${i}" data-o="${o}" ${x.cost&&G.gold[f]<x.cost||G.dipT[o+x.k]===G.turn?'disabled':''}>${esc(x.n)}${x.c<1?` · ${pct(x.c)}`:''}</button>`).join('')||'<small>They will not treat with you.</small>'}</div></td></tr>`:'';
  return`<tr><td>${shield(o,22)} <b>${esc(FAC[o].name)}</b>${isHuman(o)?' <small>(human)</small>':''}<br><small>${PERS[G.fac[o].pers]?PERS[G.fac[o].pers].n+' · ':''}${RELN[relOf(o)]} · rep ${Math.round(G.fac[o].rep??0)}</small></td><td class="n">${owned(o).length}</td><td class="n">${fmt(fstr(o))}</td><td>${tags}<br><small>${attLabel(a)} (${a})</small></td><td><button class="sm" data-open="${o}">${open===o?'Close':'Talk'}</button></td></tr>${acts}`}).join('');
  box.querySelector('#dipT').innerHTML=`<tr><th>Clan</th><th class="n">Prov.</th><th class="n">Strength</th><th>Relations</th><th></th></tr>${rows}`};
 modal(`<h2>Diplomacy</h2><p>Your strength: <b>${fmt(ps)}</b> · reputation <b>${Math.round(G.fac[f].rep)}</b>. Trade partners: <b>${partners(f).length}</b>. Breaking alliances or recent peace treaties ruins your reputation; clans remember. Wakō pirates and Ainu war bands cannot be reasoned with.</p><div style="overflow-x:auto"><table class="dip" id="dipT"></table></div><p class="hint" id="dipM"></p>`,[{t:'Close',v:1}],{wide:true,onOpen:box=>{draw(box);
  box.onclick=async e=>{const ob=e.target.closest('[data-open]');if(ob){open=open===ob.dataset.open?null:ob.dataset.open;return draw(box)}
   const b=e.target.closest('[data-da]');if(!b)return;const o=b.dataset.o,x=dipActions(f,o)[+b.dataset.da];if(!x)return;const k=wk(f,o);G.dipT[o+x.k]=G.turn;
   let ok=x.c>=1;if(x.c<1){if(isHuman(o)){ok=!!await modal(`<h2>${shield(o,30)} ${esc(FAC[o].name)}, decide</h2><p>${esc(FAC[f].name)}: ${esc(x.n)}.</p><p class="hint">Hot-seat: hand the device to the ${esc(FAC[o].name)} player.</p>`,[{t:'Refuse',v:0,cls:'ghost'},{t:'Accept',v:1}]);setTimeout(diplomacy,0)}else ok=R()<x.c}
   let msg='';
   if(x.k==='war'){declareWar(f,o);msg='War is declared.'}
   else if(x.k==='untrade'){delete G.trade[k];msg='Trade ended.'}
   else if(x.k==='unally'){delete G.ally[k];repAdj(f,-5);memory(o,f,'broken alliance',15);msg='The alliance is broken.'}
   else if(x.k==='gift'){G.gold[f]-=300;G.gold[o]+=300;adjAtt(f,o,12);msg='They receive your gift graciously.'}
   else if(!ok){msg='They refuse.';if(x.k==='tribute'||x.k==='vassal'){adjAtt(f,o,-15);if(R()<.3&&!isHuman(o)){declareWar(o,f);msg='They refuse, and declare war!'}}}
   else{if(x.k==='peace'||x.k==='peaceg'){makePeace(f,o);if(x.cost){G.gold[f]-=x.cost;G.gold[o]+=x.cost}msg='Peace is agreed.'}
    else if(x.k==='trade'){G.trade[k]=1;msg='Trade agreement signed.'}
    else if(x.k==='ally'){G.ally[k]=1;msg='You are now allies.'}
    else if(x.k==='access'){G.access[f+'>'+o]=1;msg='Your armies may cross their lands.'}
    else if(x.k==='vassal'){G.vassal[o]=f;msg=`${FAC[o].name} bends the knee.`}
    else if(x.k==='tribute'){const t=Math.min(400,Math.max(0,G.gold[o]));G.gold[o]-=t;G.gold[f]+=t;adjAtt(f,o,-10);msg=`They pay ${t} gold.`}
    else if(x.k==='marry'){const d=G.chars.find(c=>c.id===x.d),s=G.chars.find(c=>c.id===x.s);d.sp=charName(s);s.sp=d.first+' '+FAC[f].dyn;G.marr[k]=1;addClaim(f,o);msg=`${d.first} marries ${charName(s)}.`}}
   log(`${FAC[f].name} → ${FAC[o].name}: ${x.n}. ${msg}`,ok?'good':'',[f,o]);const m=box.querySelector('#dipM');if(m)m.textContent=msg;draw(box);render()}}}).then(render)}
function familyTree(f){const roots=G.chars.filter(c=>c.f===f&&c.fam&&c.par==null);
 const node=c=>{const kids=G.chars.filter(x=>x.par===c.id).sort((a,b)=>b.age-a.age);const a=commanding(c);
  return`<li><span class="fm ${c.alive?'':'dead'}">${portrait(c,f,34)}<b>${esc(c.male?charName(c):c.first)}</b> ${c.alive?`· ${c.age}`:`· d. ${c.died}`}${c.role==='king'&&c.alive?' · <span class="tag t">Ruler</span>':c.role==='heir'&&c.alive?' · <span class="tag p">Heir</span>':''}${c.sp?` <small>⚭ ${esc(c.sp)}</small>`:''}${a?` <small>· commands at ${esc(G.p[a.p].name)}</small>`:''}${c.male&&c.alive&&(c.perks.length||c.ret.length)?perkTags(c):''}${!c.male&&c.alive&&!c.sp&&c.age>=16&&f===G.player?` <button class="sm lite" data-wed="${c.id}">Marry to a general</button>`:''}</span>${kids.length?`<ul>${kids.map(node).join('')}</ul>`:''}</li>`};
 const idle=idleFamily(f),cap=capOf(f);
 modal(`<h2>The House of ${esc(FAC[f].dyn)}</h2><p class="hint">Family members age a year every twelve turns, marry, have children, and come of age at 16 to lead armies. Daughters can be married to loyal generals or to the heirs of other clans through Diplomacy. When the ruler dies the heir succeeds; if the line fails, order suffers.</p><ul class="tree">${roots.map(node).join('')}</ul>
 ${idle.length&&cap&&f===G.player?`<h3 style="margin-top:14px">Ready to command</h3>${idle.map(c=>`<div class="row"><span class="nm">${esc(charName(c))}, ${c.age}</span><button class="sm" data-raise="${c.id}">Raise army at ${esc(cap.name)}</button></div>`).join('')}`:''}`,[{t:'Close',v:1}],{wide:true}).then(render);
 $('.mbox').onclick=async e=>{const b=e.target.closest('[data-raise]');if(b){const c=G.chars.find(x=>x.id===+b.dataset.raise);placeCommander(c,cap.id);b.outerHTML='<span class="tag p">Army raised</span>';return}
  const w=e.target.closest('[data-wed]');if(w){const d=G.chars.find(x=>x.id===+w.dataset.wed),gs=G.chars.filter(c=>c.f===f&&c.alive&&!c.fam&&c.male&&!c.sp);if(!gs.length){w.outerHTML='<small>No unmarried generals.</small>';return}
   const g=gs.sort((a,b)=>a.loyal-b.loyal)[0];d.sp=charName(g);g.sp=d.first+' '+FAC[f].dyn;g.loyal=10;g.inlaw=1;w.outerHTML=`<span class="tag p">Married to ${esc(charName(g))}; his loyalty is now 10</span>`;log(`${d.first} marries ${charName(g)}.`,'good',[f])}}}

