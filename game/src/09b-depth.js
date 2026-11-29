/* ================= GAMEPLAY DEPTH (v6) ================= */
/* ---- named independent lords (the local house that holds an unclaimed province or rises against its lord) ---- */
const REBN={Sakai:'Egōshū merchant council',Kawachi:'Hatakeyama',Yamato:'Tsutsui',Kii:'Saika and Negoro leagues',Kumano:'Kumano shrine lords',Iga:'Iga league',Kannonji:'Rokkaku',Odani:'Azai',Tamba:'Hatano',Tango:'Isshiki',Wakasa:'Wakasa Takeda',
 Ise:'Kitabatake',Shima:'Kuki sea-lords',Kazusa:'Satomi',Shimōsa:'Chiba',Koga:'Koga kubō',Hitachi:'Satake',Mito:'Edo of Hitachi',Mino:'Saitō',Hida:'Anegakōji',Kiso:'Kiso',Kaizu:'Murakami',Kōzuke:'Nagano',Numata:'Numata',Shimotsuke:'Utsunomiya',Nasu:'Nasu',
 Aizu:'Ashina',Shirakawa:'Shirakawa Yūki',Iwaki:'Iwaki',Sōma:'Sōma',Nihonmatsu:'Nihonmatsu Hatakeyama',Natori:'Kokubun',Ōsaki:'Ōsaki',Kasai:'Kasai',Hienuki:'Hienuki',Sannohe:'Nanbu',Tsugaru:'Ōura',Yamagata:'Mogami',Shōnai:'Mutō',Akita:'Andō',Yokote:'Onodera',
 Sado:'Honma',Etchū:'Jinbō',Noto:'Noto Hatakeyama',Tajima:'Yamana',Inaba:'Inaba Yamana',Iwami:'Ōuchi retainers',Tsuwano:'Yoshimi',Oki:'Oki',Himeji:'Kodera',Miki:'Bessho',Bizen:'Urakami',Bitchū:'Mimura',Suō:'Ōuchi',Nagato:'Ōuchi',
 Iyo:'Kōno',Uwajima:'Saionji',Nakamura:'Tosa Ichijō',Muroto:'Aki of Tosa',Motoyama:'Motoyama',Hakata:'Hakata merchants',Akizuki:'Akizuki',Buzen:'Ōuchi retainers',Saga:'Ryūzōji',Hirado:'Matsura',Ōmura:'Ōmura',Shimabara:'Arima',Kumamoto:'Kikuchi',Aso:'Aso shrine lords',
 Hitoyoshi:'Sagara',Hyūga:'Itō',Nobeoka:'Tsuchimochi',Obi:'Obi Shimazu',Kimotsuki:'Kimotsuki',Tsushima:'Sō',Iki:'Hata of Iki',Gotō:'Uku',Matsumae:'Kakizaki',Hakodate:'Wajin traders',Oshamambe:'Ainu kotan',Iburi:'Ainu kotan',Ishikari:'Ainu kotan',Hidaka:'Ainu kotan',Tokachi:'Ainu kotan',Kyoto:'Kyoto machishū'};
const REBR={kanto:'Kantō warrior bands',tohoku:'Ōu lords',kinai:'Kinai warrior bands',kii:'Kii leagues',iga:'Iga league',hokuriku:'Ikkō believers',chubu:'mountain lords',seto:'Inland Sea lords',kyushu:'Kyushu warrior bands',ezo:'Ainu kotan'};
function rebName(p){return REBN[p.name]||REBR[(PDX[p.id]||[])[11]]||'independent lords'}
function ownerName(p){return p.o==='reb'?`the ${rebName(p)} (independent)`:FAC[p.o].name}

/* ---- local plague ---- */
function infect(p,dur){if(p.pl>0||(p.plImm||0)>G.turn)return false;p.pl=dur||5+Math.floor(R()*4);return true}
function seedPlague(names,dur){let n=0;for(const nm of names){const p=G.p.find(q=>q.name===nm);if(p&&infect(p,dur))n++}return n}
function plagueRound(){const now=G.p.filter(p=>p.pl>0);if(!now.length&&!G.armies.some(a=>a.pl))return;const spread=G.plSpread||.11,hit=[];
 for(const p of now){p.pop=Math.round(p.pop*.96);p.gar.forEach(u=>u.n=Math.max(1,Math.round(u.n*.96)));for(const a of armiesAt(p.id)){a.u.forEach(u=>u.n=Math.max(1,Math.round(u.n*.95)));a.pl=3}
  for(const j of ADJ[p.id])if(R()<spread*(G.p[j].b.port&&p.b.port?1.4:1))hit.push(G.p[j]);
  p.pl--;if(p.pl<=0){p.pl=0;p.plImm=G.turn+30;if(isHuman(p.o))log(`The epidemic in ${p.name} has passed.`,'good',[p.o])}}
 for(const a of G.armies)if(a.pl){if(R()<.4)hit.push(G.p[a.p]);a.pl--}
 for(const q of hit)if(infect(q)&&isHuman(q.o))log(`Smallpox breaks out in ${q.name}!`,'war',[q.o]);
 if(!G.p.some(p=>p.pl>0))G.plSpread=.11}

/* ---- trade routes (visible, raidable) ---- */
function routePath(f,o){const A=capOf(f),Bc=capOf(o);if(!A||!Bc)return null;const prev=new Map([[A.id,-1]]),q=[A.id];while(q.length){const c=q.shift();if(c===Bc.id)break;for(const j of ADJ[c])if(!prev.has(j)){prev.set(j,c);q.push(j)}}if(!prev.has(Bc.id))return null;const p=[];let c=Bc.id;while(c!==-1){p.unshift(c);c=prev.get(c)}return p}
function routeOf(f,o){G.routes=G.routes||{};const k=wk(f,o),r=G.routes[k];if(r&&r.turn===G.turn)return r.path;const path=routePath(f,o);G.routes[k]={path,turn:G.turn};return path}
function raidersOn(path,f,o){if(!path)return[];const out=new Set();for(const id of path.slice(1,-1))for(const a of armiesAt(id))if(a.f!==f&&a.f!==o&&(atWar(a.f,f)||atWar(a.f,o)))out.add(a.f);return[...out]}
function tradeRound(){G.raids={};for(const k of Object.keys(G.trade)){if(!G.trade[k])continue;const [f,o]=k.split('|');if(!G.fac[f]||!G.fac[o]||!G.fac[f].alive||!G.fac[o].alive)continue;const path=routeOf(f,o),rs=raidersOn(path,f,o);
  if(rs.length){G.raids[k]=rs;for(const r of rs){if(r!=='reb'&&G.gold[r]!=null)G.gold[r]+=40;if(isHuman(r))log(`Your army raids the ${FAC[f].name}–${FAC[o].name} trade road: +40 gold.`,'good',[r])}
   for(const x of [f,o])if(isHuman(x))log(`Raiders cut your trade road with ${FAC[x===f?o:f].name}! Trade income from it is lost until they are driven off.`,'war',[x])}}}
const raided=(f,o)=>!!(G.raids&&G.raids[wk(f,o)]);
function routesSvg(f){let s='';const keys=Object.keys(G.trade).filter(k=>G.trade[k]);for(const k of keys){const [a,b]=k.split('|');if(!G.fac[a]||!G.fac[b]||!G.fac[a].alive||!G.fac[b].alive)continue;const mine=a===f||b===f;if(!mine&&MAPMODE!=='trade')continue;
  const path=routeOf(a,b);if(!path||path.length<2)continue;const pts=path.map(i=>G.p[i]),d='M'+pts.map(p=>p.x+' '+p.y).join('L'),rd=raided(a,b);
  s+=`<path d="${d}" fill="none" stroke="${rd?'#c8392b':'#f2c84b'}" stroke-width="${mine?2.6:1.6}" stroke-dasharray="${rd?'3 5':'8 6'}" opacity="${mine?.9:.55}" pointer-events="none"/>`;
  if(!rd&&mine)s+=`<circle r="3.6" fill="#f2c84b" stroke="#2b2115" pointer-events="none"><animateMotion dur="${4+path.length*1.2}s" repeatCount="indefinite" path="${d}"/></circle>`;
  if(rd){const m=pts[Math.floor(pts.length/2)];s+=`<text x="${m.x}" y="${m.y-26}" text-anchor="middle" font-size="16" pointer-events="none">⚔</text>`}}
 return s}
function provTrade(p){if(p.o==='reb'||p.o==='pap')return 0;return ptrade(p)}

/* ---- the shogunate: the shogun, court influence, succession, mediation of wars ---- */
// (internally still the C&C "papacy": G.papacy.pope is the reigning Ashikaga shogun, cardinals() is court influence)
const POPEN=['Yoshiaki','Yoshihide','Yoshitane','Yoshiharu','Yoshizumi','Yoshikiyo','Yoshitsuna','Yoshitaka','Yoshikatsu','Yoshimitsu','Yoshinori','Yoshihisa','Yoshiuji','Yoshiyasu','Yoshinaga'];
const ordn=n=>n+(n%100>=11&&n%100<=13?'th':['th','st','nd','rd'][n%10]||'th');
function papacy(){if(!G.papacy){G.papacy={pope:{n:'Ashikaga Yoshiteru',age:14,f:'pap',no:13},num:{},cards:{},no:13}}return G.papacy}
function cardinals(f){if(f==='pap')return 6;const F=G.fac[f];if(!F||!F.alive||relOf(f)!=='cat'||F.stand==null||F.excom)return 0;return Math.max(0,Math.floor(owned(f).reduce((s,p)=>s+p.b.church,0)/5+F.stand/30))}
async function papalElection(){const P=papacy(),cats=realms().filter(f=>relOf(f)==='cat'&&cardinals(f)>0);const cand=['pap',...cats.sort((a,b)=>cardinals(b)-cardinals(a)).slice(0,3)];const w={};for(const c of cand)w[c]=cardinals(c)*(c==='pap'?1.4:1);
 const hs=G.humans.filter(h=>G.fac[h].alive&&relOf(h)==='cat'&&!G.fac[h].excom);
 for(const h of hs){const cost=Math.max(300,Math.round(cardinals(h)*120));const v=await modal(`<h2>${shield('pap',30)} The shogun is dead</h2><p>${esc(P.pope.n)}, ${ordn(P.pope.no||13)} Ashikaga shogun, has died at ${P.pope.age}. The great houses each put forward an Ashikaga kinsman for the office. Your clan has <b>${cardinals(h)}</b> point${cardinals(h)===1?'':'s'} of court influence.</p><div class="kv">${cand.map(c=>`<span>${c==='pap'?'The Ashikaga elders’ choice':'The '+esc(FAC[c].name)+'’s candidate'}</span><b>${cardinals(c)} influence</b>`).join('')}</div><p class="hint">Spend gold on gifts to the court to back a candidate. A shogun who owes you his office raises your court standing greatly.</p>`,
   [{t:'Stay out of it',v:null,cls:'ghost'},...cand.map(c=>({t:`Back ${c==='pap'?'the elders’ choice':'the '+FAC[c].name} (${cost})`,v:c}))]);
  if(v&&G.gold[h]>=cost){G.gold[h]-=cost;w[v]=(w[v]||0)+Math.max(3,cardinals(h)*1.5)}}
 let tot=Object.values(w).reduce((s,x)=>s+x,0),r=R()*tot,win='pap';for(const c of cand){r-=w[c];if(r<=0){win=c;break}}
 const used=new Set([P.pope.n]);let nm=pick(POPEN);for(let i=0;i<6&&used.has('Ashikaga '+nm);i++)nm=pick(POPEN);P.no=(P.no||13)+1;P.pope={n:`Ashikaga ${nm}`,age:16+Math.floor(R()*20),f:win,no:P.no};
 if(win!=='pap'&&G.fac[win].stand!=null)G.fac[win].stand=Math.min(100,G.fac[win].stand+20);
 log(`${P.pope.n} is named the ${ordn(P.no)} shogun${win==='pap'?' by the Ashikaga elders':', backed by the '+FAC[win].name}.`,'good')}
function toRoman(n){const v=[[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];let r='';for(const [k,t] of v)while(n>=k){r+=t;n-=k}return r}
async function popeRound(yearly){const P=papacy();if(yearly){P.pope.age++;if(R()<Math.max(.03,(P.pope.age-62)*.02))await papalElection()}}
async function ceasefires(){const cats=realms().filter(f=>relOf(f)==='cat'&&G.fac[f].stand!=null&&!G.fac[f].excom);const seen=new Set();
 for(const f of cats)for(const o of cats){if(f>=o||!atWar(f,o)||seen.has(f)||seen.has(o)||R()>.22)continue;seen.add(f);seen.add(o);
  const hs=[f,o].filter(isHuman);let ok=true;
  for(const h of hs){const x=h===f?o:f;const v=await modal(`<h2>${shield('pap',30)} The shogun offers mediation</h2><p>${esc(papacy().pope.n)} sends envoys to the ${esc(FAC[h].name)} and the ${esc(FAC[x].name)}, calling on both houses to make peace and serve the realm.</p><p>Accepting makes peace and earns favour at court. Refusing costs a great deal of standing and may see you branded enemies of the court.</p>`,[{t:'Refuse',v:0,cls:'war'},{t:'Accept the truce',v:1}]);
   if(!v){ok=false;G.fac[h].stand=Math.max(0,G.fac[h].stand-20);log(`The ${FAC[h].name} reject the shogun's mediation.`,'war')}}
  if(!hs.length){for(const x of [f,o])if(G.fac[x].pers!=='aggressive'||R()<.4)continue;else{ok=false;G.fac[x].stand=Math.max(0,G.fac[x].stand-15)}}
  if(ok){makePeace(f,o);for(const x of [f,o])G.fac[x].stand=Math.min(100,G.fac[x].stand+10);log(`Through the shogun's mediation, the ${FAC[f].name} and the ${FAC[o].name} make peace.`,'good')}}}
function popeHtml(f){const P=papacy();const top=realms().filter(o=>relOf(o)==='cat').map(o=>[o,cardinals(o)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,5);
 return`<div class="kv"><span>Shogun</span><b>${esc(P.pope.n)}, ${P.pope.age}${P.pope.f&&P.pope.f!=='pap'?' · backed by the '+esc(FAC[P.pope.f].name):''}</b><span>Your court influence</span><b>${cardinals(f)}</b></div><p class="hint">Influence comes from temples and court standing; it counts when the shogun dies and a successor is chosen. At court: the Ashikaga elders 6${top.map(([o,n])=>` · ${esc(FAC[o].name)} ${n}`).join('')}.</p>`}

/* ---- dynastic claims and inheritance ---- */
function addClaim(onRealm,by){if(!onRealm||!by||onRealm===by)return;G.claims=G.claims||{};const l=G.claims[onRealm]=G.claims[onRealm]||[];if(!l.includes(by))l.push(by)}
const hasClaim=(by,on)=>!!(G.claims&&G.claims[on]&&G.claims[on].includes(by));
function inherit(heir,f){for(const p of G.p)if(p.o===f){p.o=heir;p.conq=2}for(const a of G.armies)if(a.f===f)a.f=heir;for(const x of G.fleets)if(x.f===f)x.f=heir;for(const g of G.agents)if(g.f===f)g.f=heir;
 for(const c of G.chars)if(c.f===f&&c.alive){c.f=heir;c.fam=false;if(c.role==='king'||c.role==='heir')c.role='';c.loyal=Math.min(c.loyal||5,5)}
 G.gold[heir]+=Math.max(0,G.gold[f]||0);G.fac[f].alive=false;for(const k of Object.keys(G.war))if(k.split('|').includes(f))delete G.war[k];for(const k of Object.keys(G.trade))if(k.split('|').includes(f))delete G.trade[k];
 if(G.claims)delete G.claims[f];log(`The main line of the ${FAC[f].dyn} has died out. Bound by marriage, the ${FAC[f].name} adopt an heir of the ${FAC[heir].name}, who inherit the domain!`,'good');
 if(G.humans.includes(heir))modal(`<h2>${shield(f,30)} A domain by marriage</h2><p>The main line of the ${esc(FAC[f].dyn)} has died out. Bound to your house by marriage, its retainers adopt your heir: the lands, armies and treasury of the <b>${esc(FAC[f].name)}</b> are now yours.</p>`,[{t:'Ei! Ei! Ō!',v:1}])}
function tryInherit(f){if(isHuman(f)||!G.claims||!G.claims[f])return false;const hs=G.claims[f].filter(o=>G.fac[o]&&G.fac[o].alive&&o!==f&&!atWar(o,f));if(!hs.length||R()>.6)return false;inherit(hs.sort((a,b)=>owned(b).length-owned(a).length)[0],f);return true}
function aiMarriages(){const rs=realms().filter(f=>f!=='reb'&&!FAC[f].ev&&f!=='pap'&&!isHuman(f));for(let i=0;i<2;i++){const f=pick(rs),o=pick(rs);if(!f||!o||f===o||G.marr[wk(f,o)]||atWar(f,o)||att(f,o)<20)continue;
  const d=G.chars.find(c=>c.f===f&&c.alive&&c.fam&&!c.male&&!c.sp&&c.age>=16),s=G.chars.find(c=>c.f===o&&c.alive&&c.fam&&c.male&&!c.sp&&c.age>=16);if(!d||!s)continue;d.sp=charName(s);s.sp=d.first+' of the '+FAC[f].name;G.marr[wk(f,o)]=1;addClaim(f,o);log(`${d.first} of the ${FAC[f].name} marries ${charName(s)} of the ${FAC[o].name}.`)}}

/* ---- historical events for the clans ---- */
async function depthEvents(y){const E=G.ev,byName=n=>G.p.find(p=>p.name===n),alive=f=>G.fac[f]&&G.fac[f].alive,king=f=>G.chars.find(c=>c.f===f&&c.role==='king'&&c.alive),tell=async(t,body,who)=>{log(t,'war');if(G.humans.some(h=>G.fac[h].alive&&(!who||who.includes(h))))await modal(`<h2>${esc(t)}</h2><p>${body}</p>`,[{t:'Continue',v:1}])};
 const take=(names,f)=>{const got=[];for(const n of names){const p=byName(n);if(p&&p.o==='reb'&&!p.siege&&!G.armies.some(a=>a.p===p.id&&a.f!==f)){seize(p,f);got.push(n)}}return got};
 const star=f=>{const g=king(f);if(g)g.stars=Math.min(5,(g.stars||1)+1)};
 // 1552: Amago Haruhisa is named shugo of eight provinces
 if(!E.ama8&&y>=1552&&alive('ama')){E.ama8=1;G.gold.ama+=1000;if(G.fac.ama.stand!=null)G.fac.ama.stand=Math.min(100,G.fac.ama.stand+20);await tell('Shugo of eight provinces','The shogunate names the Amago lord military governor of eight provinces of the San’in and San’yō (+1,000 gold, +20 court standing).',['ama'])}
 // 1554: the Kōsōsun alliance of Takeda, Hōjō and Imagawa, sealed by marriages
 if(!E.kososun&&y>=1554){E.kososun=1;const tri=['tak','hoj','ima'].filter(alive);if(tri.length>=2){for(const a of tri)for(const b of tri)if(a<b&&!atWar(a,b)){G.ally[wk(a,b)]=G.turn;G.marr[wk(a,b)]=1;addClaim(a,b)}await tell('The Kōsōsun alliance','At the Zentoku-ji temple, the Takeda, Hōjō and Imagawa swear a triple alliance, sealed by marriages between their heirs.',tri)}}
 // 1555: Asakura Sōteki dies on campaign
 if(!E.soteki&&y>=1555&&alive('asa')){E.soteki=1;const s=G.chars.find(c=>c.f==='asa'&&c.alive&&c.first==='Norikage');if(s){die(s,'dies on campaign against the Kaga Ikkō, aged 79');await tell('Death of Asakura Sōteki','The old general who held the Asakura together has died. Echizen has lost its shield.',['asa'])}}
 // 1555: Itsukushima, and 1557: the fall of the Ōuchi
 if(!E.itsu&&y>=1555&&alive('mor')){E.itsu=1;star('mor');G.gold.mor+=1000;await tell('Itsukushima','In a night storm the Mōri land on the sacred island and destroy the army of Sue Harukata. The Mōri lord is hailed as a master of stratagem (+1 star, +1,000 gold).',['mor'])}
 if(!E.ouchi&&y>=1557&&alive('mor')){E.ouchi=1;const got=take(['Suō','Nagato'],'mor');if(got.length)await tell('The fall of the Ōuchi','The last Ōuchi lord takes his own life. '+esc(got.join(' and '))+' submit to the Mōri.',['mor'])}
 // 1560: Okehazama
 if(!E.okeh&&y>=1560&&alive('oda')&&alive('ima')&&atWar('oda','ima')){E.okeh=1;const k=king('ima');star('oda');G.gold.oda+=1000;if(k)die(k,'is killed in a surprise attack on his camp at Okehazama');const ok=byName('Okazaki');if(ok&&ok.o==='ima'&&!isHuman('ima'))spawnRebels(ok,'revolt');
  await tell('Okehazama','In a sudden thunderstorm a small Oda force falls on the Imagawa camp and kills its lord. The Matsudaira of Mikawa seize the moment to break free (+1 star and +1,000 gold for the Oda).',['oda','ima'])}
 // 1561: Uesugi becomes Kantō Kanrei; Kōzuke's lords join him
 if(!E.kanrei&&y>=1561&&alive('ues')){E.kanrei=1;const got=take(['Kōzuke','Numata'],'ues');if(G.fac.ues.stand!=null)G.fac.ues.stand=Math.min(100,G.fac.ues.stand+15);await tell('Kantō Kanrei','The lord of Echigo takes the Uesugi name and the office of Kantō Kanrei at Kamakura (+15 court standing).'+(got.length?` ${esc(got.join(' and '))} rally to his banner.`:''),['ues','hoj'])}
 // 1564: Miyoshi Nagayoshi dies and the Miyoshi house splits
 if(!E.miy64&&y>=1564&&alive('miy')){E.miy64=1;const k=king('miy');if(k)die(k,'dies after years of grief for his heir');const ya=byName('Yamato');if(ya&&ya.o==='miy'&&!isHuman('miy'))spawnRebels(ya,'revolt');await tell('The Miyoshi divided','The great Miyoshi lord is dead. His three senior retainers and Matsunaga Hisahide quarrel over the inheritance.',['miy'])}
 // 1568: Takeda turns on the Imagawa and invades Suruga
 if(!E.suruga&&y>=1568&&alive('tak')&&alive('ima')&&!isHuman('tak')){E.suruga=1;delete G.ally[wk('tak','ima')];if(!atWar('tak','ima')){declareWar('tak','ima',true);await tell('The invasion of Suruga','The Takeda tear up the old alliance and march on the weakened Imagawa.',['tak','ima','hoj'])}}
 // 1571: Nagasaki opens to the Portuguese
 if(!E.naga&&y>=1571){E.naga=1;const p=byName('Ōmura');if(p&&FO.includes(p.o)){G.fac[p.o].spice=(G.fac[p.o].spice||0)+120;p.rel.mus+=15;p.rel.cat=Math.max(0,p.rel.cat-15)}await tell('Nagasaki','Ōmura Sumitada opens the harbour of Nagasaki to the Portuguese ships.'+(p&&FO.includes(p.o)?` The ${esc(FAC[p.o].name)}, who hold Ōmura, gain +120 gold a month from the Nanban trade.`:''),p&&FO.includes(p.o)?[p.o]:null)}
 // 1574: the Echizen Ikkō rising
 if(!E.echi&&y>=1574&&alive('ikk')){E.echi=1;const p=byName('Echizen');if(p&&p.o!=='ikk'&&!isHuman(p.o)&&!p.siege){seize(p,'ikk');horde('ikk',p.id,8,['ikkomonk','ikkozealot','ikkozealot']);await tell('The Echizen Ikkō rising','The believers of Echizen rise and declare the province a land of the Pure Land faith, as Kaga did before them.',null)}}
 // 1575: Shimantogawa: Chōsokabe unify Tosa
 if(!E.shima&&y>=1575&&alive('cho')){E.shima=1;const got=take(['Nakamura','Muroto','Motoyama'],'cho');star('cho');await tell('Shimantogawa','The Chōsokabe drive the Ichijō from Tosa'+(got.length?` and take ${esc(got.join(', '))}`:'')+'. All Tosa answers to one house (+1 star).',['cho'])}
 // 1576: Azuchi castle
 if(!E.azuchi&&y>=1576&&alive('oda')&&owned('oda').length>=8){E.azuchi=1;G.gold.oda+=2000;const c=capOf('oda');if(c){c.b.market=Math.min(maxLvl(c,'market'),c.b.market+1);c.b.walls=Math.min(maxLvl(c,'walls'),c.b.walls+1)}await tell('Azuchi castle','The Oda raise a great castle with a painted seven-storey tower on Lake Biwa. Merchants flock to its free market (+2,000 gold; +1 market and walls in the capital).',['oda'])}
 // 1578: Ōtomo Sōrin is baptised; Mimigawa
 if(!E.sorin&&y>=1578&&alive('oto')){E.sorin=1;for(const p of owned('oto')){const v=p.name==='Bungo'?30:15;p.rel.mus+=v;p.rel.cat=Math.max(0,p.rel.cat-v)}G.gold.oto+=1500;await tell('Don Francisco','The Ōtomo lord is baptised by the Jesuits. Christian converts multiply in his lands, and the Portuguese send gifts and guns (+1,500 gold).',['oto'])}
 if(!E.mimi&&y>=1578&&alive('oto')&&alive('shi')&&atWar('oto','shi')){E.mimi=1;star('shi');for(const a of G.armies.filter(a=>a.f==='oto'))a.u.forEach(u=>u.n=Math.max(1,Math.round(u.n*.7)));await tell('Mimigawa','The Shimazu lure the Ōtomo across the Mimi river with a feigned retreat and destroy them (+1 star for the Shimazu; every Ōtomo army loses 30% of its men).',['oto','shi'])}
 // 1584: the One-Eyed Dragon
 if(!E.masamune&&y>=1584&&alive('dat')){E.masamune=1;const k=king('dat');if(k){k.first='Masamune';k.age=17;k.stars=Math.max(k.stars||1,3)}G.gold.dat+=1000;await tell('The One-Eyed Dragon','Date Masamune, seventeen years old and blind in one eye since a childhood smallpox, becomes head of the Date (+1,000 gold).',['dat'])}
 // epidemics return now and then at a port
 if(y>=1560&&R()<.04&&!G.p.some(p=>p.pl>0)){const ports=G.p.filter(p=>COAST[p.id]&&p.b.port);if(ports.length){const p=pick(ports);infect(p,6);log(`Smallpox breaks out at ${p.name}.`,'war')}}}

/* ---- round hook ---- */
async function depthRound(yearly,qtr){await depthEvents(G.year);plagueRound();tradeRound();await popeRound(yearly);if(qtr&&G.month%6===0)await ceasefires();if(yearly)aiMarriages()}

/* ================= DIPLOMATIC STATE ================= */
function memory(v,by,kind,amt){G.memory.push({v,by,kind,amt,turn:G.turn})}
function repAdj(f,d){const F=G.fac[f];if(!F||F.rep==null)return;const k=G.chars.find(c=>c.f===f&&c.role==='king'&&c.alive);F.rep=clamp(F.rep+d*(d>0&&has(k,'chronicler')?1.5:1),0,100)}
function adjAtt(a,b,d){const k=wk(a,b);G.attB[k]=clamp((G.attB[k]||0)+d,-60,60)}
function att(f,o){if(o==='reb'||hostileAlways(o)||hostileAlways(f))return-100;const k=wk(f,o);let v=(G.attB[k]||0)+(G.trade[k]?15:0)+(G.ally[k]?25:0)+(G.marr[k]?20:0)+(relOf(f)===relOf(o)?10:-5)-(atWar(f,o)?40:0);
 if(owned(f).some(p=>ADJ[p.id].some(i=>G.p[i].o===o)))v-=5;for(const m of G.memory)if(m.v===f&&m.by===o)v-=m.amt*(1-(G.turn-m.turn)/12);
 v+=((G.fac[o].rep??60)-60)*.4;if(G.fac[o].excom&&relOf(f)==='cat')v-=15;return clamp(Math.round(v),-100,100)}
const attLabel=v=>v<-50?'Hostile':v<-15?'Unfriendly':v<15?'Neutral':v<50?'Friendly':'Warm';
function declareWar(f,o,silent){const k=wk(f,o);if(G.ally[k]){delete G.ally[k];repAdj(f,-25);memory(o,f,'betrayal',40)}else if(G.peaceAt[k]&&G.turn-G.peaceAt[k]<5){repAdj(f,-15);memory(o,f,'broken peace',25)}
 if(G.vassal[o]===f||G.vassal[f]===o){delete G.vassal[o];delete G.vassal[f]}
 G.war[k]=G.turn;G.warBy[k]=f;delete G.trade[k];delete G.access[f+'>'+o];delete G.access[o+'>'+f];
 log(`${FAC[f].name} declares war on ${FAC[o].name}!`,isHuman(o)||isHuman(f)?'war':'');
 if(silent)return;for(const x of realms())if(x!==f&&x!==o&&isAlly(x,o)&&!atWar(x,f)){if(isHuman(x))log(`Your ally ${FAC[o].name} has been attacked by ${FAC[f].name}.`,'war',[x]);else if(R()<.45+att(x,o)/150){declareWar(x,f,true);log(`${FAC[x].name} honours its alliance and joins the war.`)}}
 for(const [v,ov] of Object.entries(G.vassal))if(ov===o&&v!==f&&!atWar(v,f))declareWar(v,f,true)}
function makePeace(a,b){const k=wk(a,b);delete G.war[k];G.peaceAt[k]=G.turn;delete G.warBy[k]}

