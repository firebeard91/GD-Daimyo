/* ================= BATTLE QUALITY OF LIFE (v6) ================= */
const tclock=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
function tl(txt,side,kind=''){if(!B)return;(B.tl=B.tl||[]).push({t:B.t,txt,side,kind})}

/* ---- formation templates ---- */
function tplAll(){try{return JSON.parse(localStorage.getItem('cq_tpl')||'[]')}catch(e){return[]}}
function tplStore(l){try{localStorage.setItem('cq_tpl',JSON.stringify(l.slice(0,5)))}catch(e){}}
function tplFrame(side){const z=zoneOf(side);return{cx:(z.x0+z.x1)/2,cy:(z.y0+z.y1)/2,sg:side===0?1:-1,rot:side===0?0:Math.PI}}
async function tplSave(){if(!B)return;const side=B.cs,F=tplFrame(side),us=B.units.filter(u=>u.side===side&&!u.ally&&onField(u)&&u.d.c!=='eng');if(!us.length)return;
 const slots=us.map(u=>({t:u.u.t,c:u.d.gen?'gen':u.d.c,rx:(u.x-F.cx)*F.sg/B.s,ry:(u.y-F.cy)*F.sg/B.s,d:(u.fdir??u.dir)+F.rot,f:u.form}));
 const l=tplAll(),name=prompt('Name this formation',`Formation ${l.length+1} (${us.length} units)`);if(name===null)return;
 l.unshift({name:name.slice(0,40)||'Formation',slots,n:us.length});tplStore(l);say(`Formation “${name}” saved. Apply it during any deployment.`)}
function tplApply(T){if(!B||B.phase!=='deploy'||!T)return;const side=B.cs,F=tplFrame(side),us=B.units.filter(u=>u.side===side&&!u.ally&&onField(u)&&u.d.c!=='eng'),used=new Set();
 const take=fn=>us.find(u=>!used.has(u)&&fn(u));let n=0;
 for(const s of T.slots){const u=take(x=>x.u.t===s.t)||take(x=>(x.d.gen?'gen':x.d.c)===s.c);if(!u)continue;used.add(u);if(s.f&&s.f!==u.form&&(s.f!=='square'||u.d.anti)&&(s.f!=='wedge'||u.d.c==='cav')){u.form=s.f;u.cw=0;geo(u)}
  placeAt(u,F.cx+s.rx*B.s*F.sg,F.cy+s.ry*B.s*F.sg,s.d-F.rot);n++}
 say(`Formation “${T.name}” applied to ${n} unit${n===1?'':'s'}${used.size<us.length?`; ${us.length-used.size} left where they were`:''}.`)}
async function tplPick(){const l=tplAll();if(!l.length){say('No saved formations yet. Arrange your army and press Save formation.');return}
 const v=await modal(`<h2>Apply a saved formation</h2><div class="cands">${l.map((t,i)=>`<button class="cand" data-pick="${i}"><b>${esc(t.name)}</b> · ${t.n} units</button>`).join('')}</div><p class="hint">Units are matched by type, then by class (foot, missiles, horse, guns). Use the bin to delete a formation.</p><div class="cands">${l.map((t,i)=>`<button class="cand ghost sm" data-del="${i}">🗑 ${esc(t.name)}</button>`).join('')}</div>`,[{t:'Cancel',v:-1,cls:'ghost'}],{picker:true,onOpen:(box,done)=>{box.querySelectorAll('[data-del]').forEach(b=>b.onclick=e=>{e.stopPropagation();const k=+b.dataset.del,l2=tplAll();l2.splice(k,1);tplStore(l2);done(-2)})}});
 if(v>=0)tplApply(l[v]);else if(v===-2)tplPick()}

/* ---- status icons on unit cards ---- */
function cardIcons(u){if(u.state==='off'||u.state==='dead'||u.state==='fled')return'';const ic=[];
 if(u.state==='rout')ic.push(['🏳','Routing']);else if(u.mor<u.mor0*.35)ic.push(['⚠','Wavering']);
 if(u.foe)ic.push(['⚔','In melee']);if(u.fireT&&B.t-u.fireT<2.5)ic.push(['🎯','Under missile fire']);
 if(u.d.rng&&u.ammo<=0)ic.push(['∅','Out of ammunition']);if(u.fat>.6)ic.push(['💤','Exhausted']);if(u.deleg)ic.push(['🤖','AI command']);
 return ic.map(([i,t])=>`<b title="${t}">${i}</b>`).join('')}

/* ---- 10-second replay ---- */
const REP_DT=.2,REP_N=50;
function snapNow(){return{t:B.t,u:B.units.map(u=>{const m=new Float32Array(u.men.length*2);for(let i=0;i<u.men.length;i++){m[i*2]=u.men[i].x;m[i*2+1]=u.men[i].y}return[u.x,u.y,u.dir,u.n,u.state,m,u.foe,u.mor]}),sec:B.sec?B.sec.map(s=>[s.hp,s.dead]):null}}
function snapApply(S){B.units.forEach((u,k)=>{const d=S.u[k];if(!d)return;u.x=d[0];u.y=d[1];u.dir=d[2];u.n=d[3];u.state=d[4];u.foe=d[6];u.mor=d[7];const m=d[5],N=m.length/2;if(u.men.length!==N)u.men=Array.from({length:N},()=>({x:0,y:0}));for(let i=0;i<N;i++){u.men[i].x=m[i*2];u.men[i].y=m[i*2+1]}});if(S.sec&&B.sec)B.sec.forEach((s,k)=>{s.hp=S.sec[k][0];s.dead=S.sec[k][1]})}
function recSnap(){if(!B||B.rep||B.phase!=='battle')return;B.repT=B.repT||0;if(B.t-B.repT<REP_DT)return;B.repT=B.t;(B.frames=B.frames||[]).push(snapNow());if(B.frames.length>REP_N)B.frames.shift()}
function startReplay(){if(!B||B.over||B.rep||B.phase!=='battle'||B.dual)return;const fr=B.frames||[];if(fr.length<5){say('Nothing to replay yet.');return}
 B.rep={fr:fr.slice(),i:0,live:snapNow(),wasPaused:B.paused,lt:B.t};B.paused=true;B.units.forEach(u=>u.sel=false);$('#repbar').hidden=false;renderBBar()}
function repTick(rdt){const R2=B.rep;R2.i+=rdt/REP_DT*.6;const k=Math.floor(R2.i);if(k>=R2.fr.length-1){endReplay();return}snapApply(R2.fr[k]);B.t=R2.fr[k].t;$('#repbar').querySelector('span').textContent=`Replay · ${tclock(B.t)} (${Math.max(0,Math.round(R2.lt-B.t))}s ago)`}
function endReplay(){if(!B||!B.rep)return;snapApply(B.rep.live);B.t=B.rep.lt;B.paused=B.rep.wasPaused;B.rep=null;$('#repbar').hidden=true;renderBBar();updCards()}
$('#bwrap').addEventListener('pointerdown',e=>{if(B&&B.rep&&!e.target.closest('#repbar')){e.stopPropagation();e.preventDefault();endReplay()}},true);

/* ---- results screen ---- */
function resultsHtml(win){const side=B.dual?0:B.cs;const tab=s=>{const l=B.units.filter(u=>u.side===s&&u.d.c!=='eng'&&!u.ally);const mvp=l.reduce((b,u)=>!b||u.kills>b.kills?u:b,null);
  return`<table class="rtab"><thead><tr><th>${shield(B.facs[s],18)} ${esc(FAC[B.facs[s]].name)}</th><th>Men</th><th>Lost</th><th>Kills</th></tr></thead><tbody>${l.sort((a,b)=>b.kills-a.kills).map(u=>{const lost=u.n0-u.u.n;return`<tr class="${u===mvp&&u.kills>0?'mvp':''}"><td>${esc(u.d.n)}${u===mvp&&u.kills>0?' <b title="Most kills">★</b>':''}${u.state==='rout'||u.state==='fled'?' <small>(fled)</small>':u.u.n<=0?' <small>(destroyed)</small>':''}</td><td>${fmt(u.n0)}</td><td>${fmt(lost)}</td><td>${fmt(u.kills)}</td></tr>`}).join('')}</tbody></table>`};
 const T=(B.tl||[]).slice(-14);
 return`<div class="rgrid"><div class="rscroll">${tab(side)}</div><div class="rscroll">${tab(1-side)}</div></div>${T.length?`<h3>How the battle went</h3><ul class="tline">${T.map(x=>`<li class="${x.kind}"><b>${tclock(x.t)}</b> ${esc(x.txt)}</li>`).join('')}</ul>`:''}`}

/* ---- phone: long-press action wheel ---- */
let LP=null;
cv.addEventListener('pointerdown',e=>{if(!B||e.pointerType!=='touch'||B.rep)return;clearTimeout(LP&&LP.t);const x=e.clientX,y=e.clientY;LP={x,y,t:setTimeout(()=>{if(!B||!sel().length)return;showWheel(x,y)},550)}});
cv.addEventListener('pointermove',e=>{if(LP&&Math.hypot(e.clientX-LP.x,e.clientY-LP.y)>12){clearTimeout(LP.t);LP=null}});
['pointerup','pointercancel'].forEach(k=>cv.addEventListener(k,()=>{if(LP){clearTimeout(LP.t);LP=null}}));
const WHEEL=[['halt','Halt'],['run','Run'],['guard','Guard'],['brace','Brace'],['shw','Shield wall'],['faw','Fire at will'],['skir','Skirmish'],['firea','Fire arrows'],['stakes','Stakes'],['rally','Rally'],['cry','War cry'],['rotl','⟲'],['rotr','⟳'],['grp','Group']];
function showWheel(x,y){const w=$('#wheel'),r=$('#bwrap').getBoundingClientRect(),btns=[...$('#tools').querySelectorAll('button')];const ok=WHEEL.filter(([k])=>{const b=btns.find(z=>z.dataset.t===k);return b&&!b.disabled});
 const R0=Math.min(110,30+ok.length*7);w.innerHTML=ok.map(([k,n],i)=>{const a=i/ok.length*Math.PI*2-Math.PI/2;return`<button data-wt="${k}" style="left:${Math.cos(a)*R0}px;top:${Math.sin(a)*R0}px">${n}</button>`}).join('')+'<button data-wt="x" class="wx" style="left:0;top:0">✕</button>';
 w.style.left=clamp(x-r.left,R0+40,r.width-R0-40)+'px';w.style.top=clamp(y-r.top,R0+30,r.height-R0-30)+'px';w.hidden=false;if(navigator.vibrate)try{navigator.vibrate(15)}catch(e){}}
$('#wheel').addEventListener('click',e=>{const b=e.target.closest('[data-wt]');$('#wheel').hidden=true;if(!b||b.dataset.wt==='x')return;const t=$('#tools').querySelector(`[data-t="${b.dataset.wt}"]`);if(t&&!t.disabled)t.click()});

/* ---- keys ---- */
window.addEventListener('keydown',e=>{if(!B||$('#battle').hidden||B.over||!$('#modal').hidden)return;
 if(e.key==='k'||e.key==='K'){if(B.rep)endReplay();else startReplay()}
 else if(e.key==='t'&&B.phase==='deploy')tplPick();else if(e.key==='T'&&B.phase==='deploy')tplSave()});
$('#bwrap').addEventListener('endrep',()=>endReplay());
async function tplMenu(){const v=await modal('<h2>Formations</h2><p>Save how your army is deployed now, or arrange it the way you saved before.</p>',[{t:'Cancel',v:0,cls:'ghost'},{t:'Save current',v:1,cls:'ghost'},{t:'Apply saved…',v:2}]);if(v===1)tplSave();else if(v===2)tplPick()}

