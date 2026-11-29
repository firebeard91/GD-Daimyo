/* ================= QUALITY OF LIFE (v6) ================= */
/* ---- province links in the log and turn summary ---- */
let PNRX=null;
function provRx(){if(!PNRX){const ns=PD.map(d=>d[0]).sort((a,b)=>b.length-a.length).map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));PNRX=new RegExp('\\b('+ns.join('|')+')(?![\\wÀ-ž])','g')}PNRX.lastIndex=0;return PNRX}
function linkProv(t,attr='data-jump'){return esc(t).replace(provRx(),m=>{const p=G.p.find(q=>q.name===m);return p?`<a class="plink" ${attr}="${p.id}">${m}</a>`:m})}
function jumpTo(pid){const p=G.p[pid];if(!p)return;G.sel={k:'p',id:pid};G.wayMode=null;mvCentre(p.x,p.y,Math.max(MV.z,1.2));render();if(document.body.classList.contains('phone'))panelOpen(true)}
document.addEventListener('click',e=>{const a=e.target.closest('[data-jump]');if(!a||!G)return;e.preventDefault();jumpTo(+a.dataset.jump)});
async function reopenSummary(){if(!G.lastSum||!G.lastSum.length){toast('Nothing has happened since your last turn.');return}await showSummary(G.player,true)}

/* ---- save slots (IndexedDB) and rotating autosaves ---- */
function idbS(){return new Promise((res,rej)=>{if(!window.indexedDB)return rej('no idb');const r=indexedDB.open('clan-conquer',2);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('kv'))d.createObjectStore('kv');if(!d.objectStoreNames.contains('saves'))d.createObjectStore('saves')};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function slotPut(key,data){const db=await idbS();return new Promise((res,rej)=>{const t=db.transaction('saves','readwrite').objectStore('saves').put(data,key);t.onsuccess=()=>res();t.onerror=()=>rej(t.error)})}
async function slotGet(key){const db=await idbS();return new Promise((res,rej)=>{const t=db.transaction('saves').objectStore('saves').get(key);t.onsuccess=()=>res(t.result);t.onerror=()=>rej(t.error)})}
async function slotAll(){const db=await idbS();return new Promise((res,rej)=>{const st=db.transaction('saves').objectStore('saves'),out={};const c=st.openCursor();c.onsuccess=()=>{const cur=c.result;if(cur){out[cur.key]=cur.value.meta;cur.continue()}else res(out)};c.onerror=()=>rej(c.error)})}
function saveMeta(label){const f=G.player;return{label:label||'',realm:FAC[f].name,f,date:`${MONTHS[G.month||0]} ${G.year}`,turn:G.turn,prov:owned(f).length,at:Date.now()}}
function autoSlot(){if(!G||G.custom)return;const k='auto'+(G.turn%3);const data={meta:saveMeta('Autosave'),g:JSON.stringify(G)};slotPut(k,data).catch(()=>{})}
const SLOTS=['slot1','slot2','slot3'],AUTOS=['auto0','auto1','auto2'];
async function savesScreen(canSave){let metas={};try{metas=await slotAll()}catch(e){}
 const when=m=>m?new Date(m.at).toLocaleString([], {day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'';
 const row=(k,i,auto)=>{const m=metas[k];return`<div class="slotrow">${m?shield(m.f,26):'<span class="slotnone"></span>'}<div class="slotinfo"><b>${auto?'Autosave':m&&m.label?esc(m.label):'Slot '+(i+1)}</b><small>${m?`${esc(m.realm)} · ${esc(m.date)} · turn ${m.turn} · ${m.prov} provinces<br>saved ${when(m)}`:'Empty'}</small></div>${canSave&&!auto?`<button class="sm" data-sv="${k}">Save here</button>`:''}${m?`<button class="sm ghost" data-ld="${k}">Load</button>`:''}</div>`};
 return modal(`<h2>${canSave?'Save or load':'Load a saved game'}</h2><h3>Your save slots</h3>${SLOTS.map((k,i)=>row(k,i)).join('')}<h3>Autosaves <small style="font-weight:400">(the last three turns)</small></h3>${AUTOS.map(k=>[k,metas[k]]).sort((a,b)=>((b[1]||{}).at||0)-((a[1]||{}).at||0)).map(([k],i)=>row(k,i,true)).join('')}<p class="hint">Saves are kept in this browser or app. To move a campaign to another device, use a save code.</p>`,
  [...(canSave?[{t:'Copy save code',v:'code',cls:'ghost'},{t:'Show as QR',v:'qr',cls:'ghost'}]:[]),{t:'Scan a save QR',v:'scan',cls:'ghost'},{t:'Close',v:0}],{wide:true,onOpen:(box,done)=>{box.onclick=async e=>{const s=e.target.closest('[data-sv]'),l=e.target.closest('[data-ld]');
   if(s){const k=s.dataset.sv,old=metas[k];const label=prompt('Name this save',old&&old.label||`${FAC[G.player].name}, ${MONTHS[G.month||0]} ${G.year}`);if(label===null)return;try{await slotPut(k,{meta:saveMeta(label.slice(0,40)),g:JSON.stringify(G)});save();toast('Game saved.');done(0)}catch(err){toast('Could not save: storage is full or unavailable.')}}
   if(l){const k=l.dataset.ld;try{const d=await slotGet(k);if(!d)return;const g=JSON.parse(d.g);if(!g.p||g.p.length!==PD.length){toast('That save is from an older map and cannot be loaded.');return}done(0);G=g;migrate();UNDO=null;enterCamp();save()}catch(err){toast('Could not load that save.')}}}}}).then(v=>{if(v==='code')saveCode();else if(v==='qr')showQrSave();else if(v==='scan')scanQrSave()})}

/* ---- undo the last march ---- */
let UNDO=null;
function seenEnemies(f){const vis=visible(f);return new Set(G.armies.filter(a=>a.f!==f&&vis.has(a.p)).map(a=>a.id))}
function undoSnap(f){try{UNDO={s:JSON.stringify(G),seen:seenEnemies(f),f}}catch(e){UNDO=null}}
function undoCheck(){if(!UNDO)return;const now=seenEnemies(UNDO.f);for(const id of now)if(!UNDO.seen.has(id)){UNDO=null;toast('New armies spotted: this march cannot be undone.');return}}
function undoMove(){if(busy||!UNDO||!G||UNDO.f!==G.player){toast('There is no march to undo.');return}const g=JSON.parse(UNDO.s);UNDO=null;G=g;G.sel=null;render();toast('March undone.')}

/* ---- multi-turn destinations (waypoints) ---- */
function wayPath(a,dest){const N=G.p.length,dist=new Array(N).fill(1e9),prev=new Array(N).fill(-1),open=[a.p];dist[a.p]=0;
 while(open.length){open.sort((x,y)=>dist[x]-dist[y]);const i=open.shift();if(i===dest)break;
  for(const j of ADJ[i]){const q=G.p[j];if(j!==dest&&!canPass(a,q))continue;if(G.armies.some(x=>x.p===j&&x.f!==a.f&&atWar(a.f,x.f))&&j!==dest)continue;const c=dist[i]+edgeCost(a,i,j);if(c<dist[j]){dist[j]=c;prev[j]=i;open.push(j)}}}
 if(dist[dest]>=1e9)return null;const p=[];let c=dest;while(c!==-1&&c!==a.p){p.unshift(c);c=prev[c]}return p}
function setDest(a,pid){if(pid===a.p){delete a.dest;G.wayMode=null;toast('Destination cleared.');return render()}
 const path=wayPath(a,pid);if(!path){toast(`No route to ${G.p[pid].name}.`);return}
 a.dest=pid;G.wayMode=null;const turns=Math.max(1,Math.ceil(path.reduce((s,j,i)=>s+edgeCost(a,i?path[i-1]:a.p,j),0)/Math.max(1,maxMp(a))));
 toast(`Marching to ${G.p[pid].name}: about ${turns} turn${turns>1?'s':''}. The army moves on by itself at the start of each turn.`);render()}
async function stepDest(a){if(a.dest==null||a.mp<=0)return;const dest=a.dest,q=G.p[dest];
 if(a.p===dest){delete a.dest;return}
 const path=wayPath(a,dest);if(!path){delete a.dest;log(`${armyName(a)} cannot find a way to ${q.name} and halts.`,'',[a.f]);return}
 const rc=reach(a);let k=-1;for(let i=0;i<path.length;i++){const e=rc.get(path[i]);if(e&&e.kind==='move')k=i;else break}
 if(k<0)return;const tgt=path[k];await marchAlong(a,pathTo(rc,tgt),rc);const b=G.armies.find(x=>x.id===a.id);
 if(b&&b.p===dest){delete b.dest;log(`${armyName(b)} has reached ${q.name}.`,'good',[b.f])}
 else if(b&&path[k+1]===dest&&!canPass(b,q)){delete b.dest;log(`${armyName(b)} has reached the borders of ${q.name}.`,'',[b.f])}}
function armyName(a){const g=genOf(a);return g?`${charName(g)}’s army`:'An army'}
async function runWaypoints(f){const list=G.armies.filter(a=>a.f===f&&a.dest!=null);if(!list.length)return;busy=true;for(const a of list){if(!G.armies.includes(a))continue;try{await stepDest(a)}catch(e){delete a.dest}}busy=false;render()}

/* ---- map modes ---- */
const MAPMODES=[['owner','Clans'],['order','Order'],['wealth','Wealth'],['faith','Faith'],['trade','Trade'],['plague','Epidemics']];
let MAPMODE='owner';
const FAITHC={cat:'#2f6fd0',ort:'#8a3fb0',mus:'#e2e2e2',pag:'#9a6a2a'};
function mapModeCols(own){if(MAPMODE==='owner'||!G)return null;const f=G.player,col=[],al=[];
 for(const p of G.p){let c='#888888',a=.04;
  if(MAPMODE==='order'){if(p.o===f){const o=clamp(order(p),0,100);c=o<35?'#d0342c':o<60?'#e0a030':'#3fae4a';a=.55}else{c='#555555';a=.1}}
  else if(MAPMODE==='wealth'){const w=clamp((p.w-40)/160,0,1);c=w>.66?'#f2c400':w>.33?'#d9a62a':'#a07a3a';a=.15+w*.55}
  else if(MAPMODE==='faith'){const r=Object.entries(p.rel).sort((x,y)=>y[1]-x[1])[0];c=FAITHC[r[0]]||'#888';a=.15+Math.max(0,r[1]-40)/100*.6}
  else if(MAPMODE==='plague'){if(p.pl>0){c='#c8392b';a=.6}else if((p.plImm||0)>G.turn){c='#6a9a5a';a=.3}else{c='#555555';a=.06}}
  else if(MAPMODE==='trade'){const tv=tradeValue(p);c=tv>0?'#e0b020':'#555555';a=tv>0?.18+Math.min(.5,tv/60):.06}
  col.push(hexrgb(c));al.push(a)}
 return{col,al}}
function tradeValue(p){return typeof provTrade==='function'?provTrade(p):(RES[p.res]?RES[p.res][1]:0)}
function mapLegend(){if(MAPMODE==='owner')return'';const L={order:[['#3fae4a','Content (60+)'],['#e0a030','Restless'],['#d0342c','Near revolt (<35)']],wealth:[['#f2c400','Rich'],['#d9a62a','Middling'],['#a07a3a','Poor']],faith:Object.entries(FAITHC).map(([k,c])=>[c,RELN[k]]),trade:[['#e0b020','Trade goods (brighter = more valuable)'],['#f2c84b','Trade road'],['#c8392b','Raided road']],plague:[['#c8392b','Smallpox'],['#6a9a5a','Recovered (immune for a while)']]}[MAPMODE]||[];
 return`<div class="mlegend">${L.map(([c,t])=>`<span><i style="background:${c}"></i>${t}</span>`).join('')}</div>`}
function setMapMode(m){MAPMODE=m;render()}

/* ---- last-seen enemy armies ---- */
function trackSeen(f,vis){G.seen=G.seen||{};const S=G.seen[f]=G.seen[f]||{};
 for(const a of G.armies)if(a.f!==f&&vis.has(a.p)&&a.f!=='pap')S[a.id]={p:a.p,n:a.u.length,f:a.f,t:G.turn};
 for(const id of Object.keys(S)){const e=S[id],a=G.armies.find(x=>x.id===+id);if(!a||G.turn-e.t>6||(vis.has(e.p)&&!(a.p===e.p)))delete S[id]}
 return S}
function ghostSvg(f,vis){const S=trackSeen(f,vis);let s='';for(const [id,e] of Object.entries(S)){if(vis.has(e.p))continue;const p=G.p[e.p],ago=G.turn-e.t,c=FAC[e.f]?FAC[e.f].color:'#666';
  s+=`<g class="ghost" transform="translate(${p.x+7} ${p.y-2}) scale(${BNS})" opacity="${Math.max(.3,.7-ago*.07)}" pointer-events="none"><path d="M0 7V-27" stroke="#2b2115" stroke-width="1.9" stroke-dasharray="3 2"/><path d="M-1.5-25h14" stroke="#2b2115" stroke-width="1.7"/><path d="M1-24h10v23H1z" fill="${c}" stroke="#2b2115" stroke-width="1.2" stroke-dasharray="3 2"/><text x="6" y="-9" text-anchor="middle" font-size="9" style="fill:#fff;stroke:#0008;stroke-width:2px">${e.n}</text><text x="6" y="20" text-anchor="middle" font-size="11" style="fill:#2b2115;stroke:#f4ecd8;stroke-width:2.5px;paint-order:stroke">${ago?ago+'m ago':'now'}</text></g>`}return s}
function waySvg(f){let s='';for(const a of G.armies){if(a.f!==f||a.dest==null)continue;const path=wayPath(a,a.dest);if(!path)continue;const pts=[G.p[a.p],...path.map(i=>G.p[i])];
  s+=`<path d="M${pts.map(p=>p.x+' '+p.y).join('L')}" fill="none" stroke="#ffe08a" stroke-width="2.4" stroke-dasharray="2 6" stroke-linecap="round" opacity=".9" pointer-events="none"/>`;const d=G.p[a.dest];s+=`<g transform="translate(${d.x} ${d.y-22})" pointer-events="none"><path d="M0 10V-10" stroke="#2b2115" stroke-width="2"/><path d="M-1-9h9" stroke="#2b2115" stroke-width="1.6"/><path d="M1-8h6v14H1z" fill="#ffe08a" stroke="#2b2115"/></g>`}return s}

/* ---- recruitment overview ---- */
function recruitAll(){const f=G.player;
 const body=()=>{const ps=owned(f).filter(p=>!p.siege).sort((a,b)=>a.name.localeCompare(b.name));
  return`<h2>Recruitment</h2><p class="hint">Treasury <b>${fmt(G.gold[f])}</b>. Click a unit to queue it in that province (three at a time; each trains in one turn).</p><div class="recall">${ps.map(p=>{const av=avail(f,p).filter(t=>(p.pool[t]||0)>=1);const q=p.train.map(t=>t.startsWith('ship:')?SHIP[t.slice(5)].n:U[t.split('@')[0]].n);
   return`<div class="recrow"><div class="recp"><a class="plink" data-jumpr="${p.id}">${esc(p.name)}</a><small>${p.train.length}/3 ${q.length?'· '+esc(q.join(', ')):''}</small></div><div class="recu">${av.length?av.map(t=>`<button class="sm ghost" data-q="${p.id}|${t}" ${G.gold[f]<U[t].cost||p.train.length>=3?'disabled':''} title="${esc(U[t].n)} · ${U[t].cost} gold · ${Math.floor(p.pool[t])} available">${glyph(U[t])}${esc(U[t].n)} <b>${U[t].cost}</b></button>`).join(''):'<small>Nothing available right now</small>'}</div></div>`}).join('')}</div>`};
 return modal(body(),[{t:'Done',v:0}],{wide:true,onOpen:(box,done)=>{box.onclick=e=>{const b=e.target.closest('[data-q]'),j=e.target.closest('[data-jumpr]');
   if(j){e.preventDefault();done(0);jumpTo(+j.dataset.jumpr);return}
   if(!b)return;const [pid,t]=b.dataset.q.split('|'),p=G.p[+pid],d=U[t];if(G.gold[f]<d.cost||(p.pool[t]||0)<1||p.train.length>=3)return;G.gold[f]-=d.cost;p.pool[t]-=1;p.train.push(t);UNDO=null;AU.sfx('click');const st=box.querySelector('.recall').scrollTop;box.innerHTML=body()+box.querySelector('.mbtns').outerHTML;box.querySelector('.recall').scrollTop=st;box.querySelector('.mbtns').onclick=()=>done(0);renderBar()}}}).then(()=>render())}

/* ---- hotkeys ---- */
let idleIx=0;
function nextIdle(){const f=G.player,l=G.armies.filter(a=>a.f===f&&a.mp>0&&a.dest==null);if(!l.length){toast('Every army has moved.');return}const a=l[idleIx++%l.length],p=G.p[a.p];G.sel={k:'a',id:a.id};picked.clear();mvCentre(p.x,p.y);render()}
function toCapital(){const c=capOf(G.player);if(c)jumpTo(c.id)}
window.addEventListener('keydown',e=>{if(!campKeysOn()||busy)return;const k=e.key.toLowerCase();
 if(k==='enter'&&(e.ctrlKey||e.metaKey||e.shiftKey)){e.preventDefault();tut('end');endTurn()}
 else if(k==='z'&&(e.ctrlKey||e.metaKey)||k==='u'&&!e.ctrlKey){e.preventDefault();undoMove()}
 else if(k==='n'||k==='tab'){e.preventDefault();nextIdle()}
 else if(k==='c'&&!e.ctrlKey){toCapital()}
 else if(k==='r'&&!e.ctrlKey){recruitAll()}
 else if(k==='m'){const i=MAPMODES.findIndex(x=>x[0]===MAPMODE);setMapMode(MAPMODES[(i+1)%MAPMODES.length][0]);toast('Map: '+MAPMODES[(i+1)%MAPMODES.length][1])}
 else if(k==='l'&&!e.ctrlKey){reopenSummary()}
 else if(k==='escape'){if(G.wayMode){G.wayMode=null;render()}else{G.sel=null;render()}}
 else if(k==='?'||k==='h'&&e.shiftKey){hotkeyHelp()}});
function hotkeyHelp(){return modal(`<h2>Keyboard shortcuts</h2><div class="kv"><span>WASD / arrows</span><b>Move the map</b><span>+ / − / 0</span><b>Zoom / whole map</b><span>N or Tab</span><b>Next army that can still move</b><span>C</span><b>Go to your capital</b><span>R</span><b>Recruitment in every province</b><span>M</span><b>Change map mode</b><span>L</span><b>Reopen the turn summary</b><span>U or Ctrl+Z</span><b>Undo your last march</b><span>Ctrl+Enter</span><b>End turn</b><span>Esc</span><b>Clear selection</b><span>?</span><b>This list</b></div><h3>In battle</h3><div class="kv"><span>P</span><b>Pause</b><span>Space</span><b>Show plans</b><span>G / Ctrl+1–9</span><b>Group units</b><span>B</span><b>Latest breach</b><span>I</span><b>AI takes selected units</b><span>T / Shift+T</span><b>Apply / save a formation (deployment)</b><span>K</span><b>Replay the last 10 seconds</b><span>R</span><b>Run</b><span>Long-press (touch)</span><b>Action wheel for selected units</b></div>`,[{t:'Close',v:0}])}

