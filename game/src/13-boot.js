/* ================= MENU & BOOT ================= */
let choice={hs:false,fs:['oda'],d:1,l:'short',sc:1,tut:true,sy:1550};
function showTitle(){for(const k of ['camp','battle','custom','menu'])$('#'+k).hidden=true;$('#title').hidden=false;window.scrollTo(0,0)}
function showMenu(){$('#title').hidden=true;$('#camp').hidden=true;$('#battle').hidden=true;$('#custom').hidden=true;$('#menu').hidden=false;$('#contBtn').hidden=!loadSave();renderMenu()}
function renderMenu(){$('#facs').innerHTML=FO.map(f=>{const n=PD.filter(p=>p[4]===f).length,i=choice.fs.indexOf(f);return`<button class="fcard ${i>=0?'on':''}" data-f="${f}">${choice.hs&&i>=0?`<span class="pn">P${i+1}</span>`:''}${shield(f,40)}<span><b>${esc(FAC[f].name)}</b><small>${esc(FAC[f].blurb)}</small><small>${n} provinces · led by ${esc(FAC[f].dyn+' '+(FAC[f].k0?FAC[f].k0[0]:''))} · ${RELN[FAC[f].rel]}</small><small><em>${esc(FAC[f].perk.n)}</em> · ${UNIQ[f].map(t=>esc(U[t].n)).join(', ')}</small></span></button>`}).join('');
 const seg=(id,label,k,opts)=>{$(id).innerHTML=`<span>${label}</span>`+opts.map(([v,t])=>`<button class="sm ${choice[k]===v?'on':''}" data-k="${k}" data-v='${JSON.stringify(v)}'>${t}</button>`).join('')};
 seg('#modeSeg','Players','hs',[[false,'Single player'],[true,'Hot-seat (2–4)']]);
 $('#modeNote').textContent=choice.hs?`Pick 2 to 4 clans (${choice.fs.length} chosen). Players take turns on this device.`:'Pick your clan.';
 seg('#diffSeg','AI difficulty','d',DIFF.map((d,i)=>[i,d.n]));seg('#lenSeg','Campaign','l',[['short','Short: 35 provinces'],['long','Long: 60 provinces']]);
 seg('#scaleSeg','Unit size','sc',[[1,'Normal'],[1.5,'Large'],[2,'Huge']]);seg('#tutSeg','Tutorial','tut',[[true,'On'],[false,'Off']]);seg('#sySeg','Start year','sy',[[1550,'1550'],[1553,'1553 (Kawanakajima)'],[1560,'1560 (Okehazama)'],[1570,'1570 (Anegawa)'],[1582,'1582 (Honnō-ji)']]);
 $('#startBtn').disabled=!grid||(choice.hs&&choice.fs.length<2)}
$('#menu').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;AU.sfx('click');
 if(b.dataset.f){const f=b.dataset.f;if(choice.hs){const i=choice.fs.indexOf(f);if(i>=0)choice.fs.splice(i,1);else if(choice.fs.length<4)choice.fs.push(f)}else choice.fs=[f]}
 else if(b.dataset.k){choice[b.dataset.k]=JSON.parse(b.dataset.v);if(b.dataset.k==='hs'){if(!choice.hs)choice.fs=choice.fs.slice(0,1);if(!choice.fs.length)choice.fs=['oda']}}else return;renderMenu()});
$('#titleGo').onclick=()=>showMenu();$('#titleBack').onclick=showTitle;
{const pe=$('#petals');let h='';for(let i=0;i<22;i++)h+=`<i style="left:${Math.round(Math.random()*110)}%;animation-duration:${(9+Math.random()*9).toFixed(1)}s;animation-delay:${(-Math.random()*18).toFixed(1)}s;transform:scale(${(.6+Math.random()*.7).toFixed(2)})"></i>`;pe.innerHTML=h}
$('#helpBtn0').onclick=help;$('#cbBtn').onclick=()=>{if(grid)showCustom()};$('#encBtn0').onclick=()=>{if(!G)G={scale:choice.sc};encyclopedia()};$('#loadBtn').onclick=loadCode;
$('#startBtn').onclick=()=>{newGame(choice.fs.slice(),choice.d,choice.l,choice.sc,choice.tut,choice.sy);enterCamp()};
mapFxStart();
$('#slotsBtn0').onclick=()=>savesScreen(false);
$('#mapmodes')&&$('#mapmodes').addEventListener('click',e=>{const b=e.target.closest('[data-mm]');if(b)setMapMode(b.dataset.mm)});
$('#contBtn').onclick=()=>{const s=loadSave();if(s){G=s;migrate();enterCamp()}};
function newGame(hum,diff,len,scale=1,tutOn=true,sy=1550){const ord=FO.filter(f=>hum.includes(f));
 G={v:3,humans:ord,player:ord[0],diff,len,target:len==='short'?35:60,scale,year:sy,month:2,flav:{},turn:1,gold:{},fac:{},p:[],armies:[],fleets:[],chars:[],agents:[],war:{},warBy:{},peaceAt:{},trade:{},ally:{},vassal:{},access:{},marr:{},attB:{},memory:[],dipT:{},merc:{},pope:{crus:null,next:8},missions:{},summary:{},ev:{},log:[],plague:0,bd:0,won:{},over:0,nid:1,sel:null,order:[...FO,'reb'],tut:{on:tutOn,done:{}}};
 const persK=Object.keys(PERS);
 for(const f of FO){G.fac[f]={alive:true,tax:1,cap:null,rel:FAC[f].rel,stand:FAC[f].rel==='cat'?50:null,excom:false,rep:60,pers:isHuman(f)?null:pick(persK)};G.gold[f]=isHuman(f)?5000:Math.round(5000*DIFF[diff].gold)}
 G.fac.reb={alive:true,tax:1,cap:null,rel:'cat',stand:null,rep:0};G.fac.pap={alive:true,tax:1,cap:null,rel:'cat',stand:null,rep:100,pers:'cautious'};G.gold.pap=0;
 G.p=PD.map((d,i)=>{const castle=CASTLES.includes(d[0]);return{id:i,name:d[0],x:d[1],y:d[2],w:d[3],o:d[4],res:d[7],type:castle?'castle':'city',pop:Math.round(d[3]*d[3]/2.2),grow:0,b:{guard:0,farm:0,market:d[3]>=150?1:0,barracks:d[6]?1:0,stables:d[6]||castle?1:0,walls:castle?Math.max(1,d[5]):d[5],church:d[6]?1:0,port:0},q:[],train:[],pool:{},gar:[],conq:0,incite:0,sabo:0,siege:null,rel:rel0(d[0]),her:0,blockade:false}});
 PD.forEach((d,i)=>{if(d[6])G.fac[d[4]].cap=i});
 const sea=['mor','miy','oto','shi','hoj'];
 G.p.forEach(p=>{p.gar=garTpl(p).map(t=>mu(t));if(COAST[p.id]&&sea.includes(p.o)&&capOf(p.o)===p)p.b.port=1;if(p.o!=='reb')for(const t of avail(p.o,p))p.pool[t]=Math.ceil(poolCap(p,t)/2)});
 for(const rg in MERC){G.merc[rg]={};for(const t of MERC[rg].u)G.merc[rg][t]=1}
 const hist=sy<=1555;
 for(const f of FO){const ps=owned(f),cap=capOf(f),F=FAC[f],k0=hist&&F.k0;
  const king=newChar(f,{fam:true,role:'king',first:k0?k0[0]:undefined,age:k0?k0[1]:38+Math.floor(R()*10),sp:pick(F.lady)});
  const fam=(o,dflt)=>o&&hist?newChar(f,{fam:true,first:o[0],age:o[1],par:o[2]==='son'?king.id:null}):dflt();
  const heir=fam(F.h0,()=>king.age>=38?newChar(f,{fam:true,age:16+Math.floor(R()*6),par:king.id}):newChar(f,{fam:true,age:16+Math.floor(R()*10)}));
  const son2=fam(F.s0,()=>king.age>=36?newChar(f,{fam:true,age:10+Math.floor(R()*8),par:king.id}):null);
  if(king.age>=30)newChar(f,{fam:true,male:false,age:6+Math.floor(R()*Math.min(12,king.age-24)),par:king.id});
  updRoles(f);const hire=pid=>newChar(f,{...candidate(f,pid),role:'cmd'});
  const sw=t=>(F.no||[]).includes(t)?UNIQ0[f]:t;
  newArmy(f,cap.id,['spear','spear','archer','sergeant','spear','archer',UNIQ0[f]].map(t=>mu(sw(t))),(heir.age>=16?heir:hire(cap.id)).id);
  const o=ps.find(p=>p!==cap&&ADJ[p.id].some(i=>PD[i][4]==='reb'));if(o){const c=son2&&son2.age>=16?son2:hire(o.id);newArmy(f,o.id,['spear','archer','spear','hobilar'].map(t=>mu(sw(t))),c.id)}
  if(['mor','miy','oto'].includes(f)){const p=capOf(f);const port=COAST[p.id]?p:ps.find(q=>COAST[q.id]);if(port){port.b.port=Math.max(1,port.b.port);G.fleets.push({id:G.nid++,f,p:port.id,s:[{t:'cog',hp:100},{t:'cog',hp:100}],mp:45})}}}
 if(sy>1551){G.ev.ain=1;G.ev.ainGone=1}if(sy>1560){G.ev.wak=1;G.ev.wakGone=1}if(sy>1564)G.ev.kawa=1;if(sy>1580)G.ev.ishi=1;if(sy>1582)G.ev.ake=1;if(sy>=1560){G.ev.gun=1;G.ev.hiya=1}
 if(sy>1551){G.ev.nanban=1;for(const [n,v] of Object.entries({Satsuma:10,Hirado:30,Bungo:25,'Ōmura':35,Shimabara:30,'Suō':8,Hakata:8,Kyoto:3})){const p=G.p.find(q=>q.name===n);if(p){p.rel.mus+=v;p.rel.cat=Math.max(0,p.rel.cat-v)}}const west=PDX.filter(d=>d[1]<132.2).map(d=>d[0]);for(const f of FO)if(owned(f).some(p=>west.includes(p.name)))G.fac[f].nw=true}for(const [y] of FLAV_DATED)if(y<sy-2)G.flav[y]=1;
 G.armies.forEach(resetMp);G.war[wk('oda','ima')]=1;G.warBy[wk('oda','ima')]='ima';
 log(G.humans.length>1?`Hot-seat campaign: ${G.humans.map(h=>FAC[h].name).join(', ')}. The Oda and Imagawa are already at war over Mikawa.`:`The ${FAC[ord[0]].name} await your command. The Oda and Imagawa are already at war over Mikawa.`);
 for(const h of G.humans)missions(h)}
function enterCamp(){$('#menu').hidden=true;$('#custom').hidden=true;$('#battle').hidden=true;$('#camp').hidden=false;G.sel=null;G.sailing=false;picked.clear();render();{const c=capOf(G.player)||G.p.find(p=>p.o===G.player)||G.p[0];mvCentre(c.x,c.y,1.5)}if(G.turn===1&&!G.seenHelp){G.seenHelp=1;help()}}
window.CC={render:()=>render(),get G(){return G},get B(){return B},endTurn,attack,runBattle,mkBattle,autoResolve,newGame,enterCamp,ADJ:()=>ADJ,COAST:()=>COAST,EDGE:()=>EDGE,mvCentre:(x,y,z)=>mvCentre(x,y,z),MV,SEAD:()=>SEAD,EDGE:()=>EDGE,order,net,reach,sailTargets,step:dt=>step(dt),formLine,arrange,familyTree,diplomacy,useAbility,aiThink,cam,art:{unitArt,sprite,U,FAC,portrait},CB,showCustom,startCustom,speedOf,incomeParts,dbg:{PROJ,get land(){return land},get grid(){return grid},PD,MW,MH},orderAttack:t=>orderAttack(t),startSiege,siegeScreen,papalAttack,X:{qrCanvas:(t,p)=>qrCanvas(t,p),packSave:()=>packSave(),unpackSave:p=>unpackSave(p),die:(c,w)=>die(c,w),addClaim:(a,b)=>addClaim(a,b),navalBattle:(x,f)=>navalBattle(x,f),tradeRound:()=>tradeRound(),papalElection:()=>papalElection(),ceasefires:()=>ceasefires(),routeOf:(a,b)=>routeOf(a,b),seedPlague:(n,d)=>seedPlague(n,d),plagueRound:()=>plagueRound()},showWheel:(x,y)=>showWheel(x,y),endBattle:(w,t)=>endBattle(w,t),clickProv:id=>clickProv(id)};
renderMenu();$('#contBtn').hidden=!loadSave();
setTimeout(async()=>{let cached=false;try{cached=await Promise.race([mapCacheLoad(),new Promise(r=>setTimeout(()=>r(false),4000))])}catch(e){cached=false}if(!cached){buildMap();mapCacheSave().catch(()=>{})}fleetAnchors();drawMap(null);try{const u=`url(${mc.toDataURL('image/jpeg',.7)})`;$('#menuBg').style.backgroundImage=u;$('#titleBg').style.backgroundImage=u}catch(e){}$('#titleNote').textContent='';renderMenu();$('#mapNote').textContent='Your progress is saved on this device at the end of every turn. Use a save code to move it between devices.'},30);
// offline support when hosted as a web app (not inside the Android shell, which ships its own files)
try{if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)&&!/appassets\.androidplatform\.net|claude|claudeusercontent/.test(location.host))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}

