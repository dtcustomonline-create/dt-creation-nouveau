/* DISTRICT TROPICAL EMPIRE — code du jeu (chargé après l'interface pour un démarrage rapide) */
"use strict";
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const WORLD={w:2400,h:1600};
let _uid=1; const uid=()=>_uid++;

/* ================= HÉROS ================= */
const HEROES=[
{id:"s2f",name:"S2F",title:"le Rappeur du District",emoji:"🎤",img:"assets/hero-s2f.jpg",color:"#c9920a",skin:"#e0ac69",hair:"#222",acc:"🎵",hp:250,dmg:21,speed:112,range:165,power:"Flow d'Or",powerDesc:"Onde de choc musicale dorée qui blesse et repousse tous les ennemis autour, en notes de musique.",desc:"Rappeur style gangster, veste noire et or DT Création. Son flow fait trembler toute l'île !"},
{id:"djindy",name:"DJ INDY RÄ",title:"le DJ du District",emoji:"🎧",img:"assets/hero-dj-indy-ra.jpg",color:"#8a5fd0",skin:"#c68642",hair:"#9a9a9a",acc:"🔊",hp:240,dmg:20,speed:110,range:170,power:"Drop du District",powerDesc:"Grosse basse qui étourdit les ennemis autour et booste la vitesse d'attaque des alliés proches pendant 6 secondes.",desc:"DJ et producteur, cheveux gris attachés, hoodie noir DT Création et chaîne en or. Ses basses font vibrer la jungle !"},
{id:"fifi",name:"FIFI",title:"le Croco",emoji:"🐊",img:"assets/hero-fifi.jpg",color:"#2e9e4f",skin:"#3f7d2c",hair:"#111",acc:"🦷",hp:410,dmg:28,speed:96,range:54,power:"Mâchoires du District",powerDesc:"Morsure dévastatrice sur l'ennemi le plus proche : gros dégâts et il est étourdi 2 secondes.",desc:"Le crocodile du District, casquette FIFI, lunettes de soleil et chaînes en or. Un tank qui ne lâche jamais sa proie !"},
{id:"koko",name:"KOKO",title:"dans la Zone",emoji:"🐵",img:"assets/hero-koko.jpg",color:"#f59e0b",skin:"#8a5a33",hair:"#1a120b",acc:"🎤",hp:245,dmg:20,speed:112,range:165,power:"Impro de Koko",powerDesc:"Impro au micro : dégâts de zone autour de lui et boost de moral qui accélère l'attaque des alliés proches pendant 6 secondes.",desc:"Koko au micro comme toujours… on pose l'impro ! Casquette KOKO, lunettes de soleil, chaîne en or : la star du District."},
{id:"momo",name:"MOMO",title:"la Marmotte du Scratch",emoji:"🐹",img:"assets/hero-momo.jpg",color:"#e84393",skin:"#a9743f",hair:"#222",acc:"💿",hp:235,dmg:18,speed:116,range:150,power:"Scratch Tornado",powerDesc:"Scratch de tornade aux platines : blesse, repousse et étourdit tous les ennemis autour pendant 2,5 secondes.",desc:"Momo la marmotte, casquette MOMO et casque DJ, roi du scratch aux platines. Ses vinyles tournent plus vite que les pirates !"},
{id:"thaithai",name:"THAÏ-THAÏ",title:"la Percu",emoji:"🐘",img:"assets/hero-thai-thai.jpg",color:"#b07d2b",skin:"#8d8d99",hair:"#444",acc:"🥁",hp:330,dmg:16,speed:98,range:120,power:"Rythme de la Jungle",powerDesc:"Tambours de la jungle : soigne les alliés proches et les accélère (déplacement et attaque) pendant 7 secondes.",desc:"L'éléphant aux percussions, congas et baguettes. Quand Thaï-Thaï tape le rythme, tout le District avance au pas !"},
{id:"chipi",name:"CHIPI",title:"la Chatte Batteuse",emoji:"🐱",img:"assets/hero-chipi.jpg",color:"#3d8fc2",skin:"#f4ede1",hair:"#6b4a35",acc:"🥁",hp:235,dmg:17,speed:118,range:160,power:"Solo de Batterie",powerDesc:"Rafale de coups de batterie en 4 vagues qui blesse tous les ennemis autour, et donne un bonus de vitesse d'attaque aux alliés proches pendant 6 secondes.",desc:"Chatte blanche aux yeux bleus, chapeau de paille, gilet noir District Tropical et chaîne en or. Derrière sa batterie, Chipi donne le tempo de tout le District !"},
{id:"riri",name:"RIRI",title:"le Boss du District",emoji:"🦔",img:"assets/hero-riri.jpg",color:"#c22f2f",skin:"#e8dcc8",hair:"#6b4a35",acc:"🕶️",hp:300,dmg:20,speed:108,range:170,power:"Riri dans le District",powerDesc:"Pluie de piquants dorés sur une zone : blesse et ralentit tous les ennemis touchés pendant 5 secondes, sous les acclamations de la foule en délire !",desc:"Hérisson au béret rouge RIRI, lunettes de soleil, costume beige et pendentif. Bras ouverts dans la rue du District Tropical : Riri est le boss charismatique que tout le monde acclame !"},
{id:"alybaby",name:"ALYBABY",title:"la Girafe Girl",emoji:"🦒",img:"assets/hero-alybaby.jpg",color:"#e84393",skin:"#f2d492",hair:"#b87a3a",acc:"🎤",hp:240,dmg:19,speed:112,range:175,power:"Alybaby au Micro",powerDesc:"Grande vague musicale rose et dorée : soigne les alliés proches, booste leur attaque et charme les ennemis, ralentis par sa voix pendant 5 secondes.",desc:"Girafe élégante aux taches dorées, casquette rose ALYBABY, nœuds roses, hoodie noir et rose District Tropical, chaîne en or pendentif A et micro rose. La chanteuse du District : Alybaby au micro, on pose la vibe !"},
{id:"djindypirate",name:"DJ INDY RÄ Pirate",title:"le Capitaine Pirate",emoji:"🏴‍☠️",img:"assets/hero-dj-indy-pirate.jpg",color:"#1b6fd0",skin:"#c68642",hair:"#222",acc:"⚔️",unlockable:true,hp:340,dmg:26,speed:110,range:115,power:"Lame de la Rébellion",powerDesc:"Grand arc d'énergie bleue au sabre : blesse et repousse tous les ennemis devant lui.",desc:"DJ INDY RÄ en capitaine pirate futuriste : chapeau de pirate, lunettes, dreadlocks et sabre d'énergie bleue. La Rébellion commence, Chapitre 1 !"}
];
const heroDef=id=>HEROES.find(h=>h.id===id);
const heroRarity=h=>(h.id==="fifi"||h.id==="thaithai")?{stars:"★★★",label:"ÉPIQUE"}:{stars:"★★★★",label:"LÉGENDAIRE"};
const heroPower=(h,level)=>Math.round((h.hp*2+h.dmg*38+h.speed*3+(h.range>80?260:340))*(1+((level||1)-1)*0.22));
function chiefPower(){
 if(!G)return 0;
 const heroes=heroesOwned().reduce((a,u)=>a+heroPower(heroDef(u.heroId),u.level),0);
 const troops=G.units.filter(u=>u.team==="player"&&!u.dead&&isTroop(u)).reduce((a,u)=>a+(TROOPS[u.type].power||145),0);
 const vill=G.units.filter(u=>u.team==="player"&&!u.dead&&u.type==="villager").length*45;
 const builds=G.buildings.filter(b=>b.team==="player"&&b.built>=1).length*320;
 return Math.round(heroes+troops+vill+builds+G.age*2400+G.zones.filter(z=>z.owner).length*1800+(G.prestige||0)*5000);
}
const fmtNum=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g," ");
HEROES.forEach(h=>{if(h.img){h._img=new Image();h._img.src=h.img;}});
const BOSS_IMG=new Image();BOSS_IMG.src="assets/hero-dj-indy-pirate.jpg";
function portraitSVG(h){
 if(h.img)return '<img class="portrait" src="'+h.img+'" alt="Portrait de '+h.name+'">';
 return '<svg class="portrait" viewBox="0 0 100 100" role="img" aria-label="'+h.name+'">'
 +'<circle cx="50" cy="50" r="48" fill="'+h.color+'"/><circle cx="50" cy="50" r="48" fill="none" stroke="#ffd95e" stroke-width="4"/>'
 +'<path d="M18 92 Q50 58 82 92 L82 100 L18 100 Z" fill="#173f35"/>'
 +'<circle cx="50" cy="46" r="24" fill="'+h.skin+'"/>'
 +'<path d="M26 44 Q28 18 50 18 Q72 18 74 44 Q64 30 50 31 Q36 30 26 44Z" fill="'+h.hair+'"/>'
 +'<circle cx="41" cy="47" r="3.2" fill="#1c1c1c"/><circle cx="59" cy="47" r="3.2" fill="#1c1c1c"/>'
 +'<path d="M41 60 Q50 67 59 60" stroke="#7a3b12" stroke-width="3.4" fill="none" stroke-linecap="round"/>'
 +'<text x="76" y="30" font-size="22" text-anchor="middle">'+h.acc+'</text>'
 +'<text x="24" y="88" font-size="22" text-anchor="middle">'+h.emoji+'</text></svg>';
}

/* ================= ÉTAT ================= */
let G=null, chosenHero="s2f", sessionSave=null, camMode=false, mouse={x:0,y:0,inside:false};
/* Qualité graphique : éco (téléphones modestes) / normal / beau, auto selon la fluidité */
let qualityMode="auto", qualityLevel=2, maxAutoQuality=2; // 0 éco, 1 normal, 2 beau
const QNAME=["Éco","Normal","Beau"];
function renderScale(){const dpr=window.devicePixelRatio||1;
  const base=qualityLevel===0?Math.min(dpr,1):qualityLevel===1?Math.min(dpr,1.4):Math.min(dpr,2);
  const cap=[920,1650,2400][qualityLevel]/Math.max(1,innerWidth);
  return Math.max(0.65,Math.min(base,cap));}
function particleCap(){return qualityLevel===0?90:qualityLevel===1?220:420;}
const BUILDINGS={
 townhall:{name:"Hôtel de ville",emoji:"🏛️",hp:1100,r:52,pop:5},
 house:{name:"Maison",emoji:"🏠",hp:340,r:36,pop:5,cost:{wood:50},age:0,desc:"+5 population"},
 barracks:{name:"Caserne",emoji:"⚔️",hp:560,r:44,cost:{wood:120,gold:30},age:0,desc:"Forme infanterie, archers et cavalerie"},
 farm:{name:"Ferme",emoji:"🌾",hp:320,r:40,cost:{wood:60},age:0,desc:"+ nourriture en continu"},
 wall:{name:"Rempart",emoji:"🧱",hp:650,r:24,cost:{wood:6,stone:6},age:0,desc:"Glisse pour tracer un mur : bloque les pirates !"},
 gate:{name:"Porte du rempart",emoji:"🚪",hp:800,r:28,cost:{wood:40,gold:20},age:1,desc:"S'ouvre pour tes unités, fermée aux pirates"},
 tower:{name:"Tour de guet",emoji:"🗼",hp:460,r:30,cost:{wood:60,stone:50,gold:20},age:1,desc:"Tire sur les ennemis, tes soldats y tirent plus fort"},
 market:{name:"Marché",emoji:"🏪",hp:420,r:42,cost:{wood:100,gold:30},age:1,desc:"Échanges de ressources + or en continu"},
 forge:{name:"Forge",emoji:"🔨",hp:500,r:42,cost:{wood:110,gold:80},age:2,desc:"Technologies : attaque, récolte, remparts"},
 temple:{name:"Temple-Studio",emoji:"🎙️",hp:520,r:44,cost:{wood:120,gold:90},age:2,desc:"Soigne tes unités proches, bonus de pouvoir"},
 port:{name:"Port du District",emoji:"⚓",hp:520,r:46,cost:{wood:130,gold:60},age:2,desc:"Commerce maritime : or + nourriture, marins pas chers"},
 camp:{name:"Camp pirate",emoji:"🏴‍☠️",hp:950,r:54},
 banner:{name:"Bannière du clan rival",emoji:"🚩",hp:650,r:40},
 turret:{name:"Tourelle coco",emoji:"🥥",hp:180,r:24}
};
const AGES=[
 {name:"Village",emoji:"🏺",cost:null,desc:"Maisons, caserne, fermes et remparts en bois."},
 {name:"Bourg",emoji:"🏘️",cost:{food:250,wood:200},desc:"Débloque tour de guet, marché et porte du rempart. Soldats +20 PV."},
 {name:"Ville",emoji:"🏙️",cost:{food:450,wood:350,gold:200},desc:"Débloque forge, temple-studio et port. Remparts renforcés +300 PV, soldats +attaque."},
 {name:"EMPIRE",emoji:"👑",cost:{food:800,wood:600,gold:500},desc:"L'Empire du District Tropical ! Bâtiments dorés, remparts +500 PV, armée impériale."}
];
const wallHp=()=>650+(G?G.age*180+G.tech.wall*200:0);
const COSTTXT=c=>Object.entries(c||{}).map(([k,v])=>({food:"🍍",wood:"🪵",gold:"🪙",stone:"🪨"}[k])+v).join(" ");
/* troupes de la caserne : coût en nourriture/bois, temps de formation en secondes */
const TROOPS={
 soldier:{label:"Infanterie",emoji:"🛡️",cost:{food:50,wood:20},time:6,power:145,desc:"solide au corps à corps"},
 archer:{label:"Archers",emoji:"🏹",cost:{food:40,wood:40},time:7,power:150,desc:"tirent de loin"},
 cavalry:{label:"Cavalerie tropicale",emoji:"🐎",cost:{food:90,wood:30},time:10,power:230,desc:"rapide et puissante"}};
const TROOP_TYPES=Object.keys(TROOPS);
const isTroop=u=>TROOP_TYPES.includes(u.type);
const troopCount=()=>G?G.units.filter(u=>u.team==="player"&&!u.dead&&isTroop(u)).length:0;
const armyUnits=()=>G.units.filter(u=>u.team==="player"&&!u.dead&&(isTroop(u)||u.type==="hero"));

function newState(){
 return {started:false,paused:false,speed:1,time:0,muted:false,
  res:{food:220,wood:300,gold:110,stone:200},units:[],buildings:[],nodes:[],projectiles:[],particles:[],floaters:[],
  selected:[],selBuilding:null,selNode:null,buildMode:null,attackMode:false,
  cam:{x:600,y:1045},zoom:innerWidth<700?0.84:0.96,
  mission:0,age:0,tech:{atk:0,gather:0,wall:0},stars:[],cineOpen:false,defendLeft:0,wavePendingCount:6,wavePendingMission:true,
  endless:false,endlessWave:0,bestWave:0,prestige:0,quests:[],questsDone:0,score:0,season:0,seasonT:0,questT:0,
  zones:[{name:"🏖 Plage de l'Est",x:1850,y:1180,owner:false,prog:0},{name:"🌴 Jungle Profonde",x:1350,y:300,owner:false,prog:0},{name:"⚓ Ancien Port Pirate",x:2080,y:760,owner:false,prog:0}],
  clan:null,clanWar:null,rivals:null,clanT:0,
  chat:[{who:"[Alliance] KOKO",text:"On pose l'impro, chef !"},{who:"[Alliance] FIFI",text:"Remparts prêts, on défend !"}],
  stats:{foodCollected:0,housesBuilt:0,kills:0,monsters:0,pirates:0,built:0,trained:0,wallsBuilt:0,wavesRepelled:0,jungleBoss:false},
  waveTimer:300,waveWarned:false,waveActive:false,waveNum:0,wavePending:0,missionWaveAlive:0,
  dialogueQueue:[],dialogueOpen:false,bossDialogueShown:false,levelQueue:[],arenaTrophies:0,dungeonLvl:1,battleStars:[],bossBeaten:false,recruited:0,freePlay:false,ended:false,autosaveT:0,monsterT:0};
}
function addUnit(type,x,y,extra){
 const base={id:uid(),type,x,y,team:"player",tx:x,ty:y,state:"idle",atkCd:0,carry:0,carryType:null,nodeId:null,targetId:null,targetKind:null,slowUntil:0,stunUntil:0,boostUntil:0,speedUntil:0,powerCd:0,powerMax:14,powerDmg:1,level:1,xp:0,xpNext:120,respawnT:0,wanderT:Math.random()*3,homeX:x,homeY:y,harvestT:0,buildId:null,dead:false};
 const stats={villager:{hp:75,dmg:4,speed:134,range:34,name:"Villageois",emoji:"🧑‍🌾",color:"#f2b705"},
  soldier:{hp:155,dmg:15,speed:124,range:40,name:"Infanterie du District",emoji:"🛡️",color:"#2b7fd4"},
  archer:{hp:100,dmg:16,speed:122,range:175,name:"Archer du District",emoji:"🏹",color:"#2e9e57"},
  cavalry:{hp:215,dmg:24,speed:182,range:46,name:"Cavalerie tropicale",emoji:"🐎",color:"#c22f6e"},
  pirate:{hp:95,dmg:9,speed:96,range:38,name:"Pirate",emoji:"🏴‍☠️",color:"#444",team:"enemy"},
  boss:{hp:1500,dmg:32,speed:92,range:120,name:"DJ INDY RÄ, le Capitaine Pirate",emoji:"🏴‍☠️",color:"#123a5e",team:"enemy"},
  crab:{hp:85,dmg:7,speed:62,range:34,name:"Crabe géant",emoji:"🦀",color:"#f04e36",team:"neutral",xp:38,gold:12},
  boar:{hp:150,dmg:12,speed:88,range:38,name:"Sanglier sauvage",emoji:"🐗",color:"#8a5a2b",team:"neutral",xp:58,gold:16},
  snake:{hp:105,dmg:14,speed:80,range:42,name:"Serpent de jungle",emoji:"🐍",color:"#2e9e5b",team:"neutral",xp:52,gold:18}};
 Object.assign(base,stats[type]||{},extra||{});
 base.maxHp=base.hp; if(G)G.units.push(base); return base;
}
function addHero(heroId,x,y){
 const h=heroDef(heroId);
 const u=addUnit("hero",x,y,{heroId,name:h.name+" "+h.title,emoji:h.emoji,color:h.color,hp:h.hp,dmg:h.dmg,speed:h.speed+24,range:h.range});
 u.equip={weapon:0,armor:0,amulet:0};
 return u;
}
function addBuilding(type,x,y,team,built){
 const d=BUILDINGS[type];
 const hp=(type==="wall"||type==="gate")&&G?wallHp()+(type==="gate"?150:0):d.hp;
 const b={id:uid(),type,x,y,team:team||"player",hp:hp,maxHp:hp,r:d.r,built:built===undefined?1:built,queue:[],queueT:0,atkCd:0,farmT:0,counted:(built===undefined?1:built)>=1,expireT:type==="turret"?22:0,name:d.name};
 G.buildings.push(b); return b;
}
function addNode(type,x,y,amount,extra){const n=Object.assign({id:uid(),type,x,y,amount,maxAmount:amount},extra||{});G.nodes.push(n);return n;}
/* décor récoltable : chaque arbre/palmier/buisson/rocher de la carte est cliquable */
let decorRes=[],regrowList=[],stumpList=[],hoverRes=null;
const RES_ICON={food:"🍍",wood:"🪵",gold:"🪙",stone:"🪨"};
const NODE_LABEL={tree:"🌳 Arbre",palm:"🌴 Palmier",bush:"🍍 Buisson à ananas",rock:"🪨 Rocher (pierre)",
 farm:"🌾 Ferme",food:"🍍 Buissons à ananas",wood:"🌴 Palmiers",gold:"⛏️ Mine d'or",stone:"🪨 Rochers (pierre)"};
const nodeLabel=n=>n.type==="gold"?"⛏️ Mine d'or":n.type==="stone"&&n.kind==="rock"?"🪨 Rocher (pierre)":NODE_LABEL[n.kind]||NODE_LABEL[n.type]||"Ressource";
const nodeVerb=n=>n.type==="wood"?"couper":n.type==="gold"?"miner":n.type==="stone"?"casser":"récolter";
const unitById=id=>G.units.find(u=>u.id===id&&!u.dead);
const buildingById=id=>G.buildings.find(b=>b.id===id);
const nodeById=id=>G.nodes.find(n=>n.id===id);
const heroesOwned=()=>G.units.filter(u=>u.type==="hero");
const popUsed=()=>G.units.filter(u=>u.team==="player"&&!u.dead&&u.type!=="hero").length;
const popCap=()=>G.buildings.filter(b=>b.team==="player"&&b.built>=1).reduce((s,b)=>s+(BUILDINGS[b.type].pop||0),0);

/* ================= SONS ================= */
let AC=null;
function beep(freq,dur,type,vol){
 if(!G||G.muted)return;
 try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();
  const o=AC.createOscillator(),g=AC.createGain();o.type=type||"sine";o.frequency.value=freq;
  g.gain.setValueAtTime(vol||0.06,AC.currentTime);g.gain.exponentialRampToValueAtTime(0.001,AC.currentTime+(dur||0.12));
  o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+(dur||0.12));}catch(e){}
}
const sClick=()=>beep(660,.07,"triangle",.05);
const sHit=()=>beep(180,.08,"square",.03);
const sCoin=()=>{beep(990,.09,"sine",.05);setTimeout(()=>beep(1320,.12,"sine",.05),70);};
const sLevel=()=>{[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.22,"triangle",.07),i*110));};
const sAlarm=()=>{[392,392,523].forEach((f,i)=>setTimeout(()=>beep(f,.2,"sawtooth",.05),i*180));};
const sChop=type=>{if(type==="wood"){beep(105+Math.random()*55,.09,"square",.075);
    setTimeout(()=>beep(240+Math.random()*90,.05,"triangle",.045),28);}
 else if(type==="gold"){beep(1150+Math.random()*250,.06,"triangle",.04);beep(760,.05,"square",.02);}
 else if(type==="stone"){beep(320+Math.random()*90,.08,"square",.045);beep(190,.06,"triangle",.03);}
 else beep(480+Math.random()*120,.06,"sine",.035);};
const sFall=()=>{beep(95,.55,"sawtooth",.07);setTimeout(()=>beep(62,.5,"triangle",.09),260);
 setTimeout(()=>beep(180,.16,"square",.04),520);};
/* ambiance tropicale générée : vagues douces + oiseaux, respecte le bouton Son */
let ambStarted=false;
function startAmbience(){
 if(ambStarted)return;ambStarted=true;
 try{
  AC=AC||new (window.AudioContext||window.webkitAudioContext)();
  if(AC.state==="suspended")AC.resume();
  const len=AC.sampleRate*3,buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0);
  let last=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;last=(last+0.02*w)/1.02;d[i]=last*3.2;}
  const src=AC.createBufferSource();src.buffer=buf;src.loop=true;
  const filt=AC.createBiquadFilter();filt.type="lowpass";filt.frequency.value=520;
  const gain=AC.createGain();gain.gain.value=0.0;
  const lfo=AC.createOscillator();lfo.frequency.value=0.09;
  const lfoGain=AC.createGain();lfoGain.gain.value=0.028;
  lfo.connect(lfoGain).connect(gain.gain);
  src.connect(filt).connect(gain).connect(AC.destination);src.start();lfo.start();
  setInterval(()=>{const on=G&&G.started&&!G.muted&&!G.paused;
    gain.gain.setTargetAtTime(on?0.045:0,AC.currentTime,0.6);
    if(on&&Math.random()<0.55){const f=2100+Math.random()*1400;
      beep(f,.14,"sine",.012);setTimeout(()=>beep(f*1.18,.11,"sine",.01),150);}},2400);
 }catch(e){}
}
addEventListener("pointerdown",startAmbience,{once:false});

/* ================= DÉMARRAGE ================= */
function startGame(heroId){
 if(typeof clearEntityMeshes==="function")clearEntityMeshes();
 camYawTarget=-0.10;camYaw=-0.10;
 if(typeof camTarget3!=="undefined"){camTarget3.set(toX(650),2.4,toZ(1020));camDist=innerWidth<700?62:48;}
 _uid=1; G=newState(); G.started=true;
 addBuilding("townhall",645,935); addBuilding("house",450,1005); addBuilding("house",750,1000); addBuilding("barracks",835,915); addBuilding("farm",320,1175);
 addHero(heroId,492,1208);
 [[455,1125],[625,1155],[405,1195]].forEach(p=>addUnit("villager",p[0],p[1]));
 // ressources
 [[800,1180],[735,1265],[845,1045],[690,1195]].forEach(p=>addNode("food",p[0],p[1],150));
 [[405,1310],[285,760],[350,690],[205,900],[430,650],[300,560],[520,560],[165,680],[620,700]].forEach(p=>addNode("wood",p[0],p[1],120));
 [[880,1245],[255,980],[390,790],[900,1010]].forEach(p=>addNode("stone",p[0],p[1],120));
 [[955,1120],[1060,900],[1120,790],[990,1015]].forEach(p=>addNode("gold",p[0],p[1],180));
 // monstres de farm (jungle centre / nord)
 const spots=[[1050,760,"crab"],[1150,620,"boar"],[980,520,"snake"],[1300,820,"crab"],[1400,600,"boar"],[1250,420,"snake"],[1550,760,"boar"],[1650,560,"crab"],[900,880,"crab"],[1500,950,"snake"],[1100,980,"boar"],[1750,820,"snake"],[1350,300,"boar"],[850,350,"crab"]];
 spots.forEach(s=>addUnit(s[2],s[0],s[1]));
 // camp pirate + boss
 addBuilding("camp",2080,430,"enemy");
 addUnit("boss",1990,520,{guard:true,powerCd:8});
 [[1920,400],[2020,330],[2150,540],[1880,560]].forEach(p=>addUnit("pirate",p[0],p[1],{guard:true}));
 G.cam={x:650,y:1020};G.zoom=innerWidth<700?0.60:1.02;
 showGameUI();
 document.querySelectorAll(".modalwrap.open").forEach(m=>m.classList.remove("open"));
 G.dialogueOpen=false;currentDialogue=null;currentLevelUpId=null;updatePendingBadge();
 G.selected=[heroesOwned()[0].id];G.selBuilding=null;G.selNode=null;G.panelClosed=true;
 $("bottom").style.display="none";
 toast("👑 Bienvenue, "+heroDef(heroId).name+" ! Clique un arbre pour récolter 🪓 · touche la ⚔️ Caserne pour former des soldats !",5600);
 updateHUD(); refreshHeroPanel(); $("bottom").style.display="none";
}
function setMissionCollapsed(collapsed){
 const w=$("questwrap"); if(!w)return;
 w.classList.toggle("collapsed",collapsed);
 const t=$("mission-toggle");
 t.textContent=collapsed?"▸":"▾";
 t.setAttribute("aria-expanded",collapsed?"false":"true");
}
function closeHeroStrip(){
 $("heroes").classList.remove("open");
 const b=$("g-heroes"); b.classList.remove("on"); b.setAttribute("aria-expanded","false");
}
function closeMoreTray(){
 $("moretray").classList.remove("open");
 const b=$("g-more"); b.classList.remove("on"); b.setAttribute("aria-expanded","false");
}
function closeSettingsTray(){
 $("settingstray").classList.remove("open");
 $("btn-settings").classList.remove("on");
}
let hintTimer=null;
function showControlHint(){
 const h=$("controlhint"); if(!h)return;
 h.style.display="block";
 clearTimeout(hintTimer); hintTimer=setTimeout(hideControlHint,5200);
}
function hideControlHint(){
 const h=$("controlhint"); if(h)h.style.display="none";
 clearTimeout(hintTimer);
}
function showGameUI(){
 document.body.classList.remove("preview");
 if(typeof closeWorld==="function")closeWorld(false);
 $("startscreen").classList.add("hidden"); $("endscreen").classList.add("hidden");
 showControlHint();
 $("hud").style.display="block"; $("minimap").style.display="block";
 $("dock").style.display="flex"; $("sysbar").style.display="flex";
 $("leftrail").style.display="flex"; $("questwrap").style.display="block";
 $("jouerwrap").style.display="block"; $("mainnav").style.display="none";
 $("eventbar").style.display="flex"; $("marchqueue").style.display="block";
 $("chatpanel").style.display="block"; $("diamond-left").style.display="flex";
 $("diamond-right").style.display="grid";
 setNavActive("ville");
 closeHeroStrip(); closeMoreTray(); closeSettingsTray();
 setMissionCollapsed(true);
 if(typeof renderMarchQueue==="function")renderMarchQueue(true);
 if(typeof renderChat==="function")renderChat(true);
}
function hideGameUI(){
 document.body.classList.add("preview");
 if(typeof closeWorld==="function")closeWorld(false);
 $("hud").style.display="block"; $("minimap").style.display="block";
 $("dock").style.display="none"; $("sysbar").style.display="flex";
 $("leftrail").style.display="flex"; $("questwrap").style.display="block";
 $("jouerwrap").style.display="none"; $("mainnav").style.display="none";
 $("eventbar").style.display="flex"; $("marchqueue").style.display="block";
 $("chatpanel").style.display="block"; $("diamond-left").style.display="flex";
 $("diamond-right").style.display="grid";
 $("bottom").style.display="none";
 hideControlHint();
 closeHeroStrip(); closeMoreTray(); closeSettingsTray();
}
const toastQueue=[];let toastBusy=false;
function toast(msg,ms){
 toastQueue.push({msg,ms:ms||3200});
 if(toastQueue.length>3)toastQueue.splice(0,toastQueue.length-3);
 if(!toastBusy)nextToast();
}
function nextToast(){
 const item=toastQueue.shift();
 const t=$("toast");
 if(!item){toastBusy=false;t.classList.remove("show");
   setTimeout(()=>{if(!toastBusy)t.style.display="none";},320);return;}
 toastBusy=true;
 t.textContent=item.msg;t.style.display="block";
 requestAnimationFrame(()=>requestAnimationFrame(()=>t.classList.add("show")));
 clearTimeout(t._h);
 t._h=setTimeout(()=>{t.classList.remove("show");
   setTimeout(nextToast,300);},item.ms);
}
/* bandeau doré de mission accomplie : étoiles, récompenses, confettis */
function showMissionBanner(title,stars,rewardTxt){
 const b=$("missionbanner");if(!b){toast("✅ "+title+" terminée ! Récompense : "+rewardTxt,5000);return;}
 $("mb-title").textContent=title.replace(/^Mission \d+ — /,"");
 $("mb-stars").textContent="⭐".repeat(stars)+"☆".repeat(3-stars);
 const chips=String(rewardTxt).split(/,| et /).map(x=>x.trim()).filter(Boolean);
 $("mb-rewards").innerHTML=chips.map(c=>"<span>🎁 "+c+"</span>").join("");
 const conf=$("mb-confetti");conf.innerHTML="";
 const cols=["#ffd95e","#ff6ec7","#7dffc4","#c792ff","#ff8a3c","#57d8ff"];
 for(let i=0;i<36;i++){const el=document.createElement("i");
   el.style.left=(Math.random()*100)+"vw";
   el.style.background=cols[i%6];
   el.style.animationDuration=(2.1+Math.random()*1.7)+"s";
   el.style.animationDelay=(Math.random()*0.8)+"s";
   el.style.transform="rotate("+(Math.random()*360)+"deg)";
   conf.appendChild(el);}
 b.classList.add("show");sLevel();setTimeout(sCoin,350);
 clearTimeout(b._h);
 const close=()=>{b.classList.remove("show");clearTimeout(b._h);};
 $("mb-ok").onclick=()=>{sClick();close();};
 b._h=setTimeout(close,4200);
}
function floater(x,y,text,color){G.floaters.push({x,y,text,color:color||"#ffd95e",t:0});}
function burst(x,y,color,n){n=Math.min(n||14,qualityLevel===0?6:qualityLevel===1?14:30);
 if(G.particles.length>particleCap())return;
 if(n>=26&&typeof spawnShockwave==="function")spawnShockwave(x,y,color,150+n*3);
 const z0=(typeof terrainHeight==="function"?terrainHeight(x,y):0)+1.5;
 for(let i=0;i<n;i++){const a=Math.random()*6.28,s=40+Math.random()*130;
   G.particles.push({x,y,z:z0,vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:2.2+Math.random()*3.4,
     t:0,life:.55+Math.random()*.6,color,r:2+Math.random()*4});}}


/* ================= EMPIRE : ÂGES, TECH, ÉQUIPEMENT, CINÉMATIQUES ================= */
function advanceAge(){
 if(!G)return;
 if(G.age>=3){ // prestige sans fin après l'Empire
   const cost={food:900+G.prestige*500,wood:700+G.prestige*400,gold:600+G.prestige*450};
   if(!canAfford(cost)){toast("♾ Prestige Empire Légendaire niveau "+(G.prestige+1)+" : il faut "+COSTTXT(cost),4500);return;}
   pay(cost);G.prestige++;
   G.buildings.filter(b=>b.team==="player").forEach(b=>{b.maxHp+=150;b.hp=Math.min(b.maxHp,b.hp+200);burst(b.x,b.y-30,"#c792ff",18);});
   heroesOwned().forEach(h=>{h.maxHp+=40;h.hp+=40;h.dmg+=3;});
   sLevel();updateHUD();refreshSelectionPanel();
   playCinematic([{img:"assets/affiche-district-tropical.jpg",title:"♾ EMPIRE LÉGENDAIRE — NIVEAU "+G.prestige,
     text:"L'Empire ne s'arrête jamais ! Prestige niveau "+G.prestige+" : bâtiments et héros renforcés, équipement plus rare débloqué, et les pirates reviennent toujours plus forts. À toi l'éternité, chef du District !"}]);
   return;
 }
 const next=AGES[G.age+1];
 if(!canAfford(next.cost)){toast("🏛 Pour passer à l'âge "+next.name+" il faut "+COSTTXT(next.cost)+" — récolte et farm d'abord !",4500);return;}
 pay(next.cost); G.age++;
 G.buildings.filter(b=>b.team==="player").forEach(b=>{
   if(b.type==="wall"||b.type==="gate"){b.maxHp+=G.age===3?500:300;b.hp=Math.min(b.maxHp,b.hp+300);}
   else{b.maxHp+=80;b.hp=Math.min(b.maxHp,b.hp+120);}
   burst(b.x,b.y-30,"#ffd95e",16);});
 G.units.filter(u=>u.team==="player"&&isTroop(u)&&!u.dead).forEach(u=>{u.maxHp+=25;u.hp+=25;u.dmg+=2;});
 sLevel(); updateHUD(); refreshSelectionPanel();
 playCinematic([{img:"assets/affiche-district-tropical.jpg",title:next.emoji+" ÂGE : "+next.name.toUpperCase(),
   text:"Le District Tropical grandit ! "+next.desc+" Tes bâtiments changent d'allure, ton armée et tes remparts deviennent plus forts. L'Empire est en marche, Johan !"}]);
}
function researchTech(kind){
 const names={atk:"⚔️ Armes du District (+4 attaque soldats et héros)",gather:"🧑‍🌾 Outils dorés (+récolte villageois)",wall:"🧱 Remparts renforcés (+200 PV aux murs)"};
 const lvl=G.tech[kind]; if(lvl>=3){toast("Technologie déjà au niveau maximum !");return;}
 const cost={food:80+lvl*70,wood:60+lvl*60,gold:60+lvl*70};
 if(!canAfford(cost)){toast("Pas assez de ressources pour "+names[kind]+" ("+COSTTXT(cost)+")");return;}
 pay(cost); G.tech[kind]++; sLevel();
 if(kind==="atk")G.units.filter(u=>u.team==="player"&&!u.dead&&(isTroop(u)||u.type==="hero")).forEach(u=>u.dmg+=4);
 if(kind==="wall")G.buildings.filter(b=>b.type==="wall"||b.type==="gate").forEach(b=>{b.maxHp+=200;b.hp+=200;});
 toast("🔨 Technologie apprise : "+names[kind]+" — niveau "+G.tech[kind]+" !",4500);
 refreshSelectionPanel();
}
const EQUIP_NAMES={weapon:["Micro en bois","Micro doré","Sabre-micro légendaire","Arme impériale du District"],
 armor:["Gilet du District","Veste noire et or","Armure de croco","Armure impériale dorée"],
 amulet:["Chaîne en argent","Chaîne en or","Amulette du volcan","Couronne du District"]};
function giveEquip(hero){
 if(!hero||hero.dead)return;
 hero.equip=hero.equip||{weapon:0,armor:0,amulet:0};
 const slots=["weapon","armor","amulet"].sort((a,b)=>hero.equip[a]-hero.equip[b]);
 const slot=slots[0]; hero.equip[slot]=Math.min(4+(G?G.prestige:0),hero.equip[slot]+1);
 const tier=hero.equip[slot];
 if(slot==="weapon")hero.dmg+=5;
 if(slot==="armor"){hero.maxHp+=70;hero.hp=Math.min(hero.maxHp,hero.hp+70);}
 if(slot==="amulet"){hero.powerDmg*=1.18;hero.speed+=5;}
 const icon={weapon:"⚔️",armor:"🛡️",amulet:"📿"}[slot];
 const ename=EQUIP_NAMES[slot][tier-1]||(EQUIP_NAMES[slot][3]+" +"+(tier-4)+" ♾");
 floater(hero.x,hero.y-84,icon+" "+ename+" !","#ffd95e");
 burst(hero.x,hero.y,"#ffd95e",34); sCoin();
 toast(icon+" "+heroDef(hero.heroId).name+" gagne : "+ename+" (équipement niveau "+tier+") !",5000);
 refreshHeroPanel();
}
function equipText(u){
 if(!u.equip)return "";
 const e=u.equip;
 const nm=(slot,t)=>t?(EQUIP_NAMES[slot][t-1]||EQUIP_NAMES[slot][3]+" +"+(t-4)+" ♾"):"—";
 return "<br>🎒 Équipement : ⚔️ "+nm("weapon",e.weapon)+" · 🛡️ "+nm("armor",e.armor)+" · 📿 "+nm("amulet",e.amulet);
}
function recallVillagers(){
 const th=G.buildings.find(b=>b.type==="townhall");
 if(!th)return;
 const vills=G.units.filter(u=>u.type==="villager"&&!u.dead);
 vills.forEach((u,i)=>{u.state="move";u.nodeId=null;u.targetId=null;u.buildId=null;
   u.tx=th.x+Math.cos(i*2.4)*85;u.ty=th.y+Math.sin(i*2.4)*70;});
 sAlarm(); toast("🔔 CLOCHE D'ALARME ! "+vills.length+" villageois rentrent se mettre à l'abri près de l'Hôtel de ville !",4500);
}
/* ---- cinématiques plein écran ---- */
let cineSlides=[],cineIdx=0,cineDone=null,ambientTimer=null;
function startAmbient(){
 stopAmbient();
 const chords=[[262,330,392],[220,262,330],[175,220,262],[196,247,294]];let i=0;
 const play=()=>{if(!G||G.muted)return;chords[i%4].forEach(f=>beep(f,2.6,"triangle",0.028));beep(chords[i%4][0]/2,2.6,"sine",0.04);i++;};
 play(); ambientTimer=setInterval(play,2700);
}
function stopAmbient(){if(ambientTimer){clearInterval(ambientTimer);ambientTimer=null;}}
function playCinematic(slides,onDone){
 /* plus aucune cinématique plein écran : l'histoire passe en bandeau en haut,
    qui disparaît tout seul, et le jeu continue sans fenêtre surprise */
 if(G)G.cineOpen=false;
 (slides||[]).slice(0,2).forEach(sl=>toast((sl.title?sl.title+" — ":"")+sl.text,6200));
 if(onDone)onDone();
}
function showCineSlide(){
 const sl=cineSlides[cineIdx]; if(!sl){endCinematic();return;}
 const img=$("cine-img");
 img.style.animation="none"; void img.offsetWidth; img.style.animation="";
 img.style.backgroundImage="url("+sl.img+")";
 $("cine-title").textContent=sl.title||"DISTRICT TROPICAL EMPIRE";
 const face=$("cine-face");
 if(sl.faceImg){face.style.display="block";face.style.backgroundImage="url("+sl.faceImg+")";}
 else face.style.display="none";
 $("cine-name").textContent=sl.name||"";
 $("cine-text").textContent=sl.text;
 $("cine-next").textContent=cineIdx>=cineSlides.length-1?"▶ JOUER":"▶ Continuer ("+(cineIdx+1)+"/"+cineSlides.length+")";
}
function endCinematic(){
 $("cine").classList.remove("open"); stopAmbient();
 if(G)G.cineOpen=false;
 const cb=cineDone;cineDone=null;cineSlides=[];
 if(cb)cb();
}
function introSlides(heroId){
 const h=heroDef(heroId);
 return [
  {img:"assets/affiche-district-tropical.jpg",title:"DISTRICT TROPICAL EMPIRE",
   text:"Chapitre 1 : Rébellion. Sur une île de musique et de palmiers, le District Tropical vit au rythme de ses héros… mais au nord-est, les pirates préparent l'invasion."},
  {img:"assets/affiche-pirate.jpg",title:"🏴‍☠️ LA MENACE PIRATE",faceImg:"assets/hero-dj-indy-pirate.jpg",name:"DJ INDY RÄ, le Capitaine Pirate",
   text:"« Moi, DJ INDY RÄ, capitaine pirate, je tiens le port, le volcan et les vaisseaux ! Mon sabre d'énergie bleue fera danser votre village… ou il brûlera. RÉBELLION ! »"},
  {img:h.img,title:"⭐ TON HÉROS : "+h.name.toUpperCase(),faceImg:h.img,name:h.name+" "+h.title,
   text:"« Pas question ! Je vais bâtir un empire : un village, des remparts, une ville, une armée. Farm, missions et batailles… Le District Tropical deviendra un EMPIRE ! »"},
  {img:"assets/affiche-district-tropical.jpg",title:"🏛 À TOI DE BÂTIR L'EMPIRE",
   text:"Récolte, construis ta ville et ses remparts, avance d'âge en âge, défends ton village contre les vagues pirates et accomplis les 8 missions de la campagne. Bonne chance, chef du District !"}
 ];
}
function missionCine(idx){
 const heroes=HEROES.filter(h=>!h.unlockable);
 const h=heroes[idx%heroes.length];
 const texts=[
  "Les réserves sont pleines, le village respire. Mais un village sans remparts, c'est une proie pour les pirates…",
  "Les premiers remparts se dressent autour du District. Les villageois dorment enfin tranquilles… et la jungle regorge de trésors pour qui ose farmer.",
  "Ton héros devient une légende de la jungle. Au loin, une corne de brume sonne : les pirates arrivent !",
  "La vague pirate est repoussée ! Le District fête sa victoire… et rêve déjà de devenir un Bourg, avec marché et tours de guet.",
  "Le Bourg du District commerce et prospère. Mais dans la jungle profonde, un roi sanglier géant terrorise les récolteurs…",
  "Le Roi Sanglier est vaincu, son trésor remplit les coffres. La Rébellion pirate, furieuse, prépare une double vague !",
  "Deux vagues repoussées, les remparts tiennent bon. Il ne reste qu'une chose : marcher sur le camp pirate et affronter le Capitaine en personne."
 ];
 return [{img:h.img,title:"🎬 CHAPITRE 1 : RÉBELLION",faceImg:h.img,name:h.name+" "+h.title,text:texts[idx]||"La campagne continue…"}];
}
function finalCine(){
 return [
  {img:"assets/affiche-pirate.jpg",title:"🏴‍☠️ LA BATAILLE FINALE",faceImg:"assets/hero-dj-indy-pirate.jpg",name:"DJ INDY RÄ, le Capitaine Pirate",
   text:"« Tu as bâti des remparts, une ville, un empire… Impressionnant. Mais ce soir, la Rébellion reprend tout ! Viens, héros du District, mon sabre d'énergie bleue t'attend ! »"},
  {img:"assets/affiche-district-tropical.jpg",title:"👑 POUR L'EMPIRE !",
   text:"Tes héros, tes soldats et tes remparts sont prêts. Détruis le camp pirate, bats DJ INDY RÄ en duel, et le District Tropical Empire entrera dans la légende !"}
 ];
}
function renderCampaign(){
 const box=$("campaign-list");box.innerHTML="";
 if(!G){MISSIONS.forEach((m,i)=>{const row=document.createElement("div");row.className="camp-row"+(i===0?" cur":"");
   row.innerHTML="<div style='font-size:26px'>"+(i===0?"🎯":"🔒")+"</div><div><b>"+m.title+"</b><br><span style='color:#bfe8d8;font-size:13.5px'>"+m.desc+"</span></div><div class='stars'>☆☆☆</div>";
   box.appendChild(row);});
  box.innerHTML+="<p style='text-align:center;font-weight:900;color:#ffd95e'>♾ Après la mission 8 : EMPIRE INFINI, le jeu ne se termine jamais !</p>";return;}
 MISSIONS.forEach((m,i)=>{
   const done=G&&i<G.mission, cur=G&&i===G.mission&&!G.freePlay;
   const stars=G&&G.stars[i]?("⭐".repeat(G.stars[i])+"☆".repeat(3-G.stars[i])):(done?"⭐⭐⭐":"☆☆☆");
   const row=document.createElement("div");row.className="camp-row"+(cur?" cur":"");
   row.innerHTML="<div style='font-size:26px'>"+(done?"✅":cur?"🎯":"🔒")+"</div><div><b>"+m.title+"</b><br><span style='color:#bfe8d8;font-size:13.5px'>"+m.desc+"</span></div><div class='stars'>"+stars+"</div>";
   const fb=document.createElement("button");fb.textContent="⚔️ Combattre";
   fb.style.cssText="margin-left:8px;font-weight:900;padding:10px 14px;border-radius:11px";
   fb.onclick=()=>{openBattleHub();B.mode="campaign";B.stage=i;renderBattleTeam();};
   row.appendChild(fb);
   box.appendChild(row);
 });
 if(G&&G.freePlay)box.innerHTML+="<p style='text-align:center;font-weight:900;color:#ffd95e'>👑 Campagne terminée : le District Tropical Empire est à toi, mode libre !</p>";
}


/* ================= EMPIRE INFINI : jamais de fin ================= */
const SEASONS=[
 {name:"Saison du Soleil",emoji:"☀️",desc:"Récoltes normales, mer calme.",tint:null},
 {name:"Saison des Pluies",emoji:"🌧️",desc:"Les fermes produisent double !",tint:"rgba(40,90,160,.16)"},
 {name:"Saison Sèche",emoji:"🔥",desc:"Le bois se coupe plus vite, attention aux pirates assoiffés.",tint:"rgba(255,150,40,.12)"},
 {name:"Fête du District",emoji:"🎉",desc:"Musique partout : or en continu et pouvoirs rechargés plus vite !",tint:"rgba(200,80,220,.12)"}
];
function computeScore(){
 if(!G)return 0;
 return Math.floor(G.stats.kills*10+G.stats.built*25+G.stats.wallsBuilt*5+G.stats.wavesRepelled*120
  +G.questsDone*150+G.zones.filter(z=>z.owner).length*400+G.prestige*1000
  +heroesOwned().reduce((a,h)=>a+h.level*60,0)+G.stars.reduce((a,b)=>a+(b||0),0)*200+G.endlessWave*80);
}
const QUEST_TYPES=[
 {kind:"food",label:n=>"🍍 Récolter "+n+" nourriture",target:()=>150+Math.floor(Math.random()*200),base:()=>G.stats.foodCollected},
 {kind:"monsters",label:n=>"🦀 Farmer "+n+" monstres de la jungle",target:()=>4+Math.floor(Math.random()*5),base:()=>G.stats.monsters},
 {kind:"walls",label:n=>"🧱 Construire "+n+" segments de rempart",target:()=>6+Math.floor(Math.random()*8),base:()=>G.stats.wallsBuilt},
 {kind:"built",label:n=>"🏗 Construire "+n+" bâtiments",target:()=>2+Math.floor(Math.random()*3),base:()=>G.stats.built},
 {kind:"pirates",label:n=>"🏴‍☠️ Battre "+n+" pirates",target:()=>6+Math.floor(Math.random()*8),base:()=>G.stats.pirates},
 {kind:"waves",label:n=>"📯 Repousser "+n+" vague(s) pirate(s)",target:()=>1,base:()=>G.stats.wavesRepelled}
];
function newQuest(){
 const t=QUEST_TYPES[Math.floor(Math.random()*QUEST_TYPES.length)];
 const target=t.target();
 return {kind:t.kind,label:t.label(target),target,base:t.base(),
   rewardGold:90+Math.floor(Math.random()*140)+G.endlessWave*15};
}
function questProgress(q){
 const t=QUEST_TYPES.find(x=>x.kind===q.kind);
 return Math.min(q.target,Math.max(0,t.base()-q.base));
}
function startEndless(fromVictory){
 if(!G)return;
 const was=G.endless; G.endless=true; G.freePlay=G.freePlay||fromVictory;
 while(G.quests.length<3)G.quests.push(newQuest());
 if(!was){
   G.waveTimer=Math.min(G.waveTimer,90);
   playCinematic([{img:"assets/affiche-pirate.jpg",title:"♾ EMPIRE INFINI",
     text:"Le jeu ne se termine JAMAIS. Vagues pirates sans fin de plus en plus fortes, quêtes répétables, zones à conquérir, saisons qui changent l'île, prestige Empire Légendaire… Ton empire vivra pour toujours, Johan !"}]);
 }
 renderEndless(); updateHUD();
}
function renderEndless(){
 const body=$("endless-body"); if(!body||!G)return;
 G.score=computeScore();
 const zones=G.zones.map(z=>(z.owner?"✅ ":"🏳️ ")+z.name+(z.owner?" (revenus + score)":" — envoie un héros tenir la zone 10 s")).join("<br>");
 const quests=G.quests.length?G.quests.map(q=>"🎯 "+q.label+" — <b>"+questProgress(q)+" / "+q.target+"</b> · récompense 🪙"+q.rewardGold).join("<br>")
   :"Active l'Empire Infini pour recevoir des quêtes répétables sans fin.";
 body.innerHTML="<p style='font-size:16px;line-height:1.6'>"
  +"♾ Mode : <b>"+(G.endless?"EMPIRE INFINI ACTIVÉ":"pas encore activé")+"</b>"
  +" · 📯 Vague infinie n°<b>"+G.endlessWave+"</b> · 🏆 Record : <b>"+G.bestWave+" vagues</b><br>"
  +"👑 Âge : <b>"+AGES[G.age].name+"</b>"+(G.prestige?" · ♾ Prestige Légendaire niveau <b>"+G.prestige+"</b>":"")
  +" · "+SEASONS[G.season].emoji+" <b>"+SEASONS[G.season].name+"</b> — "+SEASONS[G.season].desc+"<br>"
  +"🏅 Score de l'Empire : <b>"+G.score+"</b> · 🎯 Quêtes terminées : <b>"+G.questsDone+"</b>"
  +" · ⭐ Étoiles campagne : <b>"+G.stars.reduce((a,b)=>a+(b||0),0)+"/24</b><br>"
  +"⭐ Héros : "+heroesOwned().map(h=>heroDef(h.heroId).name+" niv."+h.level).join(" · ")+"</p>"
  +"<p style='line-height:1.65'><b>🎯 Quêtes répétables (sans fin) :</b><br>"+quests+"</p>"
  +"<p style='line-height:1.65'><b>🗺 Zones à conquérir (expansion de l'Empire) :</b><br>"+zones+"</p>"
  +"<p style='color:#bfe8d8'>💾 Ta progression durable (record, prestige, quêtes, zones, héros) est dans ton code de sauvegarde : bouton 💾 Sauver, copie le code et garde-le.</p>";
 $("endless-start").textContent=G.endless?"♾ Empire Infini déjà actif — continuer !":"♾ Activer l'Empire Infini";
}
function updateEndless(dt){
 // saisons
 G.seasonT+=dt;
 if(G.seasonT>240){G.seasonT=0;G.season=(G.season+1)%4;
   toast(SEASONS[G.season].emoji+" Nouvelle saison : "+SEASONS[G.season].name+" — "+SEASONS[G.season].desc,5500);sLevel();updateHUD();}
 if(G.season===3){G._feteT=(G._feteT||0)+dt;if(G._feteT>3){G._feteT=0;G.res.gold+=3;
   heroesOwned().forEach(h=>h.powerCd=Math.max(0,h.powerCd-0.5));updateHUD();}}
 // zones à conquérir
 G.zones.forEach(z=>{
   if(z.owner){G._zoneT=(G._zoneT||0)+dt;if(G._zoneT>4){G._zoneT=0;G.res.gold+=2;G.res.food+=2;}return;}
   const hero=heroesOwned().find(h=>!h.dead&&Math.hypot(h.x-z.x,h.y-z.y)<150);
   if(hero){z.prog+=dt;
     if(Math.random()<dt*2)floater(z.x,z.y-70,"🏳️ Conquête "+Math.round(z.prog/10*100)+"%","#ffd95e");
     if(z.prog>=10){z.owner=true;burst(z.x,z.y,"#ffd95e",50);sLevel();
       toast("🗺 ZONE CONQUISE : "+z.name+" ! Revenus permanents + score pour l'Empire !",6000);
       giveEquip(hero);updateHUD();}}
   else z.prog=Math.max(0,z.prog-dt*0.5);
 });
 if(!G.endless)return;
 // quêtes répétables
 G.questT+=dt;
 if(G.questT>1){G.questT=0;
   G.quests=G.quests.filter(q=>{
     if(questProgress(q)>=q.target){
       G.questsDone++;G.res.gold+=q.rewardGold;sCoin();
       toast("🎯 Quête terminée : "+q.label+" → +"+q.rewardGold+" 🪙 ! Nouvelle quête générée ♾",5500);
       const h=heroesOwned()[0];if(h)gainXP(h,50);
       return false;
     }return true;
   });
   while(G.quests.length<3)G.quests.push(newQuest());
 }
}


/* ================= CLANS & CAMPAGNES D'ÉQUIPE (membres simulés) ================= */
const RIVAL_CLANS=[
 {name:"Les Pirates du Volcan",emblem:"🌋",level:6,trophies:1240,members:18},
 {name:"Crocos du District",emblem:"🐊",level:5,trophies:980,members:15},
 {name:"Platines d'Or",emblem:"💿",level:4,trophies:760,members:12},
 {name:"Marée Tropicale",emblem:"🌊",level:3,trophies:540,members:10},
 {name:"Batterie Sauvage",emblem:"🥁",level:2,trophies:320,members:8}
];
const SIM_MEMBERS=[
 {name:"Léa972",hero:"chipi",level:7},{name:"Karim_District",hero:"s2f",level:6},
 {name:"MayaLaZone",hero:"koko",level:8},{name:"TontonFifi",hero:"fifi",level:5},
 {name:"NinaScratch",hero:"momo",level:6},{name:"PapyThaï",hero:"thaithai",level:9},
 {name:"RiriFan971",hero:"riri",level:4},{name:"IndyJunior",hero:"djindy",level:7}
];
const CLAN_CHAT_LINES=["On défend les remparts ce soir ? 🧱","Je farm la jungle, qui vient ? 🦀",
 "Mon héros vient de gagner une amulette ! 📿","Attention, vague pirate annoncée 📯",
 "Je donne de l'or au clan, on monte de niveau ! 🪙","La porte du rempart est réparée 🚪",
 "Qui a vu le Roi Sanglier ? 🐗","District Tropical Empire pour toujours ! 👑",
 "Je prépare la guerre de clan, formez des soldats ⚔️","Fête du District ce soir 🎉"];
function ensureRivals(){if(!G.rivals)G.rivals=JSON.parse(JSON.stringify(RIVAL_CLANS));return G.rivals;}
function clanMembers(seed){
 const list=SIM_MEMBERS.slice(seed||0).concat(SIM_MEMBERS.slice(0,seed||0)).slice(0,6);
 return list.map(m=>({name:m.name,hero:m.hero,level:m.level,donations:40+Math.floor(Math.random()*220),role:"Membre (simulé)"}));
}
function newClanQuest(){
 const kinds=[
  {kind:"food",label:"🍍 Récolter ensemble 400 nourriture pour le clan",target:400,base:()=>G.stats.foodCollected},
  {kind:"monsters",label:"🦀 Farmer ensemble 12 monstres de la jungle",target:12,base:()=>G.stats.monsters},
  {kind:"walls",label:"🧱 Construire ensemble 14 segments de rempart",target:14,base:()=>G.stats.wallsBuilt},
  {kind:"pirates",label:"🏴‍☠️ Battre ensemble 15 pirates",target:15,base:()=>G.stats.pirates},
  {kind:"boss",label:"🐗 Battre un boss de clan (Roi Sanglier de guerre)",target:1,base:()=>G.stats.clanBoss||0}
 ];
 const t=kinds[Math.floor(Math.random()*kinds.length)];
 return {kind:t.kind,label:t.label,target:t.target,base:t.base(),memberHelp:0};
}
function clanQuestProgress(q){
 const bases={food:()=>G.stats.foodCollected,monsters:()=>G.stats.monsters,walls:()=>G.stats.wallsBuilt,
   pirates:()=>G.stats.pirates,boss:()=>G.stats.clanBoss||0};
 return Math.min(q.target,Math.max(0,bases[q.kind]()-q.base)+q.memberHelp);
}
function makeClan(name,emblem,color,joined){
 ensureRivals();
 G.clan={name:name,emblem:emblem,color:color,level:joined?joined.level:1,xp:0,trophies:joined?joined.trophies:100,
   members:clanMembers(joined?joined.seed:0),chat:[],quest:newClanQuest(),warsWon:0,questsDone:0};
 G.clan.chat.push({who:"🛡️ Clan",text:"Bienvenue dans "+emblem+" "+name+" ! (membres simulés par le jeu, vrai multijoueur ensuite)"});
 G.clan.members.slice(0,2).forEach(m=>G.clan.chat.push({who:m.name,text:CLAN_CHAT_LINES[Math.floor(Math.random()*CLAN_CHAT_LINES.length)]}));
 toast("🛡️ Clan "+emblem+" "+name+" : tu en fais partie ! Mission d'équipe et guerre de clan débloquées.",6000);
 sLevel(); renderClan();
}
function clanGainXP(n){
 const c=G.clan;if(!c)return;c.xp+=n;
 const need=c.level*220;
 if(c.xp>=need){c.xp-=need;c.level++;G.res.gold+=150;
   toast("🛡️ CLAN NIVEAU "+c.level+" ! Récompense de clan : +150 🪙 pour ton empire !",6000);sLevel();
   c.chat.push({who:"🛡️ Clan",text:"🎉 Le clan passe niveau "+c.level+" ! Merci à tous !"});}
}
function clanDonate(){
 if(G.res.gold<50){toast("Il faut 🪙50 pour faire un don au clan.");return;}
 G.res.gold-=50;clanGainXP(60);
 const m=G.clan.members[Math.floor(Math.random()*G.clan.members.length)];
 G.clan.chat.push({who:m.name,text:"Merci pour ton don ! Je donne aussi 🪙30 au clan 🙏"});
 G.clan.quest.memberHelp+=Math.ceil(G.clan.quest.target*0.04);
 updateHUD();renderClan();
}
function clanAskHelp(){
 const m=G.clan.members[Math.floor(Math.random()*G.clan.members.length)];
 const th=G.buildings.find(b=>b.type==="townhall");
 const roll=Math.random();
 if(roll<0.4){G.res.wood+=80;G.clan.chat.push({who:m.name,text:"Je t'envoie 🪵80 bois pour tes remparts ! 🧱"});}
 else if(roll<0.75){G.res.food+=90;G.clan.chat.push({who:m.name,text:"Voilà 🍍90 nourriture de la part du clan !"});}
 else if(th){addUnit("soldier",th.x+95,th.y+55);G.clan.chat.push({who:m.name,text:"Je t'envoie un soldat du clan en renfort ! ⚔️"});}
 clanGainXP(20);sCoin();updateHUD();renderClan();
 toast("🆘 Aide du clan reçue ! Regarde le tchat de clan.");
}
function clanSpawnBoss(){
 const kb=addUnit("boar",1450,520,{hp:760,dmg:26,xp:220,gold:200,clanBoss:true,name:"Roi Sanglier de guerre (boss de clan)",emoji:"🐗"});
 kb.maxHp=kb.hp;burst(kb.x,kb.y,"#ff6ec7",44);
 G.cam.x=1450;G.cam.y=520;
 toast("🐗👑 BOSS DE CLAN : le Roi Sanglier de guerre est dans la jungle ! Bats-le avec ton équipe (héros + soldats + aide du clan).",6500);
 sAlarm();
}
function clanWar(rivalName){
 ensureRivals();
 const rival=G.rivals.find(r=>r.name===rivalName);if(!rival||!G.clan)return;
 if(G.clanWar){toast("⚔️ Une guerre de clan est déjà en cours ! Détruis la bannière 🚩 du clan rival.");return;}
 const banner=addBuilding("banner",1780,640,"enemy",1);
 banner.name="Bannière de "+rival.emblem+" "+rival.name;
 for(let i=0;i<6;i++){const a=i/6*6.28;
   const u=addUnit("pirate",1780+Math.cos(a)*110,640+Math.sin(a)*110,{guard:true,hp:130+rival.level*22,dmg:11+rival.level,name:"Soldat de "+rival.name});
   u.maxHp=u.hp;}
 // contre-attaque rivale sur ta ville
 for(let i=0;i<4;i++){const u=addUnit("pirate",1500+i*60,760+i*40,{wave:true,hp:120+rival.level*18,dmg:11+rival.level,name:"Attaquant de "+rival.name});
   u.maxHp=u.hp;const th=G.buildings.find(b=>b.type==="townhall");if(th){u.tx=th.x;u.ty=th.y;u.state="move";}}
 G.clanWar={rival:rival.name,bannerId:banner.id};
 G.cam.x=1780;G.cam.y=640;
 G.clan.chat.push({who:"🛡️ Clan",text:"⚔️ GUERRE DE CLAN contre "+rival.emblem+" "+rival.name+" ! Détruis leur bannière 🚩 à l'est de la jungle, et défends notre ville !"});
 playCinematic([{img:"assets/affiche-district-tropical.jpg",title:"⚔️ GUERRE DE CLAN",
   text:G.clan.emblem+" "+G.clan.name+" contre "+rival.emblem+" "+rival.name+" ! Leur bannière 🚩 est plantée à l'est de la jungle, gardée par leurs soldats, et leurs attaquants foncent sur ta ville. Détruis la bannière pour gagner des trophées 🏆 !"}]);
 renderClan();
}
function clanWarWin(){
 const rival=ensureRivals().find(r=>r.name===G.clanWar.rival);
 const gain=60+Math.floor(Math.random()*50);
 G.clan.trophies+=gain;if(rival)rival.trophies=Math.max(0,rival.trophies-gain);
 G.clan.warsWon++;G.res.gold+=220;clanGainXP(140);
 const h=heroesOwned()[0];if(h)giveEquip(h);
 G.clan.chat.push({who:"🛡️ Clan",text:"🏆 VICTOIRE en guerre de clan contre "+(rival?rival.name:"")+" ! +"+gain+" trophées, +220 🪙 et un équipement !"});
 toast("🏆 GUERRE DE CLAN GAGNÉE ! +"+gain+" trophées, +220 🪙, équipement héros. Classement mis à jour !",7000);
 sLevel();G.clanWar=null;updateHUD();
}
function updateClan(dt){
 if(!G.clan)return;
 G.clanT+=dt;
 if(G.clanT<16)return;G.clanT=0;
 const c=G.clan,m=c.members[Math.floor(Math.random()*c.members.length)];
 // contributions simulées à la mission d'équipe
 c.quest.memberHelp+=Math.ceil(c.quest.target*0.05);
 if(Math.random()<0.55)c.chat.push({who:m.name,text:CLAN_CHAT_LINES[Math.floor(Math.random()*CLAN_CHAT_LINES.length)]});
 if(c.chat.length>30)c.chat=c.chat.slice(-30);
 if(clanQuestProgress(c.quest)>=c.quest.target){
   c.questsDone++;G.res.gold+=200;clanGainXP(120);
   c.chat.push({who:"🛡️ Clan",text:"🎯 Mission d'équipe terminée : "+c.quest.label+" ! Récompense +200 🪙 pour l'empire !"});
   toast("🎯 MISSION DE CLAN TERMINÉE ! +200 🪙, XP de clan, nouvelle mission d'équipe générée.",6500);
   const h=heroesOwned()[0];if(h)gainXP(h,70);
   c.quest=newClanQuest();updateHUD();
 }
 if($("clanwrap").classList.contains("open"))renderClan();
}
function clanRanking(){
 ensureRivals();
 const rows=G.rivals.map(r=>({name:r.name,emblem:r.emblem,level:r.level,trophies:r.trophies,members:r.members,me:false}));
 if(G.clan)rows.push({name:G.clan.name,emblem:G.clan.emblem,level:G.clan.level,trophies:G.clan.trophies,members:G.clan.members.length+1,me:true});
 return rows.sort((a,b)=>b.trophies-a.trophies);
}
function renderClan(){
 const body=$("clan-body");if(!body||!G)return;ensureRivals();
 const esc=t=>String(t).replace(/[<>&"]/g,"");
 let html="";
 if(!G.clan){
   html+="<p style='font-size:16px;line-height:1.55'><b>Crée ton clan</b> ou <b>rejoins un clan du District</b> : missions d'équipe, dons, tchat, guerres de clans et classement 🏆.</p>"
    +"<label><b>Nom de ton clan</b></label><input type='text' id='clan-name' maxlength='28' placeholder='Ex : Empire de Johan'>"
    +"<div style='display:flex;gap:8px;flex-wrap:wrap;margin:6px 0'>"
    +["👑","🌴","🐊","🎧","🔥","⚡"].map((e,i)=>"<button class='ghost clan-emblem' data-e='"+e+"' style='font-size:22px;min-width:52px'>"+e+"</button>").join("")
    +"</div><div style='display:flex;gap:8px;flex-wrap:wrap;margin:6px 0'>"
    +["#ffd95e","#2ee6a8","#ff6ec7","#4dd8ff","#ff8a3c"].map(col=>"<button class='clan-color' data-c='"+col+"' style='background:"+col+";min-width:52px;min-height:44px' aria-label='Couleur du clan'></button>").join("")
    +"</div><button id='clan-create' style='width:100%;font-size:18px;padding:14px'>🛡️ Créer mon clan (gratuit)</button>"
    +"<h3 style='color:#ffd95e'>Rejoindre un clan du District</h3>"
    +G.rivals.map((r,i)=>"<div class='camp-row'><div style='font-size:28px'>"+r.emblem+"</div><div><b>"+esc(r.name)+"</b><br><span style='color:#bfe8d8;font-size:13.5px'>Niveau "+r.level+" · "+r.members+" membres · 🏆 "+r.trophies+" trophées</span></div>"
      +"<button class='clan-join teal' data-i='"+i+"' style='margin-left:auto'>Rejoindre</button></div>").join("");
 }else{
   const c=G.clan,q=c.quest;
   html+="<p style='font-size:17px;line-height:1.6'><span style='font-size:30px'>"+c.emblem+"</span> <b style='color:"+c.color+"'>"+esc(c.name)+"</b>"
    +" · Niveau <b>"+c.level+"</b> (XP "+Math.floor(c.xp)+"/"+(c.level*220)+") · 🏆 <b>"+c.trophies+" trophées</b><br>"
    +"⚔️ Guerres gagnées : <b>"+c.warsWon+"</b> · 🎯 Missions d'équipe : <b>"+c.questsDone+"</b>"
    +(G.clanWar?"<br>⚔️ <b>Guerre en cours contre "+esc(G.clanWar.rival)+"</b> : détruis leur bannière 🚩 à l'est de la jungle !":"")+"</p>"
    +"<p style='line-height:1.6'><b>🎯 Mission d'équipe :</b> "+q.label+"<br>Progression du clan : <b>"+clanQuestProgress(q)+" / "+q.target+"</b> (tes actions + contributions des membres simulés)</p>"
    +"<div style='display:flex;gap:8px;flex-wrap:wrap'>"
    +"<button id='clan-donate'>🪙 Donner 50 or au clan</button>"
    +"<button id='clan-help' class='teal'>🆘 Demander de l'aide</button>"
    +"<button id='clan-boss' class='coral'>🐗 Boss de clan</button></div>"
    +"<h3 style='color:#ffd95e'>⚔️ Guerres de clans — choisis un rival</h3>"
    +G.rivals.map(r=>"<div class='camp-row'><div style='font-size:26px'>"+r.emblem+"</div><div><b>"+esc(r.name)+"</b><br><span style='color:#bfe8d8;font-size:13.5px'>Niveau "+r.level+" · 🏆 "+r.trophies+"</span></div>"
      +"<button class='clan-war coral' data-r='"+esc(r.name)+"' style='margin-left:auto'>⚔️ Attaquer</button></div>").join("")
    +"<h3 style='color:#ffd95e'>👥 Membres du clan (simulés)</h3>"
    +"<div class='camp-row'><div style='font-size:24px'>👑</div><div><b>Toi, chef de l'Empire</b><br><span style='color:#bfe8d8;font-size:13.5px'>Héros : "+heroesOwned().map(h=>heroDef(h.heroId).name+" niv."+h.level).join(", ")+"</span></div></div>"
    +c.members.map(m=>{const hd=heroDef(m.hero);return "<div class='camp-row'><img src='"+hd.img+"' alt='"+hd.name+"' style='width:44px;height:44px;border-radius:50%;object-fit:cover;border:2px solid #ffd95e'>"
      +"<div><b>"+esc(m.name)+"</b> · "+hd.emoji+" "+hd.name+"<br><span style='color:#bfe8d8;font-size:13.5px'>Niveau "+m.level+" · dons 🪙"+m.donations+" · "+m.role+"</span></div></div>";}).join("")
    +"<h3 style='color:#ffd95e'>💬 Tchat de clan</h3>"
    +"<div style='background:rgba(0,0,0,.35);border-radius:14px;padding:10px 12px;line-height:1.55;max-height:220px;overflow-y:auto'>"
    +c.chat.slice(-14).map(m=>"<div><b style='color:#7dffc4'>"+esc(m.who)+" :</b> "+esc(m.text)+"</div>").join("")+"</div>"
    +"<input type='text' id='clan-chat-input' maxlength='120' placeholder='Écris à ton clan…'>"
    +"<button id='clan-chat-send' style='width:100%'>💬 Envoyer au clan</button>";
 }
 html+="<h3 style='color:#ffd95e'>🏆 Classement des clans du District</h3>"
  +clanRanking().map((r,i)=>"<div class='camp-row"+(r.me?" cur":"")+"'><div style='font-size:22px;font-weight:900'>"+(i+1)+".</div>"
    +"<div style='font-size:26px'>"+r.emblem+"</div><div><b>"+esc(r.name)+(r.me?" (ton clan)":"")+"</b><br><span style='color:#bfe8d8;font-size:13.5px'>Niveau "+r.level+" · "+r.members+" membres</span></div>"
    +"<div class='stars'>🏆 "+r.trophies+"</div></div>").join("")
  +"<p style='color:#bfe8d8'>💾 Ton clan, ses trophées et le classement sont dans ton code de sauvegarde (bouton 💾 Sauver).</p>";
 body.innerHTML=html;
 // wiring
 let emblem="👑",color="#ffd95e";
 body.querySelectorAll(".clan-emblem").forEach(b=>b.onclick=()=>{emblem=b.dataset.e;sClick();toast("Emblème du clan : "+emblem);});
 body.querySelectorAll(".clan-color").forEach(b=>b.onclick=()=>{color=b.dataset.c;sClick();toast("Couleur du clan choisie !");});
 const create=$("clan-create");
 if(create)create.onclick=()=>{const name=($("clan-name").value||"").trim()||"Empire de Johan";makeClan(name,emblem,color,null);};
 body.querySelectorAll(".clan-join").forEach(b=>b.onclick=()=>{const r=G.rivals[+b.dataset.i];
   makeClan(r.name,r.emblem,"#ffd95e",{level:r.level,trophies:r.trophies,seed:+b.dataset.i});});
 const donate=$("clan-donate");if(donate)donate.onclick=clanDonate;
 const help=$("clan-help");if(help)help.onclick=clanAskHelp;
 const boss=$("clan-boss");if(boss)boss.onclick=()=>{clanSpawnBoss();closeWin("clanwrap");};
 body.querySelectorAll(".clan-war").forEach(b=>b.onclick=()=>{clanWar(b.dataset.r);closeWin("clanwrap");});
 const send=$("clan-chat-send");
 if(send)send.onclick=()=>{
   const input=$("clan-chat-input"),text=(input.value||"").trim();if(!text)return;
   G.clan.chat.push({who:"👑 Toi",text:text});renderClan();
   setTimeout(()=>{if(!G.clan)return;const m=G.clan.members[Math.floor(Math.random()*G.clan.members.length)];
     const replies=["Bien reçu chef ! 🫡","On est avec toi ! 👑","Je fonce aux remparts 🧱","Bonne idée, je farm pour le clan 🦀","District Tropical Empire ! 🌴"];
     G.clan.chat.push({who:m.name,text:replies[Math.floor(Math.random()*replies.length)]});
     if($("clanwrap").classList.contains("open"))renderClan();},1400);
 };
}

/* ================= MISSIONS & DIALOGUES ================= */
const MISSIONS=[
 {title:"Mission 1 — Les réserves de l'Empire",desc:"Récolte 100 🍍 nourriture : clique directement sur un buisson à ananas, un villageois ira récolter tout seul.",
  prog:()=>Math.min(100,G.stats.foodCollected)+" / 100 🍍",done:()=>G.stats.foodCollected>=100,
  reward:()=>{G.res.wood+=220;gainXP(heroesOwned()[0],40);return "+220 🪵 bois et +40 XP héros";}},
 {title:"Mission 2 — Remparts du village",desc:"Construis une maison 🏠 ET trace au moins 6 segments de rempart 🧱 autour de ton village (Construire → Rempart, puis glisse le doigt sur la carte).",
  prog:()=>"Maison : "+Math.min(1,G.stats.housesBuilt)+"/1 · Remparts : "+Math.min(6,G.stats.wallsBuilt)+"/6 🧱",
  done:()=>G.stats.housesBuilt>=1&&G.stats.wallsBuilt>=6,
  reward:()=>{G.res.gold+=90;G.res.wood+=120;return "+90 🪙 et +120 🪵";}},
 {title:"Mission 3 — Farm la jungle",desc:"Monte ton héros au niveau 3 en chassant crabes 🦀, sangliers 🐗 et serpents 🐍 (centre de l'île). L'équipement tombe sur les monstres !",
  prog:()=>"Héros niveau "+Math.max(...heroesOwned().map(h=>h.level))+" / 3",done:()=>heroesOwned().some(h=>h.level>=3),
  reward:()=>{G.res.food+=150;G.res.gold+=80;giveEquip(heroesOwned()[0]);return "+150 🍍, +80 🪙 et un équipement héros";}},
 {title:"Mission 4 — Les pirates attaquent !",desc:"Repousse la vague de pirates qui fonce sur ton village. Tes remparts les bloquent : ils devront les détruire ! Protège l'Hôtel de ville.",
  prog:()=>G.missionWaveAlive>0?("Pirates restants : "+G.missionWaveAlive):"Prépare ton armée…",done:()=>G.stats.waveRepelled===true,
  reward:()=>{G.res.gold+=180;gainXP(heroesOwned()[0],80);return "+180 🪙 et +80 XP héros";}},
 {title:"Mission 5 — L'âge du Bourg",desc:"Avance à l'âge du Bourg 🏘️ (bouton ⋯ Plus → « Âge suivant ») et construis un marché 🏪.",
  prog:()=>"Âge : "+AGES[G.age].name+" · Marché : "+(G.buildings.some(b=>b.type==="market"&&b.built>=1)?"construit ✅":"à construire"),
  done:()=>G.age>=1&&G.buildings.some(b=>b.type==="market"&&b.built>=1),
  reward:()=>{G.res.wood+=200;G.res.gold+=120;giveEquip(heroesOwned()[0]);return "+200 🪵, +120 🪙 et un équipement héros";}},
 {title:"Mission 6 — Le Roi Sanglier",desc:"Un sanglier géant 🐗👑 terrorise la jungle au centre-nord de l'île. Farm-le avec ton héros et ton armée : gros XP, or et équipement !",
  prog:()=>G.stats.jungleBoss?"Roi Sanglier vaincu ✅":"🐗👑 Roi Sanglier en vie, au centre-nord de la jungle",
  done:()=>G.stats.jungleBoss===true,
  reward:()=>{G.res.gold+=220;giveEquip(heroesOwned()[0]);return "+220 🪙 et un équipement héros";}},
 {title:"Mission 7 — Défense de l'Empire",desc:"La Rébellion envoie DEUX vagues de pirates de plus en plus fortes. Renforce tes remparts, tes tours et ton armée, et tiens bon !",
  prog:()=>"Vagues de la mission repoussées : "+(2-Math.max(0,G.defendLeft))+" / 2"+(G.missionWaveAlive>0?" · pirates restants : "+G.missionWaveAlive:""),
  done:()=>G.defendLeft<=0&&G.missionWaveAlive===0&&G.stats.defendStarted===true,
  reward:()=>{G.res.gold+=300;G.res.food+=200;giveEquip(heroesOwned()[0]);return "+300 🪙, +200 🍍 et un équipement héros";}},
 {title:"Mission 8 — PIRATE : Bataille finale",desc:"Va au nord-est 🏴‍☠️ : détruis le camp pirate ET bats DJ INDY RÄ, le Capitaine Pirate, au sabre d'énergie bleue. Il appelle des renforts : pars avec une vraie armée !",
  prog:()=>{const camp=G.buildings.some(b=>b.type==="camp"&&b.hp>0),boss=G.units.some(u=>u.type==="boss"&&!u.dead);
    return "Camp : "+(camp?"debout":"détruit ✅")+" · DJ INDY RÄ Pirate : "+(boss?"en vie":"battu ✅");},
  done:()=>!G.buildings.some(b=>b.type==="camp"&&b.hp>0)&&!G.units.some(u=>u.type==="boss"&&!u.dead),
  reward:()=>{G.res.gold+=400;return "+400 🪙 or du trésor pirate";}}
];
const MISSION_META=[
 {speaker:"S2F te guide, chef !",img:"assets/hero-s2f.jpg",icon:"🍍",
  story:"« Chef, les pirates rôdent ! D'abord, on remplit les réserves du village, flow d'or ! »",
  obj:"Récolter de la nourriture",rewards:["🪵 +220 bois","⭐ +40 XP héros"]},
 {speaker:"FIFI le Croco",img:"assets/hero-fifi.jpg",icon:"🧱",
  story:"« Un village sans remparts, c'est un goûter pour pirates ! Au boulot, chef ! »",
  obj:"1 maison + 6 remparts",rewards:["🪙 +90 or","🪵 +120 bois"]},
 {speaker:"KOKO, dans la Zone",img:"assets/hero-koko.jpg",icon:"🦀",
  story:"« La jungle regorge de monstres… et de trésors ! On pose l'impro, on farm ! »",
  obj:"Héros niveau 3",rewards:["🍍 +150","🪙 +80 or","🎒 Équipement"]},
 {speaker:"CHIPI, la Chatte Batteuse",img:"assets/hero-chipi.jpg",icon:"🏴‍☠️",
  story:"« ALERTE, chef ! Les pirates foncent sur le village ! Aux remparts, je donne le tempo ! »",
  obj:"Repousser les pirates",rewards:["🪙 +180 or","⭐ +80 XP héros"]},
 {speaker:"MOMO, la Marmotte du Scratch",img:"assets/hero-momo.jpg",icon:"🏘️",
  story:"« Le village grandit, chef ! Faisons-en un vrai Bourg avec un marché qui groove. »",
  obj:"Âge du Bourg + marché",rewards:["🪵 +200 bois","🪙 +120 or","🎒 Équipement"]},
 {speaker:"THAÏ-THAÏ, la Percu",img:"assets/hero-thai-thai.jpg",icon:"🐗",
  story:"« Boom boom… Le Roi Sanglier fait trembler la jungle. On va le calmer, chef ! »",
  obj:"Battre le Roi Sanglier",rewards:["🪙 +220 or","🎒 Équipement"]},
 {speaker:"ALYBABY, la Girafe Girl",img:"assets/hero-alybaby.jpg",icon:"🛡️",
  story:"« Deux vagues pirates arrivent, chef… mais notre musique est plus forte ! Tiens bon ! »",
  obj:"Repousser 2 vagues",rewards:["🪙 +300 or","🍍 +200","🎒 Équipement"]},
 {speaker:"S2F, le Rappeur du District",img:"assets/hero-s2f.jpg",icon:"⚔️",
  story:"« C'est l'heure, chef. Le camp pirate, le Capitaine, la liberté du District ! »",
  obj:"Camp pirate + Capitaine",rewards:["🪙 +400 or du trésor","👑 Empire libre !"]}
];
function setDlgFace(emoji,img){const f=$("dlg-face");if(img){f.textContent="";f.style.backgroundImage="url("+img+")";f.style.backgroundSize="cover";f.style.backgroundPosition="center";}else{f.textContent=emoji;f.style.backgroundImage="";}}
/* ===== RÈGLE DE JOHAN : aucune fenêtre ne s'ouvre toute seule =====
   Dialogues et choix de niveau attendent en file derrière un petit bandeau
   💬/⭐ en haut de l'écran. Ils ne s'ouvrent que si Johan touche ce bandeau,
   le bouton GO de la quête, ou un bouton du jeu. Une seule fenêtre à la fois,
   jamais enchaînées, fermables en touchant à côté ou sur ✕. */
let currentDialogue=null,currentLevelUpId=null;
function openWin(id){
 document.querySelectorAll(".modalwrap.open").forEach(m=>{if(m.id!==id)m.classList.remove("open");});
 if(id!=="dialogwrap"&&G)G.dialogueOpen=false;
 closeHeroStrip();closeMoreTray();closeSettingsTray();
 if(typeof closeWorld==="function")closeWorld(false);
 $(id).classList.add("open");
}
function closeWin(id){
 const el=$(id); if(!el||!el.classList.contains("open"))return;
 el.classList.remove("open");
 if(id==="dialogwrap"){
   G.dialogueOpen=false;
   if(currentDialogue){ /* fermé sans choisir : choix par défaut, pas de blocage */
     const d=currentDialogue;currentDialogue=null;
     const c=d.choices[d.defaultChoice!=null?d.defaultChoice:d.choices.length-1];
     if(c&&c.fn)c.fn(); updateHUD();
   }else if(currentLevelUpId!=null){ /* amélioration remise en attente derrière le bandeau ⭐ */
     G.levelQueue.unshift(currentLevelUpId);currentLevelUpId=null;
   }
   updatePendingBadge();
 }
 if(G&&G.started&&(id==="heroeswrap"||id==="clanwrap"))setNavActive("ville");
}
function pendingCount(){return G?(G.dialogueQueue.length+G.levelQueue.length):0;}
function updatePendingBadge(){
 const b=$("pendingbtn"); if(!b)return;
 const n=pendingCount();
 if(!G||!G.started||!n){b.style.display="none";return;}
 b.style.display="block";
 b.textContent=G.dialogueQueue.length
   ?"💬 "+G.dialogueQueue[0].name+" veut te parler — touche ici"+(n>1?" ("+n+" en attente)":"")
   :"⭐ Amélioration de héros à choisir — touche ici"+(n>1?" ("+n+" en attente)":"");
}
function queueDialogue(d){
 /* en attente, sans ouvrir de fenêtre ; si Johan ne touche pas le bandeau,
    le choix par défaut s'applique tout seul après un moment (pas de blocage) */
 G.dialogueQueue.push(d);
 toast("💬 "+d.name+" veut te parler — touche le bandeau 💬 en haut quand tu veux.",4600);
 updatePendingBadge();
 d._timer=setTimeout(()=>{
   const i=G.dialogueQueue.indexOf(d); if(i<0)return;
   G.dialogueQueue.splice(i,1);
   const c=d.choices[d.defaultChoice!=null?d.defaultChoice:d.choices.length-1];
   if(c&&c.fn)c.fn();
   updateHUD(); updatePendingBadge();
 },(d.autoAfter||90)*1000);
}
function maybeShowDialogue(){updatePendingBadge();}
function openNextDialogue(){
 if(!G||!G.dialogueQueue.length)return false;
 const d=G.dialogueQueue.shift(); clearTimeout(d._timer);
 currentDialogue=d; currentLevelUpId=null; G.dialogueOpen=true;
 setDlgFace(d.face,d.faceImg); $("dlg-name").textContent=d.name;
 $("dlg-sub").textContent=d.sub||""; $("dlg-text").textContent=d.text;
 const box=$("dlg-choices"); box.innerHTML="";
 d.choices.forEach((c,i)=>{
   const b=document.createElement("button"); b.textContent=c.label; if(i===1)b.className="teal";
   b.onclick=()=>{sClick();currentDialogue=null;$("dialogwrap").classList.remove("open");G.dialogueOpen=false;
     if(c.fn)c.fn(); updateHUD(); updatePendingBadge();};
   box.appendChild(b);
 });
 openWin("dialogwrap"); updatePendingBadge();
 return true;
}
function openDialogueNow(d){ /* seulement après un clic explicite (ex. Recommencer) */
 G.dialogueQueue.unshift(d); openNextDialogue();
}
function openPending(){ /* clic de Johan sur le bandeau 💬/⭐ ou sur GO */
 sClick();
 if(openNextDialogue())return true;
 return openNextLevelUp();
}
function recruitDialogue(){
 const owned=heroesOwned().map(h=>h.heroId);
 const candidate=HEROES.find(h=>h.id==="alybaby"&&!owned.includes(h.id))||HEROES.find(h=>!h.unlockable&&!owned.includes(h.id));
 if(!candidate)return;
 const th=G.buildings.find(b=>b.type==="townhall");
 queueDialogue({defaultChoice:0,autoAfter:90,face:candidate.emoji,faceImg:candidate.img,name:candidate.name+" "+candidate.title,sub:"Nouveau héros du District !",
  text:"Salut ! Moi c'est "+candidate.name+", "+candidate.title+". "+candidate.desc+" Mon pouvoir : « "+candidate.power+" » — "+candidate.powerDesc+" Je rejoins ton équipe ?",
  choices:[{label:"🤝 Bienvenue dans l'équipe !",fn:()=>{const u=addHero(candidate.id,(th?th.x:500)+70,(th?th.y:1000)+60);G.recruited++;burst(u.x,u.y,"#ffd95e",26);toast("⭐ "+candidate.name+" rejoint ton équipe ! Touche son portrait à gauche pour le contrôler.");refreshHeroPanel();sLevel();}},
           {label:"🍍 Bienvenue ! (+60 nourriture de fête)",fn:()=>{const u=addHero(candidate.id,(th?th.x:500)+70,(th?th.y:1000)+60);G.recruited++;G.res.food+=60;burst(u.x,u.y,"#ffd95e",26);toast("⭐ "+candidate.name+" rejoint ton équipe !");refreshHeroPanel();sLevel();}}]});
}
function checkMissions(){
 if(G.freePlay||G.mission>=MISSIONS.length)return;
 const m=MISSIONS[G.mission];
 if(!m.done())return;
 const r=m.reward(); sCoin();
 const th=G.buildings.find(b=>b.type==="townhall");
 const ratio=th?th.hp/th.maxHp:0.5;
 G.stars[G.mission]=ratio>0.8?3:ratio>0.45?2:1;
 showMissionBanner(m.title,G.stars[G.mission],r);
 const finished=G.mission; G.mission++;
 const after=()=>{
   if(finished===1||finished===2||finished===4) recruitDialogue();
   if(G.mission===3){
     queueDialogue({defaultChoice:1,autoAfter:50,face:"🦜",name:"Paco le Perroquet",sub:"Vigie de l'Empire",text:"ALERTE ! ALERTE ! 🏴‍☠️ La corne a sonné : les pirates arrivent par la jungle ! Tes remparts vont les bloquer, place ton héros et tes soldats derrière. La cloche 🔔 rappelle tes villageois !",
      choices:[{label:"⚔️ Je suis prêt, qu'ils viennent !",fn:()=>spawnWave(6,true)},
               {label:"⏳ Donne-moi 40 secondes (+1 soldat offert)",fn:()=>{G.wavePending=40;G.wavePendingCount=6;G.wavePendingMission=true;const t=G.buildings.find(b=>b.type==="townhall");if(t)addUnit("soldier",t.x+80,t.y+40);toast("⏳ Les pirates arrivent dans 40 secondes. Prépare tes remparts !");}}]});
   }
   if(G.mission===5){
     const kb=addUnit("boar",1250,430,{hp:680,dmg:24,xp:190,gold:160,jungleBoss:true,name:"Roi Sanglier de la Jungle",emoji:"🐗"});
     kb.maxHp=kb.hp; burst(kb.x,kb.y,"#ffb02e",40);
     queueDialogue({defaultChoice:1,autoAfter:90,face:"🐗",name:"Le Roi Sanglier",sub:"Boss de la jungle",text:"GROOOAR ! 🐗👑 Le Roi Sanglier géant a surgi au centre-nord de la jungle ! Il garde un trésor et un équipement légendaire. Farm-le avec ton héros niveau 3+ et quelques soldats !",
      choices:[{label:"⚔️ On va le farmer !",fn:()=>{G.cam.x=1250;G.cam.y=430;toast("🐗👑 Le Roi Sanglier est au centre-nord de la jungle !");}},
               {label:"🛡️ Je prépare mon armée",fn:()=>toast("🛡️ Forme des soldats à la caserne, puis fonce dans la jungle !")}]});
   }
   if(G.mission===6){
     G.stats.defendStarted=true; G.defendLeft=2;
     queueDialogue({defaultChoice:1,autoAfter:50,face:"🦜",name:"Paco le Perroquet",sub:"Défense de l'Empire",text:"CORNE DE GUERRE ! 📯 La Rébellion pirate envoie DEUX vagues, la deuxième plus forte que la première ! Renforce tes remparts, répare avec tes villageois, et tiens la ville !",
      choices:[{label:"🧱 Aux remparts !",fn:()=>spawnWave(7,true)},
               {label:"⏳ 45 secondes pour me préparer",fn:()=>{G.wavePending=45;G.wavePendingCount=7;G.wavePendingMission=true;toast("⏳ Première vague dans 45 secondes !");}}]});
   }
   if(G.mission===7&&!G.bossDialogueShown){G.bossDialogueShown=true;
     playCinematic(finalCine(),()=>{
       queueDialogue({defaultChoice:1,autoAfter:120,face:"🏴‍☠️",faceImg:"assets/hero-dj-indy-pirate.jpg",name:"DJ INDY RÄ, le Capitaine Pirate",sub:"PIRATE — Chapitre 1 : Rébellion",
        text:"Alors c'est toi qui as bâti cet empire de remparts et de musique ?! 🏴‍☠️ Moi, DJ INDY RÄ, capitaine pirate du District, je tiens le port, le volcan et les vaisseaux. Viens au nord-est, détruis mon camp si tu oses, et affronte mon sabre d'énergie bleue. Quand je crie « RÉBELLION ! », mes pirates accourent !",
        choices:[{label:"⚔️ J'arrive, Capitaine !",fn:()=>toast("🏴‍☠️ Bataille finale : le camp pirate est au nord-est de l'île !",5000)},
                 {label:"👑 Je finis mon Empire d'abord",fn:()=>toast("👑 Âge de l'Empire, forge, temple, port… puis fonce au nord-est !",5000)}]});
     });
   }
   if(G.mission>=MISSIONS.length){ victory(); }
   updateHUD();
 };
 if(finished<7) playCinematic(missionCine(finished),after); else after();
 updateHUD();
}
function victory(){
 G.ended=true; sLevel();
 if(!heroesOwned().some(h=>h.heroId==="djindypirate")){
   const th=G.buildings.find(b=>b.type==="townhall");
   const u=addHero("djindypirate",(th?th.x:430)+130,(th?th.y:1040)+70);
   burst(u.x,u.y,"#4dd8ff",40); refreshHeroPanel();
 }
 $("end-emoji").textContent="♾"; $("end-title").textContent="VICTOIRE — ET L'EMPIRE CONTINUE !";
 $("end-continue").textContent="♾ EMPIRE INFINI : jouer sans fin !";
 $("end-text").textContent="👑 DISTRICT TROPICAL EMPIRE est libre ! DJ INDY RÄ, le Capitaine Pirate, est battu, son camp est en cendres, tes remparts tiennent et tes héros sont des légendes. 🏴‍☠️ Chapitre 1 — Rébellion : terminé ("+G.stars.reduce((a,b)=>a+(b||0),0)+" ⭐) ! DJ INDY RÄ Pirate rejoint ton équipe : continue en mode libre et bâtis l'Empire éternel ! 🌴";
 showEndStats(); $("endscreen").classList.remove("hidden");
 toast("👑 VICTOIRE ! Le District est libre — touche « Empire Infini » dans le bandeau en haut pour continuer sans fin.",6500);
}
function defeat(){
 if(G.ended)return; G.ended=true; sAlarm();
 $("end-emoji").textContent="🏴‍☠️"; $("end-title").textContent="LE VILLAGE EST TOMBÉ…";
 $("end-text").textContent="Les pirates ont détruit l'Hôtel de ville. Recommence, farm plus tôt et construis une tour de guet !";
 showEndStats(); $("end-continue").style.display="none"; $("endscreen").classList.remove("hidden");
 toast("🏴‍☠️ Le village est tombé… touche « Nouvelle partie » dans le bandeau en haut pour recommencer.",6500);
}
function showEndStats(){
 const mins=Math.floor(G.time/60),secs=Math.floor(G.time%60);
 $("end-stats").innerHTML="⏱ Temps : <b>"+mins+" min "+secs+" s</b> · ⚔️ Ennemis battus : <b>"+G.stats.kills+"</b> · 🦀 Monstres farmés : <b>"+G.stats.monsters+"</b><br>"
  +heroesOwned().map(h=>h.emoji+" "+h.name+" — niveau <b>"+h.level+"</b>").join(" · ")
  +"<br>🏗 Bâtiments construits : <b>"+G.stats.built+"</b> · 👥 Unités formées : <b>"+G.stats.trained+"</b>";
}

/* ================= XP / LEVEL UP ================= */
function gainXP(hero,amount){
 if(!hero||hero.dead)return;
 hero.xp+=amount; floater(hero.x,hero.y-44,"+"+amount+" XP","#d9b3ff");
 while(hero.xp>=hero.xpNext){
   hero.xp-=hero.xpNext; hero.level++; hero.xpNext=120+(hero.level-1)*70;
   hero.maxHp+=35; hero.hp=Math.min(hero.maxHp,hero.hp+90); hero.dmg+=3;
   burst(hero.x,hero.y,"#ffd95e",34); floater(hero.x,hero.y-66,"⭐ NIVEAU "+hero.level+" !","#ffd95e"); sLevel();
   if(!G.levelQueue.length)toast("⭐ "+hero.name+" passe niveau "+hero.level+" ! Touche le bandeau ⭐ en haut pour choisir son amélioration.",4600);
   G.levelQueue.push(hero.id);
 }
 refreshHeroPanel(); maybeShowLevelUp();
}
function maybeShowLevelUp(){updatePendingBadge();}
function openNextLevelUp(){
 if(!G||!G.levelQueue.length)return false;
 const hero=unitById(G.levelQueue.shift());
 if(!hero){updatePendingBadge();return openNextLevelUp();}
 currentLevelUpId=hero.id; currentDialogue=null; G.dialogueOpen=true;
 const h=heroDef(hero.heroId);
 setDlgFace(h.emoji,h.img); $("dlg-name").textContent="⭐ "+hero.name+" passe niveau "+hero.level+" !";
 $("dlg-sub").textContent="Choisis une amélioration";
 $("dlg-text").textContent="Le farm paie ! "+h.name+" devient plus fort. Que veux-tu améliorer ?";
 const box=$("dlg-choices"); box.innerHTML="";
 const opts=[
  {label:"💪 Force +6 dégâts",fn:()=>{hero.dmg+=6;}},
  {label:"❤️ Vie +90 PV max (et soin)",fn:()=>{hero.maxHp+=90;hero.hp=Math.min(hero.maxHp,hero.hp+140);}},
  {label:"✨ Pouvoir +40% et recharge plus vite",fn:()=>{hero.powerDmg*=1.4;hero.powerMax=Math.max(6,hero.powerMax-3);hero.powerCd=0;}}];
 opts.forEach((o,i)=>{const b=document.createElement("button");b.textContent=o.label;if(i===1)b.className="teal";if(i===2)b.className="coral";
   b.onclick=()=>{sLevel();currentLevelUpId=null;$("dialogwrap").classList.remove("open");G.dialogueOpen=false;o.fn();toast("⭐ "+hero.name+" : "+o.label);refreshHeroPanel();updatePendingBadge();};
   box.appendChild(b);});
 openWin("dialogwrap"); updatePendingBadge();
 return true;
}

/* ================= ORDRES ================= */
function selectUnits(ids){G.panelClosed=false;G.selected=ids.filter(id=>unitById(id));G.selBuilding=null;G.selNode=null;if(typeof closeHeroStrip==="function")closeHeroStrip();refreshSelectionPanel();refreshHeroPanel();}
function selectedUnits(){return G.selected.map(unitById).filter(Boolean);}
function orderMove(units,x,y){
 if(!units.length)return;
 units.forEach((u,i)=>{const a=i*2.4,r=i===0?0:26+Math.floor(i/6)*22;
   u.tx=clamp(x+Math.cos(a)*r,90,WORLD.w-90);u.ty=clamp(y+Math.sin(a)*r,90,WORLD.h-90);
   u.state="move";u.targetId=null;u.nodeId=null;u.buildId=null;});
 burst(x,y,"#7dffc4",8); if(typeof spawnMarker==="function")spawnMarker(x,y,"#7dffc4"); sClick();
 if(typeof hideControlHint==="function")hideControlHint();
}
function orderAttack(units,target,kind){
 units.forEach(u=>{u.targetId=target.id;u.targetKind=kind;u.state="attack";u.nodeId=null;});
 burst(target.x,target.y,"#ff6b4a",10); if(typeof spawnMarker==="function")spawnMarker(target.x,target.y,"#ff5a3c"); beep(440,.1,"triangle",.05);
}
function orderGather(units,node){
 /* action directe : aucun panneau, aucune confirmation, juste un petit flotteur */
 G.selNode=null;
 let sent=0;
 units.forEach(u=>{if(u.type!=="villager")return;u.nodeId=node.id;u.state="gather";u.targetId=null;u.buildId=null;sent++;});
 if(sent){
   if(typeof spawnMarker==="function")spawnMarker(node.x,node.y,"#ffd95e");
   floater(node.x,node.y-64,RES_ICON[node.type]+" Villageois en route","#ffe9a8");
 }else toast("Aucun villageois en vie ! Forme-en à l'Hôtel de ville 🏛");
 sClick();
 return sent;
}
/* villageois libre le plus proche : d'abord les inactifs, sinon on réassigne */
function nearestFreeVillager(x,y){
 const vills=G.units.filter(u=>u.type==="villager"&&!u.dead);
 const rank=u=>u.state==="idle"?0:(u.state==="gather"||u.state==="return")?1:u.state==="move"?2:3;
 return vills.filter(u=>rank(u)<3)
   .sort((a,b)=>rank(a)-rank(b)||Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]||null;
}
/* clic ressource : villageois sélectionnés, sinon le libre le plus proche y va tout seul */
function gatherSmart(node,selected){
 const vills=(selected||[]).filter(u=>u.type==="villager");
 const others=(selected||[]).filter(u=>u.type!=="villager");
 if(vills.length)orderGather(vills,node);
 else{
   const v=nearestFreeVillager(node.x,node.y);
   if(v)orderGather([v],node);
   else toast("Aucun villageois libre pour "+nodeVerb(node)+" ! Forme-en à l'Hôtel de ville 🏛",3600);
 }
 /* aucun panneau ne s'ouvre pour une récolte, quel que soit l'état de sélection */
 G.selNode=null;
}
/* un élément du décor devient une vraie ressource récoltable */
function decorToNode(e){
 if(e.nodeId){const old=nodeById(e.nodeId);if(old&&old.amount>0)return old;}
 if(typeof hideDecor==="function")hideDecor(e);
 e.state="taken";
 const n=addNode(e.type,e.x,e.y,e.amount,{kind:e.kind,decorIdx:decorRes.indexOf(e),scale:e.s||1});
 e.nodeId=n.id;return n;
}
function farmNode(b){
 let n=G.nodes.find(x=>x.kind==="farm"&&x.farmId===b.id);
 if(!n)n=addNode("food",b.x,b.y,999,{kind:"farm",farmId:b.id,scale:1.6});
 return n;
}
/* ressource la plus proche d'un type : nœud existant, sinon arbre/buisson/rocher du décor */
function nearestResourceNode(type,from){
 const n=G.nodes.filter(x=>x.type===type&&x.amount>0&&!x.falling)
   .sort((a,b)=>Math.hypot(a.x-from.x,a.y-from.y)-Math.hypot(b.x-from.x,b.y-from.y))[0];
 if(n)return n;
 const e=decorRes.filter(d=>d.state==="up"&&d.type===type)
   .sort((a,b)=>Math.hypot(a.x-from.x,a.y-from.y)-Math.hypot(b.x-from.x,b.y-from.y))[0];
 return e?decorToNode(e):null;
}
function canAfford(cost){return Object.entries(cost||{}).every(([k,v])=>G.res[k]>=v);}
function pay(cost){Object.entries(cost||{}).forEach(([k,v])=>G.res[k]-=v);updateHUD();}
function placeWallLine(x0,y0,x1,y1){
 const len=Math.hypot(x1-x0,y1-y0), step=42;
 const n=Math.max(1,Math.min(28,Math.round(len/step)+1));
 let placed=0,skipped=0;
 for(let i=0;i<n;i++){
   const t=n===1?0:i/(n-1), x=x0+(x1-x0)*t, y=y0+(y1-y0)*t;
   if(x<140||x>WORLD.w-140||y<140||y>WORLD.h-140){skipped++;continue;}
   if(!canAfford(BUILDINGS.wall.cost)){skipped++;continue;}
   if(G.buildings.some(b=>b.type!=="wall"&&Math.hypot(b.x-x,b.y-y)<b.r+30)){skipped++;continue;}
   if(G.buildings.some(b=>b.type==="wall"&&Math.hypot(b.x-x,b.y-y)<30)){skipped++;continue;}
   if(G.nodes.some(nd=>Math.hypot(nd.x-x,nd.y-y)<46)){skipped++;continue;}
   pay(BUILDINGS.wall.cost);
   addBuilding("wall",x,y,"player",1); placed++; G.stats.wallsBuilt++; G.stats.built++;
   burst(x,y-14,"#ffd95e",7);
 }
 if(placed){sClick();toast("🧱 "+placed+" segment(s) de rempart construit(s) ! Les pirates devront les détruire pour passer."+(skipped?" ("+skipped+" refusé(s) : obstacle ou bois manquant)":""),4200);}
 else toast("🧱 Aucun rempart posé : il faut 🪵6 + 🪨6 par segment (clique un rocher pour la pierre), loin des bâtiments.");
 updateHUD(); refreshSelectionPanel();
 return placed;
}
function placeBuilding(type,x,y){
 const d=BUILDINGS[type];
 if(d.age!==undefined&&G.age<d.age){toast("🔒 "+d.name+" se débloque à l'âge "+AGES[d.age].name+" (bouton « Âge suivant »).");return false;}
 if(!canAfford(d.cost)){toast("Pas assez de ressources pour "+d.name+" ("+COSTTXT(d.cost)+")");return false;}
 if(x<150||x>WORLD.w-150||y<150||y>WORLD.h-150){toast("Trop près du bord de l'île 🌊");return false;}
 if(G.buildings.some(b=>Math.hypot(b.x-x,b.y-y)<b.r+d.r+14)){toast("Trop près d'un autre bâtiment.");return false;}
 if(G.nodes.some(n=>Math.hypot(n.x-x,n.y-y)<58)){toast("Trop près d'une ressource.");return false;}
 pay(d.cost);
 const b=addBuilding(type,x,y,"player",0); G.stats.built++;
 const builders=selectedUnits().filter(u=>u.type==="villager");
 const v=builders[0]||G.units.filter(u=>u.type==="villager"&&!u.dead).sort((a,c)=>dist(a,b)-dist(c,b))[0];
 if(v){v.buildId=b.id;v.state="build";v.nodeId=null;v.targetId=null;}
 burst(x,y,"#ffd95e",18); sClick();
 toast("🏗 "+d.name+" en construction…");
 G.buildMode=null; refreshSelectionPanel(); return true;
}
function trainUnit(building,kind){
 const def=TROOPS[kind];
 const cost=kind==="villager"?{food:50}:def.cost;
 const queued=G.buildings.reduce((a,b)=>a+(b.queue?b.queue.length:0),0);
 if(building.queue.length>=8){toast("⏳ File de formation pleine (8) ! Attends que tes soldats sortent.");return;}
 if(popUsed()+queued>=popCap()){toast("👥 Population pleine ("+popUsed()+"/"+popCap()+") ! Construis une maison 🏠");return;}
 if(!canAfford(cost)){toast("Pas assez de ressources pour "+(def?def.label:"un villageois")+" ("+COSTTXT(cost)+") — récolte d'abord !");return;}
 pay(cost); building.queue.push(kind); sClick();
 toast(kind==="villager"?"🧑‍🌾 Villageois en formation (5 s)…"
   :def.emoji+" "+def.label+" en formation à la caserne ("+def.time+" s, file : "+building.queue.length+")…",3600);
 updateHUD(); refreshSelectionPanel();
}
function spawnWave(count,isMission){
 G.waveNum++; G.waveActive=true; if(isMission)G.missionWaveAlive=count;
 if(G.endless&&!isMission){G.endlessWave++;G.bestWave=Math.max(G.bestWave,G.endlessWave);
   count+=Math.min(14,G.endlessWave);
   if(G.endlessWave%5===0){const th2=G.buildings.find(b=>b.type==="townhall");
     const cap=addUnit("boss",1560,500,{wave:true,hp:420+G.endlessWave*90,dmg:18+G.endlessWave*2,name:"Capitaine Pirate de la vague "+G.endlessWave});
     cap.maxHp=cap.hp;if(th2){cap.tx=th2.x;cap.ty=th2.y;cap.state="move";}
     toast("🏴‍☠️ VAGUE INFINIE n°"+G.endlessWave+" : un CAPITAINE PIRATE mène l'assaut ! Record : "+G.bestWave+" vagues",6000);}
   else toast("♾ Vague infinie n°"+G.endlessWave+" — record : "+G.bestWave+" vagues. Tiens tes remparts !",4500);
 }
 const th=G.buildings.find(b=>b.type==="townhall");
 for(let i=0;i<count;i++){
   const a=-0.6+i*0.22;
   const p=addUnit("pirate",1500+Math.cos(a)*120,520+Math.sin(a)*160,{wave:true,missionWave:!!isMission,hp:95+G.waveNum*16+G.age*25,dmg:9+Math.floor(G.waveNum*1.8)+G.age*2});
   p.maxHp=p.hp;
   if(th){p.tx=th.x;p.ty=th.y;p.state="move";}
 }
 [196,196,262,392].forEach((f,i)=>setTimeout(()=>beep(f,.45,"sawtooth",.09),i*260));
 toast("📯 CORNE DE GUERRE ! 🏴‍☠️ "+count+" pirates foncent sur ta ville ! Aux remparts !",5500);
 updateHUD();
}

/* ================= POUVOIRS ================= */
function enemiesNear(x,y,r){return G.units.filter(u=>!u.dead&&u.team!=="player"&&Math.hypot(u.x-x,u.y-y)<=r);}
function alliesNear(x,y,r){return G.units.filter(u=>!u.dead&&u.team==="player"&&Math.hypot(u.x-x,u.y-y)<=r);}
function usePower(hero){
 if(!hero||hero.dead)return;
 if(hero.powerCd>0){toast("✨ Pouvoir de "+hero.name+" prêt dans "+Math.ceil(hero.powerCd)+" s");return;}
 const h=heroDef(hero.heroId),P=hero.powerDmg;
 const foes=enemiesNear(hero.x,hero.y,300).sort((a,b)=>dist(hero,a)-dist(hero,b));
 hero.powerCd=hero.powerMax;
 floater(hero.x,hero.y-58,"✨ "+h.power+" !","#ffd95e"); beep(880,.25,"triangle",.08);
 if(typeof spawnShockwave==="function")spawnShockwave(hero.x,hero.y,h.color,265);
 if(hero.heroId==="s2f"){
   enemiesNear(hero.x,hero.y,235).forEach(u=>{const a=Math.atan2(u.y-hero.y,u.x-hero.x);u.x+=Math.cos(a)*135;u.y+=Math.sin(a)*135;u.tx=u.x;u.ty=u.y;damageUnit(u,72*P,hero);floater(u.x,u.y-46,"🎵","#ffd95e");});
   burst(hero.x,hero.y,"#ffd95e",44);
   for(let i=0;i<8;i++){const a=i/8*6.28;floater(hero.x+Math.cos(a)*95,hero.y+Math.sin(a)*70-24,i%2?"🎶":"🎵","#ffe95e");}
   [392,494,587,784].forEach((f,i)=>setTimeout(()=>beep(f,.18,"triangle",.07),i*90));
 }else if(hero.heroId==="djindy"){
   enemiesNear(hero.x,hero.y,245).forEach(u=>{u.stunUntil=G.time+3;damageUnit(u,48*P,hero);floater(u.x,u.y-46,"💫 étourdi","#d9b3ff");});
   alliesNear(hero.x,hero.y,270).forEach(u=>{u.boostUntil=G.time+6;floater(u.x,u.y-46,"⚡ boost","#7dffc4");});
   burst(hero.x,hero.y,"#c792ff",44);burst(hero.x,hero.y,"#ffd95e",26);
   for(let i=0;i<8;i++){const a=i/8*6.28;floater(hero.x+Math.cos(a)*100,hero.y+Math.sin(a)*72-24,"🔊","#d9b3ff");}
   beep(55,.5,"sawtooth",.12);setTimeout(()=>beep(82,.4,"sawtooth",.1),160);setTimeout(()=>beep(110,.35,"triangle",.09),320);
 }else if(hero.heroId==="fifi"){
   const t=foes[0];
   if(t){t.stunUntil=G.time+2;floater(t.x,t.y-52,"🦷 CRAC !","#7dff8a");burst(t.x,t.y,"#2e9e4f",36);damageUnit(t,135*P,hero);
     enemiesNear(t.x,t.y,85).forEach(u=>{if(u!==t)damageUnit(u,40*P,hero);});
     beep(90,.35,"sawtooth",.12);setTimeout(()=>beep(60,.3,"square",.1),120);}
   else toast("🐊 Aucun ennemi à portée des mâchoires de FIFI !");
 }else if(hero.heroId==="koko"){
   enemiesNear(hero.x,hero.y,240).forEach(u=>{damageUnit(u,58*P,hero);floater(u.x,u.y-46,"🎤","#ffb02e");});
   alliesNear(hero.x,hero.y,270).forEach(u=>{u.boostUntil=G.time+6;floater(u.x,u.y-46,"🔥 moral !","#7dffc4");});
   burst(hero.x,hero.y,"#ffb02e",42);
   for(let i=0;i<8;i++){const a=i/8*6.28;floater(hero.x+Math.cos(a)*98,hero.y+Math.sin(a)*72-24,i%2?"🎶":"🎤","#ffe95e");}
   [523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.16,"square",.06),i*85));
 }else if(hero.heroId==="momo"){
   enemiesNear(hero.x,hero.y,235).forEach(u=>{const a=Math.atan2(u.y-hero.y,u.x-hero.x);u.x+=Math.cos(a)*150;u.y+=Math.sin(a)*150;u.tx=u.x;u.ty=u.y;u.stunUntil=G.time+2.5;damageUnit(u,46*P,hero);floater(u.x,u.y-46,"💿 scratch !","#ff9ed2");});
   burst(hero.x,hero.y,"#ff6ec7",44);
   for(let i=0;i<8;i++){const a=i/8*6.28;floater(hero.x+Math.cos(a)*95,hero.y+Math.sin(a)*70-24,"💿","#ff9ed2");}
   [1200,800,1400,700].forEach((f,i)=>setTimeout(()=>beep(f,.12,"sawtooth",.05),i*80));
 }else if(hero.heroId==="thaithai"){
   alliesNear(hero.x,hero.y,275).forEach(u=>{u.hp=Math.min(u.maxHp,u.hp+82*P);u.boostUntil=G.time+7;u.speedUntil=G.time+7;floater(u.x,u.y-42,"🥁 + soin, + vitesse","#7dffc4");burst(u.x,u.y,"#ffd95e",8);});
   G.buildings.filter(b=>b.team==="player"&&Math.hypot(b.x-hero.x,b.y-hero.y)<275).forEach(b=>b.hp=Math.min(b.maxHp,b.hp+50*P));
   burst(hero.x,hero.y,"#b07d2b",38);
   [98,98,147,98,196].forEach((f,i)=>setTimeout(()=>beep(f,.22,"sine",.13),i*150));
 }else if(hero.heroId==="chipi"){
   alliesNear(hero.x,hero.y,270).forEach(u=>{u.boostUntil=G.time+6;floater(u.x,u.y-46,"🥁 tempo !","#7dffc4");});
   [0,1,2,3].forEach(w=>setTimeout(()=>{
     if(!G||hero.dead)return;
     enemiesNear(hero.x,hero.y,245).forEach(u=>{damageUnit(u,22*P,hero);floater(u.x,u.y-46,"🥁","#a8dcff");});
     burst(hero.x,hero.y,w%2?"#a8dcff":"#ffd95e",30);
     for(let i=0;i<6;i++){const a=i/6*6.28+w*.5;floater(hero.x+Math.cos(a)*(80+w*14),hero.y+Math.sin(a)*58-24,"🐾","#a8dcff");}
     beep(w===3?65:98,.2,"sine",.14);setTimeout(()=>beep(1800,.08,"square",.04),40);
   },w*280));
 }else if(hero.heroId==="riri"){
   const c=foes[0]||{x:hero.x+160,y:hero.y};
   [0,1,2].forEach(w=>setTimeout(()=>{
     if(!G||hero.dead)return;
     enemiesNear(c.x,c.y,190).forEach(u=>{u.slowUntil=G.time+5;damageUnit(u,24*P,hero);floater(u.x,u.y-46,"✨ ralenti","#ffd95e");});
     burst(c.x,c.y,"#ffd95e",36);burst(c.x,c.y,"#ffdf6b",20);
     for(let i=0;i<10;i++){const a=Math.random()*6.28,r=Math.random()*170;floater(c.x+Math.cos(a)*r,c.y+Math.sin(a)*r*.7-30,"✨","#ffe95e");}
     [523,659,784,1047,1319].forEach((f,i)=>setTimeout(()=>beep(f,.14,"triangle",.06),i*60));
   },w*300));
   for(let i=0;i<8;i++){const a=i/8*6.28;floater(hero.x+Math.cos(a)*110,hero.y+Math.sin(a)*76-26,["🔥","👏","🎉","🦔"][i%4],"#ffd95e");}
   toast("🔥 RIRI DANS LE DISTRICT ! La foule est en délire !");
 }else if(hero.heroId==="alybaby"){
   alliesNear(hero.x,hero.y,300).forEach(u=>{
     u.hp=Math.min(u.maxHp,u.hp+72*P);u.boostUntil=G.time+7;u.speedUntil=G.time+5;
     floater(u.x,u.y-46,"💖 +soin, +attaque","#ff9ed2");burst(u.x,u.y,"#ff6ec7",10);});
   enemiesNear(hero.x,hero.y,275).forEach(u=>{
     u.slowUntil=G.time+5.5;u.stunUntil=Math.max(u.stunUntil||0,G.time+1.1);
     floater(u.x,u.y-50,"💗 charmé !","#ff9ed2");damageUnit(u,34*P,hero);});
   [0,1,2].forEach(w=>setTimeout(()=>{
     if(!G||hero.dead)return;
     burst(hero.x,hero.y,w%2?"#ffd95e":"#ff6ec7",40);
     for(let i=0;i<8;i++){const a=i/8*6.28+w*0.6;
       floater(hero.x+Math.cos(a)*(85+w*45),hero.y+Math.sin(a)*62-28,
         i%2?"🎶":"💖",i%2?"#ffd95e":"#ff9ed2");}
   },w*320));
   [659,784,988,1175,988,1319].forEach((f,i)=>setTimeout(()=>beep(f,.24,"sine",.08),i*150));
   toast("🎤 ALYBABY AU MICRO… ON POSE LA VIBE ! 💖 Alliés soignés et boostés, ennemis charmés !",5000);
 }else if(hero.heroId==="djindypirate"){
   const dir=foes[0]?Math.atan2(foes[0].y-hero.y,foes[0].x-hero.x):0;
   enemiesNear(hero.x,hero.y,250).forEach(u=>{
     const a=Math.atan2(u.y-hero.y,u.x-hero.x);
     let da=Math.abs(a-dir); if(da>Math.PI)da=2*Math.PI-da;
     if(!foes[0]||da<1.25){u.x+=Math.cos(a)*95;u.y+=Math.sin(a)*95;u.tx=u.x;u.ty=u.y;damageUnit(u,85*P,hero);floater(u.x,u.y-46,"⚔️","#7ec8ff");}
   });
   burst(hero.x+Math.cos(dir)*90,hero.y+Math.sin(dir)*90,"#4dd8ff",46);burst(hero.x,hero.y,"#1b6fd0",26);
   for(let i=0;i<9;i++){const a=dir-1.1+i*.275;floater(hero.x+Math.cos(a)*150,hero.y+Math.sin(a)*115-20,"💙","#7ec8ff");}
   [1400,900,1800].forEach((f,i)=>setTimeout(()=>beep(f,.16,"sawtooth",.06),i*80));
 }
 refreshHeroPanel(); refreshSelectionPanel();
}

/* ================= COMBAT ================= */
function damageUnit(u,dmg,attacker){
 if(!u||u.dead)return;
 u.hp-=dmg; burst(u.x,u.y-14,"#ffdf6b",4);
 if(u.hp>0)return;
 u.hp=0;
 if(u.type==="hero"){
   u.dead=true;u.respawnT=15;burst(u.x,u.y,"#c792ff",30);
   toast("💫 "+u.name+" est K.O. ! Il revient à l'Hôtel de ville dans 15 s."); sAlarm();
   refreshHeroPanel(); return;
 }
 u.dead=true; burst(u.x,u.y,u.color||"#fff",22); sHit();
 G.selected=G.selected.filter(id=>id!==u.id);
 if(u.team!=="player"){
   G.stats.kills++;
   const isMonster=["crab","boar","snake"].includes(u.type);
   if(isMonster)G.stats.monsters++; else G.stats.pirates++;
   const gold=u.type==="boss"?300:(u.gold||10);
   G.res.gold+=gold; floater(u.x,u.y-36,"+"+gold+" 🪙","#ffd95e"); sCoin();
   const xp=u.type==="boss"?220:(u.xp||(u.type==="pirate"?34:20));
   let hero=(attacker&&attacker.type==="hero")?attacker:heroesOwned().filter(h=>!h.dead).sort((a,b)=>dist(a,u)-dist(b,u))[0];
   if(hero&&dist(hero,u)<560)gainXP(hero,xp);
   if(u.jungleBoss){G.stats.jungleBoss=true;toast("🐗👑 LE ROI SANGLIER EST VAINCU ! Trésor et équipement pour ton héros !",6000);}
   if(u.clanBoss){G.stats.clanBoss=(G.stats.clanBoss||0)+1;toast("🐗👑 BOSS DE CLAN VAINCU ! Ta mission d'équipe avance, récompenses pour le clan !",6500);
     if(G.clan){clanGainXP(100);G.clan.chat.push({who:"🛡️ Clan",text:"🐗 Le boss de clan est tombé ! Bravo chef !"});}}
   if(isMonster&&attacker&&attacker.type==="hero"&&Math.random()<0.16)giveEquip(attacker);
   if(u.missionWave){G.missionWaveAlive=Math.max(0,G.missionWaveAlive-1);
     if(G.missionWaveAlive===0&&G.mission===3){G.stats.waveRepelled=true;}}
   if(u.wave&&!G.units.some(e=>e.wave&&!e.dead)){G.waveActive=false;G.stats.wavesRepelled++;
     toast("🎉 Vague de pirates repoussée ! +60 🪙 Répare tes remparts avec tes villageois !",5000);G.res.gold+=60;
     if(G.mission===6&&G.defendLeft>0){G.defendLeft--;
       if(G.defendLeft>0){G.wavePending=25;G.wavePendingCount=10;G.wavePendingMission=true;
         toast("📯 La deuxième vague, plus forte, arrive dans 25 secondes ! Répare vite !",5500);sAlarm();}}}
   if(u.type==="boss")toast("🏴‍☠️ DJ INDY RÄ, LE CAPITAINE PIRATE, EST BATTU ! +300 🪙",6000);
 }
 updateHUD();
}
function damageBuilding(b,dmg,attacker){
 if(!b||b.hp<=0)return;
 b.hp-=dmg; burst(b.x+(Math.random()-.5)*40,b.y-20,"#ffb199",4);
 if(b.hp>0)return;
 b.hp=0; burst(b.x,b.y,"#ff8a3c",50); sAlarm();
 if(b.type==="banner"&&G.clanWar&&b.id===G.clanWar.bannerId){clanWarWin();}
 if(b.type==="camp"){toast("🏴‍☠️ LE CAMP PIRATE EST DÉTRUIT ! +200 🪙",6000);G.res.gold+=200;
   const hero=heroesOwned().filter(h=>!h.dead)[0]; if(hero)gainXP(hero,120);}
 if(b.type==="townhall")defeat();
 G.buildings=G.buildings.filter(x=>x!==b);
 if(G.selBuilding===b.id)G.selBuilding=null;
 updateHUD(); refreshSelectionPanel();
}
function shoot(from,target,kind,dmg,color){
 G.projectiles.push({x:from.x,y:from.y-22,tx:target.x,ty:target.y,targetId:target.id,targetKind:kind,dmg,team:from.team,speed:460,color:color||"#ffe95e",aoe:0,fromHero:from.type==="hero"?from.id:null});
}

/* ================= SIMULATION ================= */
function wallBlocks(u,nx,ny){
 for(const b of G.buildings){
   if(b.team!=="player"||b.built<1)continue;
   if(b.type!=="wall"&&b.type!=="gate")continue;
   if(u.team==="player"&&b.type==="gate")continue; // la porte s'ouvre pour tes unités
   const rr=b.type==="gate"?30:27;
   if(Math.hypot(nx-b.x,ny-b.y)<rr&&Math.hypot(u.x-b.x,u.y-b.y)>=rr-6)return b;
 }
 return null;
}
const DECOR_OBSTACLES=[
 {x:560,y:1105,r:82},   // fontaine de la place
 {x:918,y:712,r:238},   // château et ses remparts
 {x:428,y:748,r:88},{x:592,y:688,r:82},{x:762,y:898,r:78}, // maisons du centre
 {x:852,y:1222,r:72},{x:948,y:1148,r:72},{x:918,y:1312,r:72}, // étals du marché
 {x:185,y:855,r:52}     // phare
];
function moveToward(u,x,y,dt,stopDist){
 const stop=stopDist||4;
 const obstacles=[];
 for(const b of G.buildings){
   if(b.type==="wall"||b.type==="gate"||b.type==="banner")continue;
   obstacles.push({x:b.x,y:b.y,r:b.r+20});
 }
 for(const o of DECOR_OBSTACLES)obstacles.push(o);
 /* Point de contournement franc : si le segment vers la destination traverse
    un obstacle (bâtiment, fontaine, château…), on vise d'abord un point
    tangent sur le côté le plus court, puis la destination exacte. */
 let tx=x,ty=y;
 const segDx=x-u.x,segDy=y-u.y,segLen=Math.hypot(segDx,segDy)||1;
 let blocker=null,blockerT=2;
 for(const o of obstacles){
   if(Math.hypot(x-o.x,y-o.y)<o.r+8)continue; // destination dans/au pied de l'obstacle
   if(Math.hypot(u.x-o.x,u.y-o.y)<o.r-6)continue; // déjà dedans : on sort droit
   const t=((o.x-u.x)*segDx+(o.y-u.y)*segDy)/(segLen*segLen);
   if(t<0.04||t>0.98)continue;
   const px=u.x+segDx*t,py=u.y+segDy*t;
   if(Math.hypot(o.x-px,o.y-py)<o.r+16&&t<blockerT){blocker=o;blockerT=t;}
 }
 if(blocker){
   const fx=segDx/segLen,fy=segDy/segLen;
   // côté : celui où se trouve déjà l'unité par rapport au centre, sinon le plus court
   const cross=fx*(u.y-blocker.y)-fy*(u.x-blocker.x);
   const side=Math.abs(cross)>6?(cross>0?1:-1):((u.id||1)%2?1:-1);
   const rr=blocker.r+40;
   tx=blocker.x+(-fy*side)*rr+fx*blocker.r*0.3;
   ty=blocker.y+(fx*side)*rr+fy*blocker.r*0.3;
   if(Math.hypot(tx-u.x,ty-u.y)<26){tx=x;ty=y;} // point tangent atteint : cap destination
 }
 const dx=tx-u.x,dy=ty-u.y,d=Math.hypot(dx,dy);
 const destD=Math.hypot(x-u.x,y-u.y);
 if(destD<=stop)return true;
 if(d<2)return destD<=stop+1;
 const sp=u.speed*(G.time<u.slowUntil?0.45:1)*(G.time<(u.speedUntil||0)?1.35:1);
 let vx=dx/d,vy=dy/d;
 // répulsion douce de proximité (ne jamais frotter un mur)
 for(const o of obstacles){
   const ox=u.x-o.x,oy=u.y-o.y,od=Math.hypot(ox,oy),range=o.r+34;
   if(od<range&&od>0.01&&Math.hypot(x-o.x,y-o.y)>=o.r+8){
     const strength=(1-od/range)*0.85;
     vx+=ox/od*strength;vy+=oy/od*strength;
   }
 }
 const vl=Math.hypot(vx,vy)||1;vx/=vl;vy/=vl;
 const step=Math.min(d,sp*dt);
 let nx=u.x+vx*step,ny=u.y+vy*step;
 for(const o of obstacles){
   const od=Math.hypot(nx-o.x,ny-o.y);
   if(od<o.r&&Math.hypot(x-o.x,y-o.y)>=o.r-4&&od>0.01){
     nx=o.x+(nx-o.x)/od*o.r;ny=o.y+(ny-o.y)/od*o.r;
   }
 }
 const blockerWall=wallBlocks(u,nx,ny);
 if(blockerWall){
   if(u.team!=="player"){
     u.targetId=blockerWall.id;u.targetKind="building";u.state="attack";return false;
   }
   // glisser le long du rempart : essayer des directions tangentes,
   // garder celle qui rapproche le plus de la destination sans traverser
   let best=null,bestScore=1e18;
   const baseAng=Math.atan2(vy,vx);
   for(const da of [0,0.55,-0.55,1.1,-1.1,1.65,-1.65,2.2,-2.2]){
     const cx=u.x+Math.cos(baseAng+da)*step,cy=u.y+Math.sin(baseAng+da)*step;
     if(wallBlocks(u,cx,cy))continue;
     const score=Math.hypot(x-cx,y-cy)+Math.abs(da)*14;
     if(score<bestScore){bestScore=score;best=[cx,cy];}
   }
   const gate=G.buildings.filter(b=>b.type==="gate"&&b.team==="player")
     .sort((a,b)=>dist(u,a)-dist(u,b))[0];
   if(gate&&Math.hypot(gate.x-u.x,gate.y-u.y)>34){
     const gx=gate.x-u.x,gy=gate.y-u.y,gd=Math.hypot(gx,gy)||1;
     const cx=u.x+gx/gd*step,cy=u.y+gy/gd*step;
     if(!wallBlocks(u,cx,cy)){
       const score=Math.hypot(x-cx,y-cy)-30;
       if(score<bestScore){bestScore=score;best=[cx,cy];}
     }
   }
   if(!best)return false;
   nx=best[0];ny=best[1];
 }
 u.x=clamp(nx,70,WORLD.w-70);u.y=clamp(ny,70,WORLD.h-70);
 return Math.hypot(x-u.x,y-u.y)<=stop+1;
}
function nearestTownhall(u){
 return G.buildings.filter(b=>b.type==="townhall"&&b.built>=1).sort((a,b)=>dist(u,a)-dist(u,b))[0];
}
function nearestDropoff(u){
 return nearestTownhall(u)||G.buildings.filter(b=>b.type==="house"&&b.built>=1&&b.team==="player")
   .sort((a,b)=>dist(u,a)-dist(u,b))[0];
}
/* ressource épuisée : l'arbre tremble, tombe, laisse une souche, puis repousse */
function startNodeFall(n){
 if(n.falling||n.kind==="farm")return;
 n.falling=true;n.fallT=0;
 burst(n.x,n.y-20,{food:"#ff9ed2",wood:"#7dff8a",gold:"#ffd95e",stone:"#cfd8dc"}[n.type],26);
 floater(n.x,n.y-64,n.type==="wood"?"🌳 TIMBER !":n.type==="stone"?"🪨 Rocher cassé !":n.type==="gold"?"⛏️ Mine épuisée !":"🍍 Récolté !","#ffe9a8");
 sFall();
}
function finishNodeFall(n){
 G.nodes=G.nodes.filter(x=>x!==n);
 if(n.decorIdx!=null&&decorRes[n.decorIdx]){
   const e=decorRes[n.decorIdx];e.state="regrow";e.nodeId=null;
   e.t=e.kind==="bush"?24:e.kind==="rock"?40:34+Math.random()*20;
   if((e.kind==="tree"||e.kind==="palm")&&typeof spawnStump==="function")spawnStump(e);
 }else if(n.kind!=="farm"){
   let stumpDecor=null;
   if((n.type==="wood")&&typeof spawnStump==="function"){
     stumpDecor={x:n.x,y:n.y,s:1.15,kind:"palm"};spawnStump(stumpDecor);}
   regrowList.push({type:n.type,x:n.x,y:n.y,amount:n.maxAmount||120,t:42+Math.random()*24,stumpDecor});
 }
 if(G.selNode===n.id)G.selNode=null;
}
/* après épuisement, le villageois passe à l'arbre/buisson/rocher voisin tout seul */
function nextResourceFor(u,type){
 const e=decorRes.filter(d=>d.state==="up"&&d.type===type&&Math.hypot(d.x-u.x,d.y-u.y)<560)
   .sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];
 if(e)return decorToNode(e);
 return G.nodes.filter(x=>x.type===type&&x.amount>0&&!x.falling)
   .sort((a,b)=>dist(u,a)-dist(u,b))[0]||null;
}
function updateUnit(u,dt){
 if(u.dead){
   if(u.type==="hero"){u.respawnT-=dt;
     if(u.respawnT<=0){const th=nearestTownhall(u)||{x:430,y:1040};u.x=th.x+70;u.y=th.y+60;u.hp=Math.round(u.maxHp*0.6);u.dead=false;u.state="idle";burst(u.x,u.y,"#7dffc4",26);toast("⭐ "+u.name+" est de retour !");refreshHeroPanel();}}
   return;
 }
 u.atkCd-=dt; if(u.powerCd>0)u.powerCd-=dt;
 if(G.time<(u.stunUntil||0))return; // étourdi par le Drop du District
 // --- monstres neutres ---
 if(u.team==="neutral"){
   const prey=G.units.filter(p=>p.team==="player"&&!p.dead&&dist(p,u)<150).sort((a,b)=>dist(a,u)-dist(b,u))[0];
   if(prey){u.targetId=prey.id;u.targetKind="unit";u.state="attack";}
   else if(u.state==="attack"){u.state="move";u.tx=u.homeX;u.ty=u.homeY;u.targetId=null;}
   else{u.wanderT-=dt;if(u.wanderT<=0){u.wanderT=2+Math.random()*3;u.tx=u.homeX+(Math.random()-.5)*170;u.ty=u.homeY+(Math.random()-.5)*170;u.state="move";}}
 }
 // --- pirates : IA ---
 if(u.team==="enemy"&&u.state!=="attack"){
   const near=G.units.filter(p=>p.team==="player"&&!p.dead&&dist(p,u)<270).sort((a,b)=>dist(a,u)-dist(b,u))[0];
   const wallNear=G.buildings.filter(b=>b.team==="player"&&(b.type==="wall"||b.type==="gate")&&dist(b,u)<105).sort((a,b)=>dist(a,u)-dist(b,u))[0];
   const nearB=G.buildings.filter(b=>b.team==="player"&&b.type!=="wall"&&dist(b,u)<200).sort((a,b)=>dist(a,u)-dist(b,u))[0];
   const th0=nearestTownhall(u);
   const wallInWay=wallNear&&th0&&((wallNear.x-u.x)*(th0.x-u.x)+(wallNear.y-u.y)*(th0.y-u.y))>0;
   if(near&&!(u.wave&&wallInWay&&dist(near,u)>120)){u.targetId=near.id;u.targetKind="unit";u.state="attack";}
   else if(wallInWay){u.targetId=wallNear.id;u.targetKind="building";u.state="attack";}
   else if(near){u.targetId=near.id;u.targetKind="unit";u.state="attack";}
   else if(nearB){u.targetId=nearB.id;u.targetKind="building";u.state="attack";}
   else if(u.wave){const th=nearestTownhall(u);if(th){u.tx=th.x;u.ty=th.y;u.state="move";}}
   else if(u.guard){u.wanderT-=dt;if(u.wanderT<=0){u.wanderT=3+Math.random()*3;u.tx=u.homeX+(Math.random()-.5)*130;u.ty=u.homeY+(Math.random()-.5)*130;u.state="move";}}
 }
 // --- boss final : pouvoir Rébellion ---
 if(u.type==="boss"&&u.powerCd<=0){
   const nearHero=G.units.filter(p=>p.team==="player"&&!p.dead&&dist(p,u)<340);
   if(nearHero.length){
     u.powerCd=18;
     floater(u.x,u.y-72,"🏴‍☠️ RÉBELLION !","#7ec8ff");burst(u.x,u.y,"#4dd8ff",52);burst(u.x,u.y,"#1b6fd0",30);
     toast("🏴‍☠️ DJ INDY RÄ crie « RÉBELLION ! » : vague d'énergie bleue et renforts pirates !",4500);sAlarm();
     G.units.filter(p=>p.team==="player"&&!p.dead&&Math.hypot(p.x-u.x,p.y-u.y)<=265).forEach(p=>{
       const a=Math.atan2(p.y-u.y,p.x-u.x);p.x+=Math.cos(a)*85;p.y+=Math.sin(a)*85;p.tx=p.x;p.ty=p.y;
       floater(p.x,p.y-46,"💙","#7ec8ff");damageUnit(p,45,u);});
     for(let i=0;i<3;i++){const a=i/3*6.28+G.time;const r=addUnit("pirate",u.x+Math.cos(a)*95,u.y+Math.sin(a)*95,{guard:true});burst(r.x,r.y,"#4dd8ff",18);floater(r.x,r.y-44,"🏴‍☠️ renfort !","#7ec8ff");}
   }
 }
 // --- troupes au repos : elles défendent toutes seules ---
 if(u.team==="player"&&isTroop(u)&&u.state==="idle"){
   const foe=G.units.filter(p=>p.team==="enemy"&&!p.dead&&dist(p,u)<285).sort((a,c)=>dist(a,u)-dist(c,u))[0];
   if(foe){u.targetId=foe.id;u.targetKind="unit";u.state="attack";}
 }
 // --- états ---
 if(u.state==="move"){
   if(moveToward(u,u.tx,u.ty,dt,3)){u.state="idle";u.wanderT=2.5+Math.random()*3.5;}
 }else if(u.state==="idle"&&u.type==="villager"&&u.team==="player"){
   u.wanderT-=dt;
   if(u.wanderT<=0){const a=Math.random()*6.28,r=34+Math.random()*72;
     u.tx=clamp(u.homeX+Math.cos(a)*r,90,WORLD.w-90);
     u.ty=clamp(u.homeY+Math.sin(a)*r,90,WORLD.h-90);u.state="move";}
 }else if(u.state==="attack"){
   const t=u.targetKind==="building"?buildingById(u.targetId):unitById(u.targetId);
   if(!t||(u.targetKind==="unit"&&t.dead)){u.state="idle";u.targetId=null;}
   else{
     const reach=u.range+(u.targetKind==="building"?t.r:16);
     if(dist(u,t)>reach)moveToward(u,t.x,t.y,dt,reach-6);
     else if(u.atkCd<=0){
       u.atkCd=(u.range>80?0.95:0.8)*(u.heroId==="chipi"?0.62:1)*(G.time<(u.boostUntil||0)?0.45:1); sHit();
       if(u.range>80){shoot(u,t,u.targetKind,u.dmg,({s2f:"#ffd95e",djindy:"#c792ff",koko:"#ffb02e",momo:"#ff6ec7",thaithai:"#d9a441",chipi:"#a8dcff",riri:"#ffd95e",alybaby:"#ff6ec7",djindypirate:"#4dd8ff"})[u.heroId]||(u.type==="boss"?"#4dd8ff":u.team==="player"?"#ffe95e":"#ff9d7a"));const fx={s2f:"🎵",djindy:"🔊",koko:"🎤",momo:"💿",thaithai:"🥁",chipi:"🐾",riri:"✨",alybaby:"🎵",djindypirate:"⚔️"}[u.heroId];if(fx)floater(u.x,u.y-46,fx,"#ffd95e");}
       else if(u.targetKind==="building")damageBuilding(t,u.dmg,u);
       else damageUnit(t,u.dmg,u);
     }
   }
 }else if(u.state==="gather"&&u.type==="villager"){
   const n=nodeById(u.nodeId);
   if(!n||n.amount<=0||n.falling){ // ressource finie : passer à la voisine du même type
     const alt=n?nextResourceFor(u,n.type):null;
     if(alt&&alt!==n)u.nodeId=alt.id; else{u.state="idle";u.nodeId=null;}
   }else if(moveToward(u,n.x,n.y,dt,n.kind==="farm"?64:40)){
     // coups de hache / pioche : son, tremblement de l'arbre, éclats
     u.chopT=(u.chopT||0)+dt;
     if(u.chopT>=0.37){u.chopT=0;sChop(n.type);n.shakeT=0.24;
       burst(n.x+(Math.random()-.5)*22,n.y-24,{food:"#ffb3d9",wood:"#a8e063",gold:"#ffe27a",stone:"#eceff1"}[n.type],4);}
     u.harvestT+=dt;
     if(u.harvestT>=0.75){u.harvestT=0;
       const take=n.kind==="farm"?20+G.tech.gather*5:Math.min(20+G.tech.gather*5,n.amount);
       if(n.kind!=="farm")n.amount-=take;
       u.carry=take;u.carryType=n.type;u.state="return";
       floater(u.x,u.y-58,"+"+take+" "+RES_ICON[n.type],"#7dffc4");
       burst(n.x,n.y-16,{food:"#ff9ed2",wood:"#7dff8a",gold:"#ffd95e",stone:"#cfd8dc"}[n.type],6);
       if(n.amount<=0)startNodeFall(n);}
   }
 }else if(u.state==="return"&&u.type==="villager"){
   const th=nearestDropoff(u);
   if(!th){u.state="idle";}
   else if(moveToward(u,th.x,th.y,dt,th.r+16)){
     if(u.carry>0){G.res[u.carryType]+=u.carry;
       if(u.carryType==="food")G.stats.foodCollected+=u.carry;
       floater(th.x,th.y-70,"+"+u.carry+" "+RES_ICON[u.carryType],"#ffe9a8");
       burst(th.x,th.y-30,"#ffd95e",7);sCoin();
       u.carry=0;updateHUD();}
     const n=nodeById(u.nodeId);
     if(n&&n.amount>0&&!n.falling)u.state="gather";
     else{const alt=n?nextResourceFor(u,n.type):null;
       if(alt&&alt!==n){u.nodeId=alt.id;u.state="gather";}
       else{u.state="idle";u.nodeId=null;}}
   }
 }else if(u.state==="repair"&&u.type==="villager"){
   const b=buildingById(u.buildId);
   if(!b||b.hp>=b.maxHp){u.state="idle";u.buildId=null;if(b)toast("🔧 "+b.name+" entièrement réparé !");}
   else if(moveToward(u,b.x,b.y,dt,b.r+22)){
     b.hp=Math.min(b.maxHp,b.hp+dt*26);
     if(Math.random()<dt*3){burst(b.x+(Math.random()-.5)*40,b.y-16,"#7dffc4",3);floater(b.x,b.y-52,"🔧 +PV","#7dffc4");}
   }
 }else if(u.state==="build"&&u.type==="villager"){
   const b=buildingById(u.buildId);
   if(!b||b.built>=1){u.state="idle";u.buildId=null;}
   else if(moveToward(u,b.x,b.y,dt,b.r+20)){
     b.built=Math.min(1,b.built+dt/6);
     if(Math.random()<dt*4)burst(b.x+(Math.random()-.5)*50,b.y-10,"#ffd95e",3);
     if(b.built>=1){if(b.type==="house"&&!b.counted){b.counted=true;G.stats.housesBuilt++;}toast("✅ "+b.name+" terminé !");sCoin();u.state="idle";u.buildId=null;updateHUD();refreshSelectionPanel();}
   }
 }
}
function update(dt){
 if(!G||!G.started||G.paused||G.dialogueOpen||G.cineOpen)return;
 G.time+=dt;
 // caméra clavier / bords
 const cs=620*dt/G.zoom;
 let mvx=0,mvy=0;
 if(keys.ArrowLeft||keys.KeyA||keys.KeyQ)mvx-=1;
 if(keys.ArrowRight||keys.KeyD)mvx+=1;
 if(keys.ArrowUp||keys.KeyW||keys.KeyZ)mvy+=1;
 if(keys.ArrowDown||keys.KeyS)mvy-=1;
 if(mouse.inside&&innerWidth>760){
   if(mouse.x<14)mvx-=1; if(mouse.x>innerWidth-14)mvx+=1;
   if(mouse.y<14)mvy+=1; if(mouse.y>innerHeight-14)mvy-=1;
 }
 if(mvx||mvy){
   const cy=Math.cos(camYaw),sy=Math.sin(camYaw);
   G.cam.x+=(cy*mvx-sy*mvy)*cs;
   G.cam.y+=(-sy*mvx-cy*mvy)*cs;
 }
 G.cam.x=clamp(G.cam.x,0,WORLD.w); G.cam.y=clamp(G.cam.y,0,WORLD.h);
 G.units.slice().forEach(u=>updateUnit(u,dt));
 // arbres qui tombent, souches et repousse des ressources
 G.nodes.slice().forEach(n=>{if(n.falling){n.fallT=(n.fallT||0)+dt;
   if(n.fallT>=1.15)finishNodeFall(n);}});
 decorRes.forEach(e=>{if(e.state==="regrow"){e.t-=dt;
   if(e.t<=0){if(typeof restoreDecor==="function")restoreDecor(e);
     burst(e.x,e.y-18,"#7dffc4",10);}}});
 regrowList=regrowList.filter(r=>{r.t-=dt;
   if(r.t<=0){addNode(r.type,r.x,r.y,r.amount);burst(r.x,r.y-18,"#7dffc4",12);
     if(r.stumpDecor)stumpList=stumpList.filter(st=>{if(st.decor===r.stumpDecor){
       if(st.grp.parent)st.grp.parent.remove(st.grp);return false;}return true;});
     return false;}
   return true;});
 G.units=G.units.filter(u=>!u.dead||u.type==="hero");
 // séparation légère
 for(let i=0;i<G.units.length;i++)for(let j=i+1;j<G.units.length;j++){
   const a=G.units[i],b=G.units[j];if(a.dead||b.dead)continue;
   const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;
   if(d2>0&&d2<900){const d=Math.sqrt(d2),push=(30-d)*0.5*dt*6;
     const aMove=a.state==="move"||a.state==="attack"||a.state==="gather"||a.state==="return";
     const bMove=b.state==="move"||b.state==="attack"||b.state==="gather"||b.state==="return";
     if(aMove&&bMove){a.x-=dx/d*push*0.5;a.y-=dy/d*push*0.5;b.x+=dx/d*push*0.5;b.y+=dy/d*push*0.5;}
     else if(aMove){a.x-=dx/d*push;a.y-=dy/d*push;}
     else if(bMove){b.x+=dx/d*push;b.y+=dy/d*push;}}
 }
 // bâtiments
 G.buildings.slice().forEach(b=>{
   if(b.built<1){ // construction lente même sans villageois
     const builder=G.units.some(u=>u.state==="build"&&u.buildId===b.id&&!u.dead);
     if(!builder)b.built=Math.min(1,b.built+dt/22);
     if(b.built>=1){if(b.type==="house"&&!b.counted){b.counted=true;G.stats.housesBuilt++;}toast("✅ "+b.name+" terminé !");updateHUD();}
     return;
   }
   if(b.type==="farm"){b.farmT+=dt;if(b.farmT>=2.4){b.farmT=0;const gain=G.season===1?4:2;G.res.food+=gain;G.stats.foodCollected+=gain;updateHUD();}}
   if(b.type==="market"){b.farmT+=dt;if(b.farmT>=3){b.farmT=0;G.res.gold+=3;updateHUD();}}
   if(b.type==="port"){b.farmT+=dt;if(b.farmT>=3){b.farmT=0;G.res.gold+=4;G.res.food+=2;updateHUD();}}
   if(b.type==="temple"){b.farmT+=dt;if(b.farmT>=1){b.farmT=0;
     alliesNear(b.x,b.y,240).forEach(u=>{if(u.hp<u.maxHp){u.hp=Math.min(u.maxHp,u.hp+7);if(Math.random()<.3)floater(u.x,u.y-44,"🎙️ +soin","#7dffc4");}});
     heroesOwned().forEach(h=>{if(!h.dead&&dist(h,b)<240)h.powerCd=Math.max(0,h.powerCd-0.6);});}}
   if(b.type==="tower"||b.type==="turret"){
     b.atkCd-=dt;
     if(b.type==="turret"){b.expireT-=dt;if(b.expireT<=0){burst(b.x,b.y,"#ffd95e",16);G.buildings=G.buildings.filter(x=>x!==b);return;}}
     const range=b.type==="tower"?235:215;
     const t=enemiesNear(b.x,b.y,range).sort((a,c)=>dist(b,a)-dist(b,c))[0];
     if(t&&b.atkCd<=0){b.atkCd=0.85;shoot({x:b.x,y:b.y-34,team:"player",type:"tower"},t,"unit",(b.type==="tower"?21+G.age*7+G.tech.atk*4:16),"#7dffc4");}
   }
   if(b.queue.length){
     b.queueT+=dt; const need=b.queue[0]==="villager"?5:(TROOPS[b.queue[0]]?TROOPS[b.queue[0]].time:7);
     if(b.queueT>=need){b.queueT=0;const kind=b.queue.shift();G.stats.trained++;
       const u=addUnit(kind,b.x,b.y+b.r+26);
       if(isTroop(u)){u.maxHp+=G.age*25;u.hp=u.maxHp;u.dmg+=G.age*2+G.tech.atk*4;
         const n=troopCount()-1;
         u.homeX=b.x+95+(n%4)*36;u.homeY=b.y+82+Math.floor(n/4)%3*36;
         u.tx=u.homeX;u.ty=u.homeY;u.state="move";}
       burst(u.x,u.y,"#7dffc4",16);
       floater(u.x,u.y-52,(TROOPS[kind]?TROOPS[kind].emoji+" "+TROOPS[kind].label+" prêt !":"🧑‍🌾 Villageois prêt !"),"#7dffc4");
       toast(kind==="villager"?"🧑‍🌾 Nouveau villageois !"
         :TROOPS[kind].emoji+" "+TROOPS[kind].label+" prêt ! Ton armée : ⚔️ "+troopCount()+" soldats.",3800);
       sCoin();updateHUD();
       if(G.selBuilding===b.id)refreshSelectionPanel();}
   }
 });
 // projectiles
 G.projectiles=G.projectiles.filter(p=>{
   const t=p.targetId?(p.targetKind==="building"?buildingById(p.targetId):unitById(p.targetId)):null;
   if(t){p.tx=t.x;p.ty=t.y-14;}
   const dx=p.tx-p.x,dy=p.ty-p.y,d=Math.hypot(dx,dy),step=p.speed*dt;
   if(d<=Math.max(14,step)){
     const attacker=p.fromHero?unitById(p.fromHero):null;
     if(p.aoe>0){burst(p.tx,p.ty,"#ff8a3c",30);sHit();
       G.units.filter(u=>!u.dead&&u.team!==p.team&&Math.hypot(u.x-p.tx,u.y-p.ty)<=p.aoe).forEach(u=>damageUnit(u,p.dmg,attacker));
       if(p.team==="player")G.buildings.filter(b=>b.team==="enemy"&&Math.hypot(b.x-p.tx,b.y-p.ty)<=p.aoe+b.r).forEach(b=>damageBuilding(b,p.dmg,attacker));
     }else if(t){if(p.targetKind==="building")damageBuilding(t,p.dmg,attacker);else damageUnit(t,p.dmg,attacker);}
     return false;
   }
   p.x+=dx/d*step;p.y+=dy/d*step;return true;
 });
 if(Math.random()<dt*2.2){const chim=G.buildings.filter(b=>b.team==="player"&&b.built>=1&&["townhall","forge","market","house"].includes(b.type));
   if(chim.length){const b=chim[Math.floor(Math.random()*chim.length)];
     G.particles.push({x:b.x+18,y:b.y-10,z:terrainHeight(b.x,b.y)+4.6,vx:6+Math.random()*8,vy:-8-Math.random()*8,vz:1.5,t:0,life:2.6,color:"#e8e8f2",r:5,smoke:true});}}
 G.particles=G.particles.filter(p=>{p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.z==null)p.z=2;if(p.smoke){p.z+=(p.vz||1.2)*dt;p.r+=dt*7;}else{p.vz=(p.vz||0)-9.5*dt;p.z+=p.vz*dt;const gh=terrainHeight(p.x,p.y)+0.25;if(p.z<gh){p.z=gh;p.vz*=-0.35;}}return p.t<p.life;});
 G.floaters=G.floaters.filter(f=>{f.t+=dt;f.y-=34*dt;return f.t<1.6;});
 // vagues régulières
 if(G.wavePending>0){G.wavePending-=dt;if(G.wavePending<=0)spawnWave(G.wavePendingCount||6,G.wavePendingMission);}
 else{
   G.waveTimer-=dt;
   if(G.waveTimer<=20&&!G.waveWarned){G.waveWarned=true;sAlarm();toast("📯 Paco : « Corne de guerre ! Pirates en vue, vague dans 20 secondes ! Aux remparts ! »",4500);}
   if(G.waveTimer<=0){G.waveTimer=G.endless?170:300;G.waveWarned=false;if(G.mission!==3&&G.mission!==6)spawnWave(4+G.waveNum*2,false);}
 }
 // respawn monstres de farm
 G.monsterT+=dt;
 if(G.monsterT>9){G.monsterT=0;
   const count=G.units.filter(u=>u.team==="neutral"&&!u.dead).length;
   if(count<13){const kinds=["crab","boar","snake"];
     addUnit(kinds[Math.floor(Math.random()*3)],900+Math.random()*850,320+Math.random()*680);}}
 // sauvegarde auto en session
 G.autosaveT+=dt;
 if(G.autosaveT>15){G.autosaveT=0;sessionSave=serialize();}
 updateEndless(dt);
 updateClan(dt);
 checkMissions();
}

/* ================= RENDU 3D MODERNE (Three.js / WebGL) =================
   Vraie 3D low-poly stylisée, légère : instancing, textures procédurales,
   ombres douces, océan shader, cycle jour/nuit. Les héros sont des
   personnages 3D modélisés et animés (aucune photo dans le monde). */
const cv=$("game");
let renderer=null,scene=null,camera=null,sunLight=null,hemiLight=null,skyMat=null,oceanMat=null;
let camYaw=-0.22,camYawTarget=-0.22,camDist=46,camShake=0;
const camTarget3=new THREE.Vector3(-34,2,12);
let dragBox=null;
const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)").matches;
const W2U=1/20; // 20 unités de jeu = 1 unité 3D
const toX=x=>(x-WORLD.w/2)*W2U, toZ=y=>(y-WORLD.h/2)*W2U;
const fromX=x=>x/W2U+WORLD.w/2, fromZ=z=>z/W2U+WORLD.h/2;
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const lerp=(a,b,t)=>a+(b-a)*t;
function hash2(x,y){const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s);}
function noise2(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi;
 const u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
 return lerp(lerp(hash2(xi,yi),hash2(xi+1,yi),u),lerp(hash2(xi,yi+1),hash2(xi+1,yi+1),u),v);}
/* chemins + rivière (coordonnées monde) */
function quadPts(p0,p1,p2,n){const pts=[];for(let i=0;i<=n;i++){const t=i/n;
 pts.push([lerp(lerp(p0[0],p1[0],t),lerp(p1[0],p2[0],t),t),lerp(lerp(p0[1],p1[1],t),lerp(p1[1],p2[1],t),t)]);}return pts;}
const PATH1=quadPts([500,1030],[1150,760],[2040,470],40);
const PATH2=quadPts([430,1120],[900,1280],[1750,1180],32);
const RIVER=[[1320,175],[1290,330],[1245,500],[1295,680],[1355,870],[1325,1070],[1305,1260],[1310,1420]];
function distToPts(pts,x,y){let m=1e12;for(let i=0;i<pts.length-1;i++){
 const ax=pts[i][0],ay=pts[i][1],bx=pts[i+1][0],by=pts[i+1][1];
 const dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy||1;let t=((x-ax)*dx+(y-ay)*dy)/L;t=clamp(t,0,1);
 const px=ax+dx*t-x,py=ay+dy*t-y,d=px*px+py*py;if(d<m)m=d;}return Math.sqrt(m);}
function gauss(x,y,cx,cy,r,h){const d2=(x-cx)*(x-cx)+(y-cy)*(y-cy);return h*Math.exp(-d2/(r*r));}
function terrainHeight(x,y){
 const dx=(x-1200)/1185,dy=(y-800)/752,r=Math.sqrt(dx*dx+dy*dy);
 let h=2.05*sstep(1.03,0.80,r)-1.7*sstep(1.03,1.22,r);
 h+=gauss(x,y,1925,165,300,12.5);            // volcan pirate
 h-=gauss(x,y,1925,165,95,3.2);              // cratère
 h+=gauss(x,y,1180,400,430,3.6);             // collines jungle nord
 h+=gauss(x,y,1680,700,380,2.6);
 h+=gauss(x,y,330,430,330,2.4);
 h+=gauss(x,y,900,1250,420,1.2);
 h+=gauss(x,y,1450,240,270,2.5);             // crête rocheuse du nord
 h+=gauss(x,y,760,300,300,2.0);
 h+=gauss(x,y,1980,980,320,1.9);             // falaise de la plage de l'est
 h+=(noise2(x*0.004,y*0.004)-0.5)*1.9*sstep(0.95,0.7,r);
 h+=(noise2(x*0.02,y*0.02)-0.5)*0.45;
 const dv=Math.hypot(x-480,y-1030);          // plateau du village
 h=lerp(1.62,h,sstep(250,470,dv));
 const dc=Math.hypot(x-2060,y-450);          // plateau du camp pirate
 h=lerp(2.0,h,sstep(210,420,dc));
 const dr=distToPts(RIVER,x,y);
 if(r<1.0)h-=0.85*Math.exp(-(dr*dr)/(46*46))*sstep(1.0,0.9,r);
 return h;
}
function dayNight(){
 if(!G||!G.started)return{dark:0,warm:0.12,sun:1};
 const ph=((G.time+450)%900)/900; // départ en plein midi, journée longue et lumineuse
 const sun=Math.sin(ph*Math.PI*2-Math.PI/2)*0.5+0.5;
 const dark=clamp(1-sun*1.55,0,0.62);
 const warm=clamp(1-Math.abs(sun-0.42)*3.2,0,1)*0.16;
 return{dark,warm,sun};
}
/* ---------- matériaux / géométries partagés ---------- */
const matCache={},geoCache={};
function MAT(color,rough,metal,extra){
 const key=color+"|"+(rough==null?0.85:rough)+"|"+(metal||0)+"|"+(extra?JSON.stringify(extra):"");
 if(!matCache[key])matCache[key]=new THREE.MeshStandardMaterial(Object.assign(
   {color:new THREE.Color(color),roughness:rough==null?0.78:rough,metalness:metal||0,flatShading:false,envMapIntensity:0.4},extra||{}));
 return matCache[key];
}
function GEO(key,make){if(!geoCache[key])geoCache[key]=make();return geoCache[key];}
const boxGeo=(w,h,d)=>GEO("b"+w+","+h+","+d,()=>new THREE.BoxGeometry(w,h,d));
const rboxGeo=(w,h,d)=>GEO("rb"+w+","+h+","+d,()=>new THREE.RoundedBoxGeometry(w,h,d,2,Math.min(w,h,d)*0.16));
const cylGeo=(rt,rb,h,s)=>GEO("c"+rt+","+rb+","+h+","+(s||14),()=>new THREE.CylinderGeometry(rt,rb,h,s||14));
const sphGeo=(r,s)=>GEO("s"+r+","+(s||14),()=>new THREE.SphereGeometry(r,s||14,Math.max(10,(s||14)*0.75|0)));
const coneGeo=(r,h,s)=>GEO("k"+r+","+h+","+(s||14),()=>new THREE.ConeGeometry(r,h,s||14));
const capGeo=(r,l)=>GEO("cap"+r+","+l,()=>new THREE.CapsuleGeometry(r,l,5,14));
function M(geo,mat,x,y,z,parent){
 const m=new THREE.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);
 if(!geo.boundingSphere)geo.computeBoundingSphere();
 const big=geo.boundingSphere&&geo.boundingSphere.radius>0.34;
 m.castShadow=big;m.receiveShadow=big;
 if(parent)parent.add(m);return m;
}
const bx=(w,h,d,c,x,y,z,p,r)=>M(boxGeo(w,h,d),MAT(c,r==null?0.85:r),x,y,z,p);
const rbx=(w,h,d,c,x,y,z,p,r)=>M(rboxGeo(w,h,d),MAT(c,r==null?0.8:r),x,y,z,p);
const cyl=(rt,rb,h,c,x,y,z,p,s)=>M(cylGeo(rt,rb,h,s),MAT(c,0.85),x,y,z,p);
const sph=(r,c,x,y,z,p,sx,sy,sz)=>{const m=M(sphGeo(r),MAT(c,0.8),x,y,z,p);
 if(sx)m.scale.set(sx,sy||sx,sz||sx);return m;};
const cone=(r,h,c,x,y,z,p,s)=>M(coneGeo(r,h,s),MAT(c,0.85),x,y,z,p);
const cap=(r,l,c,x,y,z,p)=>M(capGeo(r,l),MAT(c,0.8),x,y,z,p);
/* textures procédurales */
function canvasTex(w,h,draw,repX,repY){
 const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 t.wrapS=t.wrapT=THREE.RepeatWrapping;if(repX)t.repeat.set(repX,repY||repX);
 t.anisotropy=8;return t;
}
let TEX={};
function makeTextures(){
 let seed=987654321;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
 const blotch=(g,w,h,n,cols,rMin,rMax,a)=>{for(let i=0;i<n;i++){
   g.globalAlpha=a*(0.45+rnd()*0.55);g.fillStyle=cols[i%cols.length];
   const x=rnd()*w,y=rnd()*h,r=rMin+rnd()*(rMax-rMin);
   g.beginPath();g.ellipse(x,y,r,r*(0.45+rnd()*0.5),rnd()*3.2,0,7);g.fill();}
   g.globalAlpha=1;};
 const grain=(g,w,h,n,cols,len)=>{for(let i=0;i<n;i++){const x=rnd()*w,y=rnd()*h;
   g.strokeStyle=cols[i%cols.length];g.lineWidth=1+rnd()*1.6;g.beginPath();
   g.moveTo(x,y);g.lineTo(x+(rnd()-.5)*5,y+len*(0.5+rnd()));g.stroke();}};
 TEX.grass=canvasTex(512,512,(g,w,h)=>{g.fillStyle="#dff5b0";g.fillRect(0,0,w,h);
   blotch(g,w,h,260,["#a8dc72","#6fbf4d","#c9ef9a","#3f9e46"],18,74,0.38);
   grain(g,w,h,15000,["rgba(0,80,25,.42)","rgba(255,255,220,.34)","rgba(0,110,45,.38)","rgba(120,220,70,.4)"],7);
   for(let i=0;i<240;i++){g.fillStyle=["#fff6a8","#ffc7e3","#ffffff"][i%3];
     g.beginPath();g.arc(rnd()*w,rnd()*h,1.6+rnd()*2.2,0,7);g.fill();}},46,32);
 TEX.sand=canvasTex(256,256,(g,w,h)=>{g.fillStyle="#ffe7ae";g.fillRect(0,0,w,h);
   blotch(g,w,h,130,["#f7d98d","#fff3c4","#eec27c"],14,52,0.4);
   for(let i=0;i<5200;i++){g.fillStyle=i%3?"rgba(180,130,60,.28)":"rgba(255,255,240,.5)";
     g.fillRect(rnd()*w,rnd()*h,2,2);}
   g.strokeStyle="rgba(205,160,85,.35)";for(let y=8;y<h;y+=26){g.beginPath();
     for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x*0.08+y)*4);g.stroke();}},18,18);
 TEX.wood=canvasTex(256,256,(g,w,h)=>{g.fillStyle="#8a5a2b";g.fillRect(0,0,w,h);
   for(let y=0;y<h;y+=36){const gr=g.createLinearGradient(0,y,0,y+36);
     gr.addColorStop(0,"#c98f4d");gr.addColorStop(.55,y%72?"#a9743f":"#b87f42");gr.addColorStop(1,"#7a4a22");
     g.fillStyle=gr;g.fillRect(0,y,w,34);
     g.fillStyle="rgba(255,230,180,.35)";g.fillRect(0,y+2,w,3);
     g.fillStyle="rgba(45,25,8,.75)";g.fillRect(0,y+34,w,2);
     for(let i=0;i<22;i++){g.strokeStyle="rgba(70,42,14,"+(0.16+rnd()*0.3)+")";
       g.lineWidth=1+rnd()*1.8;g.beginPath();const yy=y+4+rnd()*28;
       g.moveTo(0,yy);g.bezierCurveTo(70,yy+rnd()*5-2,180,yy+rnd()*5-2,w,yy);g.stroke();}
     for(let k=0;k<2;k++){const x=rnd()*w,yy=y+8+rnd()*20;
       g.strokeStyle="rgba(60,35,10,.65)";for(let r=2;r<8;r+=2.4){
         g.beginPath();g.ellipse(x,yy,r*1.5,r,0,0,7);g.stroke();}}
     [14,w-14].forEach(x=>{g.fillStyle="#3d2c1c";g.beginPath();g.arc(x,y+18,3,0,7);g.fill();});}});
 TEX.stone=canvasTex(512,512,(g,w,h)=>{g.fillStyle="#5f6a72";g.fillRect(0,0,w,h);
   const bh=64,bw=128;
   for(let y=0,row=0;y<h;y+=bh,row++)for(let x=-bw;x<w+bw;x+=bw){
     const ox=x+(row%2?bw/2:0),tone=["#aeb9c0","#98a4ac","#bcc6cc","#8d9aa2","#c4b49a"][(row*2+((x/bw)|0)+9)%5];
     const gr=g.createLinearGradient(ox,y,ox+bw,y+bh);
     gr.addColorStop(0,tone);gr.addColorStop(.72,tone);gr.addColorStop(1,"#6e7a82");
     g.fillStyle=gr;g.beginPath();g.roundRect(ox+4,y+4,bw-8,bh-8,10);g.fill();
     g.strokeStyle="rgba(35,42,48,.85)";g.lineWidth=5;g.stroke();
     g.strokeStyle="rgba(255,255,255,.5)";g.lineWidth=3;g.beginPath();
     g.moveTo(ox+12,y+10);g.lineTo(ox+bw-14,y+10);g.stroke();
     g.strokeStyle="rgba(40,50,55,.4)";g.lineWidth=2;
     for(let i=0;i<4;i++){g.beginPath();let cx=ox+16+rnd()*(bw-32),cy=y+10+rnd()*16;
       g.moveTo(cx,cy);for(let j=0;j<3;j++){cx+=(rnd()-.5)*26;cy+=10+rnd()*12;g.lineTo(cx,cy);}g.stroke();}}
   blotch(g,w,h,150,["#7fae62","#5d8f4c","#d8c9a3"],8,34,0.22);
   for(let i=0;i<2600;i++){g.fillStyle=i%2?"rgba(255,255,255,.13)":"rgba(20,30,35,.16)";
     g.fillRect(rnd()*w,rnd()*h,2.5,2.5);}});
 TEX.roof=canvasTex(256,256,(g,w,h)=>{g.fillStyle="#e8e8e8";g.fillRect(0,0,w,h);
   for(let y=0;y<h;y+=32)for(let x=-16;x<w;x+=32){
     const ox=x+((y/32)%2?16:0),gr=g.createLinearGradient(ox,y,ox+32,y+32);
     gr.addColorStop(0,"#ffffff");gr.addColorStop(.55,"#b4b4b4");gr.addColorStop(1,"#5f5f5f");
     g.fillStyle=gr;g.beginPath();g.moveTo(ox,y);g.lineTo(ox+32,y);
     g.lineTo(ox+32,y+20);g.arc(ox+16,y+20,16,0,Math.PI);g.closePath();g.fill();
     g.strokeStyle="rgba(60,30,10,.55)";g.lineWidth=2.4;g.stroke();
     g.strokeStyle="rgba(255,255,255,.65)";g.beginPath();
     g.arc(ox+16,y+21,11,Math.PI*1.08,Math.PI*1.62);g.stroke();}});
 TEX.thatch=canvasTex(256,256,(g,w,h)=>{g.fillStyle="#b98a35";g.fillRect(0,0,w,h);
   for(let y=0;y<h;y+=42){const gr=g.createLinearGradient(0,y,0,y+42);
     gr.addColorStop(0,"#e8c46a");gr.addColorStop(.75,"#c9a24d");gr.addColorStop(1,"#8a6420");
     g.fillStyle=gr;g.fillRect(0,y,w,42);
     g.fillStyle="rgba(90,60,15,.55)";g.fillRect(0,y+38,w,4);}
   grain(g,w,h,5200,["rgba(120,85,20,.55)","rgba(250,220,140,.6)","rgba(160,115,35,.55)","rgba(90,60,15,.45)"],17);});
 const cobbleDraw=(g,w,h)=>{g.fillStyle="#6e5f43";g.fillRect(0,0,w,h);
   blotch(g,w,h,90,["#5d8f4c","#7fae62"],10,38,0.3);
   for(let y=0,row=0;y<h;y+=62,row++)for(let x=-70;x<w+70;x+=76){
     const ox=x+(row%2?38:0)+((row*37+x)%9)-4,oy=y+((row*23+x)%7)-3;
     const tone=["#e6d3ab","#d9c49a","#cbb488","#f0e0ba","#bfa87e"][(row*3+((x/76)|0)+10)%5];
     const gr=g.createRadialGradient(ox+30,oy+18,6,ox+38,oy+31,52);
     gr.addColorStop(0,"#fff6dc");gr.addColorStop(.45,tone);gr.addColorStop(1,"#8a7550");
     g.fillStyle=gr;g.beginPath();g.ellipse(ox+38,oy+31,34,26,((row+x)%5)*0.08,0,7);g.fill();
     g.strokeStyle="rgba(80,62,36,.7)";g.lineWidth=4;g.stroke();
     g.strokeStyle="rgba(255,255,255,.45)";g.lineWidth=3;g.beginPath();
     g.ellipse(ox+34,oy+24,22,13,0,Math.PI*1.05,Math.PI*1.65);g.stroke();}
   for(let i=0;i<900;i++){g.fillStyle=i%3?"rgba(90,140,60,.4)":"rgba(255,255,240,.28)";
     g.fillRect(rnd()*w,rnd()*h,3,2);}};
 TEX.cobble=canvasTex(512,512,cobbleDraw);
 TEX.cobblePlaza=canvasTex(512,512,cobbleDraw,9,9);
 TEX.plaster=canvasTex(256,256,(g,w,h)=>{g.fillStyle="#f7e3b8";g.fillRect(0,0,w,h);
   blotch(g,w,h,170,["#efd09a","#fff3d0","#e2b878","#f9ecc8"],16,62,0.42);
   for(let i=0;i<2400;i++){g.fillStyle=i%2?"rgba(190,150,90,.18)":"rgba(255,255,255,.22)";
     g.fillRect(rnd()*w,rnd()*h,3,2);}
   g.strokeStyle="rgba(160,120,70,.28)";g.lineWidth=2;
   for(let i=0;i<12;i++){g.beginPath();let x=rnd()*w,y=rnd()*h;g.moveTo(x,y);
     for(let j=0;j<4;j++){x+=(rnd()-.5)*34;y+=rnd()*26;g.lineTo(x,y);}g.stroke();}});
 TEX.facade=canvasTex(512,512,(g,w,h)=>{
   g.fillStyle="#f7e3b8";g.fillRect(0,0,w,h);
   blotch(g,w,h,220,["#efd09a","#fff3d0","#e2b878","#f9ecc8"],18,72,0.42);
   for(let i=0;i<3200;i++){g.fillStyle=i%2?"rgba(190,150,90,.16)":"rgba(255,255,255,.2)";
     g.fillRect(rnd()*w,rnd()*h,3,2);}
   // soubassement pierre
   g.fillStyle="#7d8791";g.fillRect(0,h-92,w,92);
   for(let x=0;x<w;x+=86){g.fillStyle=["#9aa6b0","#87939c","#aeb9c0"][(x/86)%3];
     g.beginPath();g.roundRect(x+4,h-86,78,36,8);g.fill();
     g.beginPath();g.roundRect(x+24,h-46,78,36,8);g.fill();}
   g.strokeStyle="rgba(40,48,54,.65)";g.lineWidth=4;
   g.beginPath();g.moveTo(0,h-92);g.lineTo(w,h-92);g.stroke();
   // colombages
   const beam=(x,y,bw,bh,rot)=>{g.save();g.translate(x,y);g.rotate(rot||0);
     const gr=g.createLinearGradient(0,-bh/2,0,bh/2);
     gr.addColorStop(0,"#9a6a38");gr.addColorStop(.5,"#7a4a22");gr.addColorStop(1,"#5b3a17");
     g.fillStyle=gr;g.fillRect(-bw/2,-bh/2,bw,bh);
     g.strokeStyle="rgba(40,22,6,.7)";g.lineWidth=3;g.strokeRect(-bw/2,-bh/2,bw,bh);
     g.strokeStyle="rgba(255,220,160,.35)";g.beginPath();
     g.moveTo(-bw/2+4,-bh/2+4);g.lineTo(bw/2-4,-bh/2+4);g.stroke();g.restore();};
   beam(w/2,26,w,34);beam(w/2,h-108,w,30);beam(w/2,h/2-24,w,24);
   [26,w/2,w-26].forEach(x=>beam(x,(h-92)/2,34,h-92));
   beam(w/4,h/4,26,250,0.62);beam(3*w/4,h/4,26,250,-0.62);
   beam(w/4,3*h/4-40,24,210,-0.55);beam(3*w/4,3*h/4-40,24,210,0.55);
   // lierre et fleurs
   for(let i=0;i<130;i++){const x=rnd()<.5?rnd()*70:w-rnd()*70,y=rnd()*(h-90);
     g.fillStyle=["rgba(30,140,70,.75)","rgba(60,180,90,.7)","rgba(20,110,55,.75)"][i%3];
     g.beginPath();g.ellipse(x,y,9+rnd()*10,6+rnd()*7,rnd()*3,0,7);g.fill();
     if(i%9===0){g.fillStyle=["#ff6ec7","#ffd95e","#ff8a6b"][i%3];
       g.beginPath();g.arc(x,y,4.5,0,7);g.fill();}}});
 TEX.banner=canvasTex(256,384,(g,w,h)=>{
   const gr=g.createLinearGradient(0,0,0,h);
   gr.addColorStop(0,"#7a3fb8");gr.addColorStop(.6,"#5b2a96");gr.addColorStop(1,"#3d1a6e");
   g.fillStyle=gr;g.fillRect(0,0,w,h);
   blotch(g,w,h,60,["#8a5fd0","#4a2a7a"],16,54,0.3);
   g.strokeStyle="#ffd95e";g.lineWidth=10;g.strokeRect(12,12,w-24,h-24);
   g.strokeStyle="rgba(255,217,94,.55)";g.lineWidth=3;g.strokeRect(30,30,w-60,h-60);
   // palmier doré
   g.strokeStyle="#ffd95e";g.lineWidth=13;g.lineCap="round";g.beginPath();
   g.moveTo(w/2,238);g.quadraticCurveTo(w/2+16,176,w/2+4,118);g.stroke();
   g.lineWidth=11;
   [[-86,-34],[-58,-66],[-14,-80],[34,-76],[72,-52],[88,-12]].forEach(d=>{
     g.beginPath();g.moveTo(w/2+4,118);
     g.quadraticCurveTo(w/2+d[0]*0.62,118+d[1],w/2+d[0],118+d[1]+42);g.stroke();});
   g.fillStyle="#ffe9a8";g.beginPath();g.arc(w/2-12,132,10,0,7);g.arc(w/2+20,134,9,0,7);g.fill();
   g.fillStyle="#ffd95e";g.font="900 74px 'Trebuchet MS',sans-serif";
   g.textAlign="center";g.fillText("DT",w/2,326);
   g.beginPath();g.moveTo(34,h-14);g.lineTo(w/2,h-52);g.lineTo(w-34,h-14);
   g.lineTo(w-34,h);g.lineTo(34,h);g.closePath();
   g.fillStyle="rgba(30,10,55,.9)";g.fill();});
 TEX.stripes=(c1,c2)=>canvasTex(256,256,(g,w,h)=>{for(let x=0;x<w;x+=28){
   g.fillStyle=(x/28)%2?c1:c2;g.fillRect(x,0,28,h);
   const gr=g.createLinearGradient(x,0,x+28,0);
   gr.addColorStop(0,"rgba(255,255,255,.28)");gr.addColorStop(.6,"rgba(0,0,0,0)");
   gr.addColorStop(1,"rgba(0,0,0,.24)");g.fillStyle=gr;g.fillRect(x,0,42,h);}
   for(let y=0;y<h;y+=64){g.fillStyle="rgba(90,50,20,.18)";g.fillRect(0,y,w,3);}});
 TEX.soft=canvasTex(64,64,(g,w,h)=>{const gr=g.createRadialGradient(32,32,2,32,32,30);
   gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(0.55,"rgba(255,255,255,.55)");
   gr.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=gr;g.fillRect(0,0,w,h);});
 TEX.cloud=canvasTex(256,128,(g)=>{g.clearRect(0,0,256,128);
   [[70,78,42],[118,62,52],[168,76,44],[96,86,38],[146,88,40],[128,48,34]].forEach(b=>{
     const gr=g.createRadialGradient(b[0],b[1],4,b[0],b[1],b[2]);
     gr.addColorStop(0,"rgba(255,255,255,.95)");gr.addColorStop(0.7,"rgba(255,255,255,.55)");
     gr.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=gr;
     g.beginPath();g.arc(b[0],b[1],b[2],0,7);g.fill();});});
 /* ---- textures peintes haute résolution (générées pour le jeu) ---- */
 const painted=(src,rx,ry)=>{const t=new THREE.TextureLoader().load(src);
   t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;
   t.repeat.set(rx,ry);t.anisotropy=8;return t;};
 TEX.stone=painted("assets/tex-stone.webp",2,2);
 TEX.wood=painted("assets/tex-wood.webp",1,1);
 TEX.roof.repeat.set(3,3); // tuiles claires teintées par toit : terracotta, sarcelle, ardoise…
 TEX.grassPainted=painted("assets/tex-grass.webp",1,1);
 TEX.falls=canvasTex(128,256,(g,w,h)=>{g.fillStyle="rgba(120,215,245,.85)";g.fillRect(0,0,w,h);
   for(let i=0;i<130;i++){const x=rnd()*w;g.strokeStyle=i%2?"rgba(255,255,255,.85)":"rgba(60,160,220,.75)";
     g.lineWidth=1+rnd()*3.4;g.beginPath();g.moveTo(x,rnd()*-40);
     g.lineTo(x+(rnd()-.5)*6,h*rnd()+60);g.stroke();}
   for(let i=0;i<70;i++){g.fillStyle="rgba(255,255,255,.75)";
     g.beginPath();g.arc(rnd()*w,rnd()*h,1.5+rnd()*3,0,7);g.fill();}},1,2);
}
function texMat(tex,color,rough,extra){
 const key="tex"+tex.uuid+color+(extra?JSON.stringify(extra):"");
 if(!matCache[key])matCache[key]=new THREE.MeshStandardMaterial(Object.assign(
   {map:tex,bumpMap:tex,bumpScale:0.16,color:new THREE.Color(color),
    roughness:rough==null?0.82:rough,metalness:0,flatShading:false,envMapIntensity:0.55},extra||{}));
 return matCache[key];
}
function textSprite(text,opts){
 opts=opts||{};const fs=opts.fontSize||44,pad=18;
 const c=document.createElement("canvas");let g=c.getContext("2d");
 g.font="900 "+fs+"px 'Trebuchet MS',sans-serif";
 c.width=Math.ceil(g.measureText(text).width)+pad*2;c.height=fs+pad*1.5;
 g=c.getContext("2d");g.font="900 "+fs+"px 'Trebuchet MS',sans-serif";
 const r=(c.height-4)/2;
 g.beginPath();g.roundRect(2,2,c.width-4,c.height-4,r);
 g.fillStyle=opts.bg||"rgba(8,24,32,.78)";g.fill();
 g.lineWidth=4;g.strokeStyle=opts.border||"rgba(255,217,94,.9)";g.stroke();
 g.fillStyle=opts.color||"#fff8e7";g.textAlign="center";g.textBaseline="middle";
 g.fillText(text,c.width/2,c.height/2+2);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));
 const hgt=opts.height||0.62;sp.scale.set(hgt*c.width/c.height,hgt,1);
 sp.renderOrder=20;return sp;
}

/* plaque héros façon aperçu : portrait rond doré + nom + niveau */
function makeHeroLabel(u){
 const isBoss=u.type==="boss";
 const def=isBoss?null:heroDef(u.heroId);
 const name=isBoss?"DJ INDY RÄ Pirate":def.name;
 const lvl=isBoss?"🏴‍☠️":("⭐ Niv. "+u.level);
 const imgSrc=isBoss?"assets/hero-dj-indy-pirate.jpg":(def&&def.img);
 const c=document.createElement("canvas");c.width=384;c.height=112;
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const draw=img=>{
   const g=c.getContext("2d");g.clearRect(0,0,c.width,c.height);
   g.beginPath();g.roundRect(3,14,c.width-6,84,42);
   g.fillStyle=isBoss?"rgba(10,32,58,.88)":"rgba(24,12,44,.88)";g.fill();
   g.lineWidth=5;g.strokeStyle=isBoss?"rgba(77,216,255,.95)":"rgba(255,217,94,.95)";g.stroke();
   // portrait rond
   g.save();g.beginPath();g.arc(56,56,44,0,7);g.clip();
   if(img&&img.complete&&img.naturalWidth){
     const sc=Math.max(88/img.naturalWidth,88/img.naturalHeight);
     g.drawImage(img,56-img.naturalWidth*sc/2,56-img.naturalHeight*sc/2,
       img.naturalWidth*sc,img.naturalHeight*sc);
   }else{g.fillStyle=isBoss?"#123a5e":(def?def.color:"#8a5fd0");g.fillRect(12,12,88,88);
     g.font="52px serif";g.textAlign="center";g.textBaseline="middle";
     g.fillText(isBoss?"🏴‍☠️":(def?def.emoji:"⭐"),56,60);}
   g.restore();
   g.beginPath();g.arc(56,56,44,0,7);g.lineWidth=6;
   g.strokeStyle="#ffd95e";g.stroke();
   g.textAlign="left";g.textBaseline="middle";
   g.fillStyle="#fff8e7";g.font="900 37px 'Trebuchet MS',sans-serif";
   g.shadowColor="rgba(0,0,0,.8)";g.shadowBlur=5;g.shadowOffsetY=2;
   g.fillText(name,114,45,c.width-128);
   g.fillStyle="#7dffc4";g.font="900 27px 'Trebuchet MS',sans-serif";
   g.fillText(lvl,116,80);
   tex.needsUpdate=true;
 };
 draw(null);
 if(imgSrc){const img=new Image();img.onload=()=>draw(img);img.src=imgSrc;}
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));
 sp.scale.set(2.3,0.67,1);sp.renderOrder=20;
 return sp;
}
function emojiSprite(emoji,height){
 const c=document.createElement("canvas");c.width=c.height=128;
 const g=c.getContext("2d");g.font="92px serif";g.textAlign="center";g.textBaseline="middle";
 g.shadowColor="rgba(0,0,0,.45)";g.shadowBlur=8;g.fillText(emoji,64,68);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));
 sp.scale.set(height||0.9,height||0.9,1);sp.renderOrder=19;return sp;
}
function signMesh(text,w,h,bg,fg){
 const c=document.createElement("canvas");c.width=256;c.height=Math.round(256*h/w);
 const g=c.getContext("2d");
 g.fillStyle=bg||"#5b3a17";g.beginPath();g.roundRect(3,3,250,c.height-6,16);g.fill();
 g.lineWidth=7;g.strokeStyle="#ffd95e";g.stroke();
 g.fillStyle=fg||"#ffe9a8";g.font="900 "+Math.min(54,c.height*0.52)+"px 'Trebuchet MS',sans-serif";
 g.textAlign="center";g.textBaseline="middle";g.fillText(text,128,c.height/2+2);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
   new THREE.MeshStandardMaterial({map:t,roughness:0.8,side:THREE.DoubleSide}));
 m.castShadow=true;return m;
}
/* barre de vie billboard */
function makeBar(w){
 const grp=new THREE.Group();
 const bg=new THREE.Mesh(new THREE.PlaneGeometry(w,0.16),
   new THREE.MeshBasicMaterial({color:0x10181c,transparent:true,opacity:0.72,depthWrite:false}));
 const fg=new THREE.Mesh(new THREE.PlaneGeometry(w-0.06,0.10),
   new THREE.MeshBasicMaterial({color:0x37e08b,depthWrite:false}));
 fg.position.z=0.012;grp.add(bg,fg);grp.userData={fg,w:w-0.06};
 grp.renderOrder=18;bg.renderOrder=18;fg.renderOrder=19;
 return grp;
}
function setBar(bar,frac,color){
 const{fg,w}=bar.userData;frac=clamp(frac,0,1);
 fg.scale.x=Math.max(0.001,frac);fg.position.x=-(1-frac)*w/2;
 if(color)fg.material.color.set(color);
 bar.visible=frac<0.999;
}

/* ---------- environnement : ciel, océan, île, jungle ---------- */
let cloudGroup=null,birdGroup=null,foamRings=[],fallsMat=null,riverMat=null;
const decorAnim={flags:[],jets:[],flames:[],bobbers:[],sailors:[]};
let palmCrowns=null,palmData=[],decorMeshes=[],ambientPts=null,rainPts=null,volcanoSmokeT=0;
const dummy=new THREE.Object3D();
function buildSky(){
 skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
  uniforms:{topColor:{value:new THREE.Color(0x2e8fd6)},horizonColor:{value:new THREE.Color(0xe6f5fb)},
   sunDir:{value:new THREE.Vector3(0.5,0.7,0.3)},sunColor:{value:new THREE.Color(0xfff0c0)},
   night:{value:0}},
  vertexShader:"varying vec3 vDir;void main(){vDir=normalize(position);"+
   "gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
  fragmentShader:"varying vec3 vDir;uniform vec3 topColor,horizonColor,sunColor;"+
   "uniform vec3 sunDir;uniform float night;"+
   "float hash(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,45.164)))*43758.5453);}"+
   "void main(){float h=clamp(vDir.y,0.0,1.0);"+
   "vec3 col=mix(horizonColor,topColor,pow(h,0.55));"+
   "float s=max(dot(vDir,normalize(sunDir)),0.0);"+
   "col+=sunColor*(pow(s,350.0)*1.6+pow(s,18.0)*0.35);"+
   "vec3 cell=floor(vDir*160.0);float star=step(0.9985,hash(cell))*night*smoothstep(0.05,0.4,vDir.y);"+
   "col+=vec3(star);gl_FragColor=vec4(col,1.0);}"});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(420,24,14),skyMat);
 sky.renderOrder=-10;scene.add(sky);
 cloudGroup=new THREE.Group();scene.add(cloudGroup);
 let seed=7;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
 for(let i=0;i<22;i++){
   const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.cloud,transparent:true,
     opacity:0.5+rnd()*0.4,depthWrite:false}));
   const a=rnd()*6.28,r=120+rnd()*190;
   sp.position.set(Math.cos(a)*r,42+rnd()*38,Math.sin(a)*r);
   const w=34+rnd()*46;sp.scale.set(w,w*0.42,1);cloudGroup.add(sp);
 }
 birdGroup=new THREE.Group();scene.add(birdGroup);
 for(let i=0;i<8;i++){
   const b=new THREE.Group();
   const wm=MAT(0x24333d,0.9);
   const w1=M(new THREE.PlaneGeometry(1.15,0.34),new THREE.MeshBasicMaterial({color:0x24333d,side:THREE.DoubleSide}),-0.55,0,0,b);
   const w2=M(new THREE.PlaneGeometry(1.15,0.34),w1.material,0.55,0,0,b);
   w1.castShadow=w2.castShadow=false;
   b.userData={w1,w2,r:34+i*7,h:26+i*2.4,ph:i*1.7,sp:0.05+ (i%3)*0.012};
   birdGroup.add(b);
 }
 // îles lointaines dans la brume
 [[-260,-190,34],[285,-230,42],[-300,70,30],[320,120,34],[-90,-340,44]].forEach((p,ii)=>{
   const isl=new THREE.Group();isl.position.set(p[0],-1,p[1]);isl.rotation.y=ii*1.3;
   const sand=M(cylGeo(p[2]*1.18,p[2]*1.38,2.6,18),MAT(0xe8d29a,1),0,0.4,0,isl);
   sand.castShadow=false;sand.scale.z=0.78;
   [[0,0,1],[0.45,0.2,0.62],[-0.5,-0.1,0.55],[0.1,-0.42,0.48]].forEach(hh=>{
     const hill=M(sphGeo(p[2]*hh[2],14),MAT(hh[2]>0.9?0x2e7d4e:0x35955c,1),
       hh[0]*p[2],p[2]*0.10,hh[1]*p[2],isl);
     hill.scale.set(1,0.34,0.8);hill.castShadow=false;});
   for(let i=0;i<9;i++){const a=i/9*6.28+ii;
     const palm=cone(p[2]*0.09,p[2]*0.30,0x1e8a4c,
       Math.cos(a)*p[2]*0.72,p[2]*0.30,Math.sin(a)*p[2]*0.55,isl,7);
     palm.castShadow=false;}
   scene.add(isl);
 });
}
function buildOcean(){
 oceanMat=new THREE.ShaderMaterial({transparent:true,fog:false,
  uniforms:{time:{value:0},deep:{value:new THREE.Color(0x0f74a8)},
   shallow:{value:new THREE.Color(0x2fc4b4)},sunDir:{value:new THREE.Vector3(0.5,0.7,0.3)},
   fogColor:{value:new THREE.Color(0xbfe9f5)},fogDensity:{value:0.0038},night:{value:0}},
  vertexShader:"varying vec3 vPos;uniform float time;"+
   "void main(){vec4 wp=modelMatrix*vec4(position,1.0);"+
   "wp.y+=sin(wp.x*0.32+time*1.25)*0.07+cos(wp.z*0.27+time*0.9)*0.07;"+
   "vPos=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}",
  fragmentShader:"varying vec3 vPos;uniform float time,night,fogDensity;"+
   "uniform vec3 deep,shallow,sunDir,fogColor;"+
   "void main(){vec2 p=vPos.xz;"+
   "float r=length(vec2(p.x/59.5,p.y/38.0));"+
   "vec3 col=mix(shallow,deep,smoothstep(0.92,1.75,r));"+
   "float w1=sin(p.x*1.7+time*1.6+sin(p.y*2.3-time)*1.4);"+
   "float w2=sin(p.y*2.6-time*1.25+sin(p.x*1.9+time*0.7)*1.2);"+
   "float sparkle=smoothstep(0.86,0.995,w1*w2)*0.34;"+
   "vec3 viewDir=normalize(cameraPosition-vPos);"+
   "vec3 n=normalize(vec3(w1*0.14,1.0,w2*0.14));"+
   "float spec=pow(max(dot(reflect(-normalize(sunDir),n),viewDir),0.0),90.0);"+
   "col+=vec3(1.0,0.93,0.72)*(spec*0.8+sparkle*(0.4+0.6*max(sunDir.y,0.0)));"+
   "col=mix(col,vec3(0.62,0.85,0.92),smoothstep(1.6,3.4,r)*0.45);"+
   "float foamBand=smoothstep(1.13,1.02,r)*smoothstep(0.955,1.005,r);"+
   "float foamWave=0.55+0.45*sin(r*90.0-time*2.4+sin(atan(p.y,p.x)*9.0)*1.6);"+
   "col=mix(col,vec3(1.0),clamp(foamBand*foamWave,0.0,1.0)*0.85);"+
   "col*=1.0-night*0.55;"+
   "float dist=length(cameraPosition-vPos);"+
   "float f=1.0-exp(-fogDensity*fogDensity*dist*dist);"+
   "col=mix(col,fogColor,clamp(f,0.0,1.0));"+
   "gl_FragColor=vec4(col,0.97);}"});
 const ocean=new THREE.Mesh(new THREE.PlaneGeometry(760,760,32,32),oceanMat);
 ocean.rotation.x=-Math.PI/2;ocean.position.y=0.10;ocean.receiveShadow=true;
 scene.add(ocean);
 for(let k=0;k<2;k++){
   const ring=new THREE.Mesh(new THREE.RingGeometry(0.985,1.0,72),
     new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.5-k*0.18,depthWrite:false}));
   ring.rotation.x=-Math.PI/2;ring.position.y=0.16+k*0.02;
   ring.scale.set(60.5+k*2.2,39+k*1.6,1);ring.renderOrder=2;
   scene.add(ring);foamRings.push(ring);
 }
}
function makeTerrainTexture(){
 const c=document.createElement("canvas");c.width=2048;c.height=1408;
 const g=c.getContext("2d");
 g.fillStyle="#3f7d33";g.fillRect(0,0,c.width,c.height);
 const tex=new THREE.CanvasTexture(c);
 tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
 const X=wx=>(wx+150)/2700*c.width, Y=wy=>(wy+125)/1850*c.height;
 const SX=c.width/2700, SY=c.height/1850;
 let seed=555;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
 const img=new Image();
 img.onload=()=>{
   const tile=document.createElement("canvas");tile.width=tile.height=176;
   tile.getContext("2d").drawImage(img,0,0,176,176);
   g.fillStyle=g.createPattern(tile,"repeat");
   g.fillRect(0,0,c.width,c.height);
   /* jungle plus sombre et riche au nord-est */
   for(let i=0;i<260;i++){
     const x=760+rnd()*1500,y=60+rnd()*980;
     g.globalAlpha=0.10+rnd()*0.16;
     g.fillStyle=["#1c5c2e","#2a7a3a","#174d28"][i%3];
     g.beginPath();g.ellipse(X(x),Y(y),(40+rnd()*130)*SX,(30+rnd()*90)*SY,rnd()*3,0,7);g.fill();}
   /* clairières ensoleillées */
   for(let i=0;i<170;i++){
     const x=200+rnd()*2000,y=150+rnd()*1300;
     g.globalAlpha=0.08+rnd()*0.13;g.fillStyle="#b8dc72";
     g.beginPath();g.ellipse(X(x),Y(y),(30+rnd()*90)*SX,(22+rnd()*60)*SY,rnd()*3,0,7);g.fill();}
   g.globalAlpha=1;
   /* volcan : terre sombre */
   const vg=g.createRadialGradient(X(1925),Y(165),10,X(1925),Y(165),360*SX);
   vg.addColorStop(0,"rgba(52,42,38,.92)");vg.addColorStop(0.55,"rgba(74,60,50,.72)");
   vg.addColorStop(1,"rgba(74,60,50,0)");
   g.fillStyle=vg;g.beginPath();g.ellipse(X(1925),Y(165),360*SX,300*SY,0,0,7);g.fill();
   /* plage de sable doré tout autour de l'île */
   for(let k=0;k<3;k++){
     g.strokeStyle=["rgba(232,210,154,.95)","rgba(244,226,176,.9)","rgba(214,186,128,.85)"][k];
     g.lineWidth=(120-k*34)*SX;g.beginPath();
     g.ellipse(X(1200),Y(800),1115*SX,700*SY,0,0,7);g.stroke();}
   for(let i=0;i<2600;i++){
     const a=rnd()*6.28,rr=0.94+rnd()*0.10;
     const x=1200+Math.cos(a)*rr*1150,y=800+Math.sin(a)*rr*722;
     g.fillStyle=i%3?"rgba(190,150,90,.35)":"rgba(255,250,230,.5)";
     g.fillRect(X(x),Y(y),2.6,2.6);}
   /* berges de la rivière */
   g.lineCap="round";g.lineJoin="round";
   g.strokeStyle="rgba(201,168,106,.9)";g.lineWidth=64*SX;g.beginPath();
   RIVER.forEach((pt,i)=>i?g.lineTo(X(pt[0]),Y(pt[1])):g.moveTo(X(pt[0]),Y(pt[1])));g.stroke();
   /* chemins de terre battue bordés de pierres */
   [PATH1,PATH2].forEach(path=>{
     g.strokeStyle="rgba(150,116,74,.95)";g.lineWidth=52*SX;g.beginPath();
     path.forEach((pt,i)=>i?g.lineTo(X(pt[0]),Y(pt[1])):g.moveTo(X(pt[0]),Y(pt[1])));g.stroke();
     g.strokeStyle="rgba(196,164,112,.95)";g.lineWidth=38*SX;g.beginPath();
     path.forEach((pt,i)=>i?g.lineTo(X(pt[0]),Y(pt[1])):g.moveTo(X(pt[0]),Y(pt[1])));g.stroke();
     for(let i=0;i<path.length;i+=2){
       const pt=path[i];
       for(let j=0;j<5;j++){
         g.fillStyle=["rgba(230,211,171,.8)","rgba(180,150,105,.8)","rgba(120,95,60,.55)"][j%3];
         g.beginPath();g.ellipse(X(pt[0]+(rnd()-.5)*40),Y(pt[1]+(rnd()-.5)*34),
           (4+rnd()*7)*SX,(3+rnd()*5)*SY,rnd()*3,0,7);g.fill();}}});
   /* place du village : terre claire damée */
   const pg=g.createRadialGradient(X(545),Y(1095),20,X(545),Y(1095),268*SX);
   pg.addColorStop(0,"rgba(222,200,152,.66)");pg.addColorStop(0.7,"rgba(206,182,130,.38)");
   pg.addColorStop(1,"rgba(206,182,130,0)");
   g.fillStyle=pg;g.beginPath();g.ellipse(X(545),Y(1095),268*SX,214*SY,0,0,7);g.fill();
   tex.needsUpdate=true;
 };
 img.src="assets/tex-grass.webp";
 return tex;
}
function buildTerrain(){
 const W=2700,H=1850,SX=150,SY=104;
 const geo=new THREE.PlaneGeometry(W*W2U,H*W2U,SX,SY);
 geo.rotateX(-Math.PI/2);
 const pos=geo.attributes.position,colors=new Float32Array(pos.count*3);
 const cSand=new THREE.Color(0xffffff),cSandWet=new THREE.Color(0xe8dcc2),
  cGrass=new THREE.Color(0xf4f7e8),cGrass2=new THREE.Color(0xffffff),
  cJungle=new THREE.Color(0xd8e8cc),cDirt=new THREE.Color(0xffffff),
  cRock=new THREE.Color(0xb9b4aa),cDark=new THREE.Color(0x8a8078),
  cUnder=new THREE.Color(0xcfe0c2),tmp=new THREE.Color();
 for(let i=0;i<pos.count;i++){
   const wx=fromX(pos.getX(i)),wy=fromZ(pos.getZ(i));
   const h=terrainHeight(wx,wy);pos.setY(i,h);
   const dx=(wx-1200)/1185,dy=(wy-800)/752,r=Math.sqrt(dx*dx+dy*dy);
   const n=noise2(wx*0.008,wy*0.008),n2=noise2(wx*0.045,wy*0.045);
   tmp.copy(cGrass).lerp(cGrass2,n);
   const jungle=sstep(620,900,wx)*sstep(1250,950,wy)+gauss(wx,wy,1250,650,520,0.75);
   tmp.lerp(cJungle,clamp(jungle,0,0.85)*(0.55+n2*0.45));
   const dp=Math.min(distToPts(PATH1,wx,wy),distToPts(PATH2,wx,wy));
   if(dp<38&&r<0.98)tmp.lerp(cDirt,sstep(38,15,dp)*0.9);
   const plaza=Math.hypot(wx-520,wy-1080);
   if(plaza<300)tmp.lerp(new THREE.Color(0xcbb98f),sstep(300,150,plaza)*0.72);
   const dr=distToPts(RIVER,wx,wy);
   if(dr<40&&r<0.99)tmp.lerp(cSandWet,sstep(40,16,dr)*0.8);
   if(h<1.05)tmp.lerp(cSand,sstep(1.05,0.45,h));
   if(h<0.28)tmp.lerp(cSandWet,sstep(0.28,0.05,h)*0.8);
   if(h<-0.5)tmp.lerp(cUnder,sstep(-0.5,-1.8,h));
   const slope=Math.abs(terrainHeight(wx+16,wy)-h)+Math.abs(terrainHeight(wx,wy+16)-h);
   if(slope>0.38||h>5.8)tmp.lerp(cRock,clamp(sstep(0.38,1.25,slope)*0.85+sstep(5.8,9.5,h)*0.55,0,0.92));
   const dv=Math.hypot(wx-1925,wy-165);
   if(dv<330)tmp.lerp(cDark,sstep(330,120,dv)*0.72);
   const v=0.92+n2*0.16;
   colors[i*3]=tmp.r*v;colors[i*3+1]=tmp.g*v;colors[i*3+2]=tmp.b*v;
 }
 geo.setAttribute("color",new THREE.BufferAttribute(colors,3));
 geo.computeVertexNormals();
 const mat=new THREE.MeshStandardMaterial({map:makeTerrainTexture(),vertexColors:true,roughness:0.97,metalness:0});
 const terrain=new THREE.Mesh(geo,mat);terrain.receiveShadow=true;scene.add(terrain);
 // cratère de lave du volcan pirate
 const lava=M(cylGeo(2.6,3.1,0.5,14),new THREE.MeshStandardMaterial({color:0xff5a1f,
   emissive:0xff3d00,emissiveIntensity:1.6,roughness:0.6}),
   toX(1925),terrainHeight(1925,165)+0.28,toZ(165),scene);
 lava.castShadow=false;
 // rivière animée
 const pts=RIVER.map(p=>new THREE.Vector3(toX(p[0]),0,toZ(p[1])));
 const curve=new THREE.CatmullRomCurve3(pts);
 const riverGeo=new THREE.TubeGeometry(curve,72,0.92,7,false);
 riverMat=new THREE.MeshStandardMaterial({color:0x2e9ec4,transparent:true,opacity:0.85,
   roughness:0.12,metalness:0.05,emissive:0x0a4a66,emissiveIntensity:0.35});
 const river=new THREE.Mesh(riverGeo,riverMat);
 river.scale.y=0.32;river.position.y=1.55;river.receiveShadow=true;scene.add(river);
 // cascade
 fallsMat=new THREE.MeshStandardMaterial({map:TEX.falls,transparent:true,opacity:0.92,
   roughness:0.15,side:THREE.DoubleSide,emissive:0x2a7aa8,emissiveIntensity:0.4,depthWrite:false});
 const falls=new THREE.Mesh(new THREE.PlaneGeometry(2.5,6.4,1,6),fallsMat);
 falls.position.set(toX(1320),terrainHeight(1320,215)+2.2,toZ(228));
 falls.rotation.x=0.16;scene.add(falls);
 const foam=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.soft,color:0xeafcff,
   transparent:true,opacity:0.85,depthWrite:false}));
 foam.scale.set(4.6,2.0,1);foam.position.set(toX(1320),terrainHeight(1320,250)+0.8,toZ(252));
 scene.add(foam);
 [[1262,205,1.7],[1382,198,1.45],[1322,158,2.1],[1248,262,1.1],[1396,266,1.0]].forEach(rk=>{
   const rock=M(new THREE.DodecahedronGeometry(rk[2],0),MAT(0x7d8791,0.95),
     toX(rk[0]),terrainHeight(rk[0],rk[1])+rk[2]*0.35,toZ(rk[1]),scene);
   rock.rotation.set(rk[0]%3,rk[1]%4,0);});
}
/* zone du village + château : aucun arbre, palmier, buisson ou rocher dedans.
   La forêt ne pousse qu'autour, en bordure, comme dans un vrai jeu de stratégie. */
function inVillageClear(x,y){
 const dx=(x-605)/420,dy=(y-1015)/350;
 if(dx*dx+dy*dy<1)return true;                 // village, place, marché, ferme, port
 if(Math.hypot(x-918,y-725)<310)return true;   // château et ses remparts
 if(Math.hypot(x-2060,y-450)<240)return true;  // camp pirate
 return false;
}
function scatterOK(x,y,loose){
 const dx=(x-1200)/1185,dy=(y-800)/752;
 if(dx*dx+dy*dy>0.90)return false;
 if(loose){ if(Math.hypot(x-545,y-1095)<250)return false; }  // herbe/fleurs : place libre
 else if(inVillageClear(x,y))return false;
 if(distToPts(PATH1,x,y)<66||distToPts(PATH2,x,y)<60)return false;
 if(distToPts(RIVER,x,y)<60)return false;
 if(Math.hypot(x-1925,y-165)<300)return false;
 return terrainHeight(x,y)>0.55;
}
function buildVegetation(){
 let seed=123;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
 /* palmiers instanciés : tronc courbé + couronne de palmes qui ondule */
 const trunkCurve=new THREE.CatmullRomCurve3([
   new THREE.Vector3(0,0,0),new THREE.Vector3(0.14,1.3,0),
   new THREE.Vector3(0.42,2.5,0),new THREE.Vector3(0.78,3.45,0)]);
 const trunkGeo=new THREE.TubeGeometry(trunkCurve,9,0.16,7,false);
 const fronds=[];
 for(let i=0;i<12;i++){
   const f=new THREE.SphereGeometry(1,6,4);
   f.scale(0.34,0.07,1.02);f.translate(0,0.38,0.88);
   f.rotateX(0.38+(i%3)*0.15);f.rotateY(i/12*Math.PI*2);
   fronds.push(f);
   const tip=new THREE.SphereGeometry(1,6,4);
   tip.scale(0.26,0.06,0.84);tip.translate(0,-0.10,1.66);
   tip.rotateX(0.82+(i%2)*0.16);tip.rotateY(i/12*Math.PI*2+0.22);
   fronds.push(tip);
 }
 const coco=new THREE.SphereGeometry(0.21,8,6);coco.translate(0.16,-0.18,0.1);fronds.push(coco);
 const coco2=new THREE.SphereGeometry(0.19,8,6);coco2.translate(-0.2,-0.2,-0.08);fronds.push(coco2);
 const crownGeo=THREE.BufferGeometryUtils.mergeGeometries(fronds);
 palmData=[];
 let guard=0;
 while(palmData.length<175&&guard++<16000){
   const a=rnd()*6.28,rr=Math.sqrt(rnd());
   const x=1200+Math.cos(a)*rr*1080,y=800+Math.sin(a)*rr*660;
   const coastal=rr>0.78,jungle=x>680&&y<1120;
   if(!coastal&&!jungle&&rnd()<0.72)continue;
   if(!scatterOK(x,y))continue;
   palmData.push({x,y,h:terrainHeight(x,y),s:0.78+rnd()*0.34,rot:rnd()*6.28,ph:rnd()*6.28});
 }
 [[205,790],[1085,905],[1035,1330]].forEach(p=>{ // palmiers de bordure, hors village
   palmData.push({x:p[0],y:p[1],h:terrainHeight(p[0],p[1]),s:0.85+((p[0]*7)%10)/60,rot:(p[0]%17)/2.7,ph:p[1]%6.28});});
 const trunks=new THREE.InstancedMesh(trunkGeo,texMat(TEX.wood,0xc9a06a),palmData.length);
 palmCrowns=new THREE.InstancedMesh(crownGeo,MAT(0x2e8f57,0.92),palmData.length);
 const col=new THREE.Color();
 palmData.forEach((p,i)=>{
   dummy.position.set(toX(p.x),p.h-0.1,toZ(p.y));
   dummy.rotation.set(0,p.rot,0);dummy.scale.setScalar(p.s);dummy.updateMatrix();
   trunks.setMatrixAt(i,dummy.matrix);
   dummy.position.set(toX(p.x)+Math.cos(-p.rot)*0.78*p.s,p.h-0.1+3.45*p.s,
     toZ(p.y)+Math.sin(-p.rot)*0.78*p.s);
   dummy.rotation.set(0,p.rot,0);dummy.scale.setScalar(p.s);dummy.updateMatrix();
   palmCrowns.setMatrixAt(i,dummy.matrix);
   col.setHSL(0.36+rnd()*0.05,0.52,0.31+rnd()*0.11);
   palmCrowns.setColorAt(i,col);
   decorRes.push({kind:"palm",type:"wood",x:p.x,y:p.y,s:p.s,idx:i,amount:30,state:"up",t:0,nodeId:null,
     meshes:[{mesh:trunks,idx:i,mat:dummy.matrix.clone()}]});
 });
 trunks.castShadow=true;palmCrowns.castShadow=true;
 trunks.instanceMatrix.needsUpdate=true;
 scene.add(trunks,palmCrowns);
 decorMeshes.push(trunks,palmCrowns);
 /* arbres de jungle : troncs + canopées en blobs low-poly */
 const treeData=[];guard=0;
 while(treeData.length<175&&guard++<22000){
   const x=240+rnd()*1830,y=160+rnd()*1080;
   if(!scatterOK(x,y))continue;
   if(x<700&&y>620&&rnd()<0.55)continue; // ouest dégagé, forêt surtout nord/est
   treeData.push({x,y,h:terrainHeight(x,y),s:0.60+rnd()*0.38,rot:rnd()*6.28});
 }
 const treeTrunks=new THREE.InstancedMesh(cylGeo(0.16,0.30,2.4,7),MAT(0x6b4226,0.95),treeData.length);
 const canopyGeo=THREE.BufferGeometryUtils.mergeGeometries(
   [[0,0,0,1.28],[0.82,0.34,0.28,0.92],[-0.8,0.3,-0.2,0.88],[0.25,0.78,-0.42,0.84],
    [-0.3,0.72,0.5,0.8],[0.55,-0.28,-0.62,0.78],[-0.62,-0.24,0.58,0.74],
    [0.05,1.05,0.15,0.66]].map((b,bi)=>{
     const g2=new THREE.IcosahedronGeometry(b[3],1);
     const pa=g2.attributes.position;
     for(let vi=0;vi<pa.count;vi++){
       const vx=pa.getX(vi),vy=pa.getY(vi),vz=pa.getZ(vi);
       const n=1+ (Math.sin(vx*7.3+bi*3.1)+Math.cos(vy*6.1+vz*5.2))*0.07;
       pa.setXYZ(vi,vx*n,vy*n*0.88,vz*n);}
     g2.computeVertexNormals();g2.translate(b[0],b[1],b[2]);return g2;}));
 const canopies=new THREE.InstancedMesh(canopyGeo,
   new THREE.MeshStandardMaterial({color:0x8ab88a,roughness:0.96,flatShading:true}),treeData.length*2);
 treeData.forEach((p,i)=>{
   const entry={kind:"tree",type:"wood",x:p.x,y:p.y,s:p.s,idx:i,amount:45,state:"up",t:0,nodeId:null,meshes:[]};
   dummy.position.set(toX(p.x),p.h+1.05*p.s,toZ(p.y));
   dummy.rotation.set(0,p.rot,0);dummy.scale.setScalar(p.s);dummy.updateMatrix();
   treeTrunks.setMatrixAt(i,dummy.matrix);
   entry.meshes.push({mesh:treeTrunks,idx:i,mat:dummy.matrix.clone()});
   for(let k=0;k<2;k++){
     dummy.position.set(toX(p.x)+(k?0.85:-0.25)*p.s,p.h+(2.9+k*0.95)*p.s,toZ(p.y)+(k?-0.4:0.3)*p.s);
     dummy.rotation.set(rnd()*3,rnd()*3,0);
     dummy.scale.set(p.s*(k?0.72:1),p.s*(k?0.58:0.80),p.s*(k?0.72:1));
     dummy.updateMatrix();canopies.setMatrixAt(i*2+k,dummy.matrix);
     entry.meshes.push({mesh:canopies,idx:i*2+k,mat:dummy.matrix.clone()});
     col.setHSL(0.33+rnd()*0.07,0.50,0.27+rnd()*0.14);
     canopies.setColorAt(i*2+k,col);
   }
   decorRes.push(entry);
 });
 treeTrunks.castShadow=true;canopies.castShadow=true;
 treeTrunks.instanceMatrix.needsUpdate=true;canopies.instanceMatrix.needsUpdate=true;
 scene.add(treeTrunks,canopies);decorMeshes.push(treeTrunks,canopies);
 /* buissons, rochers, herbes, fleurs */
 function scatterInstanced(geo,mat,count,place,colorFn,record,loose){
   const im=new THREE.InstancedMesh(geo,mat,count);let placed=0,g2=0;
   while(placed<count&&g2++<count*60){
     const a=rnd()*6.28,rr=Math.sqrt(rnd());
     const x=1200+Math.cos(a)*rr*1060,y=800+Math.sin(a)*rr*640;
     if(!scatterOK(x,y,loose))continue;
     place(x,y,terrainHeight(x,y),placed);
     im.setMatrixAt(placed,dummy.matrix);
     if(record)decorRes.push(Object.assign(record(x,y,placed),
       {x,y,idx:placed,state:"up",t:0,nodeId:null,
        meshes:[{mesh:im,idx:placed,mat:dummy.matrix.clone()}]}));
     if(colorFn)im.setColorAt(placed,colorFn());
     placed++;
   }
   im.count=placed;im.userData.fullCount=placed;im.instanceMatrix.needsUpdate=true;
   im.castShadow=false;im.receiveShadow=true;scene.add(im);decorMeshes.push(im);
   return im;
 }
 scatterInstanced(THREE.BufferGeometryUtils.mergeGeometries(
   [[0,0,0,0.66],[0.5,0.22,0.2,0.48],[-0.48,0.18,-0.16,0.46],[0.1,0.44,0.3,0.44]].map(b=>{
     const g2=new THREE.SphereGeometry(b[3],9,7);g2.translate(b[0],b[1],b[2]);return g2;})),
   new THREE.MeshStandardMaterial({roughness:0.94,flatShading:true}),140,(x,y,h)=>{
     dummy.position.set(toX(x),h+0.34,toZ(y));dummy.rotation.set(0,rnd()*6.28,0);
     const s=0.7+rnd()*1.1;dummy.scale.set(s,s*0.72,s);dummy.updateMatrix();
   },()=>col.setHSL(0.35+rnd()*0.06,0.52,0.22+rnd()*0.11).clone(),
   ()=>({kind:"bush",type:"food",amount:30,s:dummy.scale.x}));
 /* ananas dorés sur chaque buisson : on voit que c'est de la nourriture à récolter */
 const bushEntries=decorRes.filter(e=>e.kind==="bush");
 const fruitIM=new THREE.InstancedMesh(cylGeo(0.10,0.14,0.30,7),
   new THREE.MeshStandardMaterial({color:0xf2b705,emissive:0x8a5a00,emissiveIntensity:0.55,roughness:0.55}),
   bushEntries.length*3);
 bushEntries.forEach((e,bi)=>{
   for(let k=0;k<3;k++){
     const a=k*2.1+bi*0.7,fx=e.x+Math.cos(a)*0.34*(e.s||1),fy=e.y+Math.sin(a)*0.34*(e.s||1);
     dummy.position.set(toX(fx),terrainHeight(e.x,e.y)+0.62*(e.s||1),toZ(fy));
     dummy.rotation.set(0.15,a,0.1);dummy.scale.setScalar(0.9+(e.s||1)*0.35);
     dummy.updateMatrix();
     fruitIM.setMatrixAt(bi*3+k,dummy.matrix);
     e.meshes.push({mesh:fruitIM,idx:bi*3+k,mat:dummy.matrix.clone()});
   }
 });
 fruitIM.instanceMatrix.needsUpdate=true;fruitIM.userData.fullCount=bushEntries.length*3;
 scene.add(fruitIM);decorMeshes.push(fruitIM);
 scatterInstanced(new THREE.DodecahedronGeometry(0.55,0),MAT(0x8d979e,0.95),70,(x,y,h)=>{
     dummy.position.set(toX(x),h+0.2,toZ(y));dummy.rotation.set(rnd()*3,rnd()*3,rnd()*3);
     const s=0.5+rnd()*1.5;dummy.scale.set(s,s*0.75,s);dummy.updateMatrix();
   },null,()=>({kind:"rock",type:"stone",amount:45,s:dummy.scale.x}));
 /* un rocher sur sept est une mine d'or : cristaux dorés qui brillent */
 const goldRocks=decorRes.filter(e=>e.kind==="rock"&&e.idx%7===3);
 goldRocks.forEach(e=>{e.type="gold";e.amount=60;});
 const goldIM=new THREE.InstancedMesh(coneGeo(0.16,0.55,5),
   new THREE.MeshStandardMaterial({color:0xffd95e,emissive:0xc9920a,emissiveIntensity:1.1,
     roughness:0.3,metalness:0.6,flatShading:true}),Math.max(1,goldRocks.length*2));
 goldRocks.forEach((e,gi)=>{
   for(let k=0;k<2;k++){
     const a=k*2.6+gi,fx=e.x+Math.cos(a)*0.4*(e.s||1),fy=e.y+Math.sin(a)*0.4*(e.s||1);
     dummy.position.set(toX(fx),terrainHeight(e.x,e.y)+0.55*(e.s||1),toZ(fy));
     dummy.rotation.set(0.35,a,0.3);dummy.scale.setScalar(0.9+(e.s||1)*0.4);
     dummy.updateMatrix();
     goldIM.setMatrixAt(gi*2+k,dummy.matrix);
     e.meshes.push({mesh:goldIM,idx:gi*2+k,mat:dummy.matrix.clone()});
   }
 });
 goldIM.instanceMatrix.needsUpdate=true;scene.add(goldIM);
 const grassBlade=THREE.BufferGeometryUtils.mergeGeometries([0,1,2].map(i=>{
   const c=new THREE.ConeGeometry(0.09,0.72,4);
   c.translate(Math.cos(i*2.1)*0.16,0.34,Math.sin(i*2.1)*0.16);
   c.rotateZ(Math.cos(i*2.1)*0.35);return c;}));
 const grass=scatterInstanced(grassBlade,
   new THREE.MeshStandardMaterial({roughness:0.92,flatShading:true}),1100,(x,y,h)=>{
     dummy.position.set(toX(x),h,toZ(y));dummy.rotation.set(0,rnd()*6.28,0);
     dummy.scale.setScalar(0.8+rnd()*0.9);dummy.updateMatrix();
   },()=>col.setHSL(0.33+rnd()*0.07,0.52,0.30+rnd()*0.16).clone(),null,true);
 grass.userData.fullCount=grass.count;
 const flowers=scatterInstanced(sphGeo(0.17,7),
   new THREE.MeshStandardMaterial({roughness:0.6,flatShading:true,emissive:0x442222}),380,(x,y,h)=>{
     dummy.position.set(toX(x),h+0.34,toZ(y));dummy.rotation.set(0,0,0);
     dummy.scale.setScalar(0.8+rnd()*0.8);dummy.updateMatrix();
   },()=>col.set([0xff6ec7,0xffd95e,0xff8a6b,0xc792ff,0xffffff][Math.floor(rnd()*5)]).clone(),null,true);
 flowers.userData.fullCount=flowers.count;
}

/* falaises et affleurements rocheux : relief détaillé façon carte de stratégie,
   instanciés donc légers ; décor non récoltable, ils ne bloquent pas les unités */
function buildReliefDetail(){
 let seed=424242;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
 const rockGeo=new THREE.DodecahedronGeometry(1,0);
 const rockMat=new THREE.MeshStandardMaterial({color:0x8a8d90,roughness:0.98,flatShading:true});
 const spots=[];let guard=0;
 while(spots.length<170&&guard++<9000){
   const a=rnd()*6.28,rr=0.55+Math.sqrt(rnd())*0.48;
   const x=1200+Math.cos(a)*rr*1120,y=800+Math.sin(a)*rr*700;
   const h=terrainHeight(x,y);
   const slope=Math.abs(terrainHeight(x+22,y)-h)+Math.abs(terrainHeight(x,y+22)-h);
   const coastal=rr>0.88&&h>-0.4&&h<2.4;
   if(!coastal&&slope<0.55)continue;
   if(Math.hypot(x-520,y-1080)<330)continue;
   if(Math.hypot(x-700,y-1100)<430)continue;
   if(distToPts(PATH1,x,y)<46||distToPts(PATH2,x,y)<46)continue;
   if(distToPts(RIVER,x,y)<52)continue;
   spots.push({x,y,h,s:0.7+rnd()*1.6,rot:rnd()*6.28});
 }
 const im=new THREE.InstancedMesh(rockGeo,rockMat,Math.max(1,spots.length));
 const col=new THREE.Color();
 spots.forEach((sp,i)=>{
   dummy.position.set(toX(sp.x),sp.h+sp.s*0.28,toZ(sp.y));
   dummy.rotation.set(rnd()*0.7,sp.rot,rnd()*0.7);
   dummy.scale.set(sp.s,sp.s*(0.75+rnd()*0.7),sp.s*(0.8+rnd()*0.5));
   dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix);
   col.setHSL(0.08+rnd()*0.04,0.07+rnd()*0.10,0.42+rnd()*0.20);
   im.setColorAt(i,col);
 });
 im.count=spots.length;im.instanceMatrix.needsUpdate=true;
 im.castShadow=true;im.receiveShadow=true;scene.add(im);decorMeshes.push(im);
 /* pieux de bois et tonneaux près des chemins : ville en bois et pierre habitée */
 const postGeo=cylGeo(0.09,0.11,1.15,6);
 const posts=new THREE.InstancedMesh(postGeo,MAT(0x6b4a2c,0.95),90);
 let placed=0;guard=0;
 while(placed<90&&guard++<4000){
   const path=rnd()<0.5?PATH1:PATH2;
   const pt=path[Math.floor(rnd()*path.length)];
   const x=pt[0]+(rnd()-0.5)*90,y=pt[1]+(rnd()-0.5)*90;
   if(Math.hypot(x-520,y-1080)<180)continue;
   const h=terrainHeight(x,y);if(h<0.5)continue;
   dummy.position.set(toX(x),h+0.5,toZ(y));
   dummy.rotation.set((rnd()-0.5)*0.16,rnd()*6.28,(rnd()-0.5)*0.16);
   dummy.scale.setScalar(0.85+rnd()*0.5);dummy.updateMatrix();
   posts.setMatrixAt(placed++,dummy.matrix);
 }
 posts.count=placed;posts.instanceMatrix.needsUpdate=true;
 posts.castShadow=true;posts.receiveShadow=true;scene.add(posts);decorMeshes.push(posts);
}

function hideDecor(e){
 (e.meshes||[]).forEach(m=>{
   dummy.position.set(0,-60,0);dummy.rotation.set(0,0,0);dummy.scale.setScalar(0.001);
   dummy.updateMatrix();m.mesh.setMatrixAt(m.idx,dummy.matrix);
   m.mesh.instanceMatrix.needsUpdate=true;});
 if(e.kind==="palm"&&palmData[e.idx])palmData[e.idx].hidden=true;
}
function restoreDecor(e){
 (e.meshes||[]).forEach(m=>{m.mesh.setMatrixAt(m.idx,m.mat);
   m.mesh.instanceMatrix.needsUpdate=true;});
 if(e.kind==="palm"&&palmData[e.idx])palmData[e.idx].hidden=false;
 e.state="up";e.nodeId=null;
 stumpList=stumpList.filter(st=>{if(st.decor===e){if(st.grp.parent)st.grp.parent.remove(st.grp);return false;}return true;});
}
function spawnStump(e){
 if(!scene)return;
 const grp=new THREE.Group();
 grp.position.set(toX(e.x),terrainHeight(e.x,e.y)-0.05,toZ(e.y));
 const s=e.s||1;grp.scale.setScalar(s);
 const stump=cyl(0.30,0.42,0.62,0x8a5a33,0,0.31,0,grp,9);
 stump.material=texMat(TEX.wood,0xd8b98a);
 cyl(0.27,0.27,0.07,0xe8cf9e,0,0.64,0,grp,9);
 for(let i=0;i<3;i++){const root=bx(0.62,0.16,0.2,0x6b4226,Math.cos(i*2.1)*0.42,0.08,Math.sin(i*2.1)*0.42,grp);
   root.rotation.y=-i*2.1;}
 const sprout=cone(0.16,0.55,0x27b563,0.18,0.9,0.1,grp,6);sprout.rotation.z=-0.35;
 scene.add(grp);stumpList.push({grp,decor:e});
}
function buildVillageDetail(){
 const g=new THREE.Group();scene.add(g);
 const at=(grp,x,y)=>{grp.position.set(toX(x),terrainHeight(x,y),toZ(y));g.add(grp);return grp;};
 // haies basses + bordures de fleurs autour de la place
 const cols=[0xff5a7a,0xffd95e,0x2ee6a8,0xc792ff,0xff8a3c,0x4dd8ff];
 for(let i=0;i<16;i++){const a=i/16*6.28;
   const x=545+Math.cos(a)*292,y=1095+Math.sin(a)*232;
   if(Math.hypot(x-645,y-935)<130||Math.hypot(x-450,y-1005)<105)continue;
   const h=new THREE.Group();at(h,x,y);
   const bush=M(new THREE.IcosahedronGeometry(0.52,1),MAT(i%2?0x1e9e57:0x27b563,0.92),0,0.3,0,h);
   bush.scale.set(1.3,0.62,1);
   for(let f=0;f<4;f++)sph(0.12,cols[(i+f)%6],Math.cos(f*2.4)*0.45,0.58,Math.sin(f*2.4)*0.34,h);
 }
 // torches de la place (flammes émissives)
 [[330,1095],[760,1095],[545,905],[545,1290]].forEach(p=>{
   const tr=new THREE.Group();at(tr,p[0],p[1]);
   cyl(0.09,0.13,2.2,0x5b3a17,0,1.1,0,tr,7);
   cyl(0.34,0.2,0.42,0x8d6a52,0,2.35,0,tr,9);
   const fl=cone(0.34,1.05,0xffa63c,0,3.05,0,tr,8);
   fl.material=new THREE.MeshStandardMaterial({color:0xffa63c,emissive:0xff6a00,emissiveIntensity:2.4,roughness:0.5});
   const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.soft,color:0xff9a3c,transparent:true,opacity:0.5,depthWrite:false,blending:THREE.AdditiveBlending}));
   glow.scale.set(3.6,3.6,1);glow.position.y=3.05;tr.add(glow);
 });
 // parasols + serviettes sur la plage ouest
 [[255,1120,0xe84393],[300,1215,0x2b9fd8],[225,975,0xffd95e]].forEach(p=>{
   const um=new THREE.Group();at(um,p[0],p[1]);um.rotation.y=p[0]%3;
   cyl(0.05,0.05,2.3,0xf7f1e3,0,1.15,0,um,6);
   const top=cone(1.65,0.62,p[2],0,2.45,0,um,10);
   top.material=new THREE.MeshStandardMaterial({map:TEX.stripes("#ffffff","#"+p[2].toString(16).padStart(6,"0")),roughness:0.85});
   bx(1.5,0.07,0.85,p[2],0.9,0.1,0.7,um);
   sph(0.34,0xffffff,-0.8,0.34,0.9,um);
 });
 // caisses, tonneaux, sacs près du marché et du port
 [[700,1240],[815,1080],[285,1085],[620,880]].forEach((p,i)=>{
   const c=new THREE.Group();at(c,p[0],p[1]);c.rotation.y=i*0.8;
   crate(c,0,0,0,1.05,0.3);crate(c,0.12,0.8,0.08,0.85,-0.25);
   barrel(c,1.05,0,0.45,0.95);barrel(c,-1.0,0,0.5,0.85);
   sph(0.42,0xc9a05e,0.55,0.36,-0.75,c,1,0.85,1);
 });
 // cascade de la côte ouest, comme sur l'aperçu
 const wf=new THREE.Group();at(wf,238,868);wf.scale.setScalar(2.05);
 [[-1.6,0,1.5],[1.6,-0.4,1.3],[0,-1.2,1.9],[-0.8,1.1,0.95],[1.1,1.0,0.85]].forEach(rk=>{
   const rock=M(new THREE.DodecahedronGeometry(rk[2],0),MAT(0x7d8791,0.95),rk[0],rk[2]*0.55,rk[1],wf);
   rock.rotation.set(rk[0],rk[1]*2,0);rock.scale.y=1.25;});
 const fall=new THREE.Mesh(new THREE.PlaneGeometry(2.1,5.2,1,6),fallsMat);
 fall.position.set(0,2.5,0.85);fall.rotation.x=0.14;wf.add(fall);
 const foam2=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.soft,color:0xeafcff,transparent:true,opacity:0.85,depthWrite:false}));
 foam2.scale.set(4.2,1.8,1);foam2.position.set(0,0.55,1.6);wf.add(foam2);
 mergeStatic(g,new Set([foam2]));
}

/* détails premium façon ville de stratégie : lanternes, clôtures bois,
   jardinières fleuries, statues dorées, port habité (fusionnés, légers) */
function buildPremiumDetail(){
 const root=new THREE.Group();scene.add(root);
 const at=(grp,x,y)=>{grp.position.set(toX(x),terrainHeight(x,y),toZ(y));root.add(grp);return grp;};
 const glows=[];
 [[318,1018],[772,1018],[318,1248],[772,1248],[545,872],[880,930],[255,1085]].forEach(pt=>{
   const g=new THREE.Group();at(g,pt[0],pt[1]);addLantern(g,0,0,0,glows);});
 // clôtures en bois le long de l'allée du château et de la plage
 function fence(x0,y0,x1,y1){
   const len=Math.hypot(x1-x0,y1-y0),n=Math.max(2,Math.round(len/46));
   for(let i=0;i<=n;i++){const t=i/n,x=lerp(x0,x1,t),y=lerp(y0,y1,t);
     const g=new THREE.Group();at(g,x,y);
     const post=cyl(0.09,0.11,1.25,0x6b4226,0,0.62,0,g,7);
     post.material=texMat(TEX.wood,0xffffff);
     sph(0.13,0xffd95e,0,1.32,0,g).material=MAT(0xffd95e,0.3,0.85);
     if(i<n){const mx=lerp(x0,x1,(i+0.5)/n),my=lerp(y0,y1,(i+0.5)/n);
       const rail=new THREE.Group();at(rail,mx,my);
       rail.rotation.y=-Math.atan2(y1-y0,x1-x0);
       const seg=len/n/20;
       [0.95,0.55].forEach(hh=>{const r=bx(seg,0.11,0.09,0x8a5a2b,0,hh,0,rail);
         r.material=texMat(TEX.wood,0xffffff);});}}
 }
 fence(688,1032,858,824);fence(716,1068,886,860);
 fence(268,1160,352,1308);fence(812,1338,968,1248);
 // jardinières fleuries en pierre autour de la place
 [[392,1152],[698,1152],[392,1038],[698,1038],[545,1218]].forEach((pt,i)=>{
   const g=new THREE.Group();at(g,pt[0],pt[1]);g.rotation.y=i*0.7;
   const box=bx(2.5,0.62,1.05,0x9aa6b0,0,0.31,0,g);box.material=texMat(TEX.stone,0xffffff);
   const bush=M(new THREE.IcosahedronGeometry(0.95,1),MAT(0x1e8a4c,0.92),0,0.82,0,g);
   bush.scale.set(1.35,0.55,0.62);
   for(let f=0;f<9;f++)sph(0.16,[0xff6ec7,0xffd95e,0xff8a6b,0xc792ff][f%4],
     -1.0+f*0.25,1.12+((f*37)%3)*0.12,(f%2?0.28:-0.28),g);});
 // statues de lion dorées à l'entrée de la place
 [[438,1218,0.5],[652,1218,-0.5]].forEach(pt=>{
   const g=new THREE.Group();at(g,pt[0],pt[1]);g.rotation.y=pt[2];g.scale.setScalar(1.15);
   const ped=cyl(0.85,1.05,1.0,0x9aa6b0,0,0.5,0,g,10);ped.material=texMat(TEX.stone,0xffffff);
   const gold=MAT(0xe8b84b,0.32,0.85);
   const body=sph(0.62,0xe8b84b,0,1.55,-0.1,g,0.95,1.05,1.25);body.material=gold;
   const mane=M(new THREE.TorusGeometry(0.52,0.24,9,18),gold,0,2.25,0.42,g);
   const head=sph(0.44,0xf2c14e,0,2.25,0.5,g);head.material=gold;
   [-1,1].forEach(sd=>{sph(0.14,0xe8b84b,sd*0.34,2.62,0.42,g).material=gold;
     const leg=cyl(0.15,0.18,0.85,0xe8b84b,sd*0.34,1.35,0.42,g,8);leg.material=gold;
     sph(0.2,0xe8b84b,sd*0.34,0.98,0.58,g).material=gold;});
   const tail=M(new THREE.TorusGeometry(0.5,0.09,7,14,Math.PI*1.2),gold,0,1.6,-0.72,g);
   tail.rotation.set(0.4,0,2.4);});
 // port habité : caisses, tonneaux, filets, bouées
 [[252,1002],[292,1098],[228,1148]].forEach((pt,i)=>{
   const g=new THREE.Group();at(g,pt[0],pt[1]);g.rotation.y=i*0.9;
   crate(g,0,0,0,1.0,0.3);crate(g,0.1,0.74,0.05,0.82,-0.2);
   barrel(g,1.0,0,0.4,0.95);barrel(g,-0.95,0,0.45,0.85);
   const buoy=M(new THREE.TorusGeometry(0.42,0.15,8,18),
     new THREE.MeshStandardMaterial({map:TEX.stripes("#ffffff","#e84393"),roughness:0.7}),
     0.55,0.5,-0.7,g);buoy.rotation.x=0.5;});
 // rochers moussus de la côte et de la jungle
 [[238,928,1.3],[318,782,1.0],[1052,842,1.2],[1120,520,1.4],[902,318,1.1]].forEach(rk=>{
   const g=new THREE.Group();at(g,rk[0],rk[1]);
   const rock=M(new THREE.DodecahedronGeometry(rk[2],0),MAT(0x7d8791,0.95),0,rk[2]*0.5,0,g);
   rock.rotation.set(rk[0]%3,rk[1]%4,0);rock.scale.y=0.82;
   const moss=M(new THREE.IcosahedronGeometry(rk[2]*0.72,1),MAT(0x2e9e57,0.94),0,rk[2]*0.92,0,g);
   moss.scale.y=0.38;});
 const keep=new Set(glows);
 mergeStatic(root,keep);
 root.userData.glows=glows;
 return root;
}

function buildAmbient(){
 const N=260,pos=new Float32Array(N*3);
 for(let i=0;i<N;i++){pos[i*3]=(Math.random()-.5)*90;pos[i*3+1]=1+Math.random()*7;pos[i*3+2]=(Math.random()-.5)*90;}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(pos,3));
 ambientPts=new THREE.Points(g,new THREE.PointsMaterial({size:0.34,map:TEX.soft,transparent:true,
   opacity:0.75,color:0xffc7e3,depthWrite:false,blending:THREE.AdditiveBlending}));
 ambientPts.frustumCulled=false;scene.add(ambientPts);
 const RN=700,rpos=new Float32Array(RN*3);
 for(let i=0;i<RN;i++){rpos[i*3]=(Math.random()-.5)*110;rpos[i*3+1]=Math.random()*34;rpos[i*3+2]=(Math.random()-.5)*110;}
 const rg=new THREE.BufferGeometry();rg.setAttribute("position",new THREE.BufferAttribute(rpos,3));
 rainPts=new THREE.Points(rg,new THREE.PointsMaterial({size:0.22,map:TEX.soft,transparent:true,
   opacity:0.55,color:0xbfe4ff,depthWrite:false}));
 rainPts.frustumCulled=false;rainPts.visible=false;scene.add(rainPts);
}


function buildPavedGround(){
 const cobbleMat=new THREE.MeshStandardMaterial({map:TEX.cobble,roughness:0.94,
   polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const plazaMat=new THREE.MeshStandardMaterial({map:TEX.cobblePlaza,roughness:0.94,
   polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const plaza=new THREE.Mesh(new THREE.CircleGeometry(13.2,44),plazaMat);
 plaza.rotation.x=-Math.PI/2;plaza.scale.set(1,0.84,1);
 plaza.position.set(toX(545),terrainHeight(545,1095)+0.07,toZ(1095));
 plaza.receiveShadow=true;scene.add(plaza);
 const rim=new THREE.Mesh(new THREE.RingGeometry(13.2,13.75,44),
   new THREE.MeshStandardMaterial({color:0xbfa87e,roughness:0.9,polygonOffset:true,polygonOffsetFactor:-2}));
 rim.rotation.x=-Math.PI/2;rim.scale.set(1,0.84,1);
 rim.position.copy(plaza.position);rim.position.y+=0.012;rim.receiveShadow=true;scene.add(rim);
 function ribbon(pts,width,maxX){
   const pos=[],uv=[],idx=[];let dist=0,prev=null,count=0;
   for(let i=0;i<pts.length;i++){
     const p=pts[i];if(p[0]>maxX)break;
     const q=pts[Math.min(i+1,pts.length-1)],o=pts[Math.max(i-1,0)];
     let tx=q[0]-o[0],ty=q[1]-o[1];const L=Math.hypot(tx,ty)||1;tx/=L;ty/=L;
     if(prev)dist+=Math.hypot(p[0]-prev[0],p[1]-prev[1]);prev=p;
     const hw=width*10;
     [[p[0]-ty*hw,p[1]+tx*hw,0],[p[0]+ty*hw,p[1]-tx*hw,1]].forEach(v=>{
       pos.push(toX(v[0]),terrainHeight(v[0],v[1])+0.06,toZ(v[1]));
       uv.push(v[2],dist/70);});
     if(count>0){const a=(count-1)*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}
     count++;
   }
   const geo=new THREE.BufferGeometry();
   geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
   geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
   geo.setIndex(idx);geo.computeVertexNormals();
   const mesh=new THREE.Mesh(geo,cobbleMat);mesh.receiveShadow=true;scene.add(mesh);
 }
 ribbon(PATH1,3.5,1080);
 ribbon(PATH2,3.1,960);
}
function buildLandmarks(){
 const at=(grp,x,y)=>{grp.position.set(toX(x),terrainHeight(x,y),toZ(y));scene.add(grp);return grp;};
 // fontaine de la place du village
 const f=new THREE.Group();at(f,560,1105);f.scale.setScalar(1.38);
 cyl(2.0,2.25,0.55,0x9aa6b0,0,0.28,0,f,18).material=texMat(TEX.stone,0xffffff);
 const water=cyl(1.8,1.8,0.16,0x35c4e8,0,0.58,0,f,18);
 water.material=new THREE.MeshStandardMaterial({color:0x35c4e8,transparent:true,opacity:0.88,roughness:0.12,emissive:0x0a4a66,emissiveIntensity:0.4});
 cyl(0.3,0.45,1.5,0x8d979e,0,1.25,0,f,10);
 cyl(0.95,0.6,0.32,0x9aa6b0,0,2.1,0,f,14);
 sph(0.44,0xffd95e,0,2.62,0,f).material=MAT(0xffd95e,0.28,0.9);
 for(let i=0;i<6;i++){const a=i/6*6.28;
   const jet=cyl(0.045,0.07,1.5,0xbfefff,Math.cos(a)*0.85,1.65,Math.sin(a)*0.85,f,5);
   jet.rotation.set(Math.sin(a)*0.65,0,-Math.cos(a)*0.65);
   jet.material=new THREE.MeshBasicMaterial({color:0xbfefff,transparent:true,opacity:0.75});
   decorAnim.jets.push(jet);}
 for(let i=0;i<14;i++){const a=i/14*6.28;
   sph(0.3,0xaab4bc,Math.cos(a)*2.18,0.62,Math.sin(a)*2.18,f,1,0.72,1)
     .material=texMat(TEX.stone,0xffffff);}
 // phare sur la côte ouest
 const lh=new THREE.Group();at(lh,148,742);lh.scale.setScalar(1.5);
 cyl(1.5,1.9,1.0,0x7d8791,0,0.5,0,lh,10).material=texMat(TEX.stone,0xffffff);
 for(let i=0;i<4;i++){const seg=cyl(0.95-i*0.09,1.05-i*0.09,1.7,i%2?0xc94f2e:0xf7f1e3,0,1.8+i*1.7,0,lh,14);seg.material=texMat(TEX.stone,i%2?0xe8a58a:0xffffff);}
 cyl(0.85,0.85,0.9,0x2b3a4a,0,8.9,0,lh,10);
 const lamp=sph(0.52,0xffe9a8,0,8.9,0,lh);
 lamp.material=new THREE.MeshStandardMaterial({color:0xffe9a8,emissive:0xffc95e,emissiveIntensity:1.8,roughness:0.3});
 cone(1.05,1.0,0x0da678,0,9.85,0,lh,10);
 // cristal violet de la jungle
 const cr=new THREE.Group();at(cr,985,430);
 [[0,2.6,0.62,0],[0.85,1.7,0.42,0.35],[-0.8,1.35,0.36,-0.4],[0.35,1.0,0.3,0.2]].forEach(c=>{
   const cry=cone(c[2],c[1],0x9a5fe0,c[0],c[1]/2,c[0]*0.4,cr,6);
   cry.material=new THREE.MeshStandardMaterial({color:0xa86fe8,emissive:0x6a2fb8,emissiveIntensity:0.95,roughness:0.25,flatShading:true});
   cry.rotation.z=c[3];});
 sph(0.5,0x7d8791,0,0.25,0,cr,1.4,0.6,1.2);
 // ponton + bateaux sur la plage ouest
 const dock=new THREE.Group();at(dock,188,1148);dock.rotation.y=0.5;dock.scale.setScalar(1.9);
 const planks=bx(1.9,0.22,7.5,0x8a5a2b,0,0.75,-2.6,dock);
 planks.material=texMat(TEX.wood,0xffffff);
 [[-0.8,0.6],[0.8,0.6],[-0.8,-5.6],[0.8,-5.6]].forEach(p=>cyl(0.13,0.15,1.9,0x6b4226,p[0],0,p[1],dock,7));
 [[-2.6,-4.6,0.4,0x8a5fd0],[2.7,-6.2,-0.3,0xe84393],[1.8,-1.4,0.9,0x0da678]].forEach(b=>{
   const boat=new THREE.Group();boat.position.set(b[0],0.05,b[1]);boat.rotation.y=b[2];dock.add(boat);
   const hull=M(cylGeo(0.85,0.4,3.2,8),texMat(TEX.wood,0xb87a4a),0,0.42,0,boat);
   hull.rotation.x=Math.PI/2;hull.scale.set(1,1,0.72);
   bx(1.35,0.2,2.8,0xe8c9a0,0,0.88,0,boat);
   cyl(0.06,0.06,3.0,0x6b4226,0,2.3,0,boat,7);
   const sail=M(sailGeo(1.7,2.25),
     new THREE.MeshStandardMaterial({map:TEX.stripes("#ffffff","#"+b[3].toString(16).padStart(6,"0")),side:THREE.DoubleSide,roughness:0.9}),
     0.08,2.45,0,boat);
 });

 // voiliers qui naviguent vraiment autour de l'île
 [[0x8a5fd0,0,1],[0xe84393,2.4,-1],[0x0da678,4.4,1]].forEach(cfg=>{
   const boat=new THREE.Group();boat.scale.setScalar(1.5);scene.add(boat);
   const hull=M(cylGeo(0.9,0.42,3.6,8),texMat(TEX.wood,0xb87a4a),0,0.42,0,boat);
   hull.rotation.x=Math.PI/2;hull.scale.set(1,1,0.72);
   bx(1.45,0.2,3.1,0xe8c9a0,0,0.9,0,boat);
   cyl(0.06,0.06,3.4,0x6b4226,0,2.5,0,boat,7);
   const sail=M(sailGeo(1.95,2.65),
     new THREE.MeshStandardMaterial({map:TEX.stripes("#ffffff","#"+cfg[0].toString(16).padStart(6,"0")),side:THREE.DoubleSide,roughness:0.85}),
     0.08,2.65,0,boat);
   sph(0.3,0xffd95e,0,1.15,1.25,boat);
   decorAnim.sailors.push({grp:boat,ph:cfg[1],dir:cfg[2]});
 });
 const cr2=new THREE.Group();at(cr2,865,905);cr2.scale.setScalar(0.8);
 [[0,2.6,0.62,0],[0.85,1.7,0.42,0.35],[-0.8,1.35,0.36,-0.4]].forEach(c=>{
   const cry=cone(c[2],c[1],0x9a5fe0,c[0],c[1]/2,c[0]*0.4,cr2,6);
   cry.material=new THREE.MeshStandardMaterial({color:0xa86fe8,emissive:0x6a2fb8,emissiveIntensity:0.95,roughness:0.25,flatShading:true});
   cry.rotation.z=c[3];});
 mergeStatic(cr2,new Set());
 // décoration de la place : massifs fleuris, haies, lanternes, caisses
 const plaza=new THREE.Group();scene.add(plaza);
 const pAt=(grp,x,y)=>{grp.position.set(toX(x),terrainHeight(x,y),toZ(y));plaza.add(grp);return grp;};
 [[380,1190],[725,1215],[795,1015],[340,970],[665,855],[435,1285]].forEach((p,i)=>{
   const bed=new THREE.Group();pAt(bed,p[0],p[1]);
   cyl(1.5,1.65,0.4,0x7d5230,0,0.2,0,bed,12);
   const bush=M(new THREE.IcosahedronGeometry(0.85,1),MAT(0x1e8a4c,0.92),0,0.55,0,bed);
   bush.scale.y=0.55;
   for(let f=0;f<10;f++){const a=f/10*6.28;
     sph(0.17,[0xff6ec7,0xffd95e,0xff8a6b,0xc792ff][f%4],
       Math.cos(a)*1.05,1.12+((f*37)%3)*0.14,Math.sin(a)*1.05,bed);}
 });
 [[405,1245],[735,1125],[360,1045]].forEach(p=>{
   const g=new THREE.Group();pAt(g,p[0],p[1]);
   crate(g,0,0,0,1.05,0.3);crate(g,0.15,0.78,0.1,0.85,-0.2);barrel(g,1.05,0,0.45,0.95);
 });
 const lampGlows=[];
 [[330,1125],[755,1165],[560,925],[845,1085],[475,1275]].forEach(p=>{
   const g=new THREE.Group();pAt(g,p[0],p[1]);
   addLantern(g,0,0,0,lampGlows);
 });
 [[855,1275,0.2,"#7a5aa8","#f6eefc"]].forEach(st=>{
   const stall=new THREE.Group();pAt(stall,st[0],st[1]);stall.rotation.y=st[2];
   [-1.15,1.15].forEach(x=>{cyl(0.06,0.06,2.5,0x6b4226,x,1.25,0.75,stall,6);
     cyl(0.06,0.06,2.9,0x6b4226,x,1.45,-0.75,stall,6);});
   const awn=M(boxGeo(3.0,0.12,2.1),
     new THREE.MeshStandardMaterial({map:TEX.stripes(st[3],st[4]),roughness:0.85}),0,2.85,0,stall);
   awn.rotation.x=0.24;
   bx(2.7,0.8,1.5,0x8a5a2b,0,0.75,0.25,stall).material=texMat(TEX.wood,0xffffff);
   const cols=[0xff8a3c,0xffd95e,0xff5a3c,0x7ed957,0xc792ff,0xff6ec7];
   for(let i=0;i<12;i++)sph(0.21,cols[i%6],-1.05+(i%4)*0.7,1.32+Math.floor(i/4)*0.3,0.05+(i%2)*0.55,stall);
   crate(stall,-1.55,0,0.95,0.9,0.3);barrel(stall,1.6,0,0.9,0.9);
 });
 for(let i=0;i<90;i++){
   const a=i*2.399,r=13.8+((i*53)%7)*1.35;
   const x=545+Math.cos(a)*r*20,y=1095+Math.sin(a)*r*16.5;
   if(Math.hypot(x-645,y-935)<105||Math.hypot(x-450,y-1005)<85)continue;
   const g=new THREE.Group();pAt(g,x,y);
   if(i%3===0){sph(0.20,[0xff6ec7,0xffd95e,0xff8a6b,0xc792ff,0xffffff][i%5],0,0.34,0,g);
     cyl(0.035,0.045,0.36,0x1e8a4c,0,0.16,0,g,5);}
   else{const tuft=cone(0.30,0.72,i%2?0x2e9e57:0x57b93c,0,0.34,0,g,5);tuft.scale.z=0.7;}
 }
 mergeStatic(plaza,new Set(lampGlows));
 plaza.userData.glows=lampGlows;
 buildLandmarks._plaza=plaza;
 mergeStatic(f,new Set(decorAnim.jets));mergeStatic(lh,new Set());mergeStatic(cr,new Set());mergeStatic(dock,new Set());
 // mâts à bannières violettes DT autour de la place
 [[365,1175],[745,1205],[805,925],[425,935]].forEach(p=>{
   const pole=new THREE.Group();at(pole,p[0],p[1]);
   cyl(0.07,0.09,4.6,0x5b3a17,0,2.3,0,pole,7);
   const ban=bx(0.95,1.9,0.07,0x6a3fa0,0.52,3.45,0,pole);
   const emb=signMesh("🌴 DT",0.85,0.6,"#4a2a7a");emb.position.set(0.52,3.75,0.07);pole.add(emb);
   sph(0.12,0xffd95e,0,4.72,0,pole).material=MAT(0xffd95e,0.3,0.85);
 });
}


/* ===== GRAND VILLAGE façon aperçu : château à bannières DT en haut à droite,
   maisons détaillées au centre, marché à étals, remparts crénelés ===== */
function decorHouse(parent,x,y,sc,roofCol,thatch,ry,signTxt){
 const g=new THREE.Group();
 g.position.set(toX(x),terrainHeight(x,y),toZ(y));g.rotation.y=ry||0;g.scale.setScalar(sc);
 parent.add(g);
 const W=4.6,D=4.0,H=2.9;
 const plat=cyl(3.1,3.35,0.34,0x9aa6b0,0,0.17,0,g,10);plat.material=texMat(TEX.stone,0xffffff);
 const walls=M(rboxGeo(W,H,D),texMat(TEX.facade,0xffffff),0,0.34+H/2,0,g);
 // étage en encorbellement
 const up=M(rboxGeo(W*0.82,1.55,D*0.84),texMat(TEX.facade,0xffe9c4),0,0.34+H+0.78,-0.12,g);
 roofPyramid(g,W+1.35,2.25,D+1.3,roofCol,0,0.34+H+1.55+1.12,-0.12,thatch);
 // lucarne
 bx(0.95,0.95,0.8,0xf7e3b8,0,0.34+H+2.15,D/2-0.28,g).material=texMat(TEX.facade,0xffffff);
 roofPyramid(g,1.35,0.8,1.15,roofCol,0,0.34+H+2.95,D/2-0.28,thatch);
 addWindow(g,0,0.34+H+2.2,D/2+0.14,0.5,0.62);
 addDoor(g,-0.85,1.36,D/2+0.07,1.05,2.05);
 addWindow(g,1.25,2.0,D/2+0.07,0.72,0.85);
 addWindow(g,-1.55,0.34+H+0.85,D*0.42+0.02,0.58,0.7);
 addWindow(g,1.55,0.34+H+0.85,D*0.42+0.02,0.58,0.7);
 addWindow(g,W/2+0.07,2.0,0,0.62,0.75,Math.PI/2);
 addWindow(g,-W/2-0.07,2.0,0,0.62,0.75,-Math.PI/2);
 // auvent rayé + étal
 const awn=M(boxGeo(3.4,0.12,1.7),
   new THREE.MeshStandardMaterial({map:TEX.stripes("#7a5aa8","#f6eefc"),roughness:0.85}),
   0.55,2.95,D/2+0.85,g);
 awn.rotation.x=0.34;
 [-0.95,2.05].forEach(xx=>cyl(0.06,0.06,2.45,0x6b4226,xx,1.55,D/2+1.5,g,6));
 bx(2.9,0.78,1.15,0x8a5a2b,0.55,0.72,D/2+0.95,g).material=texMat(TEX.wood,0xffffff);
 const cols=[0xff8a3c,0xffd95e,0xff5a3c,0x7ed957,0xc792ff,0xff6ec7];
 for(let i=0;i<12;i++)sph(0.22,cols[i%6],-0.55+(i%4)*0.72,1.3+Math.floor(i/4)*0.3,
   D/2+0.72+(i%2)*0.5,g);
 // cheminée, fleurs, caisses, palmier
 bx(0.66,1.7,0.66,0x8d6a52,W/2-0.85,0.34+H+2.0,-D/4,g).material=texMat(TEX.stone,0xc9a58a);
 bx(0.88,0.26,0.88,0x6b4a35,W/2-0.85,0.34+H+2.92,-D/4,g);
 crate(g,-W/2+0.35,0.3,D/2+0.85,0.9,0.3);barrel(g,W/2-0.3,0.3,D/2+0.9,0.95);
 for(let i=0;i<7;i++)sph(0.17,cols[i%6],-W/2+0.5+i*0.68,0.52,D/2+0.62,g);
 if(signTxt){const sg=signMesh(signTxt,2.3,0.58,"#4a2a7a");
   sg.position.set(0,0.34+H+0.12,D/2+0.16);g.add(sg);}
 return g;
}
function buildGrandVillage(){
 const root=new THREE.Group();scene.add(root);
 const at=(grp,x,y)=>{grp.position.set(toX(x),terrainHeight(x,y),toZ(y));root.add(grp);return grp;};
 const stoneMat=texMat(TEX.stone,0xffffff);
 const bannerMat=new THREE.MeshStandardMaterial({map:TEX.banner,roughness:0.85,side:THREE.DoubleSide});
 function banner(p,x,y,z,w,h){
   const b=M(new THREE.PlaneGeometry(w,h,1,4),bannerMat,x,y,z,p);
   b.castShadow=true;decorAnim.flags.push(b);return b;
 }
 function torch(p,x,y,z){
   cyl(0.09,0.13,2.3,0x5b3a17,x,y+1.15,z,p,7);
   cyl(0.36,0.22,0.44,0x8d6a52,x,y+2.5,z,p,9);
   const fl=cone(0.36,1.1,0xffa63c,x,y+3.25,z,p,8);
   fl.material=new THREE.MeshStandardMaterial({color:0xffa63c,emissive:0xff6a00,
     emissiveIntensity:2.4,roughness:0.5});
   decorAnim.flames.push(fl);
   const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.soft,color:0xff9a3c,
     transparent:true,opacity:0.5,depthWrite:false,blending:THREE.AdditiveBlending}));
   glow.scale.set(3.8,3.8,1);glow.position.set(x,y+3.25,z);p.add(glow);
 }
 function crenellations(p,w,y,z,n,alongX){
   for(let i=0;i<n;i++){const t=n===1?0:(i/(n-1)-0.5)*w;
     bx(alongX?0.62:0.5,0.72,alongX?0.5:0.62,0xaab4bc,
       alongX?t:0,y,alongX?z:t,p).material=stoneMat;}
 }
 function tower(p,x,z,r,h,roofCol){
   const tw=cyl(r,r*1.16,h,0x9aa6b0,x,h/2,z,p,14);tw.material=stoneMat;
   cyl(r*1.22,r*1.22,0.5,0x7d8791,x,h+0.22,z,p,14).material=stoneMat;
   for(let i=0;i<9;i++){const a=i/9*6.28;
     bx(0.5,0.66,0.36,0xaab4bc,x+Math.cos(a)*r*1.08,h+0.78,z+Math.sin(a)*r*1.08,p)
       .rotation.y=-a;}
   if(roofCol){
     cone(r*1.28,r*1.45,roofCol,x,h+1.05+r*0.72,z,p,14)
       .material=texMat(TEX.roof,new THREE.Color(roofCol).lerp(new THREE.Color(0xffffff),0.06).getHex());
     sph(0.2,0xffd95e,x,h+1.15+r*1.45,z,p).material=MAT(0xffd95e,0.28,0.9);
     const fl=addFlag(p,x,h+1.1+r*1.45,z,0xb63a2e,1.35,0.66);
     decorAnim.flags.push(fl.userData.flag);
   }
   addWindow(p,x,h*0.68,z+r*1.02,0.52,0.78);
   addWindow(p,x,h*0.4,z+r*1.08,0.44,0.64);
   return tw;
 }
 /* ---------- LE CHÂTEAU (haut droite, comme l'aperçu) ---------- */
 const castle=new THREE.Group();at(castle,918,712);castle.rotation.y=-0.07;
 castle.scale.setScalar(0.84);
 // terrasse pavée + soubassement
 const terr=cyl(10.6,12.2,4.2,0x9aa6b0,0,-1.35,0.6,castle,22);
 terr.material=stoneMat;terr.scale.z=0.78;
 const terrTop=cyl(10.7,10.7,0.34,0xd9c49a,0,0.72,0.6,castle,22);
 terrTop.material=texMat(TEX.cobblePlaza,0xffffff);terrTop.scale.z=0.78;
 // corps de logis principal
 const keepMesh=M(rboxGeo(11.5,6.4,6.6),stoneMat,0,3.9,-0.6,castle);
 bx(12.1,0.55,7.2,0x7d8791,0,7.35,-0.6,castle).material=stoneMat;
 crenellations(castle,11.2,8.0,2.75,13,true);
 crenellations(castle,11.2,8.0,-3.95,13,true);
 // toit violet central + tour maîtresse
 roofPyramid(castle,8.6,2.9,6.2,0x6a3fa0,0,9.05,-1.0,false);
 const master=cyl(1.85,2.15,8.6,0x9aa6b0,0,10.6,-1.0,castle,16);master.material=stoneMat;
 cyl(2.28,2.28,0.55,0x7d8791,0,15.1,-1.0,castle,16).material=stoneMat;
 cone(2.55,3.1,0x7a3fb8,0,16.9,-1.0,castle,16).material=texMat(TEX.roof,0x8a5fd0);
 sph(0.3,0xffd95e,0,18.65,-1.0,castle).material=MAT(0xffd95e,0.25,0.95);
 const mf=addFlag(castle,0,18.5,-1.0,0xffd95e,2.1,1.0);
 decorAnim.flags.push(mf.userData.flag);
 addWindow(castle,0,12.6,0.92,0.72,1.05);
 addWindow(castle,0,9.9,1.05,0.6,0.88);
 banner(castle,0,7.35,1.28,2.6,3.8);
 // tours d'angle à toits violets
 tower(castle,-6.1,2.4,1.75,9.6,null);
 tower(castle,6.1,2.4,1.75,9.6,null);
 tower(castle,-6.1,-3.6,1.55,8.2,0x6a3fa0);
 tower(castle,6.1,-3.6,1.55,8.2,0x6a3fa0);
 // façade : fenêtres, bannières DT, porte monumentale
 [-4.1,-2.05,2.05,4.1].forEach(x=>addWindow(castle,x,5.6,2.78,0.72,1.0));
 [-3.1,3.1].forEach(x=>{banner(castle,x,3.9,2.86,2.3,3.6);});
 const gateArch=M(new THREE.TorusGeometry(1.55,0.42,9,18,Math.PI),stoneMat,0,3.15,2.86,castle);
 bx(2.7,3.3,0.3,0x3a2410,0,1.95,2.78,castle);
 const gd1=bx(1.28,3.15,0.16,0x7a4a22,-0.66,1.9,2.96,castle);gd1.material=texMat(TEX.wood,0xffffff);
 const gd2=bx(1.28,3.15,0.16,0x7a4a22,0.66,1.9,2.96,castle);gd2.material=texMat(TEX.wood,0xffffff);
 [-0.66,0.66].forEach(x=>sph(0.13,0xffd95e,x*0.45,1.9,3.1,castle)
   .material=MAT(0xffd95e,0.3,0.9));
 const crest=signMesh("🌴 DT CRÉATION",3.6,0.8,"#263242");
 crest.position.set(0,6.95,2.92);castle.add(crest);
 torch(castle,-2.35,0.55,3.6);torch(castle,2.35,0.55,3.6);
 // remparts qui partent du château vers l'est et l'ouest
 function curtain(x0,z0,x1,z1){
   const len=Math.hypot(x1-x0,z1-z0),ang=Math.atan2(z1-z0,x1-x0);
   const seg=new THREE.Group();
   seg.position.set((x0+x1)/2,0,(z0+z1)/2);seg.rotation.y=-ang;castle.add(seg);
   const wall=M(rboxGeo(len,4.6,1.5),stoneMat,0,2.85,0,seg);
   bx(len+0.3,0.45,1.85,0x7d8791,0,5.35,0,seg).material=stoneMat;
   crenellations(seg,len-0.8,6.0,0.55,Math.max(3,Math.round(len/1.15)),true);
   crenellations(seg,len-0.8,6.0,-0.55,Math.max(3,Math.round(len/1.15)),true);
   const nb=Math.max(1,Math.round(len/4.2));
   for(let i=0;i<nb;i++){const t=(i+0.5)/nb-0.5;
     banner(seg,t*len,3.35,0.82,1.15,2.0);}
   return seg;
 }
 curtain(-6.1,2.4,-15.5,5.2);
 curtain(6.1,2.4,16.5,4.4);
 curtain(16.5,4.4,19.5,-3.5);
 tower(castle,-15.5,5.2,1.5,7.6,null);
 tower(castle,16.5,4.4,1.6,8.4,null);
 tower(castle,19.5,-3.5,1.45,7.2,null);
 // cristal violet près du rempart est, comme sur l'aperçu
 const crys=new THREE.Group();crys.position.set(12.6,0.4,7.6);castle.add(crys);
 [[0,3.4,0.8,0],[1.1,2.2,0.55,0.35],[-1.0,1.8,0.48,-0.4],[0.45,1.3,0.4,0.2]].forEach(c=>{
   const cry=cone(c[2],c[1],0x9a5fe0,c[0],c[1]/2,c[0]*0.4,crys,6);
   cry.material=new THREE.MeshStandardMaterial({color:0xa86fe8,emissive:0x6a2fb8,
     emissiveIntensity:1.05,roughness:0.22,flatShading:true});
   cry.rotation.z=c[3];});
 sph(0.65,0x7d8791,0,0.3,0,crys,1.5,0.6,1.25).material=stoneMat;
 /* ---------- maisons détaillées du centre ---------- */
 decorHouse(root,428,748,0.92,0xe07b24,true,0.10,"🏠 MAISON");
 decorHouse(root,592,688,0.86,0x1e8a8a,false,-0.07,"🎵 STUDIO");
 decorHouse(root,762,898,0.82,0xc94f2e,false,0.16,"🍍 ÉPICERIE");
 /* ---------- marché à étals (sud-est de la place) ---------- */
 [[852,1222,-0.28,"#d95d7a","#fff6ec"],[948,1148,0.18,"#ff8a3c","#fff8e7"]].forEach(st=>{
   const stall=new THREE.Group();at(stall,st[0],st[1]);stall.rotation.y=st[2];
   stall.scale.setScalar(1.12);
   [-1.35,1.35].forEach(x=>{cyl(0.07,0.07,2.7,0x6b4226,x,1.35,0.85,stall,6);
     cyl(0.07,0.07,3.15,0x6b4226,x,1.57,-0.85,stall,6);});
   const awn=M(boxGeo(3.6,0.13,2.5),
     new THREE.MeshStandardMaterial({map:TEX.stripes(st[3],st[4]),roughness:0.85}),
     0,3.08,0,stall);
   awn.rotation.x=0.26;
   for(let i=0;i<8;i++){const sc=sph(0.21,i%2?0xffffff:new THREE.Color(st[3]).getHex(),
     -1.58+i*0.45,2.72,1.24,stall);sc.scale.y=0.62;}
   bx(3.2,0.85,1.7,0x8a5a2b,0,0.8,0.3,stall).material=texMat(TEX.wood,0xffffff);
   const cols=[0xff8a3c,0xffd95e,0xff5a3c,0x7ed957,0xc792ff,0xff6ec7];
   for(let i=0;i<18;i++)sph(0.24,cols[i%6],-1.25+(i%5)*0.62,
     1.42+Math.floor(i/5)*0.34,0.05+(i%2)*0.62,stall);
   crate(stall,-1.95,0,1.1,1.0,0.3);crate(stall,-1.9,0.72,1.05,0.82,-0.2);
   barrel(stall,1.95,0,1.05,1.0);barrel(stall,2.5,0,0.55,0.85);
   const sg=signMesh("🏪 MARCHÉ",1.9,0.52,"#7a1f4d");
   sg.position.set(0,2.28,1.22);stall.add(sg);
 });
 /* ---------- allée pavée place -> château + torches ---------- */
 for(let i=0;i<7;i++){const t=i/6;
   const x=lerp(700,872,t),y=lerp(1010,800,t);
   const step=bx(4.6,0.22,2.6,0xd9c49a,0,0,0,root);
   step.material=texMat(TEX.cobble,0xffffff);
   step.position.set(toX(x),terrainHeight(x,y)+0.1,toZ(y));
   step.rotation.y=Math.atan2(210,172);}
 [[742,958],[806,878],[668,1048]].forEach(p=>{
   const tr=new THREE.Group();at(tr,p[0],p[1]);torch(tr,0,0,0);});
 const keepSet=new Set([...decorAnim.flags,...decorAnim.flames]);
 root.traverse(o=>{if(o.isSprite)keepSet.add(o);});
 mergeStatic(root,keepSet);
 return root;
}


/* ===== VILLE FORTIFIÉE COMPLÈTE façon captures de Johan =====
   Enceinte de pierre et bois tout autour de la ville, tours aux toits
   colorés, portes ouvertes vers le port / la jungle / la plage,
   rues pavées en grille, arbres colorés entre les bâtiments,
   maisons tropicales alignées et statue dorée près de la fontaine. */
function buildCityFortifications(){
 const root=new THREE.Group();scene.add(root);
 const stoneMat=texMat(TEX.stone,0xffffff);
 const woodMat=texMat(TEX.wood,0xffffff);
 const bannerMat=new THREE.MeshStandardMaterial({map:TEX.banner,roughness:0.85,side:THREE.DoubleSide});
 const roofCols=[0x1e8a8a,0x2e9e57,0x6a3fa0,0xc94f2e,0x2b7fd4,0xe07b24];
 const at=(grp,x,y)=>{grp.position.set(toX(x),terrainHeight(x,y),toZ(y));root.add(grp);return grp;};

 function cityTower(x,y,roofCol,scale){
   const g=new THREE.Group();at(g,x,y);g.scale.setScalar(scale||1);
   const base=cyl(1.25,1.45,1.7,0x9aa6b0,0,0.8,0,g,12);base.material=stoneMat;
   const body=cyl(1.08,1.22,3.0,0x8a5a2b,0,3.05,0,g,12);body.material=woodMat;
   cyl(1.36,1.36,0.36,0x6b4226,0,4.68,0,g,12).material=woodMat;
   for(let i=0;i<10;i++){const a=i/10*6.28;
     bx(0.4,0.52,0.3,0xaab4bc,Math.cos(a)*1.24,5.08,Math.sin(a)*1.24,g).rotation.y=-a;}
   cone(1.5,1.65,roofCol,0,6.05,0,g,12).material=texMat(TEX.roof,
     new THREE.Color(roofCol).lerp(new THREE.Color(0xffffff),0.05).getHex());
   sph(0.17,0xffd95e,0,6.98,0,g).material=MAT(0xffd95e,0.28,0.9);
   const fl=addFlag(g,0,6.85,0,0xb63a2e,1.15,0.56);
   decorAnim.flags.push(fl.userData.flag);
   addWindow(g,0,3.7,1.14,0.46,0.68);
   addWindow(g,0,3.7,-1.14,0.46,0.68,Math.PI);
   addWindow(g,1.14,2.5,0,0.42,0.6,Math.PI/2);
   const ban=M(new THREE.PlaneGeometry(0.8,1.4,1,3),bannerMat,0,2.5,1.26,g);
   ban.castShadow=true;decorAnim.flags.push(ban);
   return g;
 }
 function gateTorch(g,x,z){
   cyl(0.07,0.1,1.9,0x5b3a17,x,0.95,z,g,7);
   cyl(0.3,0.18,0.38,0x8d6a52,x,2.05,z,g,9);
   const fl=cone(0.3,0.95,0xffa63c,x,2.68,z,g,8);
   fl.material=new THREE.MeshStandardMaterial({color:0xffa63c,emissive:0xff6a00,emissiveIntensity:2.4,roughness:0.5});
   decorAnim.flames.push(fl);
   const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.soft,color:0xff9a3c,
     transparent:true,opacity:0.48,depthWrite:false,blending:THREE.AdditiveBlending}));
   glow.scale.set(3.2,3.2,1);glow.position.set(x,2.68,z);g.add(glow);
 }

 const perimeter=[[285,760],[430,650],[650,610],[900,600],[1045,690],[1080,900],
   [1010,1160],[880,1360],[650,1430],[420,1400],[285,1240],[250,980]];
 const gates=[
   {x:262,y:1085,tx:0.13,ty:0.99,label:"⚓ PORT"},
   {x:1072,y:900,tx:-0.13,ty:0.99,label:"🌴 JUNGLE"},
   {x:650,y:1422,tx:1,ty:0.08,label:"🏖 PLAGE"},
   {x:902,y:606,tx:1,ty:-0.04,label:"🏰 DISTRICT"}
 ];
 const nearGate=(x,y,r)=>gates.some(gt=>Math.hypot(x-gt.x,y-gt.y)<r);
 let segIndex=0;
 for(let i=0;i<perimeter.length;i++){
   const a=perimeter[i],b=perimeter[(i+1)%perimeter.length];
   const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
   const steps=Math.max(1,Math.round(len/78));
   const ang=Math.atan2(b[1]-a[1],b[0]-a[0]);
   for(let j=0;j<steps;j++){
     const t0=j/steps,t1=(j+1)/steps,tm=(t0+t1)/2;
     const mx=lerp(a[0],b[0],tm),my=lerp(a[1],b[1],tm);
     if(nearGate(mx,my,66))continue;
     const segLen=len/steps/20;
     const g=new THREE.Group();
     g.position.set(toX(mx),terrainHeight(mx,my)-0.18,toZ(my));
     g.rotation.y=-ang;root.add(g);
     const base=M(rboxGeo(segLen+0.12,1.05,1.6),stoneMat,0,0.48,0,g);
     const wall=M(rboxGeo(segLen+0.08,1.75,1.08),woodMat,0,1.82,0,g);
     bx(segLen+0.22,0.26,1.64,0x6b4226,0,2.8,0,g).material=woodMat;
     const merlons=Math.max(3,Math.round(segLen/0.92));
     for(let k=0;k<merlons;k++){
       const x=(k/(merlons-1)-0.5)*(segLen-0.55);
       bx(0.48,0.56,0.36,0xaab4bc,x,3.18,0.56,g).material=stoneMat;
       bx(0.48,0.56,0.36,0xaab4bc,x,3.18,-0.56,g).material=stoneMat;
     }
     [-segLen/2,segLen/2].forEach(x=>{
       const post=bx(0.32,3.0,1.36,0x5b3a17,x,1.68,0,g);post.material=woodMat;
       sph(0.15,0xffd95e,x,3.32,0,g).material=MAT(0xffd95e,0.3,0.85);
     });
     if(segIndex%4===1){
       const ban=M(new THREE.PlaneGeometry(0.95,1.55,1,3),bannerMat,0,1.85,-0.66,g);
       ban.rotation.y=Math.PI;ban.castShadow=true;decorAnim.flags.push(ban);
     }
     if(segIndex%5===2)gateTorch(g,0,0.55);
     segIndex++;
   }
 }
 perimeter.forEach((pt,i)=>{
   if(nearGate(pt[0],pt[1],92))return;
   cityTower(pt[0],pt[1],roofCols[i%roofCols.length],i%3===0?0.95:0.85);
 });
 gates.forEach((gt,i)=>{
   const tl=Math.hypot(gt.tx,gt.ty)||1,tx=gt.tx/tl,ty=gt.ty/tl;
   cityTower(gt.x-tx*62,gt.y-ty*62,roofCols[i%roofCols.length],0.95);
   cityTower(gt.x+tx*62,gt.y+ty*62,roofCols[(i+2)%roofCols.length],0.95);
   const g=new THREE.Group();at(g,gt.x,gt.y);g.rotation.y=-Math.atan2(ty,tx);
   bx(6.7,0.55,1.25,0x6b4226,0,5.55,0,g).material=woodMat;
   bx(6.9,0.34,1.55,0x9aa6b0,0,5.98,0,g).material=stoneMat;
   for(let k=-3;k<=3;k++)bx(0.52,0.62,0.42,0xaab4bc,k*0.92,6.45,-0.48,g).material=stoneMat;
   const sign=signMesh(gt.label,3.5,0.78,"#263242");
   sign.position.set(0,4.72,-0.78);sign.rotation.y=Math.PI;g.add(sign);
   [-1,1].forEach(side=>{
     const door=new THREE.Group();door.position.set(side*2.65,0,0);door.rotation.y=side*0.72;g.add(door);
     const panel=bx(2.55,3.9,0.22,0x7a4a22,-side*1.22,2.05,0,door);panel.material=woodMat;
     [0.75,2.05,3.35].forEach(yy=>bx(2.65,0.28,0.3,0x4a2f16,-side*1.22,yy,-0.08,door));
     sph(0.14,0xffd95e,-side*2.25,2.05,-0.24,door).material=MAT(0xffd95e,0.3,0.9);
   });
   gateTorch(g,-3.25,-1.15);gateTorch(g,3.25,-1.15);
 });

 /* rues pavées en grille, alignées sur les bâtiments */
 const avenueTex=TEX.cobble.clone();avenueTex.needsUpdate=true;avenueTex.repeat.set(2.2,1.15);
 const avenueMat=new THREE.MeshStandardMaterial({map:avenueTex,roughness:0.94,
   polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
 function avenue(x0,y0,x1,y1,width){
   const len=Math.hypot(x1-x0,y1-y0),steps=Math.max(1,Math.round(len/82));
   const ang=Math.atan2(y1-y0,x1-x0);
   for(let i=0;i<steps;i++){
     const tm=(i+0.5)/steps,mx=lerp(x0,x1,tm),my=lerp(y0,y1,tm);
     const g=new THREE.Group();
     g.position.set(toX(mx),terrainHeight(mx,my)+0.09,toZ(my));
     g.rotation.y=-ang;root.add(g);
     const road=M(new THREE.PlaneGeometry(len/steps/20+0.08,(width||48)/20),avenueMat,0,0,0,g);
     road.rotation.x=-Math.PI/2;road.castShadow=false;road.receiveShadow=true;
     [-1,1].forEach(side=>{
       const curb=bx(len/steps/20,0.16,0.22,0xbfa87e,0,0.05,side*((width||48)/40),g);
       curb.material=stoneMat;curb.castShadow=false;
     });
   }
 }
 avenue(545,700,545,1365,42);
 avenue(318,1095,1015,1095,44);
 avenue(360,760,360,1250,36);
 avenue(262,1085,545,1095,54);       // porte du port -> place
 avenue(750,935,1072,900,50);        // ville -> porte de la jungle
 avenue(650,1095,650,1422,54);       // place -> porte de la plage
 avenue(900,606,918,760,50);         // porte nord -> château

 /* arbres colorés entre les bâtiments, comme dans la ville de la capture */
 const treeCols=[0xc94f2e,0xe07b24,0x8a5fd0,0x1e8a8a,0x2e9e57,0xd95d7a];
 [[452,700],[835,700],[318,1175],[980,1175],[452,1335],[920,1335]].forEach((pt,i)=>{
   const g=new THREE.Group();at(g,pt[0],pt[1]);g.scale.setScalar(0.68+(i%3)*0.08);
   cyl(0.17,0.28,2.25,0x6b4226,0,1.05,0,g,8).material=woodMat;
   const col=treeCols[i%treeCols.length];
   const canopyMat=MAT(col,0.92,0,{flatShading:true});
   [[0,3.05,0,1.28],[-0.72,2.55,0.18,0.88],[0.74,2.62,-0.12,0.92],[0.08,3.72,-0.2,0.82]].forEach(c=>{
     const blob=M(new THREE.IcosahedronGeometry(c[3],1),canopyMat,c[0],c[1],c[2],g);
     blob.scale.y=0.82;
   });
   cyl(1.05,1.22,0.34,0x9aa6b0,0,0.17,0,g,12).material=stoneMat;
   for(let f=0;f<8;f++){const a=f/8*6.28;
     sph(0.14,treeCols[(i+f)%treeCols.length],Math.cos(a)*0.88,0.48,Math.sin(a)*0.88,g);}
 });

 /* maisons tropicales supplémentaires, alignées le long des rues */
 decorHouse(root,380,820,0.66,0xe07b24,true,0,"🏠 MAISON");
 decorHouse(root,470,1320,0.68,0xc94f2e,false,0,"🍍 ÉPICERIE");
 decorHouse(root,960,1010,0.64,0xe8b84b,true,0,"🏪 MARCHÉ");

 /* statue dorée du lion ailé, au nord de la fontaine de la place */
 const statue=new THREE.Group();at(statue,545,1018);statue.scale.setScalar(1.08);
 const gold=MAT(0xe8b84b,0.3,0.88);
 cyl(1.25,1.55,1.15,0x9aa6b0,0,0.58,0,statue,12).material=stoneMat;
 cyl(1.02,1.18,0.42,0xd9a441,0,1.36,0,statue,12).material=gold;
 const body=sph(0.78,0xe8b84b,0,2.35,-0.12,statue,0.95,1.05,1.3);body.material=gold;
 const mane=M(new THREE.TorusGeometry(0.66,0.3,10,20),gold,0,3.28,0.58,statue);
 const head=sph(0.55,0xf2c14e,0,3.28,0.68,statue);head.material=gold;
 [-1,1].forEach(side=>{
   sph(0.17,0xe8b84b,side*0.42,3.78,0.58,statue).material=gold;
   const leg=cyl(0.18,0.22,1.05,0xe8b84b,side*0.42,1.95,0.55,statue,8);leg.material=gold;
   sph(0.24,0xe8b84b,side*0.42,1.48,0.78,statue).material=gold;
   const wing=cone(0.72,2.5,0xf2c14e,side*1.05,3.25,-0.35,statue,7);
   wing.material=gold;wing.scale.set(0.38,1,0.9);wing.rotation.z=side*0.82;wing.rotation.y=side*0.25;
 });
 const tail=M(new THREE.TorusGeometry(0.62,0.1,7,16,Math.PI*1.25),gold,0,2.35,-0.95,statue);
 tail.rotation.set(0.35,0,2.35);
 sph(0.24,0x8a5fd0,0,4.25,0.45,statue).material=
   new THREE.MeshStandardMaterial({color:0xa86fe8,emissive:0x6a2fb8,emissiveIntensity:0.9,roughness:0.25});

 const keep=new Set([...decorAnim.flags,...decorAnim.flames]);
 root.traverse(o=>{if(o.isSprite)keep.add(o);});
 mergeStatic(root,keep);
 return root;
}

/* Fusion des pièces statiques par matériau : beaucoup moins d'appels de
   rendu, donc fluide même sur téléphone modeste. Les parties animées
   (bras, tête, drapeaux, hélices…) restent séparées. */
function mergeStatic(root,keep){
 keep=keep||new Set();
 root.updateMatrixWorld(true);
 const groups=new Map(),removals=[];
 root.traverse(o=>{
   if(!o.isMesh||keep.has(o))return;
   let anc=o.parent,blocked=false;
   while(anc&&anc!==root){if(keep.has(anc)){blocked=true;break;}anc=anc.parent;}
   if(blocked)return;
   let keyAnc=root,node=o.parent;
   while(node&&node!==root){
     if(node.userData&&node.userData.animPart){keyAnc=node;break;}
     node=node.parent;
   }
   const key=keyAnc.uuid+"|"+o.material.uuid;
   if(!groups.has(key))groups.set(key,{anc:keyAnc,mat:o.material,geos:[]});
   let geo=o.geometry.clone();
   if(geo.index)geo=geo.toNonIndexed();
   const m=new THREE.Matrix4().copy(keyAnc.matrixWorld).invert().multiply(o.matrixWorld);
   geo.applyMatrix4(m);
   groups.get(key).geos.push(geo);removals.push(o);
 });
 removals.forEach(o=>{if(o.parent)o.parent.remove(o);});
 groups.forEach(g=>{
   let merged=null;
   if(g.geos.length>1){
     try{merged=THREE.BufferGeometryUtils.mergeGeometries(g.geos,false);}catch(e){merged=null;}
   }
   const geos=merged?[merged]:g.geos;
   geos.forEach(geo=>{
     const mesh=new THREE.Mesh(geo,g.mat);
     if(!geo.boundingSphere)geo.computeBoundingSphere();
     mesh.castShadow=geo.boundingSphere&&geo.boundingSphere.radius>0.34;
     mesh.receiveShadow=true;
     g.anc.add(mesh);
   });
 });
}

/* ---------- bâtiments 3D détaillés ---------- */
const buildingMeshes=new Map(),unitMeshes=new Map(),nodeMeshes=new Map();
const dyingMeshes=[];
const windowMat=new THREE.MeshStandardMaterial({color:0xbfe8ff,roughness:0.25,metalness:0.1,
  emissive:0xffc95e,emissiveIntensity:0});
function addWindow(p,x,y,z,w,h,ry){
 const grp=new THREE.Group();grp.position.set(x,y,z);grp.rotation.y=ry||0;p.add(grp);
 bx((w||0.62)+0.14,(h||0.72)+0.14,0.09,0x5b3a17,0,0,0,grp);
 const glass=M(new THREE.PlaneGeometry(w||0.62,h||0.72),windowMat,0,0,0.055,grp);
 glass.castShadow=false;
 bx((w||0.62)+0.1,0.16,0.24,0x7a4a22,0,-(h||0.72)/2-0.12,0.1,grp);
 sph(0.13,0xff6ec7,0,-(h||0.72)/2-0.0,0.14,grp);
 return grp;
}
function addDoor(p,x,y,z,w,h,color){
 const grp=new THREE.Group();grp.position.set(x,y,z);p.add(grp);
 const door=M(rboxGeo(w,h,0.14),texMat(TEX.wood,color||0xffffff),0,0,0,grp);
 const arch=M(cylGeo(w/2,w/2,0.16,12),MAT(0x5b3a17,0.9),0,h/2,0,grp);
 arch.rotation.x=Math.PI/2;arch.scale.y=1;
 sph(0.09,0xffd95e,w*0.32,0,0.14,grp).material=MAT(0xffd95e,0.3,0.85);
 bx(w+0.5,0.22,0.7,0x9aa6b0,0,-h/2-0.08,0.24,grp);
 return grp;
}
function sailGeo(w,h){const sh=new THREE.Shape();
 sh.moveTo(0,-h/2);sh.lineTo(0,h/2);sh.quadraticCurveTo(w*0.72,h*0.18,w,-h/2+0.12);
 sh.quadraticCurveTo(w*0.45,-h/2-0.06,0,-h/2);
 const g=new THREE.ShapeGeometry(sh,6);
 const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/w,uv.getY(i)/h+0.5);
 return g;}
function addFlag(p,x,y,z,color,w,h){
 const grp=new THREE.Group();grp.position.set(x,y,z);p.add(grp);
 cyl(0.045,0.045,h+1.1,0x5b3a17,0,(h+1.1)/2-0.4,0,grp,6);
 sph(0.11,0xffd95e,0,h+0.78,0,grp).material=MAT(0xffd95e,0.3,0.85);
 const flag=M(new THREE.PlaneGeometry(w,h,6,1),
   new THREE.MeshStandardMaterial({color:new THREE.Color(color),roughness:0.85,side:THREE.DoubleSide}),
   w/2+0.05,h+0.42,0,grp);
 flag.castShadow=true;
 grp.userData.flag=flag;
 return grp;
}
function addLantern(p,x,y,z,glows){
 cyl(0.05,0.05,1.5,0x3a2a17,x,y+0.75,z,p,6);
 const lamp=bx(0.34,0.42,0.34,0xffc95e,x,y+1.62,z,p);
 lamp.material=new THREE.MeshStandardMaterial({color:0xffe2a0,emissive:0xffb84d,emissiveIntensity:0.25,roughness:0.4});
 cone(0.36,0.3,0x8a5a2b,x,y+1.98,z,p,4).rotation.y=Math.PI/4;
 const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.soft,color:0xffc95e,
   transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));
 glow.scale.set(3.4,3.4,1);glow.position.set(x,y+1.62,z);p.add(glow);
 if(glows)glows.push(glow);
 return glow;
}
function roofPyramid(p,w,h,d,color,x,y,z,thatch){
 const tint=new THREE.Color(color).lerp(new THREE.Color(0xffffff),0.04).getHex();
 const roof=M(coneGeo(1,h,4),thatch?texMat(TEX.thatch,0xffffff):texMat(TEX.roof,tint),x,y,z,p);
 const finial=sph(0.16,0xffd95e,x,y+h/2+0.10,z,p);finial.material=MAT(0xffd95e,0.28,0.9);
 const eave=M(new THREE.TorusGeometry(0.72,0.045,6,4),MAT(0xe8b84b,0.35,0.85),x,y-h/2+0.06,z,p);
 eave.rotation.x=Math.PI/2;eave.rotation.z=Math.PI/4;eave.scale.set(w*0.98,d*0.98,1);
 roof.rotation.y=Math.PI/4;roof.scale.set(w*0.74,1,d*0.74);
 bx(w*1.04,0.20,d*1.04,0x6b4226,x,y-h/2+0.05,z,p);
 sph(0.17,0xffd95e,x,y+h/2+0.08,z,p).material=MAT(0xffd95e,0.3,0.85);
 return roof;
}
function barrel(p,x,y,z,s){
 s=s||1;const b=cyl(0.34*s,0.34*s,0.78*s,0x8a5a2b,x,y+0.39*s,z,p,10);
 b.material=texMat(TEX.wood,0xffffff);
 [0.16,0.62].forEach(yy=>{const t=M(new THREE.TorusGeometry(0.35*s,0.035*s,6,14),MAT(0x444444,0.5,0.7),x,y+yy*s,z,p);
   t.rotation.x=Math.PI/2;});
 return b;
}
function crate(p,x,y,z,s,ry){
 const c=M(boxGeo(0.72*s,0.72*s,0.72*s),texMat(TEX.wood,0xe8c9a0),x,y+0.36*s,z,p);
 c.rotation.y=ry||0;return c;
}
function palmTree3D(p,x,y,z,s,lean){
 const grp=new THREE.Group();grp.position.set(x,y,z);grp.scale.setScalar(s||1);
 grp.rotation.z=lean||0;p.add(grp);
 const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),
   new THREE.Vector3(0.14,1.3,0),new THREE.Vector3(0.42,2.5,0),new THREE.Vector3(0.78,3.45,0)]);
 M(new THREE.TubeGeometry(curve,7,0.13,6,false),MAT(0x8a5a33,0.95),0,0,0,grp);
 const crown=new THREE.Group();crown.position.set(0.78,3.45,0);grp.add(crown);
 for(let i=0;i<11;i++){
   const a=i/11*6.28;
   const f=sph(1,i%2?0x1e9e57:0x27b563,Math.cos(a)*0.78,0.34,Math.sin(a)*0.78,crown,0.22,0.06,0.88);
   f.rotation.y=-a+Math.PI/2;f.rotateX(0.42+(i%3)*0.14);
   const tip=sph(1,i%2?0x27b563:0x1e9e57,Math.cos(a)*1.48,-0.05,Math.sin(a)*1.48,crown,0.17,0.05,0.72);
   tip.rotation.y=-a+Math.PI/2;tip.rotateX(0.8+(i%2)*0.16);
 }
 sph(0.21,0x6b4226,0.16,-0.2,0.1,crown);sph(0.19,0x8a5a2b,-0.2,-0.22,-0.08,crown);
 grp.userData.crown=crown;
 return grp;
}
function buildBuildingMesh(b){
 const grp=new THREE.Group();
 const anim={flags:[],glows:[],spinners:[],bobbers:[],flames:[]};
 grp.userData.anim=anim;
 const age=G?G.age:0,enemy=b.team==="enemy";
 const wallCol=enemy?0x8a7358:(age>=3?0xfff3cf:0xffe9c4);
 const trimCol=age>=3?0xffd95e:0x8a5a2b;
 const R=b.r*W2U;
 // plateforme
 const plat=cyl(R*1.18,R*1.3,0.34,b.type==="farm"?0x8a5a2b:0x9aa6b0,0,0.17,0,grp,10);
 plat.material=b.type==="farm"?texMat(TEX.wood,0xffffff):texMat(TEX.stone,0xffffff);
 if(age>=3&&b.team==="player"){
   const ring=M(new THREE.TorusGeometry(R*1.22,0.07,6,28),MAT(0xffd95e,0.3,0.85),0,0.36,0,grp);
   ring.rotation.x=Math.PI/2;
 }
 const sign=(txt,y,bg)=>{const s=signMesh(txt,Math.min(2.6,R*1.25),0.62,bg);
   s.position.set(0,y,R*0.86+0.06);grp.add(s);return s;};
 if(b.type==="wall"||b.type==="gate"){
   const stone=true,gold=age>=3;
   const body=M(rboxGeo(2.35,2.5,1.05),stone?texMat(TEX.stone,gold?0xffe9a8:0xffffff):texMat(TEX.wood,0xffffff),0,1.55,0,grp);
   bx(2.55,0.3,1.3,gold?0xc9920a:stone?0x7d8791:0x6b4226,0,2.92,0,grp);
   for(let i=-1;i<=1;i++)bx(0.52,0.62,1.15,gold?0xffd95e:stone?0xaab4bc:0xa9743f,i*0.82,3.35,0,grp);
   bx(0.34,2.7,1.3,gold?0xc9920a:0x6b4226,-1.22,1.6,0,grp);
   bx(0.34,2.7,1.3,gold?0xc9920a:0x6b4226,1.22,1.6,0,grp);
   if(b.type==="gate"){
     [-1.45,1.45].forEach(x=>{
       const tw=cyl(0.72,0.88,4.3,0x8d979e,x,2.35,0,grp,9);
       tw.material=texMat(TEX.stone,0xffffff);
       cone(1.05,1.25,0xc22f2f,x,5.1,0,grp,9);
       addWindow(grp,x,3.4,0.78,0.4,0.55);
     });
     const arch=M(new THREE.TorusGeometry(1.05,0.3,8,14,Math.PI),
       texMat(TEX.stone,gold?0xffe9a8:0xffffff),0,2.15,0,grp);
     // herses + portes bois
     for(let i=-3;i<=3;i++)cyl(0.045,0.045,1.7,0x333333,i*0.27,1.55,0.18,grp,5);
     bx(2.0,0.16,0.1,0x333333,0,2.25,0.18,grp);
     const d1=bx(0.92,1.95,0.12,0x7a4a22,-0.5,1.28,-0.28,grp);d1.material=texMat(TEX.wood,0xffffff);
     const d2=bx(0.92,1.95,0.12,0x7a4a22,0.5,1.28,-0.28,grp);d2.material=texMat(TEX.wood,0xffffff);
     anim.flags.push(addFlag(grp,0,3.6,0,0xf04e36,1.25,0.62));
     sign("🚪 PORTE",3.15,"#3a2400");
   }else if(b.id%3===0){
     anim.flags.push(addFlag(grp,0,3.55,0,(G&&G.clan&&G.clan.color)||"#8a5fd0",1.05,0.55));
   }
   if(b.type==="wall"&&b.id%2===0){
     bx(0.72,1.3,0.07,0x6a3fa0,0,2.0,0.58,grp);
     sph(0.17,0xffd95e,0,2.32,0.64,grp,1,1,0.45).material=MAT(0xffd95e,0.3,0.85);
     bx(0.5,0.09,0.07,0xffd95e,0,1.78,0.64,grp);
   }
   addLantern(grp,1.05,0.3,0.85,anim.glows);
 }else if(b.type==="farm"){
   const soil=bx(4.6,0.4,4.6,0x6b4226,0,0.42,0,grp);soil.material=texMat(TEX.wood,0x9a7a52);
   for(let row=-1;row<=1;row++){
     bx(4.3,0.3,0.85,0x7d5230,0,0.72,row*1.45,grp);
     for(let i=-2;i<=2;i++){
       const x=i*0.92+(row%2)*0.3,z=row*1.45;
       const pine=cyl(0.24,0.3,0.62,0xf2b705,x,1.18,z,grp,8);
       pine.material=MAT(0xf2b705,0.7);
       for(let l=0;l<4;l++){const leaf=cone(0.11,0.55,0x1e9e57,x,1.68,z,grp,4);
         leaf.rotation.set(Math.sin(l*1.57)*0.55,0,Math.cos(l*1.57)*0.55);}
     }
   }
   // clôture + épouvantail + enseigne
   for(let i=-2;i<=2;i++){bx(0.14,0.95,0.14,0x8a5a2b,i*1.12,0.85,2.42,grp);
     bx(0.14,0.95,0.14,0x8a5a2b,i*1.12,0.85,-2.42,grp);}
   bx(4.7,0.13,0.13,0xa9743f,0,1.12,2.42,grp);bx(4.7,0.13,0.13,0xa9743f,0,1.12,-2.42,grp);
   cyl(0.07,0.07,2.1,0x6b4226,-1.9,1.6,-1.9,grp,6);
   bx(1.5,0.12,0.12,0x6b4226,-1.9,2.25,-1.9,grp);
   sph(0.34,0xf2d492,-1.9,2.72,-1.9,grp);
   cone(0.55,0.34,0xc9a24d,-1.9,3.05,-1.9,grp,9);
   const shirt=cone(0.52,1.0,0xe84393,-1.9,1.95,-1.9,grp,8);
   sign("🍍 FERME",1.35,"#1e5d34");
 }else if(b.type==="tower"){
   const tw=cyl(1.15,1.55,5.6,0x8d979e,0,3.1,0,grp,10);
   tw.material=texMat(TEX.stone,age>=3?0xffe9a8:0xffffff);
   cyl(1.62,1.62,0.42,0x7d8791,0,6.05,0,grp,10);
   for(let i=0;i<8;i++){const a=i/8*6.28;
     bx(0.5,0.62,0.34,age>=3?0xffd95e:0xaab4bc,Math.cos(a)*1.45,6.55,Math.sin(a)*1.45,grp)
       .rotation.y=-a;}
   roofPyramid(grp,3.3,1.9,3.3,0x8a5a2b,0,7.7,0,true);
   addWindow(grp,0,4.7,1.28,0.52,0.78);
   addWindow(grp,0,3.1,1.44,0.46,0.66);
   addDoor(grp,0,1.25,1.52,0.85,1.9);
   anim.flags.push(addFlag(grp,0,8.35,0,0x2b7fd4,1.15,0.58));
   addLantern(grp,1.7,0.3,1.5,anim.glows);
   sign("🗼 TOUR",2.55,"#274b73");
 }else if(b.type==="camp"){
   // tentes pirates, palisade, tonneaux, torches, drapeau noir
   [[-1.5,-0.6,0.4],[1.6,-0.9,-0.5],[0.1,1.3,0.15]].forEach(t=>{
     const tent=cone(1.65,2.5,0x4a3a2c,t[0],1.55,t[1],grp,7);
     tent.material=texMat(TEX.thatch,0x8a7358);tent.rotation.y=t[2];
     bx(0.85,1.25,0.12,0x1c1410,t[0],0.95,t[1]+1.28,grp);
     cyl(0.05,0.05,1.1,0x3a2a17,t[0],3.1,t[1],grp,5);
   });
   for(let i=0;i<14;i++){const a=i/14*6.28;if(Math.abs(a-1.57)<0.34)continue;
     const log=cyl(0.17,0.2,2.5,0x5b4632,Math.cos(a)*2.95,1.45,Math.sin(a)*2.95,grp,6);
     cone(0.19,0.5,0x6b5138,Math.cos(a)*2.95,2.9,Math.sin(a)*2.95,grp,6);}
   barrel(grp,-2.1,0.3,1.7);barrel(grp,-1.35,0.3,2.0,0.85);crate(grp,2.15,0.3,1.55,1,0.4);
   sph(0.42,0xf2d492,2.15,1.35,1.55,grp);
   [-2.5,2.5].forEach(x=>{
     cyl(0.07,0.09,1.9,0x3a2a17,x,1.25,2.35,grp,6);
     const flame=cone(0.3,0.95,0xff8a3c,x,2.65,2.35,grp,7);
     flame.material=new THREE.MeshStandardMaterial({color:0xffa63c,emissive:0xff6a00,emissiveIntensity:2.2,roughness:0.5});
     anim.flames.push(flame);
     const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.soft,color:0xff9a3c,
       transparent:true,opacity:0.55,depthWrite:false,blending:THREE.AdditiveBlending}));
     glow.scale.set(3.2,3.2,1);glow.position.set(x,2.65,2.35);grp.add(glow);anim.glows.push(glow);
   });
   const bf=addFlag(grp,0,3.4,-1.6,0x16181c,1.9,1.05);anim.flags.push(bf);
   const skull=signMesh("☠",0.95,0.95,"#16181c");skull.position.set(0.95,4.35,-1.55);grp.add(skull);
   sign("🏴‍☠️ CAMP PIRATE",1.5,"#16181c");
 }else if(b.type==="banner"){
   cyl(0.09,0.12,5.2,0x5b3a17,0,2.9,0,grp,7);
   const cloth=bx(1.9,2.5,0.09,0xc22f2f,1.0,3.9,0,grp);
   anim.flags.push({userData:{flag:cloth}});
   const s=signMesh("🚩",1.1,1.1,"#7a1608");s.position.set(1.0,4.1,0.09);grp.add(s);
   barrel(grp,-0.9,0.3,0.7);crate(grp,0.9,0.3,0.9,0.9,0.3);
 }else if(b.type==="turret"){
   cyl(0.85,1.05,1.1,0x8a5a2b,0,0.85,0,grp,9).material=texMat(TEX.wood,0xffffff);
   sph(0.78,0x6b4226,0,1.95,0,grp);
   const barrelM=cyl(0.3,0.38,1.7,0x4a3320,0,2.05,0.95,grp,9);
   barrelM.rotation.x=Math.PI/2.25;
   sph(0.34,0x8a5a2b,-0.95,0.65,0.8,grp);sph(0.34,0x8a5a2b,0.95,0.65,0.8,grp);
 }else{
   /* bâtiments du village : maison, caserne, marché, forge, temple, port, hôtel de ville */
   const big=b.type==="townhall";
   const W=big?5.6:4.3,D=big?4.8:3.9,H=big?3.1:2.45;
   const walls=M(rboxGeo(W,H,D),big?texMat(TEX.stone,0xf3e6cf):texMat(TEX.facade,wallCol),0,0.34+H/2,0,grp);
   if(big)[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(c=>{
     const tw=cyl(0.78,0.95,H+1.5,0x9aa6b0,c[0]*(W/2-0.1),0.34+(H+1.5)/2,c[1]*(D/2-0.1),grp,10);
     tw.material=texMat(TEX.stone,0xffffff);
     cone(0.98,1.15,0x7d8791,c[0]*(W/2-0.1),0.34+H+2.05,c[1]*(D/2-0.1),grp,10);
     sph(0.13,0xffd95e,c[0]*(W/2-0.1),0.34+H+2.95,c[1]*(D/2-0.1),grp)
       .material=MAT(0xffd95e,0.3,0.85);
   });
   // colombages bois
   [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(c=>
     bx(0.3,H+0.1,0.3,trimCol,c[0]*(W/2-0.08),0.34+H/2,c[1]*(D/2-0.08),grp));
   bx(W+0.12,0.3,D+0.12,trimCol,0,0.52,0,grp);
   bx(W+0.12,0.26,D+0.12,trimCol,0,0.34+H-0.1,0,grp);
   const roofColors={townhall:0x65357a,house:0xe07b24,barracks:0x2b7fd4,market:0xe07b24,
     forge:0x4a4a52,temple:0x8a6a3a,port:0x2e6b7d};
   const thatch=b.type==="house"&&age<2&&b.id%3===0;
   const houseRoof=b.id%3===1?0x1e8a8a:0xe07b24;
   roofPyramid(grp,W+1.15,big?2.05:1.95,D+1.15,b.type==="house"?houseRoof:(roofColors[b.type]||0xe07b24),
     0,0.34+H+(big?1.03:0.98),0,thatch);
   addDoor(grp,0,1.32,D/2+0.06,1.0,2.0,b.type==="barracks"?0x9fc8ee:0xffffff);
   addWindow(grp,-W/2+0.95,1.95,D/2+0.06);
   addWindow(grp,W/2-0.95,1.95,D/2+0.06);
   addWindow(grp,W/2+0.06,1.95,0,0.62,0.72,Math.PI/2);
   addWindow(grp,-W/2-0.06,1.95,0,0.62,0.72,-Math.PI/2);
   // cheminée + fumée (particules du jeu)
   if(["house","townhall","forge","market"].includes(b.type)){
     bx(0.62,1.5,0.62,0x8d6a52,W/2-0.8,0.34+H+1.15,-D/4,grp).material=texMat(TEX.stone,0xc9a58a);
     bx(0.82,0.24,0.82,0x6b4a35,W/2-0.8,0.34+H+1.95,-D/4,grp);
   }
   addLantern(grp,-W/2-0.55,0.3,D/2+0.55,anim.glows);
   addLantern(grp,W/2+0.55,0.3,D/2+0.55,anim.glows);
   if(big){
     // tour centrale, balcon, bannières, couronne dorée selon l'âge
     const tw=cyl(1.05,1.3,3.4,wallCol,0,0.34+H+1.9,-0.5,grp,10);
     roofPyramid(grp,3.0,1.9,3.0,0x3d5a73,0,0.34+H+4.45,-0.5,false);
     addWindow(grp,0,0.34+H+2.35,0.62,0.55,0.8);
     bx(W*0.72,0.22,1.0,0x8a5a2b,0,2.85,D/2+0.5,grp).material=texMat(TEX.wood,0xffffff);
     for(let i=-3;i<=3;i++)bx(0.09,0.75,0.09,0x6b4226,i*0.55,3.3,D/2+0.92,grp);
     bx(W*0.72,0.11,0.11,0x6b4226,0,3.68,D/2+0.92,grp);
     [-W/2+0.65,W/2-0.65].forEach(x=>{
       const ban=bx(0.95,2.15,0.08,age>=3?0xc9920a:0xb63a2e,x,2.3,D/2+0.14,grp);
       const emb=signMesh("🌴 DT",0.82,0.62,age>=3?"#8a5f00":"#4a2a7a");
       emb.position.set(x,2.75,D/2+0.22);grp.add(emb);
       anim.flags.push({userData:{flag:ban}});
     });
     anim.flags.push(addFlag(grp,0,0.34+H+5.15,-0.5,0xf04e36,1.5,0.72));
     if(age>=3){
       const crown=new THREE.Group();crown.position.set(0,0.34+H+5.0,1.35);grp.add(crown);
       cyl(0.72,0.78,0.5,0xffd95e,0,0,0,crown,12).material=MAT(0xffd95e,0.28,0.9);
       for(let i=0;i<6;i++){const a=i/6*6.28;
         cone(0.2,0.72,0xffd95e,Math.cos(a)*0.66,0.55,Math.sin(a)*0.66,crown,5)
           .material=MAT(0xffd95e,0.28,0.9);}
       sph(0.2,0xe84393,0,0.05,0.78,crown);
       anim.spinners.push(crown);
     }
     for(let i=-3;i<=3;i++)bx(0.55,0.62,0.42,0xaab4bc,i*0.8,H+0.48,D/2+0.20,grp);
     const gateArch=M(new THREE.TorusGeometry(0.85,0.22,8,16,Math.PI),
       texMat(TEX.stone,0xffffff),0,2.32,D/2+0.16,grp);
     [-1.05,1.05].forEach(x=>{cyl(0.16,0.2,2.3,0x9aa6b0,x,1.45,D/2+0.14,grp,8)
       .material=texMat(TEX.stone,0xffffff);});
     sign("🏛 HÔTEL DE VILLE",3.55,"#3a2400");
   }
   if(b.type==="house"){
     sign("🏠 MAISON",H+0.15,"#7a3b12");
     crate(grp,-W/2+0.4,0.3,D/2+0.75,0.8,0.3);barrel(grp,W/2-0.35,0.3,D/2+0.8,0.85);
     for(let i=0;i<5;i++)sph(0.16,[0xff6ec7,0xffd95e,0xff8a6b][i%3],
       -W/2+0.5+i*0.85,0.55,D/2+0.85,grp);
   }
   if(b.type==="barracks"){
     sign("⚔ CASERNE ⚔",H+0.15,"#173f66");
     anim.flags.push(addFlag(grp,W/2-0.45,0.34+H+1.55,-D/2+0.55,0x2b7fd4,1.7,0.85));
     anim.flags.push(addFlag(grp,-W/2+0.45,0.34+H+1.15,-D/2+0.55,0xc22f2f,1.25,0.62));
     [-1,1].forEach(sd=>{
       const sword=new THREE.Group();sword.position.set(sd*0.55,H+0.95,D/2+0.3);
       sword.rotation.z=sd*0.72;grp.add(sword);
       const bl=bx(0.13,1.7,0.07,0xd9e4ec,0,0.45,0,sword);bl.material=MAT(0xd9e4ec,0.25,0.9);
       cone(0.11,0.4,0xd9e4ec,0,1.48,0,sword,6).material=MAT(0xd9e4ec,0.25,0.9);
       bx(0.55,0.11,0.1,0xffd95e,0,-0.42,0,sword).material=MAT(0xffd95e,0.3,0.85);
       cyl(0.06,0.06,0.42,0x5a3a17,0,-0.68,0,sword,6);
       sph(0.1,0xffd95e,0,-0.93,0,sword).material=MAT(0xffd95e,0.3,0.85);
     });
     // bouclier géant + lances + mannequin d'entraînement
     const shield=cyl(0.85,0.85,0.16,0x2b7fd4,-W/2+0.75,2.15,D/2+0.22,grp,16);
     shield.rotation.x=Math.PI/2;
     const bossS=sph(0.3,0xffd95e,-W/2+0.75,2.15,D/2+0.36,grp);
     bossS.material=MAT(0xffd95e,0.3,0.85);
     [-0.5,0.5].forEach(dx=>{
       const spear=cyl(0.045,0.045,3.1,0x8a5a2b,W/2-0.75+dx,1.95,D/2+0.35,grp,6);
       spear.rotation.z=dx*0.5;
       cone(0.13,0.5,0xd9e4ec,W/2-0.75+dx*1.75,3.55,D/2+0.35,grp,6).material=MAT(0xd9e4ec,0.3,0.9);
     });
     cyl(0.09,0.11,1.9,0x6b4226,W/2+1.15,1.25,D/2+0.6,grp,6);
     bx(1.35,0.14,0.14,0x6b4226,W/2+1.15,1.95,D/2+0.6,grp);
     sph(0.34,0xf2d492,W/2+1.15,2.5,D/2+0.6,grp);
     const dummyShirt=cone(0.5,1.05,0xc22f2f,W/2+1.15,1.7,D/2+0.6,grp,8);
     // palissade basse devant
     for(let i=-3;i<=3;i++)if(i!==0)cyl(0.11,0.13,1.05,0x8a5a2b,i*0.78,0.85,D/2+1.55,grp,6);
   }
   if(b.type==="market"){
     sign("🏪 MARCHÉ",H+0.15,"#7a1f4d");
     // auvent rayé + étals de fruits
     const awn=M(boxGeo(W+0.9,0.12,1.9),
       new THREE.MeshStandardMaterial({map:TEX.stripes("#d95d7a","#fff6ec"),roughness:0.85}),
       0,2.95,D/2+0.95,grp);
     awn.rotation.x=0.32;
     [-W/2+0.5,W/2-0.5].forEach(x=>cyl(0.06,0.06,2.5,0x6b4226,x,1.55,D/2+1.7,grp,6));
     [-1.35,0,1.35].forEach((x,k)=>{
       bx(1.25,0.75,0.95,0x8a5a2b,x,0.72,D/2+1.05,grp).material=texMat(TEX.wood,0xffffff);
       const cols=[[0xff8a3c,0xffd95e,0xff5a3c],[0x7ed957,0x2e9e57,0xb8e986],[0xc792ff,0xff6ec7,0x8a5fd0]][k];
       for(let i=0;i<7;i++)sph(0.2,cols[i%3],x-0.4+(i%3)*0.4,1.28+Math.floor(i/3)*0.3,D/2+0.85+(i%2)*0.4,grp);
     });
     barrel(grp,-W/2-0.7,0.3,D/2+0.7);crate(grp,W/2+0.75,0.3,D/2+0.75,0.95,-0.3);
     // guirlande de fanions
     for(let i=0;i<7;i++){const fx=-W/2+0.4+i*(W-0.8)/6;
       const tri=cone(0.2,0.42,[0xffd95e,0xe84393,0x2ee6a8,0xff8a6b][i%4],fx,3.35-Math.sin(i/6*Math.PI)*0.3,D/2+1.75,grp,3);
       tri.rotation.x=Math.PI;tri.scale.z=0.25;}
   }
   if(b.type==="forge"){
     sign("🔨 FORGE",H+0.15,"#2b2b33");
     // foyer incandescent + enclume + tonneau d'eau
     const hearth=bx(1.5,1.15,1.1,0x5a5a62,-W/2+0.95,0.9,D/2+0.75,grp);
     hearth.material=texMat(TEX.stone,0x9a8a7a);
     const coals=sph(0.5,0xff6a00,-W/2+0.95,1.55,D/2+0.75,grp,1,0.55,1);
     coals.material=new THREE.MeshStandardMaterial({color:0xff7a1f,emissive:0xff4d00,emissiveIntensity:2.4,roughness:0.6});
     anim.flames.push(coals);
     const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.soft,color:0xff8a3c,
       transparent:true,opacity:0.6,depthWrite:false,blending:THREE.AdditiveBlending}));
     glow.scale.set(3.6,3.6,1);glow.position.set(-W/2+0.95,1.7,D/2+0.85);grp.add(glow);anim.glows.push(glow);
     bx(0.95,0.32,0.5,0x3d454d,W/2-0.95,1.05,D/2+0.85,grp).material=MAT(0x3d454d,0.35,0.9);
     bx(0.55,0.62,0.42,0x2b3138,W/2-0.95,0.62,D/2+0.85,grp).material=MAT(0x2b3138,0.4,0.85);
     const horn=cone(0.24,0.75,0x3d454d,W/2-0.35,1.05,D/2+0.85,grp,8);
     horn.rotation.z=-Math.PI/2;horn.material=MAT(0x3d454d,0.35,0.9);
     barrel(grp,W/2+0.75,0.3,D/2+0.7,0.9);
     const water=cyl(0.3,0.3,0.08,0x35c4e8,W/2+0.75,1.06,D/2+0.7,grp,12);
     water.material=MAT(0x35c4e8,0.15);
   }
   if(b.type==="temple"){
     sign("🎙 TEMPLE-STUDIO",H+0.15,"#3d1f66");
     // enceintes, micro géant, anneau néon, scène
     [-W/2+0.75,W/2-0.75].forEach(x=>{
       bx(1.05,1.9,0.85,0x1c1c24,x,1.3,D/2+0.75,grp);
       [1.75,1.05].forEach((yy,k)=>{
         const coneS=cyl(k?0.24:0.36,k?0.34:0.46,0.18,0x33333f,x,yy,D/2+1.22,grp,14);
         coneS.rotation.x=Math.PI/2;
         sph(k?0.12:0.18,0xc792ff,x,yy,D/2+1.34,grp).material=
           new THREE.MeshStandardMaterial({color:0xc792ff,emissive:0x8a5fd0,emissiveIntensity:1.4,roughness:0.4});
       });
     });
     cyl(0.05,0.05,2.2,0x333333,0,1.45,D/2+1.15,grp,6);
     const mic=sph(0.34,0x9aa6b0,0,2.75,D/2+1.15,grp,1,1.25,1);
     mic.material=MAT(0x9aa6b0,0.35,0.8);
     cyl(0.16,0.2,0.55,0xffd95e,0,2.28,D/2+1.15,grp,10).material=MAT(0xffd95e,0.3,0.85);
     const neon=M(new THREE.TorusGeometry(1.25,0.09,8,36),
       new THREE.MeshStandardMaterial({color:0xff6ec7,emissive:0xe84393,emissiveIntensity:2.0,roughness:0.4}),
       0,H+1.55,D/2+0.35,grp);
     anim.spinners.push(neon);
     bx(W*0.8,0.3,1.7,0x3d2a5e,0,0.5,D/2+1.15,grp);
   }
   if(b.type==="port"){
     sign("⚓ PORT",H+0.15,"#065f4a");
     // ponton, bateau à voile, caisses, grue
     const dock=bx(2.0,0.24,4.6,0x8a5a2b,1.6,0.62,D/2+2.2,grp);
     dock.material=texMat(TEX.wood,0xffffff);
     [[0.75,D/2+0.4],[2.45,D/2+0.4],[0.75,D/2+4.1],[2.45,D/2+4.1]].forEach(p=>
       cyl(0.13,0.15,1.5,0x6b4226,p[0],0.1,p[1],grp,7));
     const boat=new THREE.Group();boat.position.set(3.6,0.28,D/2+2.6);boat.rotation.y=-0.35;grp.add(boat);
     const hull=M(cylGeo(0.95,0.45,3.6,8),texMat(TEX.wood,0xb87a4a),0,0.45,0,boat);
     hull.rotation.x=Math.PI/2;hull.scale.set(1,1,0.72);
     bx(1.5,0.22,3.2,0xe8c9a0,0,0.95,0,boat);
     cyl(0.07,0.07,3.4,0x6b4226,0,2.5,0,boat,7);
     const sail=M(new THREE.PlaneGeometry(1.9,2.5),
       new THREE.MeshStandardMaterial({map:TEX.stripes("#ffffff","#0da678"),side:THREE.DoubleSide,roughness:0.9}),
       0.98,2.65,0,boat);
     anim.bobbers.push(boat);
     anim.flags.push(addFlag(boat,0,4.05,0,0x0da678,0.95,0.48));
     crate(grp,-W/2+0.45,0.3,D/2+0.8,1,0.25);crate(grp,-W/2+0.5,1.05,D/2+0.8,0.8,-0.2);
     barrel(grp,-W/2+1.45,0.3,D/2+0.85);
     cyl(0.09,0.11,3.6,0x6b4226,-W/2-0.75,2.1,D/2+1.1,grp,7);
     const jib=bx(2.4,0.14,0.14,0x6b4226,-W/2+0.35,3.75,D/2+1.1,grp);jib.rotation.z=0.22;
     cyl(0.025,0.025,1.5,0x333333,-W/2+1.35,3.05,D/2+1.1,grp,4);
     crate(grp,-W/2+1.35,1.75,D/2+1.1,0.85,0.15);
   }
 }
 // échafaudage pendant la construction
 const scaffold=new THREE.Group();grp.add(scaffold);grp.userData.scaffold=scaffold;
 const sw=R*2.15,sd=R*2.15,sh=b.type==="tower"?6.4:b.type==="townhall"?5.4:3.6;
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(c=>
   cyl(0.07,0.07,sh,0xa9743f,c[0]*sw/2,sh/2,c[1]*sd/2,scaffold,6));
 [0.35,0.7,0.98].forEach(f=>{
   bx(sw+0.2,0.12,0.12,0xc98f3d,0,sh*f,sd/2,scaffold);
   bx(sw+0.2,0.12,0.12,0xc98f3d,0,sh*f,-sd/2,scaffold);
   bx(0.12,0.12,sd+0.2,0xc98f3d,sw/2,sh*f,0,scaffold);
   bx(0.12,0.12,sd+0.2,0xc98f3d,-sw/2,sh*f,0,scaffold);
 });
 bx(sw*0.7,0.14,0.9,0xe8c9a0,0,sh*0.7,sd/2+0.3,scaffold);
 scaffold.visible=b.built<1;
 // barre de vie / construction + icône file de formation
 const bar=makeBar(Math.max(1.7,R*1.7));
 bar.position.y=(b.type==="tower"?8.9:b.type==="townhall"?9.6:b.type==="wall"||b.type==="gate"?4.35:5.6);
 grp.add(bar);grp.userData.bar=bar;
 const qIcon=emojiSprite("⏳",0.95);qIcon.position.y=bar.position.y+0.85;
 qIcon.visible=false;grp.add(qIcon);grp.userData.qIcon=qIcon;
 const ring=M(new THREE.RingGeometry(R*1.28,R*1.45,36),
   new THREE.MeshBasicMaterial({color:0xffd95e,transparent:true,opacity:0.9,side:THREE.DoubleSide,depthWrite:false}),
   0,0.42,0,grp);
 ring.rotation.x=-Math.PI/2;ring.castShadow=false;ring.receiveShadow=false;
 ring.visible=false;ring.renderOrder=3;grp.userData.ring=ring;
 const keep=new Set([scaffold,bar,ring,qIcon]);
 anim.flags.forEach(f=>{if(f.userData.flag)keep.add(f.userData.flag);});
 anim.spinners.forEach(x=>keep.add(x));
 anim.bobbers.forEach(x=>keep.add(x));
 anim.flames.forEach(x=>keep.add(x));
 mergeStatic(grp,keep);
 return grp;
}
function wallOrientation(b){
 let vx=0,vz=0,found=0;
 G.buildings.forEach(o=>{
   if(o.id===b.id||(o.type!=="wall"&&o.type!=="gate"))return;
   const dx=o.x-b.x,dy=o.y-b.y,d=Math.hypot(dx,dy);
   if(d<58&&d>1){vx+=dx/d;vz+=dy/d;found++;}
 });
 if(!found||Math.hypot(vx,vz)<0.25)return null;
 return Math.atan2(vz,vx); // angle monde -> rotation Y = -angle
}

/* ---------- personnages 3D (modélisés d'après les images de Johan) ---------- */
const heroTexCache={};
function heroTex(kind){
 if(heroTexCache[kind])return heroTexCache[kind];
 const t=canvasTex(256,256,(g,w,h)=>{
   if(kind==="floral"){g.fillStyle="#14532d";g.fillRect(0,0,w,h);
     for(let i=0;i<46;i++){const x=Math.random()*w,y=Math.random()*h;
       g.fillStyle=["#f59e0b","#ff8a3c","#ffd95e","#2ee6a8"][i%4];
       for(let p=0;p<5;p++){g.beginPath();
         g.ellipse(x+Math.cos(p*1.256)*9,y+Math.sin(p*1.256)*9,8,5,p*1.256,0,7);g.fill();}
       g.fillStyle="#fff3cf";g.beginPath();g.arc(x,y,4,0,7);g.fill();}
     for(let i=0;i<60;i++){g.strokeStyle="rgba(46,230,168,.35)";g.beginPath();
       const x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);g.lineTo(x+14,y-20);g.stroke();}
   }else if(kind==="vest"){g.fillStyle="#14100e";g.fillRect(0,0,w,h);
     g.strokeStyle="#e8b84b";g.lineWidth=4;
     [[64,80],[192,80],[64,196],[192,196],[128,140]].forEach(c=>{
       for(let i=0;i<7;i++){const a=-2.6+i*0.55;g.beginPath();g.moveTo(c[0],c[1]+34);
         g.quadraticCurveTo(c[0]+Math.cos(a)*22,c[1]+Math.sin(a)*22-8,
           c[0]+Math.cos(a)*40,c[1]+Math.sin(a)*34+12);g.stroke();}
       g.beginPath();g.moveTo(c[0],c[1]+34);g.lineTo(c[0],c[1]+58);g.stroke();});
   }else if(kind==="scales"){g.fillStyle="#2e9e4f";g.fillRect(0,0,w,h);
     for(let y=0;y<h;y+=26)for(let x=0;x<w;x+=30){
       g.fillStyle=(x+y)%60?"#35b45e":"#278a43";
       g.beginPath();g.arc(x+((y/26)%2)*15,y+26,17,Math.PI,0);g.fill();
       g.strokeStyle="rgba(10,70,30,.55)";g.stroke();}
     for(let i=0;i<240;i++){g.fillStyle="rgba(255,240,170,.18)";
       g.fillRect(Math.random()*w,Math.random()*h,3,3);}
   }else if(kind==="pirate"){g.fillStyle="#f3ead8";g.fillRect(0,0,w,h);
     for(let y=0;y<h;y+=42){g.fillStyle="#c22f2f";g.fillRect(0,y,w,21);}
   }else if(kind==="giraffe"){g.fillStyle="#f7e3b0";g.fillRect(0,0,w,h);
     for(let i=0;i<42;i++){const x=Math.random()*w,y=Math.random()*h,r=16+Math.random()*30;
       g.fillStyle=["#c98a3d","#b87a3a","#d9a441"][i%3];g.beginPath();
       for(let k=0;k<7;k++){const a=k/7*6.28,rr=r*(0.7+((i*37+k*13)%10)/22);
         const px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;
         k?g.lineTo(px,py):g.moveTo(px,py);}
       g.closePath();g.fill();}}
 });
 heroTexCache[kind]=t;return t;
}
function eyes(p,x,y,z,r,iris){
 [-1,1].forEach(s=>{
   sph(r,0xffffff,x+s*r*1.55,y,z,p,1,1.15,0.55);
   sph(r*0.52,iris||0x2b1a10,x+s*r*1.55,y,z+r*0.42,p,1,1.1,0.5);
   sph(r*0.2,0xffffff,x+s*r*1.55+r*0.18,y+r*0.3,z+r*0.72,p);
 });
}
function smile(p,x,y,z,w,color,teeth){
 if(teeth){const t=bx(w,0.16,0.06,0xffffff,x,y,z,p);t.rotation.x=0.1;
   for(let i=-1;i<=1;i++)bx(0.025,0.15,0.02,0xcccccc,x+i*w/3,y,z+0.04,p);return;}
 const m=M(new THREE.TorusGeometry(w*0.62,0.035,6,14,Math.PI),MAT(color||0x7a3b12,0.7),x,y+0.08,z,p);
 m.rotation.z=Math.PI;m.castShadow=false;
}
function sunglasses(p,x,y,z,w){
 const grp=new THREE.Group();grp.position.set(x,y,z);p.add(grp);
 const lensMat=new THREE.MeshStandardMaterial({color:0x0a0d12,roughness:0.12,metalness:0.55});
 [-1,1].forEach(s=>{
   const lens=M(rboxGeo(w*0.44,w*0.34,0.09),lensMat,s*w*0.26,0,0,grp);
   const glint=bx(w*0.2,0.045,0.02,0xbfe8ff,s*w*0.26-0.05,0.07,0.06,grp);
   glint.material=new THREE.MeshBasicMaterial({color:0xbfe8ff,transparent:true,opacity:0.75});
   glint.rotation.z=-0.5;glint.castShadow=false;
   const arm=bx(0.07,0.07,0.62,0x111111,s*w*0.52,0.05,-0.3,grp);
 });
 bx(w*0.2,0.07,0.07,0x111111,0,0.06,0,grp);
 return grp;
}
function cap3D(p,x,y,z,color,text,textColor,scale){
 const grp=new THREE.Group();grp.position.set(x,y,z);grp.scale.setScalar(scale||1);p.add(grp);
 const dome=sph(0.5,color,0,0.02,-0.03,grp,1,0.72,1);
 const brim=cyl(0.52,0.55,0.07,color,0,-0.1,0.34,grp,14);
 brim.scale.set(1,1,0.72);
 sph(0.09,textColor==="#ffffff"?0xffffff:0xffd95e,0,0.4,-0.03,grp);
 if(text){const s=signMesh(text,0.78,0.34,"#101014",textColor||"#ffd95e");
   s.position.set(0,0.1,0.47);s.rotation.x=-0.22;grp.add(s);}
 grp.rotation.x=-0.08;
 return grp;
}
function chain3D(p,x,y,z,r,pendant){
 const grp=new THREE.Group();grp.position.set(x,y,z);p.add(grp);
 const gold=MAT(0xffd95e,0.28,0.9);
 const tor=M(new THREE.TorusGeometry(r,0.055,7,22),gold,0,0,0,grp);
 tor.rotation.x=0.5;tor.scale.y=1.25;
 for(let i=0;i<6;i++){const a=i/6*6.28;
   sph(0.062,0xffe27a,Math.cos(a)*r,Math.sin(a)*r*1.25-0.02,0.1+Math.sin(a)*0.12,grp)
     .material=gold;}
 if(pendant){const s=signMesh(pendant,0.44,0.44,"#8a5f00","#ffe9a8");
   s.position.set(0,-r*1.28-0.18,0.24);grp.add(s);}
 return grp;
}
function headphones3D(p,x,y,z,color,aroundNeck){
 const grp=new THREE.Group();grp.position.set(x,y,z);p.add(grp);
 const band=M(new THREE.TorusGeometry(0.52,0.075,7,20,Math.PI),MAT(0x1c1c24,0.5),0,0.05,0,grp);
 if(aroundNeck){band.rotation.x=Math.PI/2.25;band.position.y=-0.12;}
 [-1,1].forEach(s=>{
   const cup=cyl(0.24,0.24,0.2,color,s*0.52,aroundNeck?-0.34:-0.02,aroundNeck?0.3:0,grp,14);
   cup.rotation.z=Math.PI/2;
   const pad=cyl(0.17,0.17,0.22,0x1c1c24,s*0.5,aroundNeck?-0.34:-0.02,aroundNeck?0.3:0,grp,12);
   pad.rotation.z=Math.PI/2;
 });
 return grp;
}
function mic3D(p,x,y,z){
 const grp=new THREE.Group();grp.position.set(x,y,z);p.add(grp);
 const handle=cyl(0.055,0.065,0.52,0x22222a,0,-0.1,0,grp,8);
 const head=sph(0.17,0x9aa6b0,0,0.3,0,grp,1,1.2,1);
 head.material=MAT(0x9aa6b0,0.35,0.8);
 cyl(0.1,0.12,0.14,0xffd95e,0,0.08,0,grp,10).material=MAT(0xffd95e,0.3,0.85);
 grp.rotation.x=0.5;
 return grp;
}
function drumstick(p,x,y,z){
 const grp=new THREE.Group();grp.position.set(x,y,z);p.add(grp);
 const stick=cyl(0.035,0.045,0.85,0xe8c9a0,0,0.3,0,grp,6);
 sph(0.075,0xf7e3b0,0,0.74,0,grp);
 grp.rotation.x=0.65;
 return grp;
}
function watch3D(p,x,y,z,color){
 const tor=M(new THREE.TorusGeometry(0.19,0.055,7,16),MAT(color,0.3,0.9),x,y,z,p);
 tor.rotation.x=Math.PI/2.4;
 const face=cyl(0.15,0.15,0.07,color,x,y+0.13,z+0.08,p,12);
 face.material=MAT(color,0.25,0.9);face.rotation.x=0.7;
 sph(0.1,0x123a5e,x,y+0.17,z+0.12,p,1,0.5,1);
 return tor;
}
function makeRig(o){
 /* o: skin, torso(color|mat), arms, legs, shoes, scale, headR */
 const root=new THREE.Group(),body=new THREE.Group();root.add(body);
 const parts={root,body};
 const legMat=MAT(o.legs||0x2b3a4a,0.9);
 [-1,1].forEach(s=>{
   const leg=new THREE.Group();leg.position.set(s*0.24,0.98,0);body.add(leg);
   M(capGeo(o.legR||0.18,0.42),legMat,0,-0.42,0,leg);
   const shoe=rbx(0.3,0.17,0.48,o.shoes||0x22222a,0,-0.88,0.1,leg);
   parts[s<0?"legL":"legR"]=leg;
 });
 const torso=M(rboxGeo(o.torsoW||0.98,1.08,o.torsoD||0.64),
   o.torsoMat||MAT(o.torso||0x2b7fd4,0.85),0,1.42,0,body);
 parts.torso=torso;
 bx((o.torsoW||0.98)+0.04,0.2,(o.torsoD||0.64)+0.04,o.belt||0x3a2a17,0,0.98,0,body);
 const buckle=bx(0.26,0.17,0.06,0xffd95e,0,0.98,(o.torsoD||0.64)/2+0.05,body);
 buckle.material=MAT(0xffd95e,0.3,0.85);
 [-1,1].forEach(s=>{
   const arm=new THREE.Group();arm.position.set(s*((o.torsoW||0.98)/2+0.13),1.82,0);body.add(arm);
   sph(o.armR?o.armR+0.05:0.24,o.sleeves!=null?o.sleeves:(o.torso||0x2b7fd4),0,-0.05,0,arm);
   M(capGeo(o.armR||0.16,0.34),MAT(o.sleeves!=null?o.sleeves:(o.torso||0x2b7fd4),0.85),0,-0.34,0,arm);
   M(capGeo((o.armR||0.16)*0.88,0.3),MAT(o.skin||0xe0ac69,0.75),0,-0.74,0,arm);
   sph((o.armR||0.16)*1.12,o.skin||0xe0ac69,0,-1.02,0.02,arm);
   parts[s<0?"armL":"armR"]=arm;
 });
 const head=new THREE.Group();head.position.set(0,2.18,0);body.add(head);
 parts.head=head;
 if(!o.noHead){
   const skull=sph(o.headR||0.47,o.skin||0xe0ac69,0,0.12,0,head,0.96,1.05,0.94);
   parts.skull=skull;
   [-1,1].forEach(s=>sph(0.13,o.skin||0xe0ac69,s*(o.headR||0.47)*0.98,0.1,0,head,0.55,1,0.8));
 }
 root.scale.setScalar(o.scale||1);
 return parts;
}
function humanFace(head,skin,opts){
 opts=opts||{};
 eyes(head,0,0.2,0.42,0.105,opts.iris||0x3a2410);
 [-1,1].forEach(s=>{const brow=bx(0.24,0.06,0.05,opts.brow||0x2b1d12,s*0.17,0.4,0.44,head);
   brow.rotation.z=s*-0.12;});
 const nose=sph(0.09,skin,0,0.02,0.47,head,0.8,1.15,0.8);
 smile(head,0,-0.18,0.43,0.34,0x7a3b12,opts.teeth);
 [-1,1].forEach(s=>{const cheek=sph(0.11,0xff9d7a,s*0.3,-0.08,0.36,head,1,0.7,0.4);
   cheek.material=new THREE.MeshStandardMaterial({color:0xff9d7a,transparent:true,opacity:0.5,roughness:0.8});});
}
function buildHeroMesh(u){
 const id=u.heroId;let P;
 if(id==="s2f"){
   /* S2F d'après son image : cheveux courts poivre et sel en pics vers le haut,
      gros sourcils, grands yeux marron, grand sourire denté, moustache et bouc
      grisonnants, hoodie blanc à cordons sous veste noire à bandes dorées
      « DT Création », chaîne en or, montre et bague argentées, main qui pointe */
   P=makeRig({skin:0xeaa06e,torso:0x141419,sleeves:0x141419,legs:0x1b1b24,
     shoes:0xffffff,scale:1.12,torsoW:1.14,torsoD:0.7,headR:0.53,armR:0.19,legR:0.2});
   const goldMat=MAT(0xe8b84b,0.32,0.85),silverMat=MAT(0xd7dee6,0.22,0.95);
   // hoodie blanc ouvert sous la veste
   const chest=rbx(0.66,1.06,0.16,0xf8f6f0,0,1.42,0.31,P.body);
   bx(0.5,0.34,0.1,0x2a2a33,0,1.86,0.34,P.body); // t-shirt noir au col
   [-1,1].forEach(s=>{
     // pans de veste noire + bande dorée verticale du zip
     const panel=rbx(0.34,1.08,0.14,0x141419,s*0.44,1.42,0.3,P.body);
     panel.rotation.y=s*-0.16;
     bx(0.11,1.06,0.06,0xe8b84b,s*0.34,1.42,0.4,P.body).material=goldMat;
     // bande dorée horizontale de poitrine + épaule
     bx(0.4,0.1,0.06,0xe8b84b,s*0.42,1.7,0.4,P.body).material=goldMat;
     bx(0.34,0.09,0.5,0xe8b84b,s*0.52,1.94,0,P.body).material=goldMat;
     // cordons du hoodie + œillets dorés + embouts
     const eye=M(new THREE.TorusGeometry(0.045,0.018,6,12),goldMat,s*0.14,1.88,0.42,P.body);
     cyl(0.03,0.03,0.58,0xffffff,s*0.14,1.58,0.44,P.body,6);
     cyl(0.04,0.04,0.12,0x33333c,s*0.14,1.26,0.44,P.body,6);
     // bande dorée le long de la manche + poignet
     const arm=s<0?P.armL:P.armR;
     bx(0.07,0.72,0.07,0xe8b84b,s*0.17,-0.42,0.05,arm).material=goldMat;
     cyl(0.2,0.21,0.16,0x1e1e28,0,-0.86,0,arm,12);
     // baskets blanches à bande dorée
     const leg=s<0?P.legL:P.legR;
     bx(0.32,0.07,0.5,0xe8b84b,0,-0.95,0.1,leg).material=goldMat;
   });
   // capuche blanche relevée derrière le cou
   const hood=M(new THREE.TorusGeometry(0.46,0.2,9,18),MAT(0xf8f6f0,0.92),0,2.04,-0.14,P.body);
   hood.rotation.x=1.12;
   sph(0.34,0xf0ede4,0,2.0,-0.42,P.body,1.15,0.8,0.7);
   const dt=signMesh("DT Création",0.56,0.32,"#141419","#e8b84b");
   dt.position.set(-0.42,1.5,0.42);P.body.add(dt);
   chain3D(P.body,0,1.84,0.36,0.3,"DT");
   /* ----- visage reconnaissable ----- */
   const head=P.head,skin=0xeaa06e;
   // mâchoire carrée + menton
   sph(0.42,skin,0,-0.16,0.08,head,0.98,0.82,0.9);
   sph(0.2,skin,0,-0.42,0.26,head,1,0.72,0.8);
   // oreilles marquées + intérieur
   [-1,1].forEach(s=>{
     sph(0.16,skin,s*0.52,0.08,0.02,head,0.5,1.05,0.8);
     sph(0.09,0xd98a5a,s*0.58,0.08,0.06,head,0.35,0.8,0.6);
   });
   // grands yeux marron expressifs + paupières
   eyes(head,0,0.22,0.46,0.142,0x4a2a12);
   [-1,1].forEach(s=>{
     const lid=bx(0.3,0.045,0.04,0x8a5a38,s*0.2,0.37,0.5,head);lid.rotation.z=s*-0.14;
     // gros sourcils noirs arqués
     const brow=M(capGeo(0.055,0.2),MAT(0x1c1c22,0.9),s*0.21,0.5,0.48,head);
     brow.rotation.z=Math.PI/2+s*0.22;brow.scale.z=0.6;
     // pattes d'oie du sourire
     for(let i=0;i<2;i++){const wr=bx(0.11,0.025,0.03,0xc98a5e,
       s*0.42,0.24-i*0.09,0.42,head);wr.rotation.z=s*(0.5-i*0.35);}
     // pommettes
     sph(0.13,0xf2b183,s*0.34,-0.06,0.4,head,1,0.72,0.45);
   });
   // nez marqué + narines
   sph(0.11,0xe59a68,0,0.02,0.54,head,0.85,1.2,0.85);
   [-1,1].forEach(s=>sph(0.035,0x9a5f3a,s*0.07,-0.07,0.58,head));
   // grand sourire denté
   const mouth=bx(0.46,0.2,0.07,0x6e2f22,0,-0.24,0.46,head);mouth.rotation.x=0.12;
   const teeth=bx(0.42,0.15,0.06,0xffffff,0,-0.21,0.5,head);teeth.rotation.x=0.12;
   for(let i=-2;i<=2;i++)bx(0.022,0.14,0.02,0xd8d8d8,i*0.085,-0.21,0.54,head);
   [-1,1].forEach(s=>{const corner=sph(0.055,0x8a4a34,s*0.25,-0.2,0.46,head);});
   // moustache grisonnante + bouc + mouche sous la lèvre
   [-1,1].forEach(s=>{
     const mo=M(capGeo(0.055,0.17),MAT(0x5a5348,0.95),s*0.14,-0.1,0.52,head);
     mo.rotation.z=Math.PI/2+s*0.38;mo.scale.z=0.65;
   });
   const goatee=sph(0.26,0x6e665a,0,-0.46,0.3,head,0.92,0.72,0.74);
   goatee.material=new THREE.MeshStandardMaterial({color:0x6e665a,transparent:true,
     opacity:0.8,roughness:0.95});
   sph(0.07,0x3a352c,0,-0.36,0.5,head,1,0.8,0.5); // mouche
   // barbe légère grisonnante sur la mâchoire
   const jawBeard=sph(0.44,0x7a7264,0,-0.3,0.1,head,0.96,0.72,0.86);
   jawBeard.material=new THREE.MeshStandardMaterial({color:0x7a7264,transparent:true,
     opacity:0.24,roughness:0.95});
   /* ----- cheveux poivre et sel en pics ----- */
   const hairBase=sph(0.54,0x2a2a33,0,0.44,-0.12,head,0.98,0.74,0.96);
   [-1,1].forEach(s=>{
     // tempes grisonnantes + pattes
     sph(0.3,0x8d9299,s*0.44,0.42,-0.1,head,0.55,0.85,0.9);
     const burn=rbx(0.12,0.42,0.16,0x3a3a44,s*0.5,0.12,0.16,head);
   });
   for(let i=0;i<13;i++){
     const a=(i/12-0.5)*2.3,row=i%3;
     const spike=cone(0.085+((i*37)%4)*0.013,0.22+((i*53)%5)*0.035,
       i%4===0?0x6e747c:0x23232c,Math.sin(a)*0.38,0.78+row*0.04,
       Math.cos(a)*0.28-0.18-row*0.1,head,6);
     spike.rotation.z=-Math.sin(a)*0.5;spike.rotation.x=-0.42-row*0.12;
   }
   for(let i=0;i<7;i++){const a=(i/6-0.5)*1.9;
     const tuft=cone(0.09,0.34,i%3?0x2a2a33:0x7d8288,Math.sin(a)*0.34,0.72,
       0.3-Math.abs(Math.sin(a))*0.12,head,6);
     tuft.rotation.x=0.32;tuft.rotation.z=-Math.sin(a)*0.4;}
   /* ----- main qui pointe, montre et bague argentées ----- */
   watch3D(P.armR,0,-0.9,0.06,0xd7dee6);
   const dial=cyl(0.17,0.17,0.09,0xf4f7fa,0.2,-0.9,0.06,P.armR,16);
   dial.rotation.z=Math.PI/2;dial.material=silverMat;
   // doigts tendus (index + majeur), pouce levé, annulaire replié avec bague
   [[-0.09,0.34],[0.02,0.38]].forEach(f=>{
     const fin=M(capGeo(0.055,f[1]),MAT(skin,0.75),f[0],-1.28,0.06,P.armR);
   });
   const thumb=M(capGeo(0.06,0.26),MAT(skin,0.75),-0.22,-1.12,0.08,P.armR);
   thumb.rotation.z=0.85;
   const folded=M(capGeo(0.055,0.16),MAT(skin,0.75),0.13,-1.14,0.1,P.armR);
   folded.rotation.x=0.9;
   const ring=M(new THREE.TorusGeometry(0.085,0.038,7,14),silverMat,0.13,-1.2,0.14,P.armR);
   ring.rotation.x=0.7;
   sph(0.05,0x8d979e,0.13,-1.26,0.2,P.armR).material=silverMat;
   mic3D(P.armL,0,-1.08,0.2);
   P.idlePose="point";
 }else if(id==="djindy"){
   /* image modèle : cheveux gris attachés en chignon, barbe grise, hoodie noir
      « DT Création » doré, grosse chaîne en or, montre dorée */
   P=makeRig({skin:0xd99a5f,torso:0x141418,sleeves:0x141418,legs:0x1e1e26,shoes:0x22222a,scale:1.06});
   const hood=M(new THREE.TorusGeometry(0.44,0.19,8,16),MAT(0x141418,0.9),0,2.02,-0.18,P.body);
   hood.rotation.x=1.15;
   [-1,1].forEach(s=>cyl(0.028,0.028,0.5,0x33333c,s*0.14,1.66,0.38,P.body,5));
   const zip=bx(0.06,1.0,0.04,0x8d979e,-0.3,1.42,0.35,P.body);zip.material=MAT(0x8d979e,0.35,0.8);
   const dt=signMesh("DT Création",0.56,0.32,"#141418","#ffd95e");
   dt.position.set(0.28,1.6,0.37);P.body.add(dt);
   chain3D(P.body,0,1.86,0.3,0.34,null);
   humanFace(P.head,0xd99a5f,{teeth:true,brow:0x555555});
   const hair=sph(0.49,0x8d9299,0,0.36,-0.1,P.head,0.97,0.74,0.95);
   sph(0.24,0x7d8288,0,0.82,-0.16,P.head); // chignon
   cyl(0.16,0.2,0.16,0x2b2b33,0,0.68,-0.14,P.head,10);
   [-1,1].forEach(s=>{const side=cap(0.11,0.34,0x8d9299,s*0.44,0.05,-0.08,P.head);
     side.rotation.z=s*0.12;});
   const beard=sph(0.41,0x9aa0a6,0,-0.26,0.13,P.head,0.92,0.74,0.82);
   beard.material=new THREE.MeshStandardMaterial({color:0x9aa0a6,transparent:true,opacity:0.85,roughness:0.95});
   cone(0.14,0.34,0x8d9299,0,-0.52,0.3,P.head,7).rotation.x=0.25;
   headphones3D(P.body,0,1.98,0.18,0x22222a,true);
   watch3D(P.armR,0,-0.88,0.05,0xe8b84b);
   P.idlePose="point";
 }else if(id==="fifi"){
   /* image modèle : crocodile vert écaillé, casquette noire FIFI dorée,
      lunettes de soleil, énorme sourire denté, chaînes en or */
   P=makeRig({skin:0x35b45e,torso:0x1c2b1e,sleeves:0x2e9e4f,legs:0x278a43,shoes:0x1c1c24,
     scale:1.12,torsoW:1.12,armR:0.19,legR:0.21,noHead:true});
   P.torso.material=new THREE.MeshStandardMaterial({map:heroTex("scales"),color:0x9fd8ae,roughness:0.85,flatShading:true});
   const belly=rbx(0.72,0.95,0.16,0xd9c46a,0,1.4,0.3,P.body);
   chain3D(P.body,0,1.88,0.34,0.38,"FIFI");
   chain3D(P.body,0,1.78,0.36,0.3,null);
   const head=P.head;
   const skull=M(rboxGeo(0.78,0.62,0.85),
     new THREE.MeshStandardMaterial({map:heroTex("scales"),roughness:0.8,flatShading:true}),0,0.18,-0.05,head);
   // museau supérieur allongé + narines + dents
   const snout=M(rboxGeo(0.62,0.34,0.95),
     new THREE.MeshStandardMaterial({map:heroTex("scales"),color:0xcfe8b0,roughness:0.8,flatShading:true}),0,0.08,0.62,head);
   [-1,1].forEach(s=>sph(0.07,0x14532d,s*0.16,0.3,1.02,head));
   for(let i=0;i<7;i++){const tx=-0.27+i*0.09;
     cone(0.045,0.2,0xffffff,tx,-0.18,1.02-Math.abs(i-3)*0.05,head,5).rotation.x=Math.PI;
     cone(0.04,0.16,0xffffff,-0.33,-0.16,0.35+i*0.11,head,5).rotation.x=Math.PI;
     cone(0.04,0.16,0xffffff,0.33,-0.16,0.35+i*0.11,head,5).rotation.x=Math.PI;}
   // mâchoire inférieure animée (chomp)
   const jaw=new THREE.Group();jaw.position.set(0,-0.12,0.05);head.add(jaw);P.jaw=jaw;
   const jawMesh=M(rboxGeo(0.56,0.2,0.92),MAT(0xc9b458,0.8),0,-0.1,0.52,jaw);
   const tongue=bx(0.36,0.07,0.7,0xc22f4d,0,0.02,0.55,jaw);
   for(let i=0;i<6;i++)cone(0.04,0.17,0xffffff,-0.23+i*0.092,0.08,0.9-Math.abs(i-2.5)*0.05,jaw,5);
   jaw.rotation.x=0.34;
   // crêtes dorsales
   for(let i=0;i<4;i++)cone(0.13,0.34,0x1e7d46,0,0.55-i*0.06,-0.3-i*0.05,head,4);
   sunglasses(head,0,0.34,0.42,0.92);
   cap3D(head,0,0.62,-0.08,0x101014,"FIFI","#ffd95e",1.12);
   // queue épaisse qui balance
   const tail=new THREE.Group();tail.position.set(0,0.95,-0.34);P.body.add(tail);P.tail=tail;
   for(let i=0;i<4;i++){const seg=cone(0.34-i*0.065,0.85,0x2e9e4f,0,-0.12*i,-0.42-i*0.62,tail,7);
     seg.rotation.x=-Math.PI/2+0.16;
     cone(0.11,0.3,0x1e7d46,0,0.3-i*0.1,-0.42-i*0.62,tail,4);}
   [-1,1].forEach(s=>{for(let c=0;c<3;c++)
     cone(0.05,0.2,0xffffff,s*0.62,-1.14,0.16+c*0.001,s<0?P.armL:P.armR,5).rotation.x=1.2;});
 }else if(id==="koko"){
   /* image modèle : chimpanzé, casquette KOKO dorée, grosses lunettes,
      chemise à fleurs verte/orange, chaîne médaillon, micro */
   P=makeRig({skin:0x6b4a2f,torso:0x14532d,sleeves:0x14532d,legs:0x2b2b33,shoes:0xffffff,scale:1.04,armR:0.18});
   P.torso.material=new THREE.MeshStandardMaterial({map:heroTex("floral"),roughness:0.88,flatShading:true});
   chain3D(P.body,0,1.86,0.32,0.36,"♪");
   const head=P.head;
   sph(0.48,0x3a2a1c,0,0.14,-0.04,head,0.98,1.04,0.95);
   const face=sph(0.4,0xc98d5a,0,0.02,0.18,head,0.92,0.95,0.78);
   const muzzle=sph(0.27,0xd9a06a,0,-0.18,0.42,head,1.05,0.72,0.8);
   [-1,1].forEach(s=>{
     sph(0.19,0x6b4a2f,s*0.52,0.16,0,head,0.5,1,0.9);
     sph(0.12,0xd9a06a,s*0.56,0.16,0.05,head,0.4,0.8,0.7);
     sph(0.045,0x3a2410,s*0.09,-0.1,0.66,head);
   });
   bx(0.62,0.16,0.24,0x2b1d12,0,0.38,0.36,head); // arcade sourcilière
   smile(head,0,-0.3,0.62,0.4,0x5b3a17,false);
   sunglasses(head,0,0.24,0.46,1.0);
   cap3D(head,0,0.6,-0.06,0x14100c,"KOKO","#e8b84b",1.08);
   mic3D(P.armL,0,-1.05,0.2);
   const tailCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),
     new THREE.Vector3(0.3,-0.5,-0.5),new THREE.Vector3(0.75,-0.35,-0.85),new THREE.Vector3(0.9,0.25,-0.95)]);
   const tail=new THREE.Group();tail.position.set(0,1.0,-0.32);P.body.add(tail);P.tail=tail;
   M(new THREE.TubeGeometry(tailCurve,10,0.07,6,false),MAT(0x3a2a1c,0.9),0,0,0,tail);
   P.idlePose="point";
 }else if(id==="momo"){
   /* image modèle : marmotte brune, casquette MOMO blanche, casque DJ doré
      par-dessus, lunettes, hoodie noir MOMO, chaîne, platine vinyle */
   P=makeRig({skin:0xa9743f,torso:0x1a1a20,sleeves:0x1a1a20,legs:0x23232e,shoes:0xffffff,
     scale:1.02,torsoW:1.08,armR:0.18,noHead:true});
   const hood=M(new THREE.TorusGeometry(0.44,0.18,8,16),MAT(0x1a1a20,0.9),0,2.02,-0.18,P.body);
   hood.rotation.x=1.15;
   const mm=signMesh("MOMO",0.5,0.28,"#1a1a20","#e8b84b");
   mm.position.set(0.3,1.58,0.37);P.body.add(mm);
   chain3D(P.body,0,1.86,0.32,0.34,"M");
   const head=P.head;
   sph(0.52,0x9a6a38,0,0.14,0,head,1,0.98,0.95);
   const muzzle=sph(0.34,0xe8dcc0,0,-0.12,0.32,head,1.05,0.78,0.85);
   sph(0.13,0x1c1410,0,0.06,0.62,head,1.15,0.8,0.7);
   smile(head,0,-0.3,0.58,0.42,0x5b3a17,true);
   [-1,1].forEach(s=>{
     sph(0.16,0x8a5a2b,s*0.4,0.58,-0.05,head,1,1,0.55);
     sph(0.09,0xd9b98a,s*0.4,0.58,0.03,head,1,1,0.4);
     for(let d=0;d<3;d++)sph(0.022,0x5b4632,s*(0.2+d*0.09),-0.02-d*0.05,0.6,head);
   });
   sunglasses(head,0,0.3,0.46,0.95);
   cap3D(head,0,0.66,-0.08,0x101014,"MOMO","#ffffff",1.1);
   headphones3D(head,0,0.42,-0.04,0xc9920a,false);
   // platine vinyle tenue devant (scratch)
   const deck=new THREE.Group();deck.position.set(0,1.02,0.72);deck.rotation.x=0.5;P.body.add(deck);
   bx(1.25,0.16,0.95,0x1c1c24,0,0,0,deck);
   const vinyl=cyl(0.44,0.44,0.05,0x0c0c10,-0.18,0.12,0,deck,24);
   cyl(0.16,0.16,0.06,0xe84393,-0.18,0.14,0,deck,16);
   sph(0.05,0xffd95e,-0.18,0.2,0,deck);
   bx(0.34,0.08,0.5,0x33333f,0.42,0.12,0,deck);
   P.deck=deck;P.vinyl=vinyl;
   const tail=sph(0.3,0x8a5a2b,0,0.85,-0.5,P.body,0.8,0.7,1.3);P.tail=tail;
 }else if(id==="thaithai"){
   /* image modèle : éléphant bronze/gris, grandes oreilles, trompe, défenses,
      bandeau THAI-THAI, colliers de perles, 4 bras, congas et baguettes */
   P=makeRig({skin:0x8d8578,torso:0x6e6255,sleeves:0x8d8578,legs:0x5e554b,shoes:0x4a423c,
     scale:1.22,torsoW:1.24,torsoD:0.8,armR:0.21,legR:0.25,noHead:true});
   const sash=bx(0.34,1.15,0.08,0x8a2b4d,0.18,1.44,0.44,P.body);sash.rotation.z=0.5;
   // colliers de perles + médaillon
   for(let row=0;row<3;row++){
     const tor=M(new THREE.TorusGeometry(0.36+row*0.09,0.045,6,20),
       MAT([0xffd95e,0xc792ff,0x7dffc4][row],0.4,0.4),0,1.92-row*0.1,0.34,P.body);
     tor.rotation.x=0.55;tor.scale.y=1.3;
   }
   const med=cyl(0.2,0.2,0.07,0xffd95e,0,1.32,0.5,P.body,14);
   med.rotation.x=Math.PI/2;med.material=MAT(0xffd95e,0.28,0.9);
   const head=P.head;
   sph(0.56,0x8d8578,0,0.22,0,head,1,1.02,0.95);
   [-1,1].forEach(s=>{
     const ear=sph(0.52,0x7d7466,s*0.62,0.22,-0.08,head,0.32,1.05,0.85);
     sph(0.4,0xb89a8a,s*0.7,0.22,-0.02,head,0.2,0.85,0.68);
     sph(0.085,0x1c1410,s*0.27,0.34,0.5,head);
     sph(0.03,0xffffff,s*0.3,0.4,0.57,head);
     const brow=bx(0.22,0.06,0.05,0x4a423c,s*0.27,0.52,0.5,head);brow.rotation.z=s*-0.15;
     // défenses courbées
     const tusk=cone(0.09,0.72,0xf7ecd2,s*0.34,-0.28,0.52,head,8);
     tusk.rotation.x=2.25;tusk.rotation.z=s*-0.35;
     // boucles d'oreille dorées
     const hoop=M(new THREE.TorusGeometry(0.14,0.035,6,14),MAT(0xffd95e,0.3,0.9),s*0.72,-0.34,0.05,head);
   });
   // trompe segmentée animée
   const trunk=new THREE.Group();trunk.position.set(0,0.18,0.52);head.add(trunk);P.trunk=trunk;
   let parent=trunk;
   for(let i=0;i<5;i++){
     const seg=new THREE.Group();seg.position.set(0,i?-0.34:0,i?0.05:0.08);
     seg.rotation.x=0.22;parent.add(seg);
     const m=cyl(0.21-i*0.028,0.23-i*0.028,0.4,0x8d8578,0,-0.17,0,seg,10);
     const ringT=M(new THREE.TorusGeometry(0.215-i*0.028,0.025,5,12),MAT(0x6e6255,0.9),0,-0.3,0,seg);
     ringT.rotation.x=Math.PI/2;
     parent=seg;
   }
   sph(0.11,0x7d7466,0,-0.42,0.06,parent);
   // bandeau THAI-THAI
   const band=cyl(0.58,0.58,0.3,0x3d1f4d,0,0.66,-0.02,head,16);
   band.scale.z=0.94;
   const bs=signMesh("THAI-THAI",0.95,0.3,"#3d1f4d","#ff9ed2");
   bs.position.set(0,0.66,0.56);head.add(bs);
   for(let i=0;i<7;i++){const a=(i/6-0.5)*2.4;
     sph(0.055,0xffd95e,Math.sin(a)*0.57,0.5,Math.cos(a)*0.54,head).material=MAT(0xffd95e,0.3,0.9);}
   // 2 bras supplémentaires (comme sur l'affiche) + bracelets dorés
   [-1,1].forEach(s=>{
     const arm2=new THREE.Group();arm2.position.set(s*0.78,1.42,0.05);P.body.add(arm2);
     sph(0.25,0x8d8578,0,-0.04,0,arm2);
     M(capGeo(0.17,0.3),MAT(0x8d8578,0.85),0,-0.32,0,arm2);
     const bandA=M(new THREE.TorusGeometry(0.2,0.06,6,14),MAT(0xffd95e,0.3,0.9),0,-0.52,0,arm2);
     bandA.rotation.x=Math.PI/2;
     M(capGeo(0.15,0.26),MAT(0x8d8578,0.85),0,-0.7,0,arm2);
     sph(0.19,0x8d8578,0,-0.98,0.02,arm2);
     P[s<0?"armL2":"armR2"]=arm2;
     const bandB=M(new THREE.TorusGeometry(0.22,0.065,6,14),MAT(0xffd95e,0.3,0.9),0,-0.6,0,s<0?P.armL:P.armR);
     bandB.rotation.x=Math.PI/2;
   });
   drumstick(P.armL,0,-1.05,0.15);drumstick(P.armR,0,-1.05,0.15);
   // congas devant lui
   const drums=new THREE.Group();drums.position.set(0,0.62,0.95);P.body.add(drums);
   [-0.42,0.42].forEach(x=>{
     const conga=cyl(0.36,0.27,0.95,0x8a5a2b,x,0,0,drums,12);
     conga.material=texMat(TEX.wood,0xd9a06a);
     cyl(0.37,0.37,0.09,0xf7e3b0,x,0.5,0,drums,12);
     const hoop=M(new THREE.TorusGeometry(0.37,0.04,6,16),MAT(0xffd95e,0.3,0.85),x,0.46,0,drums);
     hoop.rotation.x=Math.PI/2;
   });
   P.drums=drums;
 }else if(id==="chipi"){
   /* image modèle : chatte blanche/crème, taches brunes, yeux bleus,
      chapeau de paille à bandeau noir, gilet noir brodé palmiers dorés
      « DISTRICT TROPICAL », nœud papillon, fleur rouge, chaîne à clochettes */
   P=makeRig({skin:0xf7f1e3,torso:0xf7f1e3,sleeves:0xf7f1e3,legs:0xe8dcc8,shoes:0xd9c4a8,
     scale:0.98,armR:0.17,noHead:true});
   [-1,1].forEach(s=>{
     const vest=M(rboxGeo(0.42,1.02,0.12),
       new THREE.MeshStandardMaterial({map:heroTex("vest"),roughness:0.85,flatShading:true}),
       s*0.3,1.44,0.31,P.body);
     vest.rotation.y=s*-0.14;
   });
   const dt=signMesh("DISTRICT",0.46,0.24,"#14100e","#e8b84b");
   dt.position.set(0.32,1.52,0.42);dt.rotation.y=-0.14;P.body.add(dt);
   chain3D(P.body,0,1.9,0.34,0.3,null);
   [-0.16,0.16].forEach(x=>sph(0.085,0xffd95e,x,1.56,0.44,P.body).material=MAT(0xffd95e,0.28,0.9));
   // nœud papillon noir + fleur rouge
   [-1,1].forEach(s=>{const bow=cone(0.16,0.34,0x141418,s*0.17,2.0,0.42,P.body,4);
     bow.rotation.z=s*Math.PI/2;bow.scale.z=0.55;});
   sph(0.09,0x22222a,0,2.0,0.46,P.body);
   for(let i=0;i<5;i++)sph(0.085,0xe02b3c,0.34+Math.cos(i*1.256)*0.1,2.08+Math.sin(i*1.256)*0.1,0.44,P.body);
   sph(0.06,0xffd95e,0.34,2.08,0.5,P.body);
   const head=P.head;
   sph(0.52,0xf7f1e3,0,0.16,0,head,1,0.94,0.92);
   [-1,1].forEach(s=>{
     // taches brunes autour des yeux et oreilles
     const patch=sph(0.3,0x8a6a52,s*0.24,0.34,0.34,head,0.95,0.85,0.55);
     patch.material=new THREE.MeshStandardMaterial({color:0x8a6a52,transparent:true,opacity:0.75,roughness:0.9});
     const ear=cone(0.24,0.52,0x6b4a35,s*0.36,0.72,-0.04,head,4);
     ear.rotation.z=s*-0.22;ear.scale.z=0.55;
     const inner=cone(0.13,0.34,0xe8a0a8,s*0.36,0.68,0.06,head,4);
     inner.rotation.z=s*-0.22;inner.scale.z=0.4;
     // yeux bleus
     sph(0.115,0xffffff,s*0.2,0.24,0.46,head,1,1.2,0.55);
     sph(0.085,0x2b7fd4,s*0.2,0.24,0.52,head,0.85,1.15,0.5);
     sph(0.04,0x101820,s*0.2,0.24,0.58,head,0.55,1.2,0.4);
     sph(0.03,0xffffff,s*0.24,0.32,0.6,head);
     // moustaches
     for(let wI=0;wI<3;wI++){
       const wh=cyl(0.012,0.012,0.52,0xffffff,s*0.42,-0.08+wI*0.07,0.46,head,3);
       wh.rotation.z=Math.PI/2+(wI-1)*0.18*s;wh.castShadow=false;
     }
   });
   const nose=cone(0.09,0.1,0xe87a90,0,0.02,0.52,head,3);nose.rotation.x=Math.PI;
   smile(head,0,-0.14,0.5,0.26,0xb05a6a,false);
   // chapeau de paille à bandeau noir
   const brim=cyl(0.78,0.82,0.07,0xe3c078,0,0.62,0.02,head,18);
   brim.material=texMat(TEX.thatch,0xffffff);brim.rotation.x=0.06;
   const crown=cyl(0.42,0.5,0.42,0xe3c078,0,0.86,0,head,16);
   crown.material=texMat(TEX.thatch,0xffffff);
   cyl(0.515,0.525,0.17,0x141418,0,0.74,0,head,16);
   drumstick(P.armL,0,-1.05,0.15);drumstick(P.armR,0,-1.05,0.15);
   // caisse claire devant elle
   const drum=new THREE.Group();drum.position.set(0,0.78,0.88);drum.rotation.x=0.35;P.body.add(drum);
   cyl(0.52,0.52,0.34,0xc9920a,0,0,0,drum,18).material=MAT(0xc9920a,0.35,0.8);
   cyl(0.5,0.5,0.06,0xf7f1e3,0,0.19,0,drum,18);
   P.drums=drum;
   const tailCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),
     new THREE.Vector3(-0.35,-0.45,-0.5),new THREE.Vector3(-0.8,-0.3,-0.8),new THREE.Vector3(-0.95,0.3,-0.85)]);
   const tail=new THREE.Group();tail.position.set(0,1.0,-0.32);P.body.add(tail);P.tail=tail;
   M(new THREE.TubeGeometry(tailCurve,10,0.09,6,false),MAT(0xf7f1e3,0.9),0,0,0,tail);
   sph(0.13,0x8a6a52,-0.95,0.34,-0.85,tail);
 }else if(id==="riri"){
   /* image modèle : hérisson, béret rouge RIRI doré, lunettes de soleil,
      costume beige + gilet + chemise blanche, pendentif rouge */
   P=makeRig({skin:0xe8dcc8,torso:0xd9c9a8,sleeves:0xd9c9a8,legs:0xc9b892,shoes:0x5b4632,
     scale:1.02,noHead:true});
   rbx(0.5,0.95,0.12,0xffffff,0,1.46,0.31,P.body); // chemise
   [-1,1].forEach(s=>{
     const lapel=bx(0.3,0.98,0.07,0xc9b892,s*0.36,1.46,0.36,P.body);
     lapel.rotation.z=s*0.13;
     sph(0.055,0x8a6a3a,s*0.3,1.18,0.42,P.body); // boutons
     bx(0.26,0.16,0.05,0xffffff,s*0.44,1.78,0.38,P.body); // pochette
   });
   // pendentif rouge (fraise) sur chaîne fine
   const pchain=M(new THREE.TorusGeometry(0.26,0.028,6,18),MAT(0xc9a24d,0.35,0.85),0,1.94,0.36,P.body);
   pchain.rotation.x=0.5;pchain.scale.y=1.3;
   const straw=sph(0.17,0xe02b3c,0,1.52,0.48,P.body,0.9,1.15,0.9);
   cone(0.12,0.16,0x2e9e57,0,1.74,0.48,P.body,6);
   const head=P.head;
   sph(0.5,0xf0e2c8,0,0.14,0.05,head,0.96,0.95,0.92);
   const muzzle=sph(0.3,0xe8d4ae,0,-0.1,0.36,head,0.95,0.75,0.95);
   sph(0.1,0x8a5a52,0,0.02,0.66,head,1,0.85,0.8);
   smile(head,0,-0.24,0.6,0.38,0x7a4a2b,true);
   [-1,1].forEach(s=>{
     sph(0.17,0xd9c4a8,s*0.5,0.34,-0.05,head,0.55,1,0.85);
     sph(0.1,0xb89a7a,s*0.56,0.34,0.02,head,0.4,0.75,0.65);
   });
   // piquants bruns/crème sur tout le dos et la tête
   const spineGeos=[];
   let seed=31;const srnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
   for(let i=0;i<110;i++){
     const th=srnd()*Math.PI*2,ph=Math.acos(1-srnd()*1.15);
     const dir=new THREE.Vector3(Math.sin(ph)*Math.cos(th),Math.cos(ph),Math.sin(ph)*Math.sin(th));
     if(dir.z>0.42&&dir.y<0.55)continue; // visage dégagé
     const pos=dir.clone().multiplyScalar(0.52);pos.y=pos.y*0.95+0.16;
     const g=new THREE.ConeGeometry(0.055,0.42,4);
     g.translate(0,0.2,0);
     const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir);
     g.applyQuaternion(q);g.translate(pos.x,pos.y,pos.z);
     spineGeos.push(g);
   }
   const spines=M(THREE.BufferGeometryUtils.mergeGeometries(spineGeos),MAT(0x8a6a4a,0.95),0,0,0,head);
   const spineGeos2=[];
   for(let i=0;i<70;i++){
     const th=Math.PI+(srnd()-0.5)*2.4,yy=srnd();
     const pos=new THREE.Vector3(Math.sin(th)*0.55,0.55+yy*1.5,-Math.abs(Math.cos(th))*0.42-0.1);
     const dir=new THREE.Vector3(Math.sin(th)*0.8,0.55,-0.75).normalize();
     const g=new THREE.ConeGeometry(0.06,0.46,4);g.translate(0,0.22,0);
     g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir));
     g.translate(pos.x,pos.y,pos.z);spineGeos2.push(g);
   }
   M(THREE.BufferGeometryUtils.mergeGeometries(spineGeos2),MAT(0x9a7a52,0.95),0,0,0,P.body);
   sunglasses(head,0,0.3,0.48,1.02);
   // béret rouge RIRI doré, penché
   const beret=new THREE.Group();beret.position.set(-0.06,0.72,0);beret.rotation.z=0.16;head.add(beret);
   const bdome=sph(0.56,0xc22f2f,0,0,0,beret,1.12,0.42,1.12);
   cyl(0.5,0.52,0.14,0xa82424,0,-0.14,0,beret,16);
   cyl(0.05,0.05,0.16,0xc22f2f,0,0.26,0,beret,6);
   const rs=signMesh("RIRI",0.72,0.34,"#c22f2f","#ffd95e");
   rs.position.set(0,0.02,0.56);rs.rotation.x=-0.28;beret.add(rs);
   P.idlePose="open"; // bras ouverts, comme sur l'image
 }else if(id==="alybaby"){
   /* image modèle : girafe taches dorées, long cou, casquette rose ALYBABY,
      lunettes sur la casquette, nœuds roses, hoodie noir/rose District
      Tropical, chaîne pendentif A, jupe plissée noire/rose, baskets,
      micro rose à paillettes */
   P=makeRig({skin:0xf2d492,torso:0x17171c,sleeves:0x17171c,legs:0xf2d492,shoes:0x17171c,
     scale:1.07,torsoW:0.94,armR:0.155,noHead:true});
   const giraffeMat=new THREE.MeshStandardMaterial({map:heroTex("giraffe"),roughness:0.85,flatShading:true});
   [P.legL,P.legR].forEach(leg=>{
     leg.children[0].material=giraffeMat;
     const shoe=leg.children[1];shoe.scale.set(1.25,1.35,1.3);shoe.material=MAT(0x17171c,0.7);
     bx(0.4,0.13,0.68,0xe84393,0,-0.99,0.12,leg);
     bx(0.34,0.16,0.2,0xffffff,0,-0.86,0.34,leg);
     for(let l=0;l<3;l++)bx(0.26,0.045,0.07,0xff6ec7,0,-0.78+l*0.02,0.18+l*0.1,leg);
     const aSign=signMesh("A",0.2,0.2,"#17171c","#ffd95e");
     aSign.position.set(0,-0.72,0.3);aSign.rotation.x=-0.5;leg.add(aSign);
   });
   // jupe plissée noire et rose + ceinture + breloque cœur
   const skirt=M(new THREE.CylinderGeometry(0.54,0.98,0.66,14,1,true),
     new THREE.MeshStandardMaterial({color:0x17171c,roughness:0.85,side:THREE.DoubleSide,flatShading:true}),
     0,1.0,0,P.body);
   for(let i=0;i<10;i++){const a=i/10*6.28;
     const pleat=bx(0.17,0.62,0.05,i%2?0xe84393:0x2b2b33,
       Math.cos(a)*0.8,0.98,Math.sin(a)*0.8,P.body);
     pleat.rotation.y=-a+Math.PI/2;pleat.rotation.x=Math.sin(a)*0.32;pleat.rotation.z=-Math.cos(a)*0.32;}
   const belt=M(new THREE.TorusGeometry(0.55,0.09,7,18),MAT(0x2b2b33,0.6),0,1.34,0,P.body);
   belt.rotation.x=Math.PI/2;belt.scale.set(1,0.82,1);
   bx(0.24,0.2,0.07,0xffd95e,0,1.34,0.5,P.body).material=MAT(0xffd95e,0.3,0.85);
   const charm=sph(0.14,0xff6ec7,0.42,1.02,0.55,P.body,1,1.1,0.6);
   cone(0.11,0.2,0xff6ec7,0.42,0.88,0.55,P.body,6).rotation.x=Math.PI;
   // hoodie noir et rose
   bx(0.09,1.0,0.05,0xe84393,0,1.46,0.36,P.body);
   bx(0.98,0.14,0.68,0xe84393,0,1.02,0,P.body);
   [-1,1].forEach(s=>{
     cyl(0.03,0.03,0.55,0xff6ec7,s*0.15,1.68,0.4,P.body,5);
     sph(0.055,0xffd95e,s*0.15,1.39,0.4,P.body);
     const cuff=M(new THREE.TorusGeometry(0.19,0.055,6,14),MAT(0xe84393,0.8),0,-0.62,0,s<0?P.armL:P.armR);
     cuff.rotation.x=Math.PI/2;
     const bracelet=M(new THREE.TorusGeometry(0.17,0.04,6,14),MAT(0xffd95e,0.3,0.85),0,-0.86,0,s<0?P.armL:P.armR);
     bracelet.rotation.x=Math.PI/2;
   });
   const hood=M(new THREE.TorusGeometry(0.42,0.18,8,16),MAT(0x17171c,0.9),0,2.0,-0.2,P.body);
   hood.rotation.x=1.15;
   const dt=signMesh("🌴 DISTRICT",0.62,0.34,"#17171c","#ff9ed2");
   dt.position.set(0.24,1.62,0.38);P.body.add(dt);
   // broderie florale sur la manche gauche
   for(let i=0;i<5;i++)sph(0.09,[0xff6ec7,0xffd95e,0xff8a6b][i%3],
     -0.1+(i%2)*0.18,-0.25-i*0.13,0.16,P.armL);
   chain3D(P.body,0,1.92,0.34,0.32,"A");
   // long cou tacheté
   const neck=cyl(0.27,0.38,1.05,0xf2d492,0,2.42,0.02,P.body,12);
   neck.material=giraffeMat;neck.rotation.x=0.08;
   P.head.position.y=3.02;
   const head=P.head;
   sph(0.47,0xf7e3b0,0,0.14,-0.02,head,0.92,1.0,0.95).material=giraffeMat;
   const muzzle=sph(0.3,0xf7e8c8,0,-0.12,0.38,head,0.92,0.78,1.05);
   [-1,1].forEach(s=>{
     sph(0.055,0x8a5a3a,s*0.11,0.02,0.66,head);
     // grands yeux bruns + cils
     sph(0.13,0xffffff,s*0.24,0.26,0.4,head,1,1.2,0.55);
     sph(0.095,0x5b3a17,s*0.24,0.26,0.48,head,0.9,1.15,0.5);
     sph(0.035,0xffffff,s*0.28,0.34,0.55,head);
     for(let l=0;l<3;l++){const lash=bx(0.16,0.035,0.03,0x141418,s*(0.3+l*0.05),0.42+l*0.03,0.46,head);
       lash.rotation.z=s*(0.5+l*0.25);}
     const brow=bx(0.24,0.05,0.04,0x8a5a3a,s*0.24,0.52,0.44,head);brow.rotation.z=s*-0.15;
     const cheek=sph(0.12,0xff9ed2,s*0.34,-0.06,0.36,head,1,0.7,0.4);
     cheek.material=new THREE.MeshStandardMaterial({color:0xff9ed2,transparent:true,opacity:0.55,roughness:0.8});
     // grandes oreilles + boucles dorées et perles roses
     const ear=sph(0.3,0xf2d492,s*0.56,0.34,-0.04,head,1.15,0.72,0.42);
     ear.material=giraffeMat;ear.rotation.z=s*-0.35;
     sph(0.19,0xf7c8d8,s*0.58,0.32,0.06,head,1.05,0.6,0.3).rotation.z=s*-0.35;
     const hoop=M(new THREE.TorusGeometry(0.11,0.03,6,14),MAT(0xffd95e,0.3,0.9),s*0.62,0.05,0.08,head);
     for(let bI=0;bI<3;bI++)sph(0.05,0xff6ec7,s*0.62,-0.12-bI*0.11,0.1,head);
     // ossicones + nœuds roses
     cyl(0.07,0.09,0.34,0xd9a441,s*0.24,0.72,-0.05,head,8);
     sph(0.11,0x8a5a2b,s*0.24,0.92,-0.05,head);
     [-1,1].forEach(bs=>{const bow=cone(0.15,0.32,0xff4fa3,s*0.24+bs*0.15,0.98,0.02,head,4);
       bow.rotation.z=bs*Math.PI/2.3;bow.scale.z=0.55;});
     sph(0.08,0xe84393,s*0.24,0.98,0.05,head);
   });
   smile(head,0,-0.3,0.6,0.36,0xa85a3a,true);
   // casquette rose ALYBABY + lunettes posées dessus
   cap3D(head,0,0.66,-0.06,0xe84393,"ALYBABY","#ffffff",1.06);
   const shades=sunglasses(head,0,0.86,0.42,0.9);
   shades.rotation.x=-0.42;
   // micro rose à paillettes
   const mic=new THREE.Group();mic.position.set(0,-1.05,0.2);mic.rotation.x=0.55;P.armR.add(mic);
   cyl(0.06,0.07,0.55,0x17171c,0,-0.08,0,mic,8);
   const micHead=sph(0.21,0xff4fa3,0,0.34,0,mic,1,1.15,1);
   micHead.material=new THREE.MeshStandardMaterial({color:0xff4fa3,emissive:0xc2187a,emissiveIntensity:0.85,roughness:0.35,flatShading:true});
   for(let i=0;i<8;i++){const a=i/8*6.28;
     sph(0.035,0xffffff,Math.cos(a)*0.18,0.34+Math.sin(a*2)*0.12,0.14,mic);}
   const micSign=signMesh("ALYBABY",0.34,0.16,"#17171c","#ff9ed2");
   micSign.position.set(0,-0.1,0.08);mic.add(micSign);
   P.weapon=mic;
   const tailCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),
     new THREE.Vector3(0.22,-0.55,-0.42),new THREE.Vector3(0.34,-1.0,-0.55)]);
   const tail=new THREE.Group();tail.position.set(0,1.15,-0.34);P.body.add(tail);P.tail=tail;
   M(new THREE.TubeGeometry(tailCurve,8,0.055,6,false),MAT(0xd9a441,0.9),0,0,0,tail);
   cone(0.14,0.42,0x8a5a2b,0.36,-1.2,-0.58,tail,6).rotation.x=Math.PI;
   P.idlePose="sing";
 }else{ /* djindypirate : capitaine pirate futuriste */
   P=buildPirateCaptain(u);
 }
 return P;
}
function buildPirateCaptain(u){
 /* image modèle : tricorne noir à liseré cyan lumineux, visière futuriste,
    peintures de visage, dreadlocks à perles et plume, manteau noir à
    tuyauterie néon cyan, épaulière tête de mort, sabre d'énergie bleue */
 const P=makeRig({skin:0xc68642,torso:0x1a1c22,sleeves:0x1a1c22,legs:0x23242c,shoes:0x141418,
   scale:u.type==="boss"?1.3:1.12,torsoW:1.08});
 const neon=new THREE.MeshStandardMaterial({color:0x4dd8ff,emissive:0x1b9fd0,emissiveIntensity:2.2,roughness:0.35});
 // manteau long + liserés néon
 const coat=cone(0.78,1.5,0x16181e,0,0.72,-0.08,P.body,10);coat.scale.z=0.78;
 [-1,1].forEach(s=>{
   const pipe=bx(0.07,1.05,0.05,0x4dd8ff,s*0.3,1.42,0.4,P.body);pipe.material=neon;
   const pipe2=bx(0.3,0.07,0.05,0x4dd8ff,s*0.42,1.05,0.38,P.body);pipe2.material=neon;
 });
 const bandolier=bx(0.3,1.35,0.08,0x5b4632,0,1.44,0.38,P.body);bandolier.rotation.z=0.62;
 for(let i=0;i<4;i++)bx(0.2,0.24,0.1,0x7a5c3a,-0.32+i*0.21,1.78-i*0.24,0.44,P.body);
 const buckle=bx(0.34,0.3,0.08,0xc9a24d,0,0.98,0.42,P.body);buckle.material=MAT(0xc9a24d,0.3,0.85);
 // épaulière tête de mort (droite)
 const pauldron=sph(0.42,0x3a3d46,0.72,1.92,0,P.body,1,0.82,1);
 pauldron.material=MAT(0x3a3d46,0.45,0.65);
 sph(0.21,0xf3ead8,0.86,1.98,0.3,P.body,0.9,1,0.75);
 [-1,1].forEach(s=>{sph(0.055,0x141418,0.86+s*0.08,2.02,0.46,P.body);
   const bone=cyl(0.035,0.035,0.42,0xf3ead8,0.86,1.72,0.4,P.body,5);
   bone.rotation.z=s*0.8;});
 const head=P.head;
 humanFace(head,0xc68642,{brow:0x1c1410});
 // peintures tribales sur les joues
 [-1,1].forEach(s=>{for(let i=0;i<3;i++){
   const stripe=bx(0.2,0.045,0.03,0x2b2b33,s*0.32,-0.02-i*0.11,0.4,head);
   stripe.rotation.z=s*(0.5-i*0.18);}});
 const beard=sph(0.38,0x2b2118,0,-0.3,0.12,head,0.9,0.7,0.8);
 beard.material=new THREE.MeshStandardMaterial({color:0x2b2118,transparent:true,opacity:0.8,roughness:0.95});
 // dreadlocks à perles + plume
 [-1,1].forEach(s=>{for(let i=0;i<3;i++){
   const lock=cap(0.075,0.62,0x241a12,s*(0.42+i*0.09),-0.28-i*0.06,-0.05-i*0.12,head);
   lock.rotation.z=s*0.14;
   sph(0.06,0xe8dcc8,s*(0.46+i*0.1),-0.62-i*0.06,0.02-i*0.12,head);
   sph(0.05,0xc9920a,s*(0.44+i*0.1),-0.34-i*0.06,0.06-i*0.12,head);
 }});
 const feather=cone(0.13,0.85,0xd9c4a8,0.58,0.42,-0.3,head,5);
 feather.rotation.z=-0.7;feather.scale.z=0.35;
 // visière futuriste
 const visor=M(rboxGeo(0.92,0.3,0.22),
   new THREE.MeshStandardMaterial({color:0x0a1220,roughness:0.1,metalness:0.7}),0,0.26,0.4,head);
 [-1,1].forEach(s=>{
   const light=bx(0.3,0.07,0.04,0x4dd8ff,s*0.24,0.26,0.53,head);light.material=neon;
   bx(0.16,0.2,0.4,0x1c1c24,s*0.5,0.26,0.18,head);
 });
 // tricorne noir à liseré cyan
 const hat=new THREE.Group();hat.position.set(0,0.62,-0.04);hat.rotation.x=-0.07;head.add(hat);
 const brim=cyl(0.88,0.92,0.09,0x1e2026,0,0,0,hat,18);brim.scale.set(1.12,1,0.92);
 const trim=M(new THREE.TorusGeometry(0.9,0.035,6,32),neon,0,0.03,0,hat);
 trim.rotation.x=Math.PI/2;trim.scale.set(1.12,0.92,1);
 const crown=cyl(0.42,0.55,0.52,0x23252e,0,0.3,0,hat,12);
 [-1,1].forEach(s=>{
   const flap=bx(0.62,0.5,0.1,0x1e2026,s*0.68,0.24,0.08,hat);
   flap.rotation.z=s*-0.55;flap.rotation.y=s*0.35;
   const ftrim=bx(0.62,0.06,0.12,0x4dd8ff,s*0.8,0.46,0.14,hat);ftrim.material=neon;ftrim.rotation.z=s*-0.55;
 });
 const emblem=signMesh("☠",0.4,0.4,"#23252e","#c9d4dc");
 emblem.position.set(0,0.34,0.52);hat.add(emblem);
 // sabre d'énergie bleue
 const saber=new THREE.Group();saber.position.set(0,-1.05,0.16);P.armR.add(saber);
 cyl(0.055,0.065,0.42,0x2b2b33,0,0.05,0,saber,8);
 const blade=cyl(0.035,0.06,1.65,0x4dd8ff,0,1.05,0,saber,8);
 blade.material=new THREE.MeshStandardMaterial({color:0xaee9ff,emissive:0x1b9fd0,emissiveIntensity:3.2,roughness:0.2});
 const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.soft,color:0x4dd8ff,
   transparent:true,opacity:0.65,depthWrite:false,blending:THREE.AdditiveBlending}));
 glow.scale.set(1.7,3.2,1);glow.position.y=1.05;saber.add(glow);
 saber.rotation.x=0.45;P.weapon=saber;P.saberGlow=glow;
 return P;
}
function buildUnitMesh(u){
 let P;
 if(u.type==="hero")P=buildHeroMesh(u);
 else if(u.type==="boss")P=buildPirateCaptain(u);
 else if(u.type==="villager"){
   const shirts=[0xf2b705,0x2ee6a8,0xff8a6b,0x4dd8ff,0xff6ec7,0x7ed957];
   const skins=[0xe8b07d,0xc68642,0x8a5a33,0xf0c8a0];
   const shirt=shirts[u.id%shirts.length],skin=skins[u.id%skins.length];
   P=makeRig({skin,torso:shirt,sleeves:shirt,legs:0x5b4632,shoes:0x6b4226,scale:0.94});
   humanFace(P.head,skin,{});
   const hair=sph(0.48,[0x2b1d12,0x4a2f18,0x141418,0x6b4a2f][u.id%4],0,0.36,-0.07,P.head,0.97,0.72,0.95);
   if(u.id%3!==0){ // chapeau de paille
     const brim=cyl(0.72,0.76,0.06,0xe3c078,0,0.56,0,P.head,16);
     brim.material=texMat(TEX.thatch,0xffffff);
     cyl(0.4,0.46,0.34,0xe3c078,0,0.74,0,P.head,14).material=texMat(TEX.thatch,0xffffff);
     cyl(0.47,0.48,0.13,[0xc22f2f,0x2b7fd4,0xe84393][u.id%3],0,0.64,0,P.head,14);
   }
   // outil : hache / pioche
   const tool=new THREE.Group();tool.position.set(0,-1.05,0.14);P.armR.add(tool);
   cyl(0.04,0.045,0.85,0x8a5a2b,0,0.3,0,tool,6);
   const blade=bx(0.34,0.3,0.07,0x9aa6b0,0.18,0.68,0,tool);
   blade.material=MAT(0x9aa6b0,0.35,0.85);
   tool.rotation.x=0.5;P.tool=tool;
   // sac de récolte sur le dos
   const sack=sph(0.4,0xc9a05e,0,1.5,-0.52,P.body,0.95,1.15,0.8);
   sack.visible=false;P.sack=sack;
 }else if(u.type==="soldier"){
   P=makeRig({skin:0xe0ac69,torso:0x2b5ea8,sleeves:0x2b5ea8,legs:0x2b3a4a,shoes:0x22222a,scale:1.0});
   // cuirasse + emblème palmier
   const cuirass=rbx(0.86,0.78,0.16,0x8fb8dd,0,1.52,0.3,P.body);
   cuirass.material=MAT(0x8fb8dd,0.35,0.75);
   const emb=signMesh("🌴",0.44,0.44,"#2b5ea8","#ffd95e");
   emb.position.set(0,1.58,0.42);P.body.add(emb);
   [-1,1].forEach(s=>sph(0.27,0x5a86b8,s*0.62,1.9,0,P.body,1,0.8,1)
     .material=MAT(0x5a86b8,0.4,0.7));
   humanFace(P.head,0xe0ac69,{});
   const helm=sph(0.53,0x9fb8cc,0,0.3,-0.03,P.head,1,0.82,1);
   helm.material=MAT(0x9fb8cc,0.3,0.85);
   cyl(0.56,0.58,0.12,0x7d9ab5,0,0.24,0,P.head,16).material=MAT(0x7d9ab5,0.35,0.8);
   const plume=bx(0.12,0.5,0.85,0xf04e36,0,0.82,-0.05,P.head);
   plume.rotation.x=0.15;
   bx(0.14,0.5,0.06,0x7d9ab5,0,-0.02,0.48,P.head);
   // lance + bouclier
   const spear=new THREE.Group();spear.position.set(0,-1.05,0.14);P.armR.add(spear);
   cyl(0.04,0.045,2.5,0x8a5a2b,0,0.7,0,spear,6);
   cone(0.11,0.48,0xd9e4ec,0,2.15,0,spear,6).material=MAT(0xd9e4ec,0.25,0.9);
   spear.rotation.x=0.35;P.weapon=spear;
   const shield=cyl(0.52,0.52,0.12,0x2b7fd4,0,-0.75,0.3,P.armL,16);
   shield.rotation.x=Math.PI/2;
   sph(0.18,0xffd95e,0,-0.75,0.42,P.armL).material=MAT(0xffd95e,0.3,0.85);
   const semb=signMesh("🌴",0.5,0.5,"#2b7fd4","#ffffff");
   semb.position.set(0,-0.48,0.4);P.armL.add(semb);
 }else if(u.type==="archer"){
   P=makeRig({skin:0xc68642,torso:0x2e7d46,sleeves:0x2e7d46,legs:0x3a4a2b,shoes:0x4a3220,scale:1.0});
   const vest=rbx(0.84,0.72,0.15,0x6b4a2a,0,1.52,0.3,P.body);vest.material=MAT(0x6b4a2a,0.8);
   const emb=signMesh("🌴",0.42,0.42,"#2e7d46","#ffd95e");emb.position.set(0,1.58,0.42);P.body.add(emb);
   humanFace(P.head,0xc68642,{});
   const hood=cone(0.56,0.85,0x1e6b3a,0,0.52,-0.06,P.head,10);hood.rotation.x=-0.18;
   const brim=cyl(0.58,0.62,0.1,0x1e6b3a,0,0.28,0,P.head,14);
   // carquois dans le dos
   const quiver=cyl(0.17,0.2,0.85,0x8a5a2b,0.34,1.62,-0.42,P.body,8);quiver.rotation.z=-0.35;
   [-0.08,0.06].forEach(dx=>{cyl(0.025,0.025,0.7,0xd9c49a,0.34+dx,2.2,-0.42,P.body,5);
     cone(0.09,0.24,0xff6ec7,0.34+dx,2.58,-0.42,P.body,5);});
   // arc dans la main gauche + flèche
   const bow=new THREE.Group();bow.position.set(0,-1.0,0.22);P.armL.add(bow);
   const arc=M(new THREE.TorusGeometry(0.78,0.05,7,20,Math.PI*1.15),MAT(0x7a4a22,0.8),0,0,0,bow);
   arc.rotation.z=Math.PI*0.42;
   cyl(0.012,0.012,1.42,0xf3ead8,-0.62,0,0,bow,4);
   const arrow=cyl(0.025,0.025,1.05,0xd9c49a,-0.1,0,0.05,bow,5);arrow.rotation.z=Math.PI/2;
   const tip=cone(0.07,0.24,0xd9e4ec,0.52,0,0.05,bow,6);tip.rotation.z=-Math.PI/2;
   tip.material=MAT(0xd9e4ec,0.25,0.9);
   bow.rotation.x=0.25;P.weapon=bow;
 }else if(u.type==="cavalry"){
   P=makeRig({skin:0xe0ac69,torso:0xa81f52,sleeves:0xa81f52,legs:0x3a2430,shoes:0x22222a,scale:1.0});
   P.bodyBaseY=1.12;P.body.position.y=1.12;
   const cuirass=rbx(0.86,0.78,0.16,0xe8b84b,0,1.52,0.3,P.body);cuirass.material=MAT(0xe8b84b,0.35,0.8);
   const emb=signMesh("🌴",0.44,0.44,"#a81f52","#ffd95e");emb.position.set(0,1.58,0.42);P.body.add(emb);
   [-1,1].forEach(sd=>sph(0.27,0xc22f6e,sd*0.62,1.9,0,P.body,1,0.8,1));
   humanFace(P.head,0xe0ac69,{});
   const helm=sph(0.53,0xe8b84b,0,0.3,-0.03,P.head,1,0.82,1);helm.material=MAT(0xe8b84b,0.3,0.85);
   const plume=bx(0.12,0.55,0.9,0xff6ec7,0,0.85,-0.08,P.head);plume.rotation.x=0.2;
   // lance de cavalerie
   const spear=new THREE.Group();spear.position.set(0,-1.05,0.14);P.armR.add(spear);
   cyl(0.04,0.045,3.0,0x8a5a2b,0,0.85,0,spear,6);
   cone(0.12,0.55,0xd9e4ec,0,2.6,0,spear,6).material=MAT(0xd9e4ec,0.25,0.9);
   const pennant=bx(0.62,0.3,0.04,0xff6ec7,0.34,2.25,0,spear);
   spear.rotation.x=0.5;P.weapon=spear;
   // jambes du cavalier écartées sur le cheval
   P.legL.rotation.set(-0.55,0,0.62);P.legR.rotation.set(-0.55,0,-0.62);
   P.legL=null;P.legR=null;
   // cheval tropical
   const horse=new THREE.Group();P.root.add(horse);
   const coat=0x8a5a33,coatD=0x6b4226;
   const hbody=sph(0.85,coat,0,1.32,-0.1,horse,0.82,0.78,1.55);
   const neck=bx(0.52,1.05,0.62,coat,0,1.95,0.95,horse);neck.rotation.x=0.55;
   const hhead=bx(0.46,0.55,1.0,coat,0,2.32,1.45,horse);hhead.rotation.x=0.35;
   bx(0.4,0.34,0.42,0xc9a05e,0,2.14,1.92,horse).rotation.x=0.35;
   [-1,1].forEach(sd=>{
     cone(0.11,0.36,coatD,sd*0.17,2.78,1.18,horse,6);
     sph(0.075,0x1c1410,sd*0.24,2.42,1.62,horse);
     sph(0.05,0x3a2410,sd*0.13,2.05,2.12,horse);
   });
   const mane=bx(0.16,1.15,0.5,0x2b1d12,0,2.15,0.72,horse);mane.rotation.x=0.55;
   const tail=cyl(0.09,0.16,1.15,0x2b1d12,0,1.35,-1.42,horse,7);tail.rotation.x=-0.5;
   // selle + couverture colorée + bride
   bx(1.05,0.16,1.15,0xc22f6e,0,1.86,-0.12,horse);
   bx(0.78,0.2,0.85,0x6b4226,0,2.0,-0.12,horse);
   sph(0.14,0xffd95e,0,2.14,0.32,horse).material=MAT(0xffd95e,0.3,0.85);
   const bridle=M(new THREE.TorusGeometry(0.34,0.035,6,16),MAT(0xc22f2f,0.7),0,2.28,1.72,horse);
   bridle.rotation.x=1.15;
   P.legs=[];
   [[-0.42,0.72],[0.42,0.72],[-0.42,-0.88],[0.42,-0.88]].forEach(pos=>{
     const leg=new THREE.Group();leg.position.set(pos[0],1.05,pos[1]);horse.add(leg);
     cyl(0.15,0.11,1.0,coat,0,-0.48,0,leg,8);
     bx(0.26,0.16,0.34,0x3a2a17,0,-1.0,0.05,leg);
     P.legs.push(leg);
   });
 }else if(u.type==="pirate"){
   const skins=[0xd99a5f,0xb87a4a,0xe8b07d];
   const skin=skins[u.id%3];
   P=makeRig({skin,torso:0xf3ead8,sleeves:0xc22f2f,legs:0x3a3a42,shoes:0x241a12,scale:1.0});
   P.torso.material=new THREE.MeshStandardMaterial({map:heroTex("pirate"),roughness:0.88,flatShading:true});
   const sash=bx(0.3,0.24,0.7,0xc9920a,0,1.02,0,P.body);
   humanFace(P.head,skin,{brow:0x1c1410});
   const beard=sph(0.4,0x2b1d12,0,-0.28,0.12,P.head,0.92,0.78,0.82);
   beard.material=new THREE.MeshStandardMaterial({color:0x2b1d12,transparent:true,opacity:0.9,roughness:0.95});
   // bandana + nœud
   const band=sph(0.51,[0xc22f2f,0x16181c,0x7a1f4d][u.id%3],0,0.34,-0.04,P.head,1,0.72,0.98);
   sph(0.13,band.material.color.getHex(),0.48,0.42,-0.18,P.head);
   const tailB=bx(0.2,0.55,0.06,band.material.color.getHex(),0.55,0.08,-0.24,P.head);
   tailB.rotation.z=0.3;
   if(u.id%2===0){ // cache-œil
     const patch=cyl(0.14,0.14,0.05,0x111111,0.17,0.2,0.46,P.head,12);
     patch.rotation.x=Math.PI/2;
     const strap=bx(0.85,0.06,0.04,0x111111,0,0.34,0.44,P.head);strap.rotation.z=0.35;
   }
   const earring=M(new THREE.TorusGeometry(0.1,0.03,6,12),MAT(0xffd95e,0.3,0.9),-0.48,-0.14,0,P.head);
   // sabre d'abordage
   const cutlass=new THREE.Group();cutlass.position.set(0,-1.05,0.14);P.armR.add(cutlass);
   cyl(0.05,0.06,0.36,0x5b3a17,0,0.02,0,cutlass,7);
   const guard=M(new THREE.TorusGeometry(0.16,0.035,6,12,Math.PI),MAT(0xc9920a,0.3,0.85),0.1,0.2,0,cutlass);
   const blade=bx(0.16,1.25,0.045,0xd9e4ec,0.06,0.85,0,cutlass);
   blade.material=MAT(0xd9e4ec,0.25,0.9);blade.rotation.z=-0.08;
   cutlass.rotation.x=0.45;P.weapon=cutlass;
   if(u.id%3===0){const hook=M(new THREE.TorusGeometry(0.2,0.045,6,12,Math.PI*1.3),
     MAT(0xb9c6d0,0.3,0.9),0,-1.12,0.1,P.armL);hook.rotation.z=2.4;}
 }else if(u.type==="crab"){
   const root=new THREE.Group(),body=new THREE.Group();root.add(body);
   P={root,body,legs:[]};
   const shell=sph(0.85,0xe04a2e,0,0.72,0,body,1.25,0.62,1);
   sph(0.7,0xf2704a,0,0.92,-0.08,body,1.15,0.5,0.9);
   for(let i=0;i<5;i++)cone(0.11,0.34,0xc23a20,-0.55+i*0.28,1.22,-0.3,body,5);
   [-1,1].forEach(s=>{
     cyl(0.06,0.07,0.55,0xc23a20,s*0.3,1.25,0.62,body,6);
     sph(0.17,0xffffff,s*0.3,1.58,0.66,body);
     sph(0.085,0x141418,s*0.3,1.6,0.8,body);
     // pinces
     const claw=new THREE.Group();claw.position.set(s*0.95,0.72,0.62);body.add(claw);
     M(capGeo(0.17,0.4),MAT(0xe04a2e,0.8),s*0.22,0,0.18,claw).rotation.z=s*1.1;
     sph(0.4,0xf04e36,s*0.52,0.16,0.48,claw,0.85,1,1.15);
     const pincer=cone(0.24,0.62,0xff7a52,s*0.6,0.52,0.72,claw,7);
     pincer.rotation.x=0.7;pincer.rotation.z=s*-0.4;
     P[s<0?"armL":"armR"]=claw;
     for(let l=0;l<3;l++){
       const leg=new THREE.Group();leg.position.set(s*0.85,0.55,0.35-l*0.42);body.add(leg);
       const seg=M(capGeo(0.09,0.55),MAT(0xc23a20,0.85),s*0.42,-0.18,0,leg);
       seg.rotation.z=s*1.15;
       const seg2=M(capGeo(0.07,0.5),MAT(0xe04a2e,0.85),s*0.85,-0.5,0,leg);
       seg2.rotation.z=s*0.35;
       P.legs.push(leg);
     }
   });
   smile(body,0,0.55,0.82,0.4,0x7a1f10,true);
   root.scale.setScalar(u.jungleBoss||u.clanBoss?1.5:1.12);
 }else if(u.type==="boar"){
   const root=new THREE.Group(),body=new THREE.Group();root.add(body);
   P={root,body,legs:[]};
   const torso=sph(0.95,0x7a5230,0,1.05,-0.1,body,0.95,0.92,1.3);
   sph(0.8,0x8a5f38,0,1.3,0.35,body,0.95,0.85,0.95);
   const head=new THREE.Group();head.position.set(0,1.28,1.05);body.add(head);P.head=head;
   sph(0.55,0x8a5f38,0,0,0,head,0.95,0.92,1);
   const snout=cyl(0.3,0.36,0.5,0xc98d7a,0,-0.14,0.52,head,12);
   snout.rotation.x=Math.PI/2;
   [-1,1].forEach(s=>{
     sph(0.07,0x5b3a2e,s*0.13,-0.14,0.78,head);
     sph(0.1,0x141418,s*0.3,0.24,0.44,head);
     sph(0.035,0xffffff,s*0.33,0.3,0.52,head);
     const brow=bx(0.26,0.08,0.06,0x4a2f18,s*0.3,0.42,0.44,head);brow.rotation.z=s*0.35;
     const tusk=cone(0.09,0.62,0xf7ecd2,s*0.42,-0.34,0.5,head,7);
     tusk.rotation.x=2.5;tusk.rotation.z=s*-0.5;
     const ear=cone(0.2,0.44,0x6b4526,s*0.42,0.52,-0.08,head,5);
     ear.rotation.z=s*-0.4;ear.scale.z=0.55;
   });
   for(let i=0;i<7;i++)cone(0.13,0.5,0x4a2f18,0,1.95-Math.abs(i-3)*0.09,0.75-i*0.3,body,4)
     .rotation.x=-0.35;
   [[-0.5,0.62],[0.5,0.62],[-0.5,-0.78],[0.5,-0.78]].forEach(p=>{
     const leg=new THREE.Group();leg.position.set(p[0],0.78,p[1]);body.add(leg);
     M(capGeo(0.19,0.42),MAT(0x6b4526,0.9),0,-0.36,0,leg);
     bx(0.3,0.16,0.42,0x3a2a1c,0,-0.72,0.06,leg);
     P.legs.push(leg);
   });
   const tailCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),
     new THREE.Vector3(0.16,0.3,-0.3),new THREE.Vector3(-0.1,0.55,-0.42)]);
   const tail=new THREE.Group();tail.position.set(0,1.35,-1.25);body.add(tail);P.tail=tail;
   M(new THREE.TubeGeometry(tailCurve,8,0.055,5,false),MAT(0x6b4526,0.9),0,0,0,tail);
   if(u.jungleBoss||u.clanBoss){
     const crown=new THREE.Group();crown.position.set(0,0.72,-0.05);head.add(crown);
     cyl(0.42,0.46,0.3,0xffd95e,0,0,0,crown,12).material=MAT(0xffd95e,0.28,0.9);
     for(let i=0;i<6;i++){const a=i/6*6.28;
       cone(0.12,0.42,0xffd95e,Math.cos(a)*0.4,0.32,Math.sin(a)*0.4,crown,5)
         .material=MAT(0xffd95e,0.28,0.9);}
     sph(0.13,0xe02b3c,0,0.02,0.46,crown);
     root.scale.setScalar(1.55);
   }else root.scale.setScalar(1.08);
 }else if(u.type==="snake"){
   const root=new THREE.Group(),body=new THREE.Group();root.add(body);
   P={root,body,segments:[]};
   for(let i=0;i<9;i++){
     const seg=sph(0.42-i*0.032,i%2?0x2e9e5b:0x35b45e,0,0.42,-i*0.52,body,1,0.82,1.25);
     sph(0.3-i*0.024,0xd9e8a8,0,0.26,-i*0.52,body,0.85,0.6,1.1);
     P.segments.push(seg);
   }
   const head=new THREE.Group();head.position.set(0,0.85,0.55);body.add(head);P.head=head;
   const skull=sph(0.46,0x2e9e5b,0,0,0,head,0.95,0.82,1.15);
   const hood=sph(0.62,0x278a43,0,0.05,-0.34,head,1.25,1.15,0.4);
   sph(0.4,0xd9e8a8,0,-0.05,-0.18,head,1.05,1,0.35);
   [-1,1].forEach(s=>{
     sph(0.13,0xffd95e,s*0.24,0.18,0.4,head);
     sph(0.06,0x141418,s*0.24,0.18,0.52,head,0.5,1.2,0.5);
     const brow=bx(0.26,0.07,0.06,0x14532d,s*0.24,0.36,0.42,head);brow.rotation.z=s*0.3;
     cone(0.045,0.26,0xffffff,s*0.16,-0.3,0.44,head,5).rotation.x=Math.PI;
   });
   const tongue=new THREE.Group();tongue.position.set(0,-0.16,0.52);head.add(tongue);P.tongue=tongue;
   bx(0.07,0.03,0.42,0xe02b3c,0,0,0.2,tongue);
   [-1,1].forEach(s=>{const fork=bx(0.045,0.03,0.24,0xe02b3c,s*0.07,0,0.5,tongue);
     fork.rotation.y=s*0.45;});
   root.scale.setScalar(1.05);
 }else{
   P=makeRig({skin:0xe0ac69,torso:u.color||"#888888",legs:0x333333});
   humanFace(P.head,0xe0ac69,{});
 }
 /* anneau de sélection, aura héros, barre de vie, nom */
 const isHero=u.type==="hero",isBoss=u.type==="boss";
 const ringR=isBoss?1.05:isHero?0.78:0.60;
 const ring=M(new THREE.RingGeometry(ringR,ringR+0.24,36),
   new THREE.MeshBasicMaterial({color:0xffd95e,transparent:true,opacity:1,side:THREE.DoubleSide,depthWrite:false,depthTest:false}),
   0,0.16,0,P.root);
 ring.rotation.x=-Math.PI/2;ring.castShadow=false;ring.receiveShadow=false;
 ring.visible=false;ring.renderOrder=8;P.ring=ring;
 if(isHero||isBoss){
   const aura=M(new THREE.RingGeometry(ringR+0.13,ringR+0.25,36),
     new THREE.MeshBasicMaterial({color:isBoss?0x4dd8ff:0xc792ff,transparent:true,opacity:0.32,
       side:THREE.DoubleSide,depthWrite:false}),0,0.07,0,P.root);
   aura.rotation.x=-Math.PI/2;aura.castShadow=false;aura.renderOrder=2;P.aura=aura;
   const label=makeHeroLabel(u);
   label.position.y=isBoss?3.8:u.heroId==="alybaby"?4.05:3.42;P.root.add(label);P.label=label;P.labelLevel=u.level;
   const ready=emojiSprite("✨",0.55);ready.position.set(0.82,u.heroId==="alybaby"?3.3:2.9,0);
   ready.visible=false;P.root.add(ready);P.readyIcon=ready;
 }
 const blob=M(new THREE.CircleGeometry(isBoss?1.05:isHero?0.78:u.type==="cavalry"?0.95:0.58,24),
   new THREE.MeshBasicMaterial({color:0x0a2a14,transparent:true,opacity:0.34,depthWrite:false}),0,0.045,0,P.root);
 blob.rotation.x=-Math.PI/2;blob.castShadow=false;blob.receiveShadow=false;blob.renderOrder=1;
 const bar=makeBar(isBoss?1.7:1.0);
 bar.position.y=isBoss?3.3:u.heroId==="alybaby"?3.25:isHero?2.98:u.type==="cavalry"?4.05:u.type==="crab"?2.2:u.type==="snake"?1.9:2.9;
 P.root.add(bar);P.bar=bar;
 const stun=emojiSprite("💫",0.85);stun.position.y=bar.position.y+0.55;
 stun.visible=false;P.root.add(stun);P.stunIcon=stun;
 const unitScale=u.type==="hero"?(!G.started&&u.y>1100?1.55:1.02):u.type==="boss"?1.08:
   (u.type==="villager"||isTroop(u)||u.type==="pirate")?0.82:0.88;
 P.root.scale.multiplyScalar(unitScale);
 P.root.userData.baseScale=P.root.scale.x;
 P.prevX=u.x;P.prevY=u.y;P.phase=Math.random()*6;P.face=u.team==="enemy"?-2.2:0.12;P.speedSm=0;
 [P.head,P.armL,P.armR,P.armL2,P.armR2,P.legL,P.legR,P.jaw,P.tail,P.trunk,P.deck,P.tongue]
   .forEach(part=>{if(part)part.userData.animPart=true;});
 if(P.legs)P.legs.forEach(leg=>leg.userData.animPart=true);
 const keepU=new Set([P.ring,P.bar,P.stunIcon,blob]);
 if(P.aura)keepU.add(P.aura);
 if(P.label)keepU.add(P.label);
 if(P.readyIcon)keepU.add(P.readyIcon);
 if(P.sack)keepU.add(P.sack);
 if(P.tool)keepU.add(P.tool);
 if(P.vinyl)keepU.add(P.vinyl);
 if(P.segments)P.segments.forEach(seg=>keepU.add(seg));
 mergeStatic(P.root,keepU);
 return P;
}
function buildNodeMesh(n){
 const grp=new THREE.Group();const anim={glows:[],flags:[],spinners:[],bobbers:[],flames:[]};
 grp.userData.anim=anim;
 if(n.kind==="tree"){
   const trunk=cyl(0.17,0.32,2.5,0x6b4226,0,1.25,0,grp,7);
   trunk.material=texMat(TEX.wood,0xffffff);
   [[0,2.85,0,1.12],[0.72,3.25,0.25,0.82],[-0.68,3.2,-0.2,0.78],[0.2,3.7,-0.35,0.74],
    [-0.3,3.6,0.42,0.7],[0.5,2.45,-0.5,0.66]].forEach((b,i)=>{
     const blob=M(new THREE.IcosahedronGeometry(b[3],1),
       MAT([0x1e7d46,0x27a35c,0x1e9e57,0x2fbf71][i%4],0.92),b[0],b[1],b[2],grp);
     blob.scale.y=0.82;});
   for(let i=0;i<5;i++)sph(0.13,i%2?0xffd95e:0xff8a3c,
     Math.cos(i*2.5)*1.05,2.9+((i*37)%3)*0.35,Math.sin(i*2.5)*0.95,grp);
 }else if(n.kind==="palm"){
   palmTree3D(grp,0,0,0,0.98,0.05);
   sph(0.3,0x6b4226,0.55,0.28,0.75,grp);sph(0.26,0x8a5a2b,0.95,0.24,0.45,grp);
 }else if(n.kind==="bush"){
   [[0,0,1.0],[-0.62,0.3,0.72],[0.62,0.25,0.76],[0.1,-0.55,0.7]].forEach((c,i)=>{
     const bush=M(new THREE.IcosahedronGeometry(c[2]*0.72,1),
       MAT(i%2?0x1e7d46:0x27a35c,0.92),c[0],0.5,c[1],grp);
     bush.scale.y=0.78;});
   for(let i=0;i<4;i++){const a=i/4*6.28+0.6,x=Math.cos(a)*0.62,z=Math.sin(a)*0.52;
     cyl(0.17,0.21,0.46,0xf2b705,x,0.82,z,grp,8);
     for(let l=0;l<3;l++){const leaf=cone(0.08,0.4,0x1e9e57,x,1.2,z,grp,4);
       leaf.rotation.set(Math.sin(l*2.1)*0.5,0,Math.cos(l*2.1)*0.5);}}
 }else if(n.kind==="rock"){
   const rock=M(new THREE.DodecahedronGeometry(0.95,0),MAT(0x8d979e,0.95),0,0.62,0,grp);
   rock.rotation.set(0.6,1.4,0.2);rock.scale.y=0.85;
   const rock2=M(new THREE.DodecahedronGeometry(0.55,0),MAT(0x7d8791,0.95),0.85,0.38,0.45,grp);
   rock2.rotation.set(1.8,0.4,0);
   for(let i=0;i<5;i++){const a=i/5*6.28;
     const peb=M(new THREE.DodecahedronGeometry(0.28,0),MAT(0xaab4bc,0.95),
       Math.cos(a)*0.78,0.28,Math.sin(a)*0.68,grp);
     peb.rotation.set(i*1.2,i*2.0,0);}
 }else if(n.kind==="farm"){
   // la ferme elle-même est le modèle : juste anneau + icône
 }else if(n.type==="wood"){
   palmTree3D(grp,-0.9,0,0.3,1.05,0.06);
   palmTree3D(grp,1.0,0,0.7,0.9,-0.1).rotation.y=2.2;
   palmTree3D(grp,0.15,0,-0.75,0.78,0.14).rotation.y=4.1;
   sph(0.34,0x6b4226,-0.2,0.3,1.15,grp);sph(0.3,0x8a5a2b,0.45,0.26,1.3,grp);
   for(let i=0;i<4;i++){const log=cyl(0.17,0.17,1.5,0xa9743f,-1.25,0.2+i*0.02,1.25,grp,8);
     log.rotation.z=Math.PI/2;log.rotation.y=i*0.22;}
 }else if(n.type==="food"){
   [[-0.85,0.25,1.05],[0.8,0.4,1.15],[0,-0.65,1.3],[-0.2,0.95,0.9]].forEach((c,i)=>{
     const bush=M(new THREE.IcosahedronGeometry(c[2]*0.72,1),
       MAT(i%2?0x1e7d46:0x27a35c,0.92),c[0],0.62,c[1],grp);
     bush.scale.y=0.78;
   });
   for(let i=0;i<7;i++){
     const a=i/7*6.28,x=Math.cos(a)*0.95,z=Math.sin(a)*0.8+0.15;
     cyl(0.2,0.25,0.52,0xf2b705,x,0.95+((i*37)%3)*0.22,z,grp,8);
     for(let l=0;l<4;l++){const leaf=cone(0.09,0.45,0x1e9e57,x,1.38+((i*37)%3)*0.22,z,grp,4);
       leaf.rotation.set(Math.sin(l*1.57)*0.55,0,Math.cos(l*1.57)*0.55);}
   }
   for(let i=0;i<9;i++)sph(0.13,i%2?0xff5a7a:0xff8a3c,
     Math.cos(i*2.4)*1.25,0.75+((i*53)%4)*0.2,Math.sin(i*2.4)*1.0+0.15,grp);
 }else if(n.type==="stone"){
   [[-0.95,0.35,1.05],[0.9,0.5,1.25],[0,-0.7,1.45],[0.25,1.05,0.85]].forEach((c,i)=>{
     const rock=M(new THREE.DodecahedronGeometry(c[2]*0.72,0),MAT(i%2?0x7d8791:0x9aa6b0,0.95),
       c[0],0.55,c[1],grp);
     rock.rotation.set(i*1.3,i*2.1,0);rock.scale.y=0.82;
   });
   for(let i=0;i<7;i++){const a=i/7*6.28;
     const peb=M(new THREE.DodecahedronGeometry(0.24,0),MAT(0xb8c2ca,0.95),
       Math.cos(a)*1.25,0.24,Math.sin(a)*1.0+0.15,grp);
     peb.rotation.set(i,i*1.7,0);}
 }else{
   [[-0.95,0.35,1.05],[0.9,0.5,1.25],[0,-0.7,1.45],[0.25,1.05,0.85]].forEach((c,i)=>{
     const rock=M(new THREE.DodecahedronGeometry(c[2]*0.72,0),MAT(i%2?0x7d8791:0x8d979e,0.95),
       c[0],0.55,c[1],grp);
     rock.rotation.set(i*1.3,i*2.1,0);rock.scale.y=0.82;
   });
   for(let i=0;i<9;i++){
     const a=i/9*6.28,x=Math.cos(a)*(0.55+((i*41)%3)*0.4),z=Math.sin(a)*0.8+0.2;
     const cry=cone(0.17,0.62,0xffd95e,x,1.0+((i*29)%3)*0.3,z,grp,5);
     cry.material=new THREE.MeshStandardMaterial({color:0xffd95e,emissive:0xc9920a,
       emissiveIntensity:0.85,roughness:0.3,metalness:0.6,flatShading:true});
     cry.rotation.set(Math.sin(a)*0.4,0,Math.cos(a)*0.4);
   }
   // pioche plantée + wagonnet
   const pick=new THREE.Group();pick.position.set(1.35,0.75,1.15);pick.rotation.z=0.6;grp.add(pick);
   cyl(0.045,0.05,1.25,0x8a5a2b,0,0.4,0,pick,6);
   const pickHead=M(new THREE.TorusGeometry(0.5,0.06,6,12,Math.PI),MAT(0x9aa6b0,0.35,0.85),0,1.05,0,pick);
   pickHead.rotation.z=0.2;
   bx(1.05,0.55,0.8,0x6b5138,-1.45,0.62,1.25,grp).material=texMat(TEX.wood,0xffffff);
   sph(0.3,0xffd95e,-1.6,1.0,1.2,grp).material=MAT(0xffd95e,0.3,0.8);
   sph(0.24,0xffe27a,-1.25,1.02,1.38,grp).material=MAT(0xffe27a,0.3,0.8);
   [-0.32,0.32].forEach(dx=>[-0.3,0.3].forEach(dz=>{
     const wheel=cyl(0.19,0.19,0.09,0x333333,-1.45+dx,0.2,1.25+dz,grp,12);
     wheel.rotation.x=Math.PI/2;}));
 }
 const iconY=n.kind==="tree"?5.1:n.kind==="palm"?4.6:n.kind==="farm"?3.4:
   (n.kind==="bush"||n.kind==="rock")?2.0:3.15;
 const icon=emojiSprite({food:"🍍",wood:"🪵",gold:"🪙",stone:"🪨"}[n.type],0.85);
 icon.position.y=iconY;grp.add(icon);grp.userData.icon=icon;grp.userData.iconY=iconY;
 const bar=makeBar(1.5);bar.position.y=iconY-0.62;grp.add(bar);grp.userData.bar=bar;
 const ring=M(new THREE.RingGeometry(1.85,2.02,36),
   new THREE.MeshBasicMaterial({color:0x7dffc4,transparent:true,opacity:0.95,side:THREE.DoubleSide,depthWrite:false}),
   0,0.1,0,grp);
 ring.rotation.x=-Math.PI/2;ring.castShadow=false;ring.visible=false;ring.renderOrder=3;
 grp.userData.ring=ring;
 mergeStatic(grp,new Set([icon,bar,ring]));
 return grp;
}

/* ---------- effets 3D : ondes de pouvoir, marqueurs, particules ---------- */
const fxRings=[],fxMarkers=[],fxFlashes=[];
let sparkPts=null,smokePts=null,boltLines=[],projPool=[],zoneMeshes=[];
function spawnShockwave(x,y,color,maxR){
 if(!scene)return;
 const ring=M(new THREE.RingGeometry(0.86,1.0,44),
   new THREE.MeshBasicMaterial({color:new THREE.Color(color),transparent:true,opacity:0.95,
     side:THREE.DoubleSide,depthWrite:false}),toX(x),terrainHeight(x,y)+0.35,toZ(y),scene);
 ring.rotation.x=-Math.PI/2;ring.castShadow=false;ring.receiveShadow=false;ring.renderOrder=6;
 fxRings.push({mesh:ring,t:0,maxR:(maxR||230)*W2U});
 const flash=new THREE.PointLight(new THREE.Color(color),60,26,1.8);
 flash.position.set(toX(x),terrainHeight(x,y)+3.2,toZ(y));scene.add(flash);
 fxFlashes.push({light:flash,t:0});
 if(!reducedMotion)camShake=Math.min(0.55,camShake+0.28);
}
let destMarker=null;
function spawnMarker(x,y,color){
 if(!scene)return;
 const grp=new THREE.Group();
 grp.position.set(toX(x),terrainHeight(x,y)+0.34,toZ(y));scene.add(grp);
 const mat=new THREE.MeshBasicMaterial({color:new THREE.Color(color),transparent:true,
   opacity:0.98,side:THREE.DoubleSide,depthWrite:false,depthTest:false});
 const ring=M(new THREE.RingGeometry(0.85,1.2,36),mat,0,0,0,grp);
 ring.rotation.x=-Math.PI/2;ring.castShadow=false;ring.receiveShadow=false;ring.renderOrder=9;
 const ring2=M(new THREE.RingGeometry(0.34,0.52,28),mat,0,0.03,0,grp);
 ring2.rotation.x=-Math.PI/2;ring2.castShadow=false;ring2.renderOrder=9;
 const pin=cone(0.34,1.15,new THREE.Color(color).getHex(),0,1.5,0,grp,10);
 pin.material=mat;pin.rotation.x=Math.PI;pin.castShadow=false;pin.renderOrder=9;
 fxMarkers.push({mesh:grp,t:0,pin});
}
const fxSmoke=[];
function spawnFxSmoke(x,y,z,color,big){
 if(fxSmoke.length>90)return;
 fxSmoke.push({x,y,z:z||3,vx:(Math.random()-.5)*0.7,vy:(Math.random()-.5)*0.7,
   vz:1.1+Math.random()*0.8,t:0,life:2.4+Math.random()*1.6,color:color||"#e8e8f2",big:big||1});
}
function makePoints(max,size,additive){
 const pos=new Float32Array(max*3),col=new Float32Array(max*3);
 const g=new THREE.BufferGeometry();
 g.setAttribute("position",new THREE.BufferAttribute(pos,3));
 g.setAttribute("color",new THREE.BufferAttribute(col,3));
 const pts=new THREE.Points(g,new THREE.PointsMaterial({size,map:TEX.soft,transparent:true,
   opacity:0.95,vertexColors:true,depthWrite:false,
   blending:additive?THREE.AdditiveBlending:THREE.NormalBlending}));
 pts.frustumCulled=false;pts.renderOrder=15;scene.add(pts);
 return{pts,pos,col,max};
}
function buildFx(){
 sparkPts=makePoints(560,0.42,true);
 smokePts=makePoints(220,1.5,false);
 smokePts.pts.material.opacity=0.4;
 for(let i=0;i<12;i++){
   const g=new THREE.BufferGeometry().setFromPoints(
     [new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()]);
   const line=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xffe95e,transparent:true,opacity:0.95}));
   line.visible=false;line.frustumCulled=false;scene.add(line);boltLines.push(line);
 }
 for(let i=0;i<42;i++){
   const grp=new THREE.Group();
   const core=sph(0.17,0xffe95e,0,0,0,grp);
   core.material=new THREE.MeshBasicMaterial({color:0xffe95e});
   core.castShadow=false;
   const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.soft,color:0xffe95e,
     transparent:true,opacity:0.85,depthWrite:false,blending:THREE.AdditiveBlending}));
   glow.scale.set(1.25,1.25,1);grp.add(glow);
   grp.visible=false;scene.add(grp);
   projPool.push({grp,core,glow});
 }
 buildFxZonesOnly();
}
function clearEntityMeshes(){
 [unitMeshes,buildingMeshes,nodeMeshes].forEach(map=>{
   map.forEach(P=>{const g=P.root||P;if(g.parent)g.parent.remove(g);});
   map.clear();
 });
 dyingMeshes.forEach(d=>{if(d.grp.parent)d.grp.parent.remove(d.grp);});
 dyingMeshes.length=0;
 stumpList.forEach(st=>{if(st.grp.parent)st.grp.parent.remove(st.grp);});
 stumpList=[];regrowList=[];hoverRes=null;
 decorRes.forEach(e=>{if(e.state!=="up")restoreDecor(e);e.nodeId=null;});
}
/* ---------- synchronisation monde de jeu -> scène 3D ---------- */
function angleLerp(a,b,t){
 let d=(b-a)%(Math.PI*2);
 if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;
 return a+d*Math.min(1,t);
}
let lastDrawT=performance.now(),drawTime=0;
function syncUnits(dt,t){
 const seen=new Set();
 G.units.forEach(u=>{
   seen.add(u.id);
   let P=unitMeshes.get(u.id);
   if(!P){P=buildUnitMesh(u);unitMeshes.set(u.id,P);scene.add(P.root);}
   const h=terrainHeight(u.x,u.y);
   P.root.position.set(toX(u.x),h,toZ(u.y));
   P.root.visible=!u.dead;
   if(u.dead){P.prevX=u.x;P.prevY=u.y;return;}
   const dx=u.x-P.prevX,dy=u.y-P.prevY;
   const speed=dt>0?Math.hypot(dx,dy)/dt:0;
   P.speedSm=lerp(P.speedSm,Math.min(speed,260),0.35);
   if(speed>14&&dt>0)P.face=angleLerp(P.face,Math.atan2(dx,dy),dt*10);
   else if(u.state==="attack"){
     const tgt=u.targetKind==="building"?buildingById(u.targetId):unitById(u.targetId);
     if(tgt)P.face=angleLerp(P.face,Math.atan2(tgt.x-u.x,tgt.y-u.y),dt*8);
   }else if(u.state==="gather"||u.state==="build"||u.state==="repair"){
     const tgt=u.state==="gather"?nodeById(u.nodeId):buildingById(u.buildId);
     if(tgt&&Math.hypot(tgt.x-u.x,tgt.y-u.y)<90)
       P.face=angleLerp(P.face,Math.atan2(tgt.x-u.x,tgt.y-u.y),dt*8);
   }
   P.root.rotation.y=P.face;
   P.root.userData.baseScale=P.root.scale.x;
 P.prevX=u.x;P.prevY=u.y;
   const moving=P.speedSm>16;
   if(moving)P.phase+=Math.hypot(dx,dy)*(u.type==="hero"?0.052:0.06);
   const swing=moving?Math.sin(P.phase)*0.72:0;
   const isHero=u.type==="hero";
   // respiration / danse au repos
   const beat=isHero?Math.abs(Math.sin(t*4.4+u.id*1.3))*0.09:Math.sin(t*2.2+u.id)*0.025;
   P.body.position.y=(P.bodyBaseY||0)+(moving?Math.abs(Math.sin(P.phase))*0.13:beat)*(P.bodyBaseY?0.35:1);
   P.body.rotation.x=moving?0.1:Math.sin(t*2+u.id)*0.02;
   P.body.rotation.z=moving?Math.sin(P.phase)*0.05:0;
   if(P.legL){P.legL.rotation.x=swing;P.legR.rotation.x=-swing;}
   if(P.legs)P.legs.forEach((leg,i)=>{leg.rotation.x=moving?Math.sin(P.phase+i*1.9)*0.55:0;});
   const attacking=u.state==="attack";
   const workTgt=u.state==="gather"?nodeById(u.nodeId):
     (u.state==="build"||u.state==="repair")?buildingById(u.buildId):null;
   const working=!!workTgt&&Math.hypot(workTgt.x-u.x,workTgt.y-u.y)<(u.state==="gather"?58:(workTgt.r||40)+34);
   const castPose=isHero&&u.powerCd>u.powerMax-0.75;
   if(P.armL&&P.armR){
     if(castPose){
       P.armL.rotation.x=-2.7;P.armR.rotation.x=-2.7;
       P.armL.rotation.z=0.55;P.armR.rotation.z=-0.55;
       P.body.position.y+=0.16+Math.sin(t*16)*0.05;
     }else if(attacking){
       const cycle=clamp(1-Math.max(0,u.atkCd)/0.85,0,1);
       const hit=Math.sin(cycle*Math.PI);
       if(u.range>80){P.armR.rotation.x=-1.5-hit*0.35;P.armL.rotation.x=-0.9+hit*0.3;
         P.armR.rotation.z=-0.15;P.armL.rotation.z=0.3;}
       else{P.armR.rotation.x=-2.3*hit+0.3;P.armL.rotation.x=0.7*hit-0.2;
         P.armR.rotation.z=-0.25*hit;P.armL.rotation.z=0.25;}
       P.body.rotation.x+=hit*0.14;
       if(P.jaw)P.jaw.rotation.x=0.15+hit*0.85;
     }else if(working){
       const chop=Math.sin(t*9+u.id*2);
       P.armR.rotation.x=-1.5+chop*0.8;P.armL.rotation.x=-0.7-chop*0.35;
       P.armR.rotation.z=-0.1;P.armL.rotation.z=0.2;
       P.body.rotation.x+=0.16+chop*0.05;
     }else if(moving){
       P.armL.rotation.x=-swing*0.85;P.armR.rotation.x=swing*0.85;
       P.armL.rotation.z=0.12;P.armR.rotation.z=-0.12;
     }else if(P.idlePose==="point"){
       P.armR.rotation.x=-1.48+Math.sin(t*3.2+u.id)*0.07;P.armR.rotation.z=-0.08;
       P.armL.rotation.x=Math.sin(t*4.4+u.id)*0.22;P.armL.rotation.z=0.28;
     }else if(P.idlePose==="sing"){
       P.armR.rotation.x=-2.05+Math.sin(t*4.4+u.id)*0.16;P.armR.rotation.z=-0.32;
       P.armL.rotation.x=-0.35;P.armL.rotation.z=0.95+Math.sin(t*4.4+u.id)*0.08;
       P.body.rotation.z=Math.sin(t*4.4+u.id)*0.06;
       if(P.head)P.head.rotation.z=Math.sin(t*2.2+u.id)*0.09;
     }else if(P.idlePose==="open"){
       P.armL.rotation.z=1.18+Math.sin(t*2.6)*0.09;
       P.armR.rotation.z=-1.18-Math.sin(t*2.6+1)*0.09;
       P.armL.rotation.x=P.armR.rotation.x=-0.25;
     }else if(u.heroId==="momo"){
       P.armL.rotation.x=-0.95+Math.sin(t*7)*0.28;
       P.armR.rotation.x=-0.95+Math.cos(t*7)*0.28;
       P.armL.rotation.z=0.3;P.armR.rotation.z=-0.3;
       if(P.vinyl)P.vinyl.rotation.y+=dt*(attacking?14:6);
     }else if(u.heroId==="chipi"||u.heroId==="thaithai"){
       const hitL=Math.max(0,Math.sin(t*8.8+u.id)),hitR=Math.max(0,Math.sin(t*8.8+Math.PI+u.id));
       P.armL.rotation.x=-0.85-hitL*0.85;P.armR.rotation.x=-0.85-hitR*0.85;
       P.armL.rotation.z=0.35;P.armR.rotation.z=-0.35;
       if(P.armL2){P.armL2.rotation.x=-0.8-hitR*0.6;P.armR2.rotation.x=-0.8-hitL*0.6;
         P.armL2.rotation.z=0.3;P.armR2.rotation.z=-0.3;}
     }else{
       P.armL.rotation.x=Math.sin(t*2.4+u.id)*0.14;
       P.armR.rotation.x=-Math.sin(t*2.4+u.id)*0.14;
       P.armL.rotation.z=0.14;P.armR.rotation.z=-0.14;
     }
     if(P.armL2&&u.heroId!=="thaithai"){
       P.armL2.rotation.x=P.armL.rotation.x*0.8;P.armR2.rotation.x=P.armR.rotation.x*0.8;
     }else if(P.armL2&&(moving||attacking)){
       P.armL2.rotation.x=-swing*0.7;P.armR2.rotation.x=swing*0.7;
       P.armL2.rotation.z=0.25;P.armR2.rotation.z=-0.25;
     }
   }
   if(P.jaw&&!attacking)P.jaw.rotation.x=0.3+Math.sin(t*2.6+u.id)*0.13;
   if(P.tail)P.tail.rotation.y=Math.sin(t*(moving?7:3.4)+u.id)*0.32;
   if(P.trunk)P.trunk.rotation.x=Math.sin(t*2.8+u.id)*0.16+(attacking?-0.35:0);
   if(P.head&&u.type!=="snake")P.head.rotation.y=Math.sin(t*1.7+u.id*2.3)*(moving?0.06:0.16);
   if(P.segments){
     P.segments.forEach((seg,i)=>{
       seg.position.x=Math.sin(t*6.5-i*0.85+u.id)*(moving?0.24:0.13)*(0.4+i*0.09);
     });
     if(P.head){P.head.position.y=0.85+Math.sin(t*3.4+u.id)*0.14+(attacking?0.3:0);
       P.head.position.x=Math.sin(t*6.5+u.id)*0.12;}
     if(P.tongue)P.tongue.scale.z=(Math.sin(t*5+u.id)>0.55)?1:0.25;
   }
   if(u.type==="boar"&&P.head)P.head.rotation.x=moving?Math.sin(P.phase)*0.1:Math.sin(t*2+u.id)*0.06;
   if(P.sack){P.sack.visible=u.carry>0;
     if(u.carry>0)P.sack.material=MAT({food:0xf2b705,wood:0x8a5a2b,gold:0xffd95e,stone:0x9aa6b0}[u.carryType]||0xc9a05e,0.85);}
   if(P.tool)P.tool.visible=working||moving;
   // sélection, aura, barre, icônes
   const selected=G.selected.includes(u.id);
   if(P.ring){P.ring.visible=selected;
     const s=1+Math.sin(t*6)*0.06;P.ring.scale.set(s,s,1);}
   if(P.aura){P.aura.rotation.z=t*0.7;
     P.aura.material.opacity=0.44+Math.sin(t*3.4+u.id)*0.15;}
   if(P.bar){P.bar.quaternion.copy(camera.quaternion);
     setBar(P.bar,u.hp/u.maxHp,u.team==="player"?"#37e08b":u.team==="enemy"?"#ff5a3c":"#ffb02e");
     if(selected)P.bar.visible=true;}
   if(P.label)P.label.visible=G.started||u.y>1080;
   if(P.label&&isHero&&P.labelLevel!==u.level){
     const old=P.label;P.root.remove(old);
     old.material.map.dispose();old.material.dispose();
     const label=makeHeroLabel(u);
     label.position.y=u.heroId==="alybaby"?4.05:3.42;P.root.add(label);P.label=label;P.labelLevel=u.level;
   }
   if(P.readyIcon){P.readyIcon.visible=isHero&&u.powerCd<=0;
     P.readyIcon.position.y=(u.heroId==="alybaby"?3.3:2.9)+Math.sin(t*5.5)*0.13;}
   if(P.stunIcon){P.stunIcon.visible=G.time<(u.stunUntil||0);
     P.stunIcon.material.rotation=t*3;}
   if(P.saberGlow)P.saberGlow.material.opacity=0.5+Math.sin(t*11)*0.22;
 });
 // morts : petite animation de disparition
 unitMeshes.forEach((P,id)=>{
   if(seen.has(id))return;
   unitMeshes.delete(id);
   dyingMeshes.push({grp:P.root,t:0});
 });
 for(let i=dyingMeshes.length-1;i>=0;i--){
   const d=dyingMeshes[i];d.t+=dt;
   d.grp.position.y-=dt*1.5;d.grp.rotation.y+=dt*7;
   const s=Math.max(0.01,1-d.t*1.7);d.grp.scale.setScalar(s*(d.grp.userData.baseScale||1));
   if(d.t>0.55){scene.remove(d.grp);dyingMeshes.splice(i,1);}
 }
}
function syncBuildings(dt,t,night){
 const seen=new Set();
 G.buildings.forEach(b=>{
   seen.add(b.id);
   let grp=buildingMeshes.get(b.id);
   const sig=b.type+"|"+b.team+"|"+(b.team==="player"?G.age:0);
   if(grp&&grp.userData.sig!==sig){scene.remove(grp);buildingMeshes.delete(b.id);grp=null;}
   if(!grp){grp=buildBuildingMesh(b);grp.userData.sig=sig;
     buildingMeshes.set(b.id,grp);scene.add(grp);}
   const h=terrainHeight(b.x,b.y);
   grp.position.set(toX(b.x),h-0.12,toZ(b.y));
   if(b.type==="wall"||b.type==="gate"){
     const ang=wallOrientation(b);
     if(ang!==null)grp.rotation.y=angleLerp(grp.rotation.y,-ang,dt*7);
   }else if(b.type==="camp")grp.rotation.y=0.55;
   else if(b.type==="port")grp.rotation.y=-0.25;
   const sy=0.32+0.68*b.built;
   const bs=b.type==="townhall"?1.12:(b.type==="wall"||b.type==="gate")?1.05:
     ["house","market","barracks","forge","temple","port","tower"].includes(b.type)?1.02:0.98;
   grp.scale.set(bs,sy*bs,bs);
   if(grp.userData.scaffold){
     grp.userData.scaffold.visible=b.built<1;
     grp.userData.scaffold.scale.y=1/sy;
   }
   const anim=grp.userData.anim;
   if(anim){
     anim.flags.forEach((f,i)=>{const flag=f.userData.flag;
       if(flag){flag.rotation.y=Math.sin(t*5.2+b.id+i*1.7)*0.38;
         flag.scale.x=1+Math.sin(t*7+b.id)*0.06;}});
     anim.spinners.forEach(s=>{s.rotation.y+=dt*1.4;});
     anim.bobbers.forEach((boat,i)=>{
       boat.position.y=0.28+Math.sin(t*1.8+b.id+i)*0.09;
       boat.rotation.z=Math.sin(t*1.5+b.id)*0.045;});
     anim.flames.forEach((f,i)=>{
       const s=1+Math.sin(t*13+b.id*3+i*2)*0.2;
       f.scale.set(s,1+Math.sin(t*17+b.id+i)*0.28,s);});
     anim.glows.forEach((g,i)=>{
       g.material.opacity=Math.max(g.material.opacity*0.9,
         night*(0.5+Math.sin(t*7+b.id*3+i)*0.14));});
   }
   const bar=grp.userData.bar;
   if(bar){bar.quaternion.copy(camera.quaternion);
     if(b.built<1){bar.visible=true;setBar(bar,b.built,"#ffd95e");bar.visible=true;}
     else setBar(bar,b.hp/b.maxHp,b.team==="player"?"#37e08b":"#ff5a3c");}
   const q=grp.userData.qIcon;
   if(q){q.visible=!!(b.queue&&b.queue.length);
     q.position.y=grp.userData.bar.position.y+0.85+Math.sin(t*5)*0.12;}
   if(grp.userData.ring){grp.userData.ring.visible=G.selBuilding===b.id;
     const s=1+Math.sin(t*6)*0.04;grp.userData.ring.scale.set(s,s,1);}
   if(b.built>=1&&b.hp<b.maxHp*0.45&&Math.random()<dt*2.4)
     spawnFxSmoke(toX(b.x),toZ(b.y),h+3.4,"#5a5a62",1.2);
   if(b.built>=1&&b.team==="player"&&["townhall","house","market","forge"].includes(b.type)
     &&Math.random()<dt*0.55)
     spawnFxSmoke(toX(b.x)+0.8,toZ(b.y)-0.4,h+4.6,"#f2ede2",0.75);
 });
 buildingMeshes.forEach((grp,id)=>{
   if(!seen.has(id)){scene.remove(grp);buildingMeshes.delete(id);}
 });
}
let hoverRing=null;
function syncNodes(dt,t){
 const seen=new Set();
 G.nodes.forEach(n=>{
   seen.add(n.id);
   let grp=nodeMeshes.get(n.id);
   if(!grp){grp=buildNodeMesh(n);nodeMeshes.set(n.id,grp);scene.add(grp);}
   const frac=n.kind==="farm"?1:clamp(n.amount/(n.maxAmount||650),0,1);
   const base=n.kind?(n.scale||1):1;
   const s=n.kind?base*(0.72+0.28*frac):0.55+0.5*frac;
   grp.scale.set(s,n.kind?s:0.6+0.45*frac,s);
   // tremblement à chaque coup de hache, puis chute complète
   if(n.shakeT>0)n.shakeT-=dt;
   const shake=n.shakeT>0?Math.sin(t*46+n.id)*0.035*(n.shakeT/0.24):0;
   let sink=0,fallRot=0;
   if(n.falling){const ft=Math.min(1,(n.fallT||0)/0.85);
     fallRot=-ft*ft*1.42;sink=Math.max(0,(n.fallT||0)-0.8)*1.6;}
   grp.rotation.z=shake+fallRot;
   grp.position.set(toX(n.x),terrainHeight(n.x,n.y)-0.08-sink,toZ(n.y));
   const worked=G.units.some(u=>u.type==="villager"&&!u.dead&&u.nodeId===n.id&&u.state==="gather");
   const hovered=hoverRes&&hoverRes.nodeId===n.id;
   if(grp.userData.icon){grp.userData.icon.visible=!n.falling&&(G.selNode===n.id||worked||hovered);
     grp.userData.icon.position.y=(grp.userData.iconY||3.15)+Math.sin(t*3+n.id)*0.14;}
   const bar=grp.userData.bar;
   if(bar){bar.quaternion.copy(camera.quaternion);
     setBar(bar,frac,frac>0.35?"#ffd95e":"#ff8a3c");
     bar.visible=!n.falling&&(G.selNode===n.id||worked||hovered);}
   if(grp.userData.ring){grp.userData.ring.visible=!n.falling&&(G.selNode===n.id||hovered);
     const rs=1+Math.sin(t*6)*0.05;grp.userData.ring.scale.set(rs,rs,1);}
 });
 nodeMeshes.forEach((grp,id)=>{
   if(!seen.has(id)){scene.remove(grp);nodeMeshes.delete(id);}
 });
 // anneau doré de survol sur l'arbre/buisson/rocher visé
 if(hoverRes&&scene){
   if(!hoverRing){
     hoverRing=M(new THREE.RingGeometry(1.55,1.78,40),
       new THREE.MeshBasicMaterial({color:0xffd95e,transparent:true,opacity:0.95,
         side:THREE.DoubleSide,depthWrite:false}),0,0,0,scene);
     hoverRing.rotation.x=-Math.PI/2;hoverRing.castShadow=false;hoverRing.renderOrder=4;
   }
   hoverRing.visible=true;
   hoverRing.position.set(toX(hoverRes.x),terrainHeight(hoverRes.x,hoverRes.y)+0.16,toZ(hoverRes.y));
   const hs=(hoverRes.big?1.35:0.95)*(1+Math.sin(t*7)*0.07);
   hoverRing.scale.set(hs,hs,1);
 }else if(hoverRing)hoverRing.visible=false;
}
function syncFx(dt,t){
 // projectiles lumineux
 projPool.forEach((p,i)=>{
   const proj=G.projectiles[i];
   if(!proj){p.grp.visible=false;return;}
   p.grp.visible=true;
   const h=terrainHeight(proj.x,proj.y);
   p.grp.position.set(toX(proj.x),h+2.0+Math.sin(t*14+i)*0.12,toZ(proj.y));
   const col=new THREE.Color(proj.color||"#ffe95e");
   p.core.material.color.copy(col);p.glow.material.color.copy(col);
   const s=proj.big?1.9:1;p.grp.scale.setScalar(s);
 });
 // particules du jeu
 let si=0,mi=0,bi=0;
 const tmpC=new THREE.Color();
 G.particles.forEach(p=>{
   if(p.bolt){
     if(bi<boltLines.length){
       const line=boltLines[bi++];line.visible=true;
       const pos=line.geometry.attributes.position;
       pos.setXYZ(0,toX(p.x2),terrainHeight(p.x2,p.y2)+3.4,toZ(p.y2));
       pos.setXYZ(1,toX((p.x+p.x2)/2)+(Math.random()-.5)*1.6,
         terrainHeight(p.x,p.y)+2.6,toZ((p.y+p.y2)/2));
       pos.setXYZ(2,toX(p.x),terrainHeight(p.x,p.y)+1.8,toZ(p.y));
       pos.needsUpdate=true;
     }
     return;
   }
   const isSmoke=p.smoke;
   const sys=isSmoke?smokePts:sparkPts;
   const idx=isSmoke?mi++:si++;
   if(idx>=sys.max)return;
   const z=p.z!=null?p.z:terrainHeight(p.x,p.y)+1.4;
   sys.pos[idx*3]=toX(p.x);sys.pos[idx*3+1]=z;sys.pos[idx*3+2]=toZ(p.y);
   try{tmpC.set(p.color);}catch(e){tmpC.set("#ffd95e");}
   const fade=clamp(1-p.t/p.life,0,1);
   sys.col[idx*3]=tmpC.r*fade;sys.col[idx*3+1]=tmpC.g*fade;sys.col[idx*3+2]=tmpC.b*fade;
 });
 for(let i=bi;i<boltLines.length;i++)boltLines[i].visible=false;
 [sparkPts,smokePts].forEach((sys,k)=>{
   const count=k===0?si:mi;
   sys.pts.geometry.setDrawRange(0,Math.min(count,sys.max));
   sys.pts.geometry.attributes.position.needsUpdate=true;
   sys.pts.geometry.attributes.color.needsUpdate=true;
 });
 // fumées d'ambiance (volcan, bâtiments en feu)
 volcanoSmokeT-=dt;
 if(volcanoSmokeT<=0){volcanoSmokeT=0.32;
   spawnFxSmoke(toX(1925)+(Math.random()-.5)*1.6,toZ(165)+(Math.random()-.5)*1.6,
     terrainHeight(1925,165)+1.6,"#8a8a96",2.1);}
 for(let i=fxSmoke.length-1;i>=0;i--){
   const s=fxSmoke[i];s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;
   if(s.t>s.life)fxSmoke.splice(i,1);
 }
 // ondes + marqueurs + flashs
 for(let i=fxRings.length-1;i>=0;i--){
   const r=fxRings[i];r.t+=dt*1.5;
   const s=0.4+r.t*r.maxR;r.mesh.scale.set(s,s,1);
   r.mesh.material.opacity=Math.max(0,0.95*(1-r.t));
   if(r.t>=1){scene.remove(r.mesh);fxRings.splice(i,1);}
 }
 for(let i=fxMarkers.length-1;i>=0;i--){
   const m=fxMarkers[i];m.t+=dt*0.62;
   const s=1+Math.sin(Math.min(1,m.t)*Math.PI)*0.55;
   m.mesh.scale.set(s,1,s);
   if(m.pin)m.pin.position.y=1.5+Math.abs(Math.sin(t*7))*0.55;
   m.mesh.traverse(o=>{if(o.material)o.material.opacity=Math.max(0,0.98*(1-m.t*m.t));});
   if(m.t>=1){scene.remove(m.mesh);fxMarkers.splice(i,1);}
 }
 // repère persistant sur la destination de l'unité sélectionnée en marche
 if(scene){
   if(!destMarker){
     destMarker=new THREE.Group();
     const dm=new THREE.MeshBasicMaterial({color:0x7dffc4,transparent:true,opacity:0.9,
       side:THREE.DoubleSide,depthWrite:false,depthTest:false});
     const dr=M(new THREE.RingGeometry(0.8,1.08,36),dm,0,0,0,destMarker);
     dr.rotation.x=-Math.PI/2;dr.castShadow=false;dr.renderOrder=9;
     const dp=cone(0.3,1.0,0x7dffc4,0,1.35,0,destMarker,10);
     dp.material=dm;dp.rotation.x=Math.PI;dp.castShadow=false;dp.renderOrder=9;
     destMarker.userData.pin=dp;destMarker.visible=false;scene.add(destMarker);
   }
   const mover=G.selected.map(unitById).find(u=>u&&u.state==="move");
   if(mover&&G.started){
     destMarker.visible=true;
     destMarker.position.set(toX(mover.tx),terrainHeight(mover.tx,mover.ty)+0.36,toZ(mover.ty));
     const ps=1+Math.sin(t*6)*0.14;destMarker.scale.set(ps,1,ps);
     destMarker.userData.pin.position.y=1.35+Math.abs(Math.sin(t*6.5))*0.5;
   }else destMarker.visible=false;
 }
 for(let i=fxFlashes.length-1;i>=0;i--){
   const f=fxFlashes[i];f.t+=dt*3.2;
   f.light.intensity=Math.max(0,60*(1-f.t));
   if(f.t>=1){scene.remove(f.light);fxFlashes.splice(i,1);}
 }
 // zones
 if(zoneMeshes.length!==G.zones.length&&scene){
   zoneMeshes.forEach(z=>scene.remove(z.grp));zoneMeshes=[];buildFxZonesOnly();
 }
 G.zones.forEach((z,i)=>{
   const zm=zoneMeshes[i];if(!zm)return;
   zm.grp.position.set(toX(z.x),terrainHeight(z.x,z.y),toZ(z.y));
   zm.ring.material.color.set(z.owner?"#ffd95e":"#ffffff");
   zm.ring.rotation.z=t*0.25;
   zm.beacon.material.opacity=z.owner?0.13:0.06+Math.sin(t*3+i)*0.025;
   zm.beacon.material.color.set(z.owner?"#ffd95e":"#bfe8ff");
   const flag=zm.flagGrp.userData.flag;
   if(flag){flag.rotation.y=Math.sin(t*5+i)*0.4;
     flag.material.color.set(z.owner?"#ffd95e":"#f3ead8");}
   zm.bar.quaternion.copy(camera.quaternion);
   setBar(zm.bar,z.owner?1:z.prog/10,"#ffd95e");
   zm.bar.visible=!z.owner&&z.prog>0;
 });
}
function buildFxZonesOnly(){
 zoneMeshes=(G?G.zones:[]).map(z=>{
   const grp=new THREE.Group();scene.add(grp);
   const ring=M(new THREE.RingGeometry(5.7,6.0,48),
     new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.75,
       side:THREE.DoubleSide,depthWrite:false}),0,0.25,0,grp);
   ring.rotation.x=-Math.PI/2;ring.castShadow=false;ring.renderOrder=3;
   const beacon=M(new THREE.CylinderGeometry(5.7,5.7,7,32,1,true),
     new THREE.MeshBasicMaterial({color:0xffd95e,transparent:true,opacity:0.07,
       side:THREE.DoubleSide,depthWrite:false}),0,3.5,0,grp);
   beacon.castShadow=false;beacon.renderOrder=2;
   cyl(0.08,0.1,4.6,0x5b3a17,0,2.3,0,grp,7);
   const flagGrp=addFlag(grp,0,3.9,0,0xf3ead8,1.5,0.75);
   const label=textSprite(z.name,{height:0.66});label.position.y=6.1;grp.add(label);
   const bar=makeBar(2.6);bar.position.y=5.25;grp.add(bar);
   return{grp,ring,beacon,flagGrp,label,bar,owner:null};
 });
}

/* ---------- caméra RTS moderne, lumière, boucle de rendu ---------- */
const raycaster=new THREE.Raycaster();
function screenToWorld(sx,sy){
 if(!camera)return{x:WORLD.w/2,y:WORLD.h/2};
 const ndc=new THREE.Vector2((sx/innerWidth)*2-1,-(sy/innerHeight)*2+1);
 raycaster.setFromCamera(ndc,camera);
 let planeY=1.8,point=new THREE.Vector3();
 for(let i=0;i<3;i++){
   const plane=new THREE.Plane(new THREE.Vector3(0,1,0),-planeY);
   if(!raycaster.ray.intersectPlane(plane,point))break;
   planeY=terrainHeight(fromX(point.x),fromZ(point.z));
 }
 return{x:clamp(fromX(point.x),40,WORLD.w-40),y:clamp(fromZ(point.z),40,WORLD.h-40)};
}
function worldToScreen(x,y,zOff){
 if(!camera)return{x:innerWidth/2,y:innerHeight/2,behind:true};
 const v=new THREE.Vector3(toX(x),terrainHeight(x,y)+(zOff||2.6),toZ(y)).project(camera);
 return{x:(v.x*0.5+0.5)*innerWidth,y:(-v.y*0.5+0.5)*innerHeight,behind:v.z>1};
}
function resize(){
 if(!renderer)return;
 renderer.setPixelRatio(renderScale());
 renderer.setSize(innerWidth,innerHeight);
 camera.aspect=innerWidth/innerHeight;
 camera.updateProjectionMatrix();
}
function applyQuality(){
 resize();
 const b=$("btn-quality");
 if(b)b.textContent="⚙ "+(qualityMode==="auto"?"Auto ("+QNAME[qualityLevel]+")":QNAME[qualityLevel]);
 if(!renderer)return;
 const shadowSize=[0,1536,2048][qualityLevel];
 if(sunLight){
   sunLight.castShadow=qualityLevel>0;
   if(shadowSize&&sunLight.shadow.mapSize.x!==shadowSize){
     sunLight.shadow.mapSize.set(shadowSize,shadowSize);
     if(sunLight.shadow.map){sunLight.shadow.map.dispose();sunLight.shadow.map=null;}
   }
 }
 decorMeshes.forEach(m=>{
   if(m.userData.fullCount)m.count=Math.floor(m.userData.fullCount*[0.22,0.65,1][qualityLevel]);
 });
 if(cloudGroup)cloudGroup.children.forEach((c,i)=>c.visible=i<[8,15,22][qualityLevel]);
 if(ambientPts)ambientPts.visible=qualityLevel>0;
}
addEventListener("resize",resize);
let ghostMesh=null,ghostType=null,wallPreview=null;
function syncGhost(t){
 if(!G||!G.started||!G.buildMode||G.buildMode==="wall"||!mouse.inside){
   if(ghostMesh)ghostMesh.visible=false;
 }else{
   if(ghostType!==G.buildMode){
     if(ghostMesh)scene.remove(ghostMesh);
     ghostType=G.buildMode;
     ghostMesh=buildBuildingMesh({id:-1,type:ghostType,team:"player",built:1,
       hp:999,maxHp:999,r:BUILDINGS[ghostType].r,queue:[]});
     ghostMesh.traverse(o=>{
       if(o.isMesh){o.material=o.material.clone();
         o.material.transparent=true;o.material.opacity=0.55;o.castShadow=false;}
       if(o.isSprite)o.visible=false;
     });
     if(ghostMesh.userData.bar)ghostMesh.userData.bar.visible=false;
     if(ghostMesh.userData.ring)ghostMesh.userData.ring.visible=false;
     if(ghostMesh.userData.scaffold)ghostMesh.userData.scaffold.visible=false;
     scene.add(ghostMesh);
   }
   const w=screenToWorld(mouse.x,mouse.y);
   ghostMesh.visible=true;
   ghostMesh.position.set(toX(w.x),terrainHeight(w.x,w.y)-0.1+Math.sin(t*4)*0.06,toZ(w.y));
   const ok=canAfford(BUILDINGS[ghostType].cost)
     &&!G.buildings.some(b=>Math.hypot(b.x-w.x,b.y-w.y)<b.r+BUILDINGS[ghostType].r+14)
     &&!G.nodes.some(n=>Math.hypot(n.x-w.x,n.y-w.y)<58);
   ghostMesh.traverse(o=>{if(o.isMesh&&o.material.emissive)
     o.material.emissive.set(ok?"#1e7d46":"#c22f2f");});
 }
 // aperçu du rempart tracé
 const label=$("wall-label");
 if(wallDrag&&G){
   if(!wallPreview){
     wallPreview=new THREE.InstancedMesh(rboxGeo(2.35,2.5,1.05),
       new THREE.MeshStandardMaterial({color:0xffd95e,transparent:true,opacity:0.6,roughness:0.8}),28);
     wallPreview.castShadow=false;scene.add(wallPreview);
   }
   const a=screenToWorld(wallDrag.sx0,wallDrag.sy0),b=screenToWorld(wallDrag.sx1,wallDrag.sy1);
   const len=Math.hypot(b.x-a.x,b.y-a.y);
   const n=Math.max(1,Math.min(28,Math.round(len/42)+1));
   const ang=Math.atan2(b.y-a.y,b.x-a.x);
   for(let i=0;i<n;i++){
     const tt=n===1?0:i/(n-1),x=lerp(a.x,b.x,tt),y=lerp(a.y,b.y,tt);
     dummy.position.set(toX(x),terrainHeight(x,y)+1.35,toZ(y));
     dummy.rotation.set(0,-ang,0);dummy.scale.setScalar(1);dummy.updateMatrix();
     wallPreview.setMatrixAt(i,dummy.matrix);
   }
   wallPreview.count=n;wallPreview.visible=true;
   wallPreview.instanceMatrix.needsUpdate=true;
   if(label){label.style.display="block";
     label.style.left=wallDrag.sx1+"px";label.style.top=(wallDrag.sy1-58)+"px";
     label.textContent="🧱 "+n+" remparts · 🪵"+(n*12);}
 }else{
   if(wallPreview)wallPreview.visible=false;
   if(label)label.style.display="none";
 }
}
/* textes flottants HTML projetés depuis la 3D */
let floaterPool=[];
function syncFloaters(){
 const box=$("floaters");if(!box)return;
 while(floaterPool.length<26){
   const d=document.createElement("div");d.className="floater3d";box.appendChild(d);
   floaterPool.push(d);
 }
 floaterPool.forEach((d,i)=>{
   const f=G&&G.floaters[i];
   if(!f){d.style.display="none";return;}
   const s=worldToScreen(f.x,f.y,3.1);
   if(s.behind){d.style.display="none";return;}
   d.style.display="block";d.style.left=s.x+"px";d.style.top=s.y+"px";
   d.style.color=f.color;d.style.opacity=clamp(1-f.t/1.6,0,1);
   if(d.textContent!==f.text)d.textContent=f.text;
 });
 const db=$("dragbox");
 if(db){
   if(dragBox){db.style.display="block";
     db.style.left=Math.min(dragBox.x0,dragBox.x1)+"px";
     db.style.top=Math.min(dragBox.y0,dragBox.y1)+"px";
     db.style.width=Math.abs(dragBox.x1-dragBox.x0)+"px";
     db.style.height=Math.abs(dragBox.y1-dragBox.y0)+"px";
   }else db.style.display="none";
 }
 const pz=$("pause3d");
 if(pz)pz.style.display=(G&&G.started&&G.paused)?"flex":"none";
}
const _sunDir=new THREE.Vector3(),_colA=new THREE.Color(),_colB=new THREE.Color();
function updateEnvironment(dt,t){
 const dn=dayNight(),night=clamp(dn.dark/0.62,0,1);
 const sunElev=lerp(-0.12,1.05,dn.sun),sunAz=lerp(-2.2,0.9,dn.sun);
 _sunDir.set(Math.cos(sunAz)*Math.cos(sunElev),Math.sin(sunElev),Math.sin(sunAz)*Math.cos(sunElev)).normalize();
 const focus=camTarget3;
 sunLight.position.copy(focus).addScaledVector(_sunDir,95);
 sunLight.target.position.copy(focus);
 sunLight.target.updateMatrixWorld();
 sunLight.intensity=lerp(0.5,3.7,clamp(dn.sun*1.6,0,1));
 sunLight.color.copy(_colA.set(0xff9a4d)).lerp(_colB.set(0xfff2d0),clamp(dn.sun*1.8-0.25,0,1));
 if(night>0.55)sunLight.color.lerp(_colB.set(0x8fb8ff),(night-0.55)*1.4);
 hemiLight.intensity=lerp(0.5,1.32,clamp(dn.sun*1.7,0,1));
 hemiLight.color.copy(_colA.set(0x2a3a6e)).lerp(_colB.set(0xbfe8ff),clamp(dn.sun*1.7,0,1));
 hemiLight.groundColor.copy(_colA.set(0x1c2b24)).lerp(_colB.set(0x7a9a5e),clamp(dn.sun*1.7,0,1));
 skyMat.uniforms.sunDir.value.copy(_sunDir);
 skyMat.uniforms.night.value=night;
 skyMat.uniforms.topColor.value.copy(_colA.set(0x0a1440)).lerp(_colB.set(0x2e8fd6),clamp(dn.sun*1.8,0,1));
 skyMat.uniforms.horizonColor.value.copy(_colA.set(0x2a2a5e))
   .lerp(_colB.set(0xffc98a),clamp(1-Math.abs(dn.sun-0.35)*2.6,0,1)*0.85)
   .lerp(_colB.set(0xe6f5fb),clamp(dn.sun*1.6-0.45,0,1));
 skyMat.uniforms.sunColor.value.copy(_colA.set(0xff8a3c)).lerp(_colB.set(0xfff0c0),clamp(dn.sun*2-0.3,0,1));
 oceanMat.uniforms.time.value=t;
 oceanMat.uniforms.sunDir.value.copy(_sunDir);
 oceanMat.uniforms.night.value=night;
 const season=G?G.season:0;
 const fogCol=_colA.set(0xbfe9f5)
   .lerp(_colB.set(0xffc98a),clamp(1-Math.abs(dn.sun-0.35)*2.6,0,1)*0.7)
   .lerp(_colB.set(0x141c3d),night*0.85);
 if(season===1)fogCol.lerp(_colB.set(0x8fb8cc),0.5);
 if(season===2)fogCol.lerp(_colB.set(0xf2c98a),0.45);
 if(season===3)fogCol.lerp(_colB.set(0xf2d8a8),0.4);
 if(season===2)sunLight.color.lerp(_colB.set(0xffb066),0.45);
 if(season===1)sunLight.intensity*=0.72;
 if(season===3)hemiLight.color.lerp(_colB.set(0xffe0b8),0.4);
 scene.fog.color.copy(fogCol);
 scene.fog.density=(season===1?0.0026:0.00082)+night*0.0010;
 oceanMat.uniforms.fogColor.value.copy(fogCol);
 oceanMat.uniforms.fogDensity.value=scene.fog.density;
 windowMat.emissiveIntensity=night*1.9;
 renderer.toneMappingExposure=lerp(0.88,1.14,clamp(dn.sun*1.6,0,1));
 // océan : écume qui respire
 foamRings.forEach((ring,i)=>{
   const s=1+Math.sin(t*1.35-i*1.15)*0.008;
   ring.scale.set((60.5+i*2.2)*s,(39+i*1.6)*s,1);
   ring.material.opacity=(0.5-i*0.18)*(0.75+Math.sin(t*1.35-i*1.15)*0.25)*(1-night*0.5);
 });
 if(fallsMat)fallsMat.map.offset.y-=dt*0.85;
 decorAnim.flags.forEach((f,i)=>{f.rotation.y=Math.sin(t*5.4+i*1.7)*0.42;
   f.scale.x=1+Math.sin(t*7.4+i)*0.07;});
 decorAnim.jets.forEach((j,i)=>{const sc=1+Math.sin(t*6.2+i*1.05)*0.16;
   j.scale.set(sc,1+Math.sin(t*7.8+i)*0.12,sc);});
 decorAnim.flames.forEach((f,i)=>{const sc=1+Math.sin(t*13+i*2.1)*0.2;
   f.scale.set(sc,1+Math.sin(t*17+i)*0.3,sc);});
 decorAnim.bobbers.forEach((b,i)=>{b.position.y=b.userData.y0+Math.sin(t*1.9+i*1.4)*0.1;
   b.rotation.z=Math.sin(t*1.6+i)*0.05;});
 decorAnim.sailors.forEach((sl,i)=>{
   const a=sl.ph+t*0.021*sl.dir;
   const rx=66+Math.sin(t*0.11+i*2)*3,rz=43+Math.cos(t*0.09+i)*2.4;
   const x=Math.cos(a)*rx,z=Math.sin(a)*rz;
   const a2=a+0.02*sl.dir;
   sl.grp.position.set(x,0.12+Math.sin(t*1.7+i*2.2)*0.14,z);
   sl.grp.rotation.y=Math.atan2(Math.cos(a2)*rx-x,Math.sin(a2)*rz-z);
   sl.grp.rotation.z=Math.sin(t*1.5+i*1.8)*0.055;
 });
 if(cloudGroup){cloudGroup.rotation.y+=dt*0.0045;
   cloudGroup.children.forEach(c=>{c.material.opacity*=1;
     c.material.color.copy(_colA.set(0x3a4468)).lerp(_colB.set(0xffffff),clamp(dn.sun*1.8,0,1));});}
 if(birdGroup)birdGroup.children.forEach(b=>{
   const u=b.userData,a=t*u.sp+u.ph;
   b.position.set(Math.cos(a)*u.r,u.h+Math.sin(t*0.9+u.ph)*1.6,Math.sin(a)*u.r-8);
   b.rotation.y=-a;
   const flap=Math.sin(t*9+u.ph*3)*0.75;
   u.w1.rotation.z=flap;u.w2.rotation.z=-flap;
   b.visible=night<0.6;
 });
 // palmiers au vent
 if(palmCrowns&&qualityLevel>0){
   palmData.forEach((p,i)=>{
     if(p.hidden){dummy.position.set(0,-60,0);dummy.rotation.set(0,0,0);
       dummy.scale.setScalar(0.001);dummy.updateMatrix();
       palmCrowns.setMatrixAt(i,dummy.matrix);return;}
     const sway=Math.sin(t*1.6+p.ph)*0.055;
     const topX=toX(p.x)+Math.cos(-p.rot)*0.78*p.s;
     const topZ=toZ(p.y)+Math.sin(-p.rot)*0.78*p.s;
     dummy.position.set(topX,p.h-0.1+3.45*p.s,topZ);
     dummy.rotation.set(sway,p.rot,Math.cos(t*1.3+p.ph)*0.05);
     dummy.scale.setScalar(p.s);dummy.updateMatrix();
     palmCrowns.setMatrixAt(i,dummy.matrix);
   });
   palmCrowns.instanceMatrix.needsUpdate=true;
 }
 // lucioles la nuit, pétales le jour, pluie en saison des pluies
 if(ambientPts&&ambientPts.visible){
   const pos=ambientPts.geometry.attributes.position;
   for(let i=0;i<pos.count;i++){
     let x=pos.getX(i)+dt*(1.1+((i*37)%5)*0.35);
     let y=pos.getY(i)+Math.sin(t*1.8+i)*dt*0.55;
     let z=pos.getZ(i)+dt*0.5;
     if(x>camTarget3.x+48)x=camTarget3.x-48;
     if(z>camTarget3.z+48)z=camTarget3.z-48;
     y=clamp(y,0.7,9);
     pos.setXYZ(i,x,y,z);
   }
   pos.needsUpdate=true;
   ambientPts.material.color.copy(_colA.set(0xbeff8c)).lerp(_colB.set(
     season===3?0xffd95e:0xffc7e3),clamp(dn.sun*1.8,0,1));
   ambientPts.material.opacity=0.35+night*0.6;
   ambientPts.material.size=night>0.35?0.42:0.3;
 }
 if(rainPts){
   rainPts.visible=season===1&&qualityLevel>0;
   if(rainPts.visible){
     const pos=rainPts.geometry.attributes.position;
     for(let i=0;i<pos.count;i++){
       let y=pos.getY(i)-dt*34;
       if(y<0){y=30+Math.random()*6;
         pos.setX(i,camTarget3.x+(Math.random()-.5)*110);
         pos.setZ(i,camTarget3.z+(Math.random()-.5)*110);}
       pos.setY(i,y);
     }
     pos.needsUpdate=true;
   }
 }
 return night;
}
function updateCamera(dt,t){
 let targetX,targetZ,dist,yawT;
 if(!G||!G.started){
   // ouverture façon aperçu : océan à gauche, château en haut à droite, héros devant
   const aspect=innerWidth/innerHeight;
   targetX=toX(aspect<0.75?580:520);targetZ=toZ(aspect<0.75?1030:1020);
   const visibleW=aspect<0.75?62:104;
   dist=clamp(visibleW/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*aspect),34,100);
   yawT=reducedMotion?-0.10:-0.10+Math.sin(t*0.07)*0.035;
 }else{
   targetX=toX(G.cam.x);targetZ=toZ(G.cam.y);
   const aspect=innerWidth/innerHeight;
   const visibleW=innerWidth/(G.zoom*20);
   dist=clamp(visibleW/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*aspect),24,128);
   yawT=camYawTarget;
 }
 const k=1-Math.exp(-dt*5.2);
 camTarget3.x=lerp(camTarget3.x,targetX,k);
 camTarget3.z=lerp(camTarget3.z,targetZ,k);
 camTarget3.y=lerp(camTarget3.y,terrainHeight(fromX(camTarget3.x),fromZ(camTarget3.z))+0.8,k);
 camDist=lerp(camDist,dist,1-Math.exp(-dt*4.2));
 camYaw=angleLerp(camYaw,yawT,dt*3.6);
 const elev=(!G||!G.started)?(innerWidth/innerHeight<0.75?0.78:0.72):lerp(0.66,0.88,clamp((camDist-25)/85,0,1));
 const horiz=Math.cos(elev)*camDist,vert=Math.sin(elev)*camDist;
 camShake=Math.max(0,camShake-dt*1.7);
 const shx=reducedMotion?0:(Math.random()-.5)*camShake;
 const shy=reducedMotion?0:(Math.random()-.5)*camShake*0.7;
 camera.position.set(
   camTarget3.x+Math.sin(camYaw)*horiz+shx,
   camTarget3.y+vert+shy,
   camTarget3.z+Math.cos(camYaw)*horiz);
 camera.lookAt(camTarget3.x,camTarget3.y,camTarget3.z);
}
function draw(){
 if(!renderer)return;
 const now=performance.now();
 const dt=clamp((now-lastDrawT)/1000,0.001,0.06);
 lastDrawT=now;drawTime+=dt;
 const t=drawTime;
 try{
   updateCamera(dt,t);
   const night=updateEnvironment(dt,t);
   if(G){
     syncUnits(dt,t);
     syncBuildings(dt,t,night);
     syncNodes(dt,t);
     syncFx(dt,t);
     syncGhost(t);
   }
   syncFloaters();
   if(typeof syncBuildingBubbles==="function")syncBuildingBubbles();
   if(qualityLevel===2||(draw._frame=(draw._frame||0)+1)%2===0)
     renderer.shadowMap.needsUpdate=true;
   renderer.render(scene,camera);
   if((draw._mm=(draw._mm||0)+1)%3===0)drawMinimap();
 }catch(err){
   if(!draw._errShown){draw._errShown=true;console.error(err);}
 }
}
const mm=$("minimap"),mmx=mm.getContext("2d");
function drawMinimap(){
 if(!G)return;
 const sx=mm.width/WORLD.w,sy=mm.height/WORLD.h;
 const grad=mmx.createLinearGradient(0,0,0,mm.height);
 grad.addColorStop(0,"#14a3bd");grad.addColorStop(1,"#063f56");
 mmx.fillStyle=grad;mmx.fillRect(0,0,mm.width,mm.height);
 mmx.fillStyle="#f2d492";mmx.beginPath();mmx.ellipse(1200*sx,800*sy,1180*sx,745*sy,0,0,7);mmx.fill();
 const gg=mmx.createRadialGradient(1150*sx,700*sy,10,1200*sx,800*sy,1050*sx);
 gg.addColorStop(0,"#3f9e57");gg.addColorStop(0.65,"#57b95e");gg.addColorStop(1,"#7ed957");
 mmx.fillStyle=gg;mmx.beginPath();mmx.ellipse(1200*sx,800*sy,1055*sx,640*sy,0,0,7);mmx.fill();
 mmx.fillStyle="#4a423c";mmx.beginPath();mmx.arc(1925*sx,165*sy,26*sx,0,7);mmx.fill();
 mmx.fillStyle="#ff5a1f";mmx.beginPath();mmx.arc(1925*sx,165*sy,8*sx,0,7);mmx.fill();
 mmx.strokeStyle="rgba(90,200,235,.9)";mmx.lineWidth=3;mmx.beginPath();
 RIVER.forEach((p,i)=>i?mmx.lineTo(p[0]*sx,p[1]*sy):mmx.moveTo(p[0]*sx,p[1]*sy));mmx.stroke();
 mmx.strokeStyle="rgba(201,168,106,.95)";mmx.lineWidth=3.4;mmx.lineCap="round";
 [PATH1,PATH2].forEach(path=>{mmx.beginPath();
   path.forEach((pt,i)=>i?mmx.lineTo(pt[0]*sx,pt[1]*sy):mmx.moveTo(pt[0]*sx,pt[1]*sy));mmx.stroke();});
 mmx.fillStyle="#ffd95e";mmx.strokeStyle="#5b3a17";mmx.lineWidth=1.6;
 mmx.beginPath();mmx.arc(918*sx,712*sy,8,0,7);mmx.fill();mmx.stroke();
 mmx.fillStyle="#5b3a17";mmx.font="900 10px sans-serif";mmx.textAlign="center";
 mmx.fillText("♜",918*sx,712*sy+3.5);
 G.zones.forEach(z=>{mmx.strokeStyle=z.owner?"#ffd95e":"rgba(255,255,255,.8)";
   mmx.lineWidth=2;mmx.beginPath();mmx.arc(z.x*sx,z.y*sy,34*sx,0,7);mmx.stroke();});
 G.nodes.forEach(n=>{mmx.fillStyle={food:"#ff5da2",wood:"#1e9e57",gold:"#ffd95e",stone:"#cfd8dc"}[n.type];
   mmx.beginPath();mmx.arc(n.x*sx,n.y*sy,4.5,0,7);mmx.fill();});
 G.buildings.forEach(b=>{mmx.fillStyle=b.team!=="player"?"#ff3b30":(b.type==="wall"||b.type==="gate")?"#ffd95e":"#ffffff";
   const sz=(b.type==="wall"||b.type==="gate")?6:10;
   mmx.fillRect(b.x*sx-sz/2,b.y*sy-sz/2,sz,sz);});
 G.units.forEach(u=>{if(u.dead)return;
   mmx.fillStyle=u.type==="hero"?"#ffd95e":u.team==="player"?"#4dd8ff":u.team==="enemy"?"#ff3b30":"#ffb02e";
   mmx.beginPath();mmx.arc(u.x*sx,u.y*sy,u.type==="hero"?6:3.6,0,7);mmx.fill();
   if(u.type==="hero"){mmx.strokeStyle="#fff";mmx.lineWidth=1.6;mmx.stroke();}});
 mmx.strokeStyle="rgba(255,255,255,.95)";mmx.lineWidth=2.5;
 const vw=innerWidth/G.zoom,vh=innerHeight/G.zoom*0.82;
 mmx.strokeRect((G.cam.x-vw/2)*sx,(G.cam.y-vh/2)*sy,vw*sx,vh*sy);
}
function minimapJump(e){
 if(!G)return;const r=mm.getBoundingClientRect();
 G.cam.x=clamp((e.clientX-r.left)/r.width*WORLD.w,0,WORLD.w);
 G.cam.y=clamp((e.clientY-r.top)/r.height*WORLD.h,0,WORLD.h);
}
mm.addEventListener("pointerdown",e=>{
 try{mm.setPointerCapture(e.pointerId);}catch(err){}
 minimapJump(e);
});
mm.addEventListener("pointermove",e=>{if(e.buttons)minimapJump(e);});
/* ---------- initialisation ---------- */
function init3D(){
 let softwareGL=false;
 try{
   const test=document.createElement("canvas").getContext("webgl2");
   const ext=test&&test.getExtension("WEBGL_debug_renderer_info");
   const gpu=ext?String(test.getParameter(ext.UNMASKED_RENDERER_WEBGL)):"";
   softwareGL=/swiftshader|software|llvmpipe/i.test(gpu);
   if(softwareGL){qualityLevel=0;maxAutoQuality=0;}
 }catch(e){}
 try{
   renderer=new THREE.WebGLRenderer({canvas:cv,antialias:!softwareGL,powerPreference:"high-performance"});
 }catch(e){
   const err=$("glerror");if(err)err.style.display="flex";
   return;
 }
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;
 renderer.toneMapping=THREE.NeutralToneMapping||THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.12;
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 scene=new THREE.Scene();
 scene.fog=new THREE.FogExp2(0xcfeaf4,0.00082);
 camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,0.5,900);
 camera.position.set(-30,42,44);
 hemiLight=new THREE.HemisphereLight(0xd6ecf7,0x7a9a5e,1.45);
 scene.add(hemiLight);
 const fillLight=new THREE.DirectionalLight(0xbfe0f2,0.55);
 fillLight.position.set(-60,38,-70);scene.add(fillLight);
 sunLight=new THREE.DirectionalLight(0xffe8c0,3.7);
 sunLight.castShadow=true;
 sunLight.shadow.mapSize.set(2048,2048);
 sunLight.shadow.camera.left=-46;sunLight.shadow.camera.right=46;
 sunLight.shadow.camera.top=46;sunLight.shadow.camera.bottom=-46;
 sunLight.shadow.camera.near=8;sunLight.shadow.camera.far=260;
 sunLight.shadow.bias=-0.0003;sunLight.shadow.normalBias=0.05;sunLight.shadow.radius=5;
 scene.add(sunLight);scene.add(sunLight.target);

 makeTextures();
 buildSky();buildOcean();buildTerrain();buildPavedGround();buildVegetation();buildReliefDetail();buildLandmarks();buildVillageDetail();buildGrandVillage();buildPremiumDetail();buildCityFortifications();buildAmbient();buildFx();
 if(innerWidth<760||(navigator.hardwareConcurrency||8)<=4)qualityLevel=Math.min(qualityLevel,1);
 try{
   const gl=renderer.getContext();
   const ext=gl.getExtension("WEBGL_debug_renderer_info");
   const gpu=ext?String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)):"";
   if(/swiftshader|software|llvmpipe/i.test(gpu)){qualityLevel=0;maxAutoQuality=0;}
   if(navigator.deviceMemory&&navigator.deviceMemory<=2)qualityLevel=0;
 }catch(e){}
 applyQuality();
}
setTimeout(init3D,40);
/* scène de présentation derrière l'écran titre : les 9 héros en 3D */
function initPreview(){
 if(G&&G.started)return;
 _uid=1;G=newState();G.started=false;G.age=2;
 G.res={food:322,wood:300,gold:110,stone:200};
 addBuilding("townhall",645,935);addBuilding("house",450,1005);addBuilding("house",750,1000);
 addBuilding("barracks",835,915);addBuilding("farm",320,1175);
 addBuilding("market",812,1088);
 [[800,1180],[735,1265]].forEach(p=>addNode("food",p[0],p[1],150));
 [[285,760],[350,690]].forEach(p=>addNode("wood",p[0],p[1],120));
 addNode("stone",255,980,120);addNode("gold",1060,900,180);
 // héros au premier plan, comme sur l'aperçu : FIFI, S2F, ALYBABY, KOKO, MOMO, THAÏ-THAÏ
 const front=[["fifi",360,1185],["s2f",490,1205],["koko",620,1210],
   ["momo",745,1195],["thaithai",860,1170]];
 front.forEach(p=>{const u=addHero(p[0],p[1],p[2]);u.state="idle";u.level=p[0]==="s2f"?5:3;});
 [["alybaby",420,1115],["djindy",472,1128],["chipi",652,1128],["riri",800,1110]].forEach(p=>{
   const u=addHero(p[0],p[1],p[2]);u.state="idle";u.level=2;});
 [[480,980],[380,980],[700,1010],[350,1085],[815,985]].forEach(p=>addUnit("villager",p[0],p[1]));
 [[790,1005],[745,965]].forEach(p=>addUnit("soldier",p[0],p[1]));addUnit("archer",885,1000);addUnit("cavalry",930,945);
 addBuilding("camp",2080,430,"enemy");
 addUnit("boss",1990,540,{guard:true});
 [[1920,400],[2150,540]].forEach(p=>addUnit("pirate",p[0],p[1],{guard:true}));
 addUnit("crab",1050,760);addUnit("boar",1250,620);addUnit("snake",1100,900);
 G.cam={x:620,y:1060};G.zoom=innerWidth<700?1.02:1.14;
 document.body.classList.add("preview");
 ["hud","minimap","sysbar","leftrail","questwrap","eventbar","marchqueue","chatpanel","diamond-left","diamond-right"].forEach(id=>{
   const el=$(id);if(el)el.style.display=id==="diamond-right"?"grid":(id==="hud"||id==="questwrap"||id==="minimap"||id==="marchqueue"||id==="chatpanel"?"block":"flex");});
 $("dock").style.display="none";$("jouerwrap").style.display="none";$("mainnav").style.display="none";
 setMissionCollapsed(true);
 updateHUD();
}


/* ================= INTERFACE DISTRICT TROPICAL + VILLE DU DISTRICT ================= */
const escHtml=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ----- file de marches : ordres réels, sinon héros prêts ----- */
let marchSig="";
function marchEntries(){
 if(!G)return[];
 const groups=new Map();
 G.units.filter(u=>u.team==="player"&&!u.dead&&["move","gather","return","attack","build"].includes(u.state)).forEach(u=>{
   let key,status;
   if(u.type==="hero"){
     key="hero"+u.id;
     status=u.state==="attack"?"Attaque":u.state==="gather"?"Récolte":u.state==="return"?"Retour":"En marche";
   }else if(u.type==="villager"){
     key="vill"+u.state+(u.nodeId||u.buildId||"");
     const node=u.nodeId?G.nodes.find(n=>n.id===u.nodeId):null;
     status=u.state==="gather"?"Récolte "+(node?RES_ICON[node.type]:""):u.state==="return"?"Retour château":
       u.state==="build"?"Construction":"En marche";
   }else{
     key="army"+u.state+(u.targetId||"");
     status=u.state==="attack"?"Attaque":"Armée en marche";
   }
   if(!groups.has(key))groups.set(key,{unit:u,heroId:u.type==="hero"?u.heroId:null,
     emoji:u.type==="villager"?"🧑‍🌾":"🛡️",status:status,count:0,busy:true});
   groups.get(key).count++;
 });
 let entries=[...groups.values()].slice(0,5);
 if(!entries.length){
   const heroes=heroesOwned().filter(h=>!h.dead);
   if(!G.started){
     const ids=[chosenHero,chosenHero==="koko"?"s2f":"koko"];
     entries=ids.map(id=>({unit:heroes.find(h=>h.heroId===id)||null,heroId:id,
       status:"Prêt",count:1,busy:false}));
   }else{
     entries=heroes.slice(0,5).map(h=>({unit:h,heroId:h.heroId,
       status:h.powerCd<=0?"Pouvoir prêt":"En ville",count:1,busy:false}));
   }
 }
 return entries;
}
function renderMarchQueue(force){
 const list=$("march-list"),count=$("march-count");
 if(!list||!count||!G)return;
 const entries=marchEntries();
 const sig=(G.started?"game":"preview")+chosenHero+"|"+entries.map(e=>
   [e.heroId||e.emoji,e.unit?e.unit.id:0,e.unit?e.unit.level:1,e.status,e.count,e.busy?1:0].join(":")).join("|");
 if(!force&&sig===marchSig)return;
 marchSig=sig;
 count.textContent=entries.length+"/5";
 list.innerHTML="";
 entries.slice(0,3).forEach(e=>{
   const def=e.heroId?heroDef(e.heroId):null;
   const b=document.createElement("button");
   b.type="button";b.className="march-entry"+(e.busy?" busy":"");
   b.title=(def?def.name:"Marche")+" — "+e.status+(e.count>1?" ("+e.count+" unités)":"");
   b.innerHTML='<span class="march-dot"></span>'
     +(def&&def.img?'<img src="'+def.img+'" alt="Portrait de '+escHtml(def.name)+'">'
       :'<span class="march-emoji">'+e.emoji+'</span>')
     +(e.unit&&e.unit.type==="hero"?'<span class="march-level">Niv. '+e.unit.level+'</span>':"")
     +'<span class="march-status">'+escHtml(e.status)+(e.count>1?" ×"+e.count:"")+'</span>';
   b.onclick=()=>{
     sClick();
     if(G&&G.started&&e.unit){selectUnits([e.unit.id]);G.cam.x=e.unit.x;G.cam.y=e.unit.y;
       toast("🧭 Marche suivie : "+(def?def.name:e.status)+".");}
     else if(def){chosenHero=def.id;renderHeroGrid();renderMarchQueue(true);
       toast("⭐ "+def.name+" est prêt : touche JOUER pour partir avec lui.");}
   };
   list.appendChild(b);
 });
 if(entries.length>3){
   const more=document.createElement("div");
   more.className="march-more";more.textContent="+"+(entries.length-3)+" marches";
   list.appendChild(more);
 }
}

/* ----- tchat d'alliance en bas à gauche ----- */
let chatSig="";
function currentChat(){return G&&G.clan?G.clan.chat:(G?(G.chat||[]):[]);}
function renderChat(force){
 const box=$("chat-messages"),channel=$("chat-channel");
 if(!box||!channel||!G)return;
 const msgs=currentChat();
 const label=G.clan?"["+G.clan.name+"]":"[Alliance]";
 const last=msgs.slice(-2);
 const sig=label+"|"+msgs.length+"|"+last.map(m=>m.who+":"+m.text).join("|");
 if(!force&&sig===chatSig)return;
 chatSig=sig;channel.textContent=label;
 box.innerHTML=last.length?last.map(m=>"<div><b>"+escHtml(m.who)+" :</b> "+escHtml(m.text)+"</div>").join("")
   :"<div><b>[Alliance] :</b> Bienvenue dans le District, chef !</div>";
}
function sendChat(text){
 if(!G||!text)return;
 const msg={who:"👑 Toi",text:text};
 if(G.clan)G.clan.chat.push(msg);
 else{G.chat=G.chat||[];G.chat.push(msg);}
 renderChat(true);
 setTimeout(()=>{
   if(!G)return;
   let reply;
   if(G.clan&&G.clan.members.length){
     const m=G.clan.members[Math.floor(Math.random()*G.clan.members.length)];
     reply={who:m.name,text:CLAN_CHAT_LINES[Math.floor(Math.random()*CLAN_CHAT_LINES.length)]};
     G.clan.chat.push(reply);
   }else{
     const lines=["Bien reçu chef ! On défend les remparts.","On pose l'impro et on récolte !",
       "Je surveille la porte du port.","Prêt pour la prochaine mission !"];
     reply={who:"[Alliance] KOKO",text:lines[Math.floor(Math.random()*lines.length)]};
     G.chat=G.chat||[];G.chat.push(reply);
   }
   renderChat(true);
 },1100);
}

/* ----- Magasin / Centre d'événements ----- */
function updateEventBar(){
 if(!G)return;
 const shop=$("shop-sub"),events=$("events-sub");
 if(shop)shop.textContent=G.wavePending>0?"Pirates dans "+Math.ceil(G.wavePending)+" s":
   "Saison "+(G.season+1)+" · Packs DT";
 if(events)events.textContent=G.endless?"Empire Infini · vague "+G.endlessWave:
   G.freePlay||G.mission>=MISSIONS.length?"Empire sans fin":
   "Mission "+(G.mission+1)+"/"+MISSIONS.length+" · Chapitre 1";
}

/* ----- bulles d'action au-dessus des bâtiments ----- */
const bubbleEls=new Map();
function bubbleInfo(item){
 const b=item.b;
 if(item.type==="castle"){
   const next=G.age<3?AGES[G.age+1]:null;
   return{icon:"👑",z:15.2,ready:!!(next&&canAfford(next.cost)),
     label:next?"⬆ "+next.name:"EMPIRE",title:"Château du District — âge actuel : "+AGES[G.age].name};
 }
 if(b.built<1)return{icon:"🔨",z:6.4,ready:false,label:Math.round(b.built*100)+"%",
   title:b.name+" en construction : "+Math.round(b.built*100)+"%"};
 if(b.queue&&b.queue.length){
   const need=b.queue[0]==="villager"?5:(TROOPS[b.queue[0]]?TROOPS[b.queue[0]].time:7);
   return{icon:"⏳",z:7.2,ready:false,label:Math.max(1,Math.ceil(need-b.queueT))+" s",
     title:b.name+" : formation en cours ("+b.queue.length+" en file)"};
 }
 switch(b.type){
  case "farm":return{icon:"🍍",z:5.8,ready:b.farmT<0.35,label:"+🍍 "+Math.max(1,Math.ceil(2.4-b.farmT))+" s",
    title:"Ferme : touche pour envoyer les villageois récolter"};
  case "market":return{icon:"🪙",z:6.2,ready:b.farmT<0.35,label:"+🪙 "+Math.max(1,Math.ceil(3-b.farmT))+" s",
    title:"Marché : échanges et or en continu"};
  case "port":return{icon:"⚓",z:6.2,ready:b.farmT<0.35,label:"+🪙🍍 "+Math.max(1,Math.ceil(3-b.farmT))+" s",
    title:"Port du District : commerce maritime"};
  case "townhall":{const next=G.age<3?AGES[G.age+1]:null;
    return{icon:next?"⬆":"👑",z:9.8,ready:!!(next&&canAfford(next.cost)),
      label:next?next.name:"EMPIRE",title:"Hôtel de ville — "+AGES[G.age].name};}
  case "house":return{icon:"👥",z:6.0,ready:popUsed()>=popCap(),label:popUsed()+"/"+popCap(),
    title:"Maison : population "+popUsed()+"/"+popCap()};
  case "barracks":{const n=troopCount();
    return{icon:"⚔️",z:6.2,ready:n===0,label:"Caserne · "+n+" ⚔️",title:"Caserne : touche pour former des soldats (infanterie, archers, cavalerie)"};}
  case "forge":return{icon:"🔨",z:6.2,ready:false,
    label:"Tech "+(G.tech.atk+G.tech.gather+G.tech.wall),title:"Forge : technologies de l'Empire"};
  case "temple":{const ready=heroesOwned().filter(h=>!h.dead&&h.powerCd<=0).length;
    return{icon:"🎙️",z:6.4,ready:ready>0,label:ready+" pouvoirs",title:"Temple-Studio : soin et pouvoirs"};}
  case "tower":return{icon:"🛡️",z:9.2,ready:false,label:"Défense",title:"Tour de guet : défense des remparts"};
  default:return{icon:BUILDINGS[b.type].emoji,z:6.2,ready:false,label:b.name,title:b.name};
 }
}
function buildingBubbleClick(id){
 if(!G)return;
 if(!G.started){toast("🏰 Choisis ton héros puis touche JOUER pour gouverner ta ville fortifiée !");return;}
 let b=null;
 if(id==="castle")b=G.buildings.find(x=>x.type==="townhall");
 else b=buildingById(+String(id).slice(1));
 if(!b)return;
 if(b.type==="farm"&&b.built>=1){gatherSmart(farmNode(b),selectedUnits());sClick();return;}
 G.panelClosed=false;G.selected=[];G.selBuilding=b.id;G.selNode=null;
 refreshSelectionPanel();refreshHeroPanel();sClick();
}
function syncBuildingBubbles(){
 const box=$("building-bubbles");
 if(!box)return;
 if(!G||!camera||document.body.classList.contains("world-mode")){
   box.style.display="none";return;
 }
 box.style.display="block";
 const types=["townhall","house","barracks","farm","market","forge","temple","port","tower"];
 const list=G.buildings.filter(b=>b.team==="player"&&types.includes(b.type))
   .map(b=>({id:"b"+b.id,b:b,x:b.x,y:b.y,type:b.type}));
 list.push({id:"castle",b:null,x:918,y:712,type:"castle"});
 const seen=new Set();
 list.forEach(item=>{
   seen.add(item.id);
   let el=bubbleEls.get(item.id);
   if(!el){
     el=document.createElement("button");
     el.type="button";el.className="building-bubble";
     el.onclick=()=>buildingBubbleClick(item.id);
     box.appendChild(el);bubbleEls.set(item.id,el);
   }
   const info=bubbleInfo(item);
   const actionable=G.started&&(info.ready||(item.b&&((item.b.built<1)||(item.b.queue&&item.b.queue.length)||
     ["farm","market","port","barracks"].includes(item.b.type))));
   if(!actionable){el.style.display="none";return;}el.style.display="flex";
   el.disabled=!G.started;
   el.setAttribute("aria-hidden",G.started?"false":"true");
   el.tabIndex=G.started?0:-1;
   const sig=info.icon+"|"+info.label+"|"+(info.ready?1:0);
   if(el._sig!==sig){
     el._sig=sig;el.title=info.title;el.setAttribute("aria-label",info.title);
     el.className="building-bubble"+(info.ready?" ready":"");
     el.innerHTML='<span class="bubble-ic">'+info.icon+'</span><span class="bubble-time">'+escHtml(info.label)+'</span>';
   }
   const pos=worldToScreen(item.x,item.y,info.z);
   const visible=!pos.behind&&pos.x>-90&&pos.x<innerWidth+90&&pos.y>-110&&pos.y<innerHeight+40;
   el.style.display=visible?"flex":"none";
   if(visible){el.style.left=clamp(pos.x,36,innerWidth-(innerWidth<700?98:36))+"px";
     el.style.top=clamp(pos.y,62,innerHeight-12)+"px";}
 });
 bubbleEls.forEach((el,id)=>{
   if(!seen.has(id)){el.remove();bubbleEls.delete(id);}
 });
}


/* ================= INTERFACE ================= */
function updateHUD(){
 if(!G)return;
 $("r-food").textContent=Math.floor(G.res.food);
 $("r-wood").textContent=Math.floor(G.res.wood);
 $("r-gold").textContent=Math.floor(G.res.gold);
 $("r-stone").textContent=Math.floor(G.res.stone||0);
 $("r-pop").textContent=popUsed()+"/"+popCap();
 const ra=$("r-army"); if(ra){const q=G.buildings.reduce((a,b)=>a+(b.queue?b.queue.filter(k=>TROOPS[k]).length:0),0);
   ra.textContent=troopCount()+(q?" (+"+q+")":"");}
 $("r-age").textContent=AGES[G.age].emoji+" Âge : "+AGES[G.age].name;
 $("g-age").textContent=G.age>=3?("♾ Prestige Légendaire niv."+(G.prestige+1)):"🏛 Âge suivant : "+AGES[G.age+1].name+" ("+COSTTXT(AGES[G.age+1].cost)+")";
 $("r-age").textContent=AGES[G.age].emoji+" "+(G.age>=3&&G.prestige>0?"Empire Légendaire niv."+G.prestige:AGES[G.age].name)+" · "+SEASONS[G.season].emoji+" "+SEASONS[G.season].name.replace(/^Saison (du|des|de la) /,"");
 const obj=$("objective");
 let objHtml="",questSig="";
 if(G.freePlay||G.mission>=MISSIONS.length){
   $("quest-kicker").textContent="♾ MODE LIBRE";
   $("quest-name").textContent="Empire sans fin";
   $("quest-speaker").textContent="S2F : « À toi l'Empire, chef ! »";
   $("quest-face").src="assets/hero-s2f.jpg";
   objHtml="<div class='quest-story'>Farm, construis ta ville et tes remparts, avance jusqu'à l'âge de l'Empire et repousse les vagues pirates !</div>"
     +"<div class='quest-obj'><span class='qo-icon'>👑</span><span class='qo-txt'>Bâtis l'Empire éternel du District</span></div>";
   questSig="free"+(G.endless?G.endlessWave:0);
 }else{
   const m=MISSIONS[G.mission],meta=MISSION_META[G.mission]||{};
   const pr=m.prog();
   const mm=String(pr).match(/(\d+)\s*\/\s*(\d+)/);
   const pct=mm?clamp(Math.round(mm[1]/Math.max(1,mm[2])*100),0,100):0;
   $("quest-kicker").textContent="📜 CHAPITRE 1 · MISSION "+(G.mission+1)+" / "+MISSIONS.length;
   $("quest-name").textContent=m.title.replace(/^Mission \d+ — /,"");
   $("quest-speaker").textContent=meta.speaker||"";
   if(meta.img&&$("quest-face").getAttribute("src")!==meta.img)$("quest-face").src=meta.img;
   objHtml="<div class='quest-story'>"+(meta.story||m.desc)+"</div>"
     +"<div class='quest-obj'><span class='qo-icon'>"+(meta.icon||"🎯")+"</span>"
     +"<span class='qo-txt'>"+(meta.obj||m.desc)+"</span>"
     +(mm?"<span class='qo-count'>"+mm[1]+" / "+mm[2]+"</span>":"")+"</div>"
     +"<div class='quest-bar'><i style='width:"+pct+"%'></i><span>"+pr+"</span></div>"
     +"<div class='quest-rewards'><span class='qr-label'>🎁 RÉCOMPENSES</span>"
     +(meta.rewards||[]).map(r=>"<span>"+r+"</span>").join("")+"</div>";
   questSig=G.mission+"|"+pr;
 }
 if(G.endless&&!G.freePlay)objHtml+="<div class='quest-obj'><span class='qo-icon'>♾</span><span class='qo-txt'>Empire Infini : vague "+G.endlessWave+" · record "+G.bestWave+" · quêtes "+G.questsDone+"</span></div>";
 if(G.endless&&G.freePlay){
   $("quest-kicker").textContent="♾ EMPIRE INFINI";
   $("quest-name").textContent="Vague "+G.endlessWave;
   objHtml="<div class='quest-story'>🏅 Score "+computeScore()+" · record vague "+G.bestWave+"</div>"
     +(G.quests[0]?"<div class='quest-obj'><span class='qo-icon'>🎯</span><span class='qo-txt'>"+G.quests[0].label+"</span><span class='qo-count'>"+questProgress(G.quests[0])+" / "+G.quests[0].target+"</span></div>":"")
     +"<div class='quest-rewards'><span class='qr-label'>🗺 ZONES</span><span>"+G.zones.filter(z=>z.owner).length+" / 3 conquises</span></div>";
   questSig="endless"+G.endlessWave+"|"+(G.quests[0]?questProgress(G.quests[0]):0);
 }
 if(obj._sig!==questSig){obj._sig=questSig;obj.innerHTML=objHtml;}
 const hero0=heroesOwned().filter(h=>!h.dead).sort((a,b)=>b.level-a.level)[0]||heroesOwned()[0];
 if(hero0){
   $("prof-level").textContent="Niv. "+hero0.level;
   const pct=clamp(Math.floor(hero0.xp/hero0.xpNext*100),0,100);
   $("prof-xp-fill").style.width=pct+"%";
   $("prof-xp-txt").textContent="XP "+pct+"%";
   const hd=heroDef(hero0.heroId),av=$("prof-avatar");
   if(hd.img&&av.getAttribute("src")!==hd.img)av.setAttribute("src",hd.img);
   const dic=document.querySelector("#g-heroes .dic");
   if(dic&&hd.img)dic.style.backgroundImage="url("+hd.img+")";
 }
 const pp=$("prof-power"); if(pp)pp.textContent="⚔ Puissance "+fmtNum(chiefPower());
 const sz=$("saison"); if(sz)sz.textContent="🌴 Saison "+(G.season+1)+" · Île de la Vibe — "+SEASONS[G.season].name;
 if(typeof renderMarchQueue==="function")renderMarchQueue();
 if(typeof renderChat==="function")renderChat();
 if(typeof updateEventBar==="function")updateEventBar();
 const wc=$("wavechip");
 if(G.waveActive){wc.style.display="block";wc.textContent="🏴‍☠️ Vague de pirates en cours !";}
 else if(G.wavePending>0){wc.style.display="block";wc.textContent="🏴‍☠️ Pirates dans "+Math.ceil(G.wavePending)+" s !";}
 else if(G.waveTimer<60){wc.style.display="block";wc.textContent="🦜 Prochaine vague de pirates dans "+Math.ceil(G.waveTimer)+" s";}
 else wc.style.display="none";
}
let heroPanelSig="";
function refreshHeroPanel(){
 if(!G)return;
 const sig=heroesOwned().map(h=>[h.id,h.level,Math.round(h.hp),h.maxHp,Math.round(h.xp),Math.ceil(h.powerCd),h.dead?1:0].join(":")).join("|")+G.selected.join(",");
 if(sig===heroPanelSig)return; heroPanelSig=sig;
 const box=$("heroes");box.innerHTML="";
 heroesOwned().forEach(h=>{
   const d=heroDef(h.heroId);
   const b=document.createElement("button");
   b.className="herochip"+(G.selected.includes(h.id)?" sel":"");
   b.title="Sélectionner "+h.name+" (double-touche : centrer)";
   b.innerHTML=(d.img?'<span class="face" style="background-image:url('+d.img+');background-size:cover;background-position:center"></span>':'<span class="face" style="background:'+d.color+'">'+d.emoji+'</span>')+'<span class="hn"><span class="hname2"><b>'+d.name+'</b> </span>⭐'+h.level
     +(h.dead?' 💫 '+Math.ceil(h.respawnT)+'s':h.powerCd>0?' ✨'+Math.ceil(h.powerCd)+'s':' ✨ PRÊT!')
     +'<span class="bar"><i style="width:'+clamp(h.hp/h.maxHp*100,0,100)+'%"></i></span>'
     +'<span class="bar xpbar"><i style="width:'+clamp(h.xp/h.xpNext*100,0,100)+'%"></i></span></span>';
   let lastTap=0;
   b.onclick=()=>{const now=Date.now();selectUnits([h.id]);sClick();
     if(now-lastTap<450){G.cam.x=h.x;G.cam.y=h.y;} lastTap=now;};
   box.appendChild(b);
 });
}
function actionBtn(label,fn,cls,disabled){
 const b=document.createElement("button");b.textContent=label;if(cls)b.className=cls;if(disabled)b.disabled=true;
 b.onclick=()=>{fn();};return b;
}
let uiBuildMenu=false;
function refreshSelectionPanel(){
 if(!G||!G.started){$("bottom").style.display="none";return;}
 if(G.panelClosed&&!G.buildMode&&!uiBuildMenu){$("bottom").style.display="none";return;}
 uiBuildMenu=false;
 const panel=$("bottom");panel.classList.remove("buildmenu");panel.style.display="block";
 const info=$("selinfo"),act=$("selactions");act.innerHTML="";
 const units=selectedUnits();
 const stopBtn=()=>actionBtn("✋ Stop",()=>{units.forEach(u=>{u.state="idle";u.targetId=null;u.nodeId=null;});sClick();},"ghost");
 if(G.buildMode){
   info.innerHTML=G.buildMode==="wall"
     ?"<b>🧱 Rempart</b> (🪵6 + 🪨6 par segment)<br><b>Glisse ton doigt ou ta souris sur la carte</b> pour tracer le mur autour de ta ville, relâche pour construire. Laisse une ouverture pour une porte 🚪 !"
     :"<b>🏗 "+BUILDINGS[G.buildMode].name+"</b> ("+COSTTXT(BUILDINGS[G.buildMode].cost)+")<br>Touche la carte à l'endroit où construire.";
   act.appendChild(actionBtn("✖ Annuler",()=>{G.buildMode=null;refreshSelectionPanel();},"coral"));
   return;
 }
 if(G.selBuilding){
   const b=buildingById(G.selBuilding);
   if(!b){G.selBuilding=null;refreshSelectionPanel();return;}
   const d=BUILDINGS[b.type];
   info.innerHTML="<b>"+d.emoji+" "+b.name+"</b>"+(b.team==="enemy"?" 🏴‍☠️":"")+"<br>❤️ "+Math.ceil(b.hp)+" / "+b.maxHp
     +(b.built<1?"<br>🏗 Construction : "+Math.round(b.built*100)+"%":"")
     +(b.queue.length?"<br>⏳ En formation : "+b.queue.length:"")
     +(b.type==="farm"?"<br>🌾 Produit de la nourriture en continu.":"")
     +(b.type==="tower"?"<br>🗼 Tire automatiquement sur les ennemis proches.":"")
     +(b.type==="wall"?"<br>🧱 Bloque les pirates : ils doivent détruire le rempart pour passer. Réparable par tes villageois.":"")
     +(b.type==="gate"?"<br>🚪 S'ouvre pour tes unités, reste fermée aux pirates.":"")
     +(b.type==="market"?"<br>🏪 +3 🪙 toutes les 3 s, et échanges ci-dessous.":"")
     +(b.type==="forge"?"<br>🔨 Technologies de l'Empire : attaque, récolte, remparts.":"")
     +(b.type==="temple"?"<br>🎙️ Soigne les unités proches et recharge les pouvoirs des héros.":"")
     +(b.type==="barracks"?"<br>⚔️ Armée : <b>"+troopCount()+" soldats</b> (🛡️ "+G.units.filter(u=>u.team==="player"&&!u.dead&&u.type==="soldier").length
       +" · 🏹 "+G.units.filter(u=>u.team==="player"&&!u.dead&&u.type==="archer").length
       +" · 🐎 "+G.units.filter(u=>u.team==="player"&&!u.dead&&u.type==="cavalry").length+")"
       +"<br>⏳ File : "+(b.queue.length?b.queue.map(k=>TROOPS[k]?TROOPS[k].emoji:"🧑‍🌾").join(" ")
         +" — prêt dans "+Math.max(1,Math.ceil((TROOPS[b.queue[0]]?TROOPS[b.queue[0]].time:5)-b.queueT))+" s":"aucune formation en cours"):"")
     +(b.type==="port"?"<br>⚓ Commerce maritime : +or et +nourriture, marins-soldats pas chers.":"")
     +(b.type==="townhall"?"<br>🏛 Âge actuel : "+AGES[G.age].emoji+" "+AGES[G.age].name+(G.age<3?" → suivant : "+AGES[G.age+1].name+" ("+COSTTXT(AGES[G.age+1].cost)+")":" — EMPIRE ! 👑"):"");
   if(b.team==="player"&&b.built>=1){
     if(b.type==="townhall"){
       act.appendChild(actionBtn("🧑‍🌾 Former villageois (🍍50)",()=>trainUnit(b,"villager")));
       if(G.age<3)act.appendChild(actionBtn("🏛 Passer à l'âge "+AGES[G.age+1].name+" ("+COSTTXT(AGES[G.age+1].cost)+")",advanceAge,"coral"));
       else act.appendChild(actionBtn("👑 Âge de l'EMPIRE atteint !",()=>toast("👑 DISTRICT TROPICAL EMPIRE : l'âge suprême !"),"coral"));
     }
     if(b.type==="barracks"){
       TROOP_TYPES.forEach(kind=>{const d=TROOPS[kind];
         act.appendChild(actionBtn(d.emoji+" Former : "+d.label+" ("+COSTTXT(d.cost)+" · "+d.time+" s) — "+d.desc,
           ()=>trainUnit(b,kind),kind==="cavalry"?"coral":"teal",!canAfford(d.cost)));});
       act.appendChild(actionBtn("👥 Sélectionner toute l'armée (⚔️ "+troopCount()+" + héros)",()=>selectArmy(),"ghost"));
     }
     if(b.type==="port")act.appendChild(actionBtn("⚓ Recruter un marin-soldat (🍍45)",()=>{
       if(popUsed()>=popCap()){toast("👥 Population pleine ! Construis une maison 🏠");return;}
       if(G.res.food<45){toast("Pas assez de nourriture 🍍");return;}
       G.res.food-=45;b.queue.push("soldier");sClick();toast("⚓ Marin en recrutement au port…");refreshSelectionPanel();}));
     if(b.type==="market"){
       act.appendChild(actionBtn("🏪 Vendre 🍍50 → 🪙35",()=>{if(G.res.food>=50){G.res.food-=50;G.res.gold+=35;sCoin();updateHUD();refreshSelectionPanel();}else toast("Pas assez de nourriture 🍍");}));
       act.appendChild(actionBtn("🏪 Acheter 🪵60 pour 🪙30",()=>{if(G.res.gold>=30){G.res.gold-=30;G.res.wood+=60;sCoin();updateHUD();refreshSelectionPanel();}else toast("Pas assez d'or 🪙");}));
       act.appendChild(actionBtn("🏪 Acheter 🍍80 pour 🪙30",()=>{if(G.res.gold>=30){G.res.gold-=30;G.res.food+=80;sCoin();updateHUD();refreshSelectionPanel();}else toast("Pas assez d'or 🪙");}));
     }
     if(b.type==="forge"){
       [["atk","⚔️ Armes du District"],["gather","🧑‍🌾 Outils dorés (récolte)"],["wall","🧱 Remparts renforcés"]].forEach(([kind,label])=>{
         const lvl=G.tech[kind],cost={food:80+lvl*70,wood:60+lvl*60,gold:60+lvl*70};
         act.appendChild(actionBtn("🔨 "+label+" niv."+(lvl+1)+" ("+COSTTXT(cost)+")",()=>researchTech(kind),"teal",lvl>=3||!canAfford(cost)));
       });
     }
     if(b.type==="temple")act.appendChild(actionBtn("🎙️ Concert de soin (🍍40) : soigne toute l'armée",()=>{
       if(G.res.food<40){toast("Pas assez de nourriture 🍍");return;}
       G.res.food-=40;G.units.filter(u=>u.team==="player"&&!u.dead).forEach(u=>{u.hp=Math.min(u.maxHp,u.hp+90);burst(u.x,u.y,"#c792ff",8);});
       heroesOwned().forEach(h=>h.powerCd=0);sLevel();toast("🎙️ Le Temple-Studio soigne toute ton armée et recharge les pouvoirs !");updateHUD();refreshHeroPanel();}));
     if(b.hp<b.maxHp)act.appendChild(actionBtn("🔧 Réparer avec les villageois",()=>{
       const vills=G.units.filter(u=>u.type==="villager"&&!u.dead).sort((a,c)=>dist(a,b)-dist(c,b)).slice(0,3);
       if(!vills.length){toast("Aucun villageois en vie pour réparer !");return;}
       vills.forEach(u=>{u.state="repair";u.buildId=b.id;u.nodeId=null;u.targetId=null;});
       toast("🔧 "+vills.length+" villageois réparent : "+b.name);sClick();
     },"teal"));
   }
   if(b.team==="enemy")act.appendChild(actionBtn("⚔️ Attaquer avec l'armée",()=>{
     const army=G.units.filter(u=>u.team==="player"&&!u.dead&&(isTroop(u)||u.type==="hero"));
     if(army.length){selectUnits(army.map(u=>u.id));orderAttack(army,b,"building");toast("⚔️ À l'attaque du camp pirate !");}
     else toast("Forme d'abord des soldats à la caserne !");
   },"coral"));
   return;
 }
 /* pas de panneau de récolte : cliquer une ressource envoie le villageois, point */
 G.selNode=null;
 if(!units.length){
   panel.style.display="none"; /* rien de sélectionné : aucun panneau, le jeu plein écran */
   return;
 }
 if(units.length===1){
   const u=units[0];
   if(u.type==="hero"){const d=heroDef(u.heroId);
     info.innerHTML="<b>"+d.emoji+" "+u.name+"</b> ⭐ Niveau "+u.level+"<br>❤️ "+Math.ceil(u.hp)+"/"+u.maxHp
       +" · ⚔️ "+u.dmg+" · XP "+Math.floor(u.xp)+"/"+u.xpNext
       +"<br>✨ <b>"+d.power+"</b> : "+d.powerDesc+(u.powerCd>0?" (prêt dans "+Math.ceil(u.powerCd)+" s)":" <b>PRÊT !</b>")
       +equipText(u)+"<br><span style='color:#7dffc4'>👆 Touche le sol pour le déplacer · glisse pour bouger la carte</span>"
       +"<br><span style='color:#bfe8d8'>🎒 L'équipement tombe en farm (monstres), en missions et sur les boss.</span>";
   }else info.innerHTML="<b>"+u.emoji+" "+u.name+"</b><br>❤️ "+Math.ceil(u.hp)+"/"+u.maxHp+" · ⚔️ "+u.dmg
     +(u.carry?"<br>🎒 Transporte "+u.carry+" "+({food:"🍍",wood:"🪵",gold:"🪙",stone:"🪨"}[u.carryType]):"")
     +(u.type==="villager"?"<br>👆 Touche un buisson 🍍 pour récolter, le sol pour marcher, glisse pour bouger la carte."
       :"<br>👆 Touche le sol pour marcher, un ennemi pour attaquer, glisse pour bouger la carte.");
 }else{
   const c={};units.forEach(u=>c[u.type]=(c[u.type]||0)+1);
   info.innerHTML="<b>"+units.length+" unités sélectionnées</b><br>"
     +Object.entries(c).map(([k,v])=>({villager:"🧑‍🌾 villageois",soldier:"🛡️ infanterie",archer:"🏹 archers",cavalry:"🐎 cavalerie",hero:"⭐ héros"}[k]||k)+" × "+v).join(" · ")
     +"<br>Touche le sol pour déplacer, un ennemi pour attaquer.";
 }
 const vills=units.filter(u=>u.type==="villager");
 if(vills.length){
   [["🍍 Récolter nourriture","food"],["🪵 Couper du bois","wood"],["🪨 Casser la pierre","stone"],["🪙 Miner l'or","gold"]].forEach(([label,type])=>{
     act.appendChild(actionBtn(label,()=>{
       const n=nearestResourceNode(type,vills[0]);
       if(n)orderGather(vills,n);else toast("Plus de ressource de ce type sur l'île !");
     },"teal"));
   });
   act.appendChild(actionBtn("🏗 Construire",showBuildMenu));
 }
 const fighters=units.filter(u=>isTroop(u)||u.type==="hero");
 if(fighters.length)act.appendChild(actionBtn("🎯 Attaquer une cible…",()=>{G.attackMode=true;toast("🎯 Touche l'ennemi ou le monstre à attaquer !");},"coral"));
 units.filter(u=>u.type==="hero").forEach(h=>{
   act.appendChild(actionBtn("✨ "+heroDef(h.heroId).power+(h.powerCd>0?" ("+Math.ceil(h.powerCd)+"s)":" !"),
     ()=>usePower(h),"coral",h.powerCd>0));
 });
 act.appendChild(stopBtn());
}
function showBuildMenu(){
 if(!G||!G.started)return;
 G.panelClosed=false;uiBuildMenu=true; closeMoreTray(); closeHeroStrip();
 const panel=$("bottom");panel.classList.add("buildmenu");panel.style.display="block";panel.scrollTop=0;
 const info=$("selinfo"),act=$("selactions");act.innerHTML="";
 info.innerHTML="<b>🏗 Construire ta ville</b> — âge "+AGES[G.age].emoji+" "+AGES[G.age].name+"<br>🪵 "+Math.floor(G.res.wood)+" bois · 🪙 "+Math.floor(G.res.gold)+" or · 🍍 "+Math.floor(G.res.food)+" nourriture<br>🧱 <b>Rempart : choisis-le puis glisse le doigt/la souris sur la carte pour tracer ton mur !</b>";
 const order=["wall","gate","barracks","house","farm","tower","market","forge","temple","port"];
 order.forEach(type=>{
   const d=BUILDINGS[type],locked=G.age<(d.age||0);
   const label=(locked?"🔒 ":"")+d.emoji+" "+d.name+" — "+COSTTXT(d.cost)+(type==="wall"?" / segment":"")
     +(locked?" (âge "+AGES[d.age].name+")":"")+" · "+d.desc;
   act.appendChild(actionBtn(label,()=>{
     if(locked){toast("🔒 "+d.name+" se débloque à l'âge "+AGES[d.age].name+" — bouton ⋯ Plus → « Âge suivant ».");return;}
     if(!canAfford(d.cost)){toast("Pas assez de ressources pour "+d.name+" ("+COSTTXT(d.cost)+"). Récolte d'abord !");return;}
     G.buildMode=type;sClick();
     toast(type==="wall"?"🧱 GLISSE ton doigt ou ta souris sur la carte pour tracer le rempart, relâche pour construire !":"🏗 Touche la carte pour poser : "+d.name,4500);
     refreshSelectionPanel();
   },locked?"ghost":"teal",locked||!canAfford(d.cost)));
 });
 act.appendChild(actionBtn("✖ Retour",refreshSelectionPanel,"ghost"));
}
function selectAll(type){
 const list=G.units.filter(u=>u.type===type&&!u.dead);
 if(list.length){selectUnits(list.map(u=>u.id));toast("Sélection : "+list.length+" "+(type==="villager"?"villageois":"unités"));}
 else toast("Aucune unité de ce type pour le moment.");
 sClick();
}
function selectArmy(){
 const list=G.units.filter(u=>u.team==="player"&&!u.dead&&(isTroop(u)||u.type==="hero"));
 if(list.length){selectUnits(list.map(u=>u.id));toast("⚔️ Armée sélectionnée : "+list.length+" combattants. Touche un ennemi !");}
 sClick();
}

/* ================= ENTRÉES (souris + tactile) ================= */
const keys={};
addEventListener("keydown",e=>{keys[e.code]=true;
 if(e.code==="Space"){e.preventDefault();togglePause();}
 if(e.code==="KeyP"&&G){const h=selectedUnits().find(u=>u.type==="hero")||heroesOwned()[0];usePower(h);}
 if(e.code==="Escape"&&G){G.buildMode=null;G.attackMode=false;closeMoreTray();closeSettingsTray();closeHeroStrip();
   document.querySelectorAll(".modalwrap.open").forEach(m=>closeWin(m.id));
   setNavActive(G.started?"ville":"heros");refreshSelectionPanel();}
});
addEventListener("keyup",e=>keys[e.code]=false);
cv.addEventListener("contextmenu",e=>e.preventDefault());
/* molette = zoom, même au-dessus des boutons de l'interface
   (sauf menus/panneaux défilants, qui gardent leur défilement) */
addEventListener("wheel",e=>{
 if(!G||!G.started||G.cineOpen)return;
 if(e.target&&e.target.closest&&e.target.closest(".overlay,.modalwrap,#cine,#bottom,#moretray,#settingstray,#heroes"))return;
 e.preventDefault();
 const before=screenToWorld(e.clientX,e.clientY);
 G.zoom=clamp(G.zoom*Math.exp(-e.deltaY*0.0016),0.3,2.2);
 const after=screenToWorld(e.clientX,e.clientY);
 G.cam.x=clamp(G.cam.x+(before.x-after.x),0,WORLD.w);
 G.cam.y=clamp(G.cam.y+(before.y-after.y),0,WORLD.h);
},{passive:false});
cv.addEventListener("pointermove",e=>{mouse.x=e.clientX;mouse.y=e.clientY;mouse.inside=true;
 if(e.pointerType!=="mouse"||e.buttons||!G||!G.started||G.cineOpen||G.dialogueOpen){hideResTip();return;}
 const now=performance.now();
 if(now-(cv._hoverT||0)<55)return;cv._hoverT=now;
 const wp=screenToWorld(e.clientX,e.clientY);
 const pick=pickAt(e.clientX,e.clientY,wp.x,wp.y);
 const tip=$("restip");
 let info=null;
 if(pick&&pick.kind==="decor"){const e2=pick.obj;
   info={x:e2.x,y:e2.y,big:e2.kind==="tree"||e2.kind==="palm",nodeId:null,
     html:nodeLabel(e2)+" — <b>"+e2.amount+" "+RES_ICON[e2.type]+"</b> · clique pour "+nodeVerb(e2)};}
 else if(pick&&pick.kind==="node"){const n=pick.obj;
   info={x:n.x,y:n.y,big:true,nodeId:n.id,
     html:nodeLabel(n)+" — <b>"+(n.kind==="farm"?"∞":Math.floor(n.amount))+" "+RES_ICON[n.type]+"</b> · clique pour "+nodeVerb(n)};}
 else if(pick&&pick.kind==="building"&&pick.obj.type==="farm"&&pick.obj.team==="player"){
   info={x:pick.obj.x,y:pick.obj.y,big:true,nodeId:null,
     html:"🌾 Ferme — <b>∞ 🍍</b> · clique pour récolter"};}
 if(info){hoverRes=info;tip.innerHTML=info.html;tip.style.display="block";
   tip.style.left=Math.min(innerWidth-tip.offsetWidth-10,e.clientX+16)+"px";
   tip.style.top=Math.max(8,e.clientY-46)+"px";
   cv.style.cursor="pointer";}
 else hideResTip();
});
function hideResTip(){hoverRes=null;const tip=$("restip");if(tip)tip.style.display="none";
 if(cv)cv.style.cursor="";}
cv.addEventListener("pointerleave",()=>{mouse.inside=false;hideResTip();});
cv.addEventListener("pointerdown",()=>hideResTip());
let ptr=null,wallDrag=null;
const pointers=new Map();let pinch=null;
function panCam(dx,dy){
 if(!G)return;
 const cy=Math.cos(camYaw),sy=Math.sin(camYaw);
 G.cam.x+=(-cy*dx-sy*dy)/G.zoom;
 G.cam.y+=(sy*dx-cy*dy)/G.zoom;
 G.cam.x=clamp(G.cam.x,0,WORLD.w);G.cam.y=clamp(G.cam.y,0,WORLD.h);
}
/* Contrôles carte, façon Clash of Clans / Age of Empires Mobile :
   - petit clic / toucher (déplacement < seuil) = sélection ou ordre ;
   - glisser souris ou doigt = la carte suit le pointeur ;
   - Maj+glisser (ou mode « Cadre de sélection ») = cadre de sélection ;
   - molette / pincement 2 doigts = zoom, rotation 2 doigts ;
   - tracer un rempart reste un glisser quand le rempart est choisi. */
cv.addEventListener("pointerdown",e=>{
 if(!G||!G.started||G.cineOpen)return;
 try{cv.setPointerCapture(e.pointerId);}catch(err){}
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pointers.size===2){
   const pts=[...pointers.values()];
   pinch={d:Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y),
     mx:(pts[0].x+pts[1].x)/2,my:(pts[0].y+pts[1].y)/2,
     ang:Math.atan2(pts[1].y-pts[0].y,pts[1].x-pts[0].x)};
   ptr=null;dragBox=null;wallDrag=null;return;
 }
 if(pointers.size>2)return;
 if(G.buildMode==="wall"&&e.button!==2){
   wallDrag={sx0:e.clientX,sy0:e.clientY,sx1:e.clientX,sy1:e.clientY};
   ptr={x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,type:e.pointerType,button:e.button,shift:!!e.shiftKey,moved:false,panning:false,boxing:false,wall:true};
   return;
 }
 ptr={x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,type:e.pointerType,button:e.button,shift:!!e.shiftKey,moved:false,panning:false,boxing:false};
});
cv.addEventListener("pointermove",e=>{
 if(pointers.has(e.pointerId))pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pinch&&pointers.size>=2&&G){
   const pts=[...pointers.values()];
   const d=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);
   const mx=(pts[0].x+pts[1].x)/2,my=(pts[0].y+pts[1].y)/2;
   const ang=Math.atan2(pts[1].y-pts[0].y,pts[1].x-pts[0].x);
   if(pinch.d>10)G.zoom=clamp(G.zoom*d/pinch.d,0.3,2.2);
   panCam(mx-pinch.mx,my-pinch.my);
   let da=ang-pinch.ang;
   if(da>Math.PI)da-=Math.PI*2;if(da<-Math.PI)da+=Math.PI*2;
   camYawTarget-=da;
   pinch={d,mx,my,ang};
   return;
 }
 if(wallDrag){wallDrag.sx1=e.clientX;wallDrag.sy1=e.clientY;if(ptr){ptr.x=e.clientX;ptr.y=e.clientY;}return;}
 if(!ptr||!G)return;
 const dx=e.clientX-ptr.x,dy=e.clientY-ptr.y;
 if(Math.hypot(e.clientX-ptr.x0,e.clientY-ptr.y0)>(ptr.type==="touch"?10:7))ptr.moved=true;
 if(ptr.moved){
   if(camMode||ptr.shift){
     ptr.boxing=true;
     dragBox={x0:ptr.x0,y0:ptr.y0,x1:e.clientX,y1:e.clientY};
   }else if(!ptr.panning){
     ptr.panning=true;
     panCam(e.clientX-ptr.x0,e.clientY-ptr.y0);
   }else{
     panCam(dx,dy);
   }
 }
 ptr.x=e.clientX;ptr.y=e.clientY;
});
cv.addEventListener("pointercancel",e=>{
 pointers.delete(e.pointerId);if(pointers.size<2)pinch=null;
 ptr=null;dragBox=null;wallDrag=null;
});
cv.addEventListener("pointerup",e=>{
 pointers.delete(e.pointerId);
 if(pinch){
   if(pointers.size<2){
     pinch=null;
     const rest=[...pointers.values()][0];
     ptr=rest?{x0:rest.x,y0:rest.y,x:rest.x,y:rest.y,type:e.pointerType,button:0,shift:false,moved:true,panning:true,boxing:false}:null;
   }
   return;
 }
 if(wallDrag&&G){
   const wd=wallDrag;wallDrag=null;ptr=null;
   if(G.dialogueOpen||document.querySelector(".modalwrap.open"))return;
   const wa=screenToWorld(wd.sx0,wd.sy0),wb=screenToWorld(wd.sx1,wd.sy1);
   placeWallLine(wa.x,wa.y,wb.x,wb.y);
   return;
 }
 if(!ptr||!G)return;
 const wasBox=dragBox;dragBox=null;
 const p=ptr;ptr=null;
 if(p.panning)return;
 if(wasBox&&p.moved&&p.boxing){
   const c1=screenToWorld(wasBox.x0,wasBox.y0),c2=screenToWorld(wasBox.x1,wasBox.y1);
   const c3=screenToWorld(wasBox.x0,wasBox.y1),c4=screenToWorld(wasBox.x1,wasBox.y0);
   const x0=Math.min(c1.x,c2.x,c3.x,c4.x),x1=Math.max(c1.x,c2.x,c3.x,c4.x);
   const y0=Math.min(c1.y,c2.y,c3.y,c4.y),y1=Math.max(c1.y,c2.y,c3.y,c4.y);
   const list=G.units.filter(u=>u.team==="player"&&!u.dead&&u.x>=x0&&u.x<=x1&&u.y>=y0&&u.y<=y1);
   if(list.length){selectUnits(list.map(u=>u.id));sClick();}
   return;
 }
 if(p.moved)return;
 /* un dialogue/panneau ouvert laisse déplacer la carte,
    mais les ordres attendent sa fermeture */
 if(G.dialogueOpen||document.querySelector(".modalwrap.open"))return;
 handleTap(e.clientX,e.clientY,p.button===2,p.shift);
});
/* Sélection à l'écran : on vise le personnage 3D visible (corps, tête),
   pas seulement son point au sol, avec une zone de touche généreuse. */
function pickAt(sx,sy,wx,wy){
 const candidates=[];
 const screenDist=(x,y,z)=>{const p=worldToScreen(x,y,z);return p.behind?1e9:Math.hypot(p.x-sx,p.y-sy);};
 G.units.forEach(u=>{if(u.dead)return;
   const r=u.type==="hero"||u.type==="boss"?62:48;
   const d=Math.min(screenDist(u.x,u.y,1.1),screenDist(u.x,u.y,u.type==="hero"||u.type==="boss"?3.4:2.3));
   if(d<r)candidates.push({kind:"unit",obj:u,score:d/r-(u.team==="player"?0.04:0)});});
 G.nodes.forEach(n=>{if(n.amount<=0||n.falling)return;
   const big=n.kind==="tree"||n.kind==="palm"||!n.kind;
   const r=big?74:58;
   const d=Math.min(screenDist(n.x,n.y,0.8),screenDist(n.x,n.y,big?4.4:1.5));
   const dw=Math.hypot(n.x-wx,n.y-wy);
   if(d<r||dw<(big?68:52))candidates.push({kind:"node",obj:n,score:Math.min(d/r,dw/(big?68:52))-0.24});});
 decorRes.forEach(e=>{
   if(e.state!=="up")return;
   if(e.meshes&&e.meshes[0]&&e.meshes[0].idx>=e.meshes[0].mesh.count)return;
   const big=e.kind==="tree"||e.kind==="palm";
   const r=big?72:56;
   const d=Math.min(screenDist(e.x,e.y,0.8),screenDist(e.x,e.y,big?4.2:1.2));
   const dw=Math.hypot(e.x-wx,e.y-wy);
   if(d<r||dw<(big?64:50))candidates.push({kind:"decor",obj:e,score:Math.min(d/r,dw/(big?64:50))-0.24});});
 G.buildings.forEach(b=>{
   const r=Math.max(52,b.r*G.zoom*0.95);
   const d=Math.min(screenDist(b.x,b.y,0.8),screenDist(b.x,b.y,3.2));
   const dw=Math.hypot(b.x-wx,b.y-wy);
   if(d<r||dw<b.r+14)candidates.push({kind:"building",obj:b,score:Math.min(d/r,dw/(b.r+14))+0.12});});
 candidates.sort((a,b)=>a.score-b.score);
 return candidates[0]||null;
}
function handleTap(sx,sy,isRight,shift){
 const wp=screenToWorld(sx,sy),wx=wp.x,wy=wp.y;
 if(G.buildMode){placeBuilding(G.buildMode,wx,wy);return;}
 const pick=pickAt(sx,sy,wx,wy);
 const units=selectedUnits();
 /* destination au sol, repoussée hors des bâtiments pour que
    cliquer près d'une maison déplace quand même les unités */
 const moveTo=(x,y)=>{
   let mx=x,my=y;
   const b=G.buildings.find(bb=>bb.team==="player"&&Math.hypot(bb.x-mx,bb.y-my)<bb.r+16);
   if(b){
     let dx=mx-b.x,dy=my-b.y;
     if(Math.hypot(dx,dy)<1){const c=units[0]||{x:b.x-1,y:b.y};dx=c.x-b.x;dy=c.y-b.y;}
     const dd=Math.hypot(dx,dy)||1;
     mx=b.x+dx/dd*(b.r+26);my=b.y+dy/dd*(b.r+26);
   }
   orderMove(units,mx,my);
 };
 /* clic sur une ressource : villageois sélectionnés, sinon le libre le plus proche */
 const gatherOrMove=node=>gatherSmart(node,units);
 const openBuilding=b=>{G.panelClosed=false;G.selected=[];G.selNode=null;G.selBuilding=b.id;
   refreshSelectionPanel();refreshHeroPanel();sClick();};
 const farmTap=b=>{
   const now=Date.now(),last=handleTap._lastB||{};
   handleTap._lastB={id:b.id,t:now};
   if(last.id===b.id&&now-last.t<550){openBuilding(b);return;}
   gatherOrMove(farmNode(b));
 };
 if(G.attackMode){
   G.attackMode=false;
   if(pick&&(pick.kind==="unit"&&pick.obj.team!=="player"||pick.kind==="building"&&pick.obj.team==="enemy"))
     orderAttack(units.length?units:G.units.filter(u=>u.team==="player"&&!u.dead&&(isTroop(u)||u.type==="hero")),pick.obj,pick.kind);
   else if(units.length)moveTo(wx,wy);
   refreshSelectionPanel();return;
 }
 if(units.length){
   if(pick&&pick.kind==="unit"&&pick.obj.team==="player"&&!isRight){
     if(shift){
       if(!G.selected.includes(pick.obj.id))selectUnits([...G.selected,pick.obj.id]);
       sClick();return;
     }
     if(G.selected.includes(pick.obj.id)&&units.length===1){
       toast("⭐ "+pick.obj.name+" sélectionné — touche le sol pour le faire marcher, glisse pour déplacer la carte.",2800);
       sClick();return;
     }
     selectUnits([pick.obj.id]);sClick();return;
   }
   if(pick&&pick.kind==="node"){gatherOrMove(pick.obj);return;}
   if(pick&&pick.kind==="decor"){gatherOrMove(decorToNode(pick.obj));return;}
   if(pick&&pick.kind==="building"&&pick.obj.type==="farm"&&pick.obj.team==="player"&&pick.obj.built>=1&&!isRight){
     farmTap(pick.obj);return;}
   if(pick&&((pick.kind==="unit"&&pick.obj.team!=="player")||(pick.kind==="building"&&pick.obj.team==="enemy"))){
     orderAttack(units,pick.obj,pick.kind);return;}
   if(pick&&pick.kind==="building"&&pick.obj.team==="player"&&!isRight){
     if(pick.obj.type==="barracks"){openBuilding(pick.obj);return;}
     /* 1er toucher = marcher jusque-là ; double-toucher = ouvrir le bâtiment */
     const now=Date.now(),last=handleTap._lastB||{};
     handleTap._lastB={id:pick.obj.id,t:now};
     if(last.id===pick.obj.id&&now-last.t<550){
       G.panelClosed=false;G.selected=[];G.selNode=null;G.selBuilding=pick.obj.id;
       refreshSelectionPanel();refreshHeroPanel();sClick();return;
     }
     moveTo(wx,wy);
     if(now-(handleTap._hintT||0)>12000){
       handleTap._hintT=now;
       setTimeout(()=>toast("🏛 Astuce : double-touche un bâtiment pour l'ouvrir (former des unités, réparer…).",3400),80);
     }
     return;
   }
   moveTo(wx,wy);return;
 }
 /* aucune unité sélectionnée : on sélectionne ce qu'on touche */
 if(pick&&pick.kind==="unit"&&pick.obj.team==="player"){selectUnits([pick.obj.id]);sClick();return;}
 if(pick&&pick.kind==="node"){gatherOrMove(pick.obj);return;}
 if(pick&&pick.kind==="decor"){gatherOrMove(decorToNode(pick.obj));return;}
 if(pick&&pick.kind==="building"&&pick.obj.type==="farm"&&pick.obj.team==="player"&&pick.obj.built>=1){
   farmTap(pick.obj);return;}
 if(pick&&pick.kind==="building"){
   G.panelClosed=false;G.selected=[];G.selBuilding=pick.obj.id;G.selNode=null;
   refreshSelectionPanel();refreshHeroPanel();sClick();return;}
 if(pick&&pick.kind==="unit"){ // ennemi / monstre : un clic = l'armée attaque, zéro fenêtre
   const army=armyUnits();
   if(army.length){G.selected=army.map(u=>u.id);G.selBuilding=null;G.selNode=null;
     G.panelClosed=true;$("bottom").style.display="none";refreshHeroPanel();
     orderAttack(army,pick.obj,"unit");
     floater(pick.obj.x,pick.obj.y-64,"⚔️ À l'attaque !","#ffb3a0");}
   else toast("Aucun héros ni soldat en vie pour attaquer !");
   return;
 }
 G.selected=[];G.selBuilding=null;G.selNode=null;refreshSelectionPanel();refreshHeroPanel();
}

/* ================= SAUVEGARDE (code exportable) ================= */
function serialize(){
 if(!G)return "";
 const slim=o=>{const c={...o};return c;};
 G.score=computeScore();
 return btoa(unescape(encodeURIComponent(JSON.stringify({
   v:2,uid:_uid,res:G.res,time:G.time,mission:G.mission,stats:G.stats,recruited:G.recruited,
   waveNum:G.waveNum,waveTimer:G.waveTimer,freePlay:G.freePlay,cam:G.cam,zoom:G.zoom,
   age:G.age,tech:G.tech,stars:G.stars,endless:G.endless,endlessWave:G.endlessWave,bestWave:G.bestWave,
   prestige:G.prestige,quests:G.quests,questsDone:G.questsDone,score:G.score,season:G.season,zones:G.zones,arenaTrophies:G.arenaTrophies||0,dungeonLvl:G.dungeonLvl||1,battleStars:G.battleStars||[],bossBeaten:!!G.bossBeaten,
   clan:G.clan,clanWar:G.clanWar,rivals:G.rivals,chat:G.chat||[],
   units:G.units.map(slim),buildings:G.buildings.map(slim),nodes:G.nodes.map(slim)
 }))));
}
function deserialize(code){
 try{
   const data=JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
   if(data.v!==1&&data.v!==2)throw new Error("version");
   if(typeof clearEntityMeshes==="function")clearEntityMeshes();
   _uid=data.uid||1000; G=newState(); G.started=true;
   Object.assign(G,{res:data.res,time:data.time,mission:data.mission,stats:Object.assign(G.stats,data.stats),recruited:data.recruited||0,
     waveNum:data.waveNum||0,waveTimer:data.waveTimer||300,freePlay:!!data.freePlay,cam:data.cam,zoom:data.zoom||0.8,
     age:data.age||0,tech:data.tech||{atk:0,gather:0,wall:0},stars:data.stars||[],
     endless:!!data.endless,endlessWave:data.endlessWave||0,bestWave:data.bestWave||0,
     prestige:data.prestige||0,quests:data.quests||[],questsDone:data.questsDone||0,score:data.score||0,
     season:data.season||0,zones:data.zones||G.zones,arenaTrophies:data.arenaTrophies||0,dungeonLvl:data.dungeonLvl||1,battleStars:data.battleStars||[],bossBeaten:!!data.bossBeaten,clan:data.clan||null,clanWar:data.clanWar||null,rivals:data.rivals||null,chat:data.chat||G.chat,
     units:data.units,buildings:data.buildings,nodes:data.nodes});
   if(G.res.stone==null)G.res.stone=200;
   heroesOwned().forEach(h=>{if(!h.equip)h.equip={weapon:0,armor:0,amulet:0};});
   G.nodes=G.nodes.filter(n=>n.amount>0||n.kind==="farm");
   G.nodes.forEach(n=>{if(n.decorIdx!=null&&decorRes[n.decorIdx]){
     const e=decorRes[n.decorIdx];e.state="taken";e.nodeId=n.id;hideDecor(e);}});
   showGameUI();updateHUD();heroPanelSig="";refreshHeroPanel();refreshSelectionPanel();updatePendingBadge();
   toast("📂 Partie chargée ! Bon retour dans DISTRICT TROPICAL EMPIRE 👑"+(G.endless?" ♾ Empire Infini actif, record "+G.bestWave+" vagues !":""));
   return true;
 }catch(e){toast("❌ Code de sauvegarde invalide.");return false;}
}
function openSave(){
 if(G&&G.started)$("savecode").value=serialize();
 openWin("savewrap");
}

/* ================= BOUTONS ================= */
function togglePause(){if(!G)return;G.paused=!G.paused;$("btn-pause").textContent=G.paused?"▶ Reprendre":"⏸ Pause";$("btn-pause").title=G.paused?"Reprendre (Espace)":"Pause (Espace)";sClick();}
$("btn-pause").onclick=togglePause;
$("btn-speed").onclick=()=>{G.speed=G.speed===1?2:G.speed===2?3:1;$("btn-speed").textContent="▶▶ Vitesse ×"+G.speed;sClick();};
$("btn-sound").onclick=()=>{G.muted=!G.muted;$("btn-sound").textContent=G.muted?"🔇 Muet":"🔊 Son";if(!G.muted)sClick();};
$("btn-quality").onclick=()=>{
  const order=["auto","eco","normal","beau"];
  qualityMode=order[(order.indexOf(qualityMode)+1)%4];
  if(qualityMode==="eco")qualityLevel=0;else if(qualityMode==="normal")qualityLevel=1;else if(qualityMode==="beau")qualityLevel=2;
  applyQuality();sClick();
  toast("⚙ Qualité 3D : "+(qualityMode==="auto"?"Automatique selon la fluidité de ton appareil":""+QNAME[qualityLevel])+" — Éco = très léger pour téléphones modestes, Beau = ombres et détails au maximum.",4500);
};
$("btn-save").onclick=()=>{sClick();openSave();};
$("btn-restart").onclick=()=>{
 openDialogueNow({defaultChoice:1,face:"👑",name:"DISTRICT TROPICAL EMPIRE",sub:"Nouvelle partie",
  text:"Recommencer une nouvelle partie ? Ta partie actuelle sera perdue (pense à la sauver avec le bouton 💾 Sauver).",
  choices:[{label:"↺ Oui, recommencer",fn:()=>{G.started=false;hideGameUI();$("startscreen").classList.remove("hidden");}},
           {label:"🌴 Non, je continue",fn:()=>{}}]});
};
$("g-build").onclick=()=>{sClick();showBuildMenu();};
$("g-age").onclick=()=>{sClick();advanceAge();};
$("g-alarm").onclick=()=>recallVillagers();
$("g-campaign").onclick=()=>{sClick();renderCampaign();openWin("campaignwrap");};
$("campaign-close").onclick=()=>closeWin("campaignwrap");
$("btn-campaign-start").onclick=()=>{sClick();renderCampaign();openWin("campaignwrap");};
$("g-endless").onclick=()=>{sClick();renderEndless();openWin("endlesswrap");};
$("g-clan").onclick=()=>{sClick();renderClan();openWin("clanwrap");};
$("g-shop").onclick=()=>{sClick();window.open("https://www.xn--dtcration-dtc-ehb.fr/vos-2-packs","_blank","noopener");};
$("clan-close").onclick=()=>closeWin("clanwrap");
$("endless-close").onclick=()=>closeWin("endlesswrap");
$("endless-start").onclick=()=>{closeWin("endlesswrap");startEndless(false);};
$("cine-next").onclick=()=>{sClick();cineIdx++;if(cineIdx>=cineSlides.length)endCinematic();else showCineSlide();};
$("cine-skip").onclick=()=>{sClick();endCinematic();};
$("cine").addEventListener("click",e=>{if(e.target.id==="cine"||e.target.id==="cine-img"||e.target.id==="cine-shade"){
  cineIdx++;if(cineIdx>=cineSlides.length)endCinematic();else showCineSlide();}});
$("pendingbtn").onclick=()=>openPending();
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>{sClick();closeWin(b.dataset.close);});
document.querySelectorAll(".modalwrap").forEach(w=>w.addEventListener("pointerdown",e=>{
 if(e.target===w)closeWin(w.id);}));
$("end-close").onclick=()=>{sClick();$("endscreen").classList.add("hidden");};
$("army-plus").onclick=()=>{
 if(!G||!G.started){toast("🏰 Choisis ton héros puis touche JOUER pour gouverner ta ville fortifiée !");return;}
 sClick();
 const b=G.buildings.find(x=>x.type==="barracks"&&x.team==="player"&&x.built>=1);
 if(b){G.panelClosed=false;G.selected=[];G.selNode=null;G.selBuilding=b.id;
   G.cam.x=b.x;G.cam.y=b.y;refreshSelectionPanel();refreshHeroPanel();}
 else{toast("⚔️ Pas encore de caserne : construis-la ici !");showBuildMenu();}
};
$("g-villagers").onclick=()=>selectAll("villager");
$("g-army").onclick=()=>selectArmy();
$("g-play").onclick=()=>{
 const h=selectedUnits().find(u=>u.type==="hero"&&!u.dead&&u.powerCd<=0)
   ||heroesOwned().find(u=>!u.dead&&u.powerCd<=0);
 if(h){usePower(h);return;}
 const army=G.units.filter(u=>u.team==="player"&&!u.dead&&(isTroop(u)||u.type==="hero"));
 if(army.length){selectUnits(army.map(u=>u.id));G.attackMode=true;
   toast("⚔️ JOUER : touche l'ennemi, le monstre ou le camp à attaquer !");}
 sClick();
};
document.querySelectorAll(".resplus").forEach(btn=>{
 btn.onclick=()=>{
   const type=btn.dataset.res;sClick();
   if(type==="pop"){showBuildMenu();toast("🏠 Construis une maison pour augmenter ta population !");return;}
   const vills=G.units.filter(u=>u.type==="villager"&&!u.dead);
   const node=nearestResourceNode(type,{x:G.cam.x,y:G.cam.y});
   if(vills.length&&node){selectUnits(vills.map(u=>u.id));orderGather(vills,node);
     G.cam.x=node.x;G.cam.y=node.y;}
   else toast("Aucun villageois ou plus de ressource de ce type sur l'île !");
 };
});
$("quest-go").onclick=()=>{
 if(!G)return;
 if(pendingCount()){openPending();return;}
 sClick();
 const th=G.buildings.find(b=>b.type==="townhall");
 let tx=th?th.x:520,ty=th?th.y:1070;
 if(!G.freePlay&&G.mission<MISSIONS.length){
   if(G.mission===0){const n=G.nodes.filter(n=>n.type==="food"&&n.amount>0)
     .sort((a,b)=>Math.hypot(a.x-520,a.y-1070)-Math.hypot(b.x-520,b.y-1070))[0];
     if(n){tx=n.x;ty=n.y;gatherSmart(n,selectedUnits());}}
   else if(G.mission===2){const m=G.units.filter(u=>u.team==="neutral"&&!u.dead)
     .sort((a,b)=>Math.hypot(a.x-520,a.y-1070)-Math.hypot(b.x-520,b.y-1070))[0];
     if(m){tx=m.x;ty=m.y;}}
   else if(G.mission===5){tx=1350;ty=300;}
   else if(G.mission===7){tx=2080;ty=430;}
 }else{const h=heroesOwned()[0];if(h){tx=h.x;ty=h.y;}}
 G.cam.x=tx;G.cam.y=ty;
 toast("🧰 Quête : à toi de jouer, chef du District !");
};
$("g-ranking").onclick=()=>{sClick();renderClan();openWin("clanwrap");
 setTimeout(()=>{const d=document.querySelector("#clanwrap .dialog");if(d)d.scrollTop=d.scrollHeight;},60);};
$("g-attack").onclick=()=>openBattleHub();
$("g-camera").onclick=()=>{
 camMode=!camMode;
 $("g-camera").textContent=camMode?"⬚ Cadre de sélection : oui":"⬚ Cadre de sélection : non";
 toast(camMode?"⬚ Cadre de sélection activé : glisse sur la carte pour entourer tes unités. (Maj+glisser marche aussi.)"
   :"👆 Mode normal : glisse sur la carte pour la déplacer, touche le sol pour donner un ordre.",4200);
 sClick();
};
$("g-zoomin").onclick=()=>{if(!G)return;G.zoom=clamp(G.zoom*1.2,0.3,2.2);sClick();};
$("g-zoomout").onclick=()=>{if(!G)return;G.zoom=clamp(G.zoom*0.83,0.3,2.2);sClick();};
$("g-rotl").onclick=()=>{camYawTarget+=Math.PI/6;sClick();};
$("g-rotr").onclick=()=>{camYawTarget-=Math.PI/6;sClick();};
$("mission-toggle").onclick=()=>{setMissionCollapsed(!$("questwrap").classList.contains("collapsed"));sClick();};
$("sel-close").onclick=()=>{if(!G)return;G.panelClosed=true;G.selected=[];G.selBuilding=null;G.selNode=null;G.buildMode=null;G.attackMode=false;
  refreshSelectionPanel();refreshHeroPanel();sClick();};
$("g-heroes").onclick=()=>{const open=$("heroes").classList.toggle("open");
  $("g-heroes").classList.toggle("on",open);$("g-heroes").setAttribute("aria-expanded",open?"true":"false");
  if(open){closeMoreTray();refreshHeroPanel();}sClick();};
$("g-more").onclick=()=>{const open=$("moretray").classList.toggle("open");
  $("g-more").classList.toggle("on",open);$("g-more").setAttribute("aria-expanded",open?"true":"false");
  if(open){closeHeroStrip();closeSettingsTray();}sClick();};
$("btn-settings").onclick=()=>{const open=$("settingstray").classList.toggle("open");
  $("btn-settings").classList.toggle("on",open);if(open)closeMoreTray();sClick();};
$("btn-fullscreen").onclick=async()=>{sClick();
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch(e){toast("⛶ Plein écran non disponible ici : utilise le plein écran de ton navigateur.",4000);}
};
["g-attack","g-age","g-alarm","g-endless","g-shop"].forEach(id=>{
  const el=$(id),old=el.onclick;
  el.onclick=e=>{closeMoreTray();if(old)old(e);};
});
$("save-close").onclick=()=>closeWin("savewrap");
$("save-copy").onclick=async()=>{const ta=$("savecode");ta.select();
  try{await navigator.clipboard.writeText(ta.value);toast("📋 Code de sauvegarde copié ! Garde-le précieusement.");}
  catch(e){document.execCommand("copy");toast("📋 Code copié !");}};
$("save-download").onclick=()=>{
 const blob=new Blob([$("savecode").value],{type:"text/plain"});
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="district-tropical-empire-sauvegarde.txt";a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast("⬇ Sauvegarde téléchargée.");};
$("save-load").onclick=()=>{if(deserialize($("savecode").value))closeWin("savewrap");};
$("btn-import-start").onclick=()=>{$("savecode").value="";openWin("savewrap");};
$("end-continue").onclick=()=>{G.freePlay=true;G.ended=false;$("endscreen").classList.add("hidden");
  startEndless(true);updateHUD();};
$("end-restart").onclick=()=>{$("endscreen").classList.add("hidden");$("end-continue").style.display="";
  G.started=false;hideGameUI();$("startscreen").classList.remove("hidden");};


/* ================= NAVIGATION VILLE / MONDE / HÉROS / CLAN / BOUTIQUE ================= */
function setNavActive(name){
 ["ville","monde","heros","clan","boutique"].forEach(n=>{
   const b=$("nav-"+n); if(b)b.classList.toggle("on",n===name);});
}
/* ----- carte du monde plein écran + territoire de tribu ----- */
let worldMode="world";
let worldView={x:0,y:0,w:0,h:0,scale:1,zoom:1,centerX:760,centerY:900};
const worldLayers={territory:true,explorer:true,resources:true,markers:true,rune:true};
const WORLD_RIVAL_POS=[
 {tag:"VOL",x:1510,y:560},{tag:"CRO",x:1120,y:1120},{tag:"OR",x:1320,y:760},
 {tag:"MAR",x:1760,y:1040},{tag:"BAT",x:430,y:520}
];
function setWorldCoords(x,y){
 const el=$("coords-txt");
 if(el)el.innerHTML="#DT&nbsp; X : "+Math.round(clamp(x,0,WORLD.w))+"&nbsp; Y : "+Math.round(clamp(y,0,WORLD.h));
}
function applyWorldView(){
 const canvas=$("worldcanvas");
 if(!canvas)return;
 const vw=innerWidth,vh=innerHeight;
 worldView.w=Math.max(vw*1.25,vh*1.45)*worldView.zoom;
 worldView.h=worldView.w*2/3;
 worldView.scale=worldView.w/WORLD.w;
 worldView.x=worldView.w<=vw?(vw-worldView.w)/2:clamp(worldView.x,vw-worldView.w,0);
 worldView.y=worldView.h<=vh?(vh-worldView.h)/2:clamp(worldView.y,vh-worldView.h,0);
 canvas.style.width=worldView.w+"px";canvas.style.height=worldView.h+"px";
 canvas.style.left=worldView.x+"px";canvas.style.top=worldView.y+"px";
 canvas.style.transform="none";
 worldView.centerX=(vw/2-worldView.x)/worldView.scale;
 worldView.centerY=(vh/2-worldView.y)/worldView.scale;
 setWorldCoords(worldView.centerX,worldView.centerY);
}
function centerWorld(x,y){
 worldView.centerX=x;worldView.centerY=y;
 const w=Math.max(innerWidth*1.25,innerHeight*1.45)*worldView.zoom;
 const scale=w/WORLD.w;
 worldView.x=innerWidth/2-x*scale;
 worldView.y=innerHeight/2-y*scale;
 applyWorldView();
}
function zoomWorld(factor,clientX,clientY){
 const cx=clientX==null?innerWidth/2:clientX,cy=clientY==null?innerHeight/2:clientY;
 const oldScale=worldView.scale||1;
 const wx=(cx-worldView.x)/oldScale,wy=(cy-worldView.y)/oldScale;
 worldView.zoom=clamp(worldView.zoom*factor,0.72,1.85);
 const w=Math.max(innerWidth*1.25,innerHeight*1.45)*worldView.zoom;
 const scale=w/WORLD.w;
 worldView.x=cx-wx*scale;worldView.y=cy-wy*scale;
 applyWorldView();
}
function openWorld(mode){
 worldMode=mode==="territory"?"territory":"world";
 document.body.classList.add("world-mode");
 document.body.classList.toggle("territory-mode",worldMode==="territory");
 openWin("worldwrap");
 setNavActive("monde");
 if(innerWidth<700)worldView.zoom=1.02;
 renderWorldMap();
 centerWorld(worldMode==="territory"?720:640,worldMode==="territory"?900:960);
 const b=$("world-territory");
 if(b)b.textContent=worldMode==="territory"?"Carte du monde":"Territoire du clan";
 const dia=$("dia-monde");if(dia)dia.classList.add("on");
}
function closeWorld(announce){
 const wrap=$("worldwrap");
 if(wrap)wrap.classList.remove("open");
 document.body.classList.remove("world-mode","territory-mode");
 const dia=$("dia-monde");if(dia)dia.classList.remove("on");
 if(announce)setNavActive("ville");
}
function worldCityData(){
 ensureRivals();
 const heroLevel=G?Math.max(1,...heroesOwned().map(h=>h.level),1):1;
 const clanTag=G&&G.clan?G.clan.name.replace(/[^A-Za-zÀ-ÿ]/g,"").slice(0,3).toUpperCase()||"DT":"DT";
 const cities=[{tag:clanTag,name:"DT Création",x:640,y:960,level:heroLevel,own:true,kind:"city"}];
 G.rivals.forEach((r,i)=>{
   const pos=WORLD_RIVAL_POS[i%WORLD_RIVAL_POS.length];
   cities.push({tag:pos.tag,name:r.name,x:pos.x,y:pos.y,level:r.level*3,kind:"city",rival:r.name});
 });
 cities.push({tag:"PIR",name:"Camp Pirate",x:2080,y:450,level:10,kind:"city",pirate:true});
 return cities;
}
function worldTerrainSVG(){
 let seed=731;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
 let patches="";
 for(let i=0;i<150;i++){
   const x=rnd()*2400,y=rnd()*1600,rx=55+rnd()*190,ry=28+rnd()*95;
   const cols=["#86b85e","#67984a","#93c46a","#5d8a44","#a8c46a"];
   patches+='<ellipse cx="'+x.toFixed(0)+'" cy="'+y.toFixed(0)+'" rx="'+rx.toFixed(0)+'" ry="'+ry.toFixed(0)
     +'" fill="'+cols[i%cols.length]+'" opacity="'+(0.16+rnd()*0.2).toFixed(2)+'"/>';
 }
 for(let i=0;i<42;i++){
   const x=900+rnd()*1450,y=rnd()*1600;
   patches+='<ellipse cx="'+x.toFixed(0)+'" cy="'+y.toFixed(0)+'" rx="'+(45+rnd()*130).toFixed(0)
     +'" ry="'+(24+rnd()*70).toFixed(0)+'" fill="#c2a878" opacity="'+(0.10+rnd()*0.16).toFixed(2)+'"/>';
 }
 let trees="";
 for(let x=320;x<=920;x+=92)for(let y=710;y<=1360;y+=96){
   const tx=x+((x*y)%37)-18,ty=y+((x+y)%29)-14;
   if(Math.hypot(tx-640,ty-960)<185||Math.hypot(tx-918,ty-712)<120)continue;
   trees+='<g transform="translate('+tx+' '+ty+')"><path d="M0-34 L20 8 H7 L22 34 H-22 L-7 8 H-20Z" fill="#2e7fc2" opacity="0.92"/><rect x="-3" y="32" width="6" height="14" fill="#315a7d"/></g>';
 }
 return '<svg viewBox="0 0 2400 1600" preserveAspectRatio="none" aria-hidden="true">'
  +'<rect width="2400" height="1600" fill="#77a854"/>'+patches
  +'<path d="M1320 120 Q1270 480 1300 800 Q1330 1120 1310 1500" fill="none" stroke="#4db8d8" stroke-width="38" stroke-linecap="round" opacity="0.82"/>'
  +'<path d="M560 1060 Q1120 780 2040 470" fill="none" stroke="#c9a86a" stroke-width="20" stroke-dasharray="42 26" stroke-linecap="round" opacity="0.75"/>'
  +'<path d="M560 1100 Q1120 1280 1850 1180" fill="none" stroke="#c9a86a" stroke-width="20" stroke-dasharray="42 26" stroke-linecap="round" opacity="0.75"/>'
  +'<g class="layer-territory">'
  +'<path class="territory-fill" d="M650 180 H1450 V420 H1250 V620 H760 V500 H520 V320 H650Z" fill="#e8a13c" stroke="#d98a2b" stroke-width="7"/>'
  +'<path class="territory-fill" d="M1650 180 H2260 V650 H1980 V520 H1720 V360 H1650Z" fill="#d95d4d" stroke="#b63a2e" stroke-width="7"/>'
  +'<path class="territory-fill" d="M1050 620 H1500 V760 H1720 V980 H1560 V1240 H1850 V1430 H1050 V1180 H920 V900 H1050Z" fill="#4d9fd8" stroke="#2b7fc2" stroke-width="7"/>'
  +'<path class="territory-fill" d="M250 650 H760 V760 H920 V980 H820 V1240 H980 V1430 H300 V1240 H210 V900 H330 V760 H250Z" fill="#9a5fd0" stroke="#7a3fb8" stroke-width="8"/>'
  +'<g class="territory-decor">'+trees+'</g>'
  +'</g>'
  +'<path d="M1780 330 L1930 110 L2080 330Z" fill="#6e625a" opacity="0.9"/><path d="M1885 185 L1930 110 L1975 185 Q1930 160 1885 185Z" fill="#e05a2b"/>'
  +'</svg>';
}
function renderWorldMap(){
 const canvas=$("worldcanvas"); if(!canvas||!G)return;
 const pinStyle=(x,y)=>'style="left:'+(x/WORLD.w*100)+'%;top:'+(y/WORLD.h*100)+'%"';
 const pickSvg='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 31c8-13 20-20 34-21-3 5-8 8-14 10l8 8-5 5-8-8c-2 6-5 11-10 14 1-3 0-6-5-8z" fill="currentColor"/></svg>';
 let html=worldTerrainSVG();

 /* villes avec plaque [Clan]Nom + niveau */
 worldCityData().forEach(c=>{
   html+='<button type="button" class="world-pin city-pin layer-explorer'+(c.own?" own":"")+'" '+pinStyle(c.x,c.y)
     +' data-kind="city" data-x="'+c.x+'" data-y="'+c.y+'" data-own="'+(c.own?1:0)+'" data-pirate="'+(c.pirate?1:0)
     +'" data-name="'+escHtml(c.name)+'" title="['+escHtml(c.tag)+'] '+escHtml(c.name)+' — niveau '+c.level+'">'
     +'<span class="city-cluster"><i></i><i></i><i></i><i></i></span>'
     +'<span class="city-name"><span class="clan-tag">['+escHtml(c.tag)+']</span> '+escHtml(c.name)+'</span>'
     +'<span class="city-level">Niv. '+c.level+'</span></button>';
 });

 /* nœuds de ressources réels : icône bleue pioche + niveau */
 const resourcePins=[];
 G.nodes.filter(n=>n.amount>0).slice(0,22).forEach(n=>resourcePins.push({x:n.x,y:n.y,type:n.type,amount:n.amount,nodeId:n.id}));
 if(resourcePins.length<14&&typeof decorRes!=="undefined"){
   decorRes.filter((e,i)=>e.state==="up"&&i%37===0).slice(0,12).forEach(e=>
     resourcePins.push({x:e.x,y:e.y,type:e.type,amount:e.amount,decorIdx:decorRes.indexOf(e)}));
 }
 resourcePins.forEach(r=>{
   const level=Math.min(9,({food:5,wood:6,stone:7,gold:8}[r.type]||5)+Math.floor((r.amount||0)/90));
   const pile={food:"🍍",wood:"🌴",stone:"🪨",gold:"🪙"}[r.type]||"⛏️";
   html+='<button type="button" class="world-pin resource-pin layer-resources" '+pinStyle(r.x,r.y)
     +' data-kind="resource" data-x="'+r.x+'" data-y="'+r.y+'" data-node="'+(r.nodeId||"")
     +'" data-decor="'+(r.decorIdx==null?"":r.decorIdx)+'" title="Ressource niveau '+level+' — touche pour récolter">'
     +'<span class="resource-pile">'+pile+'</span><span class="pick-badge">'+pickSvg+'</span>'
     +'<span class="resource-level">'+level+'</span></button>';
 });

 /* groupes de troupes réels */
 const clusters=[];
 G.units.filter(u=>!u.dead&&(u.team!=="player"||u.type==="soldier"||u.type==="hero")).forEach(u=>{
   const cat=u.team==="player"?"own":u.team;
   let cl=clusters.find(c=>c.cat===cat&&Math.hypot(c.x-u.x,c.y-u.y)<235);
   if(!cl){cl={cat:cat,x:u.x,y:u.y,count:0,unitId:u.id,boss:false};clusters.push(cl);}
   cl.x=(cl.x*cl.count+u.x)/(cl.count+1);cl.y=(cl.y*cl.count+u.y)/(cl.count+1);
   cl.count++;if(u.type==="boss")cl.boss=true;
 });
 clusters.slice(0,12).forEach(cl=>{
   const level=cl.boss?30:Math.min(30,7+cl.count*3);
   html+='<button type="button" class="world-pin troop-pin layer-explorer'+(cl.cat==="own"?" own":"")+'" '
     +pinStyle(cl.x,cl.y)+' data-kind="troop" data-x="'+Math.round(cl.x)+'" data-y="'+Math.round(cl.y)
     +'" data-team="'+cl.cat+'" data-unit="'+cl.unitId+'" title="Groupe de troupes — niveau '+level+'">'
     +'<span class="troop-dots"><i></i><i></i><i></i><i></i><i></i><i></i></span>'
     +'<span class="troop-level">'+level+' · ×'+cl.count+'</span></button>';
 });

 /* zones à conquérir + marqueurs dorés + forts du territoire */
 G.zones.forEach(z=>{
   const clean=z.name.replace(/^[^\wÀ-ÿ]+/,"");
   html+='<button type="button" class="world-pin zone-pin layer-explorer" '+pinStyle(z.x,z.y)
     +' data-kind="zone" data-x="'+z.x+'" data-y="'+z.y+'" data-name="'+escHtml(clean)+'" title="'+escHtml(clean)+'">'
     +'<span class="zone-flag">'+(z.owner?"🏳️":"🚩")+'</span><span class="zone-name">'+escHtml(clean)
     +(z.owner?" ✓":"")+'</span></button>';
   html+='<button type="button" class="world-pin marker-pin layer-markers" '+pinStyle(z.x+72,z.y-58)
     +' data-kind="marker" data-x="'+z.x+'" data-y="'+z.y+'" title="Marquage : '+escHtml(clean)+'">★</button>';
 });
 worldCityData().filter(c=>!c.own).forEach(c=>{
   html+='<button type="button" class="world-pin fort-pin layer-markers" '+pinStyle(c.x+86,c.y+54)
     +' data-kind="marker" data-x="'+c.x+'" data-y="'+c.y+'" title="Fort de '+escHtml(c.name)+'">♜</button>';
 });

 /* héros en marche / prêts, comme les portraits épinglés du territoire */
 const activeHeroes=heroesOwned().filter(h=>!h.dead&&h.state!=="idle");
 const heroPins=(activeHeroes.length?activeHeroes:heroesOwned().filter(h=>!h.dead)).slice(0,worldMode==="territory"?3:2);
 heroPins.forEach(h=>{
   const def=heroDef(h.heroId);
   html+='<button type="button" class="world-pin hero-world-pin layer-rune" '+pinStyle(h.x,h.y)
     +' data-kind="hero" data-x="'+Math.round(h.x)+'" data-y="'+Math.round(h.y)+'" data-unit="'+h.id
     +'" title="'+escHtml(def.name)+' — niveau '+h.level+'"><span class="hero-ring"></span>'
     +'<img src="'+def.img+'" alt="Portrait de '+escHtml(def.name)+'"><span>'+escHtml(def.name)+' · '+h.level+'</span></button>';
 });

 canvas.innerHTML=html;
 Object.keys(worldLayers).forEach(layer=>{
   canvas.classList.toggle("hide-"+layer,!worldLayers[layer]);
 });
 const owned=G.zones.filter(z=>z.owner).length;
 $("world-legend").innerHTML="<span>"+(worldMode==="territory"?"Territoire du clan":"Carte du monde")+"</span>"
  +"<span>Zones conquises : "+owned+" / "+G.zones.length+"</span>"
  +"<span>Puissance : "+fmtNum(chiefPower())+"</span>"
  +"<span>Saison "+(G.season+1)+" · Île de la Vibe</span>";
 applyWorldView();
}
function travelToWorldPoint(x,y,label){
 if(!G||!G.started)startGame(chosenHero);
 closeWorld(false);
 G.cam.x=x;G.cam.y=y;setNavActive("ville");
 if(label)toast("🧭 "+label);
}
function worldPinAction(pin){
 if(!pin||!G)return;
 const kind=pin.dataset.kind,x=+pin.dataset.x,y=+pin.dataset.y;
 setWorldCoords(x,y);sClick();
 if(kind==="city"){
   if(pin.dataset.own==="1"){travelToWorldPoint(650,1020,"Ta ville fortifiée du District.");return;}
   const wasPreview=!G.started;
   travelToWorldPoint(x,y,(pin.dataset.pirate==="1"?"Camp Pirate":"Ville de "+pin.dataset.name)
     +" : prépare ton armée avant d'attaquer !");
   if(!wasPreview)G.attackMode=true;
   return;
 }
 if(kind==="resource"){
   if(!G.started)startGame(chosenHero);
   closeWorld(false);G.cam.x=x;G.cam.y=y;setNavActive("ville");
   let node=null;
   if(pin.dataset.node)node=G.nodes.find(n=>n.id===+pin.dataset.node);
   if(!node&&pin.dataset.decor!==""&&typeof decorRes!=="undefined"){
     const e=decorRes[+pin.dataset.decor];
     if(e&&e.state==="up")node=decorToNode(e);
   }
   if(node)gatherSmart(node,selectedUnits());
   else toast("⛏️ Ressource repérée : touche-la sur la carte pour récolter.");
   return;
 }
 if(kind==="troop"){
   const wasPreview=!G.started;
   travelToWorldPoint(x,y,pin.dataset.team==="own"?"Ton armée du District.":"Groupe de troupes repéré !");
   if(!wasPreview&&pin.dataset.team!=="own"){
     const target=unitById(+pin.dataset.unit);
     const army=G.units.filter(u=>u.team==="player"&&!u.dead&&(isTroop(u)||u.type==="hero"));
     if(target&&army.length){selectUnits(army.map(u=>u.id));orderAttack(army,target,"unit");
       toast("⚔️ Ton armée marche sur ce groupe de troupes !");}
   }
   return;
 }
 if(kind==="hero"){
   travelToWorldPoint(x,y,"Héros repéré sur la carte du monde.");
   const h=unitById(+pin.dataset.unit);
   if(h)selectUnits([h.id]);
   return;
 }
 travelToWorldPoint(x,y,pin.dataset.name?pin.dataset.name+" : tiens la zone 10 secondes pour la conquérir.":"Point repéré sur la carte.");
}

function goToWorldPoint(x,y,label){travelToWorldPoint(x,y,label);}
function renderHeroCollection(){
 const box=$("heroes-list"); if(!box)return;
 box.innerHTML='<button id="heroes-battle" style="grid-column:1/-1;font-size:18px;font-weight:900;padding:14px;border-radius:14px">⚔️ RAIDS DU DISTRICT — combats tour par tour (campagne, donjon, arène, boss)</button>';
 const hb=$("heroes-battle"); if(hb)hb.onclick=()=>openBattleHub();
 HEROES.filter(h=>!h.unlockable).forEach(h=>{
   const owned=G?heroesOwned().find(u=>u.heroId===h.id):null;
   const level=owned?owned.level:1, rar=heroRarity(h);
   const b=document.createElement("button");
   b.className="hcollect"+(h.id===chosenHero||(owned&&G.selected.includes(owned.id))?" sel":"");
   b.innerHTML='<span class="hc-lvl">Niv. '+level+'</span>'
     +'<img src="'+h.img+'" alt="Portrait de '+h.name+'">'
     +'<div class="hc-name">'+h.emoji+" "+h.name+'</div>'
     +'<div class="hc-role">'+h.title+'</div>'
     +'<div class="hc-stars">'+rar.stars+" "+rar.label+'</div>'
     +'<div class="hc-stats">⚔ '+fmtNum(heroPower(h,level))+" · ❤️ "+(owned?Math.ceil(owned.hp)+"/"+owned.maxHp:h.hp)+" · 🗡 "+h.dmg+" · "+(h.range>80?"🏹":"🪓")+'</div>'
     +'<div class="hc-skill">✨ <b>'+h.power+'</b><br>'+h.powerDesc+'</div>'
     +'<div class="hc-state">'+(owned?(owned.dead?"💫 Au repos…":owned.powerCd>0?"✨ Pouvoir dans "+Math.ceil(owned.powerCd)+" s":"✨ Pouvoir PRÊT !")
        :(G&&G.started?"🔒 À recruter dans les missions":"⭐ Héros de départ possible"))+'</div>';
   b.onclick=()=>{
     sClick();closeWin("heroeswrap");
     if(G&&G.started&&owned){selectUnits([owned.id]);G.cam.x=owned.x;G.cam.y=owned.y;setNavActive("ville");
       toast("⭐ "+h.name+" sélectionné : touche le sol pour le déplacer, un arbre pour récolter, un ennemi pour attaquer.");}
     else if(!G||!G.started){chosenHero=h.id;renderHeroGrid();setNavActive("heros");
       toast("⭐ "+h.name+" sera ton héros de départ : touche JOUER quand tu es prêt !");}
     else toast("🔒 "+h.name+" rejoindra ton équipe pendant les missions du Chapitre 1.");
   };
   box.appendChild(b);
 });
}
function goCity(){
 sClick();closeWorld(false);setNavActive("ville");
 if(!G||!G.started){toast("🏰 Voici ta ville fortifiée : choisis ton héros puis touche JOUER pour la gouverner !");return;}
 const th=G.buildings.find(b=>b.type==="townhall");
 G.cam.x=650;G.cam.y=1020;
 if(th)toast("🏰 Ville fortifiée du District : construis, récolte et défends tes remparts.");
}
$("nav-ville").onclick=goCity;
$("nav-monde").onclick=()=>{sClick();openWorld("world");};
$("nav-heros").onclick=()=>{sClick();setNavActive("heros");renderHeroCollection();openWin("heroeswrap");};
$("nav-clan").onclick=()=>{sClick();setNavActive("clan");renderClan();openWin("clanwrap");};
$("nav-boutique").onclick=()=>{sClick();setNavActive("boutique");
 window.open("https://www.xn--dtcration-dtc-ehb.fr/vos-2-packs","_blank","noopener");};
$("world-close").onclick=()=>{sClick();goCity();};
$("heroes-close").onclick=()=>{closeWin("heroeswrap");setNavActive(G&&G.started?"ville":"heros");};
$("world-campaign").onclick=()=>{sClick();closeWorld(false);
 renderCampaign();openWin("campaignwrap");};
$("world-territory").onclick=()=>{sClick();openWorld(worldMode==="territory"?"world":"territory");};
$("world-zoom-in").onclick=()=>{sClick();zoomWorld(1.22);};
$("world-zoom-out").onclick=()=>{sClick();zoomWorld(0.82);};
$("coords").onclick=()=>{sClick();centerWorld(640,960);toast("🧭 Ta ville : [DT] DT Création.");};
document.querySelectorAll(".world-filter").forEach(btn=>{
 btn.onclick=()=>{
   const layer=btn.dataset.layer;
   worldLayers[layer]=!worldLayers[layer];
   btn.classList.toggle("on",worldLayers[layer]);
   btn.querySelector("span").textContent=worldLayers[layer]?"✓":"◆";
   const canvas=$("worldcanvas");
   if(canvas)canvas.classList.toggle("hide-"+layer,!worldLayers[layer]);
   sClick();
 };
});
/* exploration de la carte : glisser, molette, clics sur les épingles */
let worldDrag=null,worldMoved=false;
const worldMapEl=$("worldmap");
worldMapEl.addEventListener("pointerdown",e=>{
 worldDrag={x:e.clientX,y:e.clientY,vx:worldView.x,vy:worldView.y};
 worldMoved=false;
 try{worldMapEl.setPointerCapture(e.pointerId);}catch(err){}
});
worldMapEl.addEventListener("pointermove",e=>{
 if(!worldDrag)return;
 const dx=e.clientX-worldDrag.x,dy=e.clientY-worldDrag.y;
 if(Math.hypot(dx,dy)>7)worldMoved=true;
 if(worldMoved){worldView.x=worldDrag.vx+dx;worldView.y=worldDrag.vy+dy;applyWorldView();}
});
worldMapEl.addEventListener("pointerup",()=>{worldDrag=null;setTimeout(()=>{worldMoved=false;},0);});
worldMapEl.addEventListener("pointercancel",()=>{worldDrag=null;worldMoved=false;});
worldMapEl.addEventListener("click",e=>{
 if(worldMoved){e.preventDefault();e.stopPropagation();return;}
 const pin=e.target.closest(".world-pin");
 if(pin)worldPinAction(pin);
},true);
worldMapEl.addEventListener("pointerover",e=>{
 const pin=e.target.closest(".world-pin");
 if(pin)setWorldCoords(+pin.dataset.x,+pin.dataset.y);
});
worldMapEl.addEventListener("wheel",e=>{
 e.preventDefault();zoomWorld(e.deltaY<0?1.12:0.89,e.clientX,e.clientY);
},{passive:false});
addEventListener("resize",()=>{
 if(document.body.classList.contains("world-mode"))centerWorld(worldView.centerX,worldView.centerY);
});

/* boutons losange + Magasin/Événements + tchat */
function needStarted(msg){
 if(G&&G.started)return true;
 toast(msg||"🏰 Choisis ton héros puis touche JOUER pour gouverner ta ville fortifiée !");
 return false;
}
$("dia-ville").onclick=goCity;
$("dia-monde").onclick=()=>{sClick();openWorld(worldMode);};
$("dia-villagers").onclick=()=>{sClick();if(needStarted())selectAll("villager");};
$("dia-army").onclick=()=>{sClick();if(needStarted())selectArmy();};
$("dia-heroes").onclick=()=>{sClick();setNavActive("heros");renderHeroCollection();openWin("heroeswrap");};
$("dia-bag").onclick=()=>{sClick();if(G&&G.started)openSave();else{$("savecode").value="";openWin("savewrap");}};
$("dia-clan").onclick=()=>{sClick();setNavActive("clan");renderClan();openWin("clanwrap");};
$("dia-shield").onclick=()=>{sClick();if(needStarted("🛡️ Tes villageois rejoindront les remparts dès que la partie commencera."))recallVillagers();};
$("dia-menu").onclick=()=>{
 sClick();
 if(G&&G.started)$("g-more").click();
 else{const h=$("howto");if(h)h.open=true;}
};
$("btn-shop-top").onclick=()=>{sClick();setNavActive("boutique");
 window.open("https://www.xn--dtcration-dtc-ehb.fr/vos-2-packs","_blank","noopener");};
$("btn-events-top").onclick=()=>{sClick();closeWorld(false);renderCampaign();openWin("campaignwrap");};
$("chat-open").onclick=()=>{sClick();renderClan();openWin("clanwrap");};
$("chat-form").addEventListener("submit",e=>{
 e.preventDefault();
 const input=$("chat-input"),text=input.value.trim();
 if(!text)return;
 input.value="";sendChat(text);sClick();
});
$("saison").onclick=()=>{if(!G)return;G.season=(G.season+1)%4;G.seasonT=0;sClick();updateHUD();
 toast(SEASONS[G.season].emoji+" "+SEASONS[G.season].name+" — "+SEASONS[G.season].desc,4500);};

/* ================= ÉCRAN TITRE ================= */
function renderHeroGrid(){
 const grid=$("herogrid");grid.innerHTML="";
 const gridOrder={s2f:0,alybaby:1};
 HEROES.filter(h=>!h.unlockable).slice()
  .sort((a,b)=>(gridOrder[a.id]!=null?gridOrder[a.id]:9)-(gridOrder[b.id]!=null?gridOrder[b.id]:9))
  .forEach(h=>{
   const b=document.createElement("button");
   b.className="herocard"+(h.id===chosenHero?" sel":"");
   const rar=heroRarity(h);
   b.innerHTML=portraitSVG(h)+'<div class="hname">'+h.name+(h.id==="alybaby"?' 🆕':'')+'</div>'
     +'<span class="hlvl">Niv. 1</span><span class="hstars">'+rar.stars+'</span>'
     +'<div class="hrole">'+h.title+'</div>'
     +'<div><span class="rarity">'+rar.stars+" "+rar.label+'</span></div><div class="hstats">❤️ '+h.hp+' · ⚔️ '+h.dmg+' · '+(h.range>80?"🏹 distance":"🪓 mêlée")+'</div>'
     +'<div class="hpow">✨ <b>'+h.power+'</b></div>';
   b.onclick=()=>{chosenHero=h.id;sClick();renderHeroGrid();};
   grid.appendChild(b);
 });
 const h=heroDef(chosenHero);
 const rar2=heroRarity(h);
 $("herodetail").innerHTML='<span class="hd-rarity">'+rar2.stars+" "+rar2.label+'</span> <b>'+h.emoji+" "+h.name+"</b> "+h.title
  +'<div class="hd-stats"><span>⭐ Niv. 1</span><span>⚔ Puissance '+fmtNum(heroPower(h,1))+'</span><span>❤️ '+h.hp+'</span><span>🗡 '+h.dmg+'</span><span>'+(h.range>80?"🏹 Distance":"🪓 Mêlée")+'</span></div>'
  +"✨ <b>"+h.power+"</b> — "+h.powerDesc;
}
$("playbtn").onclick=()=>{beep(784,.2,"triangle",.08);startGame(chosenHero);};
renderHeroGrid();
initPreview();

/* ================= BOUCLE ================= */
let lastT=performance.now(),uiT=0,fpsEMA=60,fpsT=0;
function loop(now){
 requestAnimationFrame(loop);
 const rawDt=(now-lastT)/1000;
 let dt=Math.min(0.05,rawDt);lastT=now;
 if(rawDt>0&&rawDt<0.5)fpsEMA=fpsEMA*0.95+(1/rawDt)*0.05;
 fpsT+=rawDt;
 if(qualityMode==="auto"&&fpsT>2.5){fpsT=0;
   if(fpsEMA<42&&qualityLevel>0){qualityLevel--;applyQuality();}
   else if(fpsEMA>57&&qualityLevel<maxAutoQuality){qualityLevel++;applyQuality();}}
 if(G&&!G.started){
   G.units.filter(u=>u.type==="villager"&&!u.dead).forEach(u=>{
     if(u.state==="move"){if(moveToward(u,u.tx,u.ty,dt,3)){u.state="idle";u.wanderT=2+Math.random()*3;}}
     else{u.wanderT-=dt;if(u.wanderT<=0){const a=Math.random()*6.28,r=30+Math.random()*65;
       u.tx=u.homeX+Math.cos(a)*r;u.ty=u.homeY+Math.sin(a)*r;u.state="move";}}
   });
 }
 if(G&&G.started&&!battleOpen){
   update(dt*G.speed);
   uiT+=dt;
   if(uiT>0.3){uiT=0;updateHUD();refreshHeroPanel();
     const units=selectedUnits();
     if(!uiBuildMenu&&$("bottom").style.display!=="none"
       &&(units.some(u=>u.type==="hero")||G.selBuilding)){
       /* ne reconstruire le panneau que si quelque chose a changé :
          sinon les boutons bougent sous le doigt et les clics se perdent */
       const b=G.selBuilding?buildingById(G.selBuilding):null;
       const sig=[G.selBuilding,b?Math.ceil(b.hp/10):0,b?b.queue.join(","):"",b?Math.ceil(b.queueT):0,
         Math.floor(G.res.food),Math.floor(G.res.wood),Math.floor(G.res.gold),troopCount(),
         units.map(u=>Math.ceil(u.hp/10)+":"+Math.ceil(u.powerCd)).join(",")].join("|");
       if(sig!==loop._panelSig){loop._panelSig=sig;refreshSelectionPanel();}
     }}
 }
 if(document.body.classList.contains("world-mode")){
   if(now-(loop._lastWorldDraw||0)<700)return;
   loop._lastWorldDraw=now;
 }
 if(qualityLevel===0&&now-(loop._lastRender||0)<120)return;
 loop._lastRender=now;
 draw();
}
requestAnimationFrame(loop);
window.DT3D={get scene(){return scene;},get camera(){return camera;},get renderer(){return renderer;},screenToWorld,worldToScreen,terrainHeight,get yaw(){return camYaw;},setYaw:v=>{camYawTarget=v;}};

/* ================= RAIDS DU DISTRICT : combats tour par tour =================
   Style premium, avec les héros de Johan : collection, équipe de 4,
   compétences avec recharge, campagne, donjon, arène, boss pirate.
   La ville fortifiée reste le hub (récolte 1 clic, caserne, construction).
   L'écran de combat ne s'ouvre que sur un clic explicite (Attaquer, Campagne…). */
let battleOpen=false,B=null;
const BSKILL={
 s2f:{type:"aoe",mult:1.15,cd:4},djindy:{type:"stun",mult:1.5,cd:4},
 fifi:{type:"stun",mult:2.1,cd:4},koko:{type:"buff",mult:1.2,cd:4},
 momo:{type:"aoe",mult:1.05,cd:3},thaithai:{type:"heal",mult:0.3,cd:4},
 chipi:{type:"aoe",mult:1.25,cd:4},riri:{type:"aoe",mult:1.1,cd:4},
 alybaby:{type:"heal",mult:0.34,cd:4},djindypirate:{type:"aoe",mult:1.35,cd:4}};
const BSTORY=[
 "Chapitre 1 — Les réserves de l'Empire : les crabes géants gardent les ananas du District !",
 "Chapitre 1 — Remparts du village : les pirates testent tes défenses, repousse-les !",
 "Chapitre 1 — Farm la jungle : sangliers et serpents rôdent entre les palmiers…",
 "Chapitre 1 — Les pirates attaquent : la première vague pirate débarque sur la plage !",
 "Chapitre 1 — Le Bourg du District : les pirates veulent ton marché, défends-le !",
 "Chapitre 1 — Le Roi Sanglier : le boss de la jungle fait trembler les récolteurs !",
 "Chapitre 1 — Double vague : la Rébellion pirate envoie ses meilleurs soldats !",
 "Chapitre 1 — Bataille finale : DJ INDY RÄ, le Capitaine Pirate, t'attend en personne !"];
function battleRoster(){
 return HEROES.filter(h=>!h.unlockable||(G&&(G.bossBeaten||heroesOwned().some(u=>u.heroId===h.id))));
}
function heroBattleUnit(id){
 const h=heroDef(id),owned=G?heroesOwned().find(u=>u.heroId===id):null;
 const level=owned?owned.level:1,eq=owned&&owned.equip?owned.equip:{weapon:0,armor:0,amulet:0};
 const maxHp=Math.round(h.hp*3+level*45+eq.armor*90);
 return {key:"h-"+id,heroId:id,name:h.name,img:h.img,emoji:h.emoji,level,side:"ally",
  maxHp,hp:maxHp,atk:Math.round(h.dmg*4+level*6+eq.weapon*22),spd:h.speed,cd:0,stun:0,buff:0,
  skill:BSKILL[id]||{type:"aoe",mult:1.1,cd:4},skillName:h.power};
}
function foeUnit(kind,scale,idx){
 const base={pirate:{name:"Pirate",emoji:"🏴‍☠️",hp:430,atk:52,spd:96},
  crab:{name:"Crabe géant",emoji:"🦀",hp:520,atk:44,spd:74},
  boar:{name:"Sanglier sauvage",emoji:"🐗",hp:560,atk:58,spd:90},
  snake:{name:"Serpent de jungle",emoji:"🐍",hp:400,atk:62,spd:112},
  captain:{name:"Capitaine pirate",emoji:"☠️",hp:980,atk:74,spd:100}}[kind];
 const maxHp=Math.round(base.hp*scale);
 return {key:"f-"+idx+"-"+kind,name:base.name,emoji:base.emoji,img:null,level:Math.max(1,Math.round(scale*3)),
  side:"foe",maxHp,hp:maxHp,atk:Math.round(base.atk*scale),spd:base.spd,cd:2,stun:0,buff:0,
  skill:{type:kind==="captain"?"aoe":"single",mult:1.6,cd:3},skillName:kind==="captain"?"Salve pirate":"Coup vicieux"};
}
function battleFoes(mode,stage){
 if(mode==="campaign"){
   const kinds=[["crab","crab","snake","crab"],["pirate","pirate","crab","pirate"],
     ["boar","snake","boar","crab"],["pirate","pirate","pirate","captain"],
     ["pirate","snake","pirate","captain"],["boar","boar","snake","boar"],
     ["pirate","captain","pirate","pirate"],["pirate","captain","pirate","snake"]][stage];
   const scale=0.72+stage*0.24;
   const foes=kinds.map((k,i)=>foeUnit(k,scale,i));
   if(stage===5){foes[0].name="Roi Sanglier";foes[0].emoji="🐗👑";foes[0].maxHp=foes[0].hp=Math.round(foes[0].maxHp*1.9);foes[0].atk=Math.round(foes[0].atk*1.25);}
   return foes;
 }
 if(mode==="dungeon"){
   const lvl=G.dungeonLvl||1,scale=0.8+lvl*0.22;
   return ["crab","snake","boar","captain"].map((k,i)=>foeUnit(k,scale,i));
 }
 if(mode==="arena"){
   const t=G.arenaTrophies||0,scale=0.95+t*0.004;
   const pool=HEROES.filter(h=>!h.unlockable).slice().sort(()=>Math.random()-0.5).slice(0,4);
   return pool.map((h,i)=>{const u=heroBattleUnit(h.id);
     u.key="f-arena-"+i;u.side="foe";u.name=h.name+" rival";
     u.maxHp=u.hp=Math.round(u.maxHp*scale);u.atk=Math.round(u.atk*scale);return u;});
 }
 /* boss */
 const boss=foeUnit("captain",2.6,0);
 boss.name="DJ INDY RÄ, Capitaine Pirate";boss.img="assets/hero-dj-indy-pirate.jpg";boss.emoji="🏴‍☠️";
 boss.maxHp=boss.hp=2700;boss.atk=92;boss.spd=104;boss.level=12;
 boss.skill={type:"aoe",mult:1.25,cd:3};boss.skillName="RÉBELLION !";
 return [foeUnit("pirate",1.25,1),boss,foeUnit("pirate",1.25,2),foeUnit("captain",1.15,3)];
}
function openBattleHub(){
 if(!G||!G.started){toast("🏰 Choisis ton héros puis touche JOUER, ensuite ⚔️ Attaquer pour les Raids !");return;}
 sClick();
 document.querySelectorAll(".modalwrap.open").forEach(m=>m.classList.remove("open"));
 if(typeof closeWorld==="function")closeWorld(false);
 battleOpen=true;$("battlewrap").classList.add("open");
 B={mode:null,stage:0,phase:"hub",team:[],auto:false,speed:1,busy:false,timer:null};
 $("battle-auto").classList.remove("on");$("battle-speed").textContent="▶ ×1";
 renderBattleHub();
}
function closeBattle(){
 if(B&&B.timer)clearTimeout(B.timer);
 B=null;battleOpen=false;$("battlewrap").classList.remove("open");
 updateHUD();updatePendingBadge();
}
function battleHead(title,sub,story){
 $("battle-title").textContent=title;$("battle-sub").textContent=sub||"";
 $("battle-story").textContent=story||"";
}
function renderBattleHub(){
 B.phase="hub";
 battleHead("⚔️ RAIDS DU DISTRICT","Combats tour par tour · équipe de 4 héros · zéro fenêtre surprise",
  "Choisis ton combat, chef : tes 9 héros t'attendent, portraits, rareté et équipement compris.");
 const stars=(G.battleStars||[]).reduce((a,b)=>a+(b||0),0);
 $("battle-main").innerHTML=
  '<div class="bmode-grid">'
  +'<button class="bmode" data-bmode="campaign"><span class="bm-ic">🗺️</span><b>Campagne</b><span>Chapitre 1 : Rébellion — 8 batailles tour par tour contre pirates et monstres. Étoiles : '+stars+'/24</span></button>'
  +'<button class="bmode" data-bmode="dungeon"><span class="bm-ic">🌴</span><b>Donjon de la Jungle</b><span>Niveau '+(G.dungeonLvl||1)+' — monstres de plus en plus forts, équipement héros à gagner 🎒</span></button>'
  +'<button class="bmode" data-bmode="arena"><span class="bm-ic">🏆</span><b>Arène</b><span>Affronte des équipes rivales en tour par tour. Trophées : '+(G.arenaTrophies||0)+' 🏆</span></button>'
  +'<button class="bmode" data-bmode="boss"><span class="bm-ic">🏴‍☠️</span><b>Boss Pirate</b><span>DJ INDY RÄ, le Capitaine Pirate, et sa garde. Le vaincre le recrute dans ton équipe !</span></button>'
  +'</div><div id="battle-stages"></div>';
 $("battle-actions").innerHTML='<button class="ghost" id="battle-back-city">🏰 Retour à ma ville fortifiée</button>';
 $("battle-back-city").onclick=()=>{sClick();closeBattle();};
 document.querySelectorAll("[data-bmode]").forEach(b=>b.onclick=()=>selectBattleMode(b.dataset.bmode));
}
function selectBattleMode(mode){
 sClick();B.mode=mode;
 if(mode==="campaign"){
   const box=$("battle-stages");
   box.innerHTML='<div class="brow-label ally" style="margin-top:16px">🗺️ CHAPITRE 1 : RÉBELLION — CHOISIS TA BATAILLE</div>'
     +MISSIONS.map((m,i)=>{
       const st=(G.battleStars||[])[i]||0;
       return '<button class="bstage" data-bstage="'+i+'"><span style="font-size:24px">'
         +["🦀","🧱","🐗","🏴‍☠️","🏪","🐗👑","⚔️","☠️"][i]+'</span><span><b>Bataille '+(i+1)+'</b> — '
         +m.title.replace(/^Mission \d+ — /,"")+'<br><span style="font-size:12.5px;color:#d8c9a3">Récompense : 🪙 '+(70+i*35)+' · 🍍 '+(50+i*25)+' · XP héros</span></span>'
         +'<span class="bstars">'+"⭐".repeat(st)+"☆".repeat(3-st)+'</span></button>';}).join("");
   box.querySelectorAll("[data-bstage]").forEach(b=>b.onclick=()=>{B.stage=+b.dataset.bstage;renderBattleTeam();});
   box.scrollIntoView({behavior:"smooth",block:"start"});
   return;
 }
 B.stage=0;renderBattleTeam();
}
function defaultBattleTeam(){
 const owned=heroesOwned().map(u=>u.heroId);
 const ids=[];
 [chosenHero,...owned,...battleRoster().map(h=>h.id)].forEach(id=>{
   if(id&&ids.length<4&&!ids.includes(id)&&battleRoster().some(h=>h.id===id))ids.push(id);});
 return ids;
}
function renderBattleTeam(){
 B.phase="team";
 if(!B.team.length)B.team=defaultBattleTeam();
 const titles={campaign:"🗺️ CAMPAGNE — BATAILLE "+(B.stage+1),dungeon:"🌴 DONJON DE LA JUNGLE — NIV. "+(G.dungeonLvl||1),
  arena:"🏆 ARÈNE DU DISTRICT",boss:"🏴‍☠️ BOSS : DJ INDY RÄ PIRATE"};
 battleHead(titles[B.mode],"Choisis tes 4 héros ("+B.team.length+"/4) puis touche COMBATTRE",
  B.mode==="campaign"?BSTORY[B.stage]
   :B.mode==="boss"?"« Moi, DJ INDY RÄ, capitaine pirate, je tiens le port et les vaisseaux. Viens si tu oses, chef du District ! »"
   :B.mode==="arena"?"Une équipe rivale t'attend dans l'arène. Que le meilleur District gagne !"
   :"Les monstres de la jungle gardent un équipement légendaire…");
 $("battle-main").innerHTML='<div class="broster">'+battleRoster().map(h=>{
   const u=heroBattleUnit(h.id),rar=heroRarity(h),sel=B.team.includes(h.id);
   const owned=heroesOwned().find(x=>x.heroId===h.id);
   return '<button class="bhero'+(sel?" sel":"")+'" data-bhero="'+h.id+'">'
     +'<img src="'+h.img+'" alt="Portrait de '+h.name+'">'
     +'<div class="bh-name">'+h.emoji+" "+h.name+(sel?" ✅":"")+'</div>'
     +'<div class="bh-sub">'+rar.stars+" "+rar.label+" · Niv. "+u.level+"<br>❤️ "+u.maxHp+" · 🗡 "+u.atk+" · ⚡ "+u.spd
     +'<br>✨ '+h.power+(owned&&owned.equip?"<br>🎒 Équipement niv. "+(owned.equip.weapon+owned.equip.armor+owned.equip.amulet):"")
     +'</div></button>';}).join("")+'</div>';
 $("battle-actions").innerHTML=
  '<button class="ghost" id="battle-back-hub">← Modes de combat</button>'
  +'<button id="battle-start"'+(B.team.length?"":" disabled")+'>⚔️ COMBATTRE ('+B.team.length+'/4)</button>';
 $("battle-back-hub").onclick=()=>{sClick();renderBattleHub();};
 $("battle-start").onclick=()=>startBattleFight();
 document.querySelectorAll("[data-bhero]").forEach(b=>b.onclick=()=>{
   sClick();const id=b.dataset.bhero,i=B.team.indexOf(id);
   if(i>=0)B.team.splice(i,1);
   else if(B.team.length<4)B.team.push(id);
   else toast("Équipe pleine : 4 héros maximum, touche un héros sélectionné pour le retirer.");
   renderBattleTeam();
 });
}
function startBattleFight(){
 sClick();
 B.allies=B.team.map(heroBattleUnit);
 B.foes=battleFoes(B.mode,B.stage);
 B.round=1;B.busy=false;B.target=B.foes.findIndex(f=>f.hp>0);
 B.order=[...B.allies,...B.foes].sort((a,b)=>b.spd-a.spd);
 B.turnIdx=0;B.phase="fight";B.log="⚔️ Le combat commence ! Touche un ennemi pour le cibler, puis Attaque ou Compétence.";
 renderBattleFight();
 battleNextTurn();
}
function battleCard(u,idx){
 const pct=Math.max(0,Math.round(u.hp/u.maxHp*100));
 const isTurn=B.order[B.turnIdx]===u&&B.phase==="fight";
 const isTarget=u.side==="foe"&&B.target===idx&&u.hp>0;
 return '<div class="bcard '+(u.side==="foe"?"foe":"ally")+(u.hp<=0?" dead":"")+(isTurn?" turn":"")+(isTarget?" target":"")+'"'
  +' id="bcard-'+u.key+'"'+(u.side==="foe"?' data-btarget="'+idx+'" role="button" aria-label="Cibler '+u.name+'"':"")+'>'
  +(u.img?'<img src="'+u.img+'" alt="'+u.name+'">':'<div class="bemoji">'+u.emoji+'</div>')
  +'<div class="bc-name">'+u.name+'</div>'
  +'<div class="bc-sub">Niv. '+u.level+" · 🗡 "+u.atk+" · ⚡ "+u.spd+'</div>'
  +'<div class="bhp"><i style="width:'+pct+'%"></i><span>'+Math.max(0,Math.ceil(u.hp))+" / "+u.maxHp+'</span></div>'
  +'<div class="bstatus">'+(u.hp<=0?"💀 K.O.":u.stun>0?"💫 Étourdi":u.buff>0?"🔥 Attaque +30%":u.cd>0&&u.side==="ally"?"✨ Compétence dans "+u.cd:"")+'</div>'
  +'</div>';
}
function renderBattleFight(){
 const titles={campaign:"🗺️ BATAILLE "+(B.stage+1)+" — MANCHE "+B.round,dungeon:"🌴 DONJON NIV. "+(G.dungeonLvl||1)+" — MANCHE "+B.round,
  arena:"🏆 ARÈNE — MANCHE "+B.round,boss:"🏴‍☠️ DJ INDY RÄ PIRATE — MANCHE "+B.round};
 battleHead(titles[B.mode],"Tour par tour · touche un ennemi pour le cibler",
  B.mode==="campaign"?BSTORY[B.stage]:"");
 $("battle-main").innerHTML=
  '<div class="brow-label">🏴‍☠️ ENNEMIS</div><div class="brow">'
  +B.foes.map((u,i)=>battleCard(u,i)).join("")+'</div>'
  +'<div id="battle-log">'+B.log+'</div>'
  +'<div class="brow-label ally">⭐ TON ÉQUIPE</div><div class="brow">'
  +B.allies.map((u,i)=>battleCard(u,i)).join("")+'</div>';
 document.querySelectorAll("[data-btarget]").forEach(c=>c.onclick=()=>{
   if(B.busy)return;const i=+c.dataset.btarget;
   if(B.foes[i]&&B.foes[i].hp>0){B.target=i;sClick();renderBattleFight();battleActions();}
 });
 battleActions();
}
function battleActions(){
 const box=$("battle-actions");if(!box||B.phase!=="fight")return;
 const cur=B.order[B.turnIdx];
 if(!cur||cur.side!=="ally"||B.busy||B.auto){
   box.innerHTML='<button class="ghost" disabled>'+(B.auto?"🤖 Combat automatique en cours…":"⏳ Tour de l'ennemi…")+'</button>';
   return;
 }
 box.innerHTML=
  '<button id="battle-atk">🗡 Attaque<br><span style="font-size:12.5px">'+cur.name+" → "+(B.foes[B.target]?B.foes[B.target].name:"")+'</span></button>'
  +'<button class="skill" id="battle-skill"'+(cur.cd>0?" disabled":"")+'>✨ '+cur.skillName
  +'<br><span style="font-size:12.5px">'+(cur.cd>0?"recharge : "+cur.cd+" tour(s)":"compétence prête !")+'</span></button>';
 $("battle-atk").onclick=()=>battleAct("basic");
 $("battle-skill").onclick=()=>battleAct("skill");
}
function battleFloat(u,text,cls){
 const el=$("bcard-"+u.key);if(!el)return;
 const f=document.createElement("div");f.className="bfloat"+(cls?" "+cls:"");f.textContent=text;
 el.appendChild(f);setTimeout(()=>f.remove(),1100);
}
function battleAnimate(u,cls){
 const el=$("bcard-"+u.key);if(!el)return;
 el.classList.remove("hit","lunge");void el.offsetWidth;el.classList.add(cls);
}
function battleDamage(attacker,target,mult){
 const crit=Math.random()<0.15;
 const buff=attacker.buff>0?1.3:1;
 const dmg=Math.round(attacker.atk*mult*buff*(0.9+Math.random()*0.2)*(crit?1.6:1));
 target.hp-=dmg;battleAnimate(target,"hit");
 battleFloat(target,(crit?"💥 -":"-")+dmg,crit?"crit":"");
 if(crit)sHit();else beep(330,.09,"triangle",.05);
 return dmg;
}
function battleAct(kind){
 if(!B||B.busy||B.phase!=="fight")return;
 const cur=B.order[B.turnIdx];if(!cur||cur.hp<=0)return;
 B.busy=true;battleActions();battleAnimate(cur,"lunge");sClick();
 const foesAlive=B.foes.filter(f=>f.hp>0),alliesAlive=B.allies.filter(a=>a.hp>0);
 const target=(cur.side==="ally"?B.foes[B.target]&&B.foes[B.target].hp>0?B.foes[B.target]:foesAlive[0]
   :alliesAlive.slice().sort((a,b)=>a.hp-b.hp)[0]);
 if(kind==="skill"){
   cur.cd=cur.skill.cd;
   const sk=cur.skill;
   if(sk.type==="aoe"){
     const targets=cur.side==="ally"?foesAlive:B.allies.filter(a=>a.hp>0);
     B.log="✨ "+cur.name+" lance « "+cur.skillName+" » sur toute l'équipe adverse !";
     targets.forEach(t=>battleDamage(cur,t,sk.mult));sLevel();
   }else if(sk.type==="heal"){
     const targets=cur.side==="ally"?alliesAlive:B.foes.filter(f=>f.hp>0);
     B.log="✨ "+cur.name+" lance « "+cur.skillName+" » : soin pour toute l'équipe !";
     targets.forEach(t=>{const heal=Math.round(t.maxHp*sk.mult);t.hp=Math.min(t.maxHp,t.hp+heal);
       battleFloat(t,"+"+heal+" ❤️","heal");});sCoin();
   }else if(sk.type==="buff"){
     const targets=cur.side==="ally"?alliesAlive:B.foes.filter(f=>f.hp>0);
     B.log="✨ "+cur.name+" lance « "+cur.skillName+" » : attaque +30% pour l'équipe !";
     targets.forEach(t=>{t.buff=2;battleFloat(t,"🔥 +30%","heal");});sLevel();
   }else{ /* single / stun */
     if(target){const dmg=battleDamage(cur,target,sk.mult);
       if(sk.type==="stun"&&target.hp>0){target.stun=1;battleFloat(target,"💫 Étourdi !");}
       B.log="✨ "+cur.name+" lance « "+cur.skillName+" » sur "+target.name+" : -"+dmg+" PV !";sLevel();}
   }
 }else{
   if(target){const dmg=battleDamage(cur,target,1);
     B.log="🗡 "+cur.name+" attaque "+target.name+" : -"+dmg+" PV !";}
 }
 /* re-rendre après un court instant pour voir les effets, puis tour suivant */
 const delay=(B.auto?650:820)/B.speed;
 B.timer=setTimeout(()=>{
   if(!B)return;B.busy=false;
   if(B.foes.every(f=>f.hp<=0))return endBattleFight(true);
   if(B.allies.every(a=>a.hp<=0))return endBattleFight(false);
   if(B.target<0||!B.foes[B.target]||B.foes[B.target].hp<=0)
     B.target=B.foes.findIndex(f=>f.hp>0);
   B.turnIdx++;
   renderBattleFight();battleNextTurn();
 },delay);
 /* mise à jour immédiate des barres de vie sans perdre les flotteurs */
 setTimeout(()=>{if(B&&B.phase==="fight"){const log=B.log;renderBattleFight();B.log=log;
   const el=$("battle-log");if(el)el.textContent=log;}},60);
}
function battleNextTurn(){
 if(!B||B.phase!=="fight")return;
 /* avancer jusqu'à une unité vivante, gérer étourdissement et recharges */
 let guard=0;
 while(guard++<40){
   if(B.turnIdx>=B.order.length){
     B.round++;B.order=[...B.allies,...B.foes].filter(u=>u.hp>0).sort((a,b)=>b.spd-a.spd);
     B.turnIdx=0;
     B.log="🔔 Manche "+B.round+" !";
     renderBattleFight();
   }
   const cur=B.order[B.turnIdx];
   if(!cur)return;
   if(cur.hp<=0){B.turnIdx++;continue;}
   if(cur.cd>0)cur.cd--;
   if(cur.buff>0)cur.buff--;
   if(cur.stun>0){cur.stun--;B.log="💫 "+cur.name+" est étourdi et passe son tour !";
     renderBattleFight();B.turnIdx++;
     B.timer=setTimeout(battleNextTurn,650/B.speed);return;}
   break;
 }
 renderBattleFight();
 const cur=B.order[B.turnIdx];if(!cur)return;
 if(cur.side==="foe"||B.auto){
   B.timer=setTimeout(()=>{
     if(!B||B.phase!=="fight")return;
     battleAct(cur.cd<=0&&Math.random()<0.75?"skill":"basic");
   },(cur.side==="foe"?760:560)/B.speed);
 }
}
function endBattleFight(win){
 B.phase="result";B.busy=false;
 const alive=B.allies.filter(a=>a.hp>0).length;
 let rewardTxt="";
 if(win){
   sLevel();setTimeout(sCoin,300);
   let gold=0,food=0,xp=0;
   if(B.mode==="campaign"){gold=70+B.stage*35;food=50+B.stage*25;xp=34+B.stage*12;
     G.battleStars=G.battleStars||[];G.battleStars[B.stage]=Math.max(G.battleStars[B.stage]||0,alive>=4?3:alive>=2?2:1);}
   else if(B.mode==="dungeon"){gold=60+(G.dungeonLvl||1)*30;food=40;xp=40+(G.dungeonLvl||1)*8;
     G.dungeonLvl=(G.dungeonLvl||1)+1;}
   else if(B.mode==="arena"){gold=90;food=30;xp=36;G.arenaTrophies=(G.arenaTrophies||0)+25;}
   else{gold=420;food=220;xp=150;
     if(!G.bossBeaten){G.bossBeaten=true;
       const th=G.buildings.find(b=>b.type==="townhall");
       if(!heroesOwned().some(u=>u.heroId==="djindypirate"))
         addHero("djindypirate",(th?th.x:645)+130,(th?th.y:935)+80);
       refreshHeroPanel();}}
   G.res.gold+=gold;G.res.food+=food;
   B.team.forEach(id=>{const owned=heroesOwned().find(u=>u.heroId===id);
     if(owned)gainXP(owned,xp);});
   let equipTxt="";
   if(B.mode==="dungeon"||B.mode==="boss"||Math.random()<0.35){
     const owned=B.team.map(id=>heroesOwned().find(u=>u.heroId===id)).filter(Boolean)[0]
       ||heroesOwned()[0];
     if(owned){giveEquip(owned);equipTxt="<br>🎒 Équipement gagné pour "+owned.name+" !";}
   }
   rewardTxt="🎁 Récompenses : 🪙 +"+gold+" or · 🍍 +"+food+" nourriture · ⭐ +"+xp+" XP par héros"+equipTxt
     +(B.mode==="arena"?"<br>🏆 +25 trophées d'arène (total "+G.arenaTrophies+")":"")
     +(B.mode==="boss"?"<br>🏴‍☠️ DJ INDY RÄ Pirate rejoint ton équipe de héros !":"")
     +(B.mode==="campaign"?"<br>"+"⭐".repeat(alive>=4?3:alive>=2?2:1)+" Bataille "+(B.stage+1)+" gagnée !":"");
 }else{sAlarm();rewardTxt="Tes héros sont K.O.… Récolte, forme des soldats à la caserne, monte tes héros en niveau et retente le combat !";}
 battleHead(win?"🏆 VICTOIRE !":"💀 DÉFAITE",win?"Ton équipe du District triomphe !":"La Rébellion gagne cette manche…","");
 $("battle-main").innerHTML='<div class="bresult"><div style="font-size:64px">'+(win?"🏆":"🏴‍☠️")+'</div>'
  +'<div class="br-title">'+(win?"VICTOIRE !":"DÉFAITE")+'</div><p>'+rewardTxt+'</p></div>';
 $("battle-actions").innerHTML=
  '<button class="ghost" id="battle-again">↺ Rejouer</button>'
  +'<button class="ghost" id="battle-hub2">⚔️ Autres combats</button>'
  +'<button id="battle-city2">🏰 Retour à ma ville</button>';
 $("battle-again").onclick=()=>{sClick();renderBattleTeam();};
 $("battle-hub2").onclick=()=>{sClick();renderBattleHub();};
 $("battle-city2").onclick=()=>{sClick();closeBattle();};
 updateHUD();updatePendingBadge();
}
$("battle-close").onclick=()=>{sClick();closeBattle();};
$("battle-speed").onclick=()=>{if(!B)return;B.speed=B.speed===1?2:1;
 $("battle-speed").textContent="▶ ×"+B.speed;sClick();};
$("battle-auto").onclick=()=>{if(!B)return;B.auto=!B.auto;
 $("battle-auto").classList.toggle("on",B.auto);sClick();
 if(B.auto&&B.phase==="fight"&&!B.busy)battleNextTurn();
 if(B.phase==="fight")battleActions();};

window.DT={get state(){return G;},startGame,renderWorldMap,openWorld,closeWorld,renderHeroCollection,chiefPower,usePower,spawnWave,serialize,deserialize,selectUnits,orderGather,orderAttack,placeBuilding,placeWallLine,trainUnit,gainXP,advanceAge,startEndless,giveEquip,playCinematic,endCinematic,recallVillagers,researchTech,makeClan,clanWar,renderClan,openPending,troopCount,TROOPS,openBattleHub,startBattleFight,HEROES,MISSIONS,AGES};
