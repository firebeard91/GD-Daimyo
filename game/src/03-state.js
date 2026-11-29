/* ================= STATE & CORE RULES ================= */
let G=null,ADJ=[],COAST=[],SEAD=[],EDGE={},PT=[],grid,nb,tex,cdist;
const isHuman=f=>!!G&&G.humans.includes(f);
const hostileAlways=f=>f==='reb'||f==='wak'||f==='ain';
const atWar=(a,b)=>a!==b&&(a==='pap'||b==='pap'?!!G.war[wk(a,b)]:(hostileAlways(a)||hostileAlways(b)||!!G.war[wk(a,b)]));
const realms=()=>G.order.filter(f=>G.fac[f]&&G.fac[f].alive);
const umen=t=>Math.max(4,Math.round(U[t].men*(G?G.scale:1)));
const mu=(t,f=1,m=0)=>({t,n:Math.max(1,Math.round(umen(t)*f)),xp:0,...(m?{m:1}:{})});
const owned=f=>G.p.filter(p=>p.o===f);
const armiesAt=(pid,f)=>G.armies.filter(a=>a.p===pid&&(!f||a.f===f));
const genOf=a=>a&&a.gid?G.chars.find(c=>c.id===a.gid&&c.alive)||null:null;
const has=(c,k)=>!!c&&(c.perks.includes(k)||(c.ret||[]).includes(k));
const charName=c=>(c.fam?`${FAC[c.f].dyn} ${c.first}`:`${c.sur} ${c.first}`).trim();
const capOf=f=>{if(!G.fac[f])return null;const c=G.p[G.fac[f].cap];return c&&c.o===f?c:owned(f).sort((a,b)=>b.pop-a.pop)[0]};
const partners=f=>realms().filter(o=>o!==f&&G.trade[wk(f,o)]&&!(G.raids&&G.raids[wk(f,o)]));
const isAlly=(a,b)=>a!==b&&!!G.ally[wk(a,b)];
const overlord=f=>G.vassal[f]||null;
const hasAccess=(f,o)=>o===f||isAlly(f,o)||G.access[f+'>'+o]||overlord(f)===o||overlord(o)===f;
const ucls=t=>{const d=U[t];return d.c==='inf'?'inf':(d.c==='rng'||d.c==='art')?'rng':'cav'};
const relOf=f=>(G.fac[f]&&G.fac[f].rel)||FAC[f].rel;
const terr=pid=>PT[pid]||'plains';
function log(t,c='',to){G.log.unshift({t:`${MONTHS[G.month||0].slice(0,3)} ${G.year}: ${t}`,c});G.log.length=Math.min(G.log.length,80);for(const h of G.humans)if(!to||to.includes(h))(G.summary[h]=G.summary[h]||[]).push({t,c})}
function hops(from){const d=new Array(G.p.length).fill(99);if(from==null)return d;d[from]=0;const q=[from];while(q.length){const i=q.shift();for(const j of ADJ[i])if(d[j]>d[i]+1){d[j]=d[i]+1;q.push(j)}}return d}
const tier=p=>{let t=0;TIERS.forEach((x,i)=>{if(p.pop>=x.pop)t=i});return t};
const tierName=p=>TIERS[tier(p)][p.type==='castle'?'c':'n'];
function maxLvl(p,k){let m=TIERS[tier(p)].max;if(k==='walls'&&p.type==='castle')m=3;const b=BLD[k];const lim=p.type==='city'?b.cityMax:b.castleMax;if(lim!=null)m=Math.min(m,lim);if(k==='port'&&!COAST[p.id])m=0;return m}
function governor(p){let best=null;for(const a of armiesAt(p.id,p.o)){const g=genOf(a);if(g&&(!best||g.mgmt>best.mgmt))best=g}return best}
function relShare(p,f){return p.rel[relOf(f)]||0}
function order(p){if(p.o==='reb')return 50;const f=p.o,cap=capOf(f);let o=62+8*p.b.church+(cap===p?15:0)+Math.min(12,p.gar.length*3)+(p.type==='castle'?6:0);
 const ar=armiesAt(p.id,f);if(ar.length)o+=8;const g=governor(p);if(g){if(has(g,'just'))o+=15;if(has(g,'brutal'))o-=10;if(has(g,'merciful'))o+=6;if(has(g,'cruel'))o-=5;o+=g.mgmt}
 o-=Math.min(30,(cap?hops(cap.id)[p.id]:5)*3.5);o+=TAX[G.fac[f].tax].o;o-=Math.ceil(p.conq/2)*8;if(G.plague||p.pl>0)o-=12;if(p.incite)o-=25;if(p.siege)o-=10;o-=Math.max(0,owned(f).length-14)*1.2;
 o-=(100-relShare(p,f))*.3;o-=p.her*.6;if(p.moodT>0)o+=p.mood||0;if(G.fac[f].excom&&p.rel.cat>40)o-=15;if(tier(p)>=2)o-=4*(tier(p)-1);if(G.fac[f].noLine)o-=10;o+=fx(f,'order');
 return clamp(Math.round(o),0,100)}
const orderMult=o=>o<30?.5:o<50?.8:1;
function govMult(p){const g=governor(p);if(!g)return 1;return 1+.03*g.mgmt+(has(g,'admin')?.12:0)-(has(g,'corrupt')?.15:0)+(has(g,'banker')?.06:0)}
function pinc(p){if(p.o==='reb'||p.siege)return 0;const base=(p.w*.6+p.pop/90)*.62*(1+.25*p.b.market)*TAX[G.fac[p.o].tax].m*(p.type==='castle'?.6:1)+12*p.b.farm+(p.blockade?0:15*p.b.port);
 return Math.round(base*fx(p.o,'tax',1)*orderMult(order(p))*(G.plague>0||p.pl>0?.7:1)*govMult(p)*(tier(p)>=3?1.1:1)*season().inc)}
function ptrade(p){if(p.o==='reb'||p.siege)return 0;const nw=G.fac[p.o].nw&&COAST[p.id]&&p.b.port&&PDX[p.id][1]<132.2?25*p.b.port:0;return Math.round(fx(p.o,'trade',1)*(RES[p.res][1]*(p.res==='silver'?fx(p.o,'silver',1):1)*(.5+.35*Math.min(partners(p.o).length,4)+(COAST[p.id]&&!p.blockade?.25*p.b.port:0))+nw)*(p.blockade?.5:1))}
function merchInc(f){return G.agents.filter(a=>a.f===f&&a.t==='merchant').reduce((s,a)=>{const q=G.p[a.p];return s+((q.o!=='reb'&&(q.o===f||!atWar(f,q.o)))?Math.round(RES[q.res][1]*(1.2+.3*a.lvl)):0)},0)}
function armyUp(a){const g=genOf(a);return a.u.reduce((t,u)=>t+U[u.t].up*(u.m?1.6:1),0)*.7*(has(g,'quarter')?.8:1)*(has(g,'quarterR')?.9:1)*(a.crus?.5:1)}
function upkeep(f){return Math.round(G.armies.filter(a=>a.f===f).reduce((s,a)=>s+armyUp(a),0)+G.agents.filter(a=>a.f===f).length*30+G.fleets.filter(x=>x.f===f).reduce((s,x)=>s+x.s.reduce((t,sh)=>t+SHIP[sh.t].up,0),0))}
function tribute(f){let t=0;for(const [v,o] of Object.entries(G.vassal)){if(o===f)t+=Math.round(Math.max(0,G.fac[v].lastInc||0)*.2);if(v===f)t-=Math.round(Math.max(0,G.fac[f].lastInc||0)*.2)}return t}
function incomeParts(f){const ps=owned(f),m=isHuman(f)?1:DIFF[G.diff].gold,yk=G.fac[f]&&G.fac[f].yoke>G.turn?.8:1;return{tax:Math.round(ps.reduce((s,p)=>s+pinc(p),0)*m*yk),trade:Math.round((ps.reduce((s,p)=>s+ptrade(p),0)+merchInc(f)+((G.fac[f]&&G.fac[f].spice)||0))*m*yk),trib:tribute(f),up:upkeep(f),crown:crownInc(f)}}
function crownInc(f){const ps=owned(f);if(!ps.length||f==='reb'||FAC[f].ev)return 0;const t=ps.reduce((s,p)=>s+pinc(p),0);return Math.round(clamp(420-t*.6,100,350))}
const net=f=>{const i=incomeParts(f);return i.tax+i.trade+i.trib+i.crown-i.up};
const ustr=u=>{const d=U[u.t];return(d.gen?350:d.cost)*u.n/umen(u.t)*(1+.12*u.xp)};
function genBonus(a){const g=genOf(a);if(!g)return 1;let b=1+.05*g.stars;for(const k of g.perks){const m=PERK[k]&&PERK[k].m;if(!m)continue;if(m.atk)b+=.03*m.atk;if(m.def)b+=.03*m.def;if(m.mor)b+=.004*m.mor;if(m.chg)b+=.01*m.chg}return b*(a.crus?1.06:1)}
const astr=a=>a.u.reduce((s,u)=>s+ustr(u),0)*genBonus(a);
const eqOf=q=>q&&q.siege&&q.siege.eq||{lad:0,ram:0,cat:0,tower:0};
const eqLevel=q=>{const e=eqOf(q);return Math.min(3,(e.lad?1:0)+(e.ram?1:0)+(e.tower?1:0)+(e.cat?1:0))};
const season=()=>SEASON[seasonOf(G.month||0)];
const wallsOf=p=>Math.max(0,p.b.walls-(p.sabo?1:0));
const wallM=(p,att,eq=0)=>1+.25*wallsOf(p)*(att&&att.some(u=>U[u.t].wall)?.45:1)*(1-.22*eq)*(eq===0&&wallsOf(p)>0?1.6:1);
const pdef=(p,att,eq)=>(p.gar.reduce((s,u)=>s+ustr(u),0)+armiesAt(p.id,p.o).reduce((s,a)=>s+astr(a),0))*(p.b.walls?wallM(p,att,eq):1);
const fstr=f=>G.armies.filter(a=>a.f===f).reduce((s,a)=>s+astr(a),0)+owned(f).length*150;
const isFront=(f,id)=>ADJ[id].some(i=>G.p[i].o!==f&&atWar(f,G.p[i].o));
function avail(f,p){if(FAC[f].ev)return EVREC[f]||[];const no=FAC[f].no||[];return Object.keys(U).filter(t=>{const d=U[t];if(d.gen||d.merc||d.tier>9||no.includes(t))return false;if(d.castle&&p.type!=='castle')return false;if(d.city&&p.type!=='city')return false;return d.tier<=(d.c==='cav'?p.b.stables:p.b.barracks)&&(!d.yr||G.year>=d.yr)&&(!d.fac||d.fac===f)})}
function poolCap(p,t){const d=U[t],lv=d.c==='cav'?p.b.stables:p.b.barracks,tr=d.tier>9?0:d.tier;return Math.max(1,Math.round((1+Math.max(0,lv-tr))*(p.type==='castle'&&!d.city?1.5:1)*(d.city&&p.type==='city'?1.5:1)))}
function poolRate(p,t){const d=U[t],lv=d.c==='cav'?p.b.stables:p.b.barracks,tr=d.tier>9?0:d.tier;return .3*(1+.3*Math.max(0,lv-tr))*(p.type==='castle'?1.3:1)*fx(p.o,'pool',1)}
const maxMp=a=>Math.round(((a.u.length&&a.u.every(u=>U[u.t].c==='cav')?13:10)+(has(genOf(a),'logist')?3:0)+(has(genOf(a),'scoutR')?2:0)-(has(genOf(a),'slow')?3:0)+(a.crus?3:0))*season().mp);
function resetMp(a){a.mp=Math.max(4,maxMp(a))}
function garTpl(p){if(p.o==='pap')return PAPGAR.slice();const tr=tier(p),t=[...[['militia','militia'],['militia','militia','spear'],['militia','spear','spear','archer'],['militia','spear','spear','archer','archer','spear']][tr]];
 if(p.b.walls>=1)t.push('spear');if(p.b.walls>=2)t.push('xbow');if(p.b.walls>=3)t.push('xbow','maa');
 if(p.b.barracks>=1)t.push('spear');if(p.b.barracks>=2)t.push('maa');if(p.b.barracks>=3)t.push(G.year>=1549?'handgun':'xbow');
 if(p.b.stables>=2)t.push('sergeant');if(p.b.stables>=3)t.push('knight');
 const gq=p.b.guard||0;if(gq>=1)t.push('spear','archer');if(gq>=2)t.push('maa','xbow');if(gq>=3)t.push('maa','xbow');
 if(p.type==='castle')t.push('spear','xbow');if(p.o!=='reb'&&capOf(p.o)===p)t.push('maa');
 if(p.o==='reb'){t.push('spear','archer','spear','maa','archer','spear');for(let i=0;i<Math.floor(p.w/35);i++)t.push(['maa','archer','spear','sergeant'][i%4])}return t.slice(0,18)}
function garMissing(p){const need={},have={};for(const t of garTpl(p))need[t]=(need[t]||0)+1;for(const u of p.gar)have[u.t]=(have[u.t]||0)+1;for(const t in need)if((have[t]||0)<need[t])return t;return null}
function regionOf(pid){const d=PDX[pid];return d?d[11]:null}

/* ---------- characters ---------- */
function genPerks(){const good=Object.keys(PERK).filter(k=>!PERK[k].bad&&!PERK[k].tr),bad=Object.keys(PERK).filter(k=>PERK[k].bad&&!PERK[k].tr);const s=new Set([pick(good)]);if(R()<.5)s.add(pick(good));if(R()<.2)s.add(pick(good));if(R()<.25)s.add(pick(bad));return[...s]}
function newChar(f,o={}){const male=o.male!==false;const c={id:G.nid++,f,first:o.first||pick(male?FAC[f].lord:FAC[f].lady),sur:o.sur||'',fam:!!o.fam,male,age:o.age??30,role:o.role||'',perks:male?(o.perks||genPerks()):[],ret:o.ret||[],stars:1,xp:0,alive:true,sp:o.sp||null,par:o.par??null,born:G.year-(o.age??30),died:null,loyal:o.loyal??(o.fam?10:5+Math.floor(R()*4)),mgmt:o.mgmt??Math.floor(R()*5),gov:0,pseed:o.pseed??Math.floor(R()*4e9)};G.chars.push(c);return c}
function candidate(f,pid){return{f,first:pick(GIVEN),sur:pick(FAC[f].sur||FAC.reb.sur),age:22+Math.floor(R()*25),perks:genPerks(),loyal:5+Math.floor(R()*4),mgmt:Math.floor(R()*5),role:'cmd',male:true,pseed:Math.floor(R()*4e9)}}
function newArmy(f,pid,units,gid){const a={id:G.nid++,f,p:pid,u:[...(gid?[mu('general')]:[]),...units],gid:gid||null,mp:0,crus:false};G.armies.push(a);return a}
function commanding(c){return G.armies.find(a=>a.gid===c.id)}
function idleFamily(f){return G.chars.filter(c=>c.f===f&&c.alive&&c.fam&&c.male&&c.age>=16&&!commanding(c))}
function addTrait(c,k,ch=1){if(!c||!c.alive||c.perks.includes(k)||R()>ch)return;if(k==='merciful')c.perks=c.perks.filter(x=>x!=='cruel');if(k==='cruel')c.perks=c.perks.filter(x=>x!=='merciful');if(k==='brave')c.perks=c.perks.filter(x=>x!=='coward');if(k==='coward')c.perks=c.perks.filter(x=>x!=='brave');c.perks.push(k);if(isHuman(c.f))log(`${charName(c)} is now known as ${PERK[k].n}.`,PERK[k].bad?'war':'good',[c.f])}
function addRet(c,ch=1){if(!c||!c.alive||(c.ret||[]).length>=4||R()>ch)return;const k=pick(Object.keys(RET).filter(x=>!c.ret.includes(x)));if(!k)return;c.ret.push(k);if(k==='bodyguard')c.loyal=Math.min(10,c.loyal+2);if(isHuman(c.f))log(`${charName(c)} gains a retainer: ${RET[k].n}.`,'good',[c.f])}
function die(c,why){if(!c||!c.alive)return;c.alive=false;c.died=G.year;const a=commanding(c);if(a)a.gid=null;
 if(isHuman(c.f)||c.role==='king')log(`${charName(c)} ${why}.`,isHuman(c.f)?'war':'');if(c.role==='king')succession(c.f)}
function succession(f){const fam=G.chars.filter(c=>c.f===f&&c.alive&&c.fam&&c.male&&c.role!=='king').sort((a,b)=>b.age-a.age);
 const old=G.chars.find(c=>c.f===f&&c.role==='king');if(old)old.role='';
 let k=fam.find(c=>c.role==='heir')||fam[0];G.fac[f].noLine=0;
 if(!k&&G.fac[f].alive&&tryInherit(f))return;
 if(!k){k=newChar(f,{fam:true,age:32,role:'king',sp:pick(FAC[f].lady)});if(G.fac[f].alive){G.fac[f].noLine=4;log(`The main line of the ${FAC[f].dyn} has died out; a distant kinsman is adopted as head of the clan amid unrest.`,isHuman(f)?'war':'')}}
 k.role='king';if(G.fac[f].alive&&isHuman(f))log(`${charName(k)} becomes head of the ${FAC[f].name}.`,'good',[f]);updRoles(f)}
function updRoles(f){const k=G.chars.find(c=>c.f===f&&c.role==='king'&&c.alive);G.chars.forEach(c=>{if(c.f===f&&c.role==='heir')c.role=''});
 const fam=G.chars.filter(c=>c.f===f&&c.alive&&c.fam&&c.male&&c!==k).sort((a,b)=>((b.par===k?.id)-(a.par===k?.id))||b.age-a.age);if(fam[0])fam[0].role='heir'}
function gainXp(c){if(!c)return;c.xp++;const ns=Math.min(5,1+Math.floor(c.xp/2));if(ns>c.stars){c.stars=ns;if(R()<.45){const good=Object.keys(PERK).filter(k=>!PERK[k].bad&&!PERK[k].tr&&!c.perks.includes(k));if(good.length){const k=pick(good);c.perks.push(k);if(isHuman(c.f))log(`${charName(c)} has learned: ${PERK[k].n}.`,'good',[c.f])}}}}

