/* ================= MAP GENERATION ================= */
const MW=PROJ.W,MH=PROJ.H;let land,base,snowW,lab;
function geoPath(x,pts,close=true){x.beginPath();pts.forEach((p,i)=>{const [a,b]=PROJ.f(p[0],p[1]);i?x.lineTo(a,b):x.moveTo(a,b)});if(close)x.closePath()}
/* ---------- map cache (IndexedDB): skips the slow build on later launches ---------- */
const MAPKEY='cq-map-v3-'+hash(PDX.length*7+GEO_MAIN.length,GEO_ISLANDS.length*13+GEO_RIVERS.length)+'-'+PDX.map(d=>d[0]+d[1]+d[2]).join('').length;
function idb(){return new Promise((res,rej)=>{if(!window.indexedDB)return rej('no idb');const r=indexedDB.open('clan-conquer',2);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('kv'))d.createObjectStore('kv');if(!d.objectStoreNames.contains('saves'))d.createObjectStore('saves')};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);r.onblocked=()=>rej(new Error('map cache blocked'))})}
async function mapCacheLoad(){const db=await idb();const v=await new Promise((res,rej)=>{const t=db.transaction('kv').objectStore('kv').get(MAPKEY);t.onsuccess=()=>res(t.result);t.onerror=()=>rej(t.error)});if(!v)return false;
 ({grid,tex,nb,cdist,land,base,snowW,ADJ,PT,RIVERS,EDGE,COAST,SEAD}=v);return true}
async function mapCacheSave(){const db=await idb();await new Promise((res,rej)=>{const st=db.transaction('kv','readwrite').objectStore('kv');st.clear();const t=st.put({grid,tex,nb,cdist,land,base,snowW,ADJ,PT,RIVERS,EDGE,COAST,SEAD},MAPKEY);t.onsuccess=res;t.onerror=()=>rej(t.error)})}
function buildMap(){
 const N=MW*MH;grid=new Int16Array(N).fill(-1);tex=new Uint8Array(N);nb=new Int8Array(N);cdist=new Uint8Array(N);land=new Uint8Array(N);
 const cv=document.createElement('canvas');cv.width=MW;cv.height=MH;const x=cv.getContext('2d',{willReadFrequently:true});
 x.fillStyle='#000';x.fillRect(0,0,MW,MH);x.fillStyle='#f00';for(const p of GEO_FOREIGN){geoPath(x,p);x.fill()}x.fillStyle='#fff';geoPath(x,GEO_MAIN);x.fill();for(const p of GEO_ISLANDS){geoPath(x,p);x.fill()}
 x.fillStyle='#000';for(const p of GEO_LAKES){geoPath(x,p);x.fill()}
  let id=x.getImageData(0,0,MW,MH).data;const forn=new Uint8Array(N);for(let k=0;k<N;k++){land[k]=id[k*4]>120?1:0;forn[k]=land[k]&&id[k*4+1]<120?1:0}
 // relief: stamp soft ridges along mountain ranges
 x.globalCompositeOperation='source-over';x.fillStyle='#000';x.fillRect(0,0,MW,MH);x.globalCompositeOperation='lighter';
 for(const [w,h,pts] of GEO_RANGES.concat(GEO_FRANGES)){const rad=w/PROJ.kmpx;const P=pts.map(p=>PROJ.f(p[0],p[1]));for(let i=0;i<P.length-1||i===0;i++){const a=P[i],b=P[Math.min(i+1,P.length-1)],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/(rad*.35)));
  for(let t=0;t<=n;t++){const cx=lerp(a[0],b[0],t/n),cy=lerp(a[1],b[1],t/n),g=x.createRadialGradient(cx,cy,0,cx,cy,rad);const al=.075*h;g.addColorStop(0,`rgba(255,255,255,${al})`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(cx-rad,cy-rad,rad*2,rad*2)}if(P.length===1)break}}
 x.globalCompositeOperation='source-over';id=x.getImageData(0,0,MW,MH).data;
 const elev=new Float32Array(N);for(let y=0;y<MH;y++)for(let xx=0;xx<MW;xx++){const k=y*MW+xx;if(!land[k])continue;const r=id[k*4]/255,n=fbm(xx/22,y/22),n2=fbm(xx/6+90,y/6+90);const rg=1-Math.abs(2*vn(xx/9+40,y/9+40)-1),rg2=1-Math.abs(2*vn(xx/3.5,y/3.5)-1);elev[k]=r*(.25+.9*n+.55*rg+.25*rg2)+n*.08;tex[k]=clamp((fbm(xx/9,y/9)*150+hash(xx,y)*70)|0,0,255)}
 // province seeds
 const seeds=PD.map(d=>{let sx=d[1],sy=d[2];if(!land[sy*MW+sx]){let best=null,bd=1e9;for(let r=1;r<40&&!best;r++)for(let a=0;a<r*8;a++){const xx=Math.round(sx+Math.cos(a/(r*8)*6.283)*r),yy=Math.round(sy+Math.sin(a/(r*8)*6.283)*r);if(xx<0||yy<0||xx>=MW||yy>=MH)continue;if(land[yy*MW+xx]){const dd=Math.hypot(xx-d[1],yy-d[2]);if(dd<bd){bd=dd;best=[xx,yy]}}}if(best)[sx,sy]=best}return[sx,sy]});
 // land components
 const comp=new Int32Array(N).fill(-1),cinfo=[];const st=new Int32Array(N);
 for(let k=0;k<N;k++){if(!land[k]||comp[k]>=0)continue;const c=cinfo.length;let sp=0,n=0,sx=0,sy=0;st[sp++]=k;comp[k]=c;while(sp){const q=st[--sp];n++;const qx=q%MW,qy=(q/MW)|0;sx+=qx;sy+=qy;
  if(qx>0&&land[q-1]&&comp[q-1]<0){comp[q-1]=c;st[sp++]=q-1}if(qx<MW-1&&land[q+1]&&comp[q+1]<0){comp[q+1]=c;st[sp++]=q+1}if(qy>0&&land[q-MW]&&comp[q-MW]<0){comp[q-MW]=c;st[sp++]=q-MW}if(qy<MH-1&&land[q+MW]&&comp[q+MW]<0){comp[q+MW]=c;st[sp++]=q+MW}}
  cinfo.push({n,x:sx/n,y:sy/n,seeded:false})}
 seeds.forEach(([sx,sy])=>{const c=comp[sy*MW+sx];if(c>=0)cinfo[c].seeded=true});
 // grow provinces over land: cost rises in mountains and with noise, so borders follow ridges
 const D=new Float32Array(N).fill(1e9),DMAX=360;const bq=[];const push=(k,d)=>{const b=d|0;(bq[b]||(bq[b]=[])).push(k)};
 seeds.forEach(([sx,sy],i)=>{const k=sy*MW+sx;D[k]=0;grid[k]=i;push(k,0)});
 const stepC=k=>{const xx=k%MW,yy=(k/MW)|0;return 1+fbm(xx/38+7,yy/38+3)*1.1+elev[k]*2.6};
 for(let b=0;b<bq.length;b++){const L=bq[b];if(!L)continue;for(let qi=0;qi<L.length;qi++){const q=L[qi],dq=D[q];if((dq|0)!==b)continue;const qx=q%MW,qy=(q/MW)|0,g=grid[q];
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=qx+dx,ny=qy+dy;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const n=ny*MW+nx;if(!land[n])continue;const nd=dq+stepC(n)*(dx&&dy?1.414:1);if(nd<D[n]&&nd<DMAX){D[n]=nd;grid[n]=g;push(n,nd)}}}bq[b]=null}
 // unseeded islands join the nearest province
 const cOwner=cinfo.map(c=>{if(c.seeded||c.n>9000)return -1;let best=-1,bd=150;seeds.forEach(([sx,sy],i)=>{const d=Math.hypot(sx-c.x,sy-c.y);if(d<bd){bd=d;best=i}});return best});
 for(let k=0;k<N;k++)if(land[k]&&grid[k]<0){const c=comp[k];if(!cinfo[c].seeded&&cOwner[c]>=0)grid[k]=cOwner[c]}
 // foreign mainland: drawn, never part of a province
 for(let k=0;k<N;k++)if(forn[k])grid[k]=-2;
 // adjacency and border flags
 const adj=PD.map(()=>new Set());
 for(let y=0;y<MH;y++)for(let xx=0;xx<MW;xx++){const k=y*MW+xx,g=grid[k];for(const [dx,dy] of [[1,0],[0,1]]){if(xx+dx>=MW||y+dy>=MH)continue;const k2=k+dx+dy*MW,g2=grid[k2];if(g===g2)continue;
  if(g>=0&&g2>=0){if(land[k]&&land[k2]&&comp[k]===comp[k2]){adj[g].add(g2);adj[g2].add(g)}nb[k]=1;nb[k2]=1}else if(land[k]!==land[k2]){if(land[k])nb[k]=-1;else nb[k2]=-1}else{if(g>=0)nb[k]=2;if(g2>=0)nb[k2]=2}}}
 for(let k=0;k<N;k++)cdist[k]=land[k]?0:60;
 for(let y=0;y<MH;y++)for(let xx=0;xx<MW;xx++){const k=y*MW+xx;if(!cdist[k])continue;let m=cdist[k];if(xx>0)m=Math.min(m,cdist[k-1]+1);if(y>0)m=Math.min(m,cdist[k-MW]+1);cdist[k]=m}
 for(let y=MH-1;y>=0;y--)for(let xx=MW-1;xx>=0;xx--){const k=y*MW+xx;if(!cdist[k])continue;let m=cdist[k];if(xx<MW-1)m=Math.min(m,cdist[k+1]+1);if(y<MH-1)m=Math.min(m,cdist[k+MW]+1);cdist[k]=m}
 // short sea crossings (straits) link provinces across the water
 const sea=new Set(),T=Math.round(25/PROJ.kmpx);lab=new Int16Array(N).fill(-1);const dd=new Uint8Array(N);let fr=[];
 for(let k=0;k<N;k++)if(grid[k]>=0&&land[k]){const xx=k%MW;for(const n of [k-1,k+1,k-MW,k+MW,k-MW-1,k-MW+1,k+MW-1,k+MW+1]){if(n<0||n>=N||Math.abs((n%MW)-xx)>1)continue;if(!land[n]&&lab[n]<0){lab[n]=grid[k];dd[n]=1;fr.push(n)}else if(!land[n]&&lab[n]!==grid[k]&&lab[n]>=0){const a=lab[n],b=grid[k];if(!adj[a].has(b)){adj[a].add(b);adj[b].add(a);sea.add(wk(a,b))}}}}
 for(let d=1;d<T&&fr.length;d++){const nf=[];for(const q of fr){const qx=q%MW;for(const n of [q-1,q+1,q-MW,q+MW,q-MW-1,q-MW+1,q+MW-1,q+MW+1]){if(n<0||n>=N||Math.abs((n%MW)-qx)>1||land[n])continue;if(lab[n]<0){lab[n]=lab[q];dd[n]=d+1;nf.push(n)}else if(lab[n]!==lab[q]&&dd[n]+d<=T){const a=lab[n],b=lab[q];if(!adj[a].has(b)){adj[a].add(b);adj[b].add(a);sea.add(wk(a,b))}}}}fr=nf}
 for(const [a,b] of LINKS){const i=PD.findIndex(d=>d[0]===a),j=PD.findIndex(d=>d[0]===b);if(i>=0&&j>=0&&!adj[i].has(j)){adj[i].add(j);adj[j].add(i);PASSES.push([a,b])}}
 ADJ=adj.map(s=>[...s]);PT=PD.map(d=>TERRMAP[d[0]]||'plains');
 RIVERS=GEO_RIVERS.map(([n,pts])=>[n,pts.map(p=>PROJ.f(p[0],p[1]))]);
 EDGE={};for(let i=0;i<PD.length;i++)for(const j of ADJ[i]){if(j<i)continue;let river=null;for(const [rn,pts] of RIVERS)for(let k=0;k<pts.length-1;k++)if(segX(PD[i][1],PD[i][2],PD[j][1],PD[j][2],pts[k][0],pts[k][1],pts[k+1][0],pts[k+1][1]))river=rn;
  const bridge=river&&(BRIDGES.includes(PD[i][0])||BRIDGES.includes(PD[j][0])),pass=PASSES.some(([a,b])=>(a===PD[i][0]&&b===PD[j][0])||(b===PD[i][0]&&a===PD[j][0]));EDGE[wk(i,j)]={river,bridge,pass,sea:sea.has(wk(i,j))}}
 // coarse sea grid for fleets
 const CS=8,CW=Math.ceil(MW/CS),CH=Math.ceil(MH/CS),wet=new Uint8Array(CW*CH),cp=[];
 for(let j=0;j<CH;j++)for(let i=0;i<CW;i++){const c=j*CW+i,s=new Set();let w=0;for(let yy=j*CS;yy<Math.min(MH,j*CS+CS);yy++)for(let xx=i*CS;xx<Math.min(MW,i*CS+CS);xx++){const k=yy*MW+xx;if(!land[k])w++;else if(grid[k]>=0)s.add(grid[k])}wet[c]=w>2?1:0;cp[c]=s}
 const ocean=new Uint8Array(CW*CH),oq=[];for(let c=0;c<CW*CH;c++){const i=c%CW,j=(c/CW)|0;if(wet[c]&&(i===0||j===0||i===CW-1||j===CH-1)){ocean[c]=1;oq.push(c)}}
 for(let h=0;h<oq.length;h++){const c=oq[h],i=c%CW,j=(c/CW)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x2=i+dx,y2=j+dy;if(x2<0||y2<0||x2>=CW||y2>=CH)continue;const n=y2*CW+x2;if(wet[n]&&!ocean[n]){ocean[n]=1;oq.push(n)}}}
 const touch=[];for(let c=0;c<CW*CH;c++){if(!ocean[c])continue;const s=new Set(cp[c]),i=c%CW,j=(c/CW)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x2=i+dx,y2=j+dy;if(x2<0||y2<0||x2>=CW||y2>=CH)continue;for(const v of cp[y2*CW+x2])s.add(v)}if(s.size)touch[c]=[...s]}
 COAST=PD.map((d,p)=>touch.some(t=>t&&t.includes(p)));SEAD=PD.map(()=>new Array(PD.length).fill(999));
 for(let p=0;p<PD.length;p++){if(!COAST[p])continue;const dist=new Int16Array(CW*CH).fill(-1),q=[];
  for(let c=0;c<CW*CH;c++)if(touch[c]&&touch[c].includes(p)){dist[c]=0;q.push(c)}
  for(let h=0;h<q.length;h++){const c=q[h],i=c%CW,j=(c/CW)|0;if(touch[c])for(const o of touch[c])if(dist[c]<SEAD[p][o])SEAD[p][o]=dist[c];
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x2=i+dx,y2=j+dy;if(x2<0||y2<0||x2>=CW||y2>=CH)continue;const n=y2*CW+x2;if(!ocean[n]||dist[n]>=0)continue;dist[n]=dist[c]+1;q.push(n)}}}
 for(let p=0;p<PD.length;p++)for(let o=0;o<PD.length;o++)if(SEAD[p][o]<999)SEAD[p][o]=Math.round(SEAD[p][o]*.62);
 // static colours: parchment land with relief shading, sea with depth
 base=new Uint8ClampedArray(N*3);snowW=new Uint8Array(N);
 for(let y=0;y<MH;y++)for(let xx=0;xx<MW;xx++){const k=y*MW+xx,t=tex[k],o=k*3;
  if(!land[k]){const cd=cdist[k],near=cd<16?(16-cd)*2.1:0,hatch=(cd===5||cd===11)?12:0;base[o]=30+t*.05+near+hatch;base[o+1]=70+t*.08+near*1.5+hatch;base[o+2]=82+t*.08+near*1.4+hatch;continue}
  const e=elev[k],ex=elev[k+(xx<MW-1?1:0)]-elev[k-(xx>0?1:0)],ey=elev[k+(y<MH-1?MW:0)]-elev[k-(y>0?MW:0)],sh=clamp(1+(ex+ey)*8,.45,1.45);
  const fy=y/MH,dry=0,g=PT[grid[k]]||'plains';
  let r=228,gg=222,b=184;if(g==='forest'){r=198;gg=210;b=162}else if(g==='marsh'){r=210;gg=216;b=192}
  r=lerp(r,238,dry);gg=lerp(gg,214,dry);b=lerp(b,160,dry);
  const m=clamp(e*1.3,0,1);r=lerp(r,170,m*.85);gg=lerp(gg,152,m*.85);b=lerp(b,128,m*.85);if(e>.62){const w=clamp((e-.62)*4,0,.7);r=lerp(r,236,w);gg=lerp(gg,236,w);b=lerp(b,232,w)}
  const v=(.9+t/1400)*sh;base[o]=r*v;base[o+1]=gg*v;base[o+2]=b*v;
  if(g==='forest'&&hash(xx>>2,y>>2)<.22&&((xx+y)&3)===0){base[o]*=.8;base[o+1]*=.86;base[o+2]*=.78}
  snowW[k]=clamp(((MH*.42-y)/(MH*.42))*.62+m*.75+(t>150?.06:0),0,1)*255}
}
const TCOL={plains:[236,221,182],hills:[222,200,160],forest:[196,210,160],marsh:[200,214,196],mountains:[206,190,170]};
const mc=$('#mapc'),mx=mc.getContext('2d');mc.width=MW;mc.height=MH;
function drawMap(hl){
 const img=mx.createImageData(MW,MH),d=img.data;
 const own=G?G.p.map(p=>p.o):PD.map(p=>p[4]);
 const MMc=mapModeCols(own),col=MMc?MMc.col:own.map(o=>hexrgb(FAC[o].color)),winter=G&&seasonOf(G.month||0)==='winter';
 for(let k=0,j=0,o=0;k<MW*MH;k++,j+=4,o+=3){const g=grid[k];let r=base[o],gg=base[o+1],b=base[o+2];
  if(g>=0){const c=col[g];let a=MMc?MMc.al[g]:own[g]==='reb'?.18:.36;const h=hl?hl[g]:0;if(h===1)a=.62;r=r+(c[0]-r)*a;gg=gg+(c[1]-gg)*a;b=b+(c[2]-b)*a;
   if(h>=2){const x=k%MW,y=(k/MW)|0;if(((x+y)&7)<2){if(h===2){r=250;gg=226;b=140}else if(h===3){r=200;gg=40;b=30}else if(h===4){r=70;gg=190;b=225}else{r=120;gg=200;b=90}}}
   if(winter){const w=snowW[k]/255;if(w>0){r+=(246-r)*w;gg+=(248-gg)*w;b+=(252-b)*w}}
   const e=nb[k];if(e===-1){r*=.8;gg*=.8;b*=.8}else if(e===1){const x=k%MW;const n2=grid[k+1<MW*MH&&x<MW-1?k+1:k],n3=grid[k+MW<MW*MH?k+MW:k],n4=grid[x>0?k-1:k],n5=grid[k>=MW?k-MW:k];const ob=[n2,n3,n4,n5].some(v=>v>=0&&v!==g&&own[v]!==own[g]);if(ob){r*=.25;gg*=.25;b*=.25}else{r*=.66;gg*=.66;b*=.66}}else if(e===2){r*=.7;gg*=.7;b*=.7}}
  else if(land[k]){if(g===-2){r=r*.5+150*.5;gg=gg*.5+144*.5;b=b*.5+128*.5;const x=k%MW,y=(k/MW)|0;if(((x+y)&5)===0){r*=.9;gg*=.9;b*=.9}}if(winter){const w=snowW[k]/255;r+=(246-r)*w;gg+=(248-gg)*w;b+=(252-b)*w}if(nb[k]===-1){r*=.8;gg*=.8;b*=.8}else{const x=k%MW,y=(k/MW)|0;if(((x-y)&7)===0){r*=.9;gg*=.9;b*=.9}}}
  d[j]=r;d[j+1]=gg;d[j+2]=b;d[j+3]=255}
 mx.putImageData(img,0,0);
 mx.lineCap='round';mx.lineJoin='round';for(const [,pts] of RIVERS){mx.strokeStyle='rgba(38,92,118,.8)';mx.lineWidth=2.1;mx.beginPath();mx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length-1;i++){const xc=(pts[i][0]+pts[i+1][0])/2,yc=(pts[i][1]+pts[i+1][1])/2;mx.quadraticCurveTo(pts[i][0],pts[i][1],xc,yc)}const l=pts[pts.length-1];mx.lineTo(l[0],l[1]);mx.stroke()}}

/* ---------- movement ---------- */
function edgeCost(a,from,to){const e=EDGE[wk(from,to)]||{};let c=TERR[terr(to)].mc;if(e.river)c+=e.bridge?1:3;if(e.pass)c-=2;if(e.sea)c+=2;return Math.max(2,c)}
function canPass(a,q){if(q.o===a.f)return true;if(q.o==='pap')return false;if(q.o!=='reb'&&hasAccess(a.f,q.o)&&!atWar(a.f,q.o))return true;if(a.crus&&q.o!=='reb'&&relOf(q.o)==='cat'&&!atWar(a.f,q.o))return true;return false}
function reach(a){const best=new Map([[a.p,{c:0,prev:-1,kind:'here'}]]),open=[a.p];
 while(open.length){open.sort((x,y)=>best.get(x).c-best.get(y).c);const i=open.shift(),ci=best.get(i).c;
  if(best.get(i).kind!=='here'&&best.get(i).kind!=='move')continue;
  for(const j of ADJ[i]){const q=G.p[j],c=ci+edgeCost(a,i,j);if(c>a.mp&&!(ci===0&&a.mp>=maxMp(a)))continue;
   let kind=null;const foes=G.armies.some(x=>x.p===j&&x.f!==a.f&&atWar(a.f,x.f));
   if(canPass(a,q)){kind=foes?(q.o===a.f?'relief':'attack'):'move'}else if(atWar(a.f,q.o)||q.o==='pap'&&isHuman(a.f))kind='attack';
   if(!kind)continue;if(!best.has(j)||best.get(j).c>c){best.set(j,{c,prev:i,kind});if(kind==='move')open.push(j)}}}
 best.delete(a.p);return best}
function pathTo(r,to){const p=[];let c=to;while(c!==-1&&c!=null&&r.has(c)){p.unshift(c);c=r.get(c).prev}return p}
function visible(f){const v=new Set();const add=(i,r)=>{v.add(i);if(r>0)for(const j of ADJ[i])add(j,r-1)};
 owned(f).forEach(p=>add(p.id,1));G.armies.filter(a=>a.f===f).forEach(a=>add(a.p,has(genOf(a),'scout')?2:1));G.agents.filter(a=>a.f===f).forEach(a=>add(a.p,a.t==='spy'?2:1));G.fleets.filter(x=>x.f===f).forEach(x=>add(x.p,1));
 for(const o of realms())if(isAlly(f,o))owned(o).forEach(p=>v.add(p.id));return v}

