/* ================= BATTLE VIEW, CAMERA & INPUT ================= */
const cv=$('#bc'),bx=cv.getContext('2d'),mini=$('#mini'),mx2=mini.getContext('2d');
const cam={x:0,y:0,z:1,fz:1};let last=0,cardT=0,keys=new Set(),SPR=new Map(),DPR=1;
function sizeBattle(){const r=$('#bwrap').getBoundingClientRect();DPR=Math.min(2,window.devicePixelRatio||1);cv.width=Math.max(1,Math.round(r.width*DPR));cv.height=Math.max(1,Math.round(r.height*DPR));cam.vw=r.width;cam.vh=r.height;if(B){cam.fz=Math.min(r.width/BW,r.height/BH);clampCam()}
 const mw=Math.min(220,r.width*.25),mh=mw*BH/BW;mini.width=Math.round(mw*DPR);mini.height=Math.round(mh*DPR);mini.style.width=mw+'px';mini.style.height=mh+'px'}
new ResizeObserver(()=>{if(B&&!$('#battle').hidden)sizeBattle()}).observe($('#bwrap'));
function clampCam(){cam.z=clamp(cam.z,cam.fz*.9,3);const vw=cam.vw/cam.z,vh=cam.vh/cam.z;cam.x=vw>=BW?(BW-vw)/2:clamp(cam.x,0,BW-vw);cam.y=vh>=BH?(BH-vh)/2:clamp(cam.y,0,BH-vh)}
function camFit(){cam.z=cam.fz;cam.x=0;cam.y=0;clampCam()}
function camCentre(x,y){cam.x=x-cam.vw/cam.z/2;cam.y=y-cam.vh/cam.z/2;clampCam()}
function zoomAt(f,sx,sy){const wx=cam.x+sx/cam.z,wy=cam.y+sy/cam.z;cam.z*=f;clampCam();cam.x=wx-sx/cam.z;cam.y=wy-sy/cam.z;clampCam()}
function toField(e){const r=cv.getBoundingClientRect();return{x:cam.x+(e.clientX-r.left)/cam.z,y:cam.y+(e.clientY-r.top)/cam.z}}
function say(t){if(!B)return;B.msg=t;B.msgT=B.t+7;$('#bmsg').textContent=t;$('#bmsg').hidden=!t}
function speech(){const side=B.cs,g=B.units.find(u=>u.side===side&&u.d.gen),gen=B.M[side].gen;const mine=B.units.filter(u=>u.side===side).reduce((t,u)=>t+u.n,0),th=B.units.filter(u=>u.side!==side).reduce((t,u)=>t+u.n,0);
 const f=FAC[B.facs[side]].name,e=FAC[B.facs[1-side]].name,fill=s=>s.replace(/{f}/g,f).replace(/{e}/g,e),odds=mine>th*1.25?'good':th>mine*1.25?'bad':'even';
 const txt=fill(pick(SPEECH.open)+pick(SPEECH.mid)+pick(SPEECH.odds[odds])+pick(SPEECH.close));const el=$('#speech');el.innerHTML=`<b>${esc(gen?charName(gen):'Your captain')} addresses the army</b><p>“${esc(txt)}”</p>`;el.style.opacity=1;setTimeout(()=>el.style.opacity=0,5200);
 const bonus=has(gen,'inspire')?8:4;for(const u of B.units)if(u.side===side&&fighting(u))u.mor=Math.min(u.mor0+bonus,u.mor+bonus);AU.sfx('horn')}
function renderBBar(){const f0=B.facs[0],f1=B.facs[1],W=B.wego;
 let ctl;if(B.dual){const who=esc(FAC[B.facs[B.cs]].name);ctl=W.stage==='deploy'?`<span class="stat"><small>Hot-seat</small><b>${who}: deploy</b></span><button data-c="wdone">Done ▸</button>`:W.stage==='orders'?`<span class="stat"><small>Round ${W.round}</small><b>${who}: give orders</b></span><button data-c="wdone">Done ▸</button>`:`<span class="stat"><small>Round ${W.round}</small><b>Battle in motion: <span id="wsim"></span>s</b></span>${[.5,1,2,4].map(s=>`<button class="ghost sm" data-c="sp${s}" style="${B.speed===s?'border-color:#ecd08a;color:#ecd08a':''}">${s===.5?'½':s}×</button>`).join('')}`}
 else ctl=B.phase==='deploy'?`<button class="ghost sm" data-c="plan" title="Hold Space" style="${B.showPlan?'border-color:#ecd08a;color:#ecd08a':''}">Plans (Space)</button><button class="ghost sm" data-c="tpl" title="Save or apply a formation (T / Shift+T)">Formations…</button><button data-c="begin">Begin battle ▸</button>`:`<button class="ghost sm" data-c="pause" title="P">${B.paused?'Resume (P)':'Pause (P)'}</button><button class="ghost sm" data-c="plan" title="Hold Space" style="${B.showPlan?'border-color:#ecd08a;color:#ecd08a':''}">Plans (Space)</button><button class="ghost sm" data-c="replay" title="Replay the last 10 seconds (K)">⟲ Replay</button>${[.5,1,2,4].map(s=>`<button class="ghost sm" data-c="sp${s}" style="${B.speed===s?'border-color:#ecd08a;color:#ecd08a':''}">${s===.5?'½':s}×</button>`).join('')}`;
 $('#bbar').innerHTML=`<div class="who">${shield(f0,30)}<span>${esc(FAC[f0].name)}</span></div>
 <div class="pow"><small><span id="p0"></span><span id="clk"></span><span id="p1"></span></small><div class="odds"><i id="pb" style="background:${FAC[f0].color}"></i><i style="flex:1;background:${FAC[f1].color}"></i></div></div>
 <div class="who"><span>${esc(FAC[f1].name)}</span>${shield(f1,30)}</div>
 ${ctl}
 ${B.lastBreach?'<button class="ghost sm" data-c="breach" title="Jump to the latest breach (B)">Breach</button>':''}
 <button class="ghost sm" data-c="aiarmy" title="Let the AI general command your whole army, or take it back (Shift+I)" style="${armyDelegated()?'border-color:#7fd0ff;color:#7fd0ff':''}">${armyDelegated()?'Take command':'AI commands army'}</button>
 <button class="war sm" data-c="flee">${B.phase==='deploy'?'Auto-resolve':'Withdraw'}</button>`;updBar()}
async function handOver(side,msg){B.cs=side;B.units.forEach(u=>u.sel=false);B.lineMode=false;buildCards();renderBBar();const z=B.units.filter(u=>u.side===side&&onField(u));if(z.length){const c=cen(z);camCentre(c.x,c.y)}
 await modal(`<div style="text-align:center">${shield(B.facs[side],64)}<h2 style="margin-top:10px">${esc(FAC[B.facs[side]].name)}</h2><p>${esc(msg)}</p><p class="hint">Hand the device to this player. Give your orders while the battle is paused, then press Done.</p></div>`,[{t:'Ready',v:1}],{opaque:true});updCards()}
async function wegoNext(){const W=B.wego;if(W.busy)return;W.busy=true;
 if(W.stage==='deploy'){if(W.idx===0){W.idx=1;await handOver(1-W.first,'Deploy your army.')}else{B.phase='battle';W.round=0;await startOrders()}}
 else if(W.stage==='orders'){if(W.idx===0){W.idx=1;await handOver(W.order[1],'React to your opponent: give your orders.')}else{W.stage='sim';B.simEnd=B.t+15;B.paused=false;B.units.forEach(u=>u.sel=false);renderBBar();say('Fifteen seconds of battle…')}}
 W.busy=false}
async function startOrders(){const W=B.wego;W.round++;say('');W.stage='orders';W.idx=0;W.order=W.round%2===1?[W.first,1-W.first]:[1-W.first,W.first];B.paused=true;await handOver(W.order[0],W.round===1?'The armies are ready. Give the first orders.':'The fighting pauses. Give your orders.')}
function updBar(){const pw=s=>B.units.filter(u=>u.side===s&&fighting(u)).reduce((t,u)=>t+u.n*(u.d.gen?350:u.d.cost||300)/u.d.men,0),a=pw(0),b=pw(1),cs=B.cs;
 const p0=$('#p0');if(!p0)return;const seen=s=>B.units.filter(u=>u.side===s&&onField(u)&&(s===cs||u.vis)).reduce((t,u)=>t+Math.ceil(u.n),0);
 p0.textContent=fmt(seen(0))+(cs===0?' men':' men seen');$('#p1').textContent=fmt(seen(1))+(cs===1?' men':' men seen');
 $('#pb').style.width=(a/(a+b+1e-9)*100)+'%';const m=Math.floor(B.t/60),s=Math.floor(B.t%60);$('#clk').textContent=B.siege&&B.cap>0?`Square ${Math.round(B.cap/60*100)}%`:`${m}:${String(s).padStart(2,'0')}`}
$('#bbar').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b||!B||B.over)return;const c=b.dataset.c;AU.sfx('click');
 if(c==='replay'){startReplay()}else if(c==='tpl'){tplMenu()}else if(c==='begin'){B.phase='battle';tl('The battle begins',B.cs,'start');say('');renderBBar();speech();tut('line')}else if(c==='pause'){B.paused=!B.paused;renderBBar()}else if(c.startsWith('sp')){B.speed=+c.slice(2);B.paused=false;renderBBar()}
 else if(c==='wdone'){wegoNext()}
 else if(c==='aiarmy'){if(armyDelegated()){claim(myUnits());say('You take back command of the whole army.')}else{const n=delegate(myUnits(),true);say(`The AI general now commands your army${n?'':''}. Press Take command at any time.`)}renderBBar();updCards()}
 else if(c==='breach'){if(B.lastBreach){camCentre(B.lastBreach.x,B.lastBreach.y);B.follow=null}}
 else if(c==='plan'){B.planLock=!B.planLock;B.showPlan=B.planLock;renderBBar()}
 else if(c==='flee'){if(B.phase==='deploy'){const r=autoResolve(B.b);closeBattle(r)}else endBattle(1-B.cs,'You sounded the retreat.',true)}});
$('#bwrap').addEventListener('click',e=>{const b=e.target.closest('[data-cam]');if(!b||!B)return;const k=b.dataset.cam;if(k==='in')zoomAt(1.3,cam.vw/2,cam.vh/2);else if(k==='out')zoomAt(1/1.3,cam.vw/2,cam.vh/2);else if(k==='fit'){camFit();B.follow=null}else if(k==='follow'){B.follow=B.follow?null:sel()[0]||null;b.classList.toggle('on',!!B.follow)}});
const TOOLS=[['g1',[['form-line','Line'],['form-deep','Deep'],['form-loose','Loose'],['form-square','Square'],['form-wedge','Wedge']]],['g2',[['run','Run'],['faw','Fire at will'],['skir','Skirmish'],['guard','Guard']]],['g3',[['stakes','Stakes'],['firea','Fire arrows'],['brace','Brace'],['shw','Shield wall'],['rally','Rally'],['cry','War cry']]],['g4',[['rotl','⟲'],['rotr','⟳'],['bline','Battle line'],['draw','Draw line'],['halt','Halt'],['all','All']]],['g6',[['grp','Group (G)'],['ungrp','Ungroup'],['kf','Keep formation']]],['g5',[['aisel','AI takes selected'],['takesel','Take back']]]];
const TIP={'form-line':'Standard line','form-deep':'Double depth: steadier, narrower','form-loose':'Spread out: half losses to missiles, weaker in melee','form-square':'Schiltron (spears/pikes): no flanks, nearly immobile','form-wedge':'Cavalry wedge: +35% charge',run:'Run (R): faster, but tiring',faw:'Fire at will (off: only ordered targets)',skir:'Skirmish: missile troops back away from melee',guard:'Guard: hold formation, don’t pursue, +2 defence',stakes:'Longbowmen plant stakes that wreck cavalry (once)',firea:'Fire arrows: burn siege engines and scare men; slower reload',brace:'Brace spears/pikes: immobile, frontal charges fail',shw:'Shield wall: +4 front defence, fewer arrow losses, slow',rally:'General rallies routing units nearby (every 45s)',cry:'War cry: +3 attack and morale near the general for 15s (every 60s)',grp:'Group the selected units (G or Ctrl+1–9). Clicking any member selects the whole group',ungrp:'Break up the group',kf:'Keep formation: the group keeps its shape and moves at the pace of its slowest unit',aisel:'Hand the selected units to the AI general (I)',takesel:'Take back command of the selected units (any order you give also takes them back)',rotl:'Rotate 45° left',rotr:'Rotate 45° right',bline:'Arrange selected units into a battle line',draw:'Drag on the field to draw a formation line (same as right-drag)',halt:'Stop (H)',all:'Select all (Ctrl+A)'};
function renderTools(){$('#tools').innerHTML=TOOLS.map(([g,bs])=>`<div class="grp">${bs.map(([k,t])=>`<button data-t="${k}" title="${esc(TIP[k])}">${t}</button>`).join('')}</div>`).join('')+'<small id="tsel"></small>';updTools()}
function updTools(){if(!B)return;const s=sel();const all=fn=>s.length&&s.every(fn),any=fn=>s.some(fn);
 for(const b of $('#tools').querySelectorAll('button')){const k=b.dataset.t;let on=false,dis=!s.length&&!['draw','all','rally','cry'].includes(k);
  if(k.startsWith('form-')){const f=k.slice(5);on=all(u=>u.form===f);if(f==='square')dis=dis||!any(u=>u.d.anti);if(f==='wedge')dis=dis||!any(u=>u.d.c==='cav')}
  else if(k==='run')on=all(u=>u.runm);else if(k==='faw'){on=all(u=>u.faw);dis=dis||!any(u=>u.d.rng)}else if(k==='skir'){on=all(u=>u.skir);dis=dis||!any(u=>u.d.rng&&u.d.c!=='art')}else if(k==='guard')on=all(u=>u.guard);
  else if(k==='stakes')dis=!any(u=>u.d.stakes&&!u.stakesUsed);else if(k==='firea'){on=all(u=>u.firea);dis=!any(u=>u.d.fire)}else if(k==='brace'){on=all(u=>u.brace);dis=!any(u=>u.d.anti)}else if(k==='shw'){on=all(u=>u.shw);dis=!any(u=>u.d.sh)}
  else if(k==='rally')dis=B.phase!=='battle'||B.t<B.rallyT[B.cs]||!B.units.some(u=>u.side===B.cs&&u.d.gen&&fighting(u));else if(k==='cry')dis=B.phase!=='battle'||B.t<B.cryT[B.cs]||!B.units.some(u=>u.side===B.cs&&u.d.gen&&fighting(u));
  else if(k==='draw')on=B.lineMode;else if(k==='grp')dis=s.length<2;else if(k==='ungrp')dis=!s.some(u=>u.grp);else if(k==='kf'){const gs=[...new Set(s.filter(u=>u.grp).map(u=>u.grp))];dis=!gs.length;on=gs.length&&gs.every(g=>B.kf[B.cs+':'+g])}else if(k==='aisel')dis=!s.some(u=>!u.deleg);else if(k==='takesel')dis=!s.some(u=>u.deleg);b.classList.toggle('on',on);b.disabled=dis}
 const t=$('#tsel');if(t)t.textContent=s.length?`${s.length} selected · right-click to order`:'Left-click or drag to select · right-click to order'}
$('#tools').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b||!B||B.over)return;const k=b.dataset.t,s=sel();AU.sfx('click');
 if(k==='grp'){makeGroup(s);updTools();updCards();return}
 if(k==='ungrp'){s.forEach(u=>u.grp=0);say('Group broken up.');updTools();updCards();return}
 if(k==='kf'){const gs=[...new Set(s.filter(u=>u.grp).map(u=>u.grp))],v=!gs.every(g=>B.kf[B.cs+':'+g]);gs.forEach(g=>B.kf[B.cs+':'+g]=v);say(v?'Keep formation on: the group moves as one block at the pace of its slowest unit.':'Keep formation off: units move at their own pace.');updTools();updCards();return}
 if(k==='aisel'){const n=delegate(s,true);if(n)say(`The AI now commands ${n===1?'that unit':n+' units'}. Select them and give an order, or press Take back, to command them again.`);renderBBar();updTools();updCards();return}
 if(k==='takesel'){claim(s);renderBBar();updTools();updCards();return}
 if(!['all','draw','grp','ungrp','kf'].includes(k))claim(s);
 if(k.startsWith('form-')){const f=k.slice(5);for(const u of s){if(f==='square'&&!u.d.anti)continue;if(f==='wedge'&&u.d.c!=='cav')continue;u.form=u.form===f&&f!=='line'?'line':f;u.cw=0;geo(u)}}
 else if(k==='run'){const v=!s.every(u=>u.runm);s.forEach(u=>u.runm=v)}else if(k==='faw'){const v=!s.every(u=>u.faw);s.forEach(u=>u.faw=v)}else if(k==='skir'){const v=!s.every(u=>u.skir);s.forEach(u=>u.skir=v)}
 else if(['guard','stakes','firea','brace','shw','rally','cry'].includes(k))useAbility(k,s.length?s:B.units.filter(u=>u.side===B.cs&&u.d.gen));
 else if(k==='rotl'||k==='rotr'){const d=k==='rotl'?-Math.PI/4:Math.PI/4;s.forEach(u=>{u.fdir=(u.fdir??u.dir)+d;if(B.phase==='deploy'){u.dir=u.fdir;initMen(u)}})}
 else if(k==='bline')arrange(s);else if(k==='draw')B.lineMode=!B.lineMode;else if(k==='halt')s.forEach(u=>{u.mv=u.ord=u.wp=null;u.ordWall=null});else if(k==='all')B.units.forEach(u=>u.sel=ctrlable(u)&&fighting(u)||ctrlable(u)&&u.d.c==='eng');
 updTools();updCards()});
function makeGroup(s,g){if(!s.length)return;if(!g){const used=new Set(B.units.filter(u=>u.side===B.cs&&u.grp&&!s.includes(u)).map(u=>u.grp));g=[1,2,3,4,5,6,7,8,9].find(n=>!used.has(n))||9}B.units.forEach(u=>{if(u.side===B.cs&&u.grp===g)u.grp=0});s.forEach(u=>u.grp=g);if(B.kf[B.cs+':'+g]==null)B.kf[B.cs+':'+g]=true;say(`Group ${g} formed (${s.length} units). Press ${g} to select it${B.kf[B.cs+':'+g]?'; it keeps formation':''}.`)}
function pickGroup(u){if(u.grp){B.units.forEach(x=>{if(x.side===u.side&&x.grp===u.grp&&ctrlable(x)&&x.state!=='rout')x.sel=true})}}
const ctrlable=u=>u.side===B.cs&&(u.ctl==='p'||u.deleg)&&onField(u);
const myUnits=()=>B.units.filter(u=>u.side===B.cs&&!u.ally&&u.state!=='dead'&&u.state!=='fled');
function delegate(list,on){let n=0;for(const u of list){if(u.ally||u.side!==B.cs)continue;if(on&&u.ctl==='p'){u.ctl='ai';u.deleg=true;u.mv=u.ord=u.wp=null;u.ordWall=null;n++}else if(!on&&u.deleg){u.ctl='p';u.deleg=false;n++}}return n}
function claim(list){const n=delegate(list,false);if(n)say(`You take back command of ${n===1?'that unit':n+' units'}.`);return n}
const armyDelegated=()=>{const m=myUnits();return m.length&&m.every(u=>u.deleg)};
function buildCards(){$('#cards').innerHTML=B.units.filter(u=>u.side===B.cs&&u.d.c!=='eng'||u.side===B.cs&&u.d.c==='eng').map(u=>`<button class="card ${u.ally?'ally':''}" data-id="${u.id}" title="${esc(u.d.n+(u.d.d?': '+u.d.d:''))}">${u.d.c==='eng'?`<svg class="art" viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="12" fill="#6b4a2a"/></svg>`:unitArt(u.u.t,u.col,30)}<span class="num"></span><span class="grpn"></span><span class="ico"></span>${esc(u.d.n)}<i class="mb"><i></i></i><i class="fb"><i></i></i><small></small></button>`).join('')}
$('#cards').addEventListener('mouseover',e=>{const c=e.target.closest('.card');if(!c||!B)return;const u=B.units[+c.dataset.id-1];if(u){const tip=$('#btip');tip.hidden=false;tip.innerHTML=unitTip(u);const r=$('#bwrap').getBoundingClientRect(),cr=c.getBoundingClientRect();tip.style.left=Math.min(cr.left-r.left,r.width-300)+'px';tip.style.top=Math.max(8,r.height-tip.offsetHeight-8)+'px'}});
$('#cards').addEventListener('mouseleave',()=>{$('#btip').hidden=true});
function updCards(){if(!B)return;for(const el of $('#cards').children){const u=B.units[+el.dataset.id-1];el.className=`card ${u.sel?'on':''} ${u.ally?'ally':''} ${u.deleg?'deleg':''} ${u.state==='idle'?'':u.state}`;el.querySelector('.num').textContent=Math.ceil(u.n);el.querySelector('.grpn').textContent=u.grp?'#'+u.grp:'';{const ic=cardIcons(u),ie=el.querySelector('.ico');if(ie.dataset.v!==ic){ie.innerHTML=ic;ie.dataset.v=ic}}el.querySelector('.mb i').style.width=clamp(u.mor/u.mor0*100,0,100)+'%';el.querySelector('.fb i').style.width=(u.fat*100)+'%';
 el.querySelector('small').textContent=u.state==='off'?`Arrives in ${Math.max(0,Math.ceil(u.late-B.t))}s`:u.state==='rout'?'Routing!':u.state==='dead'?'Destroyed':u.state==='fled'?'Fled':u.ally?'Allied (AI)':u.deleg?'AI command'+(u.foe?' · fighting':''):[u.brace?'braced':u.shw?'shield wall':u.form!=='line'?u.form:'',u.guard?'guard':'',u.d.rng?`${u.ammo} shots`:'',u.foe?'Fighting':u.mor<u.mor0*.35?'Wavering':u.fat>.6?'Exhausted':u.fat>.35?'Tired':''].filter(Boolean).join(' · ')}updTools()}
$('#cards').addEventListener('click',e=>{const c=e.target.closest('.card');if(!c||!B)return;const u=B.units[+c.dataset.id-1];if(!ctrlable(u)||u.state==='rout')return;const add=e.shiftKey||e.ctrlKey||e.metaKey;if(!add)B.units.forEach(x=>x.sel=false);u.sel=add?!u.sel:true;updCards()});
$('#cards').addEventListener('dblclick',e=>{const c=e.target.closest('.card');if(!c||!B)return;const u=B.units[+c.dataset.id-1];if(onField(u)){camCentre(u.x,u.y)}});
function hitUnit(p,mineSide){let best=null,bd=1e9;for(const u of B.units){if(!onField(u))continue;if(mineSide?(!ctrlable(u)):(u.side===B.cs||!u.vis))continue;if(inRect(p.x,p.y,u,8/cam.z+4)){const d=Math.hypot(p.x-u.x,p.y-u.y);if(d<bd){bd=d;best=u}}}return best}
function hitWall(p){if(!B.siege)return null;let best=null,bd=40;for(const sc of B.sec){if(sc.hp<=0)continue;const d=segDist(p.x,p.y,sc.x1,sc.y1,sc.x2,sc.y2);if(d<bd){bd=d;best=sc}}return best}
const sel=()=>B.units.filter(u=>u.sel&&ctrlable(u)&&u.state!=='rout');
function enemyCentre(){const e=B.units.filter(u=>u.side!==B.cs&&fighting(u)&&u.vis&&u.state!=='off');return e.length?cen(e):{x:BW/2,y:B.cs===0?0:BH}}
function placeAt(u,x,y,dir){if(B.phase==='deploy'){const z=zoneOf(u.side);u.x=clamp(x,z.x0+u.hw,z.x1-u.hw);u.y=clamp(y,z.y0+u.hd,z.y1-u.hd);if(dir!=null)u.dir=dir;initMen(u)}else{if(u.foe){u.foe=null;u.disen=1.5;u.mor-=6}u.ord=null;u.wp=null;u.ordWall=null;u.brace=false;u.mv={x:clamp(x,15,BW-15),y:clamp(y,15,BH-15)}}u.fdir=dir}
function formLine(s,A,Bp){s=s.filter(u=>u.d.c!=='eng');if(!s.length)return;claim(s);const L=Math.hypot(Bp.x-A.x,Bp.y-A.y);if(L<20)return;const dx=(Bp.x-A.x)/L,dy=(Bp.y-A.y)/L;let nx=-dy,ny=dx;const ec=enemyCentre(),mx3=(A.x+Bp.x)/2,my3=(A.y+Bp.y)/2;if((ec.x-mx3)*nx+(ec.y-my3)*ny<0){nx=-nx;ny=-ny}
 const dir=Math.atan2(ny,nx);s.sort((a,b)=>(a.x*dx+a.y*dy)-(b.x*dx+b.y*dy));for(const u of s){u.cw=0;if(u.form==='square')u.form='line';geo(u)}
 const gap=10,tot=s.reduce((t,u)=>t+u.hw*2,0),sc=clamp((L-gap*(s.length-1))/tot,.3,2.5);let t=0;
 for(const u of s){const w=u.hw*2*sc;u.cw=clamp(Math.round(w/u.sp),2,u.n0);geo(u);const c=t+u.hw;placeAt(u,A.x+dx*c,A.y+dy*c,dir);t+=u.hw*2+gap}
 B.fx.push({x:mx3,y:my3,t:0,T:.6,k:'ping'})}
function arrange(s){s=s.filter(u=>u.d.c!=='eng');if(!s.length)return;const c=cen(s),ec=enemyCentre(),dir=Math.atan2(ec.y-c.y,ec.x-c.x),fx=Math.cos(dir),fy=Math.sin(dir),lx=-fy,ly=fx;
 const rng=s.filter(u=>u.d.c==='rng'),inf=s.filter(u=>u.d.c==='inf'),cav=s.filter(u=>u.d.c==='cav'&&!u.d.gen),back=s.filter(u=>u.d.c==='art'||u.d.gen);
 const line=[...cav.slice(0,Math.ceil(cav.length/2)),...inf,...cav.slice(Math.ceil(cav.length/2))];
 const row=(arr,off)=>{arr.forEach(u=>{u.cw=0;if(u.form==='square')u.form='line';geo(u)});const tw=arr.reduce((t,u)=>t+u.hw*2+12,0);let t=-tw/2;for(const u of arr){const k=t+u.hw+6;placeAt(u,c.x+lx*k+fx*off,c.y+ly*k+fy*off,dir);t+=u.hw*2+12}};
 row(rng,55);row(line,0);row(back,-75)}
function orderMove(p){const s=sel();if(!s.length)return;claim(s);const c=cen(s);for(const u of s)placeAt(u,p.x+(u.x-c.x),p.y+(u.y-c.y),B.phase==='deploy'?u.dir:u.fdir);if(B.phase==='battle')B.fx.push({x:p.x,y:p.y,t:0,T:.6,k:'ping'})}
function orderAttack(t){if(B.phase==='deploy')return;claim(sel());for(const u of sel()){if(u.d.c==='eng')continue;if(u.foe&&u.foe!==t){u.foe=null;u.disen=1.2}u.ord=t;u.mv=null;u.wp=null;u.fdir=null;u.brace=false;u.ordWall=null}B.fx.push({x:t.x,y:t.y,t:0,T:.6,k:'ping',c:'#ff6b5a'});AU.sfx('order')}
function orderWall(sc){claim(sel());const s=sel().filter(u=>u.d.wall&&isAtt(u.side));for(const u of s){u.ordWall=sc;u.ord=null}if(s.length)say('Guns turn on the walls.')}
const ptrs=new Map();
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{if(!B)return;e.preventDefault();const r=cv.getBoundingClientRect();zoomAt(e.deltaY<0?1.15:1/1.15,e.clientX-r.left,e.clientY-r.top)},{passive:false});
cv.addEventListener('pointerdown',e=>{if(!B||B.over)return;cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(ptrs.size===2){B.drag=null;B.rd=null;const [a,b]=[...ptrs.values()];B.pinch={d:Math.hypot(a.x-b.x,a.y-b.y),cx:(a.x+b.x)/2,cy:(a.y+b.y)/2};return}
 if(e.button===1){B.pan={x:e.clientX,y:e.clientY};return}
 const p=toField(e),u=hitUnit(p,true),add=e.shiftKey||e.ctrlKey||e.metaKey;
 if(e.button===2||(B.lineMode&&!u&&sel().length)){B.rd={x0:p.x,y0:p.y,x:p.x,y:p.y,moved:false,right:e.button===2};return}
 B.mouse=e.pointerType==='mouse';
 if(u&&!u.sel&&B.phase==='deploy'){if(!add)B.units.forEach(x=>x.sel=false);u.sel=true}
 B.drag={x0:p.x,y0:p.y,x:p.x,y:p.y,u,add,moved:false}});
cv.addEventListener('pointermove',e=>{if(!B)return;if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(B.pinch&&ptrs.size===2){const [a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y),cx=(a.x+b.x)/2,cy=(a.y+b.y)/2,r=cv.getBoundingClientRect();cam.x-=(cx-B.pinch.cx)/cam.z;cam.y-=(cy-B.pinch.cy)/cam.z;zoomAt(d/B.pinch.d,cx-r.left,cy-r.top);B.pinch={d,cx,cy};return}
 if(B.pan){cam.x-=(e.clientX-B.pan.x)/cam.z;cam.y-=(e.clientY-B.pan.y)/cam.z;B.pan={x:e.clientX,y:e.clientY};clampCam();return}
 const p=toField(e);const hv=hitUnit(p,false)||hitUnit(p,true);showTip(hv,e);
 if(B.rd){B.rd.x=p.x;B.rd.y=p.y;if(Math.hypot(p.x-B.rd.x0,p.y-B.rd.y0)>12/cam.z)B.rd.moved=true;return}
 const d=B.drag;if(!d)return;if(Math.hypot(p.x-d.x0,p.y-d.y0)>8/cam.z)d.moved=true;
 if(d.moved&&B.phase==='deploy'&&d.u&&d.u.sel){const dx=p.x-d.x,dy=p.y-d.y;for(const u of sel()){const z=zoneOf(u.side);u.x=clamp(u.x+dx,z.x0+u.hw,z.x1-u.hw);u.y=clamp(u.y+dy,z.y0+u.hd,z.y1-u.hd);for(const m of u.men){m.x+=dx;m.y+=dy}}}
 d.x=p.x;d.y=p.y});
cv.addEventListener('pointerup',e=>{ptrs.delete(e.pointerId);if(!B)return;if(B.pinch){if(ptrs.size<2)B.pinch=null;return}if(B.pan){B.pan=null;return}const p=toField(e);
 if(B.rd){const r=B.rd;B.rd=null;if(B.over)return;if(r.moved)formLine(sel(),{x:r.x0,y:r.y0},p);else if(r.right){const t=hitUnit(p,false),w=!t&&hitWall(p);t?orderAttack(t):w&&sel().some(u=>u.d.wall)?orderWall(w):orderMove(p)}updCards();return}
 const d=B.drag;B.drag=null;if(!d||B.over)return;
 if(!d.moved){const own=hitUnit(p,true),foe=hitUnit(p,false);
  if(own){if(B.phase==='deploy'&&d.u&&!own.grp){updCards();return}if(d.add)own.sel=!own.sel;else{B.units.forEach(x=>x.sel=false);own.sel=true}if(own.sel)pickGroup(own);AU.sfx('click')}
  else if(B.mouse){if(!d.add&&!foe)B.units.forEach(x=>x.sel=false)}
  else if(foe&&sel().length)orderAttack(foe);else if(sel().length){const w=hitWall(p);if(w&&sel().some(u=>u.d.wall))orderWall(w);else{orderMove(p);AU.sfx('order')}}}
 else if(!(B.phase==='deploy'&&d.u)){const x0=Math.min(d.x0,p.x),x1=Math.max(d.x0,p.x),y0=Math.min(d.y0,p.y),y1=Math.max(d.y0,p.y);if(!d.add)B.units.forEach(x=>x.sel=false);
  B.units.forEach(u=>{if(ctrlable(u)&&u.state!=='rout'&&u.x>x0&&u.x<x1&&u.y>y0&&u.y<y1)u.sel=true})}
 updCards()});
cv.addEventListener('pointercancel',e=>{ptrs.delete(e.pointerId);if(B){B.pinch=null;B.pan=null}});
function miniTo(e){const r=mini.getBoundingClientRect();camCentre((e.clientX-r.left)/r.width*BW,(e.clientY-r.top)/r.height*BH);B.follow=null}
mini.addEventListener('pointerdown',e=>{if(!B)return;mini.setPointerCapture(e.pointerId);miniTo(e);mini.onpointermove=ev=>miniTo(ev)});mini.addEventListener('pointerup',()=>{mini.onpointermove=null});
window.addEventListener('keydown',e=>{if(!B||$('#battle').hidden||B.over||!$('#modal').hidden)return;keys.add(e.key.toLowerCase());
 if(e.code==='Space'){e.preventDefault();if(!B.showPlan){B.showPlan=true}}else if((e.key==='p'||e.key==='P')&&B.phase==='battle'&&!B.dual){e.preventDefault();B.paused=!B.paused;renderBBar()}else if(e.key==='Escape'){B.units.forEach(u=>u.sel=false);B.lineMode=false;updCards()}
 else if((e.ctrlKey||e.metaKey)&&e.key==='a'){e.preventDefault();B.units.forEach(u=>u.sel=ctrlable(u)&&u.state!=='rout');updCards()}
 else if(/^[1-9]$/.test(e.key)){const g=+e.key;if(e.ctrlKey||e.metaKey){e.preventDefault();makeGroup(sel(),g)}else{B.units.forEach(u=>u.sel=ctrlable(u)&&u.grp===g&&u.state!=='rout')}updCards()}
 else if(e.key==='i'){const s2=sel();if(s2.some(u=>!u.deleg))delegate(s2,true);else claim(s2);renderBBar();updCards()}else if(e.key==='I'){if(armyDelegated())claim(myUnits());else delegate(myUnits(),true);renderBBar();updCards()}
 else if(e.key==='g'){makeGroup(sel());updCards()}else if(e.key==='b'&&B.lastBreach){camCentre(B.lastBreach.x,B.lastBreach.y);B.follow=null}
 else if(e.key==='h')sel().forEach(u=>{u.mv=u.ord=u.wp=null});else if(e.key==='r'){const v=!sel().every(u=>u.runm);sel().forEach(u=>u.runm=v);updCards()}else if(e.key==='f'){B.follow=B.follow?null:sel()[0]||null}});
window.addEventListener('keyup',e=>{keys.delete(e.key.toLowerCase());if(e.code==='Space'&&B&&!$('#battle').hidden){e.preventDefault();if(!B.planLock)B.showPlan=false}});
function loop(ts){if(!B)return;const rdt=Math.min(.1,Math.max(0,(ts-last)/1000));last=ts;
 const pan=500*rdt/cam.z;if(keys.has('a')||keys.has('arrowleft'))cam.x-=pan;if(keys.has('d')||keys.has('arrowright'))cam.x+=pan;if(keys.has('w')||keys.has('arrowup'))cam.y-=pan;if(keys.has('s')||keys.has('arrowdown'))cam.y+=pan;clampCam();
 if(B.follow&&onField(B.follow))camCentre(B.follow.x,B.follow.y);
 if(B.rep){repTick(rdt);if(B){draw();drawMini();B.raf=requestAnimationFrame(loop)}return}
 if(B.phase==='battle'&&!B.paused&&!B.over){let t=rdt*B.speed;while(t>1e-6&&!B.over){if(B.dual&&B.wego.stage==='sim'&&B.t>=B.simEnd)break;const s=Math.min(.05,t);step(s);t-=s}recSnap();
  if(B&&B.dual&&!B.over&&B.wego.stage==='sim'){const ws=$('#wsim');if(ws)ws.textContent=Math.max(0,Math.ceil(B.simEnd-B.t));if(B.t>=B.simEnd&&!B.wego.busy){B.wego.busy=true;startOrders().then(()=>{if(B)B.wego.busy=false})}}}
 else if(B.phase==='deploy')for(const u of B.units)if(onField(u))for(let i=0;i<u.men.length;i++){const s=slot(u,i);u.men[i].x+=(s[0]-u.men[i].x)*.3;u.men[i].y+=(s[1]-u.men[i].y)*.3}
 if(!B)return;draw();drawMini();cardT-=rdt;if(cardT<=0){cardT=.25;updCards();updBar();if(B.msg&&B.t>B.msgT)say('');AU.ambient(B)}
 if(B)B.raf=requestAnimationFrame(loop)}
/* ---------- rendering ---------- */
function paintBg(){const c=document.createElement('canvas');c.width=BW;c.height=BH;const x=c.getContext('2d');
 const w=Math.ceil(BW/3),h=Math.ceil(BH/3),s=document.createElement('canvas');s.width=w;s.height=h;const sx=s.getContext('2d'),img=sx.createImageData(w,h),d=img.data,seed=Math.floor(R()*999);
 const base={plains:[78,106,54],hills:[96,104,58],forest:[62,92,48],marsh:[74,96,70],mountains:[104,102,84]}[B.terr]||[78,106,54],snow=B.wx==='snow';
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=i*3,Y=j*3,hh=height(X,Y),n=fbm(X/(90*B.s)+seed,Y/(90*B.s)),g=hash(X+seed,Y),k=(j*w+i)*4;const ring=Math.abs((hh*6)%1-.5)<.04&&hh>.15?-8:0;
  let r=base[0]+n*40+hh*22+g*10+ring,gg=base[1]+n*38+hh*24+g*10+ring,b=base[2]+n*16+hh*12+g*6+ring;if(hh>1.6){r+=30;gg+=15;b+=20}if(snow){const t=.55+n*.3;r=lerp(r,235,t);gg=lerp(gg,238,t);b=lerp(b,242,t)}
  if(inMarsh(X,Y)){r=r*.7+20;gg=gg*.8+20;b=b*.8+35}if(B.sea&&X<B.sea){r=34;gg=80+n*20;b=96+n*20}else if(B.river&&inRiverBand(X,Y)&&!crossingAt(X)){r=40;gg=92+n*20;b=112+n*20}
  d[k]=r;d[k+1]=gg;d[k+2]=b;d[k+3]=255}
 sx.putImageData(img,0,0);x.imageSmoothingEnabled=true;x.drawImage(s,0,0,BW,BH);
 if(!B.siege){x.strokeStyle='rgba(150,120,70,.35)';x.lineWidth=14*B.s;x.lineCap='round';x.beginPath();x.moveTo(BW*.45,-10);x.bezierCurveTo(BW*.6,BH*.35,BW*.35,BH*.6,BW*.55,BH+10);x.stroke()}
 if(B.river)for(const c of B.river.cr){const y0=riverY((c.x0+c.x1)/2);if(c.k==='bridge'){x.fillStyle='#8a7354';x.fillRect(c.x0,y0-B.river.w-6,c.x1-c.x0,B.river.w*2+12);x.strokeStyle='#4a3a28';x.lineWidth=3;x.strokeRect(c.x0,y0-B.river.w-6,c.x1-c.x0,B.river.w*2+12)}else{x.fillStyle='rgba(120,150,150,.75)';for(let xx=c.x0;xx<c.x1;xx+=4){const yy=riverY(xx);x.fillRect(xx,yy-B.river.w,4,B.river.w*2)}}}
 sceneryPaint(x);
 if(B.marsh.length){x.strokeStyle='rgba(40,80,70,.6)';x.lineWidth=1.4;for(const m of B.marsh)for(let i=0;i<m.r/3;i++){const a=hash(i,m.x|0)*6.283,r=Math.sqrt(hash(i,m.y|0))*m.r,tx=m.x+Math.cos(a)*r,ty=m.y+Math.sin(a)*r;x.beginPath();x.moveTo(tx,ty);x.lineTo(tx-2,ty-8);x.moveTo(tx+3,ty);x.lineTo(tx+4,ty-7);x.stroke()}}
 for(const f of B.forests){for(let i=0;i<f.r*1.6;i++){const a=hash(i,f.x|0)*6.283,r=Math.sqrt(hash(i,f.y|0))*f.r,tx=f.x+Math.cos(a)*r,ty=f.y+Math.sin(a)*r,tr=(6+hash(i,7)*5)*B.s;
  x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.arc(tx+3,ty+3,tr,0,7);x.fill();x.fillStyle=snow?`rgb(${70+hash(i,3)*20},${92+hash(i,5)*20},${80})`:`rgb(${30+hash(i,3)*20},${62+hash(i,5)*26},${32+hash(i,4)*14})`;x.beginPath();x.arc(tx,ty,tr,0,7);x.fill();x.fillStyle=snow?'rgba(255,255,255,.55)':'rgba(160,200,110,.25)';x.beginPath();x.arc(tx-2,ty-2,tr*.5,0,7);x.fill()}}
 if(B.birch&&!snow)for(const f of B.forests)for(let i=0;i<f.r*.6;i++){const a=hash(i,f.x|0+5)*6.283,r=Math.sqrt(hash(i,f.y|0+7))*f.r,tx=f.x+Math.cos(a)*r,ty=f.y+Math.sin(a)*r;x.fillStyle='rgba(150,190,90,.55)';x.beginPath();x.arc(tx,ty,4*B.s,0,7);x.fill();x.fillStyle='#f0efe6';x.fillRect(tx-.8,ty+2,1.6,4)}
 if(B.siege){const top=B.defSide===1;for(let i=0;i<110;i++){const hx=B.town.x0+30+hash(i,11)*(B.town.x1-B.town.x0-60),hy=top?20+hash(i,12)*(B.wallY-60):B.wallY+40+hash(i,12)*(BH-B.wallY-60);if(Math.hypot(hx-B.plaza.x,hy-B.plaza.y)<120*B.s||Math.abs(hx-BW/2)<60*B.s)continue;const ww=(16+hash(i,13)*18)*B.s,hh2=(12+hash(i,14)*12)*B.s;
   x.fillStyle='rgba(0,0,0,.3)';x.fillRect(hx+3,hy+3,ww,hh2);const rf=pick(['#4a4e54','#3d4148','#575b60','#8a7350']);x.fillStyle=rf;x.fillRect(hx,hy,ww,hh2);x.strokeStyle=shade(rf,-.35);x.lineWidth=1;for(let k=3;k<ww;k+=4){x.beginPath();x.moveTo(hx+k,hy);x.lineTo(hx+k,hy+hh2);x.stroke()}x.fillStyle='rgba(255,255,255,.12)';x.fillRect(hx,hy,ww,hh2/2);x.fillStyle=shade(rf,-.45);x.fillRect(hx,hy+hh2/2-1.5,ww,3)}
  x.fillStyle='#b8ab8c';x.beginPath();x.arc(B.plaza.x,B.plaza.y,90*B.s,0,7);x.fill();x.strokeStyle='#7d725c';x.lineWidth=3;x.stroke();x.fillStyle='rgba(130,110,80,.5)';x.fillRect(BW/2-30*B.s,top?B.wallY:B.plaza.y,60*B.s,Math.abs(B.wallY-B.plaza.y))}
 B.bg=c}
function stampCorpses(){if(!B.corpses.length)return;const x=B.bg.getContext('2d');for(const c of B.corpses){x.fillStyle='rgba(60,20,15,.35)';x.beginPath();x.ellipse(c.x,c.y,c.cav?6:3.5,c.cav?3:2,R()*3,0,7);x.fill();x.fillStyle=c.c;x.globalAlpha=.55;x.fillRect(c.x-1.5,c.y-1.5,3,3);x.globalAlpha=1}B.corpses=[]}
function sprite(t,fac,kind,di,v=0){const col=FAC[fac].color,key=t+fac+kind+di+'_'+v;let s=SPR.get(key);if(s)return s;const L=lookOf(t,fac),S=kind==='cav'?64:48,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.translate(S/2,S/2);x.rotate(di/16*Math.PI*2);x.scale(2,2);
 const dk=shade(col,-.5),lt=shade(col,.35),steel='#c9cfd4',wood='#7a5530';
 const ln=(x1,y1,x2,y2,w,st)=>{x.strokeStyle=st;x.lineWidth=w;x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke()};
 const circ=(cx,cy,r,f,st)=>{x.fillStyle=f;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();if(st){x.strokeStyle=st;x.lineWidth=.5;x.stroke()}};
 const ell=(cx,cy,rx,ry,f,st)=>{x.fillStyle=f;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);x.fill();if(st){x.strokeStyle=st;x.lineWidth=.6;x.stroke()}};
 x.lineCap='round';
 if(kind==='art'){const e=L.eng;x.fillStyle='rgba(0,0,0,.28)';x.fillRect(-5,-4,12,9);
  if(e==='catapult'){x.fillStyle='#6b4a2a';x.fillRect(-6,-4,11,8);x.strokeStyle='#3a2614';x.lineWidth=.8;x.strokeRect(-6,-4,11,8);ln(-5,0,7,0,1.6,'#8a6236');circ(7,0,1.4,'#8a8478')}
  else if(e==='mangonel'){x.fillStyle='#7a5530';x.fillRect(-5,-3.5,9,7);ln(-4,-3,4,3,.8,'#3a2614');ln(-4,3,4,-3,.8,'#3a2614');ln(-3,0,6,0,1.3,'#5a3d22')}
  else if(e==='ribauld'){x.fillStyle='#6b4a2a';x.fillRect(-4,-4,6,8);for(let k=-3;k<=3;k+=1.5)ln(-1,k,6,k,.8,'#2b2b2b');circ(-3,-4.5,1.2,'#3a2614');circ(-3,4.5,1.2,'#3a2614')}
  else{const L2=e==='culverin'?11:8,W=e==='culverin'?1.6:3;x.fillStyle='#5a3d22';x.fillRect(-5,-3.5,6,7);ln(-3,0,L2,0,W,'#2b2b2b');circ(L2,0,W*.45,'#111');circ(-2,-4.3,1.4,'#3a2614');circ(-2,4.3,1.4,'#3a2614')}
  SPR.set(key,c);return c}
 const body=kind==='rout'?'#ddd2c2':(ARMC[L.a]||col),tab=L.a==='slash'?null:(L.a==='cloth'?dk:col);
 const head=(hx,hy)=>{const h=L.h,hc=kind==='rout'?'#1a1410':HELMC[h]||'#34343c';
  if(kind==='rout'){circ(hx,hy,1.3,'#1a1410');return}
  if(h==='jingasa'){circ(hx,hy,1.85,hc,'#000');circ(hx,hy,.6,col)}
  else if(h==='kasa'){circ(hx,hy,2.4,hc,'#7a6a3a');circ(hx,hy,.6,shade(hc,-.2))}
  else if(h==='kabuto'||h==='kabutoM'){circ(hx,hy,2.05,shade(hc,.15),'#000');circ(hx,hy,1.4,hc);if(h==='kabutoM'){ln(hx+.6,hy,hx+2.2,hy-1.2,.45,'#e8c050');ln(hx+.6,hy,hx+2.2,hy+1.2,.45,'#e8c050')}}
  else if(h==='hachi'){circ(hx,hy,1.3,'#1a1410');x.strokeStyle='#f2efe6';x.lineWidth=.45;x.beginPath();x.arc(hx,hy,1.15,0,7);x.stroke()}
  else if(h==='zukin'||h==='zukinB'){circ(hx,hy,1.65,hc,h==='zukin'?'#aaa':'#000')}
  else if(h==='wako'){circ(hx,hy,1.35,'#1a1410');circ(hx-.2,hy,.9,hc)}
  else if(h==='ainu'){circ(hx,hy,1.6,'#1a1410');circ(hx+.4,hy,.7,'#7a2a2a')}
  else if(h==='fur'){circ(hx,hy,1.7,hc,'#3a2614')}
  else circ(hx,hy,1.3,'#1a1410')};
 const shield=(sx,sy)=>{if(kind==='rout'||L.s!=='pavise')return;x.fillStyle='#8a6236';x.fillRect(sx+1.6,sy-4.6,1.4,7.2);x.fillStyle=col;x.fillRect(sx+1.6,sy-1.4,1.4,1.2);x.strokeStyle='#3a2614';x.lineWidth=.4;x.strokeRect(sx+1.6,sy-4.6,1.4,7.2)};
 const sashi=(sx,sy)=>{if(kind==='rout'||!L.sm)return;ln(sx,sy-1.9,sx,sy+1.9,1.25,L.sm===2?'#f4f0e6':col);ln(sx,sy-1.9,sx,sy+1.9,.3,shade(col,-.5))};
 const horo=(sx,sy)=>{if(kind==='rout'||!L.horo)return;ell(sx,sy,1.6,2.4,col,dk)};
 const weapon=(wx,wy,cav)=>{if(kind==='rout')return;const w=L.w;
  if(w==='spear'||w==='take'){ln(wx-1.5,wy,wx+7.5,wy,.55,w==='take'?'#8aa04a':'#2a1d12');if(w!=='take')ln(wx+7,wy,wx+8.4,wy,.75,steel)}
  else if(w==='pike'){ln(wx-3.5,wy,wx+11.5,wy,.5,'#2a1d12');ln(wx+11,wy,wx+12.4,wy,.7,steel)}
  else if(w==='lance'){ln(wx-4,wy,wx+11,wy,.55,'#2a1d12');ln(wx+10.5,wy,wx+12.4,wy,.75,steel)}
  else if(w==='naginata'){ln(wx-1.5,wy,wx+6.5,wy,.55,'#2a1d12');x.strokeStyle=steel;x.lineWidth=.8;x.beginPath();x.moveTo(wx+6.3,wy);x.quadraticCurveTo(wx+7.6,wy-.2,wx+8.6,wy-.9);x.stroke()}
  else if(w==='katana'){x.strokeStyle=steel;x.lineWidth=.6;x.beginPath();x.moveTo(wx+.4,wy);x.quadraticCurveTo(wx+2.5,wy+.1,wx+4.6,wy-.5);x.stroke()}
  else if(w==='nodachi'){x.strokeStyle=steel;x.lineWidth=.8;x.beginPath();x.moveTo(wx,wy+.2);x.quadraticCurveTo(wx+3.5,wy+.3,wx+7,wy-.7);x.stroke();ln(wx-.6,wy+.2,wx+.4,wy+.2,.7,'#1a1410')}
  else if(w==='yumi'||w==='bow'){const r=w==='yumi'?4.2:2.8;x.strokeStyle='#3a2416';x.lineWidth=.6;x.beginPath();x.arc(wx+.3,wy-1.6,r,-1.15,1.15);x.stroke();ln(wx+.3+r*Math.cos(1.15),wy-1.6-r*Math.sin(1.15),wx+.3+r*Math.cos(1.15),wy-1.6+r*Math.sin(1.15),.25,'#ddd')}
  else if(w==='gun'||w==='gunL'){ln(wx,wy-1,wx+6,wy-1,.7,'#2b2b2b');ln(wx-1,wy-1,wx+.8,wy-1,.9,'#6b4a2a');circ(wx+.4,wy-.2,.3,'#ff9a3a')}
  else if(w==='stone'){circ(wx+1.8,wy-.4,.75,'#8a8478')}
  else if(w==='pick'){ln(wx-1,wy,wx+5,wy,.55,'#7a5530');ln(wx+5,wy-1,wx+5,wy+1,.6,'#777')}
  else if(w==='bomb'){circ(wx+1.8,wy-.4,.9,'#4a3a2a');circ(wx+2.4,wy-1.1,.35,'#ff8a2a')}};
 if(kind==='cav'){const hc=HORSEC[(v+(t.length%3))%HORSEC.length],hr=L.hr;x.fillStyle='rgba(0,0,0,.28)';x.beginPath();x.ellipse(1.5,1.5,8,3.6,0,0,7);x.fill();
  const bl=hr==='pony'?6:7,bw=hr==='pony'?2.4:2.9;ell(0,0,bl,bw,hc);ell(bl-1,0,2.4,1.5,hc);ln(-bl,0,-bl-2,v%2?.6:-.6,.9,shade(hc,-.4));
  if(hr==='cap'){ell(-.6,0,bl-.6,bw+.6,col,dk);ln(-bl+1,0,bl-2,0,.6,lt);ell(bl-.6,0,2,1.6,col)}else if(hr==='bard'){ell(-.6,0,bl-.8,bw+.5,col,dk);ln(-bl+1,0,bl-2,0,.9,'#e8c050');ell(bl-.6,0,2,1.5,col)}
  else if(hr==='plain'){ell(-.8,0,2.2,bw+.3,col)}
  ell(-.6,0,2.2,2.4,body,'#333');if(tab)ell(-.4,0,1.3,1.5,tab);horo(-2.4,0);shield(-1.3,0);sashi(-2.6,0);head(-.3,0);weapon(-.2,2.2,true);SPR.set(key,c);return c}
 x.fillStyle='rgba(0,0,0,.28)';x.beginPath();x.ellipse(1.2,1.2,3.4,3,0,0,7);x.fill();
 ell(0,0,2.3,3,body,dk);if(L.a==='slash'&&kind!=='rout'){x.fillStyle=lt;x.fillRect(-1.6,-2.4,3.2,1.2);x.fillStyle=dk;x.fillRect(-1.6,1.2,3.2,1.2)}else if(tab&&kind!=='rout')ell(.1,0,1.4,1.7,tab);
 shield(0,0);weapon(0,1.9);sashi(-2.7,0);head(.7,0);SPR.set(key,c);return c}
function unitKind(u){if(u.state==='rout')return'rout';if(u.d.c==='cav')return'cav';if(u.d.c==='art')return'art';if(u.d.c==='rng')return'rng';if(u.d.anti>=12)return'pike';if(u.d.anti)return'spear';return'inf'}
function draw(){stampCorpses();const W=cv.width,H=cv.height,z=cam.z*DPR;bx.setTransform(1,0,0,1,0,0);bx.fillStyle='#110a09';bx.fillRect(0,0,W,H);bx.setTransform(z,0,0,z,-cam.x*z,-cam.y*z);bx.drawImage(B.bg,0,0);
 const vx0=cam.x-40,vy0=cam.y-40,vx1=cam.x+cam.vw/cam.z+40,vy1=cam.y+cam.vh/cam.z+40;
 if(B.phase==='deploy'){for(const sd of [0,1])if(sd===B.cs||B.dual&&false){const zz=zoneOf(sd);bx.fillStyle='rgba(236,208,138,.12)';bx.fillRect(zz.x0,zz.y0,zz.x1-zz.x0,zz.y1-zz.y0);bx.strokeStyle='rgba(236,208,138,.85)';bx.setLineDash([10,7]);bx.lineWidth=2/cam.z;bx.strokeRect(zz.x0,zz.y0,zz.x1-zz.x0,zz.y1-zz.y0);bx.setLineDash([])}}
 if(B.siege){bx.lineCap='butt';for(const sc of B.sec){const g=sc.gate;if(sc.hp<=0){drawBreach(sc);continue}
   bx.strokeStyle='#4d463c';bx.lineWidth=18;bx.beginPath();bx.moveTo(sc.x1,sc.y1);bx.lineTo(sc.x2,sc.y2);bx.stroke();bx.strokeStyle=g?'#3a2a1a':'#e2dccb';bx.lineWidth=11;bx.stroke();bx.strokeStyle=g?'#6b4a26':'#3d4148';bx.lineWidth=3;bx.stroke();
   {const dmg=1-sc.hp/sc.max,m=secMid(sc);if(dmg>.05){const n=Math.ceil(dmg*5);bx.strokeStyle='rgba(30,20,10,.85)';bx.lineWidth=2.2;bx.beginPath();for(let i=0;i<n;i++){const o=(hash(i,sc.x1|0)-.5)*Math.hypot(sc.x2-sc.x1,sc.y2-sc.y1)*.8,dx=(sc.x2-sc.x1),dy=(sc.y2-sc.y1),L=Math.hypot(dx,dy)||1,px=m.x+dx/L*o,py=m.y+dy/L*o;bx.moveTo(px-sc.nx*8,py-sc.ny*8);bx.lineTo(px+sc.nx*2+dx/L*5,py+sc.ny*2+dy/L*5);bx.lineTo(px+sc.nx*9-dx/L*3,py+sc.ny*9-dy/L*3)}bx.stroke();
    const w=26,h=5;bx.fillStyle='rgba(0,0,0,.6)';bx.fillRect(m.x-w/2-1,m.y-22,w+2,h+2);bx.fillStyle=dmg>.6?'#d9452f':dmg>.3?'#e0a030':'#c9c040';bx.fillRect(m.x-w/2,m.y-21,w*(sc.hp/sc.max),h);if(sc.hits){bx.fillStyle='#fff';bx.font='800 9px Alegreya Sans';bx.textAlign='center';bx.fillText(g?`gate ${sc.hits}/5`:`${sc.hits}/5`,m.x,m.y-25);bx.textAlign='left'}}}
   if(B.lad&&!g&&sc.ring===0){bx.strokeStyle='#7a5530';bx.lineWidth=1.6;const m=secMid(sc);bx.beginPath();for(const o of [-4,4]){bx.moveTo(m.x+o,m.y);bx.lineTo(m.x+o+sc.nx*18,m.y+sc.ny*18)}bx.stroke()}}
  for(const t of B.towers){bx.fillStyle='#4d463c';bx.fillRect(t.x-15,t.y-15,30,30);bx.fillStyle=t.ctrl===B.defSide?'#b0a693':FAC[B.facs[t.ctrl]].color;bx.fillRect(t.x-11,t.y-11,22,22)}
  if(B.cap>0){bx.strokeStyle=FAC[B.facs[1-B.defSide]].color;bx.lineWidth=8;bx.beginPath();bx.arc(B.plaza.x,B.plaza.y,96*B.s,-Math.PI/2,-Math.PI/2+B.cap/60*Math.PI*2);bx.stroke()}}
 drawSiegeFire();
 for(const st of B.stakes){bx.save();bx.translate(st.x,st.y);bx.rotate(st.dir);bx.strokeStyle='#6b4a2a';bx.lineWidth=1.6;bx.beginPath();for(let l=-st.hw;l<=st.hw;l+=5){bx.moveTo(-3,l);bx.lineTo(5,l+1)}bx.stroke();bx.restore()}
 for(const u of B.units)if(u.sel&&u.mv&&onField(u)){bx.strokeStyle='rgba(255,224,138,.5)';bx.setLineDash([4,5]);bx.lineWidth=1.5/cam.z;bx.beginPath();bx.moveTo(u.x,u.y);bx.lineTo(u.mv.x,u.mv.y);bx.stroke();bx.setLineDash([])}
 const list=B.units.filter(u=>onField(u)&&viewOf(u)==='full'&&u.x>vx0-100&&u.x<vx1+100&&u.y>vy0-100&&u.y<vy1+100).sort((a,b)=>a.y-b.y);{const now=performance.now(),dt=B.paused||B.rep?0:Math.min(.1,(now-(B._dl||now))/1000)*B.speed;B._dl=now;drawDying(dt)}for(const u of list)drawUnit(u);for(const u of list)if(u.d.c==='eng')drawTowerCrew(u);if(B.showPlan)drawPlans();
 bx.lineCap='round';for(const p of B.proj){if(p.t<0)continue;const k=p.t/p.T,x=p.x0+(p.x1-p.x0)*k,y=p.y0+(p.y1-p.y0)*k-Math.sin(Math.PI*k)*Math.min(90,Math.hypot(p.x1-p.x0,p.y1-p.y0)*.22);
  if(p.k==='arrow'||p.k==='fire'){const a=Math.atan2(p.y1-p.y0,p.x1-p.x0)+(k<.5?-.4:.4)*(1-2*Math.abs(k-.5));bx.strokeStyle=p.k==='fire'?'#ff9a2a':'#2a1d10';bx.lineWidth=p.k==='fire'?1.8:1.2;bx.beginPath();bx.moveTo(x,y);bx.lineTo(x-Math.cos(a)*7,y-Math.sin(a)*7);bx.stroke()}
  else{bx.fillStyle=p.k==='ball'?'#151515':'#ffe27a';bx.beginPath();bx.arc(x,y,p.k==='ball'?4:1.6,0,7);bx.fill()}}
 for(const f of B.fx){const k=f.t/f.T;if(f.k==='txt'){bx.globalAlpha=1-k;const fs=Math.max(14,16/cam.z);bx.font=`800 ${fs}px Alegreya Sans,sans-serif`;bx.textAlign='center';bx.lineWidth=4/cam.z;bx.strokeStyle='#0008';bx.strokeText(f.s,f.x,f.y-k*20);bx.fillStyle='#fff';bx.fillText(f.s,f.x,f.y-k*20)}
  else if(f.k==='smoke'){bx.globalAlpha=.5*(1-k);bx.fillStyle='#ddd';bx.beginPath();bx.arc(f.x,f.y-k*10,f.r*(1+k*2),0,7);bx.fill()}
  else if(drawFx2(f,k)){}else{bx.globalAlpha=1-k;bx.strokeStyle=f.c||'#ffe08a';bx.lineWidth=2/cam.z;bx.beginPath();bx.arc(f.x,f.y,(8+k*14)/Math.max(.6,cam.z),0,7);bx.stroke()}bx.globalAlpha=1}
 const d=B.drag;if(d&&d.moved&&!(B.phase==='deploy'&&d.u)){bx.strokeStyle='#ffe08a';bx.setLineDash([6,4]);bx.lineWidth=1.5/cam.z;bx.strokeRect(d.x0,d.y0,d.x-d.x0,d.y-d.y0);bx.setLineDash([])}
 const r=B.rd;if(r&&r.moved){bx.strokeStyle='#ffe08a';bx.lineWidth=4/cam.z;bx.beginPath();bx.moveTo(r.x0,r.y0);bx.lineTo(r.x,r.y);bx.stroke();const L=Math.hypot(r.x-r.x0,r.y-r.y0)||1;let nx=-(r.y-r.y0)/L,ny=(r.x-r.x0)/L;const ec=enemyCentre();if((ec.x-(r.x+r.x0)/2)*nx+(ec.y-(r.y+r.y0)/2)*ny<0){nx=-nx;ny=-ny}const m1=(r.x+r.x0)/2,m2=(r.y+r.y0)/2;bx.beginPath();bx.moveTo(m1,m2);bx.lineTo(m1+nx*24,m2+ny*24);bx.stroke()}
 bx.setTransform(1,0,0,1,0,0);nightLayer(W,H);weather(W,H);drawPop(W,H);
 if(B.showPlan){const fs=13*DPR;bx.font=`800 ${fs}px Alegreya Sans`;const t='PLANS · blue dashed: view distance · red: weapon range · yellow: destination · red arrow: attack',w=bx.measureText(t).width+20*DPR;bx.fillStyle='rgba(13,29,24,.85)';bx.fillRect(W/2-w/2,H-34*DPR,w,fs+12*DPR);bx.fillStyle='#ecd08a';bx.textAlign='center';bx.fillText(t,W/2,H-34*DPR+fs+2*DPR);bx.textAlign='left'}
 if(B.paused&&B.phase==='battle'&&!B.over&&!B.dual){const fs=15*DPR;bx.font=`800 ${fs}px Alegreya Sans,sans-serif`;bx.textAlign='center';const t='PAUSED · you can still give orders · P to resume · hold Space to see plans',w=bx.measureText(t).width+28*DPR;bx.fillStyle='rgba(13,29,24,.85)';bx.fillRect(W/2-w/2,46*DPR,w,fs+14*DPR);bx.strokeStyle='#c9a24a';bx.lineWidth=DPR;bx.strokeRect(W/2-w/2,46*DPR,w,fs+14*DPR);bx.fillStyle='#ecd08a';bx.fillText(t,W/2,46*DPR+fs+2*DPR);bx.textAlign='left'}}
function weather(W,H){const t=performance.now()/1000;
 if(B.wx==='rain'){bx.strokeStyle='rgba(190,210,230,.35)';bx.lineWidth=1*DPR;bx.beginPath();for(let i=0;i<160;i++){const x=(hash(i,1)*W+t*60*DPR)%W,y=(hash(i,2)*H+t*700*DPR*(0.8+hash(i,3)*.4))%H;bx.moveTo(x,y);bx.lineTo(x-3*DPR,y+12*DPR)}bx.stroke()}
 if(B.wx==='snow'){bx.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<140;i++){const x=(hash(i,4)*W+Math.sin(t+i)*20*DPR)%W,y=(hash(i,5)*H+t*40*DPR*(0.6+hash(i,6)*.8))%H;bx.fillRect(x,y,2*DPR,2*DPR)}}
 if(B.wx==='fog'){const g=bx.createRadialGradient(W/2,H/2,Math.min(W,H)*.2,W/2,H/2,Math.max(W,H)*.75);g.addColorStop(0,'rgba(200,205,200,.12)');g.addColorStop(1,'rgba(200,205,200,.55)');bx.fillStyle=g;bx.fillRect(0,0,W,H)}
 }
function drawUnit(u){const N=u.men.length,dk=shade(u.col,-.5);
 if(u.d.c==='eng'){bx.save();bx.translate(u.x,u.y);bx.rotate(u.dir);if(u.u.t==='ram'){bx.fillStyle='#6b4a2a';bx.fillRect(-u.hd,-u.hw,u.hd*2,u.hw*2);bx.fillStyle='#3a2614';bx.fillRect(-u.hd-4,-3,u.hd*2+12,6)}else{bx.fillStyle='rgba(0,0,0,.35)';bx.fillRect(-u.hd+4,-u.hw+4,u.hd*2,u.hw*2);bx.fillStyle='#7a5530';bx.fillRect(-u.hd,-u.hw,u.hd*2,u.hw*2);bx.strokeStyle='#3a2614';bx.lineWidth=2;bx.strokeRect(-u.hd,-u.hw,u.hd*2,u.hw*2);bx.beginPath();bx.moveTo(-u.hd,-u.hw);bx.lineTo(u.hd,u.hw);bx.moveTo(u.hd,-u.hw);bx.lineTo(-u.hd,u.hw);bx.stroke()}
  if(u.sel){bx.strokeStyle='#ffe08a';bx.lineWidth=2/cam.z;bx.strokeRect(-u.hd-4,-u.hw-4,u.hd*2+8,u.hw*2+8)}bx.restore();const m=u.n/u.n0;bx.fillStyle='#0008';bx.fillRect(u.x-14,u.y-u.hw-10,28,4);bx.fillStyle='#e0a040';bx.fillRect(u.x-14,u.y-u.hw-10,28*m,4);return}
 if(u.side===B.cs&&!u.vis&&!B.dual)bx.globalAlpha=.65;
 if(u.sel||u.brace||u.shw){bx.save();bx.translate(u.x,u.y);bx.rotate(u.dir);bx.fillStyle=u.sel?'rgba(255,224,138,.16)':'rgba(255,255,255,.06)';bx.strokeStyle=u.sel?'#ffe08a':'#ffffff66';bx.lineWidth=2/cam.z;bx.fillRect(-u.hd-5,-u.hw-5,u.hd*2+10,u.hw*2+10);bx.strokeRect(-u.hd-5,-u.hw-5,u.hd*2+10,u.hw*2+10);if(u.sel){bx.beginPath();bx.moveTo(u.hd+6,-6);bx.lineTo(u.hd+14,0);bx.lineTo(u.hd+6,6);bx.stroke()}bx.restore()}
 const kind=unitKind(u),di=((Math.round(u.dir/(Math.PI*2)*16)%16)+16)%16;
 if(cam.z<.45){bx.fillStyle=kind==='rout'?'#ddd2c2':u.col;for(const m of u.men)bx.fillRect(m.x-1.6,m.y-1.6,3.2,3.2)}
 else{const t=u.u.t in U?u.u.t:'spear',sz=kind==='cav'?21:9;if(kind==='art'){const sp=sprite(t,u.fac,'art',di),cr=sprite('militia',u.fac,'inf',di);u.men.forEach((m,i)=>{if(i%5===0)bx.drawImage(sp,m.x-12,m.y-12,24,24);else bx.drawImage(cr,m.x-9,m.y-9,18,18)})}else{drawMen(u,kind,[0,1,2].map(v=>sprite(t,u.fac,kind,di,v)),sz)}}
 const c=Math.cos(u.dir),s=Math.sin(u.dir),sc=clamp(1/cam.z,.8,2.2),bxp=u.x-c*(u.hd+6),byp=u.y-s*(u.hd+6),ph=(u.d.gen?26:20)*sc;
 bx.strokeStyle='#1c140b';bx.lineWidth=1.5*sc;bx.beginPath();bx.moveTo(bxp,byp);bx.lineTo(bxp,byp-ph);bx.stroke();
 bx.fillStyle=u.state==='rout'?'#fff':u.col;const fw=(u.d.gen?16:12)*sc,fh=(u.d.gen?10:8)*sc;drawFlag(bxp,byp-ph,fw,fh,bx.fillStyle,sc);
 if(u.d.gen){bx.fillStyle='#f2c84b';bx.fillRect(bxp+5*sc,byp-ph+2*sc,6*sc,6*sc)}if(u.ally){bx.fillStyle='#fff';bx.fillRect(bxp+fw-3*sc,byp-ph,3*sc,fh)}if(u.deleg&&u.side===B.cs){bx.fillStyle='#7fd0ff';bx.font=`800 ${9*sc}px Alegreya Sans`;bx.fillText('AI',bxp+fw+2*sc,byp-ph+fh*.9)}
 const mm=clamp(u.mor/u.mor0,0,1);bx.fillStyle='#0008';bx.fillRect(bxp-1,byp+3*sc,16*sc,3.5*sc);bx.fillStyle=mm>.5?'#7fd26a':mm>.25?'#f0c040':'#e0503c';bx.fillRect(bxp-1,byp+3*sc,16*sc*mm,3.5*sc);
 if(u.grp&&u.side===B.cs){bx.fillStyle='#fff';bx.font=`800 ${11*sc}px Alegreya Sans`;bx.fillText(u.grp,bxp+fw+3,byp-ph+fh)}bx.globalAlpha=1}
function drawBreach(sc){const g=sc.gate,m=secMid(sc),dx=sc.x2-sc.x1,dy=sc.y2-sc.y1,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;
 // jagged stumps either side of the gap
 bx.fillStyle='#4d463c';for(const e of [[sc.x1,sc.y1,1],[sc.x2,sc.y2,-1]]){bx.beginPath();bx.moveTo(e[0]-sc.nx*9,e[1]-sc.ny*9);bx.lineTo(e[0]+sc.nx*9,e[1]+sc.ny*9);bx.lineTo(e[0]+sc.nx*9+ux*e[2]*7,e[1]+sc.ny*9+uy*e[2]*7);bx.lineTo(e[0]+sc.nx*2+ux*e[2]*12,e[1]+sc.ny*2+uy*e[2]*12);bx.lineTo(e[0]-sc.nx*9+ux*e[2]*5,e[1]-sc.ny*9+uy*e[2]*5);bx.closePath();bx.fill()}
 bx.fillStyle='rgba(120,108,90,.55)';bx.beginPath();bx.ellipse(m.x+sc.nx*6,m.y+sc.ny*6,L*.55,14,Math.atan2(dy,dx),0,7);bx.fill();
 for(const r of sc.rub||[]){bx.fillStyle=g?(r.c<.6?'#6b4a26':'#3a2614'):(r.c<.5?'#9c9282':r.c<.8?'#7d7466':'#5a5246');if(g&&r.c<.6){bx.save();bx.translate(r.x,r.y);bx.rotate(r.c*9);bx.fillRect(-r.r*1.6,-1.4,r.r*3.2,2.8);bx.restore()}else{bx.beginPath();bx.arc(r.x,r.y,r.r,0,7);bx.fill()}}
 if(g){bx.strokeStyle='#2b1d12';bx.lineWidth=2;for(const s2 of [-1,1]){const ex=m.x+ux*s2*L*.35,ey=m.y+uy*s2*L*.35;bx.beginPath();bx.moveTo(ex,ey);bx.lineTo(ex+sc.nx*16+ux*s2*4,ey+sc.ny*16+uy*s2*4);bx.stroke()}}
 // marker
 const pulse=.6+.4*Math.sin(performance.now()/250);bx.save();bx.translate(m.x+sc.nx*26,m.y+sc.ny*26);bx.fillStyle=`rgba(${g?'230,150,40':'215,60,40'},${.75*pulse+.2})`;bx.beginPath();bx.moveTo(0,-11);bx.lineTo(10,7);bx.lineTo(-10,7);bx.closePath();bx.fill();bx.fillStyle='#fff';bx.font='900 11px Alegreya Sans';bx.textAlign='center';bx.fillText('!',0,5);bx.font='800 10px Alegreya Sans';bx.lineWidth=3;bx.strokeStyle='#000a';const lbl=g?'GATE DOWN':'BREACH';bx.strokeText(lbl,0,20);bx.fillText(lbl,0,20);bx.restore();bx.textAlign='left'}
function drawPop(W,H){const P=B.pop;if(!P)return;const age=(performance.now()-P.rt)/1000;if(P.rt==null){P.rt=performance.now();return}if(age>3.6){B.pop=null;return}
 const a=age<.3?age/.3:age>2.8?Math.max(0,(3.6-age)/.8):1,sc2=age<.3?.8+.2*age/.3:1,fs=30*DPR*sc2;bx.save();bx.globalAlpha=a;bx.textAlign='center';
 const w=Math.min(W*.9,640*DPR),h=86*DPR,x=W/2-w/2,y=H*.22;bx.fillStyle='rgba(13,20,16,.9)';bx.fillRect(x,y,w,h);bx.strokeStyle=P.good?'#c9a24a':'#d9452f';bx.lineWidth=3*DPR;bx.strokeRect(x,y,w,h);
 bx.fillStyle=P.good?'#ecd08a':'#ff8a70';bx.font=`900 ${fs}px 'Shippori Mincho', serif`;bx.fillText(P.txt,W/2,y+38*DPR);bx.fillStyle='#efe1bd';bx.font=`700 ${15*DPR}px Alegreya Sans`;bx.fillText(P.sub+'  (press B to look)',W/2,y+66*DPR);bx.restore()}
function drawPlans(){const sz=1/cam.z;bx.save();bx.lineCap='round';
 const rect=(x,y,dir,hd,hw,fill,stroke,dash)=>{bx.save();bx.translate(x,y);bx.rotate(dir);if(fill){bx.fillStyle=fill;bx.fillRect(-hd,-hw,hd*2,hw*2)}bx.strokeStyle=stroke;bx.lineWidth=2*sz;if(dash)bx.setLineDash(dash.map(v=>v*sz));bx.strokeRect(-hd,-hw,hd*2,hw*2);bx.setLineDash([]);bx.beginPath();bx.moveTo(hd+3*sz,-5*sz);bx.lineTo(hd+10*sz,0);bx.lineTo(hd+3*sz,5*sz);bx.stroke();bx.restore()};
 const arrow=(x0,y0,x1,y1,col,dash)=>{const a=Math.atan2(y1-y0,x1-x0),L=Math.hypot(x1-x0,y1-y0);if(L<4)return;bx.strokeStyle=col;bx.lineWidth=2.4*sz;if(dash)bx.setLineDash([8*sz,6*sz]);bx.beginPath();bx.moveTo(x0,y0);bx.lineTo(x1,y1);bx.stroke();bx.setLineDash([]);bx.fillStyle=col;bx.beginPath();bx.moveTo(x1,y1);bx.lineTo(x1-Math.cos(a-.45)*12*sz,y1-Math.sin(a-.45)*12*sz);bx.lineTo(x1-Math.cos(a+.45)*12*sz,y1-Math.sin(a+.45)*12*sz);bx.closePath();bx.fill()};
 const fs=Math.max(11,12*sz);bx.font=`800 ${fs}px Alegreya Sans,sans-serif`;bx.textAlign='center';
 const anySel=B.units.some(u=>u.sel&&u.side===B.cs);
 for(const u of B.units){if(!onField(u)||u.side!==B.cs||u.state==='rout')continue;
  if(u.sel||!anySel){bx.strokeStyle=`rgba(130,200,255,${u.sel?.7:.28})`;bx.lineWidth=1.6*sz;bx.setLineDash([10*sz,8*sz]);bx.beginPath();bx.arc(u.x,u.y,B.sight,0,7);bx.stroke();bx.setLineDash([])}
  if(u.d.rng&&u.ammo>0||u.d.c==='art'){const rg=range(u);bx.fillStyle=`rgba(255,90,60,${u.sel?.09:.04})`;bx.strokeStyle=`rgba(255,120,80,${u.sel?.9:.5})`;bx.lineWidth=2*sz;bx.beginPath();bx.arc(u.x,u.y,rg,0,7);bx.fill();bx.stroke();
   if(u.sel||cam.z>.7){bx.fillStyle='#ffb090';bx.font=`800 ${Math.max(10,11*sz)}px Alegreya Sans`;bx.fillText('range',u.x+rg*.71,u.y-rg*.71)}}
 }
 for(const u of B.units){if(!onField(u)||u.side!==B.cs||u.state==='rout')continue;const col=u.sel?'#ffe08a':'rgba(255,255,255,.85)';
  rect(u.x,u.y,u.dir,u.hd,u.hw,B.phase==='deploy'?'rgba(255,255,255,.14)':null,col,B.phase==='deploy'?null:[5,4]);
  if(u.mv){const dir=u.fdir!=null?u.fdir:Math.atan2(u.mv.y-u.y,u.mv.x-u.x);let px=u.x,py=u.y;if(u.wp){arrow(px,py,u.wp.x,u.wp.y,'rgba(255,224,138,.9)',true);px=u.wp.x;py=u.wp.y}arrow(px,py,u.mv.x,u.mv.y,'rgba(255,224,138,.9)',true);rect(u.mv.x,u.mv.y,dir,u.hd,u.hw,'rgba(255,224,138,.18)','#ffe08a')}
  else if(u.ord&&onField(u.ord))arrow(u.x,u.y,u.ord.x,u.ord.y,'rgba(255,95,80,.95)');
  else if(u.ordWall){const m=secMid(u.ordWall);arrow(u.x,u.y,m.x,m.y,'rgba(255,160,60,.95)')}
  if(cam.z<.75&&!u.sel)continue;const lx=u.x,ly=u.y+Math.max(u.hw,u.hd)+16*sz;bx.lineWidth=3*sz;bx.strokeStyle='#000a';bx.strokeText(u.d.n||'',lx,ly);bx.fillStyle='#fff';bx.fillText(u.d.n||'',lx,ly)}
 bx.textAlign='left';bx.restore();B.planLegend=1}
/* ---------- night: torchlight and fog of war ---------- */
const isNight=()=>B&&B.wx==='night';
function wStage(){return B.dual&&B.wego?B.wego.stage:'solo'}
// how the player at the controls sees unit u: 'full', 'torch' (distant torchlight only) or null
function viewOf(u){const night=isNight();
 if(!B.dual){if(u.side===B.cs)return'full';return u.vis?'full':(night?'torch':null)}
 if(!night)return'full';
 if(wStage()==='sim')return u.vis||u.sees?'full':'torch';
 return u.side===B.cs?'full':'torch'}
function rough(u){return{x:u.x+((hash(u.id,7)*2-1)*70+Math.sin(B.t*.15+u.id)*25)*B.s,y:u.y+((hash(u.id,9)*2-1)*50+Math.cos(B.t*.13+u.id)*20)*B.s}}
let NC=null;
function nightLayer(W,H){if(!isNight())return;if(!NC)NC=document.createElement('canvas');if(NC.width!==W||NC.height!==H){NC.width=W;NC.height=H}
 const c=NC.getContext('2d'),z=cam.z*DPR,toS=(x,y)=>[(x-cam.x)*z,(y-cam.y)*z],sim=wStage()==='sim';
 c.globalCompositeOperation='source-over';c.clearRect(0,0,W,H);c.fillStyle='rgba(3,6,18,.86)';c.fillRect(0,0,W,H);c.globalCompositeOperation='destination-out';
 const hole=(x,y,r,a)=>{const [sx,sy]=toS(x,y),R=r*z;if(sx<-R||sy<-R||sx>W+R||sy>H+R)return;const g=c.createRadialGradient(sx,sy,R*.3,sx,sy,R);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(sx-R,sy-R,R*2,R*2)};
 for(const u of B.units){if(!onField(u)||viewOf(u)!=='full')continue;const own=sim||u.side===B.cs;hole(u.x,u.y,own?B.sight:Math.max(u.hw,u.hd)+70*B.s,own?.97:.75)}
 if(B.siege)for(const t of B.towers){if(sim||t.ctrl===B.cs)hole(t.x,t.y,B.sight*1.4,.97);else hole(t.x,t.y,40*B.s,.6)}
 c.globalCompositeOperation='source-over';bx.drawImage(NC,0,0);
 bx.globalCompositeOperation='lighter';const t=performance.now()/1000;
 for(const u of B.units){if(!onField(u)||u.d.c==='eng')continue;const v=viewOf(u);if(!v)continue;const p=v==='torch'?rough(u):u,n=clamp(Math.round(u.hw/22),1,4),cx=Math.cos(u.dir+Math.PI/2),sx2=Math.sin(u.dir+Math.PI/2);
  for(let i=0;i<n;i++){const off=n===1?0:(i/(n-1)-.5)*u.hw*1.5,[X,Y]=toS(p.x+cx*off,p.y+sx2*off),fl=.82+.18*Math.sin(t*9+u.id*3+i*1.7),R=(v==='torch'?30:20)*B.s*z*fl;if(X<-R||Y<-R||X>W+R||Y>H+R)continue;
   const g=bx.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,`rgba(255,196,110,${v==='torch'?.42:.6})`);g.addColorStop(.35,`rgba(255,140,50,${v==='torch'?.18:.25})`);g.addColorStop(1,'rgba(255,120,40,0)');bx.fillStyle=g;bx.fillRect(X-R,Y-R,R*2,R*2)}}
 if(B.siege)for(const tw of B.towers){const [X,Y]=toS(tw.x,tw.y),fl=.85+.15*Math.sin(t*7+tw.x),R=44*B.s*z*fl;const g=bx.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,'rgba(255,200,110,.7)');g.addColorStop(.4,'rgba(255,140,50,.28)');g.addColorStop(1,'rgba(255,120,40,0)');bx.fillStyle=g;bx.fillRect(X-R,Y-R,R*2,R*2)}
 bx.globalCompositeOperation='source-over'}
function unitTip(u){const d=u.d,f2=x=>Math.round(x*10)/10,eng=d.c==='eng',own=u.side===B.cs||B.dual,G2=[],Bd=[];
 if(eng)return`<b>${esc(FAC[u.fac].name)}: ${esc(d.n)}</b><br>${Math.ceil(u.n)} hp · ${esc(d.d||'')}`;
 const hgt=height(u.x,u.y),fl=B.units.some(e=>e.foe===u&&flankOf(e,u)>0),gen=B.units.find(g=>g.d.gen&&g.side===u.side&&fighting(g)&&dist(g,u)<260*B.s);
 if(buffed(u))G2.push('War cry: +3 attack');if(u.guard)G2.push('Guard: +2 defence, holds position');if(u.brace)G2.push('Braced: +3 defence, +3 vs cavalry');if(u.shw)G2.push('Shield wall: +4 front defence');
 if(u.form==='wedge')G2.push('Wedge: +35% charge');if(u.form==='square')G2.push('Square: +3 vs cavalry');if(u.form==='loose')G2.push('Loose: fewer missile losses');if(u.form==='deep')G2.push('Deep: steadier ranks');
 if(onWall(u))G2.push('On the walls: +4 defence, +20% range');if(hgt>.6)G2.push(`High ground: +${Math.round(12*hgt)}% range, melee edge`);if(inForest(u.x,u.y))G2.push('In woods: hidden, safer from missiles');
 if(gen&&!d.gen)G2.push('General nearby: steadier morale');if(u.firea)G2.push('Fire arrows: +morale damage');if(u.xp)G2.push(`Veterans ${'▲'.repeat(u.xp)}: +${u.xp} attack and defence`);if(u.runm)G2.push('Running');if(u.deleg)G2.push('Under AI command');
 if(u.grp&&B.kf[u.side+':'+u.grp])G2.push(`Group ${u.grp}: keeping formation`);
 if(u.fat>.15)Bd.push(`${u.fat>.6?'Exhausted':u.fat>.35?'Tired':'Winded'}: −${Math.round(30*u.fat)}% attack and defence`);if(u.shw)Bd.push('Shield wall: −2 attack, half speed');if(u.form==='loose')Bd.push('Loose: −2 defence');if(u.form==='wedge')Bd.push('Wedge: −1 defence');if(u.form==='square')Bd.push('Square: very slow');
 if(inRiverBand(u.x,u.y))Bd.push('In the river: −3 defence, slowed');if(inMarsh(u.x,u.y))Bd.push('Marsh: slowed, tiring');if(climbing(u))Bd.push('Climbing: −30% attack');if(fl)Bd.push('Flanked or rear-attacked!');
 if(u.state==='rout')Bd.push('Routing');else if(u.mor<35)Bd.push('Wavering');if(d.rng&&u.ammo<=0)Bd.push('Out of ammunition');
 if(B.wx==='night')Bd.push('Night: −5 morale, short sight');if(B.wx==='rain'&&d.rng)Bd.push(d.shock?'Rain: powder damp, slow reload':'Rain: −35% missile damage');if(B.wx==='snow')Bd.push('Snow: slowed');if(B.wx==='fog')Bd.push('Fog: short sight');
 const st=[['Men',`${Math.ceil(u.n)}/${u.n0}`],['Attack',f2(uA(u))],['Defence',f2(uD(u))],['Charge',f2(uChg(u))],...(d.anti?[['Vs cav',f2(uAnti(u))]]:[]),['Morale',`${Math.round(u.mor)}/${Math.round(u.mor0)}`],['Speed',f2(speedOf(u)/30)],...(d.rng?[['Missile',d.mis],['Range',Math.round(range(u)/B.s)],['Ammo',u.ammo]]:[])];
 return`<b>${esc(FAC[u.fac].name)}: ${esc(d.n)}</b>${u.ally?' <small>(ally)</small>':''}<br><small>${esc(d.d||'')}</small><div class="tst">${st.map(([k,v])=>`<span>${k} <b>${v}</b></span>`).join('')}</div>${own||u.vis?`${G2.length?`<div class="tb">▲ ${G2.map(esc).join('<br>▲ ')}</div>`:''}${Bd.length?`<div class="td">▼ ${Bd.map(esc).join('<br>▼ ')}</div>`:''}`:''}`}
function showTip(u,e){const tip=$('#btip');if(!u||viewOf(u)!=='full'){tip.hidden=true;return}tip.hidden=false;tip.innerHTML=unitTip(u);const r=$('#bwrap').getBoundingClientRect();let x=e.clientX-r.left+16,y=e.clientY-r.top+16;tip.style.left=Math.min(x,r.width-300)+'px';tip.style.top=Math.min(y,r.height-tip.offsetHeight-8)+'px';tip.style.bottom='auto'}
function drawMini(){const w=mini.width,h=mini.height,sx=w/BW,sy=h/BH;mx2.setTransform(1,0,0,1,0,0);mx2.drawImage(B.bg,0,0,w,h);
 if(B.siege){mx2.strokeStyle='#ddd';mx2.lineWidth=2;for(const sc of B.sec)if(sc.hp>0){mx2.beginPath();mx2.moveTo(sc.x1*sx,sc.y1*sy);mx2.lineTo(sc.x2*sx,sc.y2*sy);mx2.stroke()}for(const sc of B.sec)if(sc.hp<=0){const m=secMid(sc);mx2.fillStyle=sc.gate?'#ffa030':'#ff4a30';mx2.beginPath();mx2.arc(m.x*sx,m.y*sy,3.5,0,7);mx2.fill()}}
 for(const u of B.units){if(!onField(u)||viewOf(u)!=='full')continue;mx2.fillStyle=u.state==='rout'?'#fff':u.col;mx2.fillRect(u.x*sx-2,u.y*sy-2,4,4)}
 if(isNight()){mx2.fillStyle='rgba(3,6,18,.5)';mx2.fillRect(0,0,w,h);for(const u of B.units){if(!onField(u)||viewOf(u)!=='torch')continue;const p=rough(u);mx2.fillStyle='rgba(255,170,70,.8)';mx2.fillRect(p.x*sx-1.5,p.y*sy-1.5,3,3)}}
 mx2.strokeStyle='#ffe08a';mx2.lineWidth=1.5;mx2.strokeRect(cam.x*sx,cam.y*sy,cam.vw/cam.z*sx,cam.vh/cam.z*sy)}

