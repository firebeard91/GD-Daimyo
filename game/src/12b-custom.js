/* ================= CUSTOM BATTLES ================= */
const CB={two:false,side:0,kind:'field',terr:'random',wx:'random',season:'summer',year:1560,funds:6000,scale:1,diff:1,walls:2,type:'city',facs:['oda','ima'],gen:[2,2],army:[[],[]],eq:{lad:1,ram:1,cat:0,tower:0}};
const CB_FACS=[...FO,'wak','ain'];
function cbRoster(f,y){if(FAC[f].ev)return EVREC[f].filter(t=>!U[t].yr||y>=U[t].yr);
 const no=FAC[f].no||[];return Object.keys(U).filter(t=>{const d=U[t];if(d.gen||t==='catapult'||no.includes(t))return false;if(d.fac&&d.fac!==f)return false;if(d.yr&&y<d.yr)return false;if(d.tier===99&&!d.merc)return false;return true})
  .sort((a,b)=>(U[a].merc?1:0)-(U[b].merc?1:0)||'infrngcavart'.indexOf(U[a].c)-'infrngcavart'.indexOf(U[b].c)||U[a].cost-U[b].cost)}
const cbGenCost=st=>(st-1)*150;
const cbEqCost=()=>CB.kind==='siege'?Object.entries(CB.eq).reduce((s,[k,n])=>s+SWORKS[k].cost*n,0):0;
function cbSpent(side){return CB.army[side].reduce((s,t)=>s+U[t].cost,0)+cbGenCost(CB.gen[side])+(side===0?cbEqCost():0)}
function cbFix(){for(const s of [0,1]){const r=cbRoster(CB.facs[s],CB.year);CB.army[s]=CB.army[s].filter(t=>r.includes(t))}if(CB.kind!=='siege')CB.eq={lad:0,ram:0,cat:0,tower:0};else if(!Object.values(CB.eq).some(Boolean))CB.eq={lad:1,ram:1,cat:0,tower:0}}
function cbRandom(side){const f=CB.facs[side],r=cbRoster(f,CB.year).filter(t=>!U[t].merc||R()<.3),by=c=>r.filter(t=>ucls(t)===c&&U[t].c!=='art');CB.army[side]=[];
 const want=['inf','inf','rng','inf','cav','rng','inf','cav','inf','rng','cav','inf','rng','inf','cav','inf','rng','inf','cav','inf'];
 for(const c of want){if(CB.army[side].length>=20)break;const opts=by(c).filter(t=>cbSpent(side)+U[t].cost<=CB.funds);if(!opts.length)continue;const pool=opts.slice(-Math.max(2,Math.ceil(opts.length*.6)));CB.army[side].push(pick(pool))}
 if(CB.kind!=='siege'&&R()<.4){const art=r.filter(t=>U[t].c==='art'&&cbSpent(side)+U[t].cost<=CB.funds);if(art.length&&CB.army[side].length<20)CB.army[side].push(pick(art))}}
function showCustom(){$('#menu').hidden=true;$('#camp').hidden=true;$('#battle').hidden=true;$('#custom').hidden=false;cbFix();if(!CB.army[0].length)cbRandom(0);if(!CB.army[1].length)cbRandom(1);renderCustom()}
function renderCustom(){cbFix();const seg=(label,k,opts,sub)=>`<div class="seg"><span>${label}</span>${opts.map(([v,t])=>`<button class="sm ${(sub?CB[sub][k]:CB[k])===v?'on':''}" data-ck="${k}" data-cv='${JSON.stringify(v)}' ${sub?`data-sub="${sub}"`:''}>${t}</button>`).join('')}</div>`;
 const sideNm=s=>CB.kind==='siege'?(s===0?'Attacker':'Defender'):(s===0?'Army A':'Army B');
 const side=s=>{const f=CB.facs[s],sp=cbSpent(s),r=cbRoster(f,CB.year),who=CB.two?`Player ${s+1}`:(CB.side===s?'You':'AI');
  return`<div class="cbside"><h2>${shield(f,30)} ${sideNm(s)} <small style="font-weight:700;color:#6d5a3d">· ${who}</small></h2>
  <div class="cbfacs">${CB_FACS.map(x=>`<button class="${x===f?'on':''}" data-cf="${s}" data-f="${x}" title="${esc(FAC[x].name)}">${shield(x,26)}</button>`).join('')}</div><b>${esc(FAC[f].name)}</b>
  <div class="seg" style="margin:6px 0"><span>General</span>${[1,2,3,4,5].map(n=>`<button class="sm ${CB.gen[s]===n?'on':''}" data-gs="${s}" data-n="${n}">${'★'.repeat(n)}</button>`).join('')}</div>
  ${s===0&&CB.kind==='siege'?`<div class="seg" style="margin:6px 0"><span>Siege works</span>${Object.keys(SWORKS).map(k=>`<button class="sm" data-eq="${k}" data-d="-1">−</button><b style="min-width:${k==='lad'?96:110}px;text-align:center">${SWORKS[k].n}: ${k==='lad'?(CB.eq[k]?'yes':'no'):CB.eq[k]}</b><button class="sm" data-eq="${k}" data-d="1">+</button>`).join('')}</div>`:''}
  <div class="cbfunds"><span>${fmt(sp)} / ${fmt(CB.funds)} gold</span><span class="bar"><i style="width:${Math.min(100,sp/CB.funds*100)}%;background:${sp>CB.funds?'#c8392b':'#7a9a3a'}"></i></span><span>${CB.army[s].length}/20 units</span></div>
  <div class="cbarmy">${CB.army[s].map((t,i)=>`<button data-rm="${s}" data-i="${i}" title="Remove">${unitArt(t,FAC[f].color,40,f)}${esc(U[t].n)}</button>`).join('')||'<span class="hint">Click units below to add them.</span>'}</div>
  <div class="acts"><button class="sm ghost" data-rand="${s}">Random army</button><button class="sm ghost" data-clr="${s}">Clear</button></div>
  <div class="rec" style="margin-top:8px">${r.map(t=>{const d=U[t];return`<button data-add="${s}" data-t="${t}" ${sp+d.cost>CB.funds||CB.army[s].length>=20?'disabled':''}>${unitArt(t,FAC[f].color,40,f)}<span><b>${esc(d.n)}</b><small>${d.cost} gold · ${umenC(t)} men${d.merc?' · mercenary':''}</small></span></button>`}).join('')}</div></div>`};
 $('#cbwrap').innerHTML=`<h1>Custom battle</h1><p class="sub" style="margin:0">Pick two armies and a battlefield, then fight it out against the AI or a friend on this device. Same units and rules as the campaign.</p>
  <div class="cbopts">${seg('Players','two',[[false,'Solo vs AI'],[true,'Two players (hot-seat)']])}${CB.two?'':seg('You command','side',[[0,CB.kind==='siege'?'Attacker':'Army A'],[1,CB.kind==='siege'?'Defender':'Army B']])}${CB.two?'':seg('AI','diff',DIFF.map((d,i)=>[i,d.n]))}
  ${seg('Battle','kind',[['field','Field battle'],['river','River crossing'],['siege','Siege assault']])}
  ${CB.kind==='siege'?seg('Walls','walls',[[1,'Wooden palisade'],[2,'Stone walls'],[3,'Great fortress']])+seg('Settlement','type',[['city','City'],['castle','Castle']]):seg('Terrain','terr',[['random','Random'],['plains','Plains'],['hills','Hills'],['forest','Forest'],['marsh','Marsh'],['mountains','Mountains'],['coast','Coast']])}
  ${seg('Weather','wx',[['random','Random'],['clear','Clear'],['rain','Rain'],['fog','Fog'],['snow','Snow'],['night','Night']])}${seg('Season','season',[['spring','Spring'],['summer','Summer'],['autumn','Autumn'],['winter','Winter']])}
  ${seg('Year','year',[[1550,'1550'],[1560,'1560'],[1575,'1575'],[1590,'1590']])}${seg('Funds','funds',[[3000,'3,000'],[6000,'6,000'],[10000,'10,000'],[16000,'16,000']])}${seg('Unit size','scale',[[1,'Normal'],[1.5,'Large'],[2,'Huge']])}</div>
  <div class="cbsides">${side(0)}${side(1)}</div>
  <div class="cbgo"><button class="ghost" data-back="1">Back to menu</button><button data-go="1" ${cbSpent(0)>CB.funds||cbSpent(1)>CB.funds||!CB.army[0].length||!CB.army[1].length||(CB.kind==='siege'&&!Object.values(CB.eq).some(Boolean)&&!CB.army[0].some(t=>U[t].wall))?'disabled':''}>Fight the battle ▸</button>${CB.kind==='siege'&&!Object.values(CB.eq).some(Boolean)&&!CB.army[0].some(t=>U[t].wall)?'<span class="hint" style="align-self:center">The attacker needs at least one piece of siege equipment.</span>':''}</div>`}
const umenC=t=>Math.max(4,Math.round(U[t].men*CB.scale));
$('#custom').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||b.disabled)return;AU.sfx('click');const d=b.dataset;
 if(d.ck){const v=JSON.parse(d.cv);if(d.sub)CB[d.sub][d.ck]=v;else CB[d.ck]=v;if(d.ck==='funds'||d.ck==='year'){for(const s of [0,1])while(CB.army[s].length&&cbSpent(s)>CB.funds)CB.army[s].pop()}}
 else if(d.cf){const s=+d.cf;CB.facs[s]=d.f;if(CB.facs[1-s]===d.f)CB.facs[1-s]=CB_FACS.find(x=>x!==d.f);cbFix();CB.army[s]=[];cbRandom(s)}
 else if(d.gs){const s=+d.gs;const old=CB.gen[s];CB.gen[s]=+d.n;if(cbSpent(s)>CB.funds)CB.gen[s]=old}
 else if(d.eq){const k=d.eq,max=k==='lad'?1:k==='ram'?2:3;CB.eq[k]=clamp(CB.eq[k]+(+d.d),0,max);if(cbSpent(0)>CB.funds)CB.eq[k]-=1}
 else if(d.add){const s=+d.add;if(CB.army[s].length<20&&cbSpent(s)+U[d.t].cost<=CB.funds)CB.army[s].push(d.t)}
 else if(d.rm){CB.army[+d.rm].splice(+d.i,1)}
 else if(d.rand){cbRandom(+d.rand)}else if(d.clr){CB.army[+d.clr]=[]}
 else if(d.back){G=null;$('#custom').hidden=true;showMenu();return}
 else if(d.go){await startCustom();return}
 renderCustom()});
async function startCustom(){const fa=CB.facs[0],fd=CB.facs[1],siege=CB.kind==='siege';
 newGame([FO.includes(fa)?fa:FO.includes(fd)?fd:'oda'],CB.diff,'short',CB.scale,false,CB.year);G.custom=1;G.humans=CB.two?[fa,fd]:[CB.facs[CB.side]];G.player=G.humans[0];G.armies=[];G.fleets=[];G.agents=[];
 G.month={spring:3,summer:6,autumn:9,winter:0}[CB.season];
 for(const f of [fa,fd])if(!G.fac[f])G.fac[f]={alive:true,tax:1,cap:null,rel:FAC[f].rel,stand:null,rep:50,pers:'balanced'};G.war[wk(fa,fd)]=1;
 const ter=CB.terr==='random'?pick(['plains','plains','hills','forest','marsh','mountains','coast']):CB.terr;
 const cand=G.p.filter(p=>ter==='coast'?COAST[p.id]&&(PT[p.id]==='plains'||PT[p.id]==='hills'):PT[p.id]===ter),q=pick(cand.length?cand:G.p);
 q.o=fd;q.gar=[];q.siege=null;q.b.walls=siege?CB.walls:0;q.type=siege?CB.type:'city';q.pop=Math.max(q.pop,7000);
 const mkGen=(f,st)=>{const c=newChar(f,{role:'cmd',age:28+Math.floor(R()*25),first:FAC[f].ev?undefined:pick(GIVEN),sur:FAC[f].ev?'':pick(FAC[f].sur||FAC.reb.sur)});c.stars=st;c.loyal=10;return c};
 const ga=mkGen(fa,CB.gen[0]),gd=mkGen(fd,CB.gen[1]);
 const near=ADJ[q.id][0]??q.id,a=newArmy(fa,siege?q.id:near,CB.army[0].map(t=>mu(t)),ga.id),dA=newArmy(fd,q.id,CB.army[1].map(t=>mu(t)),gd.id);
 if(siege)q.siege={f:fa,t:4,eq:{...CB.eq},works:[]};
 const b={kind:siege?'assault':'field',att:{f:fa,armies:[a]},def:{f:fd,armies:[dA],gar:[]},prov:q,siege,eq:siege?eqLevel(q):0,eqs:siege?{...CB.eq}:{lad:0,ram:0,cat:0,tower:0},main:a,naval:false,late:new Set(),allies:new Set(),
  river:CB.kind==='river'?pick(['Danube','Rhine','Loire','Vistula','Po','Ebro']):null,terrO:siege?null:(ter==='coast'?(PT[q.id]||'plains'):ter),coastO:ter==='coast',wxO:CB.wx==='random'?null:CB.wx,custom:1};
 $('#custom').hidden=true;const ctrl=CB.two?fa:CB.facs[CB.side];
 await tactical(b,ctrl,CB.two);
 $('#camp').hidden=true;G=null;showCustom()}

