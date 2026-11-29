/* ================= CAMPAIGN UI ================= */
const svg=$('#maps');
/* ---------- phone layout ---------- */
const PHONE_MQ=matchMedia('(max-height:600px),(max-width:760px)');
function phoneCheck(){document.body.classList.toggle('phone',PHONE_MQ.matches);const b=$('#cbar');if(b)document.documentElement.style.setProperty('--barh',(b.offsetHeight||46)+'px')}
PHONE_MQ.addEventListener?PHONE_MQ.addEventListener('change',phoneCheck):PHONE_MQ.addListener(phoneCheck);window.addEventListener('resize',phoneCheck);phoneCheck();
const isPhone=()=>document.body.classList.contains('phone');
function panelOpen(v){document.body.classList.toggle('panelOpen',!!v)}
$('#panelTab').addEventListener('click',e=>{e.stopPropagation();panelOpen(!document.body.classList.contains('panelOpen'))});
// Android back button (called by the app shell): close the topmost thing; return false to let the app ask to exit
window.ccBack=function(){const m=$('#modal');if(!m.hidden){const bs=[...m.querySelectorAll('.mbtns button')];const c=bs.find(b=>/^(Cancel|Close|OK|Continue|Not now|Hold the walls)$/i.test(b.textContent.trim()))||(bs.length===1?bs[0]:null);if(c){c.click();return true}return true}
 if(!$('#battle').hidden){if(B&&B.phase==='battle'&&!B.dual&&!B.over){B.paused=!B.paused;renderBBar()}return true}
 if(!$('#custom').hidden){G=null;$('#custom').hidden=true;showMenu();return true}
 if(!$('#menu').hidden){showTitle();return true}
 if(!$('#camp').hidden){if(document.body.classList.contains('panelOpen')){panelOpen(false);return true}if(G&&G.sel){G.sel=null;picked.clear();render();return true}showMenu();return true}
 return false};
/* ---------- map camera: zoom, drag, WASD ---------- */
const MV={x:0,y:0,z:1,drag:null,moved:false,ptr:new Map(),pinch:null,keys:new Set()};const mapview=$('#mapview'),mapwrap=$('#mapwrap');
svg.setAttribute('viewBox',`0 0 ${MW} ${MH}`);mapwrap.style.width=MW+'px';mapwrap.style.height=MH+'px';
// crisp vector coastline drawn over the raster map, so shores stay smooth at every zoom
{const d=[GEO_MAIN,...GEO_ISLANDS,...GEO_FOREIGN,...GEO_LAKES].map(poly=>'M'+poly.map(p=>PROJ.f(p[0],p[1]).map(v=>v.toFixed(1)).join(' ')).join('L')+'Z').join('');
 const cv=document.createElementNS('http://www.w3.org/2000/svg','svg');cv.id='coastv';cv.setAttribute('viewBox',`0 0 ${MW} ${MH}`);cv.style.pointerEvents='none';
 cv.innerHTML=`<path d="${d}" fill="none" stroke="#2c4f5c" stroke-width="3.2" stroke-linejoin="round" opacity=".55"/><path d="${d}" fill="none" stroke="#33261a" stroke-width="1.35" stroke-linejoin="round"/>`;mapwrap.insertBefore(cv,svg)}
function mvRect(){const r=mapview.getBoundingClientRect();return{w:r.width||800,h:r.height||600,l:r.left,t:r.top}}
const mvFit=()=>{const r=mvRect();return Math.min(r.w/MW,r.h/MH)};
function mvClamp(){const r=mvRect();MV.z=clamp(MV.z,mvFit(),3);const vw=r.w/MV.z,vh=r.h/MV.z;MV.x=vw>=MW?(MW-vw)/2:clamp(MV.x,0,MW-vw);MV.y=vh>=MH?(MH-vh)/2:clamp(MV.y,0,MH-vh);mapwrap.style.transform=`translate(${-MV.x*MV.z}px,${-MV.y*MV.z}px) scale(${MV.z})`;placeLabels()}
function mvZoom(f,sx,sy){const r=mvRect();if(sx==null){sx=r.w/2;sy=r.h/2}const wx=MV.x+sx/MV.z,wy=MV.y+sy/MV.z;MV.z*=f;mvClamp();MV.x=wx-sx/MV.z;MV.y=wy-sy/MV.z;mvClamp()}
function mvCentre(x,y,z){const r=mvRect();if(z)MV.z=z;MV.z=clamp(MV.z,mvFit(),3);MV.x=x-r.w/MV.z/2;MV.y=y-r.h/MV.z/2;mvClamp()}
function mvShow(x,y){const r=mvRect(),m=60/MV.z;if(x<MV.x+m||x>MV.x+r.w/MV.z-m||y<MV.y+m||y>MV.y+r.h/MV.z-m)mvCentre(x,y)}
mapview.addEventListener('wheel',e=>{e.preventDefault();const r=mvRect();mvZoom(e.deltaY<0?1.15:1/1.15,e.clientX-r.l,e.clientY-r.t)},{passive:false});
mapview.addEventListener('pointerdown',e=>{if(e.target.closest('.mapzoom'))return;MV.ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(MV.ptr.size===2){const [a,b]=[...MV.ptr.values()];MV.pinch={d:Math.hypot(a.x-b.x,a.y-b.y)};MV.drag=null;return}
 if(e.button===0||e.button===1||e.pointerType!=='mouse'){MV.drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY};MV.moved=false}});
window.addEventListener('pointermove',e=>{if(!MV.ptr.has(e.pointerId))return;MV.ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(MV.pinch&&MV.ptr.size===2){const [a,b]=[...MV.ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y),r=mvRect();mvZoom(d/MV.pinch.d,(a.x+b.x)/2-r.l,(a.y+b.y)/2-r.t);MV.pinch.d=d;MV.moved=true;return}
 const D=MV.drag;if(!D)return;if(!MV.moved&&Math.hypot(e.clientX-D.sx,e.clientY-D.sy)>6){MV.moved=true;mapview.classList.add('drag')}
 if(MV.moved){MV.x-=(e.clientX-D.x)/MV.z;MV.y-=(e.clientY-D.y)/MV.z;D.x=e.clientX;D.y=e.clientY;mvClamp()}});
const mvUp=e=>{MV.ptr.delete(e.pointerId);if(MV.ptr.size<2)MV.pinch=null;if(!MV.ptr.size){MV.drag=null;mapview.classList.remove('drag');setTimeout(()=>{MV.moved=false},0)}};
window.addEventListener('pointerup',mvUp);window.addEventListener('pointercancel',mvUp);
mapview.addEventListener('click',e=>{if(MV.moved){e.stopPropagation();e.preventDefault()}},true);
mapview.querySelector('.mapzoom').addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(!b)return;const z=b.dataset.z;if(z==='in')mvZoom(1.3);else if(z==='out')mvZoom(1/1.3);else{MV.z=mvFit();mvClamp()}});
const campKeysOn=()=>G&&!$('#camp').hidden&&$('#modal').hidden&&!(document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));
window.addEventListener('keydown',e=>{if(!campKeysOn())return;const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){MV.keys.add(k);e.preventDefault();mvLoop()}else if(k==='+'||k==='='){mvZoom(1.25)}else if(k==='-'||k==='_'){mvZoom(1/1.25)}else if(k==='0'){MV.z=mvFit();mvClamp()}});
window.addEventListener('keyup',e=>MV.keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>MV.keys.clear());
let mvRaf=0,mvLast=0;function mvLoop(){if(mvRaf)return;mvLast=performance.now();const tick=t=>{const dt=Math.min(.05,(t-mvLast)/1000);mvLast=t;if(!MV.keys.size||!campKeysOn()){mvRaf=0;MV.keys.clear();return}const K=MV.keys,v=700*dt/MV.z;
 if(K.has('a')||K.has('arrowleft'))MV.x-=v;if(K.has('d')||K.has('arrowright'))MV.x+=v;if(K.has('w')||K.has('arrowup'))MV.y-=v;if(K.has('s')||K.has('arrowdown'))MV.y+=v;mvClamp();mvRaf=requestAnimationFrame(tick)};mvRaf=requestAnimationFrame(tick)}
window.addEventListener('resize',()=>{if(!$('#camp').hidden)mvClamp()});
let busy=false,toastT=0,picked=new Set(),FANCH=[];
function toast(t){const e=$('#toast');e.textContent=t;e.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>e.style.opacity=0,2800)}
const selArmy=()=>G.sel&&G.sel.k==='a'?G.armies.find(a=>a.id===G.sel.id):null;
const selAgent=()=>G.sel&&G.sel.k==='g'?G.agents.find(a=>a.id===G.sel.id):null;
const selFleet=()=>G.sel&&G.sel.k==='f'?G.fleets.find(a=>a.id===G.sel.id):null;
function fleetAnchors(){FANCH=PD.map((d,i)=>{if(!COAST[i])return null;let best=null,bd=1e9;for(let r=6;r<70&&!best;r+=4)for(let a=0;a<24;a++){const x=Math.round(d[1]+Math.cos(a/24*6.283)*r),y=Math.round(d[2]+Math.sin(a/24*6.283)*r);if(x<0||y<0||x>=MW||y>=MH)continue;if(grid[y*MW+x]<0&&cdist[y*MW+x]>=4){const dd=r;if(dd<bd){bd=dd;best=[x,y]}}}return best||[d[1],d[2]+20]})}
function agentReach(ag){const d=new Map([[ag.p,0]]),q=[ag.p];while(q.length){const i=q.shift();if(d.get(i)>=ag.mp)continue;for(const j of ADJ[i])if(!d.has(j)){d.set(j,d.get(i)+1);q.push(j)}}return d}
function fleetReach(x){const out=[];for(let j=0;j<G.p.length;j++)if(j!==x.p&&COAST[j]&&SEAD[x.p][j]<=x.mp)out.push(j);return out}
function render(){
 const a=selArmy(),ag=selAgent(),fl=selFleet(),hl=new Uint8Array(G.p.length);
 if(G.sel&&G.sel.k==='p')hl[G.sel.id]=1;
 if(a){hl[a.p]=1;if(a.f===G.player&&a.mp>0){if(G.sailing){for(const i of sailTargets(a))hl[i]=4}else for(const [i,e] of reach(a))hl[i]=e.kind==='move'?2:3}}
 if(ag&&ag.f===G.player&&ag.mp>0)for(const [i,d] of agentReach(ag))if(d>0)hl[i]=2;
 if(fl&&fl.f===G.player&&fl.mp>0)for(const i of fleetReach(fl))hl[i]=4;
 drawMap(hl);renderOverlay();renderBar();renderPanel();renderLog();renderModes()}
function renderModes(){const el=$('#mapmodes');if(!el)return;el.innerHTML=`<div class="seg">${MAPMODES.map(([k,n])=>`<button class="sm ${MAPMODE===k?'on':''}" data-mm="${k}">${n}</button>`).join('')}</div>${mapLegend()}`}
// zoomed-out view: place capital labels by priority (selected, own, Kyoto, then richest) and hide any that would overlap
const ICS=.55,BNS=.72;
// names for the seas and the foreign mainland (context only)
const GEO_NAMES=[['JOSEON',127.55,37.35,30,'land'],['(Korea)',127.6,37.0,17,'land'],['JURCHEN LANDS',133.2,43.4,20,'land'],['SEA OF JAPAN',134.4,39.7,30,'sea'],['PACIFIC OCEAN',141.0,33.3,30,'sea'],['EAST CHINA SEA',128.9,30.75,24,'sea'],['KOREA STRAIT',128.3,33.9,15,'sea']];
function geoNames(){return GEO_NAMES.map(([t,lo,la,fs,k])=>{const [x,y]=PROJ.f(lo,la);return`<text x="${x.toFixed(0)}" y="${y.toFixed(0)}" text-anchor="middle" font-size="${fs}" font-style="italic" letter-spacing="${fs/6}" style="stroke:none;fill:${k==='sea'?'#a9cbd4':'#4d4438'};opacity:${k==='sea'?.75:.8};font-weight:700">${esc(t)}</text>`}).join('')}

// ---------- map labels: placed by priority so they avoid each other, town icons, banners, agents and fleets ----------
let LBZ=-1,MAPOBS=[];const MONM={};const monMini=f=>MONM[f]||(MONM[f]=`<g transform="translate(6 -18.5) scale(.29) translate(-20 -21)">${(MON[f]||MON.reb)(f==='ake'?'#3f6a99':'#1a1410')}</g>`);
function placeLabels(force){if(!G||!G.p||!svg||$('#camp').hidden&&!force)return;const z=MV.z;if(!force&&Math.abs(z-LBZ)<.015)return;LBZ=z;
 let L=svg.querySelector('#lbls');if(!L){L=document.createElementNS('http://www.w3.org/2000/svg','g');L.id='lbls';svg.appendChild(L)}
 const f=G.player,sel=G.sel&&G.sel.k==='p'?G.sel.id:-1,lvl=z<1.35?0:z<2.4?1:2,fs=(lvl?16:14)/z,fr=12/z,sw=3/z;
 const isCap=p=>p.name==='Kyoto'||p.o!=='reb'&&capOf(p.o)===p;
 const ic=G.p.map(p=>{const ks=Math.round((6+tier(p)*2+p.b.walls)*ICS);return[p.x-ks-1,p.y-ks-5,p.x+ks+1,p.y+4]});
 const obs=ic.concat(MAPOBS),placed=[],hit=(r,set)=>set.some(b=>r[0]<b[2]&&r[2]>b[0]&&r[1]<b[3]&&r[3]>b[1]);
 const list=G.p.filter(p=>lvl>0||isCap(p)||p.id===sel).sort((a,b)=>(b.id===sel)-(a.id===sel)||(b.o===f&&isCap(b))-(a.o===f&&isCap(a))||(b.name==='Kyoto')-(a.name==='Kyoto')||isCap(b)-isCap(a)||b.w-a.w);
 let s='';
 for(const p of list){const sub=lvl===2&&KUNI[p.name],h=fs*1.08,h2=h+(sub?fr*1.12:0),w=Math.max(p.name.length*fs*.55+fs*.3,sub?sub.length*fr*.55:0),k=ic[p.id],x=p.x,y=p.y;
  const C=[[x-w/2,k[3]+1],[x-w/2,k[1]-h2-1],[k[2]+2,y-h2/2-2],[k[0]-2-w,y-h2/2-2],[k[2],k[3]],[k[2],k[1]-h2],[k[0]-w,k[3]],[k[0]-w,k[1]-h2],[x-w/2,k[3]+1+h],[x-w/2,k[1]-h2-1-h]].map(([l,t])=>[l,t,l+w,t+h2]).filter(r=>r[0]>2&&r[1]>2&&r[2]<MW-2&&r[3]<MH-2);
  const own=obs.filter((b,i)=>i!==p.id);let r=C.find(r=>!hit(r,placed)&&!hit(r,own))||C.find(r=>!hit(r,placed));
  if(!r){if(p.id===sel||p.o===f&&isCap(p))r=C[0]||[x-w/2,k[3]+1,x+w/2,k[3]+1+h2];else continue}
  placed.push(r);const cx=(r[0]+r[2])/2,cap=isCap(p);
  s+=`<text x="${cx.toFixed(1)}" y="${(r[1]+fs*.86).toFixed(1)}" text-anchor="middle" font-size="${fs.toFixed(2)}" style="stroke-width:${sw.toFixed(2)}px${cap&&!lvl?';font-weight:900':''}">${esc(p.name)}</text>`;
  if(sub)s+=`<text x="${cx.toFixed(1)}" y="${(r[1]+h+fr*.86).toFixed(1)}" text-anchor="middle" font-size="${fr.toFixed(2)}" font-style="italic" opacity=".85" style="stroke-width:${(sw*.8).toFixed(2)}px">${esc(sub)}</text>`}
 L.innerHTML=s}

function capLabelHide(f){const z=Math.max(.25,mvFit()),sel=G.sel&&G.sel.k==='p'?G.sel.id:-1,cs=G.p.filter(p=>p.id===sel||p.name==='Kyoto'||p.o!=='reb'&&capOf(p.o)===p);
 cs.sort((a,b)=>(b.id===sel)-(a.id===sel)||(b.o===f)-(a.o===f)||(b.name==='Kyoto')-(a.name==='Kyoto')||b.w-a.w);const box=[],hide=new Set();
 for(const p of cs){const w=(p.name.length*8.6+6)/z,h=18/z,r=[p.x-w/2,p.y+13-h*.75,p.x+w/2,p.y+13+h*.25];if(box.some(b=>r[0]<b[2]&&r[2]>b[0]&&r[1]<b[3]&&r[3]>b[1]))hide.add(p.id);else box.push(r)}return hide}
// a province whose label would collide with a richer neighbour's only shows when zoomed right in
const LBLDENSE=PD.map((d,i)=>PD.some((e,j)=>j!==i&&Math.abs(e[1]-d[1])<46&&Math.abs(e[2]-d[2])<20&&(e[3]>d[3]||e[3]===d[3]&&j<i)));
function terrGlyph(t){return{mountains:'<path d="M-9 4l5-9 4 6 3-4 6 7z" fill="#8a7860" stroke="#4a3d2c" stroke-width=".8"/>',hills:'<path d="M-9 4q4-7 9-1q4-6 9 1z" fill="#b59a6a" stroke="#6b5636" stroke-width=".8"/>',forest:'<g fill="#3f6a3a" stroke="#22381f" stroke-width=".6"><circle cx="-4" cy="0" r="3.5"/><circle cx="3" cy="-1" r="4"/><circle cx="0" cy="3" r="3"/></g>',marsh:'<path d="M-7 3v-6M-3 3v-8M1 3v-5M5 3v-7" stroke="#3a6a6a" stroke-width="1.2"/>',plains:''}[t]}
function renderOverlay(){const f=G.player,vis=visible(f),cr=G.pope.crus;
 let s=`<g opacity=".8" transform="translate(${MW-70} 80)"><circle r="34" fill="none" stroke="#c9a24a" stroke-width="1.5"/><path d="M0-44L7 0 0 44-7 0z" fill="#efe1bd"/><path d="M-44 0L0-7 44 0 0 7z" fill="#c9a24a"/><text y="-50" text-anchor="middle" font-size="14">N</text></g>`;
 s+=routesSvg(f);
 s+=geoNames();const capHide=capLabelHide(f);
 for(const p of G.p){const t=tier(p),sz=6+t*2+p.b.walls,ks=Math.round(sz*ICS),cap=p.o!=='reb'&&capOf(p.o)===p,mine=p.o===f,fill=cap?'#f2c84b':'#efe1bd';
  s+=`<g transform="translate(${p.x} ${p.y})"><g transform="scale(${ICS})"><g transform="translate(-20 -16)" opacity=".85">${terrGlyph(terr(p.id))}</g>`;
  s+=p.type==='castle'?`<path d="M${-sz} 5V${-sz*.7}h${sz*.4}v-4h${sz*.4}v4h${sz*.4}v-4h${sz*.4}v4h${sz*.4}v-4h${sz*.4}v4h${sz*.4}V5z" fill="${fill}" stroke="#2b2115" stroke-width="1.4"/><rect x="-2" y="${-sz*.7-6}" width="4" height="6" fill="#2b2115"/>`:`<path d="M${-sz} 5V${-sz*.3}l${sz*.5}-${sz*.5}l${sz*.5} ${sz*.5}V${-sz*.8}h${sz*.4}v-4h${sz*.4}v4h${sz*.4}V5z" fill="${fill}" stroke="#2b2115" stroke-width="1.4"/>`;s+='</g>';
  if(p.b.port&&mine)s+=`<path transform="translate(${-ks-6} -2)" d="M0-6v10M-4 0c0 4 8 4 8 0M-3-4h6" stroke="#1d4f6a" stroke-width="1.8" fill="none"/>`;
  if(cr&&cr.target===p.id)s+=`<g transform="translate(0 -${ks+18})"><circle r="8.5" fill="#f6efe0" stroke="#7a5d22"/><g stroke="#c9a24a" stroke-width="2.2">${[0,1,2,3,4,5,6,7].map(i=>`<path d="M0 0L${(Math.cos(i*.785)*6.5).toFixed(1)} ${(Math.sin(i*.785)*6.5).toFixed(1)}"/>`).join('')}</g><circle r="2.4" fill="#c9a24a"/></g>`;
  if(p.siege)s+=`<g transform="translate(0 -${ks+9})"><circle r="8" fill="#c8392b" stroke="#2b2115"/><path d="M-4-4l8 8M4-4l-8 8" stroke="#fff" stroke-width="2"/></g>`;
  else if(mine&&order(p)<35)s+=`<g transform="translate(${ks+5} -6)"><circle r="7" fill="#c8392b" stroke="#2b2115"/><text y="4" text-anchor="middle" font-size="11" style="fill:#fff;stroke:none">!</text></g>`;
  if(p.pl>0)s+=`<g transform="translate(${-sz-12} -14)"><circle r="8" fill="#2b2115" stroke="#c8392b" stroke-width="1.5"/><text y="4" text-anchor="middle" font-size="11">☠</text></g>`;
  if(p.blockade&&mine)s+=`<text x="${-ks-12}" y="12" font-size="11" style="fill:#c8392b">⛓</text>`;
  s+='</g>'}
 s+=waySvg(f)+ghostSvg(f,vis);
 const sa=selArmy(),grp={};MAPOBS=[];
 for(const a of G.armies){if(a.f!==f&&!vis.has(a.p))continue;const k=a.p;grp[k]=(grp[k]||0)+1;const i=grp[k]-1,p=G.p[k],x=p.x+7+i*8,y=p.y-2-i*2.5,c=FAC[a.f].color,on=sa===a,g=genOf(a);MAPOBS.push([x-2,y-27*BNS,x+12*BNS,y+7*BNS]);
  s+=`<g class="army" data-a="${a.id}" transform="translate(${x} ${y}) scale(${BNS})">${on?'<circle cx="6" cy="-11" r="17" fill="#ffe08a55" stroke="#ffe08a" stroke-width="2"/>':''}<rect x="-4" y="-28" width="20" height="36" fill="transparent"/>${armyFig(a,c)}<path d="M0 7V-27" stroke="#2b2115" stroke-width="1.9"/><path d="M-1.5-25h14" stroke="#2b2115" stroke-width="1.7"/><path class="flag" d="M1-24h10v23H1z" fill="${c}" stroke="#2b2115" stroke-width="1.2"/><path d="M-.5-20h2.6M-.5-13h2.6M-.5-6h2.6" stroke="#f4f0e6" stroke-width="1.6"/><circle cx="6" cy="-18.5" r="3.6" fill="${a.crus?'#e8c050':'#f4f0e6'}" stroke="#2b2115" stroke-width=".6"/>${monMini(a.f)}<text x="6" y="-4.5" text-anchor="middle" font-size="8.5" style="fill:#fff;stroke:#0009;stroke-width:2px">${a.u.length}</text>${g&&g.fam?'<path d="M0-27l-2.6-4h5.2z" fill="#f2c84b" stroke="#2b2115" stroke-width=".7"/>':''}${a.f===f&&a.mp>0?'<circle cx="0" cy="8" r="3" fill="#7fd26a" stroke="#2b2115"/>':''}</g>`}
 const sf=selFleet();for(const x of G.fleets){if(x.f!==f&&!vis.has(x.p))continue;const [ax,ay]=FANCH[x.p]||[G.p[x.p].x,G.p[x.p].y],c=FAC[x.f].color;MAPOBS.push([ax-9*BNS,ay-17*BNS,ax+11*BNS,ay+8*BNS]);
  s+=`<g class="fleet" data-fl="${x.id}" transform="translate(${ax} ${ay}) scale(${BNS})">${sf===x?'<circle r="14" fill="#ffe08a55" stroke="#ffe08a" stroke-width="2"/>':''}<path d="M-11 2h22l-3 6h-16z" fill="#6b4a2a" stroke="#2b2115"/><path d="M-1 2V-15" stroke="#2b2115" stroke-width="1.5"/><path d="M-8-13h14v13H-8z" fill="#e8dcc0" stroke="#2b2115" stroke-width=".9"/><path d="M-8-9h14M-8-5h14" stroke="#a8977a" stroke-width=".7"/><path d="M-1-15v-4h6v4z" fill="${c}" stroke="#2b2115" stroke-width=".7"/><text x="-1" y="-3.5" text-anchor="middle" font-size="8" style="fill:#2b2115;stroke:#f4f0e6;stroke-width:1.6px">${x.s.length}</text></g>`}
 const sg=selAgent(),ga={};
 for(const g of G.agents){if(g.f!==f)continue;ga[g.p]=(ga[g.p]||0)+1;const p=G.p[g.p],x=p.x-13-(ga[g.p]-1)*9,y=p.y-9;MAPOBS.push([x-6,y-6,x+6,y+6]);
  s+=`<g class="agent" data-g="${g.id}" transform="translate(${x} ${y}) scale(${BNS})"><circle r="${sg===g?9:7}" fill="${FAC[f].color}" stroke="${sg===g?'#ffe08a':'#2b2115'}" stroke-width="2"/><text y="3.5" text-anchor="middle" font-size="9.5" style="fill:#fff;stroke:none">${AG[g.t].l}</text></g>`}
 svg.innerHTML=s;placeLabels(true)}
function renderBar(){const f=G.player,n=net(f),np=owned(f).length;
 $('#cbar').innerHTML=`<div class="who">${shield(f,34)}<span>${esc(FAC[f].name)}</span></div>
 <div class="stat"><small>Treasury</small><b>${fmt(G.gold[f])} <span style="color:${n<0?'#f08a7e':'#b9d98c'}">${n>=0?'+':''}${fmt(n)}</span></b></div>
 <div class="stat" title="${esc(season().d)}"><small>${season().n} · turn ${G.turn}</small><b>${MONTHS[G.month||0]} ${G.year}</b></div>
 <div class="stat"><small>Provinces</small><b>${np} / ${G.target}</b></div>
 ${G.humans.length>1?`<div class="stat"><small>Hot-seat</small><b>Player ${G.humans.indexOf(f)+1}</b></div>`:`<div class="stat"><small>AI</small><b>${DIFF[G.diff].n}</b></div>`}
 <span class="sp"></span>
 <button class="ghost sm" data-b="sum" title="Turn summary (L)">📜</button>${UNDO&&UNDO.f===f?'<button class="ghost sm" data-b="undo" title="Undo last march (U)">↶ Undo</button>':''}<button class="ghost sm" data-b="recall" title="Recruit everywhere (R)">Recruit</button><button class="ghost sm" data-b="dip">Diplomacy</button><button class="ghost sm" data-b="fam">Family</button><button class="ghost sm" data-b="ency">Units</button><button class="ghost sm" data-b="help">Help</button><button class="ghost sm" data-b="set">Settings</button><button class="ghost sm" data-b="save">Save</button><button class="ghost sm" data-b="menu">Menu</button>
 <button data-b="end" ${busy?'disabled':''}>End turn ▸</button>`}
function renderLog(){$('#log').innerHTML=G.log.slice(0,4).map(l=>`<div class="${l.c}">${linkProv(l.t)}</div>`).join('')}
function mergeGroups(a){const by={};a.u.forEach((u,i)=>{if(!picked.has(i)||U[u.t].gen||U[u.t].c==='eng')return;const k=u.t+(u.m?'m':'');(by[k]=by[k]||[]).push(i)});return Object.values(by).filter(l=>l.length>1)}
function mergeable(a){const gs=mergeGroups(a);return gs.length&&gs.some(l=>Math.ceil(l.reduce((s2,i)=>s2+a.u[i].n,0)/umen(a.u[l[0]].t))<l.length)}
function refillCost(a,list){const p=G.p[a.p],home=p.o===a.f,mult=home?1:isAlly(a.f,p.o)?1.4:1.8;return Math.ceil(list.reduce((s,u)=>{const max=umen(u.t);return s+(u.n<max?U[u.t].cost*.45*(1-u.n/max)*(u.m?1.6:1):0)},0)*mult)}
function armyTools(a){const f=a.f,others=G.armies.filter(o=>o!==a&&o.f===f&&o.p===a.p),pk=a.u.filter((u,i)=>picked.has(i)),list=pk.length?pk:a.u,cost=refillCost(a,list),need=list.some(u=>u.n<umen(u.t)),mg=mergeable(a),p=G.p[a.p],enemyLand=p.o!==f&&(p.o==='reb'||atWar(f,p.o));
 let h=`<div class="acts">`;
 h+=`<button class="sm" data-act="mergeU" ${mg?'':'disabled'} title="Pick two or more under-strength units of the same type, then press to combine them into fewer, fuller units">Merge picked units</button>`;
 h+=`<button class="sm ${G.wayMode===a.id?'':'ghost'}" data-act="way" title="Pick a province; the army marches there over several turns">${a.dest!=null?'🧭 Destination: '+esc(G.p[a.dest].name)+' · change':G.wayMode===a.id?'🧭 Now tap the destination…':'🧭 March to… (several turns)'}</button>${a.dest!=null?'<button class="sm ghost" data-act="wayclr">Cancel march</button>':''}`;
 h+=`<button class="sm" data-act="refill" data-c="${cost}" ${need&&!enemyLand&&G.gold[f]>=cost&&!a.sieging?'':'disabled'} title="${enemyLand?'Not possible in enemy land':'Pay to bring '+(pk.length?'the picked units':'every unit')+' back to full strength now'}">Refill ${pk.length?'picked':'all'} to full · ${cost} gold</button>`;
 for(const o of others){const g=genOf(o),nm=esc(g?charName(g):'Captain’s company');h+=`<button class="sm" data-act="exA" data-id="${o.id}">Merge / exchange with ${nm} (${o.u.length})</button>`}
 return h+`</div>${!mg&&picked.size?'<p class="hint">To merge, pick under-strength units of the same type whose men fit into fewer units.</p>':''}`}
function unitCard(u,i,on,own){const d=U[u.t];return`<button class="uc ${on?'on':''}" ${own?`data-act="tog" data-i="${i}"`:''} data-ut="${u.t}">${glyph(d)}<span class="men">${u.n}</span>${esc(d.n)}${u.m?' <small>(merc)</small>':''}${u.xp?` <span class="xp">${'▲'.repeat(u.xp)}</span>`:''}<span class="hp"><i style="width:${Math.round(u.n/umen(u.t)*100)}%"></i></span></button>`}
const perkTags=c=>`<div class="perks">${c.perks.map(k=>`<span class="perk ${PERK[k].bad?'bad':PERK[k].tr?'tr':''}" title="${esc(PERK[k].d)}">${esc(PERK[k].n)}</span>`).join('')}${(c.ret||[]).map(k=>`<span class="perk ret" title="${esc(RET[k].d)}">${esc(RET[k].n)}</span>`).join('')}</div>`;
const perkList=c=>c.perks.map(k=>`<b>${esc(PERK[k].n)}</b>: ${esc(PERK[k].d)}`).join('<br>');
const lb='class="sm lite"';
const TUT=[['select','Left-click your army’s banner to select it'],['move','Right-click a gold-striped province to march, then confirm'],['build','Open a province and queue a building'],['recruit','Recruit a unit (it trains for one turn)'],['end','Press End turn'],['battle','Right-click a red-striped province to attack and choose Fight'],['line','In battle, right-drag (or Draw line) to set a formation']];
function tut(k){if(G&&G.tut&&!G.tut.done[k]){G.tut.done[k]=1}}
function coach(){if(!G.tut||!G.tut.on)return'';const left=TUT.filter(([k])=>!G.tut.done[k]);if(!left.length){G.tut.on=false;return'<div class="coach"><b>Tutorial complete.</b> You know the basics: Help and Units explain the rest.</div>'}
 return`<div class="coach"><b>Tutorial</b> <button class="sm ghost" data-act="tutoff" style="float:right;min-height:26px;color:var(--txt)">Hide</button><ol>${TUT.map(([k,t])=>`<li class="${G.tut.done[k]?'done':''}">${t}</li>`).join('')}</ol></div>`}
function renderPanel(){const el=$('#panel'),s=G.sel;let h=coach();
 if(s&&s.k==='a'){const a=G.armies.find(x=>x.id===s.id);if(!a){G.sel=null;return renderPanel()}h+=armyPanel(a)}
 else if(s&&s.k==='g'){const g=G.agents.find(x=>x.id===s.id);if(!g){G.sel=null;return renderPanel()}h+=agentPanel(g)}
 else if(s&&s.k==='f'){const x=G.fleets.find(y=>y.id===s.id);if(!x){G.sel=null;return renderPanel()}h+=fleetPanel(x)}
 else if(s&&s.k==='p')h+=provPanel(G.p[s.id]);else h+=overview();
 el.innerHTML=`<button id="panelX" class="ghost" aria-label="Close panel">×</button>`+h;if(isPhone()){const k=s?s.k+s.id:'';if(k!==lastSelKey){lastSelKey=k;panelOpen(s&&s.k==='p')}$('#panelTab').textContent=s&&s.k==='a'?'☰ Army':s&&s.k==='p'?'☰ Province':'☰ Clan'}}
let lastSelKey='';
$('#panel').addEventListener('click',e=>{if(e.target.id==='panelX'){e.stopPropagation();panelOpen(false)}},true);
function goalState(f){const names=GOALS[f]||[];return names.map(n=>({n,ok:G.p.find(p=>p.name===n)?.o===f}))}
function overview(){const f=G.player,ar=G.armies.filter(a=>a.f===f),ip=incomeParts(f),k=G.chars.find(c=>c.f===f&&c.role==='king'&&c.alive),ps=owned(f),avgO=ps.length?Math.round(ps.reduce((s,p)=>s+order(p),0)/ps.length):0,F=G.fac[f],cr=G.pope.crus;
 let h=`<div class="ph">${shield(f,44)}${k?portrait(k,f,52):""}<div><h2>${esc(FAC[f].name)}</h2><small>${k?`${esc(charName(k))}, aged ${k.age}`:''} · ${RELN[relOf(f)]} · reputation ${Math.round(F.rep)}</small></div></div>
 <div class="kv"><span>Taxes</span><b>+${fmt(ip.tax)}</b><span>Trade (${partners(f).length} partners)</span><b>+${fmt(ip.trade)}</b><span>Clan estates</span><b>+${fmt(ip.crown)}</b>${ip.trib?`<span>Tribute</span><b>${ip.trib>0?'+':''}${fmt(ip.trib)}</b>`:''}<span>Armies, fleets &amp; agents</span><b>−${fmt(ip.up)}</b><span>Average public order</span><b>${avgO}</b></div>
 <h3>Tax rate</h3><div class="seg pseg">${TAX.map((t,i)=>`<button class="sm ${F.tax===i?'on':''}" data-act="tax" data-v="${i}">${t.n}</button>`).join('')}</div>`;
 if(FAC[f].perk)h+=`<h3>Clan perk</h3><p class="hint"><b>${esc(FAC[f].perk.n)}</b>: ${esc(FAC[f].perk.d)}</p>`;
 if(relOf(f)==='cat')h+=`<h3>The Court</h3><div class="kv"><span>Court standing</span><b style="color:${F.excom?'#a33a2c':'inherit'}">${Math.round(F.stand)}${F.excom?' · ENEMY OF THE COURT':''}</b></div><div class="meter"><i style="width:${F.stand}%;background:${F.stand<20?'#a33a2c':'#b8861f'}"></i></div>`;
 if(relOf(f)==='cat')h+=popeHtml(f);if(G.claims){const cl=Object.entries(G.claims).filter(([o,l])=>l.includes(f)&&G.fac[o]&&G.fac[o].alive).map(([o])=>FAC[o].name);if(cl.length)h+=`<p class="hint">Your house has a claim to the throne of <b>${esc(cl.join(', '))}</b>: if their royal line dies out, you may inherit.</p>`}if(G.fac[f].yoke>G.turn)h+=`<p class="hint" style="color:#a33a2c">Paying tribute: a fifth of your income goes to the Horde.</p>`;
 if(cr)h+=`<p class="hint">Imperial mandate to punish <b>${esc(G.p[cr.target].name)}</b> until ${cr.ends}.${relOf(f)==='cat'&&!ar.some(a=>a.crus)&&!F.excom?' <button class="sm" data-act="crusjoin">Answer with an army</button>':ar.some(a=>a.crus)?' Your army marches under the mandate.':''}</p>`;
 const ms=(G.missions[f]||[]);h+=`<h3>Missions</h3>${ms.map(m=>`<div class="row"><span class="nm">${esc(m.txt)}<br><small>${esc(m.from)} · by ${m.until} · reward: ${esc(m.rew)}</small></span></div>`).join('')||'<p class="hint">No missions right now. Your council, the court and the merchant guilds send new ones every few turns.</p>'}`;
 const gs=goalState(f);h+=`<h3>Victory goals</h3><p class="hint">Hold these provinces and ${G.target} in total: ${gs.map(g=>`${g.ok?'✓':'○'} ${esc(g.n)}`).join(' · ')}</p>`;
 h+=`<h3>Armies</h3>${ar.map(a=>{const g=genOf(a);return`<div class="row"><span class="nm">${esc(g?charName(g):'Captain')} <small>(${esc(G.p[a.p].name)}${G.p[a.p].o!==f?', besieging':''}${a.crus?', mandate':''})</small></span><b>${a.u.length}</b><button ${lb} data-act="selA" data-id="${a.id}">Select</button></div>`}).join('')||'<p class="hint">No armies. Hire a commander in one of your provinces.</p>'}`;
 const fl=G.fleets.filter(x=>x.f===f);if(fl.length)h+=`<h3>Fleets</h3>${fl.map(x=>`<div class="row"><span class="nm">${x.s.length} ships <small>(off ${esc(G.p[x.p].name)})</small></span><button ${lb} data-act="selF" data-id="${x.id}">Select</button></div>`).join('')}`;
 h+=`<h3>Agents</h3>${G.agents.filter(g=>g.f===f).map(g=>`<div class="row"><span class="nm">${AG[g.t].n} ${esc(g.name)} <small>(${esc(G.p[g.p].name)})</small></span><button ${lb} data-act="selG" data-id="${g.id}">Select</button></div>`).join('')||'<p class="hint">No agents. Train them in your provinces.</p>'}
 <h3>Provinces</h3>${ps.map(p=>{const o=order(p);return`<div class="row"><span class="nm">${esc(p.name)} <small style="color:${o<35?'#a33a2c':'#6d5a3d'}">${tierName(p)} · order ${o}${p.siege?' · besieged':''}${p.q.length?' · building':''}</small></span><b>+${pinc(p)+ptrade(p)}</b><button ${lb} data-act="selP" data-id="${p.id}">Open</button></div>`}).join('')}`;
 return h}
function relBars(p){return`<div class="odds" style="margin-top:4px">${Object.entries(p.rel).filter(([,v])=>v>0).map(([k,v])=>`<i title="${RELN[k]} ${Math.round(v)}%" style="width:${v}%;background:${{cat:'#d9c27a',ort:'#8a5fb8',mus:'#3f8a46',pag:'#8a6a4a'}[k]}"></i>`).join('')}</div><small>${Object.entries(p.rel).filter(([,v])=>v>=1).map(([k,v])=>`${RELN[k]} ${Math.round(v)}%`).join(' · ')}${p.her>2?` · sectarian unrest ${Math.round(p.her)}`:''}</small>`}
function provPanel(p){const f=G.player,mine=p.o===f,vis=visible(f).has(p.id),o=mine?order(p):null,gv=governor(p);
 let h=`<div class="ph">${shield(p.o,44)}<div><h2>${esc(p.name)}${REGION[p.name]&&REGION[p.name]!==p.name?` <small style="font-weight:600">· ${esc(REGION[p.name])}</small>`:""}</h2><small>${tierName(p)}${p.type==='castle'?' (castle)':''} · ${esc(ownerName(p))}${p.o!=='reb'&&capOf(p.o)===p?' · capital':''}${p.pl>0?' · <b style="color:#a33a2c">☠ plague</b>':''}<br>${TERR[terr(p.id)].n} · ${RES[p.res][0]}${COAST[p.id]?' · coastal':''}${!mine&&p.o!=='reb'?` · ${atWar(f,p.o)?'<span class="tag w">At war</span>':'<span class="tag p">At peace</span>'}`:''}</small></div></div>`;
 if(mine||vis){h+=`<div class="kv">${mine?`<span>Income</span><b>${pinc(p)} tax + ${ptrade(p)} trade</b><span>Public order</span><b style="color:${o<35?'#a33a2c':'inherit'}">${o}${p.conq?' (recently conquered)':''}${p.incite?' (agitated)':''}</b>`:''}<span>Population</span><b>${fmt(p.pop)}${mine?` (${p.grow>=0?'+':''}${p.grow.toFixed(1)}%/turn)`:''}</b><span>Walls</span><b>${['None','Palisade','Stone walls','Citadel'][p.b.walls]}${p.sabo?' (sabotaged)':''}</b><span>Defence strength</span><b>${fmt(pdef(p))}</b>${gv&&mine?`<span>Governor</span><b>${esc(charName(gv))}</b>`:''}</div>${relBars(p)}`;
  if(p.siege){const t=p.siege.t,left=Math.max(0,siegeLen(p)-t);h+=`<p class="hint"><span class="tag w">Besieged</span> by ${esc(FAC[p.siege.f].name)} for ${t} month${t===1?'':'s'}. Surrenders in ${left} month${left===1?'':'s'} unless relieved. Defenders starve from the second month. The besiegers have ${eqText(eqOf(p))}.</p>`;
   if(mine&&(armiesAt(p.id,f).length||p.gar.length))h+=`<div class="acts"><button class="war" data-act="sally">Sally out against the besiegers</button></div><p class="hint">Or hold the walls and make them assault you.</p>`}
  h+=`<h3>Garrison</h3><div class="units">${p.gar.map(u=>unitCard(u,0,0,0)).join('')||'<p class="hint">No garrison.</p>'}</div>`;
  const ar=armiesAt(p.id).filter(a=>a.f===f||vis);if(ar.length)h+=`<h3>Armies here</h3>`+ar.map(a=>{const g=genOf(a);return`<div class="row"><span class="nm">${shield(a.f,16)} ${esc(g?charName(g):'Captain')}</span><b>${a.u.length} units</b><button ${lb} data-act="selA" data-id="${a.id}">Select</button></div>`}).join('')}
 else h+=`<p class="hint">You have no reliable reports from ${esc(p.name)}. Move an army, agent or spy nearby to see its defences.</p>`;
 if(mine&&!p.siege){
  h+=`<h3>Construction <small>(${p.q.length}/3 queued)</small></h3>`;
  if(p.q.length)h+=p.q.map((q,i)=>`<div class="row"><span class="nm">${q.k==='convert'?`Convert to ${p.type==='city'?'castle':'city'}`:`${BLD[q.k].n} ${q.lv}`}</span><b>${q.turns} turn${q.turns===1?'':'s'}</b>${i>0||q.turns===q.total?`<button ${lb} data-act="unq" data-i="${i}">Cancel</button>`:''}</div>`).join('');
  h+=Object.entries(BLD).filter(([k])=>k!=='port'||COAST[p.id]).map(([k,b])=>{const l=p.b[k]+p.q.filter(q=>q.k===k).length,mx2=maxLvl(p,k),c=b.cost[l];return`<div class="row"><span class="nm"><b>${b.n}</b><br><small>${b.d}</small></span><span class="pips">${'◆'.repeat(p.b[k])}${'◈'.repeat(l-p.b[k])}${'◇'.repeat(Math.max(0,mx2-l))}</span>${l<mx2?`<button class="sm" data-act="bld" data-b="${k}" title="${l+1} turn${l?'s':''}" ${p.q.length>=3||G.gold[f]<c||busy?'disabled':''}>${c}</button>`:l<3?'<small>grow</small>':''}</div>`}).join('');
  if(tier(p)>=1&&!p.q.some(q=>q.k==='convert'))h+=`<div class="acts"><button ${lb} data-act="convert" ${G.gold[f]<500||p.q.length>=3?'disabled':''}>Convert to ${p.type==='city'?'castle':'city'} · 500, 6 months</button></div>`;
  h+=`<h3>Commanders</h3><div class="acts"><button class="sm" data-act="hire" ${G.gold[f]<300||busy?'disabled':''}>Hire a commander · 300</button>${idleFamily(f).length?`<button ${lb} data-act="fam">Appoint family member</button>`:''}</div>`;
  const op=avail(f,p);h+=`<h3>Recruit <small>(${p.train.length}/3 training)</small></h3>${p.train.length?`<p class="hint">Training: ${p.train.map(t=>esc(t.startsWith('ship:')?SHIP[t.slice(5)].n:U[t.split('@')[0]].n+(t.includes('@')?' (for an army)':''))).join(', ')} (ready next turn)</p>`:''}<div class="rec">${op.map(t=>{const d=U[t],pl=p.pool[t]||0;return`<button data-act="rec" data-t="${t}" ${G.gold[f]<d.cost||pl<1||p.train.length>=3||busy?'disabled':''}>${unitArt(t,FAC[f].color,40)}<span><b>${esc(d.n)}</b><small>${d.cost} gold · ${Math.floor(pl)} of ${poolCap(p,t)} available</small></span></button>`}).join('')}</div><p class="hint">Each unit type has a limited pool that refills every turn; bigger barracks and stables, and castles, refill faster. Units train for one turn.</p>`;
  if(p.b.port)h+=`<h3>Shipyard</h3><div class="rec">${Object.entries(SHIP).filter(([,s])=>s.port<=p.b.port&&(!s.yr||G.year>=s.yr)).map(([k,s])=>`<button data-act="ship" data-t="${k}" ${G.gold[f]<s.cost||p.train.length>=3||busy?'disabled':''}><span></span><span><b>${s.n}</b><small>${s.cost} gold · carries ${s.cap} units · strength ${s.str}</small></span></button>`).join('')}</div>`;
  const nA=G.agents.filter(g=>g.f===f).length,mA=1+Math.floor(owned(f).length/4);
  h+=`<h3>Train agents <small>(${nA}/${mA})</small></h3><div class="rec">${Object.entries(AG).filter(([k])=>k!=='priest'||relOf(f)!=='pag').map(([k,a])=>`<button data-act="agent" data-t="${k}" title="${esc(a.d)}" ${G.gold[f]<a.cost||nA>=mA||busy?'disabled':''}><span></span><span><b>${a.n}</b><small>${a.cost} gold · ${esc(a.d)}</small></span></button>`).join('')}</div>`}
 return h}
const eqText=e=>{const l=[e.lad?'ladders':'',e.ram?`${e.ram} ram${e.ram>1?'s':''}`:'',e.cat?`${e.cat} catapult${e.cat>1?'s':''}`:'',e.tower?`${e.tower} siege tower${e.tower>1?'s':''}`:''].filter(Boolean);return l.length?l.join(', '):'none yet'};
const siegeLen=p=>{const bs=armiesAt(p.id,p.siege&&p.siege.f);return 4+p.b.walls*2+(p.type==='castle'?2:0)-(bs.some(a=>has(genOf(a),'patient'))?1:0)};
function armyPanel(a){const f=G.player,mine=a.f===f,g=genOf(a),q=G.p[a.p],sieging=q.o!==a.f;
 if(!mine&&!visible(f).has(a.p))return`<h2>Unknown army</h2>`;
 let h=`<div class="ph">${portrait(g,a.f,58)}<div><h2>${esc(g?charName(g):'Captain’s company')}</h2><small>${esc(FAC[a.f].name)} · ${sieging?'besieging':'in'} ${esc(q.name)}${g?` · ${'★'.repeat(g.stars)} · age ${g.age}${g.fam?' · family':` · loyalty ${g.loyal}/10`} · management ${g.mgmt}`:''}${a.crus?' · <b>Under mandate</b>':''}</small></div></div>`;
 if(g)h+=perkTags(g);
 h+=`<div class="kv"><span>Strength</span><b>${fmt(astr(a))}</b><span>Men</span><b>${fmt(a.u.reduce((s,u)=>s+u.n,0))}</b>${mine?`<span>Movement</span><b>${Math.round(a.mp)} / ${maxMp(a)}</b><span>Upkeep</span><b>${Math.round(armyUp(a))}</b>`:''}</div>`;
 if(mine&&sieging&&q.siege){const e=eqOf(q),left=Math.max(0,siegeLen(q)-q.siege.t);
  h+=`<h3>Siege of ${esc(q.name)}</h3><p class="hint">Month ${q.siege.t} of the siege. Surrender expected in ${left} month${left===1?'':'s'}. Equipment: ${eqText(e)}${(q.siege.works||[]).length?`; ${q.siege.works.length} being built`:''}.</p>
  <div class="acts"><button class="sm" data-act="works">Siege works…</button><button class="war sm" data-act="assault" ${hasSiegeKit(a,q)?'':'disabled title="Build at least one piece of siege equipment first"'}>Assault the walls</button><button ${lb} data-act="lift">Lift siege</button></div>`}
 h+=`<h3>Units (${a.u.length}/20)</h3><div class="units">${a.u.map((u,i)=>unitCard(u,i,picked.has(i),mine)).join('')}</div>`;
 if(mine&&!sieging&&g&&q.o===a.f&&!q.siege){const op=avail(a.f,q);
  h+=`<h3>Recruit into this army <small>(${q.train.length}/3 training in ${esc(q.name)})</small></h3><div class="rec">${op.map(t=>{const d=U[t],pl=q.pool[t]||0;return`<button data-act="arec" data-t="${t}" ${G.gold[a.f]<d.cost||pl<1||q.train.length>=3||a.u.length+q.train.filter(x=>x.endsWith('@'+a.id)).length>=20||busy?'disabled':''}>${unitArt(t,FAC[a.f].color,40)}<span><b>${esc(d.n)}</b><small>${d.cost} gold · ${Math.floor(pl)} available</small></span></button>`}).join('')}</div><p class="hint">Recruits train for a month and then join this army.</p>
  <h3>Garrison of ${esc(q.name)} <small>(${q.gar.length} units)</small></h3><div class="units">${q.gar.map((u,i)=>`<button class="uc" data-act="gtake" data-i="${i}" title="Move into the army" ${a.u.length>=20?'disabled':''}>${glyph(U[u.t])}<span class="men">${u.n}</span>${esc(U[u.t].n)}<small style="display:block;color:#6b501c">→ to army</small></button>`).join('')||'<p class="hint">Empty.</p>'}</div>
  <div class="acts"><button ${lb} data-act="gleave" ${[...picked].some(i=>a.u[i]&&!U[a.u[i].t].gen&&!a.u[i].m)&&q.gar.length<garTpl(q).length+2?'':'disabled'}>Leave picked units in the garrison</button></div><p class="hint">Garrison troops cost no upkeep; once they join the army they do. Empty garrison places slowly refill.</p>`}
 if(mine){const st=sailTargets(a),rg=regionOf(a.p);
  h+=`<p class="hint">${a.mp>0?'Gold stripes: where this army can march this turn. Red: attack. Movement depends on terrain, rivers and passes.':'No movement left this turn.'}</p>
  ${mine?armyTools(a):''}
  <div class="acts">${st.length?`<button class="sm" data-act="sail">${G.sailing?'Cancel sailing':'Embark on the fleet here'}</button>`:''}<button ${lb} data-act="split" ${picked.size&&picked.size<a.u.length?'':'disabled'}>Split off picked</button><button class="sm war" data-act="disband" ${picked.size?'':'disabled'}>Disband picked</button>${g&&!g.fam?`<button ${lb} data-act="gift" ${G.gold[f]<200?'disabled':''}>Gift 200 gold (+2 loyalty)</button>`:''}${!g&&!sieging?`<button ${lb} data-act="selP" data-id="${a.p}">Find a commander</button>`:''}</div>`;
  if(rg&&G.merc[rg]){const ms=Object.entries(G.merc[rg]).filter(([t])=>!U[t].yr||G.year>=U[t].yr);h+=`<h3>Mercenaries of ${esc(MERC[rg].n)}</h3><div class="rec">${ms.map(([t,n])=>`<button data-act="merc" data-t="${t}" title="${esc(U[t].d||'')}" ${n<1||G.gold[f]<Math.round(U[t].cost*1.3)||a.u.length>=20||busy?'disabled':''}>${unitArt(t,'#7a6a52',40)}<span><b>${esc(U[t].n)}</b><small>${Math.round(U[t].cost*1.3)} gold · ${Math.floor(n)} for hire · upkeep ×1.6</small></span></button>`).join('')}</div><p class="hint">Mercenaries join at once, anywhere in their region, but cost more to keep.</p>`}}
 return h}
function fleetPanel(x){const mine=x.f===G.player,cap=x.s.reduce((t,s)=>t+SHIP[s.t].cap,0);
 return`<div class="ph">${shield(x.f,40)}<div><h2>Fleet of ${x.s.length} ship${x.s.length===1?'':'s'}</h2><small>${esc(FAC[x.f].name)} · off ${esc(G.p[x.p].name)}${G.p[x.p].o!==x.f&&atWar(x.f,G.p[x.p].o)?' · blockading':''}</small></div></div>
 <div class="kv"><span>Strength</span><b>${Math.round(fleetStr(x))}</b><span>Carries</span><b>${cap} units</b>${mine?`<span>Sailing range left</span><b>${Math.round(x.mp)}</b>`:''}</div>
 <h3>Ships</h3>${x.s.map(s=>`<div class="row"><span class="nm">${SHIP[s.t].n}</span><span style="width:90px" class="meter"><i style="width:${s.hp}%;background:#4f7c3a"></i></span></div>`).join('')}
 ${mine?`<p class="hint">Click a cyan-striped coast to sail there. A fleet off an enemy coast blockades it (no port or sea-trade income) and fights enemy fleets. Armies in the same province can embark on it.</p>`:''}`}
function agentActions(ag){const q=G.p[ag.p],f=ag.f,L=ag.lvl,acts=[];if(ag.mp<1)return acts;const foreign=q.o!==f&&q.o!=='pap';
 if(ag.t==='spy'&&foreign){acts.push({k:'incite',n:'Incite unrest',c:.45+.08*L-order(q)/400});if(q.b.walls>0)acts.push({k:'sabo',n:'Sabotage the gates',c:.4+.08*L-.06*q.b.walls})}
 if(ag.t==='assassin'){for(const a of armiesAt(q.id)){const g=genOf(a);if(a.f!==f&&g&&atWar(f,a.f))acts.push({k:'kill',n:`Assassinate ${charName(g)}`,c:.3+.08*L-.05*g.stars,id:g.id})}if(foreign&&q.o!=='reb')acts.push({k:'wreck',n:'Sabotage a building',c:.4+.08*L})}
 if(ag.t==='diplomat'){if(foreign&&q.o==='reb'){const cost=Math.round(q.w*4+q.gar.reduce((s,u)=>s+ustr(u),0)*.5);acts.push({k:'bribe',n:`Bribe the province (${cost} gold)`,c:.5+.1*L,cost})}else if(foreign)acts.push({k:'rel',n:`Improve relations with ${FAC[q.o].name}`,c:.75+.05*L});
  for(const a of armiesAt(q.id,'reb')){const cost=Math.round(astr(a)*.6);acts.push({k:'bribeA',n:`Buy the independent army (${cost} gold)`,c:.55+.08*L,cost,id:a.id})}}
 if(ag.t==='priest'&&q.her>3)acts.push({k:'purge',n:'Preach against sectarian unrest',c:.6+.08*L});
 return acts.map(a=>({...a,c:clamp(a.c,.05,.95)}))}
function agentPanel(ag){const q=G.p[ag.p];let h=`<div class="ph">${shield(ag.f,40)}<div><h2>${AG[ag.t].n} ${esc(ag.name)}</h2><small>Level ${ag.lvl} · in ${esc(q.name)} · ${ag.mp} moves left</small></div></div><p class="hint">${esc(AG[ag.t].d)} Agents move up to 3 provinces a turn; click a gold-striped province to move.</p>`;
 if(ag.t==='merchant')h+=`<p>Trading in <b>${RES[q.res][0]}</b>: ${q.o==='reb'||atWar(ag.f,q.o)&&q.o!==ag.f?'cannot trade here (hostile land).':`+${Math.round(RES[q.res][1]*(1.2+.3*ag.lvl))} gold a turn.`}</p>`;
 if(ag.t==='priest')h+=`<p>Each turn he converts the people of ${esc(q.name)} towards the ${RELN[relOf(ag.f)]} faith and calms sectarian unrest.</p>`;
 const acts=agentActions(ag);if(acts.length)h+=`<h3>Missions</h3>`+acts.map((a,i)=>`<div class="row"><span class="nm">${esc(a.n)}</span><b>${pct(a.c)}</b><button class="sm" data-act="mission" data-i="${i}" ${a.cost&&G.gold[ag.f]<a.cost?'disabled':''}>Go</button></div>`).join('');
 else if(ag.t!=='merchant'&&ag.t!=='priest')h+=`<p class="hint">${ag.mp<1?'This agent has acted or moved fully this turn.':'Move into foreign territory to undertake missions.'}</p>`;
 return h+`<div class="acts"><button class="sm war" data-act="dismiss">Dismiss agent</button></div>`}
async function doMission(ag,a){const q=G.p[ag.p],f=ag.f;ag.mp=0;const ok=R()<a.c;let msg='';
 if(a.cost)G.gold[f]-=a.cost;
 if(ok){ag.xp++;ag.lvl=Math.min(5,1+Math.floor(ag.xp/2));
  if(a.k==='incite'){q.incite=3;msg=`Unrest spreads through ${q.name}.`}
  else if(a.k==='sabo'){q.sabo=3;msg=`The gates of ${q.name} have been weakened for three turns.`}
  else if(a.k==='kill'){const c=G.chars.find(x=>x.id===a.id);die(c,'was assassinated');msg=`${charName(c)} is dead.`;memory(q.o,f,'assassination',15)}
  else if(a.k==='wreck'){const ks=Object.keys(q.b).filter(k=>q.b[k]>0&&k!=='walls');if(ks.length){const k=pick(ks);q.b[k]--;msg=`The ${BLD[k].n.toLowerCase()} of ${q.name} lies in ruins.`}else msg='There was nothing worth burning.'}
  else if(a.k==='rel'){adjAtt(f,q.o,15);msg=`${FAC[q.o].name} looks on you more kindly.`}
  else if(a.k==='bribe'){q.o=f;q.conq=2;q.siege=null;log(`${q.name} has been bought for ${FAC[f].name}.`,'good');msg=`${q.name} is yours.`}
  else if(a.k==='bribeA'){const ar=G.armies.find(x=>x.id===a.id);if(ar){ar.f=f;ar.gid=null;if(q.o!==f)retreat(ar,q.id);msg='The independent warband now fights for you.'}}
  else if(a.k==='purge'){q.her=Math.max(0,q.her-15);msg=`Sectarian unrest in ${q.name} dies down.`}}
 else{const dead=R()<(a.k==='kill'?.45:a.k==='rel'||a.k==='purge'?0:.3);if(dead){G.agents=G.agents.filter(x=>x!==ag);G.sel=null}msg=`The mission failed${dead?' and your agent was caught and executed':''}.`}
 if(isHuman(f))await modal(`<h2>${ok?'Success':'Failure'}</h2><p>${esc(msg)}</p>`,[{t:'Continue',v:1}]);render()}
/* ---------- portraits ---------- */
// skin and hair palettes; st: sam (samurai), monk (Ikko clergy), ainu, wako
const PCULT={sam:{sk:['#efcfa8','#e8c49a','#f0d4b0','#e2b98e'],hr:['#15110d','#1f1812','#2a2018']},monk:{sk:['#ecc9a0','#e4bd92'],hr:['#15110d']},ainu:{sk:['#e2b98e','#d9ad80'],hr:['#15110d','#2a2018']},wako:{sk:['#e2b98e','#d9ad80','#e8c49a'],hr:['#15110d','#2a2018']}};
const pstyle=f=>f==='ikk'?'monk':f==='ain'?'ainu':f==='wak'?'wako':'sam';
function rng32(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function portrait(c,f,sz=56){f=f||(c&&c.f)||'reb';const col=FAC[f].color,dk=shade(col,-.45),lt=shade(col,.35),gold='#e8c050',st=pstyle(f),cu=PCULT[st],uid='p'+Math.floor(Math.random()*1e9);
 let s=`<defs><radialGradient id="${uid}" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="${shade(col,.55)}"/><stop offset="1" stop-color="${shade(col,-.2)}"/></radialGradient><clipPath id="${uid}c"><rect width="64" height="64" rx="10"/></clipPath></defs><g clip-path="url(#${uid}c)"><rect width="64" height="64" fill="url(#${uid})"/>`;
 const end=()=>`<svg class="portrait" viewBox="0 0 64 64" width="${sz}" height="${sz}" aria-hidden="true">${s}</g><rect x=".75" y=".75" width="62.5" height="62.5" rx="10" fill="none" stroke="#2b2115" stroke-width="1.5"/></svg>`;
 if(!c){// generic captain: kabuto with a gold crest and a lacquered face mask
  const hc='#2c2c34',hd='#111';s+=`<path d="M4 64q2-18 28-20q26 2 28 20z" fill="#2a2a2e" stroke="#111"/>${[50,55,60].map(y=>`<path d="M8 ${y}h48" stroke="${col}" stroke-width="2" stroke-dasharray="2 1.4"/>`).join('')}`;
  if(st==='monk')s+=`<path d="M16 44q0-30 16-32q16 2 16 32q-4 6-16 6q-12 0-16-6z" fill="#f1ece0" stroke="#bbb"/><ellipse cx="32" cy="32" rx="9" ry="10" fill="${cu.sk[0]}"/><path d="M27 30h3M34 30h3" stroke="#222" stroke-width="1.6"/><path d="M29 38q3 1 6 0" stroke="#8a4a3a" fill="none"/>`;
  else if(st==='ainu')s+=`<path d="M15 46q-2-30 17-32q19 2 17 32z" fill="#15110d"/><ellipse cx="32" cy="31" rx="10" ry="11" fill="${cu.sk[0]}"/><path d="M21 24q11-5 22 0" stroke="#7a2a2a" stroke-width="3" fill="none"/><path d="M22 34q10 20 20 0q-2 14-10 16q-8-2-10-16z" fill="#15110d"/><path d="M27 29h3M34 29h3" stroke="#222" stroke-width="1.6"/>`;
  else s+=`<path d="M12 30q20-10 40 0l-4 10q-16-6-32 0z" fill="${hc}" stroke="${hd}"/><path d="M18 30q0-18 14-19q14 1 14 19z" fill="${hc}" stroke="${hd}"/><path d="M18 22q14-4 28 0" stroke="${col}" stroke-width="1.6" fill="none"/>
   <path d="M10 30l-4 6 8-2zM54 30l4 6-8-2z" fill="${hc}" stroke="${hd}"/><path d="M32 18q-12-4-12-16M32 18q12-4 12-16" stroke="${gold}" stroke-width="2.6" fill="none"/><circle cx="32" cy="19" r="2.4" fill="${gold}"/>
   <rect x="22" y="30" width="20" height="16" rx="5" fill="#7a2a1e" stroke="#3a120c"/><path d="M25 35h5M34 35h5" stroke="#111" stroke-width="2.2"/><path d="M26 41q6 3 12 0" stroke="#e8d8b0" stroke-width="1.2" fill="none"/><path d="M27 43h10" stroke="#3a120c" stroke-dasharray="1 1.2"/>`;
  return end()}
 const r=rng32(c.pseed!=null?c.pseed:hash(c.first.length*31+(c.sur||'').length,(c.first.charCodeAt(0)||1)*977+(c.id||0))*4e9),pk=a=>a[Math.floor(r()*a.length)];
 const male=c.male!==false,age=c.age||30,skin=pk(cu.sk),sd=shade(skin,-.25),grey=age>62?1:age>48?.55:age>40?.2:0;let hair=pk(cu.hr);if(grey)hair=grey>=1?'#e8e4dc':(r()<grey?'#8a857c':hair);
 const fw=10.5+r()*2.2,fh=13.5+r()*2,king=c.role==='king',heir=c.role==='heir',ey=30+r()*1.5,cx=32,cmd=c.role==='cmd';
 const monkish=st==='monk'||(male&&king&&age>=38&&r()<.35);// many daimyo took Buddhist vows (nyudo) and shaved their heads
 // shoulders: kataginu over kimono, a monk's robe and kesa, an Ainu attus robe, or armour for field commanders
 if(st==='monk'||monkish&&st!=='ainu')s+=`<path d="M4 64q2-17 28-19q26 2 28 19z" fill="${st==='monk'?'#22222a':dk}" stroke="#111"/><path d="M14 64l12-19h4l-6 19z" fill="${st==='monk'?gold:col}" opacity=".9"/><path d="M26 46l6 8 6-8" fill="none" stroke="#f2efe6" stroke-width="2"/>`;
 else if(st==='ainu')s+=`<path d="M4 64q2-17 28-19q26 2 28 19z" fill="#9a8a62" stroke="#5a4a2a"/><path d="M12 58q6-6 10 0t10 0t10 0t10 0" stroke="#2a2a4a" stroke-width="2" fill="none"/><path d="M24 47l8 9 8-9" fill="none" stroke="#2a2a4a" stroke-width="2"/>`;
 else if(male&&cmd&&r()<.5)s+=`<path d="M4 64q2-17 28-19q26 2 28 19z" fill="#2a2a2e" stroke="#111"/>${[51,56,61].map(y=>`<path d="M7 ${y}h50" stroke="${col}" stroke-width="2" stroke-dasharray="2 1.4"/>`).join('')}<path d="M4 50q6-6 14-5v8zM60 50q-6-6-14-5v8z" fill="#2a2a2e" stroke="${col}"/>`;
 else if(male)s+=`<path d="M4 64q2-17 28-19q26 2 28 19z" fill="${col}" stroke="${dk}"/><path d="M4 52q4-8 16-8l4 20H4zM60 52q-4-8-16-8l-4 20h20z" fill="${dk}"/><path d="M25 46l7 10 7-10" fill="#f2efe6" stroke="#bbb" stroke-width=".6"/><circle cx="14" cy="55" r="2.6" fill="#f2efe6"/><circle cx="50" cy="55" r="2.6" fill="#f2efe6"/>`;
 else s+=`<path d="M4 64q2-17 28-19q26 2 28 19z" fill="${col}" stroke="${dk}"/><path d="M24 46l8 11 8-11" fill="#f2efe6" stroke="${lt}"/><path d="M8 60q8-6 16-2M40 58q8-4 16 2" stroke="${lt}" stroke-width="1.4" fill="none"/>`;
 // long hair behind (women, Ainu)
 if(!male)s+=`<path d="M${cx-fw-2} 30q-1-18 ${fw+2}-18q${fw+2} 0 ${fw+2} 18v26h-5v-22q-${fw-3}-12-${fw*2-4} 0v22h-5z" fill="${hair}"/>`;
 else if(st==='ainu')s+=`<path d="M${cx-fw-3} 34q-2-21 ${fw+3}-21q${fw+3} 0 ${fw+3} 21v8h-5q0-12-${fw*2-4}-12v12h-4z" fill="${hair}"/>`;
 // neck and face
 s+=`<path d="M27 40h10v8q-5 3-10 0z" fill="${sd}"/><ellipse cx="${cx}" cy="29" rx="${fw}" ry="${fh}" fill="${skin}" stroke="${sd}"/>`;
 // samurai hair: shaved pate (sakayaki), sides, topknot; monks shave everything
 if(male&&st!=='ainu'&&!monkish&&st!=='monk')s+=`<path d="M${cx-fw-.5} 30q-1-12 3-15l1 9q-1 2-1 6zM${cx+fw+.5} 30q1-12-3-15l-1 9q1 2 1 6z" fill="${hair}"/><path d="M${cx-fw+3} 18q${fw-3}-6 ${fw*2-6} 0" fill="none" stroke="${shade(skin,-.08)}" stroke-width="5" opacity=".55"/>`;
 if(!male)s+=`<path d="M${cx-fw-1} 25q${fw+1}-14 ${fw*2+2} 0q-4-6-${fw+1}-7q-${fw-3} 1-${fw+1} 7z" fill="${hair}"/>`;
 if(st==='monk'||monkish)s+=`<path d="M${cx-fw+1} 22q${fw-1}-9 ${fw*2-2} 0" fill="none" stroke="#fff" stroke-width="1.2" opacity=".35"/>`;
 // eyes, brows, nose, mouth
 const eo=4.4+r()*1.1;s+=`<path d="M${cx-eo-2} ${ey}q2-1.4 4 0q-2 .9-4 0zM${cx+eo-2} ${ey}q2-1.4 4 0q-2 .9-4 0z" fill="#fff"/><circle cx="${cx-eo}" cy="${ey-.1}" r=".85" fill="#1a1410"/><circle cx="${cx+eo}" cy="${ey-.1}" r=".85" fill="#1a1410"/>`;
 s+=`<path d="M${cx-eo-2.6} ${ey-2.8}q2.6-${1+r()*1.2} 5.2 0M${cx+eo-2.6} ${ey-2.8}q2.6-${1+r()*1.2} 5.2 0" stroke="${grey>=1?'#bbb':st==='monk'||monkish?'#3a2a1a':shade(hair,.1)}" stroke-width="${male?1.5:.9}" fill="none"/>`;
 s+=`<path d="M${cx} ${ey+1}l-${1.2+r()*.8} ${4.5+r()*1.5}h${2.6+r()*.8}" stroke="${sd}" fill="none" stroke-width="1"/>`;
 if(age>45)s+=`<path d="M${cx-eo-3} ${ey+3}q1.5 1 3 0M${cx+eo} ${ey+3}q1.5 1 3 0M${cx-6} ${ey-6}h12" stroke="${sd}" stroke-width=".6" fill="none" opacity=".7"/>`;
 // beards: thin moustaches and chin beards for samurai, full beards for the Ainu
 if(male&&age>=18){const br=st==='ainu'?'full':st==='monk'?pk(['none','none','mous']):pk(['none','mous','mous','goatee','both','full']);const bc=grey>=1?'#e8e4dc':grey>.4?'#8a857c':hair;
  if(br==='full')s+=`<path d="M${cx-fw+1} 31q1 ${st==='ainu'?18:11} ${fw-1} ${st==='ainu'?19:12}q${fw-2} -1 ${fw-1}-${st==='ainu'?19:12}q-2 4-5 4h-${fw*2-12}q-3 0-5-4z" fill="${bc}"/>`;
  if(br==='goatee'||br==='both')s+=`<path d="M${cx-2.6} 38q2.6 7 5.2 0z" fill="${bc}"/>`;
  if(br==='mous'||br==='both'||br==='full')s+=`<path d="M${cx-1} ${ey+7.5}q-3 0-6 4M${cx+1} ${ey+7.5}q3 0 6 4" stroke="${bc}" stroke-width="1.5" fill="none"/>`}
 s+=`<path d="M${cx-3} ${ey+9.5}q3 1 6 0" stroke="#8a4a3a" stroke-width="1" fill="none"/>`;
 if(c.perks&&(c.perks.includes('brutal')||c.perks.includes('cruel')||(c.stars||0)>=4)&&male)s+=`<path d="M${cx+eo-2} ${ey-5}l4 9" stroke="#a5584a" stroke-width="1"/>`;
 // headwear
 const topknot=`<path d="M${cx-1.5} ${29-fh+1}q1.5-6 6-5q-3 1-4 5z" fill="${hair}"/><rect x="${cx-2.2}" y="${29-fh-1}" width="4.4" height="3" rx="1.2" fill="${hair}"/>`;
 const eboshi=(tall)=>`<path d="M${cx-8} ${29-fh+4}q-1-${tall?16:8} 9-${tall?20:11}q8 2 6 ${tall?20:11}z" fill="#141210" stroke="#000"/><path d="M${cx-9} ${29-fh+5}h18" stroke="#141210" stroke-width="2.6"/><path d="M${cx-6} ${29-fh+2}q6-3 12 0" stroke="#3a3632" stroke-width=".8" fill="none"/>`;
 const kabuto=()=>`<path d="M${cx-fw-5} ${ey-3}q${fw+5}-12 ${fw*2+10} 0l-3 7q-${fw+2}-7-${fw*2+4} 0z" fill="#2c2c34" stroke="#111"/><path d="M${cx-fw+1} ${ey-4}q${fw-1}-18 ${fw*2-2} 0z" fill="#34343c" stroke="#111"/><path d="M${cx} ${ey-15}q-9-4-9-14M${cx} ${ey-15}q9-4 9-14" stroke="${gold}" stroke-width="2.2" fill="none"/><circle cx="${cx}" cy="${ey-15}" r="2" fill="${gold}"/><path d="M${cx-fw+2} ${ey-7}q${fw-2}-4 ${fw*2-4} 0" stroke="${col}" stroke-width="1.4" fill="none"/>`;
 if(!male){s+=`<path d="M${cx-3} ${29-fh+2}h6" stroke="${king?gold:lt}" stroke-width="1.6"/>`}
 else if(st==='ainu')s+=`<path d="M${cx-fw-1} ${ey-6}q${fw+1}-4 ${fw*2+2} 0" stroke="#7a2a2a" stroke-width="3" fill="none"/><path d="M${cx-3} ${ey-8}l3 3 3-3" stroke="#e8d8b0" fill="none"/>`;
 else if(st==='wako')s+=`<path d="M${cx-fw} ${ey-5}q${fw}-12 ${fw*2} 0z" fill="#7a2a2a"/><path d="M${cx+fw-2} ${ey-6}l6 4-2 3z" fill="#7a2a2a"/>`;
 else if(st==='monk'||monkish){if(king)s+=`<path d="M8 64l10-17" stroke="${gold}" stroke-width="3"/>`}
 else if(king)s+=eboshi(true);
 else if(heir)s+=topknot+eboshi(false);
 else if(cmd&&r()<.55)s+=kabuto();
 else s+=topknot;
 return end()}
function armyFig(a,c){const n=a.u.length,k=n<6?.75:n<13?.95:1.2,cav=a.u.filter(u=>U[u.t]&&U[u.t].c==='cav').length>n/2;
 // a little ashigaru with jingasa and yari, or a mounted samurai in kabuto, beside the nobori
 return`<g transform="translate(-9 4) scale(${k})" pointer-events="none">${cav?`<path d="M-10-2q0-5 6-6h7l3-4 2 2-2 3v5h-2l-1 6h-2l-1-5h-6l-1 5h-2z" fill="#4a3524" stroke="#2b2115" stroke-width=".8"/><path d="M-4-10v-6" stroke="#2a2a2e" stroke-width="3.2"/><path d="M-7-19q3-5 6 0z" fill="#2c2c34" stroke="#111" stroke-width=".6"/><path d="M-4-22l-2-3M-4-22l2-3" stroke="#e8c050" stroke-width=".8"/><path d="M-6-13h4v3h-4z" fill="${c}"/><path d="M-6-14v-10h-5v6z" fill="${c}" stroke="#2b2115" stroke-width=".5"/>`:`<path d="M-3 2l1-8h4l1 8z" fill="#2a2a2e"/><path d="M-4-6v-8h7v8z" fill="${c}" stroke="#2b2115" stroke-width=".7"/><path d="M-1-14v-3" stroke="#e2b98e" stroke-width="2.6"/><path d="M-5.5-17L-.5-21 4.5-17z" fill="#2a2624" stroke="#000" stroke-width=".5"/><path d="M5 2V-24" stroke="#2a1d12" stroke-width="1.2"/><path d="M5-24l-1.2 3.4h2.4z" fill="#c9cfd4"/><path d="M-4-14v-8h-4v5z" fill="${c}" stroke="#2b2115" stroke-width=".5"/>`}</g>`}
