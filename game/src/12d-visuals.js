/* ================= VISUALS (v6) ================= */
/* ---- per-man animation offsets: walking bob, gallop, melee lunges ---- */
function manAnim(u,kind,i,c,s){const T=B.t,mov=u._mov,ph=T*(kind==='cav'?11:8)+i*1.7;let ox=0,oy=0,sq=1,rot=0;
 if(mov){if(kind==='cav'){const b=Math.sin(ph);ox+=c*b*1.3;oy+=s*b*1.3;rot=Math.sin(ph*.5)*.05}else{const b=Math.sin(ph);ox+=-s*b*.7;oy+=c*b*.7;sq=1+Math.abs(Math.cos(ph))*.06}}
 if(u.foe&&i<u.cols*2){const l=Math.max(0,Math.sin(T*6+i*2.3));ox+=c*l*(kind==='cav'?3.5:2.8);oy+=s*l*(kind==='cav'?3.5:2.8);rot+=Math.sin(T*6+i*2.3)*.12}
 if(u.state==='rout'){ox+=Math.sin(ph*1.3)*.8;oy+=Math.cos(ph*1.1)*.8}
 return[ox,oy,sq,rot]}
function drawMen(u,kind,sps,sz){const c=Math.cos(u.dir),s=Math.sin(u.dir),moved=Math.hypot(u.x-(u._px??u.x),u.y-(u._py??u.y));u._mov=moved>.02||(u._mov&&B.paused&&u.mv);u._px=u.x;u._py=u.y;
 const anim=cam.z>.7;
 for(let i=0;i<u.men.length;i++){const m=u.men[i],sp=sps[i%sps.length];if(!anim){bx.drawImage(sp,m.x-sz,m.y-sz,sz*2,sz*2);continue}
  const [ox,oy,sq,rot]=manAnim(u,kind,i,c,s);if(rot||sq!==1){bx.save();bx.translate(m.x+ox,m.y+oy);bx.rotate(rot);bx.scale(sq,sq);bx.drawImage(sp,-sz,-sz,sz*2,sz*2);bx.restore()}else bx.drawImage(sp,m.x+ox-sz,m.y+oy-sz,sz*2,sz*2)}
 if(!B.paused&&!B.rep){if(kind==='cav'&&u._mov&&R()<.3)B.fx.push({x:u.x-c*u.hd+(R()-.5)*u.hw,y:u.y-s*u.hd+(R()-.5)*u.hw,t:0,T:1.1,k:'dust'});if(u.foe&&R()<.25){const m=u.men[Math.floor(R()*Math.min(u.cols,u.men.length))];if(m)B.fx.push({x:m.x+c*6,y:m.y+s*6,t:0,T:.25,k:'spark'})}}
 // lowered lances when cavalry charge
 const L=lookOf(u.u.t in U?u.u.t:'spear',u.fac);if(kind==='cav'&&L.w==='lance'&&cam.z>.55&&(u.foe||u._mov&&(u.ord||u.runm))){bx.lineCap='round';for(let i=0;i<Math.min(u.men.length,u.cols);i++){const m=u.men[i],[ox,oy]=manAnim(u,kind,i,c,s),x0=m.x+ox+c*4,y0=m.y+oy+s*4;bx.strokeStyle='#6b4a2a';bx.lineWidth=1.3;bx.beginPath();bx.moveTo(x0-c*6,y0-s*6);bx.lineTo(x0+c*20,y0+s*20);bx.stroke();bx.strokeStyle='#d8dde0';bx.lineWidth=1.6;bx.beginPath();bx.moveTo(x0+c*18,y0+s*18);bx.lineTo(x0+c*23,y0+s*23);bx.stroke()}}
 // arrows stuck in shields
 if(u.stuck&&cam.z>.8&&L.s){bx.strokeStyle='#2a1d10';bx.lineWidth=.8;bx.beginPath();const n=Math.min(u.stuck,u.men.length*2);for(let k=0;k<n;k++){const m=u.men[(k*7)%u.men.length],a=u.dir+Math.PI+(hash(k,u.id)-.5)*1.4,ox=c*3+(hash(k,3)-.5)*3,oy=s*3+(hash(k,5)-.5)*3;bx.moveTo(m.x+ox,m.y+oy);bx.lineTo(m.x+ox+Math.cos(a)*5,m.y+oy+Math.sin(a)*5)}bx.stroke()}}

/* ---- dying men fall before becoming corpses ---- */
function addDying(u,m){if(!B.dying)B.dying=[];if(B.dying.length>260){B.corpses.push({x:m.x,y:m.y,c:u.col,cav:u.d.c==='cav'});return}
 const kind=unitKind(u)==='rout'?(u.d.c==='cav'?'cav':'inf'):unitKind(u),di=((Math.round(u.dir/(Math.PI*2)*16)%16)+16)%16;B.dying.push({x:m.x,y:m.y,t:0,sp:sprite(u.u.t in U?u.u.t:'spear',u.fac,kind==='art'?'inf':kind,di,0),sz:u.d.c==='cav'?21:9,c:u.col,cav:u.d.c==='cav',r:(hash(m.x|0,m.y|0)-.5)*2.4});
 if(R()<.35)B.fx.push({x:m.x,y:m.y,t:0,T:.5,k:'blood'})}
function drawDying(dt){if(!B.dying||!B.dying.length)return;for(const d of B.dying){d.t+=dt;const k=Math.min(1,d.t/.55);bx.save();bx.globalAlpha=1-k*.55;bx.translate(d.x,d.y);bx.rotate(d.r*k);bx.scale(1,1-k*.55);bx.drawImage(d.sp,-d.sz,-d.sz,d.sz*2,d.sz*2);bx.restore()}
 bx.globalAlpha=1;const done=B.dying.filter(d=>d.t>=.55);if(done.length){for(const d of done)B.corpses.push({x:d.x,y:d.y,c:d.c,cav:d.cav});B.dying=B.dying.filter(d=>d.t<.55)}}
function drawFx2(f,k){if(f.k==='blood'){bx.globalAlpha=.7*(1-k);bx.fillStyle='#8a1a12';for(let i=0;i<5;i++){const a=hash(i,f.x|0)*6.28,r=2+k*6*hash(i,4);bx.beginPath();bx.arc(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r,1.1,0,7);bx.fill()}return true}
 if(f.k==='dust'){bx.globalAlpha=.35*(1-k);bx.fillStyle=B.wx==='snow'?'#f4f4f4':'#b8a27a';bx.beginPath();bx.arc(f.x,f.y,(5+k*12)*B.s,0,7);bx.fill();return true}
 if(f.k==='spark'){bx.globalAlpha=1-k;bx.fillStyle='#ffe9a0';bx.fillRect(f.x-1,f.y-1,2,2);return true}
 return false}

/* ---- waving banners ---- */
function drawFlag(x,y,w,h,col,sc){const T=B?B.t:performance.now()/1000,n=6;bx.beginPath();bx.moveTo(x,y);for(let i=1;i<=n;i++){const px=x+w*i/n,py=y+Math.sin(T*4+i*.9+x*.05)*1.6*sc*(i/n);bx.lineTo(px,py)}for(let i=n;i>=0;i--){const px=x+w*i/n,py=y+h+Math.sin(T*4+i*.9+x*.05)*1.6*sc*(i/n);bx.lineTo(px,py)}bx.closePath();bx.fillStyle=col;bx.fill();bx.stroke()}

/* ---- siege dressing: burning gates, crew on towers ---- */
function drawSiegeFire(){if(!B.siege)return;const T=B.t;for(const sc of B.sec){const dmg=1-sc.hp/sc.max;if(sc.hp<=0||!(sc.gate&&dmg>.3||sc.burn>0))continue;const m=secMid(sc),n=sc.gate?6:3;
  for(let i=0;i<n;i++){const ox=(hash(i,sc.x1|0)-.5)*30,fl=6+Math.sin(T*9+i*2)*3+dmg*8;bx.fillStyle=i%2?'rgba(255,150,40,.85)':'rgba(255,220,90,.85)';bx.beginPath();bx.moveTo(m.x+ox-4,m.y);bx.quadraticCurveTo(m.x+ox,m.y-fl*1.6,m.x+ox+4,m.y);bx.fill()}
  if(R()<.15)B.fx.push({x:m.x+(R()-.5)*20,y:m.y-10,t:0,T:2.2,k:'smoke',r:8})}}
function drawTowerCrew(u){if(u.u.t!=='tower'||!onField(u))return;const sp=sprite('militia',u.fac,'inf',((Math.round(u.dir/(Math.PI*2)*16)%16)+16)%16,1),c=Math.cos(u.dir),s=Math.sin(u.dir);
 for(let i=0;i<4;i++){const lx=(i-1.5)*7,bob=Math.sin(B.t*5+i)*.6;bx.drawImage(sp,u.x-s*lx+c*bob-7,u.y+c*lx+s*bob-7,14,14)}}

/* ---- battlefield scenery chosen by province: rice paddies, tea or dry fields, a village with a shrine, pines (and birches in the north) ---- */
function sceneryPaint(x){if(B.siege)return;const P=B.b.prov,row=PDX[P.id]||[],lon=row[1]||136,lat=row[2]||35,res=P.res,s=B.s,snow=B.wx==='snow',sd=(P.id*97)%1000;
 const rnd=(i,k)=>hash(i+sd,k+sd*3);const clear=(px,py,r)=>!B.forests.some(f=>Math.hypot(f.x-px,f.y-py)<f.r+r)&&!B.marsh.some(f=>Math.hypot(f.x-px,f.y-py)<f.r+r)&&!(B.river&&Math.abs(py-riverY(px))<B.river.w+r)&&!(B.sea&&px<B.sea+r);
 const north=lat>39.5,warm=lat<33.8;B.birch=north;
 const nF=B.terr==='plains'||B.terr==='marsh'?8:B.terr==='hills'?5:2;
 for(let i=0;i<nF*3;i++){const fx=BW*(.06+rnd(i,1)*.88),fy=BH*(.08+rnd(i,2)*.84),fw=(80+rnd(i,3)*110)*s,fh=(55+rnd(i,4)*70)*s,a=(rnd(i,5)-.5)*.5;if(!clear(fx,fy,Math.max(fw,fh)*.6))continue;
  x.save();x.translate(fx,fy);x.rotate(a);const crop=res==='tea'&&rnd(i,7)<.6?'tea':B.terr!=='mountains'&&rnd(i,8)<.75?'rice':'dry';
  if(crop==='tea'){for(let r2=0;r2<6;r2++){x.fillStyle='rgba(0,0,0,.18)';x.fillRect(-fw/2+2,-fh/2+r2*fh/6+3,fw,7*s);x.fillStyle=snow?'#a9b4a6':'#3f6a34';x.beginPath();x.roundRect?x.roundRect(-fw/2,-fh/2+r2*fh/6,fw,7*s,3*s):x.rect(-fw/2,-fh/2+r2*fh/6,fw,7*s);x.fill()}}
  else if(crop==='rice'){const cols=2+Math.floor(rnd(i,9)*2),rows=2;const pw=fw/cols,ph=fh/rows,sk=seasonOf(G?G.month||0:5);
   for(let r2=0;r2<rows;r2++)for(let c2=0;c2<cols;c2++){const px=-fw/2+c2*pw,py=-fh/2+r2*ph;
    x.fillStyle=snow?'rgba(236,240,240,.5)':sk==='spring'?'rgba(120,160,170,.45)':sk==='summer'?'rgba(96,150,60,.5)':sk==='autumn'?'rgba(200,170,80,.5)':'rgba(150,130,90,.35)';x.fillRect(px+2,py+2,pw-4,ph-4);
    if(!snow&&(sk==='summer'||sk==='spring')){x.strokeStyle=sk==='spring'?'rgba(90,140,70,.55)':'rgba(70,120,40,.45)';x.lineWidth=1;for(let yy=py+6;yy<py+ph-4;yy+=6){x.beginPath();x.moveTo(px+4,yy);x.lineTo(px+pw-4,yy);x.stroke()}}
    x.strokeStyle='rgba(110,90,55,.55)';x.lineWidth=2.4*s;x.strokeRect(px+1,py+1,pw-2,ph-2)}}
  else{x.fillStyle=snow?'rgba(240,240,240,.25)':rnd(i,6)<.5?'rgba(196,170,90,.3)':'rgba(120,96,50,.24)';x.fillRect(-fw/2,-fh/2,fw,fh);x.strokeStyle='rgba(90,70,40,.22)';x.lineWidth=1;for(let yy=-fh/2+5;yy<fh/2;yy+=6){x.beginPath();x.moveTo(-fw/2,yy);x.lineTo(fw/2,yy);x.stroke()}}
  x.restore()}
 // a farming village with a shrine (red torii) or, sometimes, a burnt-out temple
 const vx=BW*(rnd(9,1)<.5?.12+rnd(9,2)*.12:.76+rnd(9,2)*.12),vy=BH*(.4+rnd(9,3)*.2);if(clear(vx,vy,80*s)){const ruin=rnd(9,4)<.3;
  for(let i=0;i<7;i++){const hx=vx+(rnd(i,11)-.5)*150*s,hy=vy+(rnd(i,12)-.5)*110*s,w=(14+rnd(i,13)*10)*s,h=(10+rnd(i,14)*7)*s,thatch=rnd(i,15)<.55;x.fillStyle='rgba(0,0,0,.3)';x.fillRect(hx+3,hy+3,w,h);x.fillStyle=thatch?'#8a7350':'#4a4e54';x.fillRect(hx,hy,w,h);x.fillStyle=thatch?'rgba(255,240,200,.18)':'rgba(255,255,255,.14)';x.fillRect(hx,hy,w,h/2);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(hx,hy+h/2-1,w,2)}
  const cx2=vx+10*s,cy2=vy-30*s;x.fillStyle='rgba(0,0,0,.3)';x.fillRect(cx2+4,cy2+4,30*s,20*s);x.fillStyle=ruin?'#5a5048':'#3d4148';x.fillRect(cx2,cy2,30*s,20*s);x.fillStyle=ruin?'rgba(30,25,20,.6)':'rgba(255,255,255,.15)';x.fillRect(cx2,cy2,30*s,10*s);
  if(ruin){for(let i=0;i<8;i++){x.fillStyle='#2a2420';x.beginPath();x.arc(cx2+rnd(i,21)*40*s,cy2+22*s+rnd(i,22)*10*s,2.2*s,0,7);x.fill()}}
  else{const tx=cx2+15*s,ty=cy2+34*s;x.strokeStyle='#c8392b';x.lineWidth=2.4*s;x.beginPath();x.moveTo(tx-9*s,ty-4*s);x.lineTo(tx+9*s,ty-4*s);x.moveTo(tx-7*s,ty-1*s);x.lineTo(tx+7*s,ty-1*s);x.stroke()}
  x.strokeStyle='rgba(150,120,70,.35)';x.lineWidth=8*s;x.beginPath();x.moveTo(vx,vy);x.quadraticCurveTo(BW*.5,vy+BH*.05,BW*.47,BH*.5);x.stroke()}
 // lone pines and cedars (birches in the north)
 for(let i=0;i<14;i++){const tx=BW*rnd(i,31),ty=BH*(.1+rnd(i,32)*.8);if(!clear(tx,ty,12))continue;const tr=(4+rnd(i,33)*3)*s;x.fillStyle='rgba(0,0,0,.22)';x.beginPath();x.arc(tx+2,ty+2,tr,0,7);x.fill();
  x.fillStyle=north?'#8aa860':warm?'#4f7a34':'#2f5a32';x.beginPath();if(!north&&rnd(i,34)<.6){for(let k2=0;k2<5;k2++){const an=k2/5*6.283+rnd(i,35);x.moveTo(tx,ty);x.arc(tx+Math.cos(an)*tr*.45,ty+Math.sin(an)*tr*.45,tr*.62,0,7)}}else x.arc(tx,ty,tr,0,7);x.fill();if(north){x.fillStyle='#eeeee6';x.fillRect(tx-.8,ty+tr-2,1.6,4)}}}

/* ---- campaign map weather ---- */
let MFX=null;
function mapFxStart(){const c=$('#mapfx');if(!c)return;if(MFX)return;const P=[];for(let i=0;i<70;i++)P.push({x:Math.random(),y:Math.random(),s:.5+Math.random(),o:Math.random()*6});
 let last=0;const tick=t=>{MFX=requestAnimationFrame(tick);if(t-last<45)return;last=t;if(!G||$('#camp').hidden||SET.mapWx===false){c.width=c.width;return}
  const r=c.parentElement.getBoundingClientRect(),W=Math.round(r.width),H=Math.round(r.height);if(c.width!==W||c.height!==H){c.width=W;c.height=H}const x=c.getContext('2d');x.clearRect(0,0,W,H);
  const sk=seasonOf(G.month||0),T=t/1000;
  if(sk==='winter'){x.fillStyle='rgba(255,255,255,.75)';for(const p of P){const px=((p.x+Math.sin(T*.4+p.o)*.02+T*.004*p.s)%1)*W,py=((p.y+T*.025*p.s)%1)*H;x.beginPath();x.arc(px,py,1.2+p.s,0,7);x.fill()}}
  if(sk==='autumn'||sk==='spring'){for(let i=0;i<5;i++){const p=P[i],px=((p.x+T*.006*p.s)%1.3-.15)*W,py=(p.y*.8+.1)*H,rw=W*(.18+p.s*.08),rh=rw*.38;const g=x.createRadialGradient(px,py,0,px,py,rw);g.addColorStop(0,sk==='autumn'?'rgba(225,228,222,.32)':'rgba(70,80,90,.18)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.ellipse(px,py,rw,rh,0,0,7);x.fill();
    if(sk==='spring'&&i<2){x.strokeStyle='rgba(180,200,220,.35)';x.lineWidth=1;x.beginPath();for(let k=0;k<26;k++){const rx=px+(hash(k,i)-.5)*rw*1.4,ry=py+((hash(k,i+5)+T*.8)%1)*rh*2;x.moveTo(rx,ry);x.lineTo(rx-2,ry+8)}x.stroke()}}}}
 MFX=requestAnimationFrame(tick)}

