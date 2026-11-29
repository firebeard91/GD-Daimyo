/* ================= TACTICAL BATTLE: SETUP & SIMULATION ================= */
let B=null,BW=2000,BH=1400;
const ENGD={ram:{n:'Battering Ram',c:'eng',men:80,spd:.35,atk:0,def:12,chg:0,mor:99,d:'Push it to the gate to break it.'},tower:{n:'Siege Tower',c:'eng',men:100,spd:.3,atk:0,def:14,chg:0,mor:99,d:'Push it against a wall to let infantry cross.'}};
const alive=u=>u.state!=='dead'&&u.state!=='fled';
const onField=u=>alive(u)&&u.state!=='off';
const fighting=u=>alive(u)&&u.state!=='rout'&&u.d.c!=='eng';
const active=u=>onField(u)&&u.state!=='rout';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const turnTo=(a,b,m)=>{const d=((b-a+Math.PI*3)%(Math.PI*2))-Math.PI;return a+clamp(d,-m,m)};
const face=(u,t,dt,r)=>{u.dir=turnTo(u.dir,Math.atan2(t.y-u.y,t.x-u.x),r*dt)};
function nearest(u,list){let b=null,bd=1e18;for(const e of list){const d=(e.x-u.x)**2+(e.y-u.y)**2;if(d<bd){bd=d;b=e}}return b}
const cen=l=>({x:l.reduce((s,u)=>s+u.x,0)/l.length,y:l.reduce((s,u)=>s+u.y,0)/l.length});
function height(x,y){let h=0;for(const k of B.hills){const dx=(x-k.x)/k.rx,dy=(y-k.y)/k.ry;h+=k.h*Math.exp(-(dx*dx+dy*dy))}return h}
const inForest=(x,y)=>B.forests.some(f=>(x-f.x)**2+(y-f.y)**2<f.r*f.r);
const inMarsh=(x,y)=>B.marsh.some(f=>(x-f.x)**2+(y-f.y)**2<f.r*f.r);
const riverY=x=>B.river?B.river.y+Math.sin(x/(260*B.s)+B.river.ph)*42*B.s:0;
const crossingAt=x=>B.river?B.river.cr.find(c=>x>c.x0&&x<c.x1):null;
const inRiverBand=(x,y)=>B.river&&Math.abs(y-riverY(x))<B.river.w;
const isWater=(x,y)=>(inRiverBand(x,y)&&!crossingAt(x))||(B.sea&&x<B.sea);
const isCliff=(x,y)=>B.terr==='mountains'&&height(x,y)>2.25;
const Mo=u=>B.M[u.side];
const buffed=u=>u.buff>B.t;
const uA=u=>(u.d.atk+u.xp+Mo(u).atk+(buffed(u)?3:0)-(u.shw?2:0))*(1-.3*u.fat);
const uD=(u,fl=0)=>Math.max(1,(u.d.def+u.xp+Mo(u).def+(u.d.gen?Mo(u).gdef:0)+(u.form==='loose'?-2:0)+(u.form==='wedge'?-1:0)+(u.guard?2:0)+(fl===0&&u.shw?4:0)+(fl===0&&u.brace?3:0)+(inRiverBand(u.x,u.y)?-3:0))*(1-.3*u.fat));
const uAnti=u=>u.d.anti?u.d.anti+Mo(u).anti+(u.form==='square'?3:0)+(u.brace?3:0):0;
const uChg=u=>(u.d.chg+(u.d.c==='cav'?Mo(u).chg:0))*(u.form==='wedge'?1.35:1)*(u.form==='loose'?.6:1);
const range=u=>u.d.rng*Mo(u).rng*(1+.12*height(u.x,u.y))*(onWall(u)?1.2:1);
const isAtt=side=>side!==B.defSide;
function geo(u){const c=u.d.c;if(c==='eng'){u.cols=1;u.rk=1;u.sp=10;u.hw=c==='eng'&&u.u.t==='tower'?18:12;u.hd=u.u.t==='tower'?16:22;return}
 let rk=c==='cav'?3:c==='art'?2:c==='rng'?3:(u.d.anti>=12?5:4),sp=c==='cav'?10:c==='art'?13:6.6;
 if(u.form==='deep')rk*=2;if(u.form==='loose')sp*=1.6;if(u.form==='wedge')rk=Math.max(rk,5);
 let cols=u.form==='square'?Math.ceil(Math.sqrt(u.n0)):(u.cw||Math.ceil(u.n0/rk));cols=clamp(cols,2,Math.max(2,u.n0));
 u.cols=cols;u.rk=Math.ceil(u.n0/cols);u.sp=sp;u.hw=cols*sp/2;u.hd=Math.max(u.rk*sp/2,sp)}
function inRect(px,py,b,pad){const dx=px-b.x,dy=py-b.y,c=Math.cos(b.dir),s=Math.sin(b.dir);return Math.abs(dx*c+dy*s)<b.hd+pad&&Math.abs(-dx*s+dy*c)<b.hw+pad}
const contact=(a,b)=>inRect(a.x,a.y,b,a.hd+3)||inRect(b.x,b.y,a,b.hd+3);
function flankOf(att,t){if(t.form==='square'||t.d.c==='eng')return 0;const a=Math.atan2(att.y-t.y,att.x-t.x),d=Math.abs(((a-t.dir+Math.PI*3)%(Math.PI*2))-Math.PI);return d<1.05?0:d<2.1?1:2}
function zoneOf(side){const m=Math.round(260*B.s);if(B.siege&&side===B.defSide){const t=B.town;return side===1?{x0:t.x0+30,x1:t.x1-30,y0:40,y1:B.wallY-30}:{x0:t.x0+30,x1:t.x1-30,y0:B.wallY+30,y1:BH-40}}
 return side===0?{x0:m,x1:BW-m,y0:BH-Math.round(340*B.s),y1:BH-60}:{x0:m,x1:BW-m,y0:60,y1:Math.round(340*B.s)}}
function sideMods(armies){const m={atk:0,def:0,chg:0,mor:0,rel:1,rng:1,anti:0,fat:1,stars:0,dread:0,gdef:0};const gs=armies.map(genOf).filter(Boolean);if(!gs.length)return m;
 const g=gs.sort((a,b)=>b.stars-a.stars)[0];m.stars=g.stars;m.gen=g;for(const k of [...g.perks,...(g.ret||[])]){const pm=(PERK[k]||RET[k]).m;if(!pm)continue;for(const s in pm){if(s==='rel'||s==='rng'||s==='fat')m[s]*=pm[s];else m[s]=(m[s]||0)+pm[s]}}return m}
function tactical(b,ctrl,dual){return new Promise(res=>setupBattle(b,ctrl,dual,res))}

/* ---------- field generation ---------- */
function genField(b){const s=B.s,t=B.terr,hill=(x,y,rx,ry,h)=>B.hills.push({x,y,rx,ry,h});
 B.hills=[];B.forests=[];B.marsh=[];B.river=null;B.sea=0;
 const nH={plains:2,hills:6,forest:2,marsh:1,mountains:2}[t]||2,nF={plains:2,hills:2,forest:10,marsh:3,mountains:3}[t]||2;
 for(let i=0;i<nH;i++){const r=(110+R()*140)*s;hill(BW*(.1+R()*.8),BH*(.2+R()*.6),r,r*(.7+R()*.6),t==='plains'?.4+R()*.4:.6+R()*.8)}
 if(t==='mountains'){hill(BW*.05,BH*.5,BW*.16,BH*.6,3);hill(BW*.95,BH*.5,BW*.16,BH*.6,3);hill(BW*.2,BH*.25,BW*.08,BH*.15,1.6);hill(BW*.8,BH*.75,BW*.08,BH*.15,1.6)}
 const okF=f=>!B.forests.some(o=>Math.hypot(o.x-f.x,o.y-f.y)<o.r+f.r+30)&&f.y>BH*.24&&f.y<BH*.76;
 for(let i=0;i<nF*6&&B.forests.length<nF;i++){const f={x:BW*(.05+R()*.9),y:BH*(.22+R()*.56),r:(45+R()*(t==='forest'?110:60))*s};if(okF(f))B.forests.push(f)}
 if(t==='marsh')for(let i=0;i<5;i++)B.marsh.push({x:BW*(.1+R()*.8),y:BH*(.3+R()*.4),r:(70+R()*90)*s});
 if(b.river&&!B.siege){const w=30*s,cr=[{x0:BW*.47,x1:BW*.47+60*s,k:'bridge'},{x0:BW*(.12+R()*.12),x1:0,k:'ford'},{x0:BW*(.72+R()*.1),x1:0,k:'ford'}];cr.forEach(c=>{if(!c.x1)c.x1=c.x0+90*s});B.river={y:BH*.5,ph:R()*6,w,cr};B.forests=B.forests.filter(f=>Math.abs(f.y-BH*.5)>f.r+60*s)}
 if(!B.river&&(b.coastO!=null?b.coastO:COAST[b.prov.id]&&R()<.5))B.sea=Math.round(150*s)}
function genWalls(){const s=B.s,top=B.defSide===1,X0=Math.round(BW*.22),X1=Math.round(BW*.78),wy=Math.round(top?BH*.38:BH*.62),ey=top?0:BH;
 B.wallY=wy;B.town={x0:X0,x1:X1};B.sec=[];B.towers=[];const L=110*s,gw=90*s,cx=BW/2,hp=Math.round((120+60*B.wl)*(1+.2*(B.wl-1)));
 const addLine=(x1,y1,x2,y2,nx,ny,ring,gateX)=>{const len=Math.hypot(x2-x1,y2-y1),n=Math.max(1,Math.round(len/L));for(let i=0;i<n;i++){const a=i/n,b2=(i+1)/n;B.sec.push({x1:lerp(x1,x2,a),y1:lerp(y1,y2,a),x2:lerp(x1,x2,b2),y2:lerp(y1,y2,b2),hp,max:hp,gate:false,ring,nx,ny,dock:null})}};
 const fy=top?1:-1,my=(ey+wy)/2,sg=Math.sign(wy-ey),gate=(x1,y1,x2,y2,nx,ny,ring)=>B.sec.push({x1,y1,x2,y2,hp:Math.round(hp*.75),max:Math.round(hp*.75),gate:true,ring,nx,ny,dock:null});
 addLine(X0,ey,X0,my-sg*gw/2,-1,0,0);gate(X0,my-sg*gw/2,X0,my+sg*gw/2,-1,0,0);addLine(X0,my+sg*gw/2,X0,wy,-1,0,0);addLine(X0,wy,cx-gw/2,wy,0,fy,0);B.sec.push({x1:cx-gw/2,y1:wy,x2:cx+gw/2,y2:wy,hp:Math.round(hp*.75),max:Math.round(hp*.75),gate:true,ring:0,nx:0,ny:fy,dock:null});addLine(cx+gw/2,wy,X1,wy,0,fy,0);addLine(X1,wy,X1,my+sg*gw/2,1,0,0);gate(X1,my+sg*gw/2,X1,my-sg*gw/2,1,0,0);addLine(X1,my-sg*gw/2,X1,ey,1,0,0);
 B.plaza={x:cx,y:top?BH*.13:BH*.87};
 if(B.wl>=3){const hw=260*s,hh=170*s,px=B.plaza.x,py=B.plaza.y,y0=py-hh*(top?.4:1),y1=py+hh*(top?1:.4);const fy2=top?y1:y0;
  addLine(px-hw,y0,px-hw,y1,-1,0,1);addLine(px+hw,y0,px+hw,y1,1,0,1);addLine(px-hw,top?y0:y1,px+hw,top?y0:y1,0,-fy,1);addLine(px-hw,fy2,px-gw/2,fy2,0,fy,1);B.sec.push({x1:px-gw/2,y1:fy2,x2:px+gw/2,y2:fy2,hp:Math.round(hp*.75),max:Math.round(hp*.75),gate:true,ring:1,nx:0,ny:fy,dock:null});addLine(px+gw/2,fy2,px+hw,fy2,0,fy,1)}
 const pts=new Map();for(const sc of B.sec)for(const [x,y] of [[sc.x1,sc.y1],[sc.x2,sc.y2]])if(!(top?y<2:y>BH-2))pts.set(Math.round(x/20)+','+Math.round(y/20),[x,y]);
 let i=0;for(const [,p] of pts){if(i++%2===0)B.towers.push({x:p[0],y:p[1],rl:R()*3,ctrl:B.defSide})}
 B.forests=B.forests.filter(f=>!(f.x>X0-f.r-100&&f.x<X1+f.r+100&&(top?f.y<wy+f.r+200*s:f.y>wy-f.r-200*s)));B.hills=B.hills.filter(h=>!(h.x>X0&&h.x<X1&&(top?h.y<wy:h.y>wy)));B.sea=0;B.river=null}
const secMid=sc=>({x:(sc.x1+sc.x2)/2,y:(sc.y1+sc.y2)/2});
function onWall(u){if(!B.siege||u.side!==B.defSide)return false;for(const sc of B.sec){if(sc.hp<=0||sc.gate)continue;const d=segDist(u.x,u.y,sc.x1,sc.y1,sc.x2,sc.y2);if(d<40*B.s){const side=(u.x-(sc.x1+sc.x2)/2)*sc.nx+(u.y-(sc.y1+sc.y2)/2)*sc.ny;if(side<0)return true}}return false}
function climbing(u){if(!B.siege||u.side===B.defSide)return 0;for(const sc of B.sec){if(sc.hp<=0||sc.gate)continue;if(segDist(u.x,u.y,sc.x1,sc.y1,sc.x2,sc.y2)<16){if(sc.dock&&Math.hypot(u.x-sc.dock.x,u.y-sc.dock.y)<45*B.s)return .8;return .3}}return 0}
function passFactor(u,sc){if(sc.hp<=0)return sc.gate?1:.55;const def=u.side===B.defSide;if(sc.gate)return def?1:0;if(def)return 0;if(u.d.c==='cav'||u.d.c==='art'||u.d.c==='eng')return 0;if(sc.dock)return .8;return B.lad?.3:0}
function blockedStep(u,x0,y0,x1,y1){if(isWater(x1,y1)&&!isWater(x0,y0))return true;if(isCliff(x1,y1)&&!isCliff(x0,y0))return true;if(B.siege)for(const sc of B.sec)if(segX(x0,y0,x1,y1,sc.x1,sc.y1,sc.x2,sc.y2)&&passFactor(u,sc)===0)return true;return false}
function crossings(u){const out=[];for(const sc of B.sec){const pf=passFactor(u,sc);if(pf<=0)continue;if(sc.hp>0&&!sc.gate&&!sc.dock)continue;const m=sc.dock||secMid(sc);out.push({x:m.x,y:m.y,nx:sc.nx,ny:sc.ny})}return out}
function route(u,tx,ty){
 if(B.river&&inRiverBand(tx,ty)===false&&Math.sign(u.y-riverY(u.x))!==Math.sign(ty-riverY(tx))&&!crossingAt(u.x)){let best=null,bd=1e9;for(const c of B.river.cr){const cx=(c.x0+c.x1)/2,cy=riverY(cx),d=Math.hypot(u.x-cx,u.y-cy)+Math.hypot(tx-cx,ty-cy);if(d<bd){bd=d;best={x:cx,y:cy}}}
  if(best){const sg=Math.sign(u.y-best.y)||1;return Math.abs(u.x-best.x)<20*B.s?[best.x,best.y-sg*(B.river.w+20)]:[best.x,best.y+sg*(B.river.w+25)]}}
 if(!B.siege)return[tx,ty];
 let blocked=false,climb=false;for(const sc of B.sec)if(segX(u.x,u.y,tx,ty,sc.x1,sc.y1,sc.x2,sc.y2)){const pf=passFactor(u,sc);if(pf===0)blocked=true;else if(pf<.5)climb=true}
 if(!blocked&&!climb)return[tx,ty];
 const cps=crossings(u);let best=null,bd=1e9;for(const c of cps){const d=Math.hypot(u.x-c.x,u.y-c.y)+Math.hypot(tx-c.x,ty-c.y);if(d<bd){bd=d;best=c}}
 if(!best)return blocked?[u.x,u.y]:[tx,ty];if(!blocked&&bd>Math.hypot(tx-u.x,ty-u.y)+500*B.s)return[tx,ty];
 const side=(u.x-best.x)*best.nx+(u.y-best.y)*best.ny>0?1:-1,near=Math.hypot(u.x-best.x,u.y-best.y)<45*B.s;
 return near?[best.x-best.nx*side*50*B.s,best.y-best.ny*side*50*B.s]:[best.x+best.nx*side*35*B.s,best.y+best.ny*side*35*B.s]}

/* ---------- setup ---------- */
function setupBattle(b,ctrl,dual,resolve){
 const pAtt=b.att.f===ctrl,defSide=pAtt?1:0;B={b,resolve,t:0,speed:1,paused:false,phase:'deploy',units:[],kf:{},pop:null,lastBreach:null,proj:[],vol:[],fx:[],stakes:[],corpses:[],defSide,dual:!!dual,cs:0,lineMode:false,cap:0,over:false,drag:null,rd:null,msg:'',msgT:0,groups:{},follow:null,ai:[{},{}],rallyT:[0,0],cryT:[0,0]};
 B.s=Math.sqrt(G.scale);BW=Math.round(2000*B.s);BH=Math.round(1400*B.s);
 const sides=[pAtt?b.att:b.def,pAtt?b.def:b.att];B.facs=[sides[0].f,sides[1].f];B.M=[sideMods(sides[0].armies),sideMods(sides[1].armies)];
 B.siege=b.siege;B.wl=b.siege?Math.max(1,wallsOf(b.prov)):0;B.eq=b.eq||0;B.eqs=b.eqs||{lad:0,ram:0,cat:0,tower:0};B.lad=!!B.eqs.lad;B.terr=b.siege?'plains':(b.terrO||terr(b.prov.id));
 const attU=sideUnits(b,'att');B.bomb=attU.some(u=>U[u.t].wall);
 const LAT=(PDX[b.prov.id]||[0,0,48])[2],north=LAT>38.5,sk=seasonOf(G.month||0);B.wx=b.wxO||rollWx(b.prov,B.terr);B.season=sk;
 B.sight=({clear:650,rain:480,fog:260,snow:420,night:240})[B.wx]*B.s;
 genField(b);if(B.siege)genWalls();
 const aiF=B.facs[1],aiBonus=!isHuman(aiF)&&aiF!=='reb'?DIFF[G.diff].mor:0;
 const mk=(u,side,ar,o={})=>{const fac=ar?ar.f:B.facs[side];let d=ENGD[u.t]||facD(U[u.t],fac,u.t);if(B.siege&&side===B.defSide&&fx(fac,'gar')&&d.c!=='eng')d=Object.assign({},d,{def:d.def+fx(fac,'gar')});const bu={id:B.units.length+1,u,d,side,fac,col:FAC[fac].color,n:u.n,n0:Math.max(1,u.n),x:0,y:0,dir:side===0?-Math.PI/2:Math.PI/2,mv:null,ord:null,wp:null,foe:null,state:'idle',ammo:d.ammo||0,rl:R()*2,chg:1,chgT:9,run:0,charging:false,kills:0,lastHit:-9,lastFire:-9,xp:u.xp||0,sel:false,disen:0,meleeT:0,calm:0,rally:1,fd:0,
   form:'line',cw:0,fdir:null,runm:false,faw:true,skir:!!(d.rng&&d.c==='cav')||u.t==='javelin',skT:0,fat:0,vis:true,guard:false,brace:false,shw:false,firea:false,buff:0,men:[],late:o.late||0,ctl:o.ctl||'p',ally:!!o.ally,grp:0,arm:ar?ar.id:0};
  if(bu.late)bu.state='off';geo(bu);const M=B.M[side];bu.mor0=d.c==='eng'?99:clamp(55+d.mor*3+bu.xp*4+M.stars*3+M.mor+(side===1?aiBonus:0)+(fac==='reb'?-6:0)+(b.att.armies.some(a=>a.crus&&a.f===fac)?6:0)-B.M[1-side].dread+(B.wx==='night'?-5:0),20,120);bu.mor=bu.mor0;B.units.push(bu);return bu};
 sides.forEach((S,side)=>{const ctl=s=>B.dual||s===0?'p':'ai';let n=0,lateN=0;
  for(const ar of S.armies){const late=b.late.has(ar.id),ally=b.allies.has(ar.id);if(late)lateN++;for(const u of ar.u){if(n>=28)break;n++;mk(u,side,ar,{late:late?(25+lateN*20+R()*10):0,ctl:ally?'ai':ctl(side),ally})}}
  for(const u of S.gar||[]){if(n>=28)break;n++;mk(u,side,null,{ctl:ctl(side)})}});
 if(B.siege){const as=1-defSide,o={ctl:B.dual||as===0?'p':'ai'};for(let i=0;i<B.eqs.ram;i++)mk({t:'ram',n:80},as,null,o);for(let i=0;i<B.eqs.tower;i++)mk({t:'tower',n:140},as,null,o);for(let i=0;i<B.eqs.cat;i++)mk({t:'catapult',n:umen('catapult')},as,null,o)}
 for(const u of B.units)if(u.state!=='off')initMen(u);
 autoDeploy(0);autoDeploy(1);
 const rp=s=>B.units.filter(u=>u.side===s&&u.d.rng).reduce((t,u)=>t+u.n*u.d.mis,0),dif=G.diff;
 for(const sd of [0,1]){const ai=B.ai[sd];ai.stance=(B.siege&&sd===defSide)?'hold':(dif>=1&&rp(sd)>rp(1-sd)*1.25)?'hold':(dif>=1&&sd===defSide&&R()<.6)?'hold':'attack';ai.reserve=new Set();
  const inf=B.units.filter(u=>u.side===sd&&u.ctl==='ai'&&u.d.c==='inf'&&!u.late);if(dif>=1&&inf.length>=4&&!(B.siege&&sd===defSide))inf.sort((a,b)=>a.mor0-b.mor0).slice(-Math.floor(inf.length/4)).forEach(u=>ai.reserve.add(u.id))}
 paintBg();buildCards();renderTools();
 $('#camp').hidden=true;$('#battle').hidden=false;sizeBattle();camFit();
 const wxt={clear:'Clear skies',rain:'Rain: bows and guns suffer, men tire',fog:'Fog: sight is short',snow:'Snow: slow going, men tire',night:'Night: torches light only a short way; distant torchlight shows roughly where the enemy is'}[B.wx];$('#wx').textContent=`${SEASON[B.season].n} · ${TERR[B.terr].n}${B.river?' · river crossing':''}${B.sea?' · coast':''} · ${wxt}`;
 say(B.siege?(defSide===0?'Defend the walls! Put missile troops on the walls and block the gate.':`Storm the town! ${B.bomb?'Your guns can batter the gate and walls. ':''}${B.eqs.ram?'Push the ram to the gate. ':''}${B.eqs.tower?'Push the towers against the walls. ':''}${B.eqs.cat?'Catapults will batter the walls. ':''}${B.lad?'Infantry can climb with ladders.':'Without ladders you must break through.'}`):'Deploy in the gold zone: drag units, or right-drag / Draw line to set a line. Then begin.');
 if(B.dual){B.wego={stage:'deploy',idx:0,first:0,round:0};B.paused=true}
 renderBBar();cancelAnimationFrame(B.raf);last=performance.now();B.raf=requestAnimationFrame(loop);AU.battle(true);if(B.dual)handOver(0,'Deploy your army in the gold zone.')}
function initMen(u){const N=Math.ceil(u.n);u.men=[];for(let i=0;i<N;i++){const p=slot(u,i);u.men.push({x:p[0],y:p[1]})}}
function slot(u,i){const c=Math.cos(u.dir),s=Math.sin(u.dir),row=Math.floor(i/u.cols),cl=i%u.cols,lx=(cl-(u.cols-1)/2)*u.sp,fx=((u.rk-1)/2-row)*u.sp,jx=(hash(u.id*131+i,3)-.5)*1.4,jy=(hash(u.id*131+i,9)-.5)*1.4;return[u.x+c*fx-s*lx+jx,u.y+s*fx+c*lx+jy]}
function autoDeploy(side){const list=B.units.filter(u=>u.side===side&&u.state!=='off'),z=zoneOf(side),fw=side===0?-1:1,eng=list.filter(u=>u.d.c==='eng');
 const rng=list.filter(u=>u.d.c==='rng'),inf=list.filter(u=>u.d.c==='inf'),cav=list.filter(u=>u.d.c==='cav'&&!u.d.gen),back=list.filter(u=>u.d.c==='art'||u.d.gen);
 const line=[...cav.slice(0,Math.ceil(cav.length/2)),...inf,...cav.slice(Math.ceil(cav.length/2))];let cx=(z.x0+z.x1)/2;
 if(G.diff>=2&&list.some(u=>u.ctl==='ai')&&side===B.defSide&&!B.siege){let best=null,bh=.4;for(const h of B.hills){if(h.y>z.y0-100&&h.y<z.y1+100&&h.h>bh){bh=h.h;best=h}}if(best)cx=clamp(best.x,z.x0+300,z.x1-300)}
 const layRow=(arr,y)=>{if(!arr.length)return y;const rows=[[]];let w=0;const mw=z.x1-z.x0-20;
  for(const u of arr){const uw=u.hw*2+14;if(w+uw>mw&&rows[rows.length-1].length){rows.push([]);w=0}rows[rows.length-1].push(u);w+=uw}
  rows.forEach((r,ri)=>{const tw=r.reduce((s,u)=>s+u.hw*2+14,0);let x=clamp(cx-tw/2,z.x0,z.x1-tw);for(const u of r){u.x=x+u.hw+7;u.y=y-fw*ri*52;x+=u.hw*2+14}});return y-fw*rows.length*52};
 if(B.siege&&side===B.defSide){const fr=B.defSide===1?B.wallY-30*B.s:B.wallY+30*B.s;const mw=rng.length?(B.town.x1-B.town.x0-200)/rng.length:0;rng.forEach((u,i)=>{u.x=B.town.x0+100+mw*(i+.5);u.y=fr;u.dir=B.defSide===1?Math.PI/2:-Math.PI/2});
  let y=fr-fw*-1*0;y=B.defSide===1?B.wallY-110*B.s:B.wallY+110*B.s;layRow(line,y);layRow(back,B.plaza.y)}
 else{let y=side===0?z.y0+26:z.y1-26;y=layRow(rng,y);y=layRow(line,y);layRow(back,y-fw*8)}
 eng.forEach((u,i)=>{u.x=BW/2+(i-1)*260*B.s;u.y=side===0?z.y0+20:z.y1-20});
 list.forEach(u=>{if(!(B.siege&&side===B.defSide&&u.d.c==='rng')){u.x=clamp(u.x,z.x0+u.hw,z.x1-u.hw);u.y=clamp(u.y,z.y0+u.hd,z.y1-u.hd)}initMen(u)})}

/* ---------- simulation ---------- */
function speedOf(u){if(u.grp&&B.kf&&B.kf[u.side+':'+u.grp]&&u.mv&&!u.runm&&!u.foe){const g=B.units.filter(x=>x.grp===u.grp&&x.side===u.side&&x!==u&&x.mv&&!x.foe&&active(x));if(g.length)return Math.min(speedOf0(u),...g.map(speedOf0))}return speedOf0(u)}
function speedOf0(u){if(u.d.c==='eng')return u.d.spd*30*(u.n/u.n0*.5+.5);let s=u.d.spd*30*(u.runm||u.state==='rout'?1.45:1)*(1-.25*u.fat);if(u.form==='square'||u.brace)s*=u.brace?0:.25;if(u.shw)s*=.5;if(u.form==='deep')s*=.9;
 if(inForest(u.x,u.y))s*=u.d.c==='cav'?.5:.65;if(inMarsh(u.x,u.y))s*=.55;if(B.river&&inRiverBand(u.x,u.y)){const c=crossingAt(u.x);s*=c&&c.k==='bridge'?.9:.5}if(B.wx==='snow')s*=.88;
 const cl=climbing(u);if(cl)s*=cl;s*=1-.2*clamp(height(u.x,u.y)-1.2,0,1);for(const st of B.stakes)if(st.side!==u.side&&inRect(u.x,u.y,st,4))s*=u.d.c==='cav'?.15:.5;return s}
function stepTo(u,tx,ty,dt){[tx,ty]=route(u,tx,ty);const dx=tx-u.x,dy=ty-u.y,d=Math.hypot(dx,dy);if(d<2)return true;const sp=speedOf(u)*dt;if(sp<=0)return false;u.dir=turnTo(u.dir,Math.atan2(dy,dx),(u.d.c==='cav'?3.5:u.d.c==='eng'?1:2.5)*dt);
 const m=Math.min(sp,d);let nx=clamp(u.x+dx/d*m,10,BW-10),ny=clamp(u.y+dy/d*m,10,BH-10);
 if(blockedStep(u,u.x,u.y,nx,ny)){const ax=clamp(u.x+Math.sign(dx)*m,10,BW-10),ay=clamp(u.y+Math.sign(dy)*m,10,BH-10);
  if(Math.abs(dx)>1&&!blockedStep(u,u.x,u.y,ax,u.y)){nx=ax;ny=u.y}else if(Math.abs(dy)>1&&!blockedStep(u,u.x,u.y,u.x,ay)){nx=u.x;ny=ay}else{u.blocked=(u.blocked||0)+dt;return false}}
 u.blocked=0;u.x=nx;u.y=ny;u.run+=m;return d<=sp}
function gnear(u){if(u.d.gen)return true;return B.units.some(g=>g.d.gen&&g.side===u.side&&fighting(g)&&dist(g,u)<220*B.s)}
function hurt(u,k,src){if(!(k>0)||!alive(u)||u.state==='off')return;k=Math.min(k,u.n);u.n-=k;if(src)src.kills+=k;u.lastHit=B.t;if(u.d.c!=='eng')u.mor-=k*40/u.n0*(gnear(u)?.8:1)*(u.form==='deep'?.8:1);
 const N=Math.max(0,Math.ceil(u.n));while(u.men.length>N&&u.d.c!=='eng'){const i=Math.floor(R()*Math.min(u.cols,u.men.length));const m=u.men.splice(i,1)[0];addDying(u,m)}
 if(u.n<.5){u.n=0;u.state='dead';u.foe=null;u.sel=false;if(u.d.c!=='eng')tl(`${FAC[B.facs[u.side]].name}: ${u.d.gen?'the general falls':u.d.n+' destroyed'}`,u.side,u.d.gen?'gen':'dead');if(u.d.c==='eng'){B.fx.push({x:u.x,y:u.y,t:0,T:2,k:'smoke',r:30});say(isAtt(u.side)?'A siege engine has been destroyed!':'An enemy siege engine burns!')}
  if(u.d.gen){B.units.forEach(o=>{if(o.side===u.side&&fighting(o))o.mor-=18});say(u.side===B.cs?'Your general has fallen!':'The enemy general is slain!');AU.sfx('horn')}}}
function rout(u){if(u.state!=='rout'&&u.d.c!=='eng')tl(`${FAC[B.facs[u.side]].name}: ${u.d.n} rout${u.d.gen?' with the general':''}`,u.side,'rout');u.state='rout';u.mor=0;u.foe=null;u.ord=u.mv=u.wp=null;u.sel=false;u.calm=0;u.brace=u.shw=false;B.fx.push({x:u.x,y:u.y-20,t:0,T:1.6,k:'txt',s:'Routing!'});
 B.units.forEach(o=>{if(o!==u&&o.side===u.side&&fighting(o)&&dist(o,u)<220*B.s)o.mor-=7});if(u.side!==B.cs)AU.sfx('cheerS')}
const mass=u=>u.n*(u.d.c==='cav'?2.2:1)*(u.brace?3:1)*(u.form==='square'?2:1)*(u.form==='deep'?1.3:1)*clamp(u.mor/u.mor0,.3,1.2);
function melee(u,e,dt){if(u.state==='rout'||u.d.c==='eng'||u.d.c==='art'&&u.d.atk<2&&e.d.c!=='eng')return;const fl=flankOf(u,e),fm=[1,1.35,1.75][fl];
 if(e.d.c==='eng'){hurt(e,(u.n/20)*dt*(u.d.ap?2:1),u);return}
 let A=uA(u)+(e.d.c==='cav'?uAnti(u):0),Dv=uD(e,fl)+(onWall(e)?4:0);if(u.d.ap)Dv*=.6;if(e.state==='rout')Dv*=.3;if(climbing(u))A*=.7;
 const hm=1+clamp((height(u.x,u.y)-height(e.x,e.y))*.3,-.15,.18);
 if(u.charging){const ch=uChg(u);let ci=ch*(u.n/30)*.8*fm*(uAnti(e)&&fl===0?.25:1)*(inForest(u.x,u.y)?.5:1)*11/(uD(e,fl)+3);if(e.brace&&fl===0){hurt(u,ci*.4,e);ci*=.1}
  hurt(e,ci,u);e.mor-=ch*(fl?1.5:1)*(uAnti(e)&&fl===0?.3:1);u.charging=false;u.chg=0;u.chgT=0;
  const c=Math.cos(u.dir),s=Math.sin(u.dir),kb=(e.brace&&fl===0?2:clamp(ch,4,16))*B.s;for(const m of e.men)if(Math.hypot(m.x-u.x,m.y-u.y)<u.hd+e.hd+30){m.x+=c*kb*(.5+R());m.y+=s*kb*(.5+R())}
  if(ch>=8){B.fx.push({x:e.x,y:e.y-16,t:0,T:1,k:'txt',s:'Charge!'});AU.sfx('charge',e.x,e.y)}}
 const exp=fl===1?e.hd*2:e.hw*2,cw=Math.min(u.hw*2,exp),fighters=clamp(cw/u.sp,1,u.cols)*(u.d.anti&&u.form!=='loose'?1.5:1)*(u.form==='square'?.8:1);
 hurt(e,.12*fighters*A/(Dv+4)*fm*hm*dt,u);e.fd=Math.max(e.fd,[0,3,6][fl]);
 const mu2=mass(u),me=mass(e);if(!e.brace&&e.form!=='square'&&mu2>me*1.3&&u.ord===e){const a=Math.atan2(e.y-u.y,e.x-u.x),pv=6*B.s*dt*Math.min(2,mu2/me-1);const nx=e.x+Math.cos(a)*pv,ny=e.y+Math.sin(a)*pv;if(!blockedStep(e,e.x,e.y,nx,ny)){e.x=nx;e.y=ny;u.x+=Math.cos(a)*pv;u.y+=Math.sin(a)*pv}}}
function fire(u,t,wallT){const w=B.wx==='rain'?(u.d.shock?1.6:1.15):1;u.rl=u.d.rel*Mo(u).rel*(.9+R()*.2)*(1+.4*u.fat)*w*(u.firea?1.15:1);u.ammo--;u.lastFire=B.t;const wm=wallT?secMid(wallT):null,tx=wallT?wm.x:t.x,ty=wallT?wm.y:t.y,d=Math.hypot(tx-u.x,ty-u.y),art=u.d.c==='art',T=d/(art?560:400)+.15,k=art?'ball':u.d.shock?'shot':u.firea?'fire':'arrow';
 const nv=art?1:Math.min(12,Math.ceil(u.n/5));for(let i=0;i<nv;i++)B.proj.push({x0:u.x+(R()-.5)*u.hw,y0:u.y+(R()-.5)*u.hd*2,x1:tx+(R()-.5)*(wallT?20:t.hw*1.6),y1:ty+(R()-.5)*(wallT?10:t.hd*2.4),t:-R()*.15,T,k});
 if(u.d.shock)B.fx.push({x:u.x,y:u.y,t:0,T:1.2,k:'smoke',r:art?16:9});AU.sfx(art?'boom':u.d.shock?'gun':'volley',u.x,u.y);
 const n=u.n,sx=u.x,sy=u.y,sd=u.d,fa=u.firea;if(wallT)B.vol.push({at:B.t+T,f:()=>{const dmg=sd.mis*(sd.ap?.7:.45)*(.8+R()*.4);if(sd.c==='art')wallT.hits=(wallT.hits||0)+1;wallT.hp-=sd.c==='art'?Math.max(dmg,wallT.max/5+.01):dmg;if(wallT.hits>=5&&sd.c==='art')wallT.hp=0;B.fx.push({x:tx,y:ty,t:0,T:1,k:'smoke',r:14});wallT.shake=B.t;if(wallT.hp<=0&&!wallT.dead)breach(wallT,wallT.gate?'gate':'wall')}});
 else B.vol.push({at:B.t+T,f:()=>missile(sd,n,sx,sy,t,u,fa)})}
function missile(sd,n,sx,sy,t,src,fa){if(!alive(t)||t.state==='off')return;t.fireT=B.t;if(R()<.3)t.stuck=Math.min(40,(t.stuck||0)+1);
 if(t.d.c==='eng'){hurt(t,n*.0025*sd.mis*(fa?3:1)*(sd.c==='art'?5:1),src);return}
 const a=Math.atan2(sy-t.y,sx-t.x),fr=Math.abs(((a-t.dir+Math.PI*3)%(Math.PI*2))-Math.PI)<1.6;
 let Dm=uD(t,fr?0:2)*(fr?.6:.3)*(onWall(t)?1.8:1)*(fr&&t.shw?1.7:1);if(sd.ap)Dm*=.5;
 const k=n*.07*sd.mis/(Dm+3)*(inForest(t.x,t.y)?.6:1)*(t.state==='rout'?1.3:1)*(t.form==='loose'?.55:1)*(.75+R()*.5)*(t.foe?.7:1)*(B.wx==='rain'&&!sd.shock?.65:1)*(fa?.85:1);hurt(t,k,src);
 if(sd.shock)t.mor-=sd.c==='art'?10:3;if(fa)t.mor-=3;if(sd.splash)for(const o of B.units)if(o!==t&&onField(o)&&dist(o,t)<50*B.s)hurt(o,k*.35*(o.form==='loose'?.5:1),src)}
function rollWx(prov,ter){const LAT=(PDX[prov.id]||[0,0,48])[2],north=LAT>38.5,sk=seasonOf(G.month||0),W={spring:[['clear',.5],['rain',.3],['fog',.12],['night',.08]],summer:[['clear',.75],['rain',.1],['fog',.05],['night',.1]],autumn:[['clear',.4],['rain',.25],['fog',.27],['night',.08]],winter:[['clear',.3],['snow',.45],['fog',.15],['night',.1]]}[sk];
 let wr=R(),wx='clear';for(const [k,pz] of W){if(wr<pz){wx=k;break}wr-=pz}if(wx==='snow'&&!north&&LAT<35&&(ter||terr(prov.id))!=='mountains')wx='rain';return wx}
const WXN={clear:['☀','Clear skies','Good sight; archers and guns at their best.'],rain:['🌧','Rain','Bowstrings and powder suffer; men tire faster.'],fog:['🌫','Fog','Very short sight; ambushes and surprises.'],snow:['❄','Snow','Slow going and tiring; sight reduced.'],night:['🌙','Night','Torchlight only: short sight, nervous men, the enemy seen as distant torches.']};
function breach(sc,how){tl(how==='wall'?'The wall is breached':'The gate gives way',1-B.defSide,'breach');sc.dead=1;sc.hp=0;sc.bt=B.t;const m=secMid(sc),att=isAtt(B.cs),txt=how==='wall'?'THE WALL IS BREACHED!':how==='ram'?'THE GATE IS BROKEN BY THE RAM!':'THE GATE IS SMASHED!';
 sc.rub=[...Array(how==='wall'?26:14)].map(()=>({x:m.x+(R()-.5)*Math.hypot(sc.x2-sc.x1,sc.y2-sc.y1)*1.1+sc.nx*(R()*26-6),y:m.y+(R()-.5)*Math.hypot(sc.x2-sc.x1,sc.y2-sc.y1)*1.1+sc.ny*(R()*26-6),r:2+R()*5,c:R()}));
 for(let i=0;i<6;i++)B.fx.push({x:m.x+(R()-.5)*34,y:m.y+(R()-.5)*34,t:0,T:1.8+i*.25,k:'smoke',r:18+R()*16});B.lastBreach={x:m.x,y:m.y};
 B.pop={t:B.t,txt,sub:att?'Send your troops through the gap!':'The enemy will pour through. Plug the gap!',x:m.x,y:m.y,good:att};say(txt.charAt(0)+txt.slice(1).toLowerCase());AU.sfx('boom');try{renderBBar()}catch(e){}setTimeout(()=>AU.sfx('boom'),180)}
function canSee(o,t){const d=Math.hypot(t.x-o.x,t.y-o.y);if(d>B.sight*(o.d.c==='cav'||o.d.gen?1.1:1)*(1+.15*height(o.x,o.y)))return false;if(inForest(t.x,t.y)&&d>140*B.s)return false;
 const h0=height(o.x,o.y)+.25,h1=height(t.x,t.y)+.25;for(let i=1;i<6;i++){const k=i/6;if(height(lerp(o.x,t.x,k),lerp(o.y,t.y,k))>lerp(h0,h1,k)+.35)return false}return true}
function rangedTarget(u,en){const rg=range(u);if(u.ord&&onField(u.ord)&&u.ord.vis!==false&&dist(u,u.ord)<=rg)return u.ord;if(!u.faw)return null;let b=null,bd=1e9;
 for(const e of en){if(!e.vis||!onField(e))continue;const d=dist(u,e);if(d>rg)continue;const sc=d+(e.foe?150:0)+(e.state==='rout'?250:0)-(e.d.c==='eng'&&u.firea?400:0);if(sc<bd){bd=sc;b=e}}return b}
function wallTarget(u){if(!B.siege||!u.d.wall||!isAtt(u.side))return null;if(u.wt&&u.wt.hp>0&&Math.hypot(secMid(u.wt).x-u.x,secMid(u.wt).y-u.y)<=range(u))return u.wt;
 const gs=B.sec.filter(s=>s.hp>0&&s.ring===0&&Math.hypot(secMid(s).x-u.x,secMid(s).y-u.y)<=range(u)).sort((a,b)=>(b.gate-a.gate)||(Math.hypot(secMid(a).x-u.x,secMid(a).y-u.y)-Math.hypot(secMid(b).x-u.x,secMid(b).y-u.y)));return gs[0]||null}
function update(u,dt,en){
 if(u.state==='off'){if(B.t>=u.late){u.state='idle';const left=hash(u.arm,7)<.5,y=u.side===0?BH*(.62+hash(u.arm,9)*.25):BH*(.13+hash(u.arm,9)*.25);u.x=left?20:BW-20;u.y=y;u.dir=left?0:Math.PI;initMen(u);u.mv={x:left?BW*.18:BW*.82,y};say(`${u.side===B.cs?'Our':'Enemy'} reinforcements arrive!`);AU.sfx('horn')}return}
 if(u.d.c==='eng'){engineUpdate(u,dt);return}
 if(u.state==='rout'){const ty=u.side===0?BH+60:-60,n=nearest(u,en.filter(fighting));const tx=u.x+(n?Math.sign(u.x-n.x)*80:0);
  const dx=tx-u.x,dy=ty-u.y,d=Math.hypot(dx,dy),sp=speedOf(u)*dt;u.dir=Math.atan2(dy,dx);u.x=clamp(u.x+dx/d*sp,5,BW-5);u.y+=dy/d*sp;u.fat=Math.min(1,u.fat+.02*dt);
  if(u.y<-25||u.y>BH+25){u.state='fled';return}
  const th=n&&dist(u,n)<180;u.calm=th?0:u.calm+dt;if(!th)u.mor=Math.min(40,u.mor+1.5*dt);
  if(u.calm>6&&u.rally>0&&u.mor>=25&&B.units.some(g=>g.d.gen&&g.side===u.side&&fighting(g))){u.state='idle';u.rally--;u.mor=30;B.fx.push({x:u.x,y:u.y-20,t:0,T:1.6,k:'txt',s:'Rallied'})}return}
 if(u.disen>0)u.disen-=dt;
 if(u.foe&&(!onField(u.foe)||!contact(u,u.foe))){u.foe=null;u.meleeT=0}
 if(!u.foe&&u.disen<=0){let b=null,bd=1e18;for(const e of en){if(!onField(e))continue;if(contact(u,e)){const d=(e.x-u.x)**2+(e.y-u.y)**2;if(d<bd){bd=d;b=e}}}if(b){u.foe=b;u.mv=null;u.wp=null;u.skT=0;if(u.run<45)u.charging=false;if(u.foe.state!=='rout')AU.sfx('clash',u.x,u.y)}}
 if(u.foe){u.meleeT+=dt;face(u,u.foe,dt,2);melee(u,u.foe,dt);u.run=0;u.fat=Math.min(1,u.fat+.015*dt*Mo(u).fat*(B.wx==='rain'||B.wx==='snow'?1.25:1));return}
 u.chgT+=dt;if(u.chgT>6)u.chg=1;
 if(u.skir&&u.d.rng&&u.ammo>0&&u.skT<=0&&!u.guard){const th=en.find(e=>fighting(e)&&e.vis&&(!e.d.rng||e.ammo<=0)&&dist(e,u)<(110+(e.d.c==='cav'?40:0))*B.s);if(th){const a=Math.atan2(u.y-th.y,u.x-th.x);u.mv={x:clamp(u.x+Math.cos(a)*150,20,BW-20),y:clamp(u.y+Math.sin(a)*150,20,BH-20)};u.skT=2.5}}
 let tx=null,ty=null;
 if(u.skT>0&&u.mv){u.skT-=dt;tx=u.mv.x;ty=u.mv.y}
 else{if(u.ord){const o=u.ord;if(!onField(o)||(o.state==='rout'&&(u.guard||u.ctl==='p'&&u.d.c!=='cav')))u.ord=null;else{const d=dist(u,o);if(u.d.rng&&u.ammo>0&&o.state!=='rout'){if(d>range(u)*.92){tx=o.x;ty=o.y}else face(u,o,dt,3)}else{tx=o.x;ty=o.y}}}
  if(u.wp){if(Math.hypot(u.wp.x-u.x,u.wp.y-u.y)<25)u.wp=null;else{tx=u.wp.x;ty=u.wp.y}}}
 let isMv=false;
 if(tx===null&&u.mv){if(stepTo(u,u.mv.x,u.mv.y,dt))u.mv=null;else isMv=true}else if(tx!==null){if(stepTo(u,tx,ty,dt)&&u.skT>0){u.skT=0;u.mv=null}isMv=true}
 if(u.blocked>3&&u.mv){u.mv=null}
 if(!isMv)u.run=0;u.charging=isMv&&u.run>45&&u.chg>0&&!!u.ord;
 u.fat=clamp(u.fat+(isMv?(u.runm?.03:.004)*Mo(u).fat*(B.wx==='snow'||B.wx==='rain'?1.25:1)*(inMarsh(u.x,u.y)?1.6:1):-.02)*dt,0,1);
 if(u.d.rng&&u.ammo>0){u.rl-=dt;if(u.rl<=0&&(!isMv||u.d.c==='cav')){const wt=u.ordWall||wallTarget(u),t=rangedTarget(u,en);if(wt&&(!t||u.ordWall)){u.wt=wt;fire(u,null,wt)}else if(t){fire(u,t);face(u,t,1,1)}else u.rl=.3}}
 for(const st of B.stakes)if(st.side!==u.side&&u.d.c==='cav'&&inRect(u.x,u.y,st,u.hd)){hurt(u,2*dt*(u.runm?2:1)*(u.n/30),null);u.charging=false}
 if(!isMv&&!u.ord){if(u.fdir!=null)u.dir=turnTo(u.dir,u.fdir,1.5*dt);else{const n=nearest(u,en.filter(x=>fighting(x)&&x.vis));if(n&&dist(u,n)<450*B.s)face(u,n,dt,.8)}}}
function engineUpdate(u,dt){if(u.docked){u.mv=null;return}if(u.mv){if(stepTo(u,u.mv.x,u.mv.y,dt))u.mv=null}
 for(const sc of B.sec){if(sc.hp<=0)continue;const d=segDist(u.x,u.y,sc.x1,sc.y1,sc.x2,sc.y2);if(d>u.hd+14)continue;const side=(u.x-secMid(sc).x)*sc.nx+(u.y-secMid(sc).y)*sc.ny;if(side<0)continue;
  if(u.u.t==='ram'&&sc.gate){sc.hp-=9*dt;u.mv=null;if(R()<dt*1.5){AU.sfx('ram',u.x,u.y);B.fx.push({x:secMid(sc).x,y:secMid(sc).y,t:0,T:.6,k:'smoke',r:10})}if(sc.hp<=0&&!sc.dead)breach(sc,'ram')}
  if(u.u.t==='tower'&&!sc.gate&&!sc.dock){sc.dock={x:u.x-sc.nx*14,y:u.y-sc.ny*14};u.mv=null;u.docked=sc;say('A siege tower is against the walls!')}}}
function step(dt){B.t+=dt;B.aiT=(B.aiT||0)-dt;B.visT=(B.visT||0)-dt;
 if(B.visT<=0){B.visT=.3;const TR=B.sight*1.4,tw=B.siege&&B.wx==='night'?B.towers:[];for(const u of B.units)if(onField(u))u.vis=B.t-u.lastFire<(B.wx==='night'?2:4)||!!u.foe||u.d.c==='eng'||tw.some(t=>t.ctrl!==u.side&&Math.hypot(t.x-u.x,t.y-u.y)<TR)||B.units.some(e=>e.side!==u.side&&fighting(e)&&e.state!=='off'&&canSee(e,u));for(const u of B.units)if(onField(u))u.sees=!!u.foe||B.units.some(e=>e.side!==u.side&&onField(e)&&e.state!=='off'&&canSee(u,e))}
 if(B.aiT<=0){B.aiT=.6;aiThink(1);aiThink(0)}
 const en=[B.units.filter(u=>u.side===1&&alive(u)),B.units.filter(u=>u.side===0&&alive(u))];
 for(const u of B.units)if(alive(u))update(u,dt,en[u.side]);
 const fr=B.units.filter(u=>active(u));for(let i=0;i<fr.length;i++)for(let j=i+1;j<fr.length;j++){const a=fr[i],b=fr[j];
  if(a.side===b.side){const d=dist(a,b),m=clamp(Math.min(a.hw,b.hw)*.9,24,55);if(d<m&&d>0){const p=(m-d)/d*dt*3,ka=a.foe?.25:1,kb=b.foe?.25:1,dx=(b.x-a.x)*p,dy=(b.y-a.y)*p;a.x=clamp(a.x-dx*ka,10,BW-10);a.y=clamp(a.y-dy*ka,10,BH-10);b.x=clamp(b.x+dx*kb,10,BW-10);b.y=clamp(b.y+dy*kb,10,BH-10)}continue}
  if(a.d.c==='eng'||b.d.c==='eng')continue;
  const c=Math.cos(b.dir),s=Math.sin(b.dir),dx=a.x-b.x,dy=a.y-b.y,lf=dx*c+dy*s,ll=-dx*s+dy*c;let ox=0,oy=0;
  if(Math.abs(ll)<b.hw){const ov=(b.hd+a.hd)*.92-Math.abs(lf);if(ov>0){const sg=Math.sign(lf)||1;ox=c*sg*ov;oy=s*sg*ov}}
  else if(Math.abs(lf)<b.hd+a.hd){const ov=(b.hw+a.hd)*.92-Math.abs(ll);if(ov>0){const sg=Math.sign(ll)||1;ox=-s*sg*ov;oy=c*sg*ov}}
  if(ox||oy){const ma=mass(a),mb=mass(b),wa=mb/(ma+mb),wb=ma/(ma+mb);a.x=clamp(a.x+ox*wa,10,BW-10);a.y=clamp(a.y+oy*wa,10,BH-10);b.x=clamp(b.x-ox*wb,10,BW-10);b.y=clamp(b.y-oy*wb,10,BH-10)}}
 for(let i=B.vol.length-1;i>=0;i--)if(B.t>=B.vol[i].at){const v=B.vol[i];B.vol.splice(i,1);v.f()}
 for(const p of B.proj)p.t+=dt;B.proj=B.proj.filter(p=>p.t<p.T);for(const f of B.fx)f.t+=dt;B.fx=B.fx.filter(f=>f.t<f.T);
 for(const u of B.units){if(!onField(u)||!u.men.length)continue;const N=u.men.length,k=Math.min(1,(u.d.c==='cav'?4.5:6)*dt),fight=!!u.foe;for(let i=0;i<N;i++){const s=slot(u,i),m=u.men[i];let sx=s[0],sy=s[1];if(u.state==='rout'){sx+=(hash(u.id*7+i,1)-.5)*30;sy+=(hash(u.id*7+i,2)-.5)*30}else if(fight&&i<u.cols){const w=Math.sin(B.t*9+i*1.7)*1.6;sx+=Math.cos(u.dir)*w;sy+=Math.sin(u.dir)*w}m.x+=(sx-m.x)*k;m.y+=(sy-m.y)*k}}
 if(B.siege){const att=1-B.defSide;for(const tw of B.towers){const near=s=>B.units.some(u=>u.side===s&&fighting(u)&&Math.hypot(u.x-tw.x,u.y-tw.y)<80*B.s);const na=near(att),nd=near(B.defSide);if(na&&!nd)tw.ctrl=att;else if(nd&&!na)tw.ctrl=B.defSide;
   tw.rl-=dt;if(tw.rl>0||(na&&nd))continue;tw.rl=2.6*(B.bomb?1.4:1);const tg=nearest(tw,B.units.filter(u=>u.side!==tw.ctrl&&onField(u)&&Math.hypot(u.x-tw.x,u.y-tw.y)<260*B.s));
   if(tg){const sd={mis:6+B.wl*2,c:'rng'},n=10+B.wl*3,T=dist(tw,tg)/400+.1;for(let i=0;i<5;i++)B.proj.push({x0:tw.x,y0:tw.y,x1:tg.x+(R()-.5)*tg.hw,y1:tg.y+(R()-.5)*tg.hd*2,t:-R()*.1,T,k:'arrow'});B.vol.push({at:B.t+T,f:()=>missile(sd,n,tw.x,tw.y,tg,null,tg.d.c==='eng')})}}
  const inP=B.units.some(u=>u.side===att&&fighting(u)&&dist(u,B.plaza)<90*B.s),dn=B.units.some(u=>u.side===B.defSide&&fighting(u)&&dist(u,B.plaza)<130*B.s);
  if(inP&&!dn)B.cap+=dt;else B.cap=Math.max(0,B.cap-dt*.5);if(B.cap>=60)return endBattle(att,'The town square has fallen.')}
 for(const u of B.units){if(!fighting(u)||u.state==='off')continue;let dr=u.fd;u.fd=0;if(B.units.filter(e=>e.foe===u&&fighting(e)).length>=2)dr+=2;if(u.fat>.7)dr+=1;const gn=gnear(u);u.mor-=dr*dt*(gn?.75:1)*(u.form==='deep'?.8:1);
  if(!u.foe&&B.t-u.lastHit>4)u.mor=Math.min(u.mor0,u.mor+2.5*dt*(gn?1.5:1));if(u.mor<=0)rout(u)}
 const f0=B.units.some(u=>u.side===0&&fighting(u)),f1=B.units.some(u=>u.side===1&&fighting(u));
 if(!f0)endBattle(1,B.cs===0?'Your army has been broken.':`${FAC[B.facs[0]].name} is broken.`);else if(!f1)endBattle(0,B.cs===0?'The enemy flees the field!':`${FAC[B.facs[1]].name} is broken.`);else if(B.t>1200)endBattle(B.defSide,'Time has run out: the defenders hold the field.')}
function useAbility(k,s){if(k==='stakes'){for(const u of s)if(u.d.stakes&&!u.stakesUsed&&!u.foe){u.stakesUsed=1;const c=Math.cos(u.dir),sn=Math.sin(u.dir),d=u.hd+16;B.stakes.push({x:u.x+c*d,y:u.y+sn*d,dir:u.dir,hw:u.hw,hd:6,side:u.side});B.fx.push({x:u.x+c*d,y:u.y+sn*d,t:0,T:1,k:'txt',s:'Stakes planted'})}}
 else if(k==='firea')s.filter(u=>u.d.fire).forEach(u=>u.firea=!u.firea);
 else if(k==='brace')s.filter(u=>u.d.anti).forEach(u=>{u.brace=!u.brace;if(u.brace){u.mv=u.ord=null;u.shw=false}});
 else if(k==='shw')s.filter(u=>u.d.sh).forEach(u=>{u.shw=!u.shw;if(u.shw)u.brace=false});
 else if(k==='guard')s.forEach(u=>u.guard=!u.guard);
 else if(k==='rally'||k==='cry'){const side=s[0]?s[0].side:B.cs,g=B.units.find(u=>u.side===side&&u.d.gen&&fighting(u));if(!g)return;
  if(k==='rally'&&B.t>=B.rallyT[side]){B.rallyT[side]=B.t+45;let n=0;for(const u of B.units)if(u.side===side&&u.state==='rout'&&dist(u,g)<260*B.s&&u.n>0){u.state='idle';u.mor=35;n++}B.fx.push({x:g.x,y:g.y-30,t:0,T:1.6,k:'txt',s:n?`${n} units rally!`:'Rally!'});AU.sfx('horn')}
  if(k==='cry'&&B.t>=B.cryT[side]){B.cryT[side]=B.t+60;for(const u of B.units)if(u.side===side&&fighting(u)&&dist(u,g)<240*B.s){u.buff=B.t+15;u.mor=Math.min(u.mor0+10,u.mor+15)}B.fx.push({x:g.x,y:g.y-30,t:0,T:1.6,k:'txt',s:'War cry!'});AU.sfx('cry')}}}
function endBattle(win,txt,withdrew){if(B.over)return;B.over=true;const attSide=1-B.defSide,wTag=win===attSide?'att':'def';let capt=0;
 for(const u of B.units){if(u.d.c==='eng')continue;let n=u.n;if(u.state==='off'){u.u.n=Math.round(n);continue}if(u.side!==win){if(u.state==='rout'){const c=Math.round(n*(withdrew?.1:.4));capt+=c;n-=c}else if(u.state==='fled')n*=withdrew?.85:.7}
  u.u.n=Math.max(0,Math.round(n));if(u.side===win&&u.kills>8&&u.u.xp<3&&R()<.5)u.u.xp=(u.u.xp||0)+1}
 const row=s=>{const l=B.units.filter(u=>u.side===s&&u.d.c!=='eng');const st=l.reduce((t,u)=>t+u.n0,0),en=l.reduce((t,u)=>t+u.u.n,0);return`<div><b>${shield(B.facs[s],22)} ${esc(FAC[B.facs[s]].name)}</b><p>Fielded ${fmt(st)} · lost ${fmt(st-en)}<br>Killed ${fmt(l.reduce((t,u)=>t+u.kills,0))}</p></div>`};
 tl(B.dual?`${FAC[B.facs[win]].name} wins`:win===B.cs?'Victory':'Defeat',win,'end');const RES_HTML=resultsHtml(win);
 const youWin=B.dual?null:win===0;AU.sfx(youWin===false?'horn':'cheer');AU.battle(false);
 const sa=B.units.filter(u=>u.side===attSide).reduce((t,u)=>t+ustr({t:u.u.t in U?u.u.t:'spear',n:u.n0,xp:u.xp}),0),sd=B.units.filter(u=>u.side!==attSide).reduce((t,u)=>t+ustr({t:u.u.t in U?u.u.t:'spear',n:u.n0,xp:u.xp}),0);
 setTimeout(()=>modal(`<h2>${B.dual?`${esc(FAC[B.facs[win]].name)} wins`:win===0?'Victory':'Defeat'}</h2><p>${esc(txt)}</p><div class="vs">${row(0)}${row(1)}</div>${capt>=10?`<p class="hint">${fmt(capt)} men were taken prisoner.</p>`:''}${RES_HTML}`,[{t:G.custom?'Back to custom battle':'Return to the map',v:1}],{wide:true}).then(()=>closeBattle({win:wTag,txt,capt,ratio:wTag==='att'?sa/(sd+1):sd/(sa+1)})),withdrew?0:900)}
function closeBattle(res){const r=B.resolve;cancelAnimationFrame(B.raf);B=null;$('#battle').hidden=true;$('#camp').hidden=false;AU.battle(false);r(res)}

/* ================= BATTLE AI ================= */
const sideStr=s=>B.units.filter(u=>u.side===s&&fighting(u)).reduce((t,u)=>t+u.n*(u.d.gen?350:u.d.cost||300)/u.d.men,0);
function aiThink(side){const mine=B.units.filter(u=>u.side===side&&u.ctl==='ai'&&active(u));if(!mine.length||B.phase!=='battle')return;
 if(B.t>60&&!mine.some(u=>u.deleg)&&mine.every(u=>u.ctl==='ai')&&B.units.filter(u=>u.side===side&&fighting(u)).every(u=>u.ctl==='ai')&&sideStr(side)<sideStr(1-side)*.22){for(const u of mine)if(u.d.c!=='eng')rout(u);say(`${FAC[B.facs[side]].name} sounds the retreat!`);return}
 const all=B.units.filter(u=>u.side===side&&fighting(u)&&u.state!=='off'),foesAll=B.units.filter(u=>u.side!==side&&fighting(u)&&u.state!=='off'),foes=foesAll.filter(u=>u.vis);
 const dif=isHuman(B.facs[side])?1:G.diff,ai=B.ai[side],att=isAtt(side),fw=side===0?-1:1;
 if(!foes.length){if(ai.stance==='attack'&&foesAll.length){const c=cen(B.wx==='night'?foesAll.map(rough):foesAll);for(const u of mine)if(!u.ord&&!u.mv&&!u.d.gen&&u.d.c!=='eng')u.mv={x:c.x+(R()-.5)*200,y:c.y}}if(B.siege&&att)siegeAttack(mine,[],dif);return}
 const fc=cen(foes),mc=cen(all.length?all:mine);
 if(ai.stance==='hold'){const close=Math.hypot(fc.x-mc.x,fc.y-mc.y)<300*B.s,ammo=mine.some(u=>u.d.rng&&u.ammo>0),sDef=B.siege&&side===B.defSide;if(!sDef&&(close||!ammo||B.t>150))ai.stance='attack'}
 if(B.siege&&att){siegeAttack(mine,foes,dif);return}if(B.siege&&!att){siegeDefend(mine,foes,dif);return}
 const hold=ai.stance==='hold',eng=foes.filter(f=>f.foe),routers=B.units.filter(u=>u.side!==side&&u.state==='rout'),enemyCav=foes.filter(f=>f.d.c==='cav'),myRout=B.units.some(u=>u.side===side&&u.state==='rout');
 const gen=all.find(u=>u.d.gen);if(gen&&gen.ctl==='ai'){if(dif>=1&&B.units.filter(u=>u.side===side&&u.state==='rout'&&dist(u,gen)<260*B.s).length)useAbility('rally',[gen]);if(dif>=1&&mine.filter(u=>u.foe).length>=3)useAbility('cry',[gen])}
 if(!ai.lineSet){ai.lineSet=1;ai.anchor={x:mc.x,y:mc.y};mine.forEach(u=>{u.off={x:u.x-mc.x,y:u.y-mc.y}});if(dif>=1)mine.filter(u=>u.d.stakes&&hold).forEach(u=>useAbility('stakes',[u]))}
 const line=mine.filter(u=>u.d.c==='inf'&&!ai.reserve.has(u.id)),slow=line.length?Math.min(...line.map(u=>u.d.spd*30)):30;
 if(!hold&&line.length&&dif>=1){const a=ai.anchor,d=Math.hypot(fc.x-a.x,fc.y-a.y);if(d>260*B.s){const st=Math.min(slow*.6,d-250*B.s);a.x+=(fc.x-a.x)/d*st;a.y+=(fc.y-a.y)/d*st}}
 for(const u of mine){
  if(dif>=1&&u.d.anti&&!u.foe){const near=enemyCav.some(c=>dist(c,u)<200*B.s&&!c.foe);if(near&&!u.brace){u.brace=true;u.mv=u.ord=null}else if(!near&&u.brace)u.brace=false}
  if(dif>=2&&u.d.sh&&!u.foe&&!u.brace){const fire=foes.filter(f=>f.d.rng&&f.ammo>0&&dist(f,u)<range(f)).length,melee=foes.some(f=>!f.d.rng&&dist(f,u)<250*B.s);u.shw=fire>=2&&!melee}
  if(dif>=2&&u.d.c==='cav'&&!u.d.gen&&u.form!=='wedge'&&!u.d.rng){u.form='wedge';geo(u)}
  if(dif>=1&&u.d.fire)u.firea=foes.some(f=>f.d.c==='eng');
  if(u.foe){const losing=u.mor<u.mor0*.3&&u.foe.state!=='rout'&&mass(u.foe)>mass(u);
   if(dif>=2&&(losing&&!u.d.gen&&(ai.reserve.size||line.length>2)||u.d.c==='cav'&&!u.d.gen&&u.meleeT>7&&u.chg===0&&u.foe.state!=='rout'&&!u.foe.foe)){const a=Math.atan2(u.y-u.foe.y,u.x-u.foe.x);u.foe=null;u.disen=1.5;u.ord=null;u.mv={x:clamp(u.x+Math.cos(a)*200*B.s,20,BW-20),y:clamp(u.y+Math.sin(a)*200*B.s,20,BH-20)};u.meleeT=0;u.mor-=4}continue}
  if(u.mv&&!u.ord&&u.skT<=0&&dist(u,u.mv)>20&&!u.line)continue;
  const near=nearest(u,foes);u.runm=!!(u.ord&&dist(u,u.ord)<220*B.s)||(u.d.c==='cav'&&!!u.ord);u.line=false;
  if(ai.reserve.has(u.id)){const trig=myRout||foes.some(f=>dist(f,u)<160*B.s)||B.t>200;if(!trig){u.ord=null;u.mv={x:ai.anchor.x+(u.off?u.off.x:0),y:ai.anchor.y-fw*170*B.s};u.line=true;continue}ai.reserve.delete(u.id)}
  if(u.d.rng&&u.ammo>0&&u.d.c!=='cav'){const thr=foes.find(f=>!f.d.rng&&dist(f,u)<170*B.s);
   if(thr&&dif>=1){const sh=nearest(u,mine.filter(m=>m.d.c==='inf'&&!m.foe));if(sh){u.ord=null;u.mv={x:sh.x,y:sh.y-fw*70*B.s};continue}}
   if(hold||u.d.c==='art'){u.ord=null;continue}
   u.ord=dif>=2?(foes.filter(f=>dist(f,u)<range(u)*1.3).sort((a,b)=>a.d.def-b.d.def)[0]||near):near;continue}
  if(u.d.c==='art'){u.ord=null;continue}
  if(u.d.gen){const th=foes.find(f=>dist(f,u)<130*B.s);if(th){u.ord=th;continue}if(dif===0&&!hold){u.ord=near;continue}if(routers.length&&dif>=1){u.ord=nearest(u,routers);continue}
   if(line.length){const c=cen(line);u.ord=null;if(Math.hypot(c.x-u.x,c.y+fw*90-u.y)>40)u.mv={x:c.x,y:clamp(c.y-fw*100*B.s,20,BH-20)}}continue}
  if(hold){const th=foes.find(f=>dist(f,u)<130*B.s);u.ord=th||null;continue}
  if(u.d.c==='cav'){if(dif===0){u.ord=near;continue}
   if(routers.length&&(!u.ord||u.ord.state==='rout')&&R()<.6){u.ord=nearest(u,routers);continue}
   let pri=foes.filter(f=>(f.d.c==='rng'||f.d.c==='art')&&!f.foe);if(!pri.length)pri=eng.slice();if(!pri.length)pri=foes.filter(f=>!f.d.anti||f.form==='loose');
   if(dif>=2&&!eng.length&&B.t<70&&!foes.some(f=>f.d.c==='rng'||f.d.c==='art')){u.ord=null;const flank=u.x<mc.x?-1:1;u.mv={x:clamp(mc.x+flank*BW*.32,40,BW-40),y:mc.y};continue}
   const t=nearest(u,pri.length?pri:foes);
   if(t&&u.ord!==t){u.ord=t;if(dist(u,t)>220*B.s&&flankOf(u,t)===0){const sd=Math.sign((u.x-t.x)*-Math.sin(t.dir)+(u.y-t.y)*Math.cos(t.dir))||1;u.wp={x:clamp(t.x-Math.sin(t.dir)*190*sd-Math.cos(t.dir)*90,30,BW-30),y:clamp(t.y+Math.cos(t.dir)*190*sd-Math.sin(t.dir)*90,30,BH-30)}}}continue}
  let t=null;if(u.d.anti){const c3=enemyCav.filter(f=>dist(f,u)<260*B.s);if(c3.length)t=nearest(u,c3)}
  if(!t&&dif>=1){const e2=eng.filter(f=>dist(f,u)<230*B.s);if(e2.length)t=nearest(u,e2)}
  if(!t&&dif>=1&&u.off&&dist(near,u)>180*B.s){u.ord=null;u.mv={x:ai.anchor.x+u.off.x,y:ai.anchor.y+u.off.y};u.line=true;continue}
  t=t||near;if(u.ord!==t){u.ord=t;u.wp=null}}}
function siegeAttack(mine,foes,dif){const ai=B.ai[mine[0].side],front=B.sec.filter(s=>s.ring===0),gates=front.filter(s=>s.gate&&s.hp>0).sort((a,b)=>Math.abs(b.ny)-Math.abs(a.ny)),gate=front.find(s=>s.gate&&s.ny!==0)||gates[0],out=B.defSide===1?1:-1;
 const open=B.sec.some(s=>s.ring===0&&(s.hp<=0||s.dock)),stage=B.wallY+out*300*B.s;
 let ri=0;const fn=gate?gate.ny:out;for(const u of mine.filter(u=>u.d.c==='eng')){if(u.u.t==='ram'&&gates.length){const g2=gates[ri++%gates.length],m=secMid(g2);let tx=m.x+g2.nx*(u.hd+6),ty=m.y+g2.ny*(u.hd+6);
   if(g2.nx!==0){const inX=u.x>B.town.x0-20&&u.x<B.town.x1+20,front=Math.sign(u.y-B.wallY)===Math.sign(fn);if(inX&&front){tx=m.x+g2.nx*90*B.s;ty=B.wallY+fn*90*B.s}}u.mv={x:tx,y:ty}}
  if(u.u.t==='tower'&&!u.docked){const cand=front.filter(s=>!s.gate&&!s.dock&&s.ny!==0&&s.hp>0).sort((a,b)=>Math.abs(secMid(a).x-u.x)-Math.abs(secMid(b).x-u.x));const s=cand[0];if(s){const m=secMid(s);u.mv={x:m.x,y:m.y+out*(u.hd+6)}}}}
 const go=open||B.lad&&(B.t>40||dif===0)||B.t>90;
 for(const u of mine){if(u.d.c==='eng'||u.foe)continue;
  if(u.d.c==='art'){u.ordWall=gate&&gate.hp>0?gate:null;continue}
  if(u.d.rng&&u.ammo>0){const t=foes.filter(f=>dist(f,u)<range(u)*1.2).sort((a,b)=>a.d.def-b.d.def)[0];if(t)u.ord=t;else{u.ord=null;u.mv={x:u.x,y:B.wallY+out*170*B.s}}continue}
  if(!go){u.ord=null;if(Math.abs(u.y-stage)>40)u.mv={x:u.x,y:stage};continue}
  const t=nearest(u,foes);if(t){u.ord=t;u.runm=dist(u,t)<240*B.s}else{u.ord=null;u.mv={x:B.plaza.x+(R()-.5)*120,y:B.plaza.y}}}}
function siegeDefend(mine,foes,dif){const inside=u=>u.y<B.wallY===(B.defSide===1);const brk=B.sec.filter(s=>s.ring===0&&(s.hp<=0||s.dock)).map(s=>s.dock||secMid(s));
 for(const u of mine){if(u.foe)continue;if(u.d.rng&&u.ammo>0){const t=foes.filter(f=>dist(f,u)<range(u)).sort((a,b)=>(b.d.c==='eng')-(a.d.c==='eng')||a.d.def-b.d.def)[0];u.ord=t||null;u.firea=dif>=1&&!!t&&t.d.c==='eng';continue}
  if(u.d.gen){const th=foes.find(f=>dist(f,u)<150*B.s&&inside(f));u.ord=th||null;if(!th&&dist(u,B.plaza)>120)u.mv={x:B.plaza.x,y:B.plaza.y};continue}
  const ins=foes.filter(inside);if(ins.length){u.ord=nearest(u,ins);continue}
  if(brk.length){const b=nearest(u,brk);if(b&&dist(u,b)<500*B.s){const s=B.defSide===1?-1:1;u.ord=null;u.mv={x:b.x,y:b.y+s*40*B.s};continue}}
  u.ord=null}}

