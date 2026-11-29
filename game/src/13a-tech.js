/* ================= TECHNICAL (v6): QR save transfer ================= */
/* Minimal QR encoder: byte mode, error correction level L, versions 1–40. */
const QRT={ecc:[0,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],blk:[0,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25]};
function qrRaw(v){let r=(16*v+128)*v+64;if(v>=2){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36}return r}
const qrDataCw=v=>Math.floor(qrRaw(v)/8)-QRT.ecc[v]*QRT.blk[v];
function gmul(x,y){let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z&255}
function rsDiv(deg){const r=new Array(deg).fill(0);r[deg-1]=1;let root=1;for(let i=0;i<deg;i++){for(let j=0;j<r.length;j++){r[j]=gmul(r[j],root);if(j+1<r.length)r[j]^=r[j+1]}root=gmul(root,2)}return r}
function rsRem(data,div){const r=div.map(()=>0);for(const b of data){const f=b^r.shift();r.push(0);div.forEach((c,i)=>r[i]^=gmul(c,f))}return r}
function qrAlign(v,size){if(v===1)return[];const n=Math.floor(v/7)+2,step=v===32?26:Math.ceil((v*4+4)/(n*2-2))*2,res=[6];for(let pos=size-7;res.length<n;pos-=step)res.splice(1,0,pos);return res}
function qrEncode(bytes){let v=1;for(;v<=40;v++){if(4+(v<10?8:16)+bytes.length*8<=qrDataCw(v)*8)break}if(v>40)return null;
 const bits=[],ap=(val,n)=>{for(let i=n-1;i>=0;i--)bits.push((val>>>i)&1)};ap(4,4);ap(bytes.length,v<10?8:16);for(const b of bytes)ap(b,8);
 const cap=qrDataCw(v)*8;ap(0,Math.min(4,cap-bits.length));ap(0,(8-bits.length%8)%8);for(let p=0xEC;bits.length<cap;p^=0xEC^0x11)ap(p,8);
 const data=[];for(let i=0;i<bits.length;i+=8){let b=0;for(let j=0;j<8;j++)b=b<<1|bits[i+j];data.push(b)}
 const nb=QRT.blk[v],eccLen=QRT.ecc[v],raw=Math.floor(qrRaw(v)/8),nShort=nb-raw%nb,shortLen=Math.floor(raw/nb),div=rsDiv(eccLen),blocks=[];
 for(let i=0,k=0;i<nb;i++){const dat=data.slice(k,k+shortLen-eccLen+(i<nShort?0:1));k+=dat.length;const ecc=rsRem(dat,div);if(i<nShort)dat.push(0);blocks.push(dat.concat(ecc))}
 const cw=[];for(let i=0;i<blocks[0].length;i++)blocks.forEach((b,j)=>{if(i!==shortLen-eccLen||j>=nShort)cw.push(b[i])});
 const size=v*4+17,M=[...Array(size)].map(()=>new Array(size).fill(false)),F=[...Array(size)].map(()=>new Array(size).fill(false)),set=(x,y,d)=>{M[y][x]=d;F[y][x]=true};
 for(let i=0;i<size;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
 const finder=(x,y)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy)),xx=x+dx,yy=y+dy;if(xx>=0&&xx<size&&yy>=0&&yy<size)set(xx,yy,d!==2&&d!==4)}};
 finder(3,3);finder(size-4,3);finder(3,size-4);
 const al=qrAlign(v,size),na=al.length;for(let i=0;i<na;i++)for(let j=0;j<na;j++){if(i===0&&j===0||i===0&&j===na-1||i===na-1&&j===0)continue;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(al[i]+dx,al[j]+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}
 const fmt=mask=>{const d=(1<<3)|mask;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const b=((d<<10)|r)^0x5412,bt=i=>((b>>>i)&1)===1;
  for(let i=0;i<=5;i++)set(8,i,bt(i));set(8,7,bt(6));set(8,8,bt(7));set(7,8,bt(8));for(let i=9;i<15;i++)set(14-i,8,bt(i));for(let i=0;i<8;i++)set(size-1-i,8,bt(i));for(let i=8;i<15;i++)set(8,size-15+i,bt(i));set(8,size-8,true)};
 fmt(0);if(v>=7){let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const b=(v<<12)|r;for(let i=0;i<18;i++){const bt=((b>>>i)&1)===1,a=size-11+i%3,c=Math.floor(i/3);set(a,c,bt);set(c,a,bt)}}
 let i=0;for(let right=size-1;right>=1;right-=2){if(right===6)right=5;for(let vert=0;vert<size;vert++)for(let j=0;j<2;j++){const x=right-j,up=((right+1)&2)===0,y=up?size-1-vert:vert;if(!F[y][x]&&i<cw.length*8){M[y][x]=((cw[i>>>3]>>>(7-(i&7)))&1)===1;i++}}}
 const MK=[(x,y)=>(x+y)%2,(x,y)=>y%2,(x,y)=>x%3,(x,y)=>(x+y)%3,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2];
 const mask=k=>{for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(!F[y][x]&&MK[k](x,y)===0)M[y][x]=!M[y][x]};
 const score=()=>{let p=0,dark=0;for(let a=0;a<2;a++)for(let i=0;i<size;i++){let run=1;for(let j=1;j<size;j++){const c=a?M[j][i]:M[i][j],pv=a?M[j-1][i]:M[i][j-1];if(c===pv){run++;if(run===5)p+=3;else if(run>5)p++}else run=1}}
  for(let y=0;y<size-1;y++)for(let x=0;x<size-1;x++){const c=M[y][x];if(c===M[y][x+1]&&c===M[y+1][x]&&c===M[y+1][x+1])p+=3}
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){if(M[y][x])dark++;if(x<size-6&&M[y][x]&&!M[y][x+1]&&M[y][x+2]&&M[y][x+3]&&M[y][x+4]&&!M[y][x+5]&&M[y][x+6])p+=40;if(y<size-6&&M[y][x]&&!M[y+1][x]&&M[y+2][x]&&M[y+3][x]&&M[y+4][x]&&!M[y+5][x]&&M[y+6][x])p+=40}
  return p+Math.floor(Math.abs(dark*20-size*size*10)/(size*size))*10};
 let best=0,bs=1e18;for(let k=0;k<8;k++){mask(k);fmt(k);const sc=score();if(sc<bs){bs=sc;best=k}mask(k)}
 mask(best);fmt(best);return M}
function qrCanvas(text,px=4){const M=qrEncode([...new TextEncoder().encode(text)]);if(!M)return null;const n=M.length,q=4,c=document.createElement('canvas');c.width=c.height=(n+q*2)*px;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#000';
 for(let y=0;y<n;y++)for(let xx=0;xx<n;xx++)if(M[y][xx])x.fillRect((xx+q)*px,(y+q)*px,px,px);return c}

/* ---- compressed save payload ---- */
async function packSave(){const g=Object.assign({},G,{log:G.log.slice(0,12),summary:{},lastSum:[],routes:{}});const json=JSON.stringify(g);
 if(!window.CompressionStream)return'J'+btoa(unescape(encodeURIComponent(json)));const buf=await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();
 let s='';const u=new Uint8Array(buf);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return'Z'+btoa(s)}
async function unpackSave(p){if(p[0]==='J')return JSON.parse(decodeURIComponent(escape(atob(p.slice(1)))));const bin=atob(p.slice(1)),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
 return JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text())}
const QRCH=900;
async function showQrSave(){const p=await packSave(),id=Math.random().toString(36).slice(2,6),n=Math.ceil(p.length/QRCH),parts=[...Array(n)].map((_,i)=>`CC6:${i+1}/${n}:${id}:`+p.slice(i*QRCH,(i+1)*QRCH));
 let k=0,timer=0;await modal(`<h2>Send this campaign by QR</h2><p>On the other device, open <b>Load game → Scan a save QR</b> and point the camera at this screen. ${n>1?`The save needs <b>${n}</b> codes; they cycle automatically, so keep the camera steady until every code has been read.`:''}</p><div class="qrbox"><canvas id="qrc"></canvas><div id="qrn"></div></div><p class="hint">Turn your screen brightness up. Scanning needs Chrome (or another browser that can read QR codes) on the receiving device.</p>`,[{t:'Done',v:0}],{onOpen:box=>{const show=()=>{if(!box.isConnected||$('#modal').hidden){clearInterval(timer);return}const c=qrCanvas(parts[k],5),t=box.querySelector('#qrc');if(c&&t){t.width=c.width;t.height=c.height;t.getContext('2d').drawImage(c,0,0)}const nn=box.querySelector('#qrn');if(nn)nn.textContent=`Code ${k+1} of ${n}`;k=(k+1)%n};show();if(n>1)timer=setInterval(show,650)}});clearInterval(timer)}
async function scanQrSave(){if(!('BarcodeDetector' in window)||!navigator.mediaDevices){await modal('<h2>QR scanning not available</h2><p>This browser cannot read QR codes. Open the game in Chrome on this device to scan, or move the campaign with a save code instead (Save → Copy save code, then Load a save code).</p>',[{t:'OK',v:0}]);return}
 let stream=null,stop=false;const got={};let total=0,id=null;
 const v=await modal(`<h2>Scan a save QR</h2><video id="qrv" playsinline muted style="width:100%;max-height:50vh;background:#000;border-radius:8px"></video><div class="meter" style="margin-top:8px"><i id="qrp" style="width:0%"></i></div><p class="hint" id="qrs">Point the camera at the QR codes on the other device.</p>`,[{t:'Cancel',v:0,cls:'ghost'}],{onOpen:async(box,done)=>{try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});const vid=box.querySelector('#qrv');vid.srcObject=stream;await vid.play();const det=new BarcodeDetector({formats:['qr_code']});
   const loop=async()=>{if(stop||!box.isConnected)return;try{for(const c of await det.detect(vid)){const m=/^CC6:(\d+)\/(\d+):(\w+):(.*)$/s.exec(c.rawValue);if(!m)continue;if(id&&m[3]!==id)continue;id=m[3];total=+m[2];got[+m[1]]=m[4]}}catch(e){}
    const have=Object.keys(got).length;if(total){box.querySelector('#qrp').style.width=(have/total*100)+'%';box.querySelector('#qrs').textContent=`Read ${have} of ${total} codes…`}
    if(total&&have>=total){done('ok');return}setTimeout(loop,120)};loop()}catch(e){box.querySelector('#qrs').textContent='Could not open the camera: '+(e.message||e)}}});
 stop=true;if(stream)stream.getTracks().forEach(t=>t.stop());if(v!=='ok')return;
 try{const payload=[...Array(total)].map((_,i)=>got[i+1]).join(''),g=await unpackSave(payload);if(!g.p||g.p.length!==PD.length)throw new Error('map');G=g;migrate();enterCamp();save();toast('Campaign loaded from QR.')}catch(e){await modal('<h2>Could not load</h2><p>The codes were read but the save could not be opened. Try again.</p>',[{t:'OK',v:0}])}}

}
