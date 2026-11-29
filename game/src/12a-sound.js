/* ================= SOUND & MUSIC (synthesised) ================= */
const AU=(()=>{let ctx=null,master=null,sfxG=null,musG=null,noiseBuf=null,musicT=null,inBattle=false,lastS={};
 function init(){if(ctx)return;try{ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.connect(ctx.destination);sfxG=ctx.createGain();musG=ctx.createGain();sfxG.connect(master);musG.connect(master);
  noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;apply();music()}catch(e){ctx=null}}
 function apply(){if(!ctx)return;master.gain.value=SET.vol;sfxG.gain.value=SET.sfx?1:0;musG.gain.value=SET.music?.32:0}
 const now=()=>ctx.currentTime;
 function pan(x){if(!ctx||!B||x==null)return null;const p=ctx.createStereoPanner?ctx.createStereoPanner():null;if(p){const sx=(x-cam.x)*cam.z/cam.vw;p.pan.value=clamp(sx*2-1,-1,1)}return p}
 function vol(x,y){if(x==null||!B)return 1;const sx=(x-cam.x)*cam.z,sy=(y-cam.y)*cam.z,out=sx<-50||sy<-50||sx>cam.vw+50||sy>cam.vh+50;return(out?.35:1)*clamp(cam.z/cam.fz,.6,1.4)}
 function noise(dur,f1,f2,g,t0=0,q=1,type='bandpass',x,y){const s=ctx.createBufferSource();s.buffer=noiseBuf;s.playbackRate.value=.8+Math.random()*.4;const fl=ctx.createBiquadFilter();fl.type=type;fl.Q.value=q;fl.frequency.setValueAtTime(f1,now()+t0);fl.frequency.exponentialRampToValueAtTime(Math.max(30,f2),now()+t0+dur);
  const gn=ctx.createGain();gn.gain.setValueAtTime(0,now()+t0);gn.gain.linearRampToValueAtTime(g*vol(x,y),now()+t0+Math.min(.02,dur/4));gn.gain.exponentialRampToValueAtTime(.001,now()+t0+dur);const p=pan(x);s.connect(fl);fl.connect(gn);if(p){gn.connect(p);p.connect(sfxG)}else gn.connect(sfxG);s.start(now()+t0,Math.random());s.stop(now()+t0+dur+.05)}
 function tone(f,dur,g,type='sine',t0=0,f2,dest){const o=ctx.createOscillator(),gn=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,now()+t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,now()+t0+dur);gn.gain.setValueAtTime(0,now()+t0);gn.gain.linearRampToValueAtTime(g,now()+t0+.015);gn.gain.exponentialRampToValueAtTime(.001,now()+t0+dur);o.connect(gn);gn.connect(dest||sfxG);o.start(now()+t0);o.stop(now()+t0+dur+.05)}
 function sfx(k,x,y){if(!ctx||!SET.sfx)return;const t=performance.now();if(lastS[k]&&t-lastS[k]<({clash:60,volley:120,gun:150,boom:200,charge:300,march:400,ram:250}[k]||40))return;lastS[k]=t;
  switch(k){case'click':tone(1400,.05,.08,'square');break;case'order':tone(700,.06,.06,'triangle');tone(1050,.07,.05,'triangle',.05);break;case'build':noise(.15,800,300,.25,0,2);noise(.15,800,300,.2,.18,2);break;
   case'clash':for(let i=0;i<3;i++){const tt=Math.random()*.12;noise(.09,3000+Math.random()*2000,1500,.18,tt,6,'bandpass',x,y);if(Math.random()<.5)tone(1800+Math.random()*1800,.12,.025*vol(x,y),'triangle',tt)}break;
   case'volley':noise(.7,4000,500,.16,0,1.2,'bandpass',x,y);break;case'gun':noise(.4,1800,120,.5,0,.8,'lowpass',x,y);noise(.8,600,80,.25,.05,.7,'lowpass',x,y);break;
   case'boom':noise(1.1,900,40,.7,0,.6,'lowpass',x,y);tone(55,.6,.35*vol(x,y),'sine',0,30);break;case'ram':noise(.3,300,60,.6,0,.8,'lowpass',x,y);tone(70,.25,.25,'sine');break;
   case'charge':for(let i=0;i<10;i++)noise(.08,220,90,.25,i*.07,1.4,'lowpass',x,y);break;case'march':for(let i=0;i<4;i++)noise(.1,180,80,.18,i*.18,1.2,'lowpass');break;
   case'horn':{const g=ctx.createGain();g.gain.value=.12;const fl=ctx.createBiquadFilter();fl.type='lowpass';fl.frequency.value=1200;g.connect(fl);fl.connect(sfxG);tone(220,.6,.6,'sawtooth',0,null,g);tone(330,.9,.6,'sawtooth',.55,null,g);break}
   case'cry':for(let i=0;i<5;i++)noise(.8,500+i*80,350,.12,i*.04,3,'bandpass');break;case'cheer':for(let i=0;i<6;i++)noise(1.2,700+Math.random()*500,500,.1,i*.08,2.5);break;case'cheerS':noise(.9,800,500,.06,0,2.5);break}}
 function ambient(b){if(!ctx||!SET.sfx||b.phase!=='battle'||b.paused)return;const eng=b.units.filter(u=>u.foe&&onField(u));const n=Math.min(6,eng.length);for(let i=0;i<n;i++){const u=eng[Math.floor(Math.random()*eng.length)];if(Math.random()<.6)setTimeout(()=>sfx('clash',u.x,u.y),Math.random()*240)}}
 const SC=[0,2,3,5,7,9,10,12];
 function music(){if(!ctx)return;clearTimeout(musicT);const bpm=inBattle?112:74,beat=60/bpm,root=inBattle?146.8:196;let step=0,deg=0;
  const play=()=>{if(!ctx)return;if(SET.music){const t0=0;if(step%8===0){tone(root/2,beat*8,.07,'triangle',t0,null,musG);tone(root*.75,beat*8,.04,'triangle',t0,null,musG)}
    if(Math.random()<.8){deg=clamp(deg+Math.floor(Math.random()*5)-2,0,SC.length-1);const f=root*Math.pow(2,SC[deg]/12)*(Math.random()<.2?2:1);tone(f,beat*(Math.random()<.3?2:1),.08,'triangle',t0,null,musG);tone(f*2,beat*.5,.015,'sine',t0,null,musG)}
    if(inBattle&&step%2===0){const s=ctx.createBufferSource();s.buffer=noiseBuf;const fl=ctx.createBiquadFilter();fl.type='lowpass';fl.frequency.value=140;const g=ctx.createGain();g.gain.setValueAtTime(.25,now());g.gain.exponentialRampToValueAtTime(.001,now()+.25);s.connect(fl);fl.connect(g);g.connect(musG);s.start();s.stop(now()+.3)}}
   step++;musicT=setTimeout(play,beat*1000)};play()}
 function battle(on){if(inBattle===on)return;inBattle=on;if(ctx)music()}
 window.addEventListener('pointerdown',init,{once:false,capture:true});window.addEventListener('keydown',init,{capture:true});
 return{sfx,ambient,battle,apply,init}})();

