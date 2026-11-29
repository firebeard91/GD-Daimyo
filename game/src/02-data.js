/* ================= DATA ================= */
const DIFF=[
 {n:'Easy',gold:.9,mor:-8,str:.85,thr:1.7,aggr:.5,acc:.2,plan:0},
 {n:'Normal',gold:1,mor:0,str:1,thr:1.3,aggr:1,acc:0,plan:1},
 {n:'Hard',gold:1.1,mor:6,str:1.05,thr:1.12,aggr:1.4,acc:-.1,plan:2},
 {n:'Very Hard',gold:1.2,mor:10,str:1.1,thr:1.02,aggr:1.9,acc:-.2,plan:3}];
// k0: the historical head of the clan in 1550 [name, age]; h0: heir [name, age, 'son'|'kin']; s0: a second family general [name, age, 'son'|'kin']
// sur: retainer family names for hired commanders; fx: clan perk effects (see facD, pinc, ptrade, order, poolRate)
const FAC={
 oda:{name:'Oda',color:'#d9a420',rel:'cat',dyn:'Oda',k0:['Nobuhide',40],h0:['Nobunaga',16,'son'],s0:['Nobuyuki',14,'son'],lord:['Nobunaga','Nobuhide','Nobuyuki','Nobukane','Nobutada','Nobukatsu','Nobutaka','Nagamasu','Nobuharu','Nobuhiro'],lady:['Oichi','Nō','Oinu','Tokuhime','Fuyuhime','Kitsuno'],sur:['Shibata','Niwa','Sakuma','Takigawa','Kinoshita','Maeda','Ikeda','Mori','Hayashi','Sassa','Hirate','Kawajiri'],
  blurb:'A minor Owari clan with a rich port and a reckless heir. Long spears, massed teppō and a taste for new ideas.',perk:{n:'Rakuichi-Rakuza',d:'Free markets without guild monopolies: +25% trade income. Teppō reload 20% faster.'},fx:{trade:1.25,gunRel:.8}},
 tak:{name:'Takeda',color:'#b3262d',rel:'cat',dyn:'Takeda',k0:['Harunobu',29],h0:['Nobushige',25,'kin'],s0:['Nobukado',21,'kin'],lord:['Harunobu','Nobushige','Nobukado','Katsuyori','Yoshinobu','Nobutora','Nobuzane','Nobukatsu','Nobutoyo'],lady:['Matsuhime','Kikuhime','Ōbai','Kenshō','Sanjō'],sur:['Yamamoto','Baba','Yamagata','Kōsaka','Naitō','Obu','Sanada','Itagaki','Amari','Anayama','Hara','Oyamada'],
  blurb:'Mountain-ringed Kai and half of Shinano. Japan’s most feared cavalry and the gold mines of Kai.',perk:{n:'Fūrinkazan',d:'Swift as the wind: cavalry +4 charge and 10% faster.'},fx:{cavChg:4,cavSpd:1.1}},
 ues:{name:'Uesugi',color:'#2f4fa0',rel:'cat',dyn:'Uesugi',k0:['Kenshin',20],lord:['Kenshin','Kagekatsu','Kagetora','Kagenobu','Sadazane','Harukage','Akikage','Norimasa'],lady:['Aya','Sen','Kiku','Tama','Yuki'],sur:['Kakizaki','Naoe','Amakasu','Usami','Honjō','Saitō','Irobe','Nakajō','Kitajō','Murakami','Nagao','Ayukawa'],
  blurb:'The Dragon of Echigo, newly master of a snowbound coast. Devout, honourable and almost unbeatable in the field.',perk:{n:'Avatar of Bishamonten',d:'The war god marches with Echigo: every unit +6 morale and +1 attack.'},fx:{mor:6,atk:1}},
 hoj:{name:'Hōjō',color:'#3f8f3f',rel:'cat',dyn:'Hōjō',k0:['Ujiyasu',35],h0:['Ujimasa',12,'son'],s0:['Tsunashige',35,'kin'],lord:['Ujiyasu','Ujimasa','Ujiteru','Ujikuni','Ujinori','Ujinao','Ujitada','Tsunashige','Ujitsuna'],lady:['Hayakawa','Ōkata','Tsuru','Kei','Hana'],sur:['Matsuda','Daidōji','Kasahara','Tame','Ise','Shimizu','Yamanaka','Toyama','Ōta','Fūma','Tominaga','Ōdō'],
  blurb:'Masters of the Kantō from the great fortress of Odawara. Fair taxes, deep walls and five coloured banners.',perk:{n:'Four to the Lord, Six to the People',d:'Light, fair taxes: +8 public order everywhere. Defenders on Hōjō walls +3 defence.'},fx:{order:8,gar:3}},
 ima:{name:'Imagawa',color:'#7a4fc0',rel:'cat',dyn:'Imagawa',k0:['Yoshimoto',31],lord:['Yoshimoto','Ujizane','Ujichika','Yoshitada','Norikuni','Sadayo','Nakaaki'],lady:['Jukei-ni','Rei','Ryū','Chiyo','Sena'],sur:['Asahina','Okabe','Ii','Matsudaira','Udono','Sekiguchi','Iio','Kanbara','Yui','Seki','Amano','Ōhara'],
  blurb:'Three rich provinces on the Tōkaidō and the Matsudaira of Mikawa as hostages. Polished, wealthy, eyeing Kyoto.',perk:{n:'First Bow of the Tōkaidō',d:'The richest road in Japan: +15% tax income. Bow units +10% range.'},fx:{tax:1.15,bowRng:1.1}},
 dat:{name:'Date',color:'#2b2f36',rel:'cat',dyn:'Date',k0:['Harumune',31],lord:['Harumune','Terumune','Masamune','Shigezane','Tanemune','Masamichi','Sanemoto','Hisamune'],lady:['Yoshihime','Megohime','Iroha','Kiku','Hoshi'],sur:['Katakura','Oniniwa','Rusu','Ōuchi','Kokubun','Hamada','Endō','Nakano','Shiroishi','Watari','Mogami','Yashiro'],
  blurb:'Battered by civil war but still the great house of the north. Black-lacquered armour and hard winters.',perk:{n:'Northern Hardiness',d:'Armies never suffer winter attrition. Infantry +1 defence.'},fx:{winter:1,infDef:1}},
 mor:{name:'Mōri',color:'#16857f',rel:'cat',dyn:'Mōri',k0:['Motonari',53],h0:['Takamoto',27,'son'],s0:['Motoharu',20,'son'],lord:['Motonari','Takamoto','Motoharu','Takakage','Terumoto','Motokiyo','Hidekane','Motoaki'],lady:['Myōkyū','Goryū','Shime','Kiyo','Matsu'],sur:['Kikkawa','Kobayakawa','Kumagai','Shishido','Fukubara','Katsura','Kodama','Inoue','Kuchiba','Akagawa','Murakami','Ankokuji'],
  blurb:'A small Aki house with a schemer for a lord, still a vassal of the Ōuchi. The Inland Sea pirates fight for them.',perk:{n:'Murakami Suigun',d:'Inland Sea pirates sail with Mōri: fleets are 40% stronger and trade +10%.'},fx:{ship:1.4,trade:1.1}},
 ama:{name:'Amago',color:'#8a9a2a',rel:'cat',dyn:'Amago',k0:['Haruhisa',36],lord:['Haruhisa','Yoshihisa','Tsunehisa','Kunihisa','Masahisa','Katsuhisa','Hisayuki','Rinpei'],lady:['Sen','Tomo','Koto','Kaede','Hisa'],sur:['Yamanaka','Tachiwara','Ushio','Uyama','Kamei','Nakai','Honjō','Yonehara','Akana','Mitoya','Kawasoe','Hōjō'],
  blurb:'Lords of eight San’in provinces from the sky-castle of Gassan-Toda. Izumo iron and the silver of Iwami.',perk:{n:'Tatara Iron and Iwami Silver',d:'Silver provinces pay double trade income. Amago rule +4 public order.'},fx:{silver:2,order:4}},
 shi:{name:'Shimazu',color:'#e0701c',rel:'cat',dyn:'Shimazu',k0:['Takahisa',36],h0:['Yoshihisa',17,'son'],s0:['Yoshihiro',15,'son'],lord:['Takahisa','Yoshihisa','Yoshihiro','Toshihisa','Iehisa','Tadayoshi','Tadahisa','Toyohisa'],lady:['Kame','Tama','Mitsu','Sachi','Tsuru'],sur:['Ijūin','Niiro','Kawakami','Uwai','Hongō','Kabayama','Yamada','Hishijima','Ichiki','Kimotsuki','Hirata','Tanegashima'],
  blurb:'Fierce Satsuma at the southern tip of Kyushu, first to fire the new tanegashima guns in battle.',perk:{n:'Tsuri-nobuse',d:'The feigned retreat and ambush: +5 morale for all units; teppō +10% range.'},fx:{mor:5,gunRng:1.1}},
 oto:{name:'Ōtomo',color:'#4fa8d8',rel:'cat',dyn:'Ōtomo',k0:['Yoshishige',20],h0:['Haruhide',18,'kin'],lord:['Yoshishige','Haruhide','Yoshimune','Chikaie','Chikamori','Yoshiaki','Chikanori'],lady:['Nara','Jūrin','Ichi','Momo','Kei'],sur:['Tachibana','Takahashi','Usuki','Tawara','Yoshioka','Bekki','Saeki','Shiga','Tomiku','Kutami','Tsunokuma','Ichimada'],
  blurb:'Bungo’s young lord trades with the Portuguese and will one day take the cross. Kyushu’s richest house.',perk:{n:'Nanban Trade',d:'Portuguese ships call at Funai: +30% trade income. Artillery hits 20% harder.'},fx:{trade:1.3,artMis:1.2}},
 cho:{name:'Chōsokabe',color:'#8a4a22',rel:'cat',dyn:'Chōsokabe',k0:['Kunichika',46],h0:['Motochika',11,'son'],lord:['Kunichika','Motochika','Chikasada','Chikayasu','Nobuchika','Morichika','Chikakazu','Kanetsugu'],lady:['Yō','Sachi','Hana','Toki','Matsu'],sur:['Yoshida','Tani','Kōsokabe','Kira','Kumu','Hisatake','Fukutome','Nakajima','Egawa','Ōtaka','Kōno','Yamada'],
  blurb:'A small Tosa house on the far side of Shikoku’s mountains. Every farmer keeps one set of armour by the paddy.',perk:{n:'Ichiryō Gusoku',d:'Farmer-soldiers: troop pools refill 40% faster and ashigaru +3 morale.'},fx:{pool:1.4,ashMor:3}},
 miy:{name:'Miyoshi',color:'#d0559a',rel:'cat',dyn:'Miyoshi',k0:['Nagayoshi',28],h0:['Yoshikata',23,'kin'],s0:['Fuyuyasu',22,'kin'],lord:['Nagayoshi','Yoshikata','Fuyuyasu','Kazumasa','Yoshioki','Yoshitsugu','Nagayasu','Masayasu'],lady:['Chiyo','Toshi','Fuji','Shiki','Ran'],sur:['Matsunaga','Shinohara','Iwanari','Naitō','Ikeda','Itami','Shiota','Noguchi','Kani','Yasutomi','Atagi','Sogō'],
  blurb:'From Awa across the sea to the gates of Kyoto: the Miyoshi have just made the shogun their puppet.',perk:{n:'Masters of the Kinai',d:'Sakai’s merchants and the capital’s trade: +20% tax and +15% trade income.'},fx:{tax:1.2,trade:1.15}},
 asa:{name:'Asakura',color:'#5c7186',rel:'cat',dyn:'Asakura',k0:['Yoshikage',17],s0:['Norikage',73,'kin'],lord:['Yoshikage','Norikage','Kagetake','Kageakira','Kagetaka','Kagenori','Takakage','Kagetsura'],lady:['Ko-shōshō','Sai','Nao','Kiyo','Hana'],sur:['Makara','Yamazaki','Uozumi','Maeba','Tsutsumi','Ōno','Kanamori','Hatano','Ōtani','Toda','Kawai','Aoki'],
  blurb:'Cultured Echizen ruled from the valley city of Ichijōdani, held together by the old general Sōteki.',perk:{n:'Sōteki’s Seventeen Articles',d:'Merit before birth: +5 public order and infantry +1 attack.'},fx:{order:5,infAtk:1}},
 ikk:{name:'Ikkō-ikki',color:'#7a1f45',rel:'ort',dyn:'Hongan-ji',k0:['Shōnyo',34],lord:['Shōnyo','Kennyo','Kyōnyo','Junnyo','Kōjun','Jitsunyo','Ennyo','Rensei','Kōshin'],lady:['Nyoshun','Kenshu','Myōshū','Rin','Sato'],sur:['Shimotsuma','Shichiri','Suzuki','Sugiura','Sugitani','Ōhashi','Yamada','Kaga','Tsuboi','Hata','Nishikawa','Matsui'],
  blurb:'Pure Land believers who threw out Kaga’s lord and rule from fortress-temples. Every peasant is a soldier.',perk:{n:'Paradise Awaits',d:'Believers fear nothing: all units +10 morale; troop pools refill 25% faster.'},fx:{mor:10,pool:1.25},no:['knight','plate','zwei','mxbow']},
 pap:{name:'Ashikaga Shogunate',color:'#f2e030',rel:'cat',dyn:'Ashikaga',lord:['Yoshiteru','Yoshiaki','Yoshihide','Yoshiharu'],lady:['Keiju-in'],sur:['Hosokawa','Mitsubuchi','Isse','Nikaidō','Ōdate','Kanbayashi']},
 reb:{name:'Independent lords',color:'#6f6659',rel:'cat',dyn:'',lord:['Takanori','Masamoto','Yoshitaka','Haruuji','Tadamune','Sukemasa','Mitsunaga','Kagehisa','Tokimune','Akimasa'],lady:['-'],sur:['Hatakeyama','Hosokawa','Yamana','Akamatsu','Isshiki','Kyōgoku','Shiba','Kitabatake','Tsutsui','Ōuchi','Sō','Nanbu','Ashina','Satake','Satomi','Chiba','Mogami','Andō','Itō','Sagara','Kikuchi','Ryūzōji','Arima','Ōmura','Matsura','Kōno','Ichijō','Saitō','Rokkaku','Azai','Hatano','Bessho','Urakami','Mimura','Jinbō','Kiso','Murakami','Nagano','Utsunomiya','Iwaki','Sōma','Kasai','Ōsaki','Onodera','Kakizaki']},
 wak:{name:'Wakō pirates',color:'#3a372f',rel:'cat',dyn:'Wang',lord:['Zhi','Ruxian','Ao','Hai','Mao','Jiro','Gorō'],lady:['-'],ev:1},
 ake:{name:'Akechi',color:'#6a8fb8',rel:'cat',dyn:'Akechi',lord:['Mitsuhide','Hidemitsu','Mitsutada','Mitsuyoshi','Mitsuharu'],lady:['Hiroko','Tama'],ev:1},
 ain:{name:'Ainu uprising',color:'#4b4878',rel:'pag',dyn:'',lord:['Tanasakashi','Taritomo','Hashitain','Chikomotain','Shakushain','Onibishi'],lady:['-'],ev:1}};
// the shogun's guard (Hōkōshū) that holds Kyoto: 18 units
const PAPGAR=['maa','maa','maa','maa','spear','spear','spear','spear','spear','xbow','xbow','xbow','xbow','knight','knight','sergeant','sergeant','archer'];
const FO=['oda','tak','ues','hoj','ima','dat','mor','ama','shi','oto','cho','miy','asa','ikk'],EVF=['wak','ake','ain'];
const RELN={cat:'Shinbutsu',ort:'Ikkō-shū',mus:'Kirishitan',pag:'Ainu kamuy'};
// generic given names for hired retainers
const GIVEN=['Katsuie','Nagahide','Kazumasu','Toshiie','Tsuneoki','Narimasa','Nobumori','Masatoyo','Masakage','Masanobu','Nagamasa','Kagetsuna','Kanetsugu','Takatora','Masanori','Kiyomasa','Yukinaga','Yoshitsugu','Naoie','Hisahide','Nagayasu','Muneshige','Shigezane','Tadakatsu','Yasumasa','Tadatsugu','Kazutoyo','Hidemasa','Tadaoki','Yoshitaka','Masayuki','Moritaka','Sadatsuna','Toshimasa','Ujisato','Nagachika','Mitsuyasu','Sukekuni','Tomonobu','Shigemasa','Yoshinao','Kagemoto','Hisanobu','Munetoshi','Tadaharu','Ietada'];
const PERS={aggressive:{n:'Aggressive',war:1.8,peace:.6,trade:.8},trader:{n:'Merchant prince',war:.7,peace:1.2,trade:1.6},pious:{n:'Devout',war:1,peace:1,trade:1,pope:1},cautious:{n:'Cautious',war:.6,peace:1.5,trade:1.1},balanced:{n:'Balanced',war:1,peace:1,trade:1}};
const GOALS={oda:['Owari','Chita','Mino','Okazaki','Ise','Nagashima','Kannonji','Kyoto','Ishiyama','Echizen','Kai'],
 tak:['Kai','Suwa','Fukashi','Kaizu','Saku','Kōzuke','Suruga','Tōtōmi','Okazaki','Hida','Mino'],
 ues:['Kasugayama','Sakado','Agakita','Kaizu','Etchū','Noto','Kaga','Kōzuke','Numata','Sado','Shōnai'],
 hoj:['Sagami','Izu','Edo','Kawagoe','Kōzuke','Shimōsa','Koga','Kazusa','Hitachi','Shimotsuke','Suruga'],
 ima:['Suruga','Tōtōmi','Okazaki','Yoshida','Owari','Chita','Mino','Ise','Kai','Kyoto','Izu'],
 dat:['Yonezawa','Date','Shiroishi','Yamagata','Aizu','Sōma','Nihonmatsu','Natori','Ōsaki','Kasai','Shirakawa'],
 mor:['Aki','Bingo','Takehara','Suō','Nagato','Iwami','Izumo','Hōki','Bitchū','Buzen','Iyo'],
 ama:['Izumo','Hōki','Mimasaka','Iwami','Oki','Inaba','Tajima','Bizen','Bitchū','Aki','Bingo'],
 shi:['Satsuma','Sendai','Ōsumi','Tanegashima','Kimotsuki','Hyūga','Obi','Hitoyoshi','Kumamoto','Bungo','Saga'],
 oto:['Bungo','Hita','Chikugo','Hakata','Buzen','Akizuki','Kumamoto','Saga','Hyūga','Suō','Nagato'],
 cho:['Okō','Motoyama','Nakamura','Muroto','Iyo','Uwajima','Awa','Sanuki','Awaji','Bizen','Kii'],
 miy:['Settsu','Awa','Sanuki','Awaji','Kyoto','Sakai','Kawachi','Yamato','Tamba','Kannonji','Himeji'],
 asa:['Echizen','Tsuruga','Ōno','Kaga','Wakasa','Odani','Kannonji','Kyoto','Mino','Tango','Etchū'],
 ikk:['Ishiyama','Kaga','Nagashima','Etchū','Okazaki','Echizen','Kii','Sakai','Noto','Kyoto','Hida']};
// c: inf/rng/cav/art; tier needs barracks (foot) or stables (cav); castle/city: settlement-type only; gun: firearm; fire: fire arrows; stakes: can plant stakes (bamboo palisade)
const U={
 peasant:{n:'Nōmin Levy',c:'inf',men:80,cost:40,up:8,atk:3,def:2,chg:1,mor:2,spd:1,tier:0,city:1,d:'Farmers with bamboo spears. Cheap, briefly useful.'},
 militia:{n:'Machishū Militia',c:'inf',men:60,cost:60,up:12,atk:4,def:4,chg:1,mor:4,spd:1,tier:0,city:1,d:'Armed townsmen who guard their own streets.'},
 spear:{n:'Yari Ashigaru',c:'inf',men:60,cost:100,up:20,atk:5,def:8,chg:2,mor:6,spd:.95,anti:6,tier:0,d:'The backbone of every Sengoku army: foot soldiers with spears.'},
 javelin:{n:'Ishinage-shū',c:'rng',men:50,cost:80,up:16,atk:3,def:3,chg:1,mor:4,spd:1.1,rng:80,mis:6,ammo:10,rel:4,tier:0,d:'Stone-throwers who skirmish ahead of the line.'},
 archer:{n:'Yumi Ashigaru',c:'rng',men:50,cost:110,up:22,atk:3,def:3,chg:1,mor:4,spd:1,rng:180,mis:5,ammo:20,rel:4,tier:0,fire:1,d:'Massed archers on foot. Long range, light damage.'},
 hobilar:{n:'Mounted Scouts',c:'cav',men:40,cost:140,up:28,atk:5,def:3,chg:6,mor:5,spd:2.2,tier:0,d:'Monomi riders for scouting, flanking and the chase.'},
 sword:{n:'Katana Samurai',c:'inf',men:50,cost:180,up:32,atk:10,def:6,chg:4,mor:8,spd:1.05,tier:1,d:'Swordsmen of the warrior class. Fast and deadly, weak to horse.'},
 maa:{n:'Yari Samurai',c:'inf',men:60,cost:220,up:40,atk:8,def:10,chg:3,mor:9,spd:.9,anti:7,tier:1,d:'Armoured samurai with spears: a line that holds.'},
 xbow:{n:'Yumi Samurai',c:'rng',men:50,cost:200,up:34,atk:6,def:6,chg:2,mor:8,spd:1,rng:200,mis:8,ammo:22,rel:4,tier:1,fire:1,d:'Trained archers of the warrior class who can also fight hand to hand.'},
 sergeant:{n:'Katana Cavalry',c:'cav',men:40,cost:240,up:42,atk:8,def:6,chg:10,mor:8,spd:1.9,tier:1,d:'Fast samurai horsemen who cut down skirmishers and flee-ers.'},
 handgun:{n:'Teppō Ashigaru',c:'rng',men:50,cost:200,up:36,atk:4,def:4,chg:1,mor:6,spd:.95,rng:150,mis:14,ammo:14,rel:9,ap:1,shock:1,gun:1,tier:1,yr:1549,d:'Matchlock gunners. Slow to load; terrifying volleys.'},
 halberd:{n:'Naginata Samurai',c:'inf',men:60,cost:250,up:44,atk:9,def:9,chg:3,mor:9,spd:.9,anti:8,ap:1,tier:2,d:'Polearm samurai who hook riders and cut through armour.'},
 bill:{n:'Nodachi Samurai',c:'inf',men:50,cost:280,up:48,atk:14,def:6,chg:6,mor:10,spd:1,ap:1,tier:2,d:'Two-handed great swords that hack through spear lines.'},
 pike:{n:'Nagae-yari Ashigaru',c:'inf',men:80,cost:200,up:36,atk:5,def:10,chg:2,mor:7,spd:.8,anti:12,tier:2,d:'Long-shafted spears in deep ranks. Deadly to frontal charges.'},
 pavise:{n:'Tate Yumi Ashigaru',c:'rng',men:50,cost:220,up:38,atk:4,def:9,chg:1,mor:7,spd:.8,rng:170,mis:6,ammo:22,rel:4,tier:2,city:1,fire:1,d:'Archers who shoot from behind wooden standing shields.'},
 mangonel:{n:'Traction Catapult',c:'art',men:20,cost:300,up:50,atk:1,def:1,chg:0,mor:4,spd:.35,rng:340,mis:22,ammo:15,rel:12,splash:1,wall:1,tier:2,d:'A rare Chinese-style stone-thrower; splash damage, can batter walls.'},
 knight:{n:'Yari Cavalry',c:'cav',men:35,cost:360,up:64,atk:9,def:10,chg:16,mor:10,spd:1.7,tier:2,castle:1,d:'Armoured samurai riders whose spears smash into the enemy line.'},
 mxbow:{n:'Bow Cavalry',c:'cav',men:35,cost:300,up:52,atk:6,def:7,chg:6,mor:9,spd:1.95,rng:170,mis:7,ammo:16,rel:4,tier:2,fire:1,d:'Kyūba no michi, the way of horse and bow: the oldest samurai art.'},
 zwei:{n:'Hatamoto Samurai',c:'inf',men:50,cost:360,up:62,atk:13,def:13,chg:4,mor:13,spd:.9,ap:1,tier:3,castle:1,d:'The lord’s own banner-men: the finest foot in his service.'},
 plate:{n:'Hatamoto Cavalry',c:'cav',men:30,cost:520,up:88,atk:12,def:14,chg:18,mor:14,spd:1.6,tier:3,castle:1,d:'The lord’s mounted household guard.'},
 bombard:{n:'Ōzutsu',c:'art',men:16,cost:460,up:78,atk:2,def:2,chg:0,mor:6,spd:.4,rng:420,mis:38,ammo:12,rel:14,ap:1,splash:1,shock:1,wall:1,gun:1,tier:3,yr:1570,d:'A great gun on a wooden bed: smashes gates and wall-towers.'},
 ribauld:{n:'Bō-hiya Battery',c:'art',men:16,cost:340,up:56,atk:2,def:2,chg:0,mor:6,spd:.45,rng:200,mis:24,ammo:10,rel:10,splash:1,shock:1,fire:1,tier:3,yr:1560,d:'Heavy guns that loose iron-tipped fire arrows into packed ranks and wooden walls.'},
 culverin:{n:'Nanban Culverin',c:'art',men:16,cost:560,up:90,atk:2,def:2,chg:0,mor:6,spd:.4,rng:480,mis:36,ammo:14,rel:11,ap:1,splash:1,shock:1,wall:1,gun:1,tier:3,yr:1582,d:'A long Portuguese-pattern cannon bought through the southern trade.'},
 catapult:{n:'Siege Catapult',c:'art',men:14,cost:220,up:0,atk:1,def:2,chg:0,mor:6,spd:.3,rng:400,mis:30,ammo:24,rel:12,splash:1,wall:1,tier:99,d:'Siege engine built during a siege; batters walls and gates.'},
 general:{n:'Umamawari Bodyguard',c:'cav',men:20,cost:0,up:50,atk:11,def:13,chg:14,mor:14,spd:1.7,gen:1,tier:99},
 // clan units
 odapike:{n:'Oda Long-Spear Ashigaru',c:'inf',men:80,cost:180,up:32,atk:6,def:10,chg:2,mor:8,spd:.85,anti:13,tier:1,fac:'oda',d:'Nobunaga armed his foot with spears of three and a half ken (over six metres).'},
 odagun:{n:'Oda Teppō-tai',c:'rng',men:60,cost:280,up:48,atk:5,def:5,chg:1,mor:8,spd:.95,rng:160,mis:15,ammo:16,rel:8,ap:1,shock:1,gun:1,stakes:1,tier:2,yr:1555,fac:'oda',d:'Massed gunners who fire in turns from behind a bamboo palisade, as at Nagashino.'},
 horo:{n:'Horo-shū',c:'cav',men:30,cost:420,up:74,atk:12,def:12,chg:17,mor:13,spd:1.8,tier:2,castle:1,fac:'oda',d:'Nobunaga’s red- and black-cloaked guard of picked young warriors.'},
 takcav:{n:'Takeda Kiba-tai',c:'cav',men:35,cost:400,up:70,atk:10,def:10,chg:20,mor:12,spd:1.85,tier:2,castle:1,fac:'tak',d:'Kai’s famous cavalry: the charge that broke Mikatagahara.'},
 akazonae:{n:'Akazonae',c:'cav',men:30,cost:540,up:90,atk:12,def:13,chg:22,mor:14,spd:1.8,tier:3,castle:1,fac:'tak',d:'Yamagata Masakage’s red-armoured riders: the elite of the Takeda.'},
 kanahori:{n:'Kanahori-shū',c:'inf',men:50,cost:200,up:34,atk:8,def:6,chg:3,mor:8,spd:.9,ap:1,tier:1,fac:'tak',d:'Kai gold-miners who dig under castle walls and fight with picks.'},
 bishamon:{n:'Bishamon Hatamoto',c:'inf',men:50,cost:320,up:56,atk:13,def:11,chg:5,mor:15,spd:1,ap:1,tier:2,fac:'ues',d:'Kenshin’s guard under the 毘 banner of the war god Bishamonten.'},
 echigocav:{n:'Echigo Kiba-musha',c:'cav',men:35,cost:300,up:52,atk:9,def:9,chg:14,mor:11,spd:1.85,tier:1,fac:'ues',d:'Snow-hardened Echigo riders, the hammer of the kuruma-gakari wheeling attack.'},
 gojiki:{n:'Gojiki-zonae',c:'inf',men:60,cost:300,up:52,atk:9,def:13,chg:3,mor:12,spd:.9,anti:9,tier:2,fac:'hoj',d:'The five coloured banner corps of the Hōjō: steady armoured spearmen.'},
 fuma:{n:'Fūma-tō',c:'rng',men:40,cost:230,up:40,atk:9,def:4,chg:5,mor:9,spd:1.3,rng:90,mis:9,ammo:6,rel:5,ap:1,tier:1,fac:'hoj',d:'Fūma Kotarō’s raiders: night attacks, fire and thrown blades.'},
 mikawa:{n:'Mikawa Bushi',c:'inf',men:60,cost:240,up:42,atk:9,def:10,chg:3,mor:12,spd:.95,anti:5,tier:1,fac:'ima',d:'Stubborn Matsudaira retainers of Mikawa, serving the Imagawa as vassals.'},
 imabow:{n:'Tōkaidō Yumi Samurai',c:'rng',men:50,cost:260,up:44,atk:7,def:7,chg:2,mor:9,spd:1,rng:215,mis:9,ammo:24,rel:4,tier:2,fire:1,fac:'ima',d:'Imagawa archers schooled in the old Ogasawara rites of the bow.'},
 datekuro:{n:'Date Kuro-gusoku',c:'inf',men:60,cost:300,up:52,atk:10,def:13,chg:3,mor:12,spd:.9,anti:7,tier:2,fac:'dat',d:'Samurai in black-lacquered armour, the colour of the north.'},
 datekiba:{n:'Date Kiba-teppō',c:'cav',men:35,cost:420,up:72,atk:7,def:8,chg:8,mor:11,spd:1.9,rng:120,mis:12,ammo:10,rel:7,ap:1,shock:1,gun:1,tier:2,yr:1580,fac:'dat',d:'Mounted gunners who fire from the saddle, then charge.'},
 murakami:{n:'Murakami Suigun Raiders',c:'rng',men:50,cost:220,up:38,atk:7,def:5,chg:4,mor:9,spd:1.1,rng:90,mis:12,ammo:6,rel:6,fire:1,shock:1,tier:1,fac:'mor',d:'Inland Sea pirates who hurl hōroku-hiya fire-bombs.'},
 ryokawa:{n:'Ryōkawa Yari Samurai',c:'inf',men:60,cost:270,up:46,atk:9,def:11,chg:3,mor:11,spd:.95,anti:8,tier:2,fac:'mor',d:'The spearmen of the “two rivers”, Kikkawa and Kobayakawa.'},
 juyushi:{n:'Amago Jūyūshi',c:'inf',men:30,cost:380,up:64,atk:16,def:12,chg:6,mor:16,spd:1.05,ap:1,tier:2,castle:1,fac:'ama',d:'The Ten Braves of the Amago, sworn to the clan to the last.'},
 tatara:{n:'Tatara Iron Yari',c:'inf',men:60,cost:240,up:42,atk:7,def:11,chg:3,mor:9,spd:.9,anti:8,tier:1,fac:'ama',d:'Spearmen armoured in Izumo’s own tatara-smelted iron.'},
 shimgun:{n:'Shimazu Teppō',c:'rng',men:50,cost:210,up:36,atk:5,def:4,chg:1,mor:8,spd:1,rng:155,mis:14,ammo:16,rel:8,ap:1,shock:1,gun:1,tier:1,yr:1549,fac:'shi',d:'The first guns fired in a Japanese battle, at Kajiki in 1549.'},
 satsuma:{n:'Satsuma Bushi',c:'inf',men:50,cost:230,up:40,atk:12,def:7,chg:5,mor:13,spd:1.05,tier:1,fac:'shi',d:'Satsuma swordsmen who expect to win or die.'},
 kunikuzushi:{n:'Kunikuzushi',c:'art',men:16,cost:520,up:84,atk:2,def:2,chg:0,mor:7,spd:.4,rng:460,mis:40,ammo:14,rel:11,ap:1,splash:1,shock:1,wall:1,gun:1,tier:2,yr:1576,fac:'oto',d:'“Destroyer of provinces”: Portuguese breech-loading guns bought by Ōtomo Sōrin.'},
 kirishitan:{n:'Kirishitan Samurai',c:'inf',men:60,cost:280,up:48,atk:10,def:11,chg:3,mor:13,spd:.95,anti:6,tier:2,yr:1578,fac:'oto',d:'Christian samurai marching under the cross, as Sōrin did after his baptism.'},
 ichiryo:{n:'Ichiryō Gusoku',c:'inf',men:70,cost:110,up:18,atk:6,def:6,chg:3,mor:9,spd:1.05,anti:4,tier:0,fac:'cho',d:'“One set of armour”: farmer-warriors who fight in the morning and plant in the afternoon.'},
 tosagun:{n:'Tosa Teppō',c:'rng',men:50,cost:190,up:32,atk:5,def:4,chg:1,mor:8,spd:1,rng:150,mis:14,ammo:14,rel:9,ap:1,shock:1,gun:1,tier:1,yr:1560,fac:'cho',d:'Chōsokabe gunners, quick to adopt the new weapon.'},
 sakaigun:{n:'Sakai Teppō-shū',c:'rng',men:50,cost:240,up:40,atk:5,def:5,chg:1,mor:8,spd:.95,rng:160,mis:15,ammo:16,rel:8,ap:1,shock:1,gun:1,tier:1,yr:1550,city:1,fac:'miy',d:'Gunners armed from the foundries of Sakai, Japan’s gun-making city.'},
 awacav:{n:'Awa Kiba-musha',c:'cav',men:35,cost:300,up:52,atk:9,def:9,chg:14,mor:10,spd:1.85,tier:1,fac:'miy',d:'Miyoshi horsemen from the clan’s home province across the strait.'},
 asaodachi:{n:'Asakura Ōdachi',c:'inf',men:45,cost:300,up:52,atk:15,def:7,chg:6,mor:11,spd:1,ap:1,tier:2,fac:'asa',d:'Huge field swords like the one Makara Naotaka swung at Anegawa.'},
 asacav:{n:'Asakura Yari Cavalry',c:'cav',men:35,cost:340,up:60,atk:9,def:10,chg:15,mor:10,spd:1.75,tier:1,fac:'asa',d:'Echizen samurai riders of Ichijōdani.'},
 ikkomonk:{n:'Ikkō Warrior Monks',c:'inf',men:60,cost:220,up:36,atk:10,def:8,chg:4,mor:14,spd:1,anti:6,ap:1,tier:0,fac:'ikk',d:'Monks with naginata who chant Namu Amida Butsu as they charge.'},
 ikkozealot:{n:'Ikkō Zealots',c:'inf',men:90,cost:70,up:12,atk:4,def:3,chg:2,mor:9,spd:1,tier:0,fac:'ikk',d:'Peasant believers promised paradise for dying in battle.'},
 ikkogun:{n:'Ikkō Teppō Monks',c:'rng',men:50,cost:230,up:38,atk:6,def:5,chg:1,mor:12,spd:.95,rng:155,mis:14,ammo:16,rel:8,ap:1,shock:1,gun:1,tier:1,yr:1555,fac:'ikk',d:'Gunners of the Hongan-ji, trained alongside the Saika of Kii.'},
 // event armies
 wako:{n:'Wakō Raiders',c:'inf',men:50,cost:200,up:34,atk:10,def:6,chg:5,mor:9,spd:1.1,tier:99,d:'Japanese and Chinese pirates with long swords.'},
 wakoarch:{n:'Wakō Archers',c:'rng',men:50,cost:180,up:30,atk:5,def:4,chg:2,mor:7,spd:1.05,rng:170,mis:7,ammo:18,rel:4,fire:1,tier:99,d:'Pirate bowmen who burn what they cannot carry.'},
 ainuarch:{n:'Ainu Hunters',c:'rng',men:45,cost:160,up:26,atk:5,def:3,chg:2,mor:9,spd:1.15,rng:150,mis:9,ammo:16,rel:4,ap:1,tier:99,d:'Hunters whose arrows carry aconite poison.'},
 ainuwar:{n:'Ainu Warriors',c:'inf',men:50,cost:170,up:28,atk:8,def:5,chg:5,mor:10,spd:1.1,tier:99,d:'Warriors of the kotan with emushi swords and wooden armour.'},
 // mercenaries (hired from regional pools)
 ronin:{n:'Rōnin',c:'inf',men:50,cost:220,up:44,atk:10,def:7,chg:4,mor:8,spd:1,merc:'kanto',tier:99,d:'Masterless samurai who sell their swords.'},
 bando:{n:'Bandō Musha',c:'cav',men:35,cost:300,up:58,atk:9,def:9,chg:14,mor:9,spd:1.8,merc:'kanto',tier:99,d:'Kantō horse-warriors of old warrior families.'},
 nanbuhorse:{n:'Nanbu Horsemen',c:'cav',men:40,cost:240,up:46,atk:7,def:6,chg:10,mor:8,spd:2,merc:'tohoku',tier:99,d:'Riders on the great horses of Nanbu.'},
 matagi:{n:'Matagi Hunters',c:'rng',men:40,cost:180,up:36,atk:5,def:3,chg:2,mor:8,spd:1.1,rng:175,mis:8,ammo:16,rel:4,merc:'tohoku',tier:99,d:'Mountain bear-hunters of the north, deadly shots.'},
 sohei:{n:'Sōhei',c:'inf',men:50,cost:240,up:46,atk:10,def:8,chg:4,mor:11,spd:1,anti:6,ap:1,merc:'kinai',tier:99,d:'Warrior monks of the great temples of Nara and Mount Hiei.'},
 saika:{n:'Saika-shū',c:'rng',men:50,cost:280,up:54,atk:6,def:5,chg:1,mor:10,spd:1,rng:165,mis:16,ammo:18,rel:8,ap:1,shock:1,gun:1,yr:1555,merc:'kii',tier:99,d:'The finest gunners in Japan, from the Saika league of Kii.'},
 negoro:{n:'Negoro-shū',c:'rng',men:50,cost:260,up:50,atk:8,def:6,chg:3,mor:10,spd:1,rng:150,mis:14,ammo:14,rel:9,ap:1,shock:1,gun:1,yr:1555,merc:'kii',tier:99,d:'Gun-armed warrior monks of the Negoro-ji temple.'},
 shinobi:{n:'Iga Shinobi',c:'rng',men:30,cost:260,up:52,atk:10,def:4,chg:6,mor:9,spd:1.4,rng:90,mis:9,ammo:6,rel:4,ap:1,merc:'iga',tier:99,d:'Hired from the Iga and Kōga leagues for raids, fire and confusion.'},
 ikkomerc:{n:'Ikkō Believers',c:'inf',men:80,cost:120,up:22,atk:5,def:4,chg:2,mor:9,spd:1,merc:'hokuriku',tier:99,d:'Pure Land peasants who will fight for a lord the temple favours.'},
 kaizoku:{n:'Kaizoku',c:'inf',men:50,cost:220,up:42,atk:9,def:6,chg:4,mor:8,spd:1.1,rng:70,mis:8,ammo:4,rel:5,merc:'seto',tier:99,d:'Inland Sea pirates hired by the season.'},
 matsura:{n:'Matsura-tō Raiders',c:'inf',men:50,cost:210,up:40,atk:10,def:6,chg:5,mor:8,spd:1.1,merc:'kyushu',tier:99,d:'Sea-raiders of the Matsura league of Hizen.'},
 ainumerc:{n:'Ainu Archers',c:'rng',men:40,cost:170,up:32,atk:5,def:3,chg:2,mor:8,spd:1.1,rng:150,mis:9,ammo:14,rel:4,ap:1,merc:'ezo',tier:99,d:'Ainu hunters with poisoned arrows, paid in rice and sake.'},
 yamabushi:{n:'Yamabushi',c:'inf',men:40,cost:200,up:40,atk:9,def:6,chg:4,mor:11,spd:1.15,merc:'chubu',tier:99,d:'Mountain ascetics who know every hidden path.'}};
const UNIQ={oda:['odapike','odagun','horo'],tak:['takcav','akazonae','kanahori'],ues:['bishamon','echigocav'],hoj:['gojiki','fuma'],ima:['mikawa','imabow'],dat:['datekuro','datekiba'],mor:['murakami','ryokawa'],ama:['juyushi','tatara'],shi:['shimgun','satsuma'],oto:['kunikuzushi','kirishitan'],cho:['ichiryo','tosagun'],miy:['sakaigun','awacav'],asa:['asaodachi','asacav'],ikk:['ikkomonk','ikkozealot','ikkogun']};
// first unique unit available at the start (some arrive later in history)
const UNIQ0={oda:'odapike',tak:'takcav',ues:'echigocav',hoj:'gojiki',ima:'mikawa',dat:'datekuro',mor:'murakami',ama:'tatara',shi:'satsuma',oto:'maa',cho:'ichiryo',miy:'awacav',asa:'asacav',ikk:'ikkomonk'};
const EVREC={wak:['wako','wakoarch'],ake:['spear','handgun','maa','archer','sergeant','pike'],ain:['ainuarch','ainuwar']};
const MERC={kanto:{n:'Kantō',u:['ronin','bando']},tohoku:{n:'Tōhoku',u:['nanbuhorse','matagi']},kinai:{n:'Kinai',u:['sohei','ronin']},kii:{n:'Kii',u:['saika','negoro']},iga:{n:'Iga & Kōga',u:['shinobi','ronin']},hokuriku:{n:'Hokuriku',u:['ikkomerc','sohei']},chubu:{n:'Chūbu mountains',u:['yamabushi','ronin']},seto:{n:'Inland Sea',u:['kaizoku','ronin']},kyushu:{n:'Kyūshū',u:['matsura','ronin']},ezo:{n:'Ezo',u:['ainumerc','matagi']}};
const SHIP={cog:{n:'Kobaya',cost:220,up:22,str:9,cap:5,port:1},galley:{n:'Sekibune',cost:380,up:40,str:18,cap:6,port:2},carrack:{n:'Atakebune',cost:620,up:60,str:32,cap:10,port:3,yr:1570}};
const BLD={farm:{n:'Rice Paddies',cost:[150,300,600],d:'Population growth and +12 koku-gold a level'},market:{n:'Market',cost:[200,420,800],d:'+25% tax income a level',cityMax:3,castleMax:1},barracks:{n:'Barracks',cost:[250,500,900],d:'Unlocks better foot, missiles and guns'},stables:{n:'Stables',cost:[220,460,850],d:'Unlocks better cavalry',cityMax:2},walls:{n:'Castle Walls',cost:[220,450,800],d:'Garrison, siege length, battle walls (earth, then ishigaki stone)'},church:{n:'Temple',cost:[180,380,700],d:'+8 order, religious conversion, court favour'},guard:{n:'Garrison Quarters',cost:[180,360,700],d:'Extra soldiers in the castle garrison'},port:{n:'Port',cost:[200,420,750],d:'Ships, sea trade'}};
const TIERS=[{n:'Village',c:'Toride',pop:0,max:1},{n:'Town',c:'Yamajiro',pop:2500,max:2},{n:'Castle Town',c:'Hirayamajiro',pop:6000,max:3},{n:'Great City',c:'Great Castle',pop:15000,max:3}];
const TERR={plains:{n:'Plains',mc:3},hills:{n:'Hills',mc:4},forest:{n:'Forest',mc:4},marsh:{n:'Paddies & marsh',mc:5},mountains:{n:'Mountains',mc:6}};
let RIVERS=[];
const BRIDGES=['Kyoto','Ishiyama','Owari','Okazaki','Suruga','Edo','Kawagoe','Kōzuke','Mino','Settsu','Hakata','Chikugo','Yamagata','Date','Natori','Kasai','Sanjō','Kaizu','Tōtōmi','Kawachi','Sakai','Nagashima','Hitachi','Koga','Kumamoto','Akita','Shōnai'];
const PASSES=[['Kannonji','Mino'],['Kai','Suruga'],['Sagami','Izu'],['Kai','Suwa'],['Kōzuke','Saku'],['Kōzuke','Numata'],['Kasugayama','Kaizu'],['Tsuruga','Odani'],['Hida','Etchū'],['Kiso','Mino'],['Ina','Okazaki'],['Aizu','Yonezawa'],['Shirakawa','Nasu'],['Tamba','Kyoto'],['Yamato','Ise'],['Iga','Ise'],['Aki','Iwami'],['Mimasaka','Bizen'],['Okō','Iyo'],['Hitoyoshi','Satsuma'],['Akizuki','Hita'],['Yamagata','Date']];
function rel0(n){const d=PDX.find(x=>x[0]===n),m=d&&d[10]||[95,4,0,1];return{cat:m[0],ort:m[1],mus:m[2],pag:m[3]}}
const PERK={
 archer:{n:'Master of Archers',d:'Missile units reload 20% faster',m:{rel:.8}},
 marks:{n:'Marksman',d:'+15% missile range',m:{rng:1.15}},
 iron:{n:'Iron Wall',d:'+2 defence for all units',m:{def:2}},
 fierce:{n:'Fierce',d:'+2 attack for all units',m:{atk:2}},
 horse:{n:'Cavalry Commander',d:'+4 cavalry charge',m:{chg:4}},
 inspire:{n:'Inspiring',d:'+10 morale',m:{mor:10}},
 pikem:{n:'Spear Master',d:'+4 anti-cavalry for spears',m:{anti:4}},
 tactic:{n:'Tactician',d:'Units tire 40% slower',m:{fat:.6}},
 logist:{n:'Logistician',d:'+3 campaign movement'},
 engineer:{n:'Siege Engineer',d:'Builds siege equipment twice as fast'},
 quarter:{n:'Quartermaster',d:'-20% army upkeep'},
 drill:{n:'Drillmaster',d:'Army reinforces 50% faster'},
 scout:{n:'Scout',d:'Sees enemy armies two provinces away'},
 just:{n:'Just',d:'+15 public order where stationed'},
 brutal:{n:'Brutal',d:'+50% loot when sacking, -10 order where stationed'},
 coward:{n:'Cowardly',d:'-8 morale',m:{mor:-8},bad:1},
 drunk:{n:'Sake-soaked',d:'-1 defence',m:{def:-1},bad:1},
 rash:{n:'Rash',d:'+2 charge but -6 morale',m:{chg:2,mor:-6},bad:1},
 slow:{n:'Sluggish',d:'-3 campaign movement',bad:1},
 // traits earned by deeds (tr:1)
 cruel:{n:'Cruel',d:'Enemies lose 4 morale facing him; -5 order where he governs',m:{dread:4},tr:1},
 merciful:{n:'Merciful',d:'+6 order where he governs; better reputation',tr:1},
 patient:{n:'Patient Besieger',d:'Sieges force surrender one turn sooner',tr:1},
 brave:{n:'Brave',d:'+6 morale',m:{mor:6},tr:1},
 builder:{n:'Builder',d:'Construction in his province is a turn faster',tr:1},
 admin:{n:'Able Administrator',d:'+12% income where he governs',tr:1},
 corrupt:{n:'Corrupt',d:'-15% income where he governs',tr:1,bad:1}};
const RET={engineerR:{n:'Anō Stonemason',d:'Siege equipment builds 50% faster'},bodyguard:{n:'Loyal Bodyguard',d:'+2 loyalty; guard +2 defence',m:{gdef:2}},chronicler:{n:'Scribe',d:'+5 reputation gains'},quarterR:{n:'Quartermaster',d:'-10% army upkeep'},chaplain:{n:'Zen Adviser',d:'+4 morale; faster conversion where stationed',m:{mor:4}},scoutR:{n:'Monomi Scout',d:'+2 campaign movement'},banker:{n:'Sakai Merchant',d:'+6% income where he governs'},herald:{n:'Tea Master',d:'Better odds in diplomacy'}};
const AG={spy:{n:'Shinobi',cost:300,l:'S',d:'Reveals nearby armies, incites unrest, opens gates.'},assassin:{n:'Assassin',cost:400,l:'A',d:'Kills enemy generals and agents, sabotages buildings.'},diplomat:{n:'Emissary',cost:350,l:'E',d:'Improves relations, bribes independent lords and their armies.'},merchant:{n:'Merchant',cost:300,l:'M',d:'Earns trade income from the resource where he stands.'},priest:{n:'Monk',cost:250,l:'K',d:'Converts the population, calms sectarian unrest and earns court favour.'}};
// name, lon, lat, wealth, owner, walls, capital, resource, terrain, castle, religion [shinbutsu,ikko,kirishitan,ainu] or 0, mercenary region
const PDX=[
// Kinai
['Kyoto',135.76,35.03,200,'pap',3,0,'silk','plains',0,[90,10,0,0],'kinai'],['Settsu',135.5,34.86,110,'miy',1,1,'sake','plains',1,[80,20,0,0],'kinai'],['Ishiyama',135.52,34.67,130,'ikk',2,1,'rice','marsh',1,[25,75,0,0],'kinai'],
['Sakai',135.47,34.56,170,'reb',1,0,'copper','plains',0,[85,15,0,0],'kii'],['Kawachi',135.62,34.5,85,'reb',1,0,'rice','plains',0,[85,15,0,0],'kinai'],['Yamato',135.83,34.66,95,'reb',1,0,'sake','hills',0,0,'kinai'],
['Kii',135.25,34.12,75,'reb',1,0,'timber','mountains',0,[70,30,0,0],'kii'],['Kumano',135.82,33.76,45,'reb',0,0,'timber','mountains',0,0,'kii'],['Iga',136.13,34.77,45,'reb',1,0,'timber','mountains',1,0,'iga'],
['Kannonji',136.15,35.13,110,'reb',2,0,'rice','plains',1,[85,15,0,0],'iga'],['Odani',136.27,35.47,75,'reb',1,0,'rice','hills',1,[85,15,0,0],'kinai'],['Tamba',135.25,35.1,65,'reb',1,0,'timber','hills',1,0,'kinai'],
['Tango',135.12,35.55,55,'reb',1,0,'silk','hills',0,0,'kinai'],['Wakasa',135.75,35.46,60,'reb',1,0,'fish','hills',0,0,'kinai'],['Awaji',134.85,34.36,45,'miy',0,0,'salt','hills',0,0,'seto'],
// Tokaido
['Ise',136.45,34.58,85,'reb',1,0,'pottery','hills',0,0,'iga'],['Nagashima',136.67,35.12,70,'ikk',1,0,'fish','marsh',0,[35,65,0,0],'hokuriku'],['Shima',136.82,34.4,40,'reb',0,0,'fish','hills',0,0,'iga'],
['Owari',136.88,35.2,125,'oda',1,1,'rice','plains',0,[85,15,0,0],'chubu'],['Chita',136.88,34.9,60,'oda',0,0,'salt','plains',0,0,'chubu'],['Okazaki',137.17,34.96,80,'ima',1,0,'rice','plains',1,[70,30,0,0],'chubu'],
['Yoshida',137.4,34.77,60,'ima',1,0,'fish','plains',0,0,'chubu'],['Tōtōmi',137.85,34.78,80,'ima',1,0,'tea','plains',0,0,'chubu'],['Suruga',138.38,34.98,120,'ima',2,1,'tea','hills',0,0,'chubu'],
['Izu',138.95,34.96,50,'hoj',1,0,'gold','mountains',1,0,'kanto'],['Kai',138.57,35.67,90,'tak',1,1,'gold','mountains',1,0,'chubu'],['Sagami',139.15,35.26,115,'hoj',3,1,'fish','hills',1,0,'kanto'],
['Edo',139.75,35.7,80,'hoj',1,0,'rice','marsh',0,0,'kanto'],['Kawagoe',139.48,35.93,75,'hoj',1,0,'rice','plains',1,0,'kanto'],['Kazusa',140.07,35.33,60,'reb',1,0,'fish','hills',1,0,'kanto'],
['Shimōsa',140.22,35.73,75,'reb',1,0,'rice','plains',0,0,'kanto'],['Koga',139.72,36.18,60,'reb',1,0,'rice','marsh',0,0,'kanto'],['Hitachi',140.5,36.58,85,'reb',1,0,'gold','hills',1,0,'kanto'],
['Mito',140.4,36.33,60,'reb',0,0,'rice','plains',0,0,'kanto'],
// Tosando
['Mino',136.76,35.43,110,'reb',2,0,'paper','plains',1,[85,15,0,0],'chubu'],['Hida',137.25,36.14,40,'reb',0,0,'timber','mountains',1,[80,20,0,0],'chubu'],['Kiso',137.7,35.85,40,'reb',1,0,'timber','mountains',1,0,'chubu'],
['Ina',138.0,35.78,50,'tak',1,0,'horses','mountains',1,0,'chubu'],['Suwa',138.12,36.05,60,'tak',1,0,'silk','mountains',0,0,'chubu'],['Fukashi',137.97,36.24,65,'tak',1,0,'rice','hills',1,0,'chubu'],
['Saku',138.43,36.27,55,'tak',1,0,'horses','hills',1,0,'chubu'],['Kaizu',138.2,36.6,65,'reb',1,0,'rice','plains',1,0,'chubu'],['Kōzuke',139.02,36.37,85,'reb',1,0,'silk','plains',1,0,'kanto'],
['Numata',139.05,36.65,45,'reb',1,0,'timber','mountains',1,0,'kanto'],['Shimotsuke',139.88,36.56,75,'reb',1,0,'iron','plains',0,0,'kanto'],['Nasu',140.0,36.93,45,'reb',0,0,'horses','hills',0,0,'tohoku'],
['Aizu',139.93,37.49,85,'reb',2,0,'lacquer','mountains',1,0,'tohoku'],['Shirakawa',140.22,37.13,50,'reb',1,0,'horses','hills',1,0,'tohoku'],['Iwaki',140.9,37.05,55,'reb',0,0,'fish','hills',0,0,'tohoku'],
['Sōma',140.92,37.79,50,'reb',1,0,'horses','plains',0,0,'tohoku'],['Date',140.47,37.8,75,'dat',1,0,'silk','plains',0,0,'tohoku'],['Nihonmatsu',140.43,37.58,50,'reb',1,0,'rice','hills',1,0,'tohoku'],
['Shiroishi',140.62,38.0,50,'dat',1,0,'rice','hills',1,0,'tohoku'],['Natori',140.87,38.25,60,'reb',1,0,'rice','plains',0,0,'tohoku'],['Ōsaki',140.95,38.58,60,'reb',1,0,'rice','plains',0,0,'tohoku'],
['Kasai',141.12,38.92,50,'reb',1,0,'gold','hills',1,0,'tohoku'],['Hienuki',141.12,39.43,45,'reb',0,0,'horses','hills',0,0,'tohoku'],['Sannohe',141.27,40.38,60,'reb',1,0,'horses','hills',1,0,'tohoku'],
['Tsugaru',140.47,40.6,55,'reb',1,0,'timber','plains',1,0,'tohoku'],['Yonezawa',140.12,37.92,70,'dat',1,1,'silk','hills',1,0,'tohoku'],['Yamagata',140.33,38.25,70,'reb',1,0,'rice','plains',1,0,'tohoku'],
['Shōnai',139.83,38.74,60,'reb',1,0,'rice','plains',0,0,'tohoku'],['Akita',140.1,39.72,55,'reb',1,0,'timber','plains',0,0,'tohoku'],['Yokote',140.55,39.3,45,'reb',0,0,'rice','hills',1,0,'tohoku'],
// Hokurikudo
['Kasugayama',138.22,37.14,100,'ues',2,1,'salt','hills',1,0,'hokuriku'],['Sakado',138.93,37.05,55,'ues',1,0,'rice','mountains',1,0,'hokuriku'],['Sanjō',138.95,37.63,70,'ues',1,0,'rice','plains',0,0,'hokuriku'],
['Agakita',139.47,38.2,50,'ues',1,0,'fish','hills',1,0,'hokuriku'],['Sado',138.37,38.03,45,'reb',0,0,'silver','hills',0,0,'hokuriku'],['Etchū',137.2,36.68,75,'reb',1,0,'rice','plains',0,[55,45,0,0],'hokuriku'],
['Noto',136.95,37.04,60,'reb',2,0,'fish','hills',1,[75,25,0,0],'hokuriku'],['Kaga',136.65,36.53,90,'ikk',1,0,'lacquer','plains',0,[15,85,0,0],'hokuriku'],['Echizen',136.25,36.0,110,'asa',1,1,'paper','hills',1,[75,25,0,0],'hokuriku'],
['Ōno',136.5,35.97,50,'asa',1,0,'timber','mountains',1,0,'hokuriku'],['Tsuruga',136.06,35.64,60,'asa',1,0,'fish','hills',0,0,'hokuriku'],
// San'indo
['Tajima',134.83,35.42,60,'reb',1,0,'silver','mountains',1,0,'seto'],['Inaba',134.23,35.48,60,'reb',1,0,'rice','hills',0,0,'seto'],['Hōki',133.52,35.4,65,'ama',1,0,'iron','hills',0,0,'seto'],
['Izumo',133.0,35.33,100,'ama',2,1,'iron','hills',1,0,'seto'],['Iwami',132.45,35.05,70,'reb',1,0,'silver','mountains',1,0,'seto'],['Tsuwano',131.77,34.47,45,'reb',1,0,'paper','mountains',1,0,'seto'],
['Oki',133.27,36.2,30,'reb',0,0,'fish','hills',0,0,'seto'],
// San'yodo
['Mimasaka',133.95,35.07,55,'ama',1,0,'iron','mountains',1,0,'seto'],['Himeji',134.69,34.84,80,'reb',1,0,'salt','plains',0,0,'seto'],['Miki',135.0,34.82,60,'reb',1,0,'rice','hills',1,0,'kinai'],
['Bizen',133.93,34.68,80,'reb',1,0,'pottery','plains',0,0,'seto'],['Bitchū',133.62,34.82,60,'reb',1,0,'iron','hills',1,0,'seto'],['Bingo',133.25,34.6,60,'mor',1,0,'salt','hills',0,0,'seto'],
['Aki',132.68,34.67,75,'mor',2,1,'rice','mountains',1,0,'seto'],['Takehara',132.95,34.36,55,'mor',1,0,'salt','hills',0,0,'seto'],['Suō',131.47,34.18,130,'reb',2,0,'silk','hills',0,0,'seto'],
['Nagato',131.0,34.15,70,'reb',1,0,'copper','hills',0,0,'kyushu'],
// Nankaido (Shikoku)
['Awa',134.4,34.05,80,'miy',1,0,'indigo','plains',0,0,'seto'],['Sanuki',133.95,34.27,75,'miy',1,0,'salt','plains',0,0,'seto'],['Iyo',132.8,33.83,70,'reb',1,0,'fish','hills',0,0,'seto'],
['Uwajima',132.57,33.25,50,'reb',1,0,'fish','mountains',1,0,'seto'],['Okō',133.67,33.6,50,'cho',1,1,'rice','hills',1,0,'seto'],['Motoyama',133.57,33.78,40,'cho',1,0,'timber','mountains',1,0,'seto'],
['Nakamura',132.93,33.03,60,'reb',1,0,'paper','hills',0,0,'seto'],['Muroto',134.05,33.42,40,'reb',0,0,'fish','mountains',0,0,'seto'],
// Saikaido (Kyushu and islands)
['Hakata',130.42,33.58,120,'reb',1,0,'silk','plains',0,0,'kyushu'],['Akizuki',130.7,33.45,55,'reb',1,0,'rice','hills',1,0,'kyushu'],['Buzen',131.0,33.62,65,'reb',1,0,'copper','hills',1,0,'kyushu'],
['Chikugo',130.5,33.25,75,'oto',1,0,'rice','plains',0,0,'kyushu'],['Bungo',131.6,33.22,110,'oto',2,1,'silver','hills',0,0,'kyushu'],['Hita',130.93,33.32,45,'oto',1,0,'timber','mountains',1,0,'kyushu'],
['Saga',130.3,33.25,70,'reb',1,0,'pottery','plains',0,0,'kyushu'],['Hirado',129.55,33.33,70,'reb',1,0,'silk','hills',0,0,'kyushu'],['Ōmura',129.95,32.9,55,'reb',1,0,'fish','hills',0,0,'kyushu'],
['Shimabara',130.3,32.7,60,'reb',1,0,'fish','hills',0,0,'kyushu'],['Kumamoto',130.7,32.8,80,'reb',1,0,'rice','plains',1,0,'kyushu'],['Aso',131.12,32.9,40,'reb',0,0,'horses','mountains',1,0,'kyushu'],
['Hitoyoshi',130.77,32.22,50,'reb',1,0,'timber','mountains',1,0,'kyushu'],['Hyūga',131.4,32.1,70,'reb',1,0,'timber','plains',0,0,'kyushu'],['Nobeoka',131.66,32.58,45,'reb',1,0,'timber','hills',1,0,'kyushu'],
['Obi',131.33,31.65,45,'reb',1,0,'timber','hills',1,0,'kyushu'],['Satsuma',130.55,31.6,85,'shi',1,1,'iron','hills',1,0,'kyushu'],['Sendai',130.3,31.83,55,'shi',1,0,'fish','hills',0,0,'kyushu'],
['Ōsumi',130.78,31.75,60,'shi',1,0,'horses','hills',0,0,'kyushu'],['Kimotsuki',130.88,31.35,45,'reb',1,0,'fish','hills',1,0,'kyushu'],['Tanegashima',130.98,30.65,40,'shi',0,0,'iron','plains',0,0,'kyushu'],
['Tsushima',129.3,34.25,40,'reb',1,0,'fish','mountains',1,0,'kyushu'],['Iki',129.72,33.78,30,'reb',0,0,'fish','plains',0,0,'kyushu'],['Gotō',128.8,32.7,30,'reb',0,0,'fish','hills',0,0,'kyushu'],
// Ezo
['Matsumae',140.12,41.47,40,'reb',1,0,'kelp','hills',1,[75,0,0,25],'ezo'],['Hakodate',140.75,41.82,35,'reb',0,0,'kelp','hills',0,[45,0,0,55],'ezo'],['Oshamambe',140.4,42.48,30,'reb',0,0,'furs','forest',0,[5,0,0,95],'ezo'],
['Iburi',141.05,42.5,30,'reb',0,0,'furs','forest',0,[0,0,0,100],'ezo'],['Ishikari',141.45,43.1,35,'reb',0,0,'fish','forest',0,[0,0,0,100],'ezo'],['Hidaka',142.4,42.45,30,'reb',0,0,'furs','forest',0,[0,0,0,100],'ezo'],
['Tokachi',143.15,42.8,30,'reb',0,0,'furs','forest',0,[0,0,0,100],'ezo']];
const PD=PDX.map(d=>{const [x,y]=PROJ.f(d[1],d[2]);return[d[0],Math.round(x),Math.round(y),d[3],d[4],d[5],d[6],d[7]]});
const CIRC={Kinai:['Kyoto','Settsu','Ishiyama','Sakai','Kawachi','Yamato','Kii','Kumano','Iga','Kannonji','Odani','Tamba','Tango','Wakasa','Awaji'],'Tōkaidō':['Ise','Nagashima','Shima','Owari','Chita','Okazaki','Yoshida','Tōtōmi','Suruga','Izu','Kai','Sagami','Edo','Kawagoe','Kazusa','Shimōsa','Koga','Hitachi','Mito'],'Tōsandō':['Mino','Hida','Kiso','Ina','Suwa','Fukashi','Saku','Kaizu','Kōzuke','Numata','Shimotsuke','Nasu','Aizu','Shirakawa','Iwaki','Sōma','Date','Nihonmatsu','Shiroishi','Natori','Ōsaki','Kasai','Hienuki','Sannohe','Tsugaru','Yonezawa','Yamagata','Shōnai','Akita','Yokote'],'Hokurikudō':['Kasugayama','Sakado','Sanjō','Agakita','Sado','Etchū','Noto','Kaga','Echizen','Ōno','Tsuruga'],'San’indō':['Tajima','Inaba','Hōki','Izumo','Iwami','Tsuwano','Oki'],'San’yōdō':['Mimasaka','Himeji','Miki','Bizen','Bitchū','Bingo','Aki','Takehara','Suō','Nagato'],'Nankaidō':['Awa','Sanuki','Iyo','Uwajima','Okō','Motoyama','Nakamura','Muroto'],'Saikaidō':['Hakata','Akizuki','Buzen','Chikugo','Bungo','Hita','Saga','Hirado','Ōmura','Shimabara','Kumamoto','Aso','Hitoyoshi','Hyūga','Nobeoka','Obi','Satsuma','Sendai','Ōsumi','Kimotsuki','Tanegashima','Tsushima','Iki','Gotō'],Ezo:['Matsumae','Hakodate','Oshamambe','Iburi','Ishikari','Hidaka','Tokachi']};
// the old province (kuni) a castle-town province belongs to
const KUNI={Kyoto:'Yamashiro',Ishiyama:'Settsu',Sakai:'Izumi',Kannonji:'Ōmi',Odani:'Ōmi',Kumano:'Kii',Nagashima:'Ise',Chita:'Owari',Okazaki:'Mikawa',Yoshida:'Mikawa',Edo:'Musashi',Kawagoe:'Musashi',Koga:'Shimōsa',Mito:'Hitachi',Kiso:'Shinano',Ina:'Shinano',Suwa:'Shinano',Fukashi:'Shinano',Saku:'Shinano',Kaizu:'Shinano',Numata:'Kōzuke',Nasu:'Shimotsuke',Aizu:'Mutsu',Shirakawa:'Mutsu',Iwaki:'Mutsu',Sōma:'Mutsu',Date:'Mutsu',Nihonmatsu:'Mutsu',Shiroishi:'Mutsu',Natori:'Mutsu',Ōsaki:'Mutsu',Kasai:'Mutsu',Hienuki:'Mutsu',Sannohe:'Mutsu',Tsugaru:'Mutsu',Yonezawa:'Dewa',Yamagata:'Dewa',Shōnai:'Dewa',Akita:'Dewa',Yokote:'Dewa',Kasugayama:'Echigo',Sakado:'Echigo',Sanjō:'Echigo',Agakita:'Echigo',Ōno:'Echizen',Tsuruga:'Echizen',Tsuwano:'Iwami',Himeji:'Harima',Miki:'Harima',Takehara:'Aki',Uwajima:'Iyo',Okō:'Tosa',Motoyama:'Tosa',Nakamura:'Tosa',Muroto:'Tosa',Hakata:'Chikuzen',Akizuki:'Chikuzen',Saga:'Hizen',Hirado:'Hizen',Ōmura:'Hizen',Shimabara:'Hizen',Kumamoto:'Higo',Aso:'Higo',Hitoyoshi:'Higo',Nobeoka:'Hyūga',Obi:'Hyūga',Sendai:'Satsuma',Kimotsuki:'Ōsumi',Tanegashima:'Ōsumi',Gotō:'Hizen',Matsumae:'Oshima',Hakodate:'Oshima'};
const REGION=Object.fromEntries(Object.entries(CIRC).flatMap(([c,ns])=>ns.map(n=>[n,KUNI[n]||c])));
const LINKS=[];
const TERRMAP=Object.fromEntries(PDX.map(d=>[d[0],d[8]]));
const CASTLES=PDX.filter(d=>d[9]).map(d=>d[0]);
const RES={rice:['Rice',10],fish:['Fish',6],timber:['Timber',8],iron:['Iron',12],salt:['Salt',10],silk:['Silk',22],tea:['Tea',16],horses:['Horses',12],silver:['Silver',20],gold:['Gold',26],copper:['Copper',14],sake:['Sake',14],lacquer:['Lacquer',16],paper:['Washi paper',12],pottery:['Pottery',14],indigo:['Indigo',12],furs:['Furs',12],kelp:['Kelp',10]};
const TAX=[{n:'Low',m:.8,o:12,g:.5},{n:'Normal',m:1,o:0,g:0},{n:'High',m:1.2,o:-12,g:-.5},{n:'Extortionate',m:1.4,o:-25,g:-1}];
const GT=[['militia','militia'],['militia','spear','archer'],['spear','spear','xbow','militia'],['spear','spear','maa','xbow','xbow']];
const SPEECH={open:['Warriors of {f}! ','Retainers, ','Men of {f}, ','Hear me! '],mid:['the {e} have come to take what is ours.','today we decide who rules these lands.','the {e} think us weak. Prove them wrong.','Hachiman watches this field. Let us earn his favour.','I see more courage in this line than in all of {e}.'],odds:{good:[' We outnumber them, so do not let them slip away.',' Their line is thin. Break it.'],bad:[' They are many, but numbers never won a battle on their own.',' Hold your ground and they will break on us like waves on a rock.'],even:[' Keep your ranks and trust the man beside you.',' Strike together and strike hard.']},close:[' Ei! Ei! Ō!',' Forward!',' For {f}!',' No retreat!']};

const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const SEASON={spring:{n:'Spring',mp:1,grow:1.3,pool:1.25,inc:1,d:'Spring: rice is planted, troop pools refill faster and towns grow; rain is common.'},summer:{n:'Summer',mp:1.15,grow:1,pool:1,inc:1,d:'Summer: armies march further; the rainy season and disease trouble besiegers.'},autumn:{n:'Autumn',mp:1,grow:.8,pool:1,inc:1.15,d:'Autumn: the rice harvest raises tax income; fog is common.'},winter:{n:'Winter',mp:.6,grow:0,pool:.6,inc:.9,d:'Winter: armies move slowly and freeze in enemy land; sieges starve faster; deep snow in the north.'}};
const seasonOf=m=>m>=2&&m<=4?'spring':m>=5&&m<=7?'summer':m>=8&&m<=10?'autumn':'winter';
const SWORKS={lad:{n:'Scaling ladders',cost:60,turns:1,d:'Infantry can climb the walls (slowly, under fire).'},ram:{n:'Battering ram',cost:150,turns:2,d:'Push it to the gate to break it down.'},cat:{n:'Siege catapult',cost:220,turns:3,d:'Hurls stones at walls, gates and defenders.'},tower:{n:'Seirō siege tower',cost:260,turns:4,d:'Push it against a wall; infantry cross where it docks.'}};
const FLAV_DATED=[[1543,'A Portuguese ship blown off course reaches Tanegashima. The lord buys two guns and has his smiths copy them.'],[1551,'Francis Xavier preaches in Yamaguchi. Ōuchi Yoshitaka gives him an empty temple and a puzzled look.'],[1552,'Oda Nobuhide dies. At the funeral his son Nobunaga throws incense at the altar, and Owari decides he is a fool.'],[1555,'At Itsukushima, Mōri Motonari lures Sue Harukata onto the sacred island in a storm and destroys him.'],[1556,'Saitō Dōsan, the Viper of Mino, is killed in battle by his own son.'],[1557,'Emperor Go-Nara dies. The court is so poor that his son’s enthronement must wait three years for a sponsor.'],[1560,'At Okehazama, Imagawa Yoshimoto is surprised in a thunderstorm by a far smaller Oda force and killed.'],[1561,'Nagao Kagetora takes the Uesugi name and the office of Kantō Kanrei at Kamakura.'],[1563,'Ōmura Sumitada is baptised, the first daimyo to become a Christian.'],[1565,'Shogun Ashikaga Yoshiteru is killed in his palace by Miyoshi troops. Legend says he fought with swords stuck in the floor around him.'],[1567,'A son, Bontenmaru, is born to the Date. Smallpox will take his eye and the world will call him the One-Eyed Dragon.'],[1568,'Nobunaga marches into Kyoto with Ashikaga Yoshiaki and makes him shogun. Yoshiaki is grateful, for now.'],[1570,'At Anegawa the Oda and Tokugawa beat the Azai and Asakura. The river is said to have run red.'],[1571,'Nobunaga burns the temples of Mount Hiei. The monks had been warned.'],[1573,'Takeda Shingen dies on campaign. His death is kept secret for three years, which is harder than it sounds.'],[1575,'At Nagashino, ranks of gunners behind a palisade cut down the Takeda cavalry.'],[1576,'Work begins on Azuchi castle. Its painted tower amazes even the Jesuits.'],[1578,'Uesugi Kenshin collapses in his privy and dies. His two adopted sons go to war over the inheritance.'],[1580,'After ten years under siege, the Ishiyama Hongan-ji surrenders.'],[1583,'Hashiba Hideyoshi begins Osaka castle on the ruins of the Ishiyama Hongan-ji.'],[1585,'Hideyoshi is named kampaku. A farmer’s son now speaks for the emperor.'],[1587,'Hideyoshi orders the Jesuits out of Japan, then mostly lets them stay.'],[1588,'The Sword Hunt: farmers must hand over their swords, to be melted down for a giant Buddha.'],[1590,'Odawara falls after a long siege, during which Hideyoshi held tea parties and sent for his wives.'],[1592,'Japanese armies land at Busan. The invasion of Korea begins.'],[1598,'Hideyoshi dies. Five great lords swear to protect his little son.'],[1600,'At Sekigahara, Kobayakawa Hideaki changes sides at the decisive moment. Tokugawa Ieyasu wins Japan.'],[1603,'Tokugawa Ieyasu is made shogun and settles at Edo, a castle town with ambitions.'],[1609,'The Shimazu invade the kingdom of Ryūkyū.'],[1614,'The winter siege of Osaka. Sanada Nobushige builds an earthwork called the Sanada-maru, and the besiegers learn to hate it.']];
const FLAV_RANDOM=[['A fox is seen at the shrine of {p}. The priests cannot agree whether it is a messenger of Inari or just hungry.',null],['The sake brewers of {p} make a vintage so fine the monks declare it medicinal.','mood'],['At an archery display in {p}, {g} misses every target and blames the wind.',null],['A tea master in {p} sells a cracked bowl for the price of a castle.','gold'],['A court noble writes a poem mocking your manners. The shogun pretends not to have read it.','pope'],['A merchant in {p} sells a Portuguese clock that strikes at random. Everyone wants one.','gold'],['A comet appears over {p}. The diviners double their fees.',null],['A wandering monk in {p} predicts the end of the world on Tuesday. Tuesday comes and goes.',null],['A runaway ox at the {p} market flattens a tax collector. The crowd cheers.','cheese'],['A retainer in {p} leaps from the castle tower with kite wings. He walks with a limp ever after.',null],['Wild boar raid the paddies near {p}. The garrison bravely watches them leave.',null],['The abbot of {p} recites sutras against the mosquitoes. They remain unconverted.',null],['A biwa player’s song mocking {g} is the most popular tune in the teahouses of {p}.',null],['An enormous tuna is landed at {p} and claimed by the castle kitchens.','gold'],['Envoys bring {k} a peacock from the southern seas. It eats a great deal.','cost'],['The temple bell of {p} cracks on New Year’s Eve. The bell-founder has left town.',null],['A samurai of {p} challenges a scarecrow to single combat. The scarecrow wins on points.',null],['Pilgrims to the shrine at {p} report a miracle: the inn served fresh rice.','mood'],['A shinobi is caught in {p}. He insists he is a travelling medicine seller.',null],['A renga poetry party at {p} runs for three days. Nobody remembers who won.','mood']];

/* ---------- unit looks: helmet h, armour a, shield s (tate only), weapon w, horse hr, sashimono sm (0 = none) ---------- */
const LOOK={peasant:{h:'kasa',a:'cloth',w:'take',sm:0},militia:{h:'hachi',a:'cloth',w:'spear',sm:0},spear:{h:'jingasa',a:'okegawa',w:'spear'},javelin:{h:'hachi',a:'cloth',w:'stone',sm:0},
 archer:{h:'jingasa',a:'okegawa',w:'yumi'},hobilar:{h:'jingasa',a:'okegawa',w:'spear',hr:'pony'},sword:{h:'kabuto',a:'odoshi',w:'katana'},maa:{h:'kabuto',a:'odoshi',w:'spear'},
 xbow:{h:'kabuto',a:'odoshi',w:'yumi'},sergeant:{h:'kabuto',a:'odoshi',w:'katana',hr:'pony'},handgun:{h:'jingasa',a:'okegawa',w:'gun'},halberd:{h:'kabuto',a:'odoshi',w:'naginata'},
 bill:{h:'kabuto',a:'odoshi',w:'nodachi'},pike:{h:'jingasa',a:'okegawa',w:'pike'},pavise:{h:'jingasa',a:'okegawa',s:'pavise',w:'yumi'},mangonel:{h:'hachi',a:'cloth',w:'none',eng:'mangonel',sm:0},
 knight:{h:'kabutoM',a:'odoshi',w:'lance',hr:'pony'},mxbow:{h:'kabutoM',a:'odoshi',w:'yumi',hr:'pony'},zwei:{h:'kabutoM',a:'odoshi',w:'katana'},plate:{h:'kabutoM',a:'odoshi',w:'lance',hr:'bard'},
 bombard:{h:'jingasa',a:'cloth',w:'none',eng:'bombard',sm:0},ribauld:{h:'jingasa',a:'cloth',w:'none',eng:'ribauld',sm:0},culverin:{h:'jingasa',a:'okegawa',w:'none',eng:'culverin',sm:0},catapult:{h:'hachi',a:'cloth',w:'none',eng:'catapult',sm:0},
 general:{h:'kabutoM',a:'odoshi',w:'katana',hr:'bard',horo:1},
 odapike:{h:'jingasa',a:'okegawa',w:'pike'},odagun:{h:'jingasa',a:'okegawa',w:'gun'},horo:{h:'kabutoM',a:'odoshi',w:'lance',hr:'pony',horo:1},
 takcav:{h:'kabutoM',a:'aka',w:'lance',hr:'pony'},akazonae:{h:'kabutoM',a:'aka',w:'lance',hr:'bard'},kanahori:{h:'hachi',a:'cloth',w:'pick'},
 bishamon:{h:'kabutoM',a:'odoshi',w:'nodachi'},echigocav:{h:'kabuto',a:'odoshi',w:'lance',hr:'pony'},gojiki:{h:'kabuto',a:'odoshi',w:'spear'},fuma:{h:'zukinB',a:'kuro',w:'katana',sm:0},
 mikawa:{h:'kabuto',a:'odoshi',w:'spear'},imabow:{h:'kabuto',a:'odoshi',w:'yumi'},datekuro:{h:'kabutoM',a:'kuro',w:'spear'},datekiba:{h:'kabuto',a:'kuro',w:'gun',hr:'pony'},
 murakami:{h:'hachi',a:'cloth',w:'bomb',sm:0},ryokawa:{h:'kabuto',a:'odoshi',w:'spear'},juyushi:{h:'kabutoM',a:'odoshi',w:'nodachi'},tatara:{h:'kabuto',a:'kuro',w:'spear'},
 shimgun:{h:'jingasa',a:'okegawa',w:'gun'},satsuma:{h:'kabuto',a:'odoshi',w:'katana'},kunikuzushi:{h:'jingasa',a:'okegawa',w:'none',eng:'culverin',sm:0},kirishitan:{h:'kabuto',a:'nanban',w:'spear'},
 ichiryo:{h:'hachi',a:'okegawa',w:'spear'},tosagun:{h:'jingasa',a:'okegawa',w:'gun'},sakaigun:{h:'jingasa',a:'okegawa',w:'gun'},awacav:{h:'kabuto',a:'odoshi',w:'lance',hr:'pony'},
 asaodachi:{h:'kabuto',a:'odoshi',w:'nodachi'},asacav:{h:'kabuto',a:'odoshi',w:'lance',hr:'pony'},ikkomonk:{h:'zukin',a:'robe',w:'naginata',sm:0},ikkozealot:{h:'hachi',a:'cloth',w:'take',sm:2},ikkogun:{h:'zukin',a:'robe',w:'gun',sm:0},
 wako:{h:'wako',a:'cloth',w:'katana',sm:0},wakoarch:{h:'wako',a:'cloth',w:'yumi',sm:0},ainuarch:{h:'ainu',a:'attus',w:'bow',sm:0},ainuwar:{h:'ainu',a:'attus',w:'katana',sm:0},
 ronin:{h:'hachi',a:'odoshi',w:'katana',sm:0},bando:{h:'kabuto',a:'odoshi',w:'lance',hr:'pony',sm:0},nanbuhorse:{h:'kabuto',a:'okegawa',w:'lance',hr:'plain',sm:0},matagi:{h:'fur',a:'cloth',w:'gunL',sm:0},
 sohei:{h:'zukin',a:'robe',w:'naginata',sm:0},saika:{h:'jingasa',a:'okegawa',w:'gun',sm:0},negoro:{h:'zukin',a:'robe',w:'gun',sm:0},shinobi:{h:'zukinB',a:'kuro',w:'katana',sm:0},
 ikkomerc:{h:'hachi',a:'cloth',w:'take',sm:2},kaizoku:{h:'hachi',a:'cloth',w:'bomb',sm:0},matsura:{h:'wako',a:'cloth',w:'katana',sm:0},ainumerc:{h:'ainu',a:'attus',w:'bow',sm:0},yamabushi:{h:'tokin',a:'robeW',w:'naginata',sm:0}};
// cultural swaps for shared unit types
const CULT={ikk:{jingasa:'hachi'}};
function lookOf(t,f){const L=Object.assign({h:'jingasa',a:'okegawa',s:0,w:'spear',hr:'pony',sm:1},LOOK[t]||{});const c=CULT[f];if(c&&c[L.h])L.h=c[L.h];return L}
const HELMC={none:'#1a1410',hachi:'#1a1410',jingasa:'#2a2624',kasa:'#c9b27a',kabuto:'#34343c',kabutoM:'#2c2c34',zukin:'#f1ece0',zukinB:'#1d1d22',wako:'#7a2a2a',ainu:'#1a1410',fur:'#6b4a2a',tokin:'#1d1d22'};
const ARMC={cloth:null,okegawa:null,odoshi:'#2a2a2e',kuro:'#18181c',aka:'#b0242a',robe:'#22222a',robeW:'#e9e3d3',nanban:'#b9c0c6',attus:'#9a8a62'};
const HORSEC=['#4a3524','#6e4226','#8b8a86','#2b221a','#9a6a3c'];
// clan perk effects applied to a unit's battle stats (returns a copy)
const GUNU=t=>!!(U[t]&&U[t].gun),ASHU=new Set(['peasant','militia','spear','javelin','archer','handgun','pike','pavise','odapike','odagun','ichiryo','tosagun','sakaigun','shimgun','ikkozealot']);
function facD(d,f,t){const x=FAC[f]&&FAC[f].fx;if(!x||!d||d.c==='eng')return d;const o=Object.assign({},d);
 if(x.mor)o.mor+=x.mor/3;if(x.atk)o.atk+=x.atk;if(x.ashMor&&ASHU.has(t))o.mor+=x.ashMor/3;
 if(o.c==='cav'){if(x.cavChg)o.chg+=x.cavChg;if(x.cavSpd)o.spd*=x.cavSpd}
 if(o.c==='inf'){if(x.infDef)o.def+=x.infDef;if(x.infAtk)o.atk+=x.infAtk}
 if(o.rng&&o.c!=='art'){if(o.gun){if(x.gunRel)o.rel*=x.gunRel;if(x.gunRng)o.rng*=x.gunRng}else if(x.bowRng)o.rng*=x.bowRng}
 if(o.c==='art'&&x.artMis)o.mis*=x.artMis;return o}
const fx=(f,k,dflt=0)=>{const x=FAC[f]&&FAC[f].fx;return x&&x[k]!=null?x[k]:dflt};
