/* DISTRICT TROPICAL — moteur de combat 3D (personnages modélisés, skills animés) */
(function(){
"use strict";
var container=null,labelLayer=null,splashEl=null,renderer=null,scene=null,camera=null,composer=null;
var unitGroup=null,fxGroup=null,lastT=0,rafId=null,visible=false,inited=false;
var units=[],tweens=[],projectiles=[],rings=[],pillars=[];
var curToken=0,shakeAmp=0,flashLight=null,elapsed=0,hitStop=0;
var camPos=null,camLook=null,camPosGoal=null,camLookGoal=null;
var raycaster=null,pointerV=null,onTargetClick=null;
var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var darkFaction=false;
var lowPowerFlag=false;
var curDecor=null; /* décor peint du lieu {key,img,n} */
var backEl=null,backImgEl=null,backMidEl=null,backForeEl=null,backUrlCur="";
function ensureBackdrop(){
 if(backEl||!container)return;
 backEl=document.createElement("div");backEl.className="battle-backdrop";
 backEl.setAttribute("aria-hidden","true");
 function layer(cls){
  /* piste defilante : 3 copies du decor (milieu en miroir pour
     une couture invisible) : le plan peut defiler de presque
     tout un ecran par etape sans jamais montrer de bord vide */
  var track=document.createElement("div");track.className=cls;
  for(var i=0;i<3;i++){
   var im=document.createElement("img");im.alt="";
   im.decoding="async";im.className="battle-back-tile"+(i===1?" mirror":"");
   track.appendChild(im);
  }
  backEl.appendChild(track);return track;
 }
 /* Trois plans du meme decor peint : fond lointain, plan
    intermediaire et premier plan vegetal. En campagne ils
    defilent vers la gauche a trois vitesses differentes quand
    l'equipe marche vers la droite : vraie parallaxe, le decor
    avance sous les pas des heros au lieu de rester une image. */
 backImgEl=layer("battle-back-far");
 backMidEl=layer("battle-back-mid");
 backForeEl=layer("battle-back-fore");
 container.insertBefore(backEl,container.firstChild);
}
function setBackdropSrc(src){
 [backImgEl,backMidEl,backForeEl].forEach(function(track){
  if(!track)return;
  Array.prototype.forEach.call(track.children,function(im){
   if(im.getAttribute("src")!==src)im.src=src;
  });
 });
}
/* DECOR VIVANT (Johan, 24 dec. : « decor du fond reste
   statique »). Avant : une seule couche visible, qui ne
   bougeait que de 18% d'ecran entre les etapes puis restait
   figee pendant tout le combat. Maintenant trois plans
   visibles (fond / intermediaire / premier plan, masques en
   haut et au milieu en CSS pour ne jamais recreer la rue en
   double ni le pont flottant) defilent vers la gauche quand
   l'equipe avance vers la droite : fort entre les etapes,
   pendant l'entree en marchant, et en derive tres lente
   pendant le combat (vent, vie du lieu). Arene et donjon :
   meme derive, encore plus legere. Boucle sans raccord :
   chaque piste fait 3 copies (normale, miroir, normale),
   le motif se repete tous les 2 ecrans, on replie le
   deplacement dans cette periode : aucun bord vide, aucune
   couture visible, le sol 3D fixe dans le monde defile en
   synchronisation sous les pieds. */
var backDrift=0; /* derive continue, en equivalents d'etape */
var backWalkUntil=0; /* entree en marchant : defilement accelere */
function updateBackdropTransform(){
 if(!backImgEl)return;
 var cx=(camera?camera.position.x:(camPos?camPos.x:0))
  -(stageProgress||0)*STAGE_SEG;
 var cy=camera?camera.position.y:3.85;
 var w=container?container.clientWidth:800;
 if(!w)return;
 var prog=(campaignMode?(stageProgress||0):0)+backDrift;
 /* par etape parcourue : fond -30% d'ecran, intermediaire
    -50%, premier plan -74% ; plus la parallaxe de la camera
    (orbite douce, gros plans) a trois profondeurs. */
 var layers=[
  {el:backImgEl,sp:.30,cam:6,panY:(3.85-cy)*5,sc:1.02},
  {el:backMidEl,sp:.50,cam:10,panY:(3.85-cy)*8,sc:1.05},
  {el:backForeEl,sp:.74,cam:14,panY:(3.85-cy)*12,sc:1.08}
 ];
 layers.forEach(function(L){
  if(!L.el)return;
  var period=2*w*L.sc;
  var pan=(-prog*w*L.sp-cx*L.cam)%period;
  if(pan>0)pan-=period;
  pan=Math.round(pan*2)/2;
  var panY=Math.round(L.panY*2)/2;
  if(L.el._pan===pan&&L.el._panY===panY&&L.el._sc===L.sc)return;
  L.el._pan=pan;L.el._panY=panY;L.el._sc=L.sc;
  L.el.style.transform="translate3d("+pan+"px,"+panY+"px,0) scale("+L.sc+")";
 });
}
var stageProgress=0; /* progression campagne : parallaxe entre vagues */
/* CAMPAGNE EN AVANCE (23 dec., Johan : pas de sol d'arene, on
   avance dans les 3 etapes) : aucun disque ni plateforme. Un
   chemin naturel continu traverse le lieu, l'equipe marche vers
   la droite d'etape en etape (Vague 1 -> Vague 2 -> Boss), la
   camera suit, les ennemis suivants arrivent devant elle.
   L'arene et le donjon gardent leur sol de plateforme adapte. */
var campaignMode=false;
var stageX=0; /* abscisse de l'etape courante sur le chemin */
var STAGE_SEG=14; /* distance parcourue entre deux etapes */
function moveStageLights(x){
 if(!scene||!scene.userData.arena)return;
 var u=scene.userData.arena.userData;
 if(u.shadowCatcher)u.shadowCatcher.position.x=x;
 var L=scene.userData.lights;
 if(L){
  L.sun.position.x=-9+x;
  L.sun.target.position.set(x,0,0);
  L.sun.target.updateMatrixWorld();
  L.rim.position.x=8+x;L.fill.position.x=x;
 }
}
function setStageX(x){stageX=x;moveStageLights(x)}
var backTexCache={};
function factionBackUrl(){return darkFaction?"assets/decors/battle-nuit.webp?v=20261223y":"assets/decors/battle-ville.webp?v=20261223y"}
/* Fond de l'arène = fond du LIEU : plage -> fond plage, marché -> fond
   marché, jungle -> fond jungle... (jamais un fond générique en campagne) */
function setBackdrop(url){
 ensureBackdrop();if(!backImgEl||!url)return;
 if(backUrlCur===url&&backImgEl.children[0]&&backImgEl.children[0].getAttribute("src")===url){
  backEl.classList.add("on");updateBackdropTransform();return}
 backUrlCur=url;
 /* nom du lieu pour le recadrage CSS : en portrait, les decors
    dont le centre est ciel/mer (chemin, lagon, plage) sont
    recadres sur la ville et les palmiers, pas sur le ciel vide */
 var dm=/battle-([a-z]+)\.webp/.exec(url);
 if(backEl)backEl.dataset.decor=dm?dm[1]:"";
 /* fond peint du lieu pose tout de suite, JAMAIS un uni
    turquoise : degrade tropical peint sous l'image, et si le
    .webp du lieu n'existe pas encore sur l'hebergeur (404 en
    attendant le .b64 HD), on montre tout de suite un vrai
    decor tropical deja en ligne, remplace des que le HD arrive */
 backEl.style.backgroundImage="url("+url+"),"
  +"linear-gradient(180deg,#f7b267 0%,#7fd4c9 45%,#2e7d6b 72%,#e9cd96 100%)";
 if(backImgEl&&backImgEl.children[0])
  backImgEl.children[0].onerror=function(){
   if(backUrlCur!==url)return;
   this.onerror=null;
   /* decor HD en .b64 a cote (site de test : le .webp binaire
      n'y est pas, jamais de fond bleu uni a la place du lieu) */
   var b64url=url.split("?")[0]+".b64";
   fetch(b64url).then(function(r){if(!r.ok)throw 0;return r.text()})
    .then(function(txt){
     var bin=atob(txt.replace(/\s+/g,"")),bytes=new Uint8Array(bin.length);
     for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
     var blobUrl=URL.createObjectURL(new Blob([bytes],{type:"image/webp"}));
     if(backUrlCur!==url)return;
     setBackdropSrc(blobUrl);
     backEl.style.backgroundImage="url("+blobUrl+"),"
      +"linear-gradient(180deg,#f7b267 0%,#7fd4c9 45%,#2e7d6b 72%,#e9cd96 100%)";
    }).catch(function(){
     if(backUrlCur===url)
      setBackdropSrc("assets/decors/battle-jungle.webp?v=20261223y");
    });
  };
 setBackdropSrc(url);
 /* fond HD : sur GitHub les images binaires ne passent pas,
    la version haute definition voyage en .b64 a cote (comme
    les modeles 3D) ; si elle existe, elle remplace le fond */
 if(/decors\/battle-[a-z]+\.webp/.test(url)
  &&/(workers\.dev|github\.io)$/.test(location.hostname)){
  var b64url=url.split("?")[0]+".b64?v=20261223y";
  if(!backTexCache[b64url]){
   backTexCache[b64url]=fetch(b64url).then(function(r){
    if(!r.ok)throw 0;return r.text()}).then(function(txt){
    var bin=atob(txt.replace(/\s/g,"")),bytes=new Uint8Array(bin.length);
    for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([bytes],{type:"image/webp"}));
   }).catch(function(){return null});
  }
  backTexCache[b64url].then(function(blobUrl){
   if(blobUrl&&backUrlCur===url){
    if(backImgEl&&backImgEl.children[0])backImgEl.children[0].onerror=null;
    setBackdropSrc(blobUrl);
    backEl.style.backgroundImage="url("+blobUrl+"),"
     +"linear-gradient(180deg,#f7b267 0%,#7fd4c9 45%,#2e7d6b 72%,#e9cd96 100%)";
   }
  });
 }
 backEl.classList.add("on");
 updateBackdropTransform();
}
/* fonds peints des lieux préchargés un par un pendant le
   préchauffage : au premier combat campagne le décor est déjà
   là, net, au lieu d'un panneau blanc en attente de texture */
var backPreloadStarted=false;
function preloadBackdrops(){
 if(backPreloadStarted)return;backPreloadStarted=true;
 [factionBackUrl(),"assets/decors/battle-chemin.webp?v=20261223y","assets/decors/battle-lagon.webp?v=20261223y",
  "assets/decors/battle-jungle.webp?v=20261223y","assets/decors/battle-marche.webp?v=20261223y",
  "assets/decors/battle-temple.webp?v=20261223y","assets/decors/battle-ville.webp?v=20261223y",
  "assets/decors/battle-nuit.webp?v=20261223y","assets/decors/battle-palais.webp?v=20261223y"]
 .forEach(function(u,i){setTimeout(function(){
   var im=new Image();im.src=u;
   /* le HD .b64 aussi, en file douce : au premier combat le
      decor de reference est deja la, aucun fond uni en attente */
   if(/decors\/battle-[a-z]+\.webp/.test(u)
    &&/(workers\.dev|github\.io)$/.test(location.hostname)){
    var b64url=u.split("?")[0]+".b64?v=20261223y";
    if(!backTexCache[b64url]){
     backTexCache[b64url]=fetch(b64url).then(function(r){
      if(!r.ok)throw 0;return r.text()}).then(function(txt){
      var bin=atob(txt.replace(/\s/g,"")),bytes=new Uint8Array(bin.length);
      for(var j=0;j<bin.length;j++)bytes[j]=bin.charCodeAt(j);
      return URL.createObjectURL(new Blob([bytes],{type:"image/webp"}));
     }).catch(function(){return null});
    }
   }
  },i*450)});
}
function setFactionDark(d){
 d=!!d;if(d===darkFaction&&scene&&scene.userData.arena&&scene.userData.arena.userData.backMats.length)return;
 darkFaction=d;
 if(!scene||!scene.userData.arena)return;
 if(!curDecor)setBackdrop(factionBackUrl());
 if(d)applyTheme("noir");
}
/* Déco 3D du lieu : plage = parasols, planches de surf, étoiles de mer,
   coquillages, serviettes ; marché = étals à auvents rayés, caisses de
   fruits, tonneaux, guirlandes de lanternes. Le reste (cristaux violets,
   bannières...) disparaît quand le lieu ne s'y prête pas. */
function enforceGround(){
 /* CAMPAGNE : plateforme/disque retires de la scene (pas juste
    masques), a chaque etape y compris le Boss. ARENE/DONJON :
    ils reviennent, c'est leur sol. Chemin naturel seul en
    campagne, fond peint du lieu derriere. */
 if(!scene||!scene.userData.arena)return;
 var ar=scene.userData.arena,u=ar.userData;
 [u.plat,u.rimMesh,u.emblem,u.groundMesh,u.backMesh].forEach(function(m){
  if(!m)return;
  if(campaignMode){m.visible=false;if(m.parent)m.parent.remove(m)}
  else{
   if(!m.parent)ar.add(m);
   m.visible=(m===u.plat||m===u.rimMesh||m===u.emblem)}
 });
 /* sol continu dans TOUS les modes : chemin horizontal en
    campagne (la camera qui suit l'equipe le fait defiler sous
    ses pieds entre les etapes), et sous la plateforme en
    arene/donjon, pour qu'elle soit posee sur un vrai sol au
    lieu de flotter au-dessus de la rue peinte du decor */
 if(u.pathGroup)u.pathGroup.visible=true;
}
function applyDecor(decor){
 curDecor=decor||null;
 if(!scene||!scene.userData.arena)return;
 var ar=scene.userData.arena,u=ar.userData;
 setBackdrop(curDecor?curDecor.img:factionBackUrl());
 [u.beachGroup,u.marketGroup,u.wildGroup,u.bannerGroup,u.torchGroup,
  u.palmGroup,u.flowerGroup,u.water,u.water2,u.gemRing,u.runeRing,
  u.dungeonGroup].forEach(function(m){if(m)m.visible=false});
 [u.groundMesh,u.backMesh].forEach(function(m){
  if(m)m.visible=false});
 /* CAMPAGNE : jamais de plateforme ni de disque d'arene. Le sol
    est le chemin naturel continu du lieu (herbe/sable/pierre
    selon le decor), qui traverse les 3 etapes. ARENE et DONJON :
    la plateforme de pierre et ses anneaux dores restent, c'est
    leur sol adapte, en perspective sous les heros. */
 campaignMode=!!(curDecor&&curDecor.key==="campaign");
 if(backEl)backEl.classList.toggle("campaign",campaignMode);
 enforceGround();
 if(u.pathGroup){
  u.pathGroup.visible=true;
  /* texture du sol selon le lieu, dans tous les modes :
     campagne = sol du lieu, donjon/boss = sombre, arene =
     dalles de pierre sous la plateforme */
  var groundKind=(curDecor&&curDecor.ground)
   ||((curDecor&&(curDecor.key==="dungeon-clean"
      ||curDecor.key==="boss"))?"dark":"stone");
  if(u.pathMat){
   var tex=campaignPathTex(groundKind);
   if(u.pathMat.map!==tex){
    u.pathMat.map=tex;u.pathMat.emissiveMap=tex;
    u.pathMat.needsUpdate=true;
   }
  }
  if(u.pathMatFore){
   var texFore=campaignPathTex(groundKind,true);
   if(u.pathMatFore.map!==texFore){
    u.pathMatFore.map=texFore;u.pathMatFore.emissiveMap=texFore;
    u.pathMatFore.needsUpdate=true;
   }
  }
 }
 if(u.shadowCatcher)u.shadowCatcher.visible=true;
}
var RANGED={koko:1,momo:1,alybaby:1,djindy:1,chipi:1,riri:1,koro:1,lola:1,jelly:1,octopus:1,parrot:1,scorpion:1,kraken:1,golem:1};
var COLORS={s2f:0xffc93c,koko:0x7CFC9B,fifi:0x3ee06f,momo:0xb06be8,thai:0xff9f43,alybaby:0xff6bb5,
 djindy:0x37e0ff,vinny:0x12c8b8,chipi:0xffe14d,riri:0x54c8ff,pirate:0xff5340,koro:0x3fe06f,lola:0x2ec8d8,milo:0xffd95e,kraken:0x2ee6c8,panther:0xb06be8,golem:0x9a4fff};
function speedMul(){try{return window.__battleSpeed?window.__battleSpeed():1}catch(e){return 1}}
function easeIO(k){return k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2}
function easeOut(k){return 1-Math.pow(1-k,3)}
function easeIn(k){return k*k*k}
function tw(dur,fn,ease){
 return new Promise(function(res){
  tweens.push({t:0,dur:Math.max(.01,dur),fn:fn,res:res,ease:ease||easeIO,token:curToken});
 });
}
function wait(dur){return tw(dur,function(){})}
function alive(token){return token===curToken}
var _paintTex=null;
function paintTex(){
 if(_paintTex)return _paintTex;
 var t=canvasTex(512,512,function(g){g.scale(2,2);
  var gr=g.createLinearGradient(0,0,0,256);
  gr.addColorStop(0,"#ffffff");gr.addColorStop(.55,"#f0f0f0");gr.addColorStop(1,"#cfcfcf");
  g.fillStyle=gr;g.fillRect(0,0,256,256);
  for(var i=0;i<340;i++){ /* coups de pinceau peints */
   var x=Math.random()*256,y=Math.random()*256,w=14+Math.random()*46,h=3+Math.random()*8;
   g.save();g.translate(x,y);g.rotate((Math.random()-.5)*.9);
   g.fillStyle=i%3?"rgba(120,120,130,.13)":"rgba(255,255,255,.20)";
   g.beginPath();g.ellipse(0,0,w,h,0,0,7);g.fill();g.restore();
  }
  for(var j=0;j<900;j++){
   g.fillStyle=j%2?"rgba(90,90,100,.10)":"rgba(255,255,255,.14)";
   g.fillRect(Math.random()*256,Math.random()*256,2.4,2.4);
  }
 });
 t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);
 t.userData.shared=true;_paintTex=t;return t;
}
function M(c,o){
 /* GPU faible / rendu logiciel : Lambert sans bump, meme design,
    combat fluide au lieu de geler (donjon sans gel) */
 if(lowPowerFlag){
  var lm=new THREE.MeshLambertMaterial({color:c,map:paintTex()});
  if(o)for(var lk in o){
   if(lk==="emissive")lm.emissive.setHex(o[lk]);
   else if(lk==="noMap")lm.map=null;
   else if(lk==="transparent"||lk==="opacity"||lk==="side"
    ||lk==="depthWrite"||lk==="emissiveIntensity")lm[lk]=o[lk];
  }
  return lm;
 }
 var m=new THREE.MeshStandardMaterial({color:c,roughness:.48,metalness:.08,
  map:paintTex(),bumpMap:paintTex(),bumpScale:.22});
 if(o)for(var k in o){
  if(k==="emissive")m.emissive.setHex(o[k]);
  else if(k==="noMap"){m.map=null;m.bumpMap=null}
  else m[k]=o[k];
 }
 return m;
}
function add(parent,geo,mat,x,y,z){
 var ms=new THREE.Mesh(geo,mat);ms.position.set(x||0,y||0,z||0);
 ms.castShadow=true;ms.receiveShadow=false;parent.add(ms);return ms;
}
function box(p,w,h,d,c,x,y,z,o){return add(p,new THREE.BoxGeometry(w,h,d),M(c,o),x,y,z)}
function sph(p,r,c,x,y,z,sx,sy,sz,o){var m=add(p,new THREE.SphereGeometry(r,16,12),M(c,o),x,y,z);
 m.scale.set(sx||1,sy||1,sz||1);return m}
function cyl(p,rt,rb,h,c,x,y,z,o){return add(p,new THREE.CylinderGeometry(rt,rb,h,16),M(c,o),x,y,z)}
function cone(p,r,h,c,x,y,z,o){return add(p,new THREE.ConeGeometry(r,h,14),M(c,o),x,y,z)}
function caps(p,r,len,c,x,y,z,o){return add(p,new THREE.CapsuleGeometry(r,len,6,14),M(c,o),x,y,z)}
function torus(p,r,t,c,x,y,z,o){return add(p,new THREE.TorusGeometry(r,t,10,28),M(c,o),x,y,z)}
function tube(p,pts,r,c,o){
 var curve=new THREE.CatmullRomCurve3(pts.map(function(q){return new THREE.Vector3(q[0],q[1],q[2])}));
 return add(p,new THREE.TubeGeometry(curve,20,r,8,false),M(c,o),0,0,0);
}
function grp(p,x,y,z){var g=new THREE.Group();g.position.set(x||0,y||0,z||0);p.add(g);return g}

/* ---------- rig humanoïde de base ---------- */
function humanoid(o){
 o=o||{};
 var root=new THREE.Group(),body=grp(root,0,0,0);
 var legL=grp(body,-.21,.98,0),legR=grp(body,.21,.98,0);
 [legL,legR].forEach(function(leg){
  caps(leg,o.legR||.155,.52,o.pants,0,-.42,0);
  var shoe=sph(leg,.2,o.shoe,0,-.9,.08,1.05,.55,1.55);shoe.castShadow=true;
  box(leg,.24,.07,.44,0x222228,0,-.99,.08); /* semelle */
  sph(leg,.13,o.belt||0x2a1c10,0,-.52,.13,1,.85,.6); /* genouillère */
 });
 var torso=caps(body,o.torsoR||.42,.5,o.torso,0,1.34,0);torso.scale.set(1.18,1,.88);
 var collar=torus(body,.27,.06,o.belt||0x2a1c10,0,1.74,.04,{roughness:.6});
 collar.rotation.x=Math.PI/2-.25; /* col */
 [-1,1].forEach(function(sd){
  var panel=box(body,.2,.62,.05,o.torso,sd*.3,1.34,.33);panel.rotation.y=sd*-.32; /* pans de veste */
  goldTrim(body,sd*.205,1.34,.375,.035,.6);
 });
 var belt=torus(body,(o.torsoR||.42)+.02,.055,o.belt||0x2a1c10,0,1.04,0,{metalness:.35,roughness:.45});
 belt.rotation.x=Math.PI/2;belt.scale.set(1.08,.82,1); /* ceinture */
 box(body,.17,.13,.045,0xffc93c,0,1.04,(o.torsoR||.42)*.86,{metalness:.85,roughness:.25}); /* boucle */
 if(o.belly)sph(body,.4,o.belly,0,1.22,.2,1,1.05,.62);
 var armL=grp(body,-(o.shoulder||.55),1.62,0),armR=grp(body,(o.shoulder||.55),1.62,0);
 [armL,armR].forEach(function(arm,i){
  sph(arm,.21,o.torso,0,.05,0,1.1,.78,1.1); /* épaulière */
  torus(arm,.2,.028,0xffc93c,0,-.06,0,{metalness:.8,roughness:.3}).rotation.x=Math.PI/2;
  var a=caps(arm,o.armR||.15,.42,o.arm||o.torso,0,-.34,0);
  var wrist=torus(arm,(o.armR||.135)+.015,.032,0xffc93c,0,-.57,0,{metalness:.85,roughness:.25});
  wrist.rotation.x=Math.PI/2; /* bracelet doré */
  sph(arm,o.handR||.14,o.skin,0,-.72,.02);
  arm.rotation.z=(i===0?1:-1)*.16;
 });
 var head=grp(body,0,1.9,0);head.scale.setScalar(o.headScale||1.3);
 sph(head,.055,o.skin,0,.16,.35,1,.85,.8); /* nez */
 sph(head,.07,o.skin,-.34,.2,0,.45,1,.7);sph(head,.07,o.skin,.34,.2,0,.45,1,.7); /* oreilles */
 return{root:root,body:body,head:head,armL:armL,armR:armR,legL:legL,legR:legR,torso:torso};
}
function eyes(head,x,y,z,r,c){
 r=r||.06;
 [-1,1].forEach(function(s){
  sph(head,r*1.12,0xffffff,s*x,y,z);
  sph(head,r*.62,c||0x1a1208,s*x,y,z+r*.78);
  sph(head,r*.24,0xffffff,s*x+r*.28,y+r*.34,z+r*1.05,{noMap:true,roughness:.15});
  sph(head,r*.6,0xff9e8a,s*(x+.1),y-.13,z-.02,1,.68,.42,{transparent:true,opacity:.5,noMap:true});
 });
}
function sunglasses(head,y,z,w){
 var g=grp(head,0,y,z);
 box(g,w||.52,.15,.07,0x111111,0,0,0,{roughness:.25,metalness:.3});
 box(g,(w||.52)*.42,.11,.03,0x223344,-(w||.52)*.24,0,.045,{roughness:.15,metalness:.5});
 box(g,(w||.52)*.42,.11,.03,0x223344,(w||.52)*.24,0,.045,{roughness:.15,metalness:.5});
 return g;
}
function cap(head,c,y,z,brimC){
 var g=grp(head,0,y||.22,z||0);
 var top=sph(g,.4,c,0,0,0,1,.64,1);
 sph(g,.07,0xffc93c,0,.25,0,{metalness:.85,roughness:.25});
 torus(g,.4,.022,0xffc93c,0,-.1,0,{metalness:.8,roughness:.3}).rotation.x=Math.PI/2;
 var brim=cyl(g,.33,.38,.055,brimC||c,0,-.05,.37);brim.scale.set(1,1,1.3);
 return g;
}
function chain(body,y,r){
 var t=torus(body,r||.24,.035,0xffc93c,0,y||1.58,.3,{metalness:.85,roughness:.25});
 t.rotation.x=1.15;return t;
}
function mic(arm,c){
 var g=grp(arm,0,-.78,.1);g.rotation.x=-.5;
 cyl(g,.045,.05,.34,0x222222,0,0,0);
 sph(g,.11,c||0xcccccc,0,.24,0);
 return g;
}

function textBadge(parent,text,w,h,x,y,z,bg,fg,tilt){
 var tex=canvasTex(512,192,function(g){g.scale(2,2);
  g.fillStyle=bg||"rgba(10,8,6,0)";g.fillRect(0,0,256,96);
  g.font="900 "+(text.length>6?50:68)+"px Trebuchet MS, sans-serif";
  g.textAlign="center";g.textBaseline="middle";
  g.lineWidth=11;g.strokeStyle="rgba(0,0,0,.55)";g.strokeText(text,128,50);
  g.fillStyle=fg||"#ffd95e";g.fillText(text,128,50);
 });
 var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
  new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
 m.position.set(x,y,z);m.rotation.x=tilt||0;m.renderOrder=4;parent.add(m);return m;
}
function goldTrim(parent,x,y,z,w,h){
 return box(parent,w||.05,h||.6,.025,0xffc93c,x,y,z,{metalness:.85,roughness:.25});
}

/* ---------- les 9 héros + pirate ---------- */
function buildS2F(){
 var r=humanoid({skin:0xe8a87c,torso:0x16161c,pants:0x1c1c24,shoe:0xffffff,arm:0x16161c});
 box(r.body,.2,.5,.06,0xf5f2ea,0,1.38,.34);                /* hoodie blanc */
 box(r.body,.035,.5,.02,0xc9c2b2,0,1.38,.375);              /* fermeture */
 [-1,1].forEach(function(sd){
  var lapel=box(r.body,.15,.55,.04,0x23232e,sd*.2,1.42,.35);lapel.rotation.z=sd*-.22; /* revers */
  goldTrim(r.body,sd*.13,1.4,.38,.03,.52);
  box(r.body,.16,.05,.03,0xffc93c,sd*.3,1.08,.36);         /* poches dorées */
 });
 chain(r.body,1.56,.2);
 sph(r.head,.34,0xe8a87c,0,.2,0,0.94,1.02,.96);
 var hair=sph(r.head,.355,0x241a14,0,.34,-.05,0.97,.78,.98); /* cheveux */
 sph(r.head,.2,0x2e2018,.08,.52,.16,1.15,.55,.9);           /* mèche relevée */
 sph(r.head,.13,0x2e2018,-.16,.48,.2,1,.5,.8);
 sph(r.head,.2,0xe8a87c,0,.08,.24,1,.8,.6);               /* mâchoire */
 var beard=sph(r.head,.19,0x3a2a20,0,-.06,.2,1,.55,.66);
 sph(r.head,.16,0xe8a87c,0,.1,.3,1,.72,.5);
 eyes(r.head,.13,.26,.3,.06);
 box(r.head,.13,.035,.03,0x241a14,-.13,.37,.32);box(r.head,.13,.035,.03,0x241a14,.13,.37,.32);
 var smile=torus(r.head,.07,.016,0x8a4a3a,0,.04,.37);smile.rotation.z=Math.PI;smile.scale.set(1,.65,1);
 sph(r.head,.07,0xe8a87c,-.33,.2,0,.5,1,.7);sph(r.head,.07,0xe8a87c,.33,.2,0,.5,1,.7);
 torus(r.armR,.09,.03,0xffc93c,0,-.6,0,{metalness:.85,roughness:.25}).rotation.x=1.4;
 sph(r.body,.3,0xf5f2ea,0,1.78,-.2,1.15,.55,.7);           /* capuche blanche */
 textBadge(r.body,"DT",.34,.16,-.27,1.18,.39,"rgba(0,0,0,0)","#ffd95e");
 sph(r.armR,.055,0xdfe8f2,.08,-.82,.14,{metalness:.9,roughness:.2}); /* bague */
 r.armR.rotation.x=-1.15;                                  /* il pointe du doigt */
 return r;
}
function buildDJIndy(){
 var r=humanoid({skin:0xd99a6c,torso:0x14141a,pants:0x1c1c24,shoe:0x222222,arm:0x14141a});
 box(r.body,.5,.2,.06,0xffc93c,0,1.18,.36);
 chain(r.body,1.54,.26);
 sph(r.head,.34,0xd99a6c,0,.2,0,0.94,1.02,.96);
 sph(r.head,.355,0x8a8a92,0,.36,-.07,0.97,.72,.98);        /* cheveux gris */
 sph(r.head,.15,0x8a8a92,0,.52,-.3);                       /* chignon */
 var beard=sph(r.head,.23,0x9a9aa2,0,-.04,.18,1.05,.75,.72);
 sph(r.head,.16,0xd99a6c,0,.12,.3,1,.72,.5);
 eyes(r.head,.13,.28,.3,.06);
 box(r.head,.13,.035,.03,0x55555e,-.13,.39,.32);box(r.head,.13,.035,.03,0x55555e,.13,.39,.32);
 var smile=torus(r.head,.09,.018,0xffffff,0,.04,.36);smile.rotation.z=Math.PI;smile.scale.set(1,.7,1);
 [-1,1].forEach(function(sd){
  var cup=cyl(r.head,.14,.14,.09,0x222228,sd*.38,.26,0);cup.rotation.z=Math.PI/2;
  var gr2=torus(r.head,.1,.02,0xffc93c,sd*.44,.26,0,{emissive:0xffc93c,emissiveIntensity:.8});
  gr2.rotation.y=Math.PI/2;
 });
 torus(r.head,.39,.04,0x222228,0,.42,0).scale.set(1,1,.6);
 var disc=grp(r.armR,0,-.8,.12);
 cyl(disc,.3,.3,.035,0x111116,0,0,0,{roughness:.3}).rotation.x=Math.PI/2;
 cyl(disc,.11,.11,.045,0xffc93c,0,0,0,{metalness:.8,roughness:.3}).rotation.x=Math.PI/2;
 torus(disc,.24,.018,0x37e0ff,0,0,.03,{emissive:0x37e0ff,emissiveIntensity:1});
 textBadge(r.body,"DT",.36,.17,.25,1.42,.39,"rgba(0,0,0,0)","#ffd95e");
 torus(r.armL,.09,.03,0xffc93c,0,-.58,0,{metalness:.85,roughness:.25}).rotation.x=1.4;
 r.weapon=disc;r.armR.rotation.x=-.7;
 return r;
}
function buildPirate(){
 var r=humanoid({skin:0xc98a5e,torso:0x1a2030,pants:0x14141c,shoe:0x2a1c10,arm:0x1a2030,torsoR:.46});
 var coat=cyl(r.body,.44,.62,.85,0x1a2030,0,.95,0);coat.scale.set(1.05,1,.85); /* long manteau */
 box(r.body,.1,.8,.05,0xffc93c,0,1.25,.38);
 chain(r.body,1.56,.24);
 sph(r.armL,.2,0x3a3f4a,0,.06,0);sph(r.armR,.2,0x3a3f4a,0,.06,0); /* épaulières */
 sph(r.head,.34,0xc98a5e,0,.2,0,0.94,1.02,.96);
 sph(r.head,.24,0x2a1c12,0,-.06,.16,1.05,.85,.72);          /* barbe */
 sph(r.head,.16,0xc98a5e,0,.12,.3,1,.72,.5);
 eyes(r.head,.13,.28,.3,.058);
 var patch=cyl(r.head,.085,.085,.03,0x0a0a0a,.14,.28,.32);patch.rotation.x=Math.PI/2; /* cache-œil */
 var hat=grp(r.head,0,.5,0);
 var brim=cyl(hat,.52,.52,.06,0x14141c,0,0,0);brim.scale.set(1,1,.82);
 sph(hat,.34,0x14141c,0,.1,0,1,.72,.9);
 torus(hat,.36,.03,0xffc93c,0,.02,0,{metalness:.8,roughness:.3}).rotation.x=Math.PI/2;
 sph(hat,.09,0xffffff,0,.14,.32,1,1,.5);                   /* crâne */
 var feather=cone(hat,.09,.62,0xe8262d,.34,.42,-.05);feather.rotation.z=-.55;feather.scale.z=.35;
 var sword=grp(r.armR,0,-.78,.08);sword.rotation.x=-.4;
 cyl(sword,.035,.035,.24,0x4a2c14,0,0,0);
 box(sword,.22,.04,.06,0xffc93c,0,.14,0,{metalness:.85,roughness:.25});
 var blade=box(sword,.07,.85,.02,0xdfe8f2,0,.58,0,{metalness:.9,roughness:.18});
 box(sword,.02,.8,.03,0x37e0ff,0,.58,.015,{emissive:0x37e0ff,emissiveIntensity:1.2});
 cone(sword,.05,.16,0xdfe8f2,0,1.08,0,{metalness:.9,roughness:.18}).scale.z=.35;
 box(r.head,.58,.13,.06,0x0a1626,0,.3,.31,{roughness:.18,metalness:.45}); /* visière futuriste */
 box(r.head,.5,.035,.02,0x37e0ff,0,.3,.355,{emissive:0x37e0ff,emissiveIntensity:1.4});
 [-1,1].forEach(function(sd){                               /* tresses */
  tube(r.head,[[sd*.3,.28,-.05],[sd*.42,-.25,.02],[sd*.38,-.78,.12]],.045,0x2a1c12);
  sph(r.head,.055,0xffc93c,sd*.38,-.82,.13,{metalness:.85,roughness:.25});
  box(r.body,.035,.72,.025,0x37e0ff,sd*.27,1.2,.39,{emissive:0x37e0ff,emissiveIntensity:1.1});
 });
 box(r.body,.5,.04,.025,0x37e0ff,0,.88,.42,{emissive:0x37e0ff,emissiveIntensity:1});
 r.weapon=sword;r.armR.rotation.x=-.55;r.root.scale.setScalar(1.14);
 return r;
}
function buildKoko(){
 var r=humanoid({skin:0x8a5a33,torso:0x1e7a4f,pants:0x22222c,shoe:0xffffff,arm:0x1e7a4f,torsoR:.44,headScale:1.18});
 box(r.body,.24,.56,.05,0x16161c,0,1.36,.36);               /* t-shirt noir sous la chemise */
 [0xff6bb5,0xffc93c,0x37e0ff,0xff8a5c,0x7CFC9B,0xff4f9e].forEach(function(c,i){ /* chemise à fleurs */
  var fx=(i%2?1:-1)*(.26+((i>>1)%2)*.08),fy=1.58-Math.floor(i/2)*.26;
  sph(r.body,.075,c,fx,fy,.37,1,1,.4);
  sph(r.body,.032,0xfff6e0,fx,fy,.41,1,1,.4);
 });
 chain(r.body,1.54,.26);
 cyl(r.body,.11,.11,.05,0xffc93c,0,1.28,.42,{metalness:.85,roughness:.25}).rotation.x=Math.PI/2;
 sph(r.head,.35,0x5a3a22,0,.2,0);
 sph(r.head,.27,0xd9a066,0,.1,.2,1,.85,.75);               /* museau */
 sph(r.head,.16,0xe8b57e,0,.02,.36,1.15,.7,.6);
 sph(r.head,.05,0x8a4a3a,0,.12,.48,1.3,.7,.6);
 [-1,1].forEach(function(s){                              /* grandes oreilles */
  sph(r.head,.16,0x5a3a22,s*.36,.24,0,.45,1,1);
  sph(r.head,.1,0xd9a066,s*.4,.24,0,.4,1,1);
 });
 sunglasses(r.head,.3,.3,.54);
 cap(r.head,0x14141c,.44,-.02);
 textBadge(r.head,"KOKO",.42,.15,0,.48,.34,"rgba(0,0,0,0)","#ffd95e",-.18);
 textBadge(r.body,"K",.2,.2,0,1.28,.48,"rgba(0,0,0,0)","#2e1e00");
 torus(r.armR,.09,.028,0xffc93c,0,-.58,0,{metalness:.85,roughness:.25}).rotation.x=1.4;
 mic(r.armL,0xdddddd);r.armL.rotation.x=-.9;
 r.tail=tube(r.body,[[0,1.05,-.35],[-.45,.7,-.6],[-.75,1.05,-.55],[-.68,1.5,-.4]],.06,0x5a3a22);
 sph(r.body,.075,0xd9a066,-.68,1.54,-.4);
 return r;
}
function buildFifi(){
 var r=humanoid({skin:0x3f9e4d,torso:0x1c1c22,pants:0x22222c,shoe:0xffc93c,arm:0x3f9e4d,belly:0xa8d86a,torsoR:.46,legR:.17,headScale:1.1});
 chain(r.body,1.56,.24);
 sph(r.head,.34,0x3f9e4d,0,.24,-.05,1,.9,1.05);
 var snout=sph(r.head,.26,0x4cb85c,0,.1,.42,.95,.62,1.5);  /* long museau */
 sph(r.head,.2,0xa8d86a,0,-.02,.42,.9,.45,1.4);            /* mâchoire */
 for(var i=0;i<6;i++){                                     /* dents */
  var tx=-.16+(i%3)*.16,tz=.34+Math.floor(i/3)*.34;
  cone(r.head,.032,.11,0xffffff,tx,-.03,tz).rotation.x=Math.PI;
  cone(r.head,.028,.09,0xffffff,tx,.03,tz+.08);
 }
 sph(r.head,.045,0x2a6e35,-.09,.2,.72);sph(r.head,.045,0x2a6e35,.09,.2,.72);
 [-1,1].forEach(function(s){                              /* yeux sur bosses */
  sph(r.head,.11,0x3f9e4d,s*.17,.5,.08);
  sph(r.head,.07,0xffffff,s*.17,.54,.15);
  sph(r.head,.038,0x1a1208,s*.17,.54,.21);
  cone(r.body,.07,.22,0x2a6e35,s*.3,1.72,-.3).rotation.x=-.5; /* écailles dos */
 });
 cap(r.head,0x14141c,.52,-.12);
 textBadge(r.head,"FIFI",.4,.14,0,.56,.25,"rgba(0,0,0,0)","#ffd95e",-.2);
 textBadge(r.body,"FIFI",.46,.16,0,1.12,.47,"rgba(0,0,0,0)","#ffd95e");
 goldTrim(r.body,-.3,1.34,.4,.045,.58);goldTrim(r.body,.3,1.34,.4,.045,.58);
 torus(r.armL,.1,.03,0xffc93c,0,-.58,0,{metalness:.85,roughness:.25}).rotation.x=1.4;
 r.tail=tube(r.body,[[0,.95,-.35],[-.2,.55,-.85],[-.55,.35,-1.25]],.13,0x3f9e4d);
 cone(r.body,.13,.5,0x3f9e4d,-.62,.32,-1.42).rotation.x=-1.25;
 for(var fi=0;fi<4;fi++)cone(r.body,.06,.2,0x2a6e35,-.08-fi*.14,.78-fi*.13,-.62-fi*.24).rotation.x=-.6;
 box(r.body,.34,.5,.05,0x24242e,0,1.3,.42);                 /* gilet */
 textBadge(r.body,"FIFI",.4,.14,0,1.34,.47,"rgba(0,0,0,0)","#ffd95e");
 return r;
}
function buildMomo(){
 var r=humanoid({skin:0xa06a3a,torso:0x1a1a20,pants:0x22222c,shoe:0xffffff,arm:0x1a1a20,belly:0xc98d54,torsoR:.5,legR:.17,headScale:1.16});
 chain(r.body,1.52,.24);
 /* MARMOTTE, pas ours (24 dec.) : tete ronde, museau court et
    plat, joues gonflees, petites oreilles presque cachees dans
    la fourrure, deux grandes incisives blanches, moustaches */
 sph(r.head,.37,0x8a5a33,0,.2,0,1.05,.95,.95);
 sph(r.head,.2,0xe0aa6e,0,.04,.26,1.15,.75,.62); /* museau court plat */
 sph(r.head,.05,0x3a2415,0,.13,.42,1.25,.8,.7); /* petit nez pres de la bouche */
 [-1,1].forEach(function(s){sph(r.head,.17,0xc98d54,s*.27,.02,.18,1,.9,.8)}); /* joues */
 box(r.head,.055,.11,.03,0xffffff,-.032,-.1,.4); /* incisives */
 box(r.head,.055,.11,.03,0xffffff,.032,-.1,.4);
 eyes(r.head,.14,.3,.31,.062);
 [-1,1].forEach(function(s){
  sph(r.head,.065,0x8a5a33,s*.32,.44,-.04); /* petites oreilles cachees */
  sph(r.head,.035,0xd9a066,s*.32,.44,.01);
  [-.04,0,.04].forEach(function(dy){ /* moustaches */
   var wh=cyl(r.head,.006,.006,.3,0xf5e8d0,s*.34,.05+dy,.36);
   wh.rotation.z=s*(Math.PI/2-.18);wh.rotation.y=-s*.35;
  });
 });
 cap(r.head,0x14141c,.48,-.02);
 textBadge(r.head,"MOMO",.44,.15,0,.52,.34,"rgba(0,0,0,0)","#ffffff",-.18);
 textBadge(r.body,"MOMO",.44,.15,.18,1.16,.5,"rgba(0,0,0,0)","#ffd95e");
 var band=torus(r.head,.4,.045,0x222228,0,.34,0);band.rotation.z=0;band.scale.set(1,1,.55); /* casque DJ */
 [-1,1].forEach(function(s){
  var cup=cyl(r.head,.15,.15,.1,0xffc93c,s*.4,.24,0,{metalness:.6,roughness:.35});
  cup.rotation.z=Math.PI/2;
 });
 [-1,1].forEach(function(sd){
  var glow=torus(r.head,.11,.022,0x37e0ff,sd*.46,.24,0,{emissive:0x37e0ff,emissiveIntensity:1.1});
  glow.rotation.y=Math.PI/2;
 });
 var pad=box(r.armR,.38,.06,.3,0x222228,0,-.82,.14);       /* pad DJ */
 [0xff6bb5,0x37e0ff,0x7CFC9B,0xffc93c].forEach(function(c,i){
  box(r.armR,.07,.03,.07,c,-.09+(i%2)*.18,-.78,.08+Math.floor(i/2)*.13,{emissive:c,emissiveIntensity:.7});
 });
 r.weapon=pad;
 return r;
}
function buildThai(){
 var r=humanoid({skin:0xa87c4f,torso:0x7a4a2a,pants:0x5a3420,shoe:0xffc93c,arm:0xa87c4f,
  torsoR:.56,shoulder:.66,armR:.17,handR:.17,legR:.2,headScale:1.02});
 sph(r.body,.52,0xb98d5c,0,1.24,.14,1,1,.8);               /* gros ventre */
 torus(r.body,.3,.05,0xffc93c,0,1.6,.34,{metalness:.85,roughness:.25}).rotation.x=1.15;
 cyl(r.body,.13,.13,.05,0xffc93c,0,1.3,.55,{metalness:.85,roughness:.25}).rotation.x=Math.PI/2;
 /* deuxième paire de bras (comme sur son image) */
 [r.armL,r.armR].forEach(function(arm,i){
  var s=i===0?-1:1,extra=grp(r.body,s*.58,1.34,-.08);
  caps(extra,.12,.36,0xa87c4f,0,-.3,0);sph(extra,.13,0xa87c4f,0,-.62,0);
  extra.rotation.z=s*-.5;r[i===0?"armL2":"armR2"]=extra;
 });
 sph(r.head,.44,0xa87c4f,0,.26,0,1,1,.95);
 [-1,1].forEach(function(s){                              /* grandes oreilles */
  var ear=sph(r.head,.36,0x8a6238,s*.46,.28,-.08,.32,1.15,.95);
  sph(r.head,.27,0xc4a4b4,s*.52,.28,-.02,.22,1,.8);
  var tusk=cone(r.head,.06,.5,0xfff6e0,s*.24,-.16,.4);tusk.rotation.x=2.5;tusk.rotation.z=s*-.35;
 });
 r.trunk=tube(r.head,[[0,.16,.4],[0,-.2,.58],[.04,-.62,.55],[.14,-.92,.4]],.13,0xa87c4f);
 [[0,-.28,.6],[.03,-.55,.57],[.1,-.8,.47]].forEach(function(q){
  torus(r.head,.125,.022,0x8a6238,q[0],q[1],q[2]).rotation.x=Math.PI/2-.3;});
 sph(r.head,.12,0x8a6238,.16,-.95,.38);
 eyes(r.head,.19,.42,.38,.065);
 var band=torus(r.head,.45,.06,0xffc93c,0,.52,0,{metalness:.85,roughness:.25});
 band.rotation.x=Math.PI/2-.25;
 sph(r.head,.09,0xb06be8,0,.66,.36,1,1,.6,{emissive:0x8a3ffc,emissiveIntensity:.6});
 [r.armL,r.armR].forEach(function(arm){                    /* baguettes de tambour */
  var st=cyl(arm,.03,.035,.55,0xd9a066,0,-.95,.16);st.rotation.x=-.7;
  sph(arm,.06,0xffffff,0,-1.16,.34);
 });
 textBadge(r.head,"THAÏ-THAÏ",.52,.14,0,.56,.42,"rgba(0,0,0,0)","#2e1e00",-.25);
 [-1,1].forEach(function(sd){                              /* tambours dorés */
  var drum=cyl(r.body,.3,.34,.42,0x7a4a2a,sd*.62,.48,.42);
  cyl(r.body,.31,.31,.045,0xf2dfae,sd*.62,.71,.42);
  torus(r.body,.32,.025,0xffc93c,sd*.62,.62,.42,{metalness:.85,roughness:.25}).rotation.x=Math.PI/2;
 });
 r.root.scale.setScalar(1.22);
 return r;
}
function buildAlybaby(){
 var r=humanoid({skin:0xf2c14e,torso:0x2a1428,pants:0xf2c14e,shoe:0xff6bb5,arm:0x2a1428,torsoR:.38,legR:.12,headScale:1.12});
 var skirt=cone(r.body,.52,.55,0xff6bb5,0,1.02,0);skirt.rotation.x=Math.PI;
 var skirt2=cone(r.body,.44,.4,0xff8ac2,0,1.12,0);skirt2.rotation.x=Math.PI;
 [r.armL,r.armR].forEach(function(arm){
  sph(arm,.06,0xa86a2a,.06,-.4,.1,1,1,.5);sph(arm,.05,0xa86a2a,-.05,-.62,.09,1,1,.5);});
 [r.legL,r.legR].forEach(function(leg){
  sph(leg,.07,0xa86a2a,.07,-.35,.11,1,1,.5);sph(leg,.055,0xa86a2a,-.06,-.66,.1,1,1,.5);});
 box(r.body,.34,.4,.06,0x1a1018,0,1.42,.3);
 textBadge(r.body,"A",.3,.3,-.12,1.4,.35,"rgba(0,0,0,0)","#ffd95e");
 box(r.body,.38,.045,.025,0xff4f9e,0,1.16,.34);
 chain(r.body,1.6,.18);
 var neck=cyl(r.body,.16,.2,.85,0xf2c14e,0,2.05,.02);neck.rotation.x=.1;  /* long cou */
 [[-.1,1.9,.16],[.12,2.2,.14],[-.05,2.38,.15]].forEach(function(p){
  sph(r.body,.075,0xa86a2a,p[0],p[1],p[2],1,1,.45);        /* taches */
 });
 r.head.position.y=2.42;
 sph(r.head,.3,0xf2c14e,0,.18,0,.9,1,1);
 sph(r.head,.19,0xf7d98a,0,.02,.26,.95,.8,.95);            /* museau */
 sph(r.head,.04,0xa86a2a,-.07,.08,.42);sph(r.head,.04,0xa86a2a,.07,.08,.42);
 eyes(r.head,.13,.3,.24,.07);
 [-1,1].forEach(function(s){
  cyl(r.head,.035,.045,.24,0xa86a2a,s*.13,.52,0);          /* ossicônes */
  sph(r.head,.07,0x8a5220,s*.13,.66,0);
  var ear=sph(r.head,.13,0xf2c14e,s*.3,.34,0,1,.55,.7);ear.rotation.z=s*-.5;
  sph(r.head,.05,0xa86a2a,s*.2,.12,.22,1,1,.4);
 });
 cap(r.head,0xff4f9e,.42,-.04,0xff4f9e);
 textBadge(r.head,"ALYBABY",.46,.13,0,.46,.29,"rgba(0,0,0,0)","#ffffff",-.18);
 [-1,1].forEach(function(sd){
  torus(r.head,.075,.018,0xffc93c,sd*.31,.08,.08,{metalness:.85,roughness:.25});
  box(r.head,.11,.025,.02,0x1a1208,sd*.15,.4,.27).rotation.z=sd*-.35; /* cils */
 });
 cone(r.head,.1,.2,0xff8ac2,-.16,.62,.1).rotation.z=1.1;   /* nœud papillon */
 cone(r.head,.1,.2,0xff8ac2,.16,.62,.1).rotation.z=-1.1;
 mic(r.armR,0xff6bb5);r.armR.rotation.x=-.8;
 r.tail=tube(r.body,[[0,1.1,-.3],[.15,.7,-.55],[.2,.45,-.5]],.04,0xf2c14e);
 sph(r.body,.08,0x8a5220,.2,.4,-.5);
 return r;
}
function buildChipi(){
 var r=humanoid({skin:0xf5f0e8,torso:0x1c1c22,pants:0x2a2a34,shoe:0x222222,arm:0xf5f0e8,belly:0xffffff,torsoR:.42,legR:.14,headScale:1.22});
 box(r.body,.05,.55,.03,0xffc93c,-.2,1.36,.36);box(r.body,.05,.55,.03,0xffc93c,.2,1.36,.36);
 textBadge(r.body,"🌴",.24,.24,.24,1.28,.39,"rgba(0,0,0,0)","#ffd95e");
 chain(r.body,1.56,.2);
 sph(r.head,.36,0xf5f0e8,0,.2,0,1,.92,.95);
 sph(r.head,.18,0xffffff,0,.02,.28,1.1,.75,.7);
 cone(r.head,.045,.05,0xff8aa8,0,.1,.44).rotation.x=Math.PI/2;
 eyes(r.head,.14,.28,.31,.075,0x2a6fd4);
 [-1,1].forEach(function(s){                              /* oreilles de chat */
  var ear=cone(r.head,.15,.34,0xf5f0e8,s*.24,.56,0);ear.rotation.z=s*-.25;
  var inner=cone(r.head,.08,.2,0xffb6c8,s*.24,.54,.07);inner.rotation.z=s*-.25;
  sph(r.head,.09,0xd8c8b8,s*.18,.44,.2,1,.6,.5);           /* taches */
 });
 var hat=grp(r.head,0,.5,0);hat.rotation.z=.08;            /* chapeau de paille */
 cyl(hat,.46,.48,.045,0xe8c87a,0,0,0);
 cyl(hat,.27,.3,.2,0xe8c87a,0,.1,0);
 torus(hat,.29,.035,0x8a5a2a,0,.02,0).rotation.x=Math.PI/2;
 cone(r.body,.09,.16,0xe8262d,-.1,1.68,.36).rotation.z=1.35; /* nœud papillon */
 cone(r.body,.09,.16,0xe8262d,.1,1.68,.36).rotation.z=-1.35;
 [r.armL,r.armR].forEach(function(arm){
  var st=cyl(arm,.025,.03,.5,0xd9a066,0,-.92,.14);st.rotation.x=-.7;
 });
 [-1,1].forEach(function(sd){
  for(var wi=0;wi<3;wi++){
   var wh=cyl(r.head,.008,.008,.34,0xffffff,sd*.3,.02+wi*.05,.42);
   wh.rotation.z=sd*(Math.PI/2-.18+wi*.16);wh.rotation.y=sd*-.35;
  }
 });
 r.tail=tube(r.body,[[0,1.0,-.32],[.35,.75,-.6],[.55,1.15,-.62]],.055,0xf5f0e8);
 sph(r.body,.06,0xd8c8b8,.47,.92,-.62);sph(r.body,.055,0xd8c8b8,.55,1.18,-.62);
 r.root.scale.setScalar(.88);
 return r;
}
function buildRiri(){
 var r=humanoid({skin:0xf7e3c2,torso:0xf2ede2,pants:0xe8e0d0,shoe:0x8a5a2a,arm:0xf2ede2,torsoR:.44,legR:.14,headScale:1.2});
 box(r.body,.4,.55,.08,0xffffff,0,1.36,.32);
 sph(r.body,.07,0xe8262d,0,1.42,.42);                      /* pendentif rouge */
 chain(r.body,1.58,.2);
 for(var i=0;i<14;i++){                                    /* piquants */
  var a=(i/14)*Math.PI*1.5-.4,y=1.15+ (i%4)*.28;
  var sp=cone(r.body,.07,.34,i%2?0x6e4a2a:0x8a6238,Math.sin(a)*.42,y,-.3-Math.abs(Math.cos(a))*.12);
  sp.rotation.x=-1.15;sp.rotation.z=Math.sin(a)*-.5;
 }
 sph(r.head,.34,0xf7e3c2,0,.2,.02,.95,.95,1);
 var muzzle=cone(r.head,.15,.36,0xf7e3c2,0,.06,.42);muzzle.rotation.x=Math.PI/2+.15;
 sph(r.head,.05,0x3a2a1c,0,.02,.6);
 for(var j=0;j<10;j++){                                    /* piquants tête */
  var b=(j/10)*Math.PI*1.4-.2;
  var sp2=cone(r.head,.06,.3,j%2?0x6e4a2a:0x8a6238,Math.sin(b)*.32,.3+Math.cos(b)*.14,-.24);
  sp2.rotation.x=-1.2;
 }
 sunglasses(r.head,.3,.3,.52);
 var scarf=torus(r.body,.3,.075,0xd42a2a,0,1.7,.1);scarf.rotation.x=Math.PI/2-.2;
 box(r.body,.14,.42,.04,0xb81f1f,.24,1.42,.36).rotation.z=-.15;
 cap(r.head,0xd42a2a,.46,-.06,0xd42a2a);
 textBadge(r.head,"RIRI",.4,.14,0,.5,.31,"rgba(0,0,0,0)","#ffffff",-.18);
 box(r.body,.05,.58,.025,0xd8c8a8,-.18,1.34,.38);box(r.body,.05,.58,.025,0xd8c8a8,.18,1.34,.38);
 r.root.scale.setScalar(.9);
 return r;
}

/* ---------- ennemis 3D ---------- */
function monsterBase(skin,torso,pants){
 return humanoid({skin:skin,torso:torso,pants:pants||0x2a2a34,shoe:0x222222,arm:skin,torsoR:.48,armR:.16,legR:.17,belt:0x1c1426,headScale:1.18});
}
function angryEyes(head,x,y,z){
 eyes(head,x,y,z,.065,0xd42a2a);
 box(head,.15,.04,.03,0x1a1208,-x,y+.11,z+.02).rotation.z=-.45;
 box(head,.15,.04,.03,0x1a1208,x,y+.11,z+.02).rotation.z=.45;
}
function buildCrab(){
 var r=monsterBase(0xe84a30,0xc23a24);
 sph(r.body,.55,0xe84a30,0,1.3,0,1.25,.85,.9);
 sph(r.body,.42,0xf7b08a,0,1.18,.3,1.1,.8,.55);
 [-1,1].forEach(function(s){
  cyl(r.head,.035,.035,.3,0xc23a24,s*.16,.42,.1);
  sph(r.head,.1,0xffffff,s*.16,.6,.12);sph(r.head,.05,0x1a1208,s*.16,.6,.2);
  var claw=grp(s<0?r.armL:r.armR,0,-.78,.1);              /* grosses pinces */
  sph(claw,.26,0xe84a30,0,0,0,1,1.15,.8);
  cone(claw,.13,.34,0xf06040,s*.12,.24,.05).rotation.z=s*-.5;
  cone(claw,.1,.28,0xf06040,s*-.1,.22,.05).rotation.z=s*.45;
  for(var i=0;i<3;i++){                                    /* pattes */
   var leg=cyl(r.body,.045,.03,.7,0xc23a24,s*.62,.62,-.25+i*.28);
   leg.rotation.z=s*1.05;leg.rotation.x=(i-1)*.4;
  }
 });
 sph(r.head,.3,0xe84a30,0,.14,0,1.2,.75,.9);
 box(r.head,.3,.05,.04,0x7a1c10,0,.02,.27);
 return r;
}
function buildOctopus(){
 var r=monsterBase(0x8a4fd4,0x6d28b8);
 sph(r.body,.5,0x8a4fd4,0,1.32,0,1,1.05,.92);
 sph(r.head,.46,0x9a5fe8,0,.3,0,1,1.1,.95);               /* dôme */
 sph(r.head,.12,0xc49aff,-.2,.62,.3,1,1,.4);sph(r.head,.09,0xc49aff,.24,.5,.32,1,1,.4);
 angryEyes(r.head,.17,.34,.4);
 var mouth=torus(r.head,.1,.025,0x3a1470,0,.08,.42);mouth.rotation.z=0;mouth.scale.set(1,.7,1);
 for(var i=0;i<6;i++){                                     /* tentacules */
  var a=(i/6)*Math.PI*2;
  tube(r.body,[[Math.sin(a)*.4,.95,Math.cos(a)*.35],[Math.sin(a)*.72,.5,Math.cos(a)*.6],
   [Math.sin(a)*.85,.16,Math.cos(a)*.72]],.09,0x7a3fc4);
 }
 r.legL.visible=r.legR.visible=false;
 return r;
}
function buildParrot(){
 var r=monsterBase(0x2ea85c,0xe8262d);
 sph(r.body,.44,0x2ea85c,0,1.3,0,1,1.1,.9);
 sph(r.body,.34,0xf7e37a,0,1.22,.26,1,1.05,.55);
 [-1,1].forEach(function(s){                              /* ailes */
  var w=sph(r.body,.34,0x1e7a9e,s*.52,1.34,-.05,.35,1.25,.8);w.rotation.z=s*.35;
 });
 sph(r.head,.33,0x35c468,0,.22,0);
 var beak=cone(r.head,.15,.42,0xf59a23,0,.08,.42);beak.rotation.x=Math.PI/2+.55;
 cone(r.head,.09,.24,0xe87a12,0,-.08,.36).rotation.x=Math.PI/2+.2;
 eyes(r.head,.15,.36,.27,.065);
 [0xe8262d,0xffc93c,0x37e0ff].forEach(function(c,i){       /* crête */
  var f=cone(r.head,.06,.4,c,(i-1)*.13,.62,-.08);f.rotation.x=-.45;f.rotation.z=(i-1)*-.3;
 });
 var patch=cyl(r.head,.08,.08,.03,0x0a0a0a,.16,.36,.3);patch.rotation.x=Math.PI/2;
 [0xe8262d,0x1e7a9e,0xffc93c].forEach(function(c,i){       /* queue */
  var t=box(r.body,.13,.85,.04,c,(i-1)*.15,.62,-.42);t.rotation.x=.5;t.rotation.z=(i-1)*.18;
 });
 return r;
}
function buildBoar(){
 var r=monsterBase(0x7a5230,0x5a3a22);
 sph(r.body,.5,0x7a5230,0,1.3,0,1.05,1,.95);
 sph(r.head,.38,0x8a6238,0,.2,0,1,.95,1);
 var snout=cyl(r.head,.17,.2,.24,0xd98a9e,0,.04,.36);snout.rotation.x=Math.PI/2;
 sph(r.head,.04,0x8a4a5e,-.07,.04,.49);sph(r.head,.04,0x8a4a5e,.07,.04,.49);
 [-1,1].forEach(function(s){
  var tusk=cone(r.head,.045,.3,0xfff6e0,s*.24,-.12,.3);tusk.rotation.x=2.6;tusk.rotation.z=s*-.4;
  var ear=cone(r.head,.12,.26,0x7a5230,s*.28,.52,0);ear.rotation.z=s*-.4;
 });
 angryEyes(r.head,.16,.36,.32);
 for(var i=0;i<5;i++){var m=cone(r.head,.06,.3,0x3a2412,(i-2)*.09,.58,-.1-Math.abs(i-2)*.03);m.rotation.x=-.35}
 return r;
}
function buildScorpion(){
 var r=monsterBase(0x3fa9c9,0x2a7a9e);
 sph(r.body,.48,0x3fa9c9,0,1.28,0,1.05,1,.95,{roughness:.3,metalness:.25});
 sph(r.body,.34,0x9fe8ff,0,1.2,.3,1,1,.5,{emissive:0x37c8ff,emissiveIntensity:.35});
 sph(r.head,.34,0x3598b8,0,.2,0);
 angryEyes(r.head,.15,.32,.3);
 [-1,1].forEach(function(s){
  var claw=grp(s<0?r.armL:r.armR,0,-.78,.1);
  sph(claw,.22,0x3fa9c9,0,0,0,1,1.1,.8,{roughness:.3,metalness:.25});
  cone(claw,.1,.3,0x9fe8ff,s*.1,.22,.04).rotation.z=s*-.5;
  cone(r.body,.09,.34,0x9fe8ff,s*.3,1.74,-.28,{emissive:0x37c8ff,emissiveIntensity:.4}).rotation.x=-.5;
 });
 r.tail=tube(r.body,[[0,1.1,-.4],[.1,1.75,-.75],[.05,2.35,-.55],[0,2.6,-.15]],.1,0x3598b8);
 cone(r.body,.11,.4,0x9fe8ff,0,2.66,.02,{emissive:0x37c8ff,emissiveIntensity:.7}).rotation.x=1.1;
 return r;
}
function buildSpider(){
 var r=monsterBase(0x3a2a4a,0x2a1e38);
 sph(r.body,.52,0x3a2a4a,0,1.26,-.18,1,1,1.1);
 sph(r.body,.3,0xb06be8,0,1.42,-.5,1,.8,.5,{emissive:0x8a3ffc,emissiveIntensity:.45});
 sph(r.head,.32,0x46345c,0,.2,.05);
 [-1,1].forEach(function(s){
  sph(r.head,.075,0xff2a3a,s*.13,.3,.3,{emissive:0xff2a3a,emissiveIntensity:.8});
  sph(r.head,.05,0xff2a3a,s*.24,.42,.24,{emissive:0xff2a3a,emissiveIntensity:.8});
  cone(r.head,.05,.26,0xffffff,s*.13,-.08,.3).rotation.x=Math.PI;
  for(var i=0;i<4;i++){                                    /* 8 pattes */
   var leg=cyl(r.body,.04,.025,1.05,0x2a1e38,s*.68,.95,-.42+i*.3);
   leg.rotation.z=s*1.15;leg.rotation.x=(i-1.5)*.35;
  }
 });
 r.armL.visible=r.armR.visible=false;
 return r;
}
function buildSnake(){
 var root=new THREE.Group(),body=grp(root,0,0,0);
 [0.62,0.48,0.34].forEach(function(rr,i){                  /* anneaux enroulés */
  var t=torus(body,rr,.17,i%2?0x2e8a4f:0x35a85c,0,.18+i*.27,0);t.rotation.x=Math.PI/2;
 });
 var neck=tube(body,[[0,.7,-.1],[.05,1.25,.05],[0,1.72,.18]],.16,0x35a85c);
 var hood=sph(body,.42,0x2e8a4f,0,1.86,-.12,1.15,1.25,.38); /* capuchon cobra */
 sph(body,.3,0xf7e37a,0,1.8,.02,1,1.15,.4);
 var head=grp(body,0,1.95,.16);
 sph(head,.27,0x3cb868,0,0,0,.95,.85,1.15);
 sph(head,.16,0x3cb868,0,-.08,.26,1,.7,1);
 eyes(head,.12,.1,.22,.06,0xd42a2a);
 box(head,.035,.02,.3,0xe8262d,0,-.12,.48);                /* langue */
 box(head,.03,.02,.14,0xe8262d,-.05,-.12,.66).rotation.y=.4;
 box(head,.03,.02,.14,0xe8262d,.05,-.12,.66).rotation.y=-.4;
 return{root:root,body:body,head:head,armL:grp(body,-.4,1.4,0),armR:grp(body,.4,1.4,0),
  legL:grp(body,0,0,0),legR:grp(body,0,0,0),tail:neck};
}
function buildShark(){
 var r=monsterBase(0x7a93a8,0x5a7388);
 sph(r.body,.48,0x7a93a8,0,1.3,0,1,1.12,.92);
 sph(r.body,.36,0xf2f5f7,0,1.22,.28,1,1.1,.55);
 sph(r.head,.38,0x7a93a8,0,.24,0,1,.95,1.1);
 var snout=cone(r.head,.24,.5,0x7a93a8,0,.16,.48);snout.rotation.x=Math.PI/2+.18;snout.scale.y=1;
 sph(r.head,.24,0xf2f5f7,0,-.1,.3,1,.6,1.1);
 for(var i=0;i<7;i++){                                     /* dents */
  cone(r.head,.035,.13,0xffffff,-.18+i*.06,-.06,.52-Math.abs(i-3)*.035).rotation.x=Math.PI;
 }
 angryEyes(r.head,.2,.38,.3);
 var fin=cone(r.body,.2,.55,0x5a7388,0,1.78,-.34);fin.rotation.x=-.4;fin.scale.z=.35;
 var tail=cone(r.body,.3,.7,0x5a7388,0,.55,-.5);tail.rotation.x=2.5;tail.scale.z=.3;
 [r.armL,r.armR].forEach(function(arm,i){                  /* nageoires */
  var f=cone(arm,.17,.6,0x5a7388,0,-.55,0);f.rotation.x=Math.PI;f.scale.z=.35;
 });
 return r;
}
function buildGorilla(){
 var r=monsterBase(0x3c3c44,0x2c2c34);
 sph(r.body,.56,0x3c3c44,0,1.3,0,1.12,1.05,.95);
 sph(r.body,.4,0x8a7a6a,0,1.34,.32,1.05,.95,.5);
 r.armL.scale.set(1.25,1.3,1.25);r.armR.scale.set(1.25,1.3,1.25);
 sph(r.head,.37,0x3c3c44,0,.22,0,1,1,.95);
 sph(r.head,.25,0x8a7a6a,0,.02,.26,1.05,.8,.7);
 box(r.head,.44,.13,.14,0x2c2c34,0,.4,.26);                /* arcade */
 eyes(r.head,.14,.3,.33,.055,0xd42a2a);
 sph(r.head,.05,0x5a4a3a,-.07,.08,.46);sph(r.head,.05,0x5a4a3a,.07,.08,.46);
 [-1,1].forEach(function(s){sph(r.head,.12,0x3c3c44,s*.37,.26,0,.5,1,1)});
 return r;
}
function buildCrocAncien(){
 var r=buildFifi();
 r.root.scale.setScalar(1.22);
 r.head.children.forEach(function(c){if(c.position.y>.48&&c.geometry&&c.geometry.type==="SphereGeometry")c.visible=false});
 for(var i=0;i<5;i++){                                     /* crête d'épines */
  var sp=cone(r.body,.09,.36,0x1e4a28,0,1.78-i*.16,-.3-i*.14);sp.rotation.x=-.55;
 }
 sph(r.head,.05,0xff2a3a,-.17,.56,.16,{emissive:0xff2a3a,emissiveIntensity:.7});
 sph(r.head,.05,0xff2a3a,.17,.56,.16,{emissive:0xff2a3a,emissiveIntensity:.7});
 return r;
}
function buildJelly(){
 var root=new THREE.Group(),body=grp(root,0,0,0);
 var dome=sph(body,.52,0xff9ed2,0,1.72,0,1,1.05,1,
  {transparent:true,opacity:.72,roughness:.2,emissive:0xff4fa8,emissiveIntensity:.35});
 sph(body,.26,0xffe14d,0,1.66,0,1,1,1,{emissive:0xffc93c,emissiveIntensity:.9});
 var head=grp(body,0,1.72,0);
 eyes(head,.17,.02,.46,.07,0x3a1470);
 var mouth=torus(head,.09,.022,0x8a1c5c,0,-.18,.47);mouth.rotation.z=Math.PI;mouth.scale.set(1,.7,1);
 var tent=[];
 for(var i=0;i<8;i++){
  var a=(i/8)*Math.PI*2;
  var t=tube(body,[[Math.sin(a)*.38,1.42,Math.cos(a)*.38],[Math.sin(a)*.5,.9,Math.cos(a)*.5],
   [Math.sin(a)*.42,.42,Math.cos(a)*.42]],.055,i%2?0xff6bb5:0xb06be8,
   {transparent:true,opacity:.85,emissive:i%2?0xff4fa8:0x8a3ffc,emissiveIntensity:.4});
  tent.push(t);
 }
 var light=new THREE.PointLight(0xff6bb5,6,7);light.position.set(0,1.7,.4);body.add(light);
 return{root:root,body:body,head:head,armL:grp(body,-.45,1.5,0),armR:grp(body,.45,1.5,0),
  legL:grp(body,0,0,0),legR:grp(body,0,0,0),tentacles:tent,floaty:true};
}
function buildTiger(){
 var r=monsterBase(0xf59a23,0xe87a12);
 sph(r.body,.48,0xf59a23,0,1.3,0,1.05,1.05,.92);
 sph(r.body,.34,0xfff2e0,0,1.22,.3,1,1.05,.55);
 [-.3,0,.3].forEach(function(x){box(r.body,.09,.5,.05,0x2a1c10,x,1.42,.4)}); /* rayures */
 sph(r.head,.37,0xf59a23,0,.22,0,1,.95,.95);
 sph(r.head,.22,0xfff2e0,0,.0,.28,1.05,.8,.7);
 cone(r.head,.055,.06,0xd45a7a,0,.1,.46).rotation.x=Math.PI/2;
 angryEyes(r.head,.15,.34,.31);
 [-1,1].forEach(function(s){
  var ear=cone(r.head,.13,.26,0xf59a23,s*.26,.54,0);ear.rotation.z=s*-.3;
  sph(r.head,.06,0xffb6c8,s*.26,.5,.08);
  box(r.head,.2,.045,.04,0x2a1c10,s*.3,.14,.3).rotation.z=s*-.5;
 });
 box(r.head,.07,.24,.04,0x2a1c10,0,.52,.3);
 r.tail=tube(r.body,[[0,1.05,-.4],[.4,.7,-.7],[.62,1.2,-.75]],.06,0xf59a23);
 sph(r.body,.09,0x2a1c10,.62,1.26,-.75);
 return r;
}
function buildKraken(){
 var r=monsterBase(0x12886e,0x0a5e4a);
 sph(r.body,.56,0x14a87e,0,1.3,0,1.05,1.05,.95);
 sph(r.body,.4,0x9fe8d8,0,1.2,.3,1,1,.5,{emissive:0x2ee6c8,emissiveIntensity:.25});
 sph(r.head,.5,0x18b88a,0,.34,0,1,1.12,.95);               /* dôme géant */
 [[-.22,.7,.34,.11],[.26,.56,.36,.09],[0,.86,.2,.08]].forEach(function(q){
  sph(r.head,q[3],0x9fe8d8,q[0],q[1],q[2],1,1,.4);});
 angryEyes(r.head,.19,.38,.44);
 var mouth=torus(r.head,.13,.03,0x063e30,0,.1,.46);mouth.scale.set(1,.7,1);
 for(var i=0;i<5;i++){                                     /* couronne des abysses */
  var a=(i/5)*Math.PI*2;
  cone(r.head,.07,.34,0xffc93c,Math.sin(a)*.3,.88,Math.cos(a)*.3,{metalness:.85,roughness:.25});
 }
 torus(r.head,.34,.045,0xffc93c,0,.78,0,{metalness:.85,roughness:.25}).rotation.x=Math.PI/2;
 var tent=[];
 for(var j=0;j<8;j++){                                     /* 8 tentacules */
  var b=(j/8)*Math.PI*2;
  var t=tube(r.body,[[Math.sin(b)*.44,.98,Math.cos(b)*.38],[Math.sin(b)*.82,.52,Math.cos(b)*.68],
   [Math.sin(b)*.98,.14,Math.cos(b)*.84]],.105,j%2?0x0f7a5e:0x14a87e);
  tent.push(t);
  sph(r.body,.07,0x9fe8d8,Math.sin(b)*.98,.16,Math.cos(b)*.84);
  sph(r.body,.055,0x9fe8d8,Math.sin(b)*.82,.5,Math.cos(b)*.68);
  sph(r.body,.05,0x9fe8d8,Math.sin(b)*.6,.78,Math.cos(b)*.5);
 }
 var tri=grp(r.armR,0,-.8,.12);tri.rotation.x=-.35;        /* trident */
 cyl(tri,.035,.035,1.15,0xffc93c,0,.3,0,{metalness:.85,roughness:.25});
 [-.16,0,.16].forEach(function(x){
  cyl(tri,.025,.025,.42,0xffc93c,x,1.05,0,{metalness:.85,roughness:.25});
  cone(tri,.05,.18,0xffe9a8,x,1.34,0,{metalness:.9,roughness:.2});
 });
 box(tri,.4,.05,.05,0xffc93c,0,.86,0,{metalness:.85,roughness:.25});
 r.legL.visible=r.legR.visible=false;
 r.tentacles=tent;r.weapon=tri;r.root.scale.setScalar(1.28);
 return r;
}
function buildPanther(){
 var r=monsterBase(0x241a38,0x1a1228);
 sph(r.body,.47,0x2a1e44,0,1.3,0,1,1.08,.92);
 sph(r.body,.33,0x46345e,0,1.22,.28,1,1.05,.55);
 [[-.26,1.5,.38],[.24,1.34,.4],[-.14,1.12,.42],[.3,1.56,.32]].forEach(function(q){
  sph(r.body,.075,0x6d28b8,q[0],q[1],q[2],1,1,.4,{emissive:0x8a3ffc,emissiveIntensity:.35});});
 var collar=torus(r.body,.3,.045,0xffc93c,0,1.62,.18,{metalness:.85,roughness:.25});
 collar.rotation.x=1.15;
 sph(r.head,.36,0x2a1e44,0,.22,0,1,.95,.95);
 sph(r.head,.2,0x46345e,0,.0,.28,1.05,.8,.7);
 cone(r.head,.05,.06,0xd45a9e,0,.1,.46).rotation.x=Math.PI/2;
 [-1,1].forEach(function(sd){
  sph(r.head,.065,0xb06be8,sd*.15,.34,.3,{emissive:0x8a3ffc,emissiveIntensity:1});
  sph(r.head,.03,0x0a0618,sd*.15,.34,.36);
  var ear=cone(r.head,.13,.3,0x241a38,sd*.26,.56,0);ear.rotation.z=sd*-.3;
  sph(r.head,.06,0x8a5a9e,sd*.26,.52,.07);
  cone(r.head,.04,.2,0xffffff,sd*.12,-.14,.4).rotation.x=Math.PI; /* crocs */
  var claw=grp(sd<0?r.armL:r.armR,0,-.8,.08);              /* griffes */
  [-.09,0,.09].forEach(function(x){
   cone(claw,.035,.26,0xe8e0ff,x,-.1,.05,{metalness:.6,roughness:.3}).rotation.x=Math.PI;
  });
 });
 r.tail=tube(r.body,[[0,1.05,-.4],[.45,.75,-.72],[.7,1.35,-.8]],.06,0x241a38);
 sph(r.body,.09,0xb06be8,.7,1.42,-.8,{emissive:0x8a3ffc,emissiveIntensity:.6});
 return r;
}
function buildGolem(){
 var r=monsterBase(0x6a6e7a,0x54585f);
 var chest=box(r.body,.95,.95,.72,0x6a6e7a,0,1.34,0,{roughness:.95,flatShading:true});
 chest.rotation.y=.06;
 var core=add(r.body,new THREE.OctahedronGeometry(.24,0),
  M(0xb06be8,{roughness:.15,emissive:0x8a3ffc,emissiveIntensity:1.1,flatShading:true}),0,1.36,.42);
 core.scale.y=1.5;r.core=core;
 [-1,1].forEach(function(sd){
  var sh=add(r.body,new THREE.DodecahedronGeometry(.34,0),
   M(0x7a7f8a,{roughness:.95,flatShading:true}),sd*.58,1.72,0); /* épaules roche */
  var fist=sph(sd<0?r.armL:r.armR,.27,0x5a5e66,0,-.82,.04,1,1.1,1,{roughness:.95,flatShading:true});
  cone(r.body,.11,.5,0xb06be8,sd*.34,1.92,-.24,{emissive:0x8a3ffc,emissiveIntensity:.6,flatShading:true}).rotation.x=-.45;
 });
 sph(r.head,.3,0x6a6e7a,0,.18,0,1,.92,.95,{roughness:.95,flatShading:true});
 box(r.head,.42,.12,.16,0x45484f,0,.36,.22);
 [-1,1].forEach(function(sd){
  sph(r.head,.055,0xb06be8,sd*.13,.26,.28,{emissive:0x8a3ffc,emissiveIntensity:1.2});
 });
 cone(r.head,.1,.52,0xb06be8,0,.68,-.05,{emissive:0x8a3ffc,emissiveIntensity:.8,flatShading:true});
 box(r.head,.26,.05,.05,0x2a2c30,0,.0,.29);
 r.armL.scale.set(1.3,1.25,1.3);r.armR.scale.set(1.3,1.25,1.3);
 r.legL.scale.set(1.25,1,1.25);r.legR.scale.set(1.25,1,1.25);
 r.root.scale.setScalar(1.18);
 return r;
}
var BUILDERS={s2f:buildS2F,koko:buildKoko,fifi:buildFifi,momo:buildMomo,thai:buildThai,
 alybaby:buildAlybaby,djindy:buildDJIndy,chipi:buildChipi,riri:buildRiri,pirate:buildPirate,
 crab:buildCrab,octopus:buildOctopus,parrot:buildParrot,boar:buildBoar,scorpion:buildScorpion,
 spider:buildSpider,snake:buildSnake,shark:buildShark,gorilla:buildGorilla,croc:buildCrocAncien,
 jelly:buildJelly,tiger:buildTiger,kraken:buildKraken,panther:buildPanther,golem:buildGolem};

/* ---------- personnages peints (sprites haute qualité animés en 3D) ---------- */
var SPRITE_H={s2f:2.55,koko:2.5,fifi:2.6,momo:2.45,thai:2.9,djindy:2.55,alybaby:2.95,
 chipi:2.45,riri:2.45,pirate:2.85,koro:2.6,lola:2.65,milo:2.6,crab:1.95,octopus:2.3,parrot:2.35,boar:2.0,scorpion:2.0,
 spider:2.05,snake:2.5,shark:2.6,gorilla:2.85,croc:2.55,jelly:2.5,tiger:2.55,kraken:2.9,
 panther:2.55,golem:2.9,axelvolt:2.65,nyxascratch:2.6,vespera:2.65,rustyriff:2.7,kobalt:2.55,morgana:2.65,grimreverb:2.65,zylo:2.65,pixelvenom:2.5,
 tami:2.6,vinny:2.5,safira:2.65,vulkane:2.85,aurelia:2.7,ouf:2.65};
var texCache={};
function loadSpriteTex(kind){
 if(texCache[kind])return texCache[kind];
 var t=new THREE.Texture();
 t.colorSpace=THREE.SRGBColorSpace;
 /* Momo/OUF/VINNY (24 dec.) : sprite .b64 d'abord — sur le site
    de test le .png present peut etre l'ancien (Momo ours) ou
    absent (OUF/VINNY) : jamais un sprite perime ou invisible. */
 var b64First=(kind==="momo"||kind==="ouf"||kind==="vinny");
 function fromB64(done,fail){
  fetch("assets/sprites/"+kind+".png.b64?v=20261224z38")
   .then(function(r){if(!r.ok)throw 0;return r.text()})
   .then(function(txt){
    var bin=atob(txt.replace(/\s+/g,"")),bytes=new Uint8Array(bin.length);
    for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    var url=URL.createObjectURL(new Blob([bytes],{type:"image/png"}));
    new THREE.ImageLoader().load(url,function(img){
     t.image=img;t.needsUpdate=true;if(done)done()},
     undefined,function(){if(fail)fail()});
   }).catch(function(){if(fail)fail()});
 }
 (function loadTry(n){
  if(b64First&&n===0){fromB64(null,function(){loadTry(1)});return}
  new THREE.ImageLoader().load(
   "assets/sprites/"+kind+".png?v=20261224z38",
   function(img){t.image=img;t.needsUpdate=true},undefined,
   function(){
    /* secours .b64 (site de test GitHub : le .png binaire n'y est
       pas, le sprite VINNY/ennemi ne doit jamais etre invisible) */
    if(n===0){
     fetch("assets/sprites/"+kind+".png.b64?v=20261224z38").then(function(r){
      if(!r.ok)throw 0;return r.text()}).then(function(txt){
      var bin=atob(txt.replace(/\s+/g,"")),bytes=new Uint8Array(bin.length);
      for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
      var url=URL.createObjectURL(new Blob([bytes],{type:"image/png"}));
      new THREE.ImageLoader().load(url,function(img){
       t.image=img;t.needsUpdate=true},undefined,
       function(){setTimeout(function(){loadTry(1)},700)});
     }).catch(function(){setTimeout(function(){loadTry(1)},700)});
    }else if(n<6)setTimeout(function(){loadTry(n+1)},700*(n+1));
   });
 })(0);
 t.colorSpace=THREE.SRGBColorSpace;
 t.anisotropy=renderer?Math.min(16,renderer.capabilities.getMaxAnisotropy()):4;
 t.userData.shared=true;texCache[kind]=t;return t;
}
var spritePreloadStarted=false;
function preloadSprites(){
 if(typeof THREE==="undefined"||spritePreloadStarted)return;
 spritePreloadStarted=true;
 /* héros ET ennemis : un ennemi dont le sprite n'est pas encore
    chargé est invisible dans l'arène, on précharge tout — mais
    par petites vagues : lancer les ~40 sprites d'un coup sature
    la file réseau et retarde le fond peint et les modèles 3D
    texturés (héros blanc, fond blanc, ennemis invisibles) */
 /* FLUIDITE : seuls les heros sont precharges en fond, un par
    un en temps mort. Les ennemis du combat en cours sont
    charges en priorite dans setup() ; precharger 40 sprites
    d'un coup saturait le reseau et retardait fond + heros. */
 var kinds=[],i=0; /* equipe seulement via preloadHeroes() */
 (function wave(){
  if(i>=kinds.length)return;
  if(visible){setTimeout(wave,3000);return}
  loadSpriteTex(kinds[i++]);
  setTimeout(wave,700);
 })();
}
function buildSpriteRig(kind,side){
 var h=SPRITE_H[kind]||2.5;
 var root=new THREE.Group(),body=grp(root,0,0,0);
 var tex=loadSpriteTex(kind);
 var geo=new THREE.PlaneGeometry(1,1);geo.translate(0,.5,0);
 var glowMat=new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:0,
  color:side==="hero"?0xffc93c:0xff2a18,depthWrite:false,blending:THREE.AdditiveBlending,
  side:THREE.DoubleSide});
 var glow=new THREE.Mesh(geo,glowMat);glow.position.z=-.04;glow.frustumCulled=false;body.add(glow);
 var mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.06,
  side:THREE.DoubleSide});
 var sprite=new THREE.Mesh(geo,mat);sprite.frustumCulled=false;body.add(sprite);
 var shGeo=new THREE.CircleGeometry(h*.34,24);shGeo.rotateX(-Math.PI/2);
 var shadow=new THREE.Mesh(shGeo,new THREE.MeshBasicMaterial({color:0x140a02,transparent:true,opacity:.42,depthWrite:false}));
 shadow.position.y=.02;shadow.scale.set(1,1,.42);root.add(shadow);
 var rig={root:root,body:body,sprite:sprite,glow:glow,spriteMat:mat,glowMat:glowMat,
  h:h,w:h*.72,flip:1,artDir:side==="hero"?1:-1,
  head:grp(body,0,h*.99,0),armL:grp(body,-.5,1.6,0),armR:grp(body,.5,1.6,0),
  legL:grp(body,-.2,.9,0),legR:grp(body,.2,.9,0),torso:null,floaty:kind==="jelly"};
 function fit(){
  var img=tex.image;
  if(img&&img.width){rig.w=h*img.width/img.height;applySpriteScale(rig,1,1);
   tex.needsUpdate=true;mat.needsUpdate=true;glowMat.needsUpdate=true}
 }
 if(tex.image&&tex.image.width)fit();
 else{var iv=setInterval(function(){if(tex.image&&tex.image.width){clearInterval(iv);fit()}},60);
  setTimeout(function(){clearInterval(iv)},6000)}
 applySpriteScale(rig,1,1);
 return rig;
}
function applySpriteScale(rig,squashY,stretchX){
 if(!rig.sprite)return;
 rig.sprite.scale.set(rig.flip*rig.w*(stretchX||1),rig.h*(squashY||1),1);
 rig.glow.scale.set(rig.flip*rig.w*(stretchX||1),rig.h*(squashY||1),1);
}
function resetFacing(u){
 u.rig.root.rotation.y=u.faceY;
 if(u.rig.sprite&&!u.rig.model3d)u.rig.flip=1;
}

/* ---------- héros 3D texturés validés par Johan ----------
   S2F, Alybaby, DJ INDY RÄ, Momo, Thaï-Thaï, Chipi, Riri,
   Fifi et Koko — les 9 héros tropicaux :
   vrais modèles GLB texturés
   (design d'origine, ~1,2-1,6 Mo, hauteur 1, pieds y=0, face +Z,
   sans squelette dans le fichier). Squelette procédural ajouté
   ici : poids de peau calculés par zones une seule fois au
   chargement, déformation des sommets dans le shader (13 os :
   bassin, torse, tête, bras + avant-bras droit/gauche, cuisse
   + tibia + pied droit/gauche). Démarche humaine : vrais pas
   alternés synchronisés à la distance parcourue (aucun
   glissement), genoux et chevilles articulés, bras en
   opposition avec coudes souples, bassin et épaules en
   contre-rotation, transfert de poids, tête qui vise la cible.
   Léger mobile : aucun calcul CPU par sommet, géométrie et
   textures partagées entre combats, chargement en file
   séquentielle pendant le préchauffage, sprite peint affiché en
   attendant l'arrivée du modèle (jamais de héros invisible), et
   repli définitif sur le sprite si le GLB échoue. Les 9 héros
   tropicaux sont en 3D ; les ennemis restent en sprites peints
   en attendant leurs modèles. */
var HERO_MODELS={s2f:"assets/models/hero-s2f.glb",
 alybaby:"assets/models/hero-alybaby.glb",
 djindy:"assets/models/hero-djindy.glb",
 /* Momo (24 dec., Johan) : l'ancien GLB hero-momo.glb est sculpte
    en OURS (museau long, crocs, grosses oreilles rondes). Retire
    de la liste en attendant sa regeneration depuis le nouveau
    sprite marmotte (museau court plat, grandes incisives, joues,
    moustaches, petites oreilles cachees, meme tenue d'origine) :
    en combat, Momo affiche son sprite marmotte corrige, jamais
    l'ours. Le fichier GLB reste dans assets/models/. */
 thai:"assets/models/hero-thai.glb",
 chipi:"assets/models/hero-chipi.glb",
 riri:"assets/models/hero-riri.glb",
 fifi:"assets/models/hero-fifi.glb",
 koko:"assets/models/hero-koko.glb",
 vinny:"assets/models/hero-vinny.glb",
 /* ennemis/boss 3D valides par Johan (24 dec.) : gorille et
    kraken allèges, ouf buste NON valide donc absent */
 gorilla:"assets/models/foe-gorilla.glb",
 kraken:"assets/models/foe-kraken.glb",
 boar:"assets/models/foe-boar.glb",crab:"assets/models/foe-crab.glb",
 croc:"assets/models/foe-croc.glb"};
/* proportions mesurées sur chaque modèle (hauteur 1, face +Z,
   bras droit du héros côté -X : S2F pointe, Alybaby tient son
   micro, DJ INDY son vinyle, Momo son clavier à deux mains) */
var SKIN_PARAMS={
 s2f:{hip:.44,hipX:.09,waist:.50,shoulderY:.73,shoulderX:.155,
  neck:.815,headHalf:.115,torsoHalf:.145,armMinY:.35,legTop:.43,
  fwdCenter:.04,fwdMaxY:.83,walkArm:.5},
 alybaby:{hip:.40,hipX:.07,waist:.47,shoulderY:.65,shoulderX:.105,
  neck:.72,headHalf:.22,torsoHalf:.105,armMinY:.46,legTop:.31,
  fwdCenter:.04,fwdMaxY:.75,walkArm:.32},
 djindy:{hip:.42,hipX:.09,waist:.48,shoulderY:.71,shoulderX:.165,
  neck:.79,headHalf:.135,torsoHalf:.15,armMinY:.33,legTop:.42,
  fwdCenter:.04,fwdMaxY:.81,walkArm:.45},
 momo:{hip:.36,hipX:.11,waist:.42,shoulderY:.63,shoulderX:.20,
  neck:.71,headHalf:.185,torsoHalf:.235,armMinY:.37,legTop:.37,
  fwdCenter:-.05,fwdMaxY:.52,walkArm:.26},
 /* Thaï-Thaï : éléphant massif à 4 bras, baguettes levées
    jusqu'en haut du modèle (armTop), tambours bas sur les
    côtés qui restent au bassin (voir computeSkinWeights) */
 thai:{hip:.32,hipX:.12,waist:.40,shoulderY:.60,shoulderX:.26,
  neck:.68,headHalf:.27,torsoHalf:.24,armMinY:.30,legTop:.30,
  fwdCenter:.16,fwdMaxY:.62,walkArm:.24,armTop:.98},
 /* Chipi : chat au chapeau, baguettes aux mains, queue derrière
    (backZ : la queue suit le bassin, jamais une jambe) */
 chipi:{hip:.46,hipX:.10,waist:.52,shoulderY:.66,shoulderX:.185,
  neck:.70,headHalf:.16,torsoHalf:.17,armMinY:.34,legTop:.47,
  fwdCenter:.10,fwdMaxY:.66,walkArm:.42,backZ:-.16},
 /* Riri : hérisson en costume, carapace de piquants derrière
    (backZ : les piquants suivent le torse, jamais les bras) */
 riri:{hip:.44,hipX:.10,waist:.50,shoulderY:.66,shoulderX:.17,
  neck:.70,headHalf:.17,torsoHalf:.16,armMinY:.40,legTop:.45,
  fwdCenter:.12,fwdMaxY:.64,walkArm:.40,backZ:-.04},
 /* Fifi : croco massif, main droite levée en V, museau devant,
    queue derrière (backZ : la queue suit le bassin) */
 fifi:{hip:.40,hipX:.11,waist:.47,shoulderY:.68,shoulderX:.23,
  neck:.74,headHalf:.16,torsoHalf:.21,armMinY:.32,legTop:.40,
  fwdCenter:.14,fwdMaxY:.72,walkArm:.34,backZ:-.18},
 /* Koko : singe rappeur, main droite qui pointe, micro dans la
    gauche devant le torse, veste camouflage derrière (backZ) */
 koko:{hip:.42,hipX:.10,waist:.48,shoulderY:.66,shoulderX:.20,
  neck:.72,headHalf:.17,torsoHalf:.19,armMinY:.38,legTop:.42,
  fwdCenter:.08,fwdMaxY:.74,walkArm:.40,backZ:-.20},
 /* VINNY : lapin, longues oreilles jusqu'en haut (elles suivent la
    tete), grosse tete, pouce leve a droite, pagaie hibiscus derriere */
 vinny:{hip:.34,hipX:.09,waist:.40,shoulderY:.57,shoulderX:.17,
  neck:.62,headHalf:.21,torsoHalf:.17,armMinY:.30,legTop:.35,
  fwdCenter:.05,fwdMaxY:.58,walkArm:.42,backZ:-.14},
 gorilla:{hip:.38,hipX:.13,waist:.46,shoulderY:.68,shoulderX:.26,
  neck:.74,headHalf:.18,torsoHalf:.26,armMinY:.26,legTop:.38,
  fwdCenter:.08,fwdMaxY:.72,walkArm:.34},
 kraken:{hip:.30,hipX:.14,waist:.42,shoulderY:.62,shoulderX:.24,
  neck:.72,headHalf:.24,torsoHalf:.24,armMinY:.18,legTop:.30,
  fwdCenter:.10,fwdMaxY:.68,walkArm:.30},
 /* monstres valides : sanglier long, crabe large, crocodile bas */
 boar:{hip:.42,hipX:.12,waist:.50,shoulderY:.66,shoulderX:.20,
  neck:.72,headHalf:.20,torsoHalf:.22,armMinY:.30,legTop:.42,
  fwdCenter:.16,fwdMaxY:.70,walkArm:.30},
 crab:{hip:.34,hipX:.18,waist:.44,shoulderY:.60,shoulderX:.30,
  neck:.68,headHalf:.26,torsoHalf:.30,armMinY:.20,legTop:.34,
  fwdCenter:.12,fwdMaxY:.64,walkArm:.34},
 croc:{hip:.34,hipX:.14,waist:.44,shoulderY:.60,shoulderX:.24,
  neck:.68,headHalf:.22,torsoHalf:.24,armMinY:.22,legTop:.34,
  fwdCenter:.18,fwdMaxY:.66,walkArm:.30}};
function sstep(a,b,x){
 var k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k);
}
/* poids de peau par zones, fondu doux aux articulations pour ne
   jamais déchirer le maillage : épaules, coudes, hanches,
   genoux, chevilles, cou, taille.
   Os : 0 bassin, 1 torse, 2 tête, 3 bras droit, 4 bras gauche,
   5 cuisse droite, 6 cuisse gauche, 7 avant-bras droit,
   8 avant-bras gauche, 9 tibia droit, 10 tibia gauche,
   11 pied droit, 12 pied gauche. Stockés en octets normalisés
   (léger), calculés une fois sur la géométrie partagée. */
function kneeYOf(P){return P.hip*.54}
function ankleYOf(P){return Math.min(.08,P.hip*.2)}
function computeSkinWeights(kind,mesh){
 var geo=mesh.geometry,P=SKIN_PARAMS[kind];
 if(!geo||!P||geo.userData.heroSkinned)return;
 geo.userData.heroSkinned=true;
 var pos=geo.attributes.position,n=pos.count;
 var w0=new Uint8Array(n*4),w1=new Uint8Array(n*4),
  w2=new Uint8Array(n*4),w3=new Uint8Array(n*4);
 mesh.updateMatrix();
 var v=new THREE.Vector3(),w=new Array(13);
 var kneeY=kneeYOf(P),ankleY=ankleYOf(P);
 for(var i=0;i<n;i++){
  v.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrix);
  var x=v.x,y=v.y,z=v.z,ax=Math.abs(x);
  var head=sstep(P.neck-.035,P.neck+.045,y)
   *(1-sstep(P.headHalf,P.headHalf+.05,ax));
  var arm=function(side){
   var sx=side*x;
   var lat=sstep(P.torsoHalf-.06,P.torsoHalf+.09,sx);
   /* main et accessoire devant le torse (poing de S2F, micro,
      vinyle, clavier de Momo) : ils suivent le bras, pas le torse */
   var fwd=sstep(.06,.14,z)*sstep(P.fwdCenter,P.fwdCenter+.05,sx)
    *(1-sstep(P.fwdMaxY,P.fwdMaxY+.06,y));
   return Math.max(lat,fwd)
    *(1-sstep(P.armTop||P.shoulderY+.17,
      (P.armTop||P.shoulderY+.17)+.09,y))
    *sstep(P.armMinY-.045,P.armMinY+.02,y)*(1-head);
  };
  var armR=arm(-1),armL=arm(1);
  /* dos protégé : queue de Chipi, piquants de Riri — ils
     suivent bassin/torse, ni bras ni jambes */
  var back=P.backZ!==undefined&&z<P.backZ;
  if(back){armR=0;armL=0}
  var legTot=(1-sstep(P.legTop-.06,P.legTop+.02,y))
   *Math.max(0,1-armR-armL)*(1-head)*(back?0:1);
  /* tambours de Thaï-Thaï : bas et sur les côtés, ils restent
     posés au bassin pendant que ses 4 bras jouent dessus */
  if(kind==="thai"&&y<.30&&ax>.20){armR=0;armL=0;legTot=0}
  var legL=legTot*sstep(-.035,.035,x),legR=legTot-legL;
  var rem=Math.max(0,1-head-armR-armL-legR-legL);
  var torso=rem*sstep(P.waist-.07,P.waist+.09,y);
  /* coude : l'avant-bras commence à mi-distance de l'épaule,
     la main et son accessoire le suivent entièrement */
  var dR=Math.hypot(x+P.shoulderX,y-P.shoulderY,z),
   dL=Math.hypot(x-P.shoulderX,y-P.shoulderY,z);
  /* fondu large et partiel : un avant-bras a 94% d'un os qui
     tournait fort aplatissait le bras (S2F, 24 dec.) */
  var foreR=armR*sstep(.10,.34,dR)*.8,
   foreL=armL*sstep(.10,.34,dL)*.8;
  /* genou et cheville : la jambe se plie au genou pendant le
     balancement, le pied pousse et se relève à la cheville */
  var shinF=1-sstep(kneeY-.04,kneeY+.04,y),
   footF=1-sstep(ankleY-.022,ankleY+.028,y);
  w[0]=rem-torso;w[1]=torso;w[2]=head;
  w[3]=armR-foreR;w[4]=armL-foreL;
  w[5]=legR*(1-shinF);w[6]=legL*(1-shinF);
  w[7]=foreR;w[8]=foreL;
  w[9]=legR*shinF*(1-footF);w[10]=legL*shinF*(1-footF);
  w[11]=legR*shinF*footF;w[12]=legL*shinF*footF;
  var sum=0,j;for(j=0;j<13;j++)sum+=w[j];
  if(sum<=0){w[0]=1;sum=1}
  var q=new Array(13),qs=0,big=0;
  for(j=0;j<13;j++){q[j]=Math.round(w[j]/sum*255);qs+=q[j];
   if(q[j]>q[big])big=j}
  q[big]+=255-qs;
  w0[i*4]=q[0];w0[i*4+1]=q[1];w0[i*4+2]=q[2];w0[i*4+3]=q[3];
  w1[i*4]=q[4];w1[i*4+1]=q[5];w1[i*4+2]=q[6];w1[i*4+3]=q[7];
  w2[i*4]=q[8];w2[i*4+1]=q[9];w2[i*4+2]=q[10];w2[i*4+3]=q[11];
  w3[i*4]=q[12];w3[i*4+1]=0;w3[i*4+2]=0;w3[i*4+3]=0;
 }
 geo.setAttribute("aSkinW0",new THREE.Uint8BufferAttribute(w0,4,true));
 geo.setAttribute("aSkinW1",new THREE.Uint8BufferAttribute(w1,4,true));
 geo.setAttribute("aSkinW2",new THREE.Uint8BufferAttribute(w2,4,true));
 geo.setAttribute("aSkinW3",new THREE.Uint8BufferAttribute(w3,4,true));
}
/* déformation dans le shader : le matériau texturé d'origine est
   conservé, on remplace seulement position et normale. Les os
   sont en espace modèle (hauteur 1) ; uToModel/uFromModel font
   l'aller-retour avec l'espace local du maillage GLB. */
function skinShader(mat,rig,toModel,fromModel){
 mat.onBeforeCompile=function(shader){
  shader.uniforms.uBones=rig.skinUniform;
  shader.uniforms.uToModel={value:toModel};
  shader.uniforms.uFromModel={value:fromModel};
  shader.vertexShader=
   "attribute vec4 aSkinW0;\nattribute vec4 aSkinW1;\n"
   +"attribute vec4 aSkinW2;\nattribute vec4 aSkinW3;\n"
   +"uniform mat4 uBones[13];\nuniform mat4 uToModel;\n"
   +"uniform mat4 uFromModel;\n"
   +"mat4 heroSkinMat(){return aSkinW0.x*uBones[0]"
   +"+aSkinW0.y*uBones[1]+aSkinW0.z*uBones[2]+aSkinW0.w*uBones[3]"
   +"+aSkinW1.x*uBones[4]+aSkinW1.y*uBones[5]"
   +"+aSkinW1.z*uBones[6]+aSkinW1.w*uBones[7]"
   +"+aSkinW2.x*uBones[8]+aSkinW2.y*uBones[9]"
   +"+aSkinW2.z*uBones[10]+aSkinW2.w*uBones[11]"
   +"+aSkinW3.x*uBones[12];}\n"
   +shader.vertexShader
   .replace("#include <beginnormal_vertex>",
    "mat4 heroSkinM=heroSkinMat();\n"
    +"vec3 objectNormal=normalize(mat3(uFromModel)"
    +"*(mat3(heroSkinM)*(mat3(uToModel)*normal)));\n"
    +"#ifdef USE_TANGENT\n"
    +"vec3 objectTangent=normalize(mat3(uFromModel)"
    +"*(mat3(heroSkinM)*(mat3(uToModel)*tangent.xyz)));\n"
    +"#endif")
   .replace("#include <begin_vertex>",
    "vec3 transformed=(uFromModel*(heroSkinMat()"
    +"*(uToModel*vec4(position,1.0)))).xyz;");
 };
 mat.customProgramCacheKey=function(){return "districtHeroSkin2"};
}
/* poses : angles [x,y,z] par articulation + shift [x,y,z]
   (transfert de poids latéral, bob vertical, élan avant, en
   unités modèle). x négatif lève le bras vers l'avant/le haut,
   z écarte le bras du corps ; cuisse x positif = jambe en
   arrière, tibia x positif = genou plié, pied x positif =
   pointe poussée au sol. */
var POSE_PARTS=["pelvis","torso","head","armR","armL","foreR",
 "foreL","legR","legL","shinR","shinL","footR","footL"];
function blankPose(){
 var o={shift:[0,0,0]};
 POSE_PARTS.forEach(function(k){o[k]=[0,0,0]});
 return o;
}
function neutralPose(){return blankPose()}
function clonePose(p){
 var o=blankPose();
 POSE_PARTS.forEach(function(k){if(p[k])o[k]=p[k].slice()});
 if(p.shift)o.shift=p.shift.slice();
 return o;
}
/* FLUIDITE : poses sans allocation (avant, chaque image creait
   des objets/tableaux pour chaque heros : micro-gels du ramasse-
   miettes pendant les combats). On copie les nombres en place. */
function setPose(rig,p){
 /* DEFORMATIONS FORTEMENT REDUITES (24 dec., Johan : corps qui
    se tordent, bras plats). Toutes les poses passent par ici :
    amplitudes articulaires a 58%, transfert de poids a 75%.
    Mouvements propres et lisibles, aucun membre etire/aplati. */
 var D=.58;
 for(var i=0;i<POSE_PARTS.length;i++){
  var k=POSE_PARTS[i],src=p[k],dst=rig.pose[k];
  dst[0]=(src?src[0]:0)*D;dst[1]=(src?src[1]:0)*D;
  dst[2]=(src?src[2]:0)*D;
 }
 var sh=p.shift,ds=rig.pose.shift;
 ds[0]=(sh?sh[0]:0)*.75;ds[1]=(sh?sh[1]:0)*.75;
 ds[2]=(sh?sh[2]:0)*.75;
 updateSkin(rig);
}
var _lerpPose=blankPose();
function lerpPose(rig,a,b,k){
 for(var i=0;i<POSE_PARTS.length;i++){
  var part=POSE_PARTS[i],A=a[part],B=b[part],o=_lerpPose[part];
  o[0]=(A?A[0]:0)+((B?B[0]:0)-(A?A[0]:0))*k;
  o[1]=(A?A[1]:0)+((B?B[1]:0)-(A?A[1]:0))*k;
  o[2]=(A?A[2]:0)+((B?B[2]:0)-(A?A[2]:0))*k;
 }
 var sa=a.shift,sb=b.shift,so=_lerpPose.shift;
 for(var j=0;j<3;j++)
  so[j]=(sa?sa[j]:0)+((sb?sb[j]:0)-(sa?sa[j]:0))*k;
 setPose(rig,_lerpPose);
}
var _skinQ=new THREE.Quaternion(),_skinE=new THREE.Euler(),
 _skinM=new THREE.Matrix4(),_skinT=new THREE.Matrix4();
function pivotMat(px,py,pz,e,out){
 _skinQ.setFromEuler(_skinE.set(e[0],e[1],e[2],"XYZ"));
 out.makeRotationFromQuaternion(_skinQ);
 out.setPosition(px,py,pz);
 /* matrice temporaire séparée : out peut être _skinM */
 out.multiply(_skinT.makeTranslation(-px,-py,-pz));
 return out;
}
function updateSkin(rig){
 if(!rig.skinBones)return;
 var P=rig.skinParams,p=rig.pose,b=rig.skinBones;
 /* bassin : rotation + transfert de poids, tout le corps suit */
 pivotMat(0,P.hip,0,p.pelvis,b[0]);
 b[0].elements[12]+=p.shift[0];
 b[0].elements[13]+=p.shift[1];
 b[0].elements[14]+=p.shift[2];
 /* torse sur le bassin, tête et bras héritent du torse :
    les épaules suivent le twist, en contre-rotation du bassin */
 pivotMat(0,P.waist,0,p.torso,_skinM);
 b[1].multiplyMatrices(b[0],_skinM);
 pivotMat(0,P.neck,0,p.head,_skinM);
 b[2].multiplyMatrices(b[1],_skinM);
 pivotMat(-P.shoulderX,P.shoulderY,0,p.armR,_skinM);
 b[3].multiplyMatrices(b[1],_skinM);
 pivotMat(P.shoulderX,P.shoulderY,0,p.armL,_skinM);
 b[4].multiplyMatrices(b[1],_skinM);
 /* avant-bras : flexion du coude en plus de l'épaule, le
    fondu de poids à mi-bras place le pli au bon endroit même
    quand le modèle tient son accessoire à deux mains */
 /* coude au milieu du bras, plus a l'epaule : pivoter l'avant-
    bras autour de l'epaule ecrasait/aplatissait le bras entier */
 pivotMat(-(P.shoulderX+.09),P.shoulderY-.17,.03,p.foreR,_skinM);
 b[7].multiplyMatrices(b[3],_skinM);
 pivotMat(P.shoulderX+.09,P.shoulderY-.17,.03,p.foreL,_skinM);
 b[8].multiplyMatrices(b[4],_skinM);
 /* jambes : cuisse sur le bassin, tibia au genou, pied à la
    cheville — chaîne complète, jamais un pendule rigide */
 pivotMat(-P.hipX,P.hip,0,p.legR,_skinM);
 b[5].multiplyMatrices(b[0],_skinM);
 pivotMat(P.hipX,P.hip,0,p.legL,_skinM);
 b[6].multiplyMatrices(b[0],_skinM);
 pivotMat(-P.hipX,kneeYOf(P),0,p.shinR,_skinM);
 b[9].multiplyMatrices(b[5],_skinM);
 pivotMat(P.hipX,kneeYOf(P),0,p.shinL,_skinM);
 b[10].multiplyMatrices(b[6],_skinM);
 pivotMat(-P.hipX,ankleYOf(P),0,p.footR,_skinM);
 b[11].multiplyMatrices(b[9],_skinM);
 pivotMat(P.hipX,ankleYOf(P),0,p.footL,_skinM);
 b[12].multiplyMatrices(b[10],_skinM);
}
/* DÉMARCHE HUMAINE (demande Johan : fini l'aspect image qui
   glisse). Cycle complet : pose du talon, appui, poussée de la
   pointe, balancement jambe pliée au genou, cheville qui se
   relève pour ne pas accrocher le sol. Bras en opposition des
   jambes, coudes qui se plient quand le bras avance, bassin et
   épaules en contre-rotation, poids transféré sur la jambe
   d'appui, tête stable qui vise devant. amp 1 = marche,
   1,3 = course (penché, genoux hauts, coudes serrés).
   phase 0 = jambe droite verticale en plein appui. */
var _walkPose=blankPose();
function walkPose(kind,phase,amp){
 var P=SKIN_PARAMS[kind]||SKIN_PARAMS.s2f;
 var a=amp||1,s=Math.sin(phase),c=Math.cos(phase);
 var run=sstep(1.02,1.3,a);
 var thigh=Math.min(.88,.52*a),o=_walkPose;
 var lean=(.07+.13*run)*a;
 var kneeAmp=(.85+.5*run)*Math.min(a,1.15);
 var swingR=Math.pow(Math.max(0,-c),1.5),
  swingL=Math.pow(Math.max(0,c),1.5);
 o.pelvis[0]=lean*.35;o.pelvis[1]=-s*.11*a;
 o.pelvis[2]=-c*.05*a;
 o.torso[0]=lean;o.torso[1]=s*.14*a;o.torso[2]=c*.032*a;
 o.head[0]=-lean*.55+Math.sin(phase*2)*.025*a;
 o.head[1]=-s*.07*a;o.head[2]=c*.018*a;
 var armA=P.walkArm*a;
 o.armR[0]=-s*armA-.06*a;o.armR[1]=-Math.max(0,s)*.1*a;
 o.armR[2]=-.07-.035*c*a;
 o.armL[0]=(kind==="momo"?-s:s)*armA-.06*a;
 o.armL[1]=Math.max(0,-s)*.1*a;o.armL[2]=.07+.035*c*a;
 /* coudes : pliés davantage quand le bras part devant, serrés
    en course ; accessoires à deux mains = coudes plus calmes */
 var foreAmp=kind==="momo"?.5:kind==="thai"?.6
  :(kind==="djindy"||kind==="alybaby")?.72:1;
 o.foreR[0]=-(.3+.4*Math.max(0,s)+.3*run)*a*foreAmp;
 o.foreR[1]=0;o.foreR[2]=-.04*a;
 o.foreL[0]=-(.3+.4*Math.max(0,kind==="momo"?s:-s)
  +.3*run)*a*foreAmp;
 o.foreL[1]=0;o.foreL[2]=.04*a;
 o.legR[0]=s*thigh;o.legR[1]=-.04;o.legR[2]=-.025;
 o.legL[0]=-s*thigh;o.legL[1]=.04;o.legL[2]=.025;
 o.shinR[0]=.08*a+kneeAmp*swingR;o.shinR[1]=0;o.shinR[2]=0;
 o.shinL[0]=.08*a+kneeAmp*swingL;o.shinL[1]=0;o.shinL[2]=0;
 /* chevilles : poussée pointe au décollage, pointe relevée
    pendant le balancement, talon qui se pose en douceur */
 o.footR[0]=a*(.42*Math.pow(Math.max(0,s),3)
  -.24*swingR-.1*Math.pow(Math.max(0,-s),2));
 o.footR[1]=0;o.footR[2]=0;
 o.footL[0]=a*(.42*Math.pow(Math.max(0,-s),3)
  -.24*swingL-.1*Math.pow(Math.max(0,s),2));
 o.footL[1]=0;o.footL[2]=0;
 /* transfert de poids sur la jambe d'appui + bob vertical
    deux fois par cycle, jamais de rebond de statue */
 o.shift[0]=-.028*a*c;
 o.shift[1]=(-.042-.012*run)*a+.03*a*Math.abs(c);
 o.shift[2]=0;
 return o;
}
/* longueur d'un cycle complet (deux pas) en unités du monde,
   d'après la vraie longueur de jambe du héros : la phase des
   pas avance avec la distance parcourue, le pied d'appui reste
   donc planté au sol au lieu de patiner */
function gaitCycle(u,amp){
 var P=SKIN_PARAMS[u.kind];
 var leg=(u.rig.h||2.5)*(P?P.hip:.42)*(u.rig.root.scale.x||1);
 var thigh=Math.min(.88,.52*(amp||1))*.58; /* pose adoucie */
 return Math.max(.8,4*leg*Math.sin(thigh));
}
function gaitTracker(u,offset){
 return{ph:offset||0,x:null,z:null,
  step:function(amp){
   var p=u.rig.root.position;
   if(this.x!==null){
    var d=Math.hypot(p.x-this.x,p.z-this.z);
    this.ph+=d/gaitCycle(u,amp)*Math.PI*2;
   }
   this.x=p.x;this.z=p.z;return this.ph;
  }};
}
/* idle vivant, pieds plantés : respiration, poids qui passe
   d'une jambe à l'autre, genou qui se relâche, bras souples,
   tête qui regarde. Actif = garde de boxeur : appuis fléchis,
   petit rebond sur les pointes, poings levés, menton rentré. */
var _idlePose=blankPose();
function idlePose(kind,t,active){
 var o=_idlePose,br=Math.sin(t*.75),
  wt=Math.sin(t*.32),look=Math.sin(t*.42);
 var foreAmp=kind==="momo"?.5:kind==="thai"?.6
  :(kind==="djindy"||kind==="alybaby")?.72:1;
 if(active){
  var bounce=Math.sin(t*2.3);
  o.pelvis[0]=.06;o.pelvis[1]=.1+wt*.03;o.pelvis[2]=wt*.02;
  o.torso[0]=.13+br*.02;o.torso[1]=-.08+look*.04;
  o.torso[2]=wt*.015;
  o.head[0]=.05;o.head[1]=-.04+look*.06;o.head[2]=0;
  o.armR[0]=-.62+bounce*.07;o.armR[1]=-.12;o.armR[2]=-.16;
  o.armL[0]=-.45-bounce*.07;o.armL[1]=.12;o.armL[2]=.16;
  o.foreR[0]=-.85*foreAmp;o.foreR[1]=0;o.foreR[2]=-.06;
  o.foreL[0]=-.7*foreAmp;o.foreL[1]=0;o.foreL[2]=.06;
  o.legR[0]=.24;o.legR[1]=-.05;o.legR[2]=-.06;
  o.legL[0]=-.3;o.legL[1]=.05;o.legL[2]=.06;
  o.shinR[0]=.34;o.shinR[1]=0;o.shinR[2]=0;
  o.shinL[0]=.42;o.shinL[1]=0;o.shinL[2]=0;
  o.footR[0]=.3+bounce*.08;o.footR[1]=0;o.footR[2]=0;
  o.footL[0]=-.08;o.footL[1]=0;o.footL[2]=0;
  o.shift[0]=wt*.012;
  o.shift[1]=-.045+Math.abs(bounce)*.014;
  o.shift[2]=.012;
  return o;
 }
 o.pelvis[0]=br*.015;o.pelvis[1]=wt*.05;o.pelvis[2]=wt*.04;
 o.torso[0]=br*.032-.01;o.torso[1]=-wt*.06+look*.03;
 o.torso[2]=-wt*.025;
 o.head[0]=Math.sin(t*.55)*.05-.01;
 o.head[1]=look*.17;o.head[2]=Math.sin(t*.48)*.035;
 var sway=Math.sin(t*.9);
 o.armR[0]=sway*.13-.04;o.armR[1]=0;
 o.armR[2]=-.06+Math.sin(t*.6)*.045;
 o.armL[0]=(kind==="momo"?sway:-sway)*.13-.04;o.armL[1]=0;
 o.armL[2]=.06-Math.sin(t*.6)*.045;
 o.foreR[0]=-(.2+.08*Math.max(0,sway))*foreAmp;
 o.foreR[1]=0;o.foreR[2]=-.03;
 o.foreL[0]=-(.2+.08*Math.max(0,-sway))*foreAmp;
 o.foreL[1]=0;o.foreL[2]=.03;
 /* appui relâché : le genou du côté sans poids se plie */
 o.legR[0]=wt*.05;o.legR[1]=-.03;o.legR[2]=-.02;
 o.legL[0]=-wt*.05;o.legL[1]=.03;o.legL[2]=.02;
 o.shinR[0]=.05+.13*Math.max(0,-wt);
 o.shinR[1]=0;o.shinR[2]=0;
 o.shinL[0]=.05+.13*Math.max(0,wt);
 o.shinL[1]=0;o.shinL[2]=0;
 o.footR[0]=.06*Math.max(0,-wt);o.footR[1]=0;o.footR[2]=0;
 o.footL[0]=.06*Math.max(0,wt);o.footL[1]=0;o.footL[2]=0;
 o.shift[0]=wt*.032;
 o.shift[1]=-.012+br*.006;
 o.shift[2]=0;
 return o;
}
/* compétence / soin / zone : les deux bras levés au ciel,
   torse cambré, jambes en garde */
function castPoseOf(kind){
 /* Thaï-Thaï a déjà ses 4 bras levés, baguettes en l'air :
    il se cambre et arme le grand roulement sur ses tambours */
 if(kind==="thai")return{
  pelvis:[-.06,-.1,0],torso:[-.14,.12,0],head:[-.18,-.06,0],
  armR:[-.62,-.12,-.34],armL:[-.5,.12,.34],
  foreR:[-.5,0,-.1],foreL:[-.42,0,.1],
  legR:[-.26,0,-.09],legL:[.22,0,.09],
  shinR:[.3,0,0],shinL:[.2,0,0],footR:[.22,0,0],footL:[.1,0,0],
  shift:[0,-.015,0]};
 var momo=kind==="momo";
 return{
  pelvis:[-.05,-.12,0],torso:[-.13,.16,0],head:[-.2,-.08,0],
  /* Momo lève son clavier au-dessus et derrière la tête :
     visage dégagé, smash encore plus grand ensuite */
  armR:[momo?-2.75:-2.4,-.15,momo?-.25:-.52],
  armL:[momo?-2.65:-2.2,.15,momo?.25:.52],
  foreR:[momo?-.2:-.55,0,-.08],foreL:[momo?-.2:-.45,0,.08],
  legR:[-.3,0,-.07],legL:[.24,0,.07],
  shinR:[.34,0,0],shinL:[.22,0,0],
  footR:[.26,0,0],footL:[.12,0,0],shift:[0,.008,0]};
}
/* lancer après l'armé : le bras signature fouette vers
   l'ennemi, torse vrillé dans le geste (Momo : smash clavier) */
function throwPoseOf(kind){
 /* Thaï-Thaï : les 4 baguettes s'abattent sur les tambours,
    torse penché dans le coup de tonnerre */
 if(kind==="thai")return{
  pelvis:[.12,.14,0],torso:[.34,0,0],head:[.1,0,0],
  armR:[.72,0,-.1],armL:[.72,0,.1],
  foreR:[.3,0,0],foreL:[.3,0,0],
  legR:[-.4,0,-.1],legL:[.32,0,.1],
  shinR:[.42,0,0],shinL:[.16,0,0],
  footR:[-.06,0,0],footL:[.42,0,0],shift:[0,-.04,.045]};
 if(kind==="momo")return{
  pelvis:[.12,.16,0],torso:[.38,0,0],head:[.12,0,0],
  armR:[.75,0,-.06],armL:[.75,0,.06],
  foreR:[.22,0,0],foreL:[.22,0,0],
  legR:[-.42,0,-.08],legL:[.34,0,.08],
  shinR:[.46,0,0],shinL:[.18,0,0],
  footR:[-.06,0,0],footL:[.44,0,0],shift:[0,-.045,.05]};
 return{
  pelvis:[.1,.3,.04],torso:[.24,.42,.06],head:[.06,-.22,0],
  armR:[.6,.65,-.12],armL:[.35,-.25,.55],
  foreR:[.38,0,0],foreL:[-.62,0,.1],
  legR:[-.45,0,-.08],legL:[.36,0,.09],
  shinR:[.48,0,0],shinL:[.16,0,0],
  footR:[-.08,0,0],footL:[.46,0,0],shift:[0,-.04,.055]};
}
/* ramassé : le héros se tasse sur ses appuis avant de se
   déployer, comme un humain qui charge son geste */
function gatherPoseOf(kind){
 return{
  pelvis:[.14,.08,0],torso:[.22,-.1,0],head:[-.06,.05,0],
  armR:[.42,-.1,-.2],armL:[.36,.1,.2],
  foreR:[-.35,0,0],foreL:[-.3,0,0],
  legR:[-.34,0,-.08],legL:[.28,0,.08],
  shinR:[.52,0,0],shinL:[.4,0,0],
  footR:[.18,0,0],footL:[.3,0,0],shift:[0,-.055,-.015]};
}
var modelCache={},modelPending={},modelFailed={};
function loadHeroModel(kind){
 if(modelCache[kind])return Promise.resolve(modelCache[kind]);
 if(modelFailed[kind])return Promise.resolve(null);
 if(modelPending[kind])return modelPending[kind];
 if(typeof THREE==="undefined"||!THREE.GLTFLoader)
  return Promise.resolve(null);
 modelPending[kind]=new Promise(function(res){
  var fail=function(){
   modelFailed[kind]=true;delete modelPending[kind];res(null);
  };
  var triedB64=false;
  var parse=function(buf){
   try{
    new THREE.GLTFLoader().parse(buf,"assets/models/",onGltf,
     function(){if(!triedB64)fromB64();else fail()});
   }catch(e){if(!triedB64)fromB64();else fail()}
  };
  var fromB64=function(){
   triedB64=true;
   fetch(HERO_MODELS[kind]+".b64?v=20261224z38").then(function(r2){
    if(!r2.ok)throw new Error("model absent");
    return r2.text();
   }).then(function(txt){
    var bin=atob(txt.replace(/\s+/g,""));
    var bytes=new Uint8Array(bin.length);
    for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    parse(bytes.buffer);
   }).catch(fail);
  };
  /* GLB direct quand il est là ; sinon repli sur le même modèle
     encodé en base64 (.glb.b64), seul format que l'envoi GitHub
     de Muse accepte pour ces fichiers binaires */
  fetch(HERO_MODELS[kind]+"?v=20261224z38").then(function(r){
   var ct=(r.headers.get("content-type")||"");
   if(r.ok&&ct.indexOf("text/html")<0)
    return r.arrayBuffer().then(parse);
   fromB64();
  }).catch(function(){if(!triedB64)fromB64();else fail()});
  function onGltf(gltf){
   var tpl=gltf.scene;
   tpl.traverse(function(m){
    if(m.isMesh){
     m.castShadow=!lowPowerFlag;m.receiveShadow=false;
     m.frustumCulled=false;
     /* squelette procédural : poids de peau calculés ici, en
        préchauffage, jamais pendant un combat */
     computeSkinWeights(kind,m);
     /* géométrie + textures partagées : jamais détruites quand
        une unité quitte l'arène (voir disposeObject) */
     if(m.geometry)m.geometry.userData.shared=true;
     var mats=Array.isArray(m.material)?m.material:[m.material];
     mats.forEach(function(mat){
      if(!mat)return;
      mat.userData.shared=true;
      ["map","normalMap","roughnessMap","metalnessMap",
       "emissiveMap","aoMap"].forEach(function(k){
       if(mat[k]){mat[k].userData.shared=true;
        mat[k].anisotropy=renderer
         ?Math.min(16,renderer.capabilities.getMaxAnisotropy()):4}
      });
     });
    }
   });
   modelCache[kind]=tpl;delete modelPending[kind];res(tpl);
  }
 });
 return modelPending[kind];
}
/* préchauffage léger : les modèles un par un, en temps mort,
   après le moteur de combat — jamais en parallèle sur mobile */
var heroPreloadStarted=false;
function preloadHeroModels(){
 if(heroPreloadStarted)return;heroPreloadStarted=true;
 /* économie de données / connexion lente : pas de préchargement,
    le modèle du héros en combat se charge à la demande */
 try{
  var conn=navigator.connection;
  if(conn&&(conn.saveData||/2g/.test(conn.effectiveType||"")))return;
 }catch(e){}
 var kinds=Object.keys(HERO_MODELS),i=0;
 /* départ retardé : ne jamais concurrencer l'affiche, la ville
    ni le préchauffage de la carte Monde ; ensuite un modèle à
    la fois, en temps mort, avec une pause entre chaque */
 setTimeout(function next(){
  if(i>=kinds.length)return;
  /* jamais de chargement de modele pendant un combat :
     on attend la fin de la bataille, le sprite suffit */
  if(visible){setTimeout(next,4000);return}
  loadHeroModel(kinds[i++]).then(function(){
   setTimeout(function(){
    if(window.requestIdleCallback)
     requestIdleCallback(next,{timeout:6000});
    else next();
   },2500);
  });
 },12000);
}
/* FLUIDITE : precharge en priorite les modeles de l'equipe
   des l'entree dans les modes/campagne, un par un, sans le
   delai de 12 s du fond. Au lancement du combat, ils sont deja
   en cache : aucun rechargement, aucune analyse en pleine
   bataille. Les autres heros suivent en arriere-plan. */
var teamPreloadQueue=[];
function preloadHeroes(kinds){
 (kinds||[]).forEach(function(k){
  if(HERO_MODELS[k]&&!modelCache[k]&&!modelFailed[k]
   &&teamPreloadQueue.indexOf(k)<0)teamPreloadQueue.push(k);
 });
 (function next(){
  if(!teamPreloadQueue.length)return;
  if(visible){setTimeout(next,3000);return}
  loadHeroModel(teamPreloadQueue.shift()).then(function(){
   setTimeout(next,60);
  });
 })();
}
function buildModelRig(kind,side){
 /* même squelette d'animation que le sprite peint : le sprite
    sert d'affiche en attendant le GLB, puis disparaît */
 var rig=buildSpriteRig(kind,side);
 rig.model3d=true;rig.modelReady=false;rig.kind=kind;
 /* squelette procédural de cette unité : pose courante et
    matrices d'os partagées avec le shader par uniform */
 rig.skinParams=SKIN_PARAMS[kind]||SKIN_PARAMS.s2f;
 rig.pose=neutralPose();
 rig.skinBones=[];
 for(var bi=0;bi<13;bi++)rig.skinBones.push(new THREE.Matrix4());
 rig.skinUniform={value:rig.skinBones};
 updateSkin(rig);
 rig.modelHolder=grp(rig.body,0,0,0);
 /* VINNY : son GLB regarde vers -Z (on voyait son dos en combat),
    on le retourne dans son support, le sprite de secours reste
    face a l'adversaire comme les autres */
 if(kind==="vinny")rig.modelHolder.rotation.y=Math.PI;
 loadHeroModel(kind).then(function(tpl){
  if(!tpl)return; /* échec : le sprite peint reste, combat intact */
  var model=tpl.clone(true);
  model.traverse(function(m){
   if(m.isMesh){
    /* matériau cloné par unité : flash de coup et fondu de mort
       ne touchent pas les autres exemplaires du même héros.
       Métal plafonné : sans environnement studio (mobile faible)
       un métal à 1 rendrait le héros presque noir. */
    var cloneMat=function(mat){
     var c=mat.clone();c.userData.shared=false;
     /* la couleur peinte du héros d'abord : métal à 0 et pas de
        carte ORM, environnement studio discret — l'éclairage de
        l'arène ne doit jamais délaver la texture en blanc/gris */
     if("metalness" in c)c.metalness=0;
     if("roughness" in c)c.roughness=Math.max(c.roughness,.82);
     if("envMapIntensity" in c)c.envMapIntensity=.45;
     if(c.roughnessMap)c.roughnessMap=null;
     if(c.metalnessMap)c.metalnessMap=null;
     if(c.map){c.map.colorSpace=THREE.SRGBColorSpace}
     if(c.normalScale)c.normalScale.set(.55,.55);
     return c;
    };
    m.material=Array.isArray(m.material)
     ?m.material.map(cloneMat):cloneMat(m.material);
    /* squelette procédural : même déformation pour la couleur
       et pour l'ombre portée (sinon ombre en pose figée) */
    m.updateMatrix();
    var toModel=m.matrix.clone();
    var fromModel=toModel.clone().invert();
    (Array.isArray(m.material)?m.material:[m.material])
     .forEach(function(mat){skinShader(mat,rig,toModel,fromModel)});
    m.customDepthMaterial=new THREE.MeshDepthMaterial(
     {depthPacking:THREE.RGBADepthPacking});
    skinShader(m.customDepthMaterial,rig,toModel,fromModel);
   }
  });
  /* modèle de hauteur 1, pieds y=0 : même hauteur en jeu que
     le sprite peint qu'il remplace */
  model.scale.setScalar(rig.h);
  /* JAMAIS de héros blanc/gris : la géométrie du GLB arrive
     avant ses textures image, et un matériau dont la couleur
     n'est pas encore décodée rend un modèle d'argile blanche.
     Le sprite peint colorié reste donc affiché jusqu'à ce que
     la texture couleur soit réellement là ; si elle n'arrive
     pas, on garde le sprite plutôt que le modèle sans couleur. */
  model.visible=false;
  rig.modelHolder.add(model);
  var tries=0;
  (function waitTexture(){
   var hasMap=false,ready=false;
   model.traverse(function(m){
    if(!m.isMesh)return;
    (Array.isArray(m.material)?m.material:[m.material])
     .forEach(function(mat){
      if(mat&&mat.map){hasMap=true;
       var im=mat.map.image;
       if(im&&(im.width||im.naturalWidth))ready=true}
     });
   });
   if(hasMap&&ready){
    model.traverse(function(m){
     if(!m.isMesh)return;
     (Array.isArray(m.material)?m.material:[m.material])
      .forEach(function(mat){
       if(mat&&mat.map){mat.map.colorSpace=THREE.SRGBColorSpace;
        mat.map.needsUpdate=true;mat.needsUpdate=true}
      });
    });
    model.visible=true;
    rig.model=model;rig.modelReady=true;
    if(rig.sprite)rig.sprite.visible=false;
    if(rig.glow)rig.glow.visible=false;
    return;
   }
   if(++tries<90)setTimeout(waitTexture,140);
   /* texture jamais arrivée : le sprite peint reste, colorié */
  })();
 });
 return rig;
}

/* ---------- arène ---------- */
function canvasTex(w,h,draw){
 var c=document.createElement("canvas");c.width=w;c.height=h;
 draw(c.getContext("2d"),w,h);
 var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;
 t.magFilter=THREE.LinearFilter;
 t.anisotropy=renderer?Math.min(16,renderer.capabilities.getMaxAnisotropy()):8;
 return t;
}
function softSprite(){
 return canvasTex(64,64,function(g){
  var gr=g.createRadialGradient(32,32,2,32,32,30);
  gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(.4,"rgba(255,255,255,.7)");
  gr.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=gr;g.fillRect(0,0,64,64);
 });
}
var spriteTex=null,motes=null;
function makeMotes(){motes=null}
function updateMotes(){}

/* ===== DONJON 3D (demande Johan) : salle fermee par des parois
   rocheuses, piliers sculptes a runes lumineuses, braseros en feu
   a lumiere orange vacillante, brume bleutee au sol, portail
   runique au fond, stalactites, chaines, tresor et ossements.
   Modeles low-poly composes de pieces, legers pour mobile.
   Honnete : personnages peints/modelises du District, pas des
   modeles sculptes de gros studio. ===== */
function buildDungeon(arena){
 var g=grp(arena,0,0,0);
 var u=arena.userData;
 u.dungeonGroup=g;
 u.dungeonFlames=[];u.dungeonLights=[];u.dungeonMist=[];
 u.dungeonRunes=[];u.portalMat=null;
 function rock(parent,x,y,z,r,c){
  var m=add(parent,new THREE.DodecahedronGeometry(r,0),
   M(c||0x4a5468,{roughness:.97,flatShading:true}),x,y,z);
  m.rotation.set(x*1.3,y*.7,z*1.1);m.receiveShadow=true;return m;
 }
 /* sol de dalles fissurees, fissures lumineuses */
 var floorTex=canvasTex(lowPowerFlag?512:1024,lowPowerFlag?512:1024,function(c){
  if(lowPowerFlag)c.scale(.5,.5);
  c.fillStyle="#232b3d";c.fillRect(0,0,1024,1024);
  for(var i=0;i<70;i++){
   var x=(i*173)%1024,y=(i*311)%1024,w=90+(i*67)%150,h=70+(i*41)%110;
   c.fillStyle=["#2b3550","#26304a","#313d5c","#222a40"][i%4];
   c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y+18);c.lineTo(x+w-24,y+h);
   c.lineTo(x+16,y+h-12);c.closePath();c.fill();
   c.strokeStyle="rgba(8,12,24,.85)";c.lineWidth=5;c.stroke();
  }
  for(var j=0;j<2600;j++){
   c.fillStyle=j%2?"rgba(255,255,255,.05)":"rgba(0,0,0,.18)";
   c.fillRect((j*197)%1024,(j*131)%1024,3,3);
  }
  c.strokeStyle="#37e0ff";c.shadowColor="#37e0ff";c.shadowBlur=13;
  c.lineWidth=3.4;
  for(var k=0;k<9;k++){
   var a=k/9*6.283,x0=512+Math.cos(a)*90,y0=512+Math.sin(a)*90;
   c.beginPath();c.moveTo(x0,y0);
   for(var q=1;q<6;q++){
    c.lineTo(512+Math.cos(a+q*.16)*90*q+(q%2?26:-18),
             512+Math.sin(a+q*.16)*90*q+(q%2?-20:24));
   }
   c.stroke();
  }
  c.strokeStyle="rgba(255,201,60,.8)";c.shadowColor="#ffc93c";
  c.lineWidth=5;c.beginPath();c.arc(512,512,205,0,7);c.stroke();
 });
 var floor=new THREE.Mesh(new THREE.CylinderGeometry(9.4,10.1,.55,36),
  [M(0x2a3248,{roughness:.97}),
   new THREE.MeshStandardMaterial({map:floorTex,roughness:.92}),
   M(0x2a3248,{roughness:.97})]);
 floor.position.y=-.28;floor.receiveShadow=true;g.add(floor);
 for(var si=0;si<26;si++){
  var sa=si/26*Math.PI*2;
  var st=box(g,1.35,.5,.7,si%2?0x39445e:0x303a52,
   Math.cos(sa)*9.65,-.34,Math.sin(sa)*9.65,{roughness:.97});
  st.rotation.y=-sa;st.receiveShadow=true;
 }
 /* parois rocheuses : fond + cotes, la salle est fermee */
 for(var wi=0;wi<15;wi++){
  var wa=(wi/14-.5)*2.35;
  var wx=Math.sin(wa)*12.5,wz=-Math.cos(wa)*9.8-1.2;
  var wr=rock(g,wx,2.6+(wi%3)*1.1,wz,3.4+(wi%4)*.7,
   wi%2?0x414c63:0x38435a);
  wr.scale.set(1,1.9+(wi%3)*.35,1);
  rock(g,wx*.92,7.6+(wi%2)*1.4,wz-.6,2.5+(wi%3)*.6,0x323d54)
   .scale.set(1,1.6,1);
 }
 [-1,1].forEach(function(sd){
  for(var ci=0;ci<5;ci++){
   var cr=rock(g,sd*(9.4+ci*.45),2.2+ci*.8,3.6-ci*3.1,
    2.9-ci*.25,ci%2?0x3d4961:0x353f57);
   cr.scale.set(1,1.85,1);
  }
  for(var ti=0;ti<6;ti++){ /* stalactites + stalagmites */
   var stx=sd*(3.8+ti*1.05),stz=-7.2+(ti%3)*2.2;
   var stal=cone(g,.42+(ti%3)*.14,2.6+(ti%4)*.7,0x46536e,
    stx,8.1,stz,{roughness:.95,flatShading:true});
   stal.rotation.x=Math.PI;
   cone(g,.5,1.5+(ti%3)*.55,0x3d4961,sd*(7.6+(ti%2)),.35,
    4.6-ti*1.9,{roughness:.95,flatShading:true});
  }
  /* chaines suspendues */
  for(var li=0;li<9;li++){
   var link=torus(g,.17,.045,0x6a7488,sd*4.8,7.6-li*.34,-4.6,
    {metalness:.75,roughness:.45});
   link.rotation.y=li%2?Math.PI/2:0;
  }
  cone(g,.2,.62,0x8a94a8,sd*4.8,4.35,-4.6,{metalness:.7,roughness:.4})
   .rotation.x=Math.PI;
 });
 /* piliers sculptes, runes lumineuses en spirale */
 [[-3.15,-3.2],[3.15,-3.2],[-3.7,-7],[3.7,-7],[-5.3,-6.2],[5.3,-6.2]]
 .forEach(function(pp,pi){
  var pil=grp(g,pp[0],0,pp[1]);
  if(pi===4)pil.rotation.z=.07; /* pilier fendu */
  box(pil,1.55,.62,1.55,0x39445e,0,.31,0,{roughness:.95});
  cyl(pil,.56,.66,6.4,0x46536e,0,3.8,0,{roughness:.92});
  cyl(pil,.72,.6,.5,0x39445e,0,6.85,0,{roughness:.95});
  box(pil,1.6,.55,1.6,0x39445e,0,7.35,0,{roughness:.95});
  for(var ri2=0;ri2<7;ri2++){
   var ra2=ri2*.95+pi;
   var rune=box(pil,.13,.3,.06,0x37e0ff,
    Math.cos(ra2)*.63,1.15+ri2*.82,Math.sin(ra2)*.63,
    {emissive:pi%2?0xb06be8:0x12b5c8,emissiveIntensity:1.5,noMap:true});
   rune.rotation.y=-ra2+Math.PI/2;rune.castShadow=false;
   u.dungeonRunes.push(rune);
  }
 });
 /* portail runique au fond */
 var portal=grp(g,0,0,-7.4);
 [-3.1,3.1].forEach(function(px){
  box(portal,1.1,7.6,1.1,0x39445e,px,3.8,0,{roughness:.95});
  box(portal,1.45,.6,1.45,0x46536e,px,7.85,0,{roughness:.95});
  sph(portal,.34,0xffc93c,px,8.5,0,
   {metalness:.85,roughness:.25,emissive:0xb8860b,emissiveIntensity:.5});
 });
 box(portal,7.6,.95,1.15,0x39445e,0,8,0,{roughness:.95});
 var portalTex=canvasTex(256,384,function(c){
  var gr=c.createRadialGradient(128,192,12,128,192,210);
  gr.addColorStop(0,"rgba(190,245,255,.95)");
  gr.addColorStop(.38,"rgba(90,120,255,.72)");
  gr.addColorStop(.72,"rgba(140,60,255,.42)");
  gr.addColorStop(1,"rgba(40,10,90,0)");
  c.fillStyle=gr;c.fillRect(0,0,256,384);
  c.strokeStyle="rgba(255,233,168,.9)";c.lineWidth=5;
  c.strokeRect(14,14,228,356);
  c.fillStyle="rgba(255,255,255,.9)";c.font="900 42px serif";
  c.textAlign="center";
  "ᚦᚨᚱᚹᚾᛁ".split("").forEach(function(ch,i){
   c.fillText(ch,42+i*35,58);c.fillText(ch,42+i*35,352);});
 });
 u.portalMat=new THREE.MeshBasicMaterial({map:portalTex,
  transparent:true,opacity:.88,side:THREE.DoubleSide,
  depthWrite:false,blending:THREE.AdditiveBlending});
 var portalPlane=new THREE.Mesh(new THREE.PlaneGeometry(5.5,7.5),
  u.portalMat);
 portalPlane.position.set(0,3.9,.25);portal.add(portalPlane);
 /* braseros : feu orange, lumiere vacillante */
 [[-2.55,3.55],[2.55,3.55],[-3.6,-4.6],[3.6,-4.6]].forEach(function(bp,bi){
  var br=grp(g,bp[0],0,bp[1]);
  for(var leg=0;leg<3;leg++){
   var la=leg/3*Math.PI*2;
   var lg=cyl(br,.055,.07,1.35,0x3a2c1c,
    Math.cos(la)*.34,.62,Math.sin(la)*.34,{roughness:.9});
   lg.rotation.z=Math.cos(la)*.34;lg.rotation.x=-Math.sin(la)*.34;
  }
  cyl(br,.78,.34,.5,0x5e4a22,0,1.42,0,{metalness:.65,roughness:.45});
  for(var co=0;co<6;co++)
   sph(br,.15,0xff6a1a,(co%3-1)*.3,1.68,((co/3)|0)*.3-.15,1,.7,1,
    {emissive:0xff5200,emissiveIntensity:1.5,noMap:true});
  var flame=grp(br,0,1.72,0);
  var f1=cone(flame,.33,1.05,0xff7a1a,0,.48,0,
   {emissive:0xff5200,emissiveIntensity:2.6,transparent:true,
    opacity:.92,noMap:true});
  var f2=cone(flame,.24,.9,0xffd95e,0,.48,0,
   {emissive:0xffc93c,emissiveIntensity:2.2,transparent:true,
    opacity:.95,noMap:true});
  f1.castShadow=false;f2.castShadow=false;
  if(!spriteTex)spriteTex=softSprite();
  var glow=new THREE.Sprite(new THREE.SpriteMaterial({map:spriteTex,
   color:0xffa63c,transparent:true,opacity:.5,depthWrite:false,
   blending:THREE.AdditiveBlending}));
  glow.scale.set(2.3,2.3,1);glow.position.y=.5;flame.add(glow);
  flame.userData.ph=bi*1.9;
  u.dungeonFlames.push(flame);
  if(bi<2){
   var bl=new THREE.PointLight(0xff8a3c,26,16,1.7);
   bl.position.set(0,2.3,0);br.add(bl);
   bl.userData.ph=bi*2.4;u.dungeonLights.push(bl);
  }
 });
 /* brume bleutee au sol */
 if(!spriteTex)spriteTex=softSprite();
 for(var mi=0;mi<11;mi++){
  var mist=new THREE.Sprite(new THREE.SpriteMaterial({map:spriteTex,
   color:0x8fc4ff,transparent:true,opacity:.22+(mi%3)*.05,
   depthWrite:false}));
  mist.scale.set(6.5+(mi%4)*1.6,1.5+(mi%3)*.5,1);
  mist.position.set(((mi*37)%15)-7.5,.42+(mi%3)*.16,
   ((mi*53)%11)-6.5);
  mist.userData={x:mist.position.x,ph:mi*1.37};
  g.add(mist);u.dungeonMist.push(mist);
 }
 /* cristaux, tresor, ossements */
 [[-5.4,-2.2,0xb06be8],[5.4,-2.2,0x37e0ff],[-3.4,-7.6,0x37e0ff],
  [3.4,-7.6,0xb06be8]].forEach(function(cp){
  for(var cix=0;cix<3;cix++){
   var cry=add(g,new THREE.OctahedronGeometry(.34-cix*.07,0),
    M(cp[2],{roughness:.18,metalness:.25,emissive:cp[2],
     emissiveIntensity:.65,flatShading:true,noMap:true}),
    cp[0]+cix*.42-.4,.5+cix*.22,cp[1]+(cix%2)*.3);
   cry.scale.y=2.2;cry.rotation.z=(cix-1)*.3;
   u.crystals.push(cry);
  }
 });
 [[-6.7,-7.3],[6.7,-7.3]].forEach(function(tp){
  cyl(g,1.05,1.25,.42,0xffc93c,tp[0],.2,tp[1],
   {metalness:.8,roughness:.3,emissive:0x8a5f00,emissiveIntensity:.35});
  for(var gi=0;gi<8;gi++)
   sph(g,.13,0xffd95e,tp[0]+((gi*29)%13)/10-.6,.48,
    tp[1]+((gi*17)%11)/10-.5,1,.55,1,{metalness:.85,roughness:.25});
  box(g,.85,.6,.62,0x6e4a2a,tp[0],.72,tp[1]-.2,{roughness:.85});
  box(g,.9,.16,.66,0xffc93c,tp[0],1.06,tp[1]-.2,
   {metalness:.8,roughness:.3});
 });
 [[-4.8,4.6],[5.1,4.9]].forEach(function(bp2){
  for(var bo=0;bo<3;bo++){
   var bone=caps(g,.07,.55,0xe8e2d2,bp2[0]+bo*.3-.3,.1,
    bp2[1]+(bo%2)*.25);
   bone.rotation.z=Math.PI/2;bone.rotation.y=bo*.8;
  }
  sph(g,.3,0xe8e2d2,bp2[0]+.75,.26,bp2[1],.9,1,.95);
 });
 return g;
}

/* ---------- chemin de pierres horizontal de campagne ---------- */
/* Le chemin court de gauche a droite, dans le sens de deplacement
   des heros vers l'etape suivante. Il est pose au sol en 3D et
   fixe dans le monde : quand l'equipe et la camera avancent vers
   la droite, les dalles defilent vers la gauche sous leurs pieds,
   plus vite que le premier plan peint, qui defile plus vite que
   le fond. C'est ce decalage de vitesses qui donne la vraie
   impression d'avancer dans le decor. */
var pathTexCache={};
function campaignPathTex(kind,opaque){
 /* opaque=true : meme dessin (meme graine, dalles identiques)
    mais sans les fondus alpha des bords : c'est le sol du
    premier plan, qui court jusqu'en bas de l'ecran. Sans lui
    le ruban s'arretait au milieu et flottait comme un pont
    au-dessus de la rue peinte du decor (Johan, 24 dec.). */
 var cacheKey=kind+(opaque?"-opaque":"");
 if(pathTexCache[cacheKey])return pathTexCache[cacheKey];
 var P={
  jungle:{base:"#2c6234",base2:"#1e4a26",earth:"#6e4f2c",
   stone:["#b98d52","#a67c44","#c9a061","#96703c"],gap:"#503a20",
   edge:"#8a8378",tuft:"#46a854",flower:["#ff6bb5","#ffd95e","#ff8a3a"]},
  sand:{base:"#dfb877",base2:"#cfa15e",earth:"#b98a4c",
   stone:["#cfa968","#bd9455","#dcbc7e","#ad8148"],gap:"#7d5c30",
   edge:"#a8825a",tuft:"#6a9e52",flower:["#ff6bb5","#ffffff","#ff8a3a"]},
  dirt:{base:"#8a6c48",base2:"#77592f",earth:"#7d5c34",
   stone:["#b08c5c","#9c7a4c","#c09c68","#8d6c42"],gap:"#543e24",
   edge:"#7d7468",tuft:"#6a9e4a",flower:["#ff5340","#ffd95e","#ff6bb5"]},
  stone:{base:"#52704a",base2:"#3f5c38",earth:"#6e5c40",
   stone:["#9a8a6c","#867656","#aa9a7a","#77684c"],gap:"#4c3f2a",
   edge:"#6e6a5e",tuft:"#4a8e52",flower:["#c44aff","#ffd95e","#ffffff"]},
  dark:{base:"#2a3d2e",base2:"#1e2e28",earth:"#4a3c2a",
   stone:["#77664c","#66563f","#867656","#574832"],gap:"#32281a",
   edge:"#55506a",tuft:"#2e7a5e",flower:["#c44aff","#37e0ff","#ff6bb5"]}
 }[kind]||null;
 if(!P)P={base:"#2f6b35",base2:"#24552b",earth:"#6e4f2c",
  stone:["#b98d52","#a67c44","#c9a061","#96703c"],gap:"#503a20",
  edge:"#8a8378",tuft:"#46a854",flower:["#ff6bb5","#ffd95e","#ff8a3a"]};
 var seed=987654321;
 function rnd(){seed=(seed*1103515245+12345)%2147483648;return seed/2147483648}
 /* axe du chemin : quasi droit, horizontal, legere ondulation */
 function centerY(x){return 256+Math.sin(x/1024*Math.PI*2)*9}
 var tex=canvasTex(2048,1024,function(g){g.scale(2,2);
  /* marges naturelles du lieu (sable, herbe, terre) */
  g.fillStyle=P.base;g.fillRect(0,0,1024,512);
  for(var i=0;i<300;i++){
   g.fillStyle=i%2?P.base2:P.base;g.globalAlpha=.22+rnd()*.3;
   g.beginPath();g.ellipse(rnd()*1024,rnd()*512,24+rnd()*84,
    10+rnd()*30,rnd()*3,0,7);g.fill();
  }
  g.globalAlpha=1;
  /* assise de terre du chemin, bande horizontale continue */
  function band(half,col){
   g.fillStyle=col;g.beginPath();
   for(var x=0;x<=1024;x+=16){
    var y=centerY(x)-half;
    if(x===0)g.moveTo(x,y);else g.lineTo(x,y);
   }
   for(var x2=1024;x2>=0;x2-=16)g.lineTo(x2,centerY(x2)+half);
   g.closePath();g.fill();
  }
  /* premier plan opaque : pave pleine surface, aucune marge
     d'herbe repetee en bandes dans le bas de l'ecran */
  if(opaque){band(262,P.gap);band(254,P.earth)}
  else{band(158,P.gap);band(150,P.earth)}
  /* grandes dalles de pierre irregulieres, rangees decalees :
     chaque dalle qui passe sous les pieds marque l'avance */
  function flagstone(cx,cy,w,h,rot,col){
   g.save();g.translate(cx,cy);g.rotate(rot);
   var pts=[],n=11;
   for(var a=0;a<n;a++){
    var ang=a/n*Math.PI*2,jit=.66+rnd()*.46;
    pts.push([Math.cos(ang)*w/2*jit,Math.sin(ang)*h/2*jit]);
   }
   function trace(){
    /* polygone irregulier a coins a peine adoucis : une vraie
       dalle de pierre, pas une assiette ovale */
    g.beginPath();
    for(var b=0;b<n;b++){
     var p0=pts[b],p1=pts[(b+1)%n];
     var mx=p0[0]+(p1[0]-p0[0])*.22,my=p0[1]+(p1[1]-p0[1])*.22;
     if(b===0)g.moveTo(mx,my);
     else g.quadraticCurveTo(p0[0],p0[1],mx,my);
     g.lineTo(p0[0]+(p1[0]-p0[0])*.78,p0[1]+(p1[1]-p0[1])*.78);
    }
    g.closePath();
   }
   g.save();g.translate(3,5);trace();
   g.fillStyle="rgba(40,26,12,.45)";g.fill();g.restore();
   trace();
   var gr=g.createLinearGradient(-w/2,-h/2,w/2,h/2);
   gr.addColorStop(0,col);gr.addColorStop(.55,col);
   gr.addColorStop(1,P.earth);
   g.fillStyle=gr;g.fill();
   g.strokeStyle="rgba(52,38,20,.55)";g.lineWidth=3;g.stroke();
   /* lumiere chaude sur le dessus de la dalle */
   trace();g.clip();
   var hi=g.createRadialGradient(-w*.18,-h*.3,4,-w*.18,-h*.3,w*.62);
   hi.addColorStop(0,"rgba(255,244,205,.3)");
   hi.addColorStop(1,"rgba(255,244,205,0)");
   g.fillStyle=hi;g.fillRect(-w/2,-h/2,w,h);
   /* grain, fissures et mousse de la pierre */
   for(var s2=0;s2<90;s2++){
    g.fillStyle=s2%3?"rgba(70,50,26,.16)":"rgba(255,246,220,.18)";
    g.beginPath();g.ellipse((rnd()*2-1)*w*.42,(rnd()*2-1)*h*.4,
     1.5+rnd()*4,1+rnd()*2.4,rnd()*3,0,7);g.fill();
   }
   g.strokeStyle="rgba(60,44,24,.35)";g.lineWidth=1.6;
   g.beginPath();
   var fx=(rnd()*2-1)*w*.3,fy=(rnd()*2-1)*h*.3;
   g.moveTo(fx,fy);
   g.lineTo(fx+(rnd()*2-1)*w*.3,fy+(rnd()*2-1)*h*.34);
   g.lineTo(fx+(rnd()*2-1)*w*.42,fy+(rnd()*2-1)*h*.4);
   g.stroke();
   if(rnd()<.5){
    g.fillStyle=P.tuft;g.globalAlpha=.5;
    g.beginPath();g.ellipse((rnd()*2-1)*w*.4,h*.34,
     8+rnd()*14,3.5+rnd()*4,0,0,7);g.fill();g.globalAlpha=1;
   }
   g.restore();
  }
  /* dalles plus petites et espacees (24 dec. : « on voit plus
     du tout le deco », pave geant jusqu'en bas) : la terre, le
     sable ou l'herbe du lieu respirent entre les pierres, le
     sol reste naturel au lieu d'une place pavee enorme */
  var rows=opaque?[-216,-180,-144,-108,-72,-36,0,36,72,108,144,180,216]
                  :[-108,-72,-36,0,36,72,108];
  rows.forEach(function(off,r){
   var step=94,shift=(r%2)*47;
   for(var x=-step;x<1024+step;x+=step){
    var cx=x+shift+(rnd()*2-1)*9;
    var cy=centerY(((cx%1024)+1024)%1024)+off+(rnd()*2-1)*5;
    flagstone(cx,cy,80+rnd()*18,31+rnd()*7,
     (rnd()*2-1)*.06,P.stone[Math.floor(rnd()*P.stone.length)]);
   }
  });
  /* cailloux et sable entre les dalles */
  for(var s=0;s<700;s++){
   var px=rnd()*1024,py=centerY(px)+(rnd()*2-1)*(opaque?250:150);
   g.fillStyle=s%3?"rgba(60,40,20,.18)":"rgba(255,240,210,.2)";
   g.beginPath();g.ellipse(px,py,2+rnd()*6,1.5+rnd()*3,rnd()*3,0,7);g.fill();
  }
  /* pierres de bordure des deux cotes du chemin (ruban seul :
     le premier plan est un pave continu, sans bordure) */
  for(var bx=6;!opaque&&bx<1024;bx+=40+rnd()*30){
   [-1,1].forEach(function(sd){
    var by=centerY(bx)+sd*(162+rnd()*12);
    g.fillStyle=P.edge;
    g.beginPath();g.ellipse(bx,by,15+rnd()*13,9+rnd()*7,rnd()*3,0,7);g.fill();
    g.fillStyle="rgba(255,255,255,.24)";
    g.beginPath();g.ellipse(bx-4,by-3,5+rnd()*4,2.6+rnd()*2,0,0,7);g.fill();
   });
  }
  /* herbes et fleurs sur les marges, jamais sur les dalles ;
     premier plan : quelques touffes entre les dalles seulement */
  for(var t2=0;t2<(opaque?240:760);t2++){
   var tx=rnd()*1024,side=rnd()<.5?-1:1;
   var ty=opaque?rnd()*512:centerY(tx)+side*(178+rnd()*66);
   if(ty<8||ty>504)continue;
   g.strokeStyle=P.tuft;g.lineWidth=2.4;
   g.globalAlpha=kind==="sand"?.45:.85;
   for(var bl=0;bl<4;bl++){
    g.beginPath();g.moveTo(tx,ty);
    g.quadraticCurveTo(tx+(bl-1.5)*4,ty-9-rnd()*8,
     tx+(bl-1.5)*8,ty-14-rnd()*10);g.stroke();
   }
   g.globalAlpha=1;
   if(t2%4===0){
    g.fillStyle=P.flower[t2%3];g.globalAlpha=.85;
    g.beginPath();g.arc(tx+6,ty-8,4.6,0,7);g.fill();g.globalAlpha=1;
   }
  }
  if(kind==="sand"){ /* coquillages sur les marges de sable */
   for(var sh=0;sh<60;sh++){
    var sx=rnd()*1024,sside=rnd()<.5?-1:1;
    var sy=opaque?rnd()*512:centerY(sx)+sside*(184+rnd()*58);
    if(sy<8||sy>504)continue;
    g.fillStyle=sh%2?"#fff3e0":"#ffb8c8";
    g.beginPath();g.ellipse(sx,sy,5+rnd()*5,3+rnd()*3,rnd()*3,0,7);g.fill();
   }
  }
  if(kind==="dark"){ /* cristaux luisants sur les marges */
   for(var cr=0;cr<40;cr++){
    var cx2=rnd()*1024,cside=rnd()<.5?-1:1;
    var cy2=opaque?rnd()*512:centerY(cx2)+cside*(186+rnd()*56);
    if(cy2<12||cy2>500)continue;
    g.fillStyle=cr%2?"rgba(196,74,255,.85)":"rgba(55,224,255,.85)";
    g.beginPath();g.moveTo(cx2,cy2-9);g.lineTo(cx2+5,cy2+6);
    g.lineTo(cx2-5,cy2+6);g.closePath();g.fill();
   }
  }
  /* grain fin : le sol reste net plein ecran */
  for(var fg=0;fg<7000;fg++){
   var gx=rnd()*1024,gy=rnd()*512;
   g.fillStyle=fg%2?"rgba(70,48,24,.09)":"rgba(255,246,220,.1)";
   g.fillRect(gx,gy,.7+rnd()*.9,.7+rnd()*.9);
  }
  /* bords fondus dans le decor peint : aucun rectangle visible,
     le chemin semble ne faire qu'un avec le sol du lieu.
     Variante opaque (premier plan) : aucun fondu, le sol
     couvre tout jusqu'en bas de l'ecran. */
  if(!opaque){
   g.globalCompositeOperation="destination-out";
   var fadeT=g.createLinearGradient(0,0,0,168);
   fadeT.addColorStop(0,"rgba(0,0,0,1)");fadeT.addColorStop(1,"rgba(0,0,0,0)");
   g.fillStyle=fadeT;g.fillRect(0,0,1024,168);
   var fadeB=g.createLinearGradient(0,356,0,512);
   fadeB.addColorStop(0,"rgba(0,0,0,0)");fadeB.addColorStop(1,"rgba(0,0,0,1)");
   g.fillStyle=fadeB;g.fillRect(0,356,1024,156);
   g.globalCompositeOperation="source-over";
  }
 });
 tex.wrapS=THREE.RepeatWrapping;tex.wrapT=THREE.RepeatWrapping;
 if(opaque){
  /* phase alignee sur le ruban lointain : a z egal, les dalles
     du premier plan prolongent exactement celles du ruban
     (ruban : profondeur 8.2 centre z=-0.1 ; premier plan :
     profondeur 30 centre z=15, meme echelle de dalle) */
  tex.repeat.set(17,30/8.2);tex.offset.y=-26/8.2;
 }else tex.repeat.set(17,1);
 tex.anisotropy=renderer?Math.min(16,renderer.capabilities.getMaxAnisotropy()):4;
 tex.userData.shared=true;pathTexCache[cacheKey]=tex;return tex;
}
function buildCampaignPath(arena){
 var g=grp(arena,0,0,0);g.visible=false;
 var u=arena.userData;u.pathGroup=g;
 var tex=campaignPathTex("jungle");
 var mat=new THREE.MeshStandardMaterial({map:tex,transparent:true,
  alphaTest:.02,depthWrite:false,roughness:1,
  emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.11,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 u.pathMat=mat;
 /* SOL CONTINU JUSQU'EN BAS DE L'ECRAN (Johan, 24 dec. :
    « pourquoi le chemin flotte au milieu comme un pont »).
    Avant : un seul ruban de 8.2 de profondeur, bord avant au
    milieu de l'ecran, et la rue peinte du decor reapparaissait
    en dessous, comme une deuxieme rue. Maintenant deux plans
    de meme pave, dalles en phase : le ruban lointain fondu
    dans le decor derriere les heros, et le sol opaque du
    premier plan qui part sous leurs pieds et court jusqu'a
    derriere la camera : aucun bord visible, aucun pont. */
 var foreTex=campaignPathTex("jungle",true);
 var foreMat=new THREE.MeshStandardMaterial({map:foreTex,
  roughness:1,emissive:0xffffff,emissiveMap:foreTex,
  emissiveIntensity:.11});
 u.pathMatFore=foreMat;
 var fore=new THREE.Mesh(new THREE.PlaneGeometry(132,30),foreMat);
 fore.rotation.x=-Math.PI/2;fore.position.set(16,-.04,15);
 fore.receiveShadow=true;g.add(fore);
 /* long ruban horizontal qui traverse les 3 etapes de gauche
    a droite, assez large pour porter heros et ennemis, bord
    lointain fondu dans le sol peint du lieu */
 var ground=new THREE.Mesh(new THREE.PlaneGeometry(132,8.2),mat);
 ground.rotation.x=-Math.PI/2;ground.position.set(16,-.025,-.1);
 ground.receiveShadow=true;ground.renderOrder=1;g.add(ground);
 /* DECOR = PEINTURE DU LIEU (comme la ville) : aucun element
    3D pauvre ne vient gacher le fond peint riche. Le chemin
    de pierres horizontal est integre au sol, le fond peint
    defile en parallaxe derriere en trois plans, lumiere
    chaude par-dessus (CSS). Leger : un seul plan texture. */
 return g;
}
function buildArena(){
 var arena=new THREE.Group();scene.add(arena);
 arena.userData.flames=[];arena.userData.crystals=[];arena.userData.banners=[];
 arena.userData.backMats=[];arena.userData.bannerCloths=[];
 /* fond peint du lieu (campagne) ou de la faction (arène/donjon) :
    plage -> fond plage, marché -> fond marché, jungle -> fond jungle */
 /* fond de secours peint (ciel du District, jungle, brume
    dorée) affiché dès la création : le panneau du fond n'est
    jamais blanc en attendant la texture du lieu */
 var backFallback=canvasTex(1024,512,function(g){g.scale(2,2);
  var sky=g.createLinearGradient(0,0,0,256);
  sky.addColorStop(0,"#2a1450");sky.addColorStop(.45,"#4a2a6e");
  sky.addColorStop(.72,"#7a4a3a");sky.addColorStop(1,"#2b2019");
  g.fillStyle=sky;g.fillRect(0,0,512,256);
  var sun=g.createRadialGradient(256,150,8,256,150,150);
  sun.addColorStop(0,"rgba(255,217,94,.85)");
  sun.addColorStop(.35,"rgba(255,160,60,.35)");
  sun.addColorStop(1,"rgba(255,160,60,0)");
  g.fillStyle=sun;g.fillRect(0,0,512,256);
  g.fillStyle="#173d28";
  for(var i=0;i<26;i++){
   var x=(i*83)%512,h=60+((i*47)%70);
   g.beginPath();g.moveTo(x-26,256);g.lineTo(x,256-h);
   g.lineTo(x+26,256);g.closePath();g.fill();
  }
  g.fillStyle="rgba(10,30,20,.55)";g.fillRect(0,224,512,32);
 });
 backFallback.userData.shared=true;
 var backMat=new THREE.MeshBasicMaterial({fog:false,color:0xffffff,
  map:backFallback});
 arena.userData.backMats.push(backMat);
 var back=new THREE.Mesh(new THREE.PlaneGeometry(54,22.6),backMat);
 back.position.set(0,7.6,-24);arena.add(back);
 arena.userData.backMesh=back;
 /* sol lointain */
 var groundTex=canvasTex(1024,1024,function(g){g.scale(2,2);
  var gr=g.createRadialGradient(256,256,30,256,256,360);
  gr.addColorStop(0,"#3a2b22");gr.addColorStop(.58,"#2b2019");
  gr.addColorStop(1,"#17110d");g.fillStyle=gr;g.fillRect(0,0,512,512);
  for(var i=0;i<1500;i++){
   g.fillStyle=i%3?"rgba(255,233,168,.045)":"rgba(0,0,0,.16)";
   g.beginPath();g.ellipse((i*197)%512,(i*131)%512,3+(i%9),2+(i%5),(i%7)*.4,0,7);g.fill();
  }
  g.strokeStyle="rgba(255,217,94,.055)";g.lineWidth=2;
  for(var r=72;r<360;r+=72){g.beginPath();g.arc(256,256,r,0,7);g.stroke()}
 });
 groundTex.wrapS=groundTex.wrapT=THREE.RepeatWrapping;groundTex.repeat.set(7,7);
 var groundMat=new THREE.MeshStandardMaterial({map:groundTex,roughness:1,emissive:0xffffff,emissiveMap:groundTex,emissiveIntensity:.36});
 arena.userData.groundMat=groundMat;
 var ground=new THREE.Mesh(new THREE.CircleGeometry(56,40),groundMat);
 ground.rotation.x=-Math.PI/2;ground.position.y=-.52;ground.receiveShadow=true;arena.add(ground);
 arena.userData.groundMesh=ground;
 /* plateforme de combat en pierre */
 var topTex=canvasTex(2048,2048,function(g){g.scale(2,2);
  var cx=512,cy=512;
  var gr=g.createRadialGradient(cx,cy,40,cx,cy,512);
  gr.addColorStop(0,"#7a6248");gr.addColorStop(.48,"#5d4834");
  gr.addColorStop(.82,"#42301f");gr.addColorStop(1,"#2c2016");
  g.fillStyle=gr;g.fillRect(0,0,1024,1024);
  for(var i=0;i<5200;i++){
   g.fillStyle=i%3?"rgba(255,255,255,.035)":"rgba(0,0,0,.17)";
   g.fillRect((i*197)%1024,(i*131)%1024,3,3);
  }
  g.strokeStyle="rgba(10,6,22,.72)";g.lineWidth=5;
  [150,265,385,478].forEach(function(r){g.beginPath();g.arc(cx,cy,r,0,7);g.stroke()});
  g.lineWidth=3;g.strokeStyle="rgba(10,6,22,.52)";
  for(var a=0;a<16;a++){
   g.beginPath();g.moveTo(cx+Math.cos(a/16*6.283)*150,cy+Math.sin(a/16*6.283)*150);
   g.lineTo(cx+Math.cos(a/16*6.283)*478,cy+Math.sin(a/16*6.283)*478);g.stroke();
  }
  g.strokeStyle="rgba(176,107,232,.5)";g.lineWidth=4;
  g.beginPath();g.arc(cx,cy,428,0,7);g.stroke();
  g.strokeStyle="rgba(255,217,94,.92)";g.lineWidth=7;
  g.shadowColor="rgba(255,201,60,.55)";g.shadowBlur=12;
  g.beginPath();g.arc(cx,cy,322,0,7);g.stroke();
  g.shadowBlur=0;g.strokeStyle="rgba(255,233,168,.38)";g.lineWidth=3;
  g.beginPath();g.arc(cx,cy,205,0,7);g.stroke();
  g.beginPath();g.arc(cx,cy,118,0,7);g.stroke();
 });
 var sideMat=M(0x4a3826,{roughness:.95,transparent:true,opacity:.92});
 var topMat=new THREE.MeshStandardMaterial({map:topTex,roughness:.9,emissive:0xffffff,emissiveMap:topTex,emissiveIntensity:.44,transparent:true,opacity:.9});
 arena.userData.platSideMat=sideMat;arena.userData.platTopMat=topMat;
 var plat=new THREE.Mesh(new THREE.CylinderGeometry(6.5,7.2,.55,44),[sideMat,topMat,sideMat]);
 plat.position.y=-.27;plat.receiveShadow=true;arena.add(plat);
 arena.userData.plat=plat;
 var rim=torus(arena,6.52,.055,0xffc93c,0,.02,0,{metalness:.8,roughness:.3,emissive:0xb8860b,emissiveIntensity:.22});
 rim.rotation.x=Math.PI/2;arena.userData.rimMat=rim.material;arena.userData.rimMesh=rim;
 var emblem=torus(arena,1.5,.032,0xffc93c,0,.03,0,{metalness:.85,roughness:.25,emissive:0xb8860b,emissiveIntensity:.25});
 emblem.rotation.x=Math.PI/2;arena.userData.emblem=emblem;
 /* sol = la peinture du lieu, plein ecran : aucun disque 3D.
    Il ne reste qu'un capteur d'ombres transparent pour poser
    les heros sur le decor peint, ombres reelles a l'appui. */
 back.visible=false;ground.visible=false;plat.visible=false;
 rim.visible=false;emblem.visible=false;
 var catcher=new THREE.Mesh(new THREE.CircleGeometry(11,40),
  new THREE.ShadowMaterial({opacity:.44,depthWrite:false}));
 catcher.renderOrder=2;
 catcher.rotation.x=-Math.PI/2;catcher.position.y=.01;
 catcher.receiveShadow=true;arena.add(catcher);
 arena.userData.shadowCatcher=catcher;
 /* chemin naturel continu de la campagne (masqué en arène/donjon) */
 buildCampaignPath(arena);
 /* Aucun anneau d eau ni rune flottante : le fond peint porte le decor. */
 arena.userData.shafts=[];
 ["flowerGroup","palmGroup","wildGroup","torchGroup","bannerGroup",
  "gemRing","beachGroup","marketGroup","runeRing","water","water2"]
 .forEach(function(k){
  arena.userData[k]=grp(arena,0,0,0);arena.userData[k].visible=false;
 });
 return arena;
}
function stripeTex(c1,c2){
 return canvasTex(256,256,function(g){
  for(var i=0;i<8;i++){g.fillStyle=i%2?c1:c2;g.fillRect(i*32,0,32,256)}
  g.fillStyle="rgba(255,255,255,.14)";g.fillRect(0,0,256,60);
 });
}
function stripedMat(c1,c2){
 var t=stripeTex(c1,c2);t.wrapS=t.wrapT=THREE.RepeatWrapping;
 return new THREE.MeshStandardMaterial({map:t,roughness:.8});
}
/* DÉCO PLAGE : parasols rayés, planches de surf plantées dans le sable,
   étoiles de mer, coquillages, serviettes, seau, panneau en bois */
function buildBeachDecor(arena){
 var g=grp(arena,0,0,0);
 function parasol(x,z,c1,c2,tilt){
  var p=grp(g,x,-.5,z);p.rotation.z=tilt;
  cyl(p,.05,.06,3.4,0xe8dcc0,0,1.7,0);
  var top=add(p,new THREE.ConeGeometry(2.1,.85,18,1,true),stripedMat(c1,c2),0,3.45,0);
  top.material.side=THREE.DoubleSide;
  sph(p,.12,0xffc93c,0,3.95,0);
  for(var i=0;i<10;i++){var a=i/10*Math.PI*2;
   sph(p,.07,i%2?0xffffff:0xff6bb5,Math.cos(a)*2.05,3.08,Math.sin(a)*2.05)}
 }
 parasol(-5.1,-3.9,"#ff5340","#fff3e0",.16);
 parasol(5.3,-4.3,"#12b5c8","#ffffff",-.14);
 parasol(-6.2,1.2,"#ffb300","#fff3e0",.2);
 function surfboard(x,z,col,rot){
  var b=grp(g,x,-.45,z);b.rotation.set(-.16,rot,.12);
  var board=caps(b,.34,1.9,col,0,1.35,0,{roughness:.35});
  board.scale.set(1,1,.16);
  var stripe=caps(b,.13,1.7,0xffffff,0,1.35,.07,{roughness:.35});
  stripe.scale.set(1,1,.1);
 }
 surfboard(-4.6,-5.9,0xff6bb5,.5);surfboard(4.8,-6.1,0x2ee6c8,-.45);
 surfboard(6.4,1.0,0xffc93c,-1.1);
 function starfish(x,z,col,s){
  var st=grp(g,x,-.42,z);st.rotation.y=x*2.1;
  for(var i=0;i<5;i++){var a=i/5*Math.PI*2;
   var arm=cone(st,.13*s,.62*s,col,Math.cos(a)*.3*s,.05,Math.sin(a)*.3*s);
   arm.rotation.set(Math.sin(a)*1.35,0,-Math.cos(a)*1.35);arm.scale.y=1}
  sph(st,.16*s,col,0,.06,0,1,.55,1);
 }
 starfish(-6.4,4.6,0xff8a3a,1.15);starfish(6.6,4.9,0xff6bb5,.95);
 starfish(-8.8,-1.5,0xffb300,.85);starfish(9,-2,0xff7a5c,1);
 function shell(x,z,col,s){
  var sh=sph(g,.3*s,col,x,-.4,z,1,.55,.85,{roughness:.4});
  sh.rotation.y=x;
  torus(g,.2*s,.045*s,0xffffff,x,-.36,z).rotation.x=Math.PI/2;
 }
 shell(-5.6,5.6,0xffc8dd,1);shell(5.8,5.9,0xfff1d6,.85);
 shell(-10.5,-3.6,0xffb3c8,1.1);shell(10.8,-4,0xffe9a8,.9);
 /* serviettes rayées sur le sable */
 [[-8.2,3.4,"#12b5c8","#ffffff",.5],[8.4,3.2,"#ff5340","#fff3e0",-.4]].forEach(function(t){
  var tw2=add(g,new THREE.BoxGeometry(1.7,.06,2.7),stripedMat(t[2],t[3]),t[0],-.44,t[1]);
  tw2.rotation.y=t[4];
 });
 /* seau + pelle, dunes de sable */
 var bucket=cyl(g,.34,.26,.55,0xff5340,-6.9,-.22,5.8);bucket.rotation.z=.12;
 cyl(g,.03,.03,.7,0xffc93c,-6.35,-.25,6.15).rotation.z=.9;
 box(g,.3,.05,.42,0xffc93c,-6.05,-.42,6.35);
 [[-10,-6.4,2.6],[10.2,-6.8,3],[-10.6,3.6,2.2],[10.8,4,2.4],[0,-10,3.4]].forEach(function(d){
  sph(g,d[2],0xf2d492,d[0],-1.15,d[1],1,.34,1,{roughness:1});
 });
 /* panneau en bois « PLAGE » */
 var sign=grp(g,-7.2,-.5,-7.4);sign.rotation.y=.5;
 cyl(sign,.07,.09,2.6,0x7a5636,0,1.3,0);
 var board2=box(sign,1.9,.62,.09,0x9a6e42,0,2.25,0);
 board2.material=new THREE.MeshStandardMaterial({roughness:.85,
  map:canvasTex(256,96,function(g2){
   g2.fillStyle="#9a6e42";g2.fillRect(0,0,256,96);
   g2.strokeStyle="#5e4026";g2.lineWidth=8;g2.strokeRect(4,4,248,88);
   g2.fillStyle="#fff3d6";g2.font="900 52px Trebuchet MS";
   g2.textAlign="center";g2.textBaseline="middle";g2.fillText("PLAGE",128,50);
  })});
 var board3=box(sign,1.5,.5,.09,0x8a6238,.15,1.55,0);board3.rotation.z=-.1;
 return g;
}
/* DÉCO MARCHÉ : étals à auvents rayés, caisses de fruits tropicaux,
   tonneaux, sacs d'épices, guirlandes de lanternes, fanions */
function buildMarketDecor(arena){
 var g=grp(arena,0,0,0);
 var fruitCols=[0xff8a2a,0xff5340,0xffd95e,0x7CFC9B,0xb06be8,0xff6bb5];
 function crate(x,y,z,rot,fc){
  var c=grp(g,x,y,z);c.rotation.y=rot;
  box(c,.95,.42,.7,0x9a6e42,0,.21,0,{roughness:.95});
  box(c,1.02,.09,.77,0x7a5636,0,.45,0);
  for(var i=0;i<9;i++){
   sph(c,.14,fc[i%fc.length],-.3+(i%3)*.3,.58,-.18+Math.floor(i/3)*.18,1,.92,1,{roughness:.45});
  }
  return c;
 }
 function stall(x,z,rot,c1,c2){
  var s=grp(g,x,-.5,z);s.rotation.y=rot;
  [[-1.35,-.75],[1.35,-.75],[-1.35,.75],[1.35,.75]].forEach(function(p){
   cyl(s,.06,.07,2.9,0x7a5636,p[0],1.45,p[1]);
  });
  box(s,3,.16,1.7,0x8a6238,0,1.02,0);           /* comptoir */
  box(s,3,.95,.14,0x6e4a2a,0,.52,.8);
  var awn=add(s,new THREE.BoxGeometry(3.5,.09,2.4),stripedMat(c1,c2),0,3.05,-.1);
  awn.rotation.x=-.24;
  for(var i=0;i<9;i++) /* feston de l'auvent */
   sph(s,.09,i%2?0xffffff:0xffc93c,-1.6+i*.4,2.72,1.02);
  crate(-.95,1.1,-.25,.08,fruitCols);
  crate(.1,1.1,.28,-.06,[fruitCols[2],fruitCols[0],fruitCols[5]]);
  crate(1.05,1.1,-.2,.12,[fruitCols[3],fruitCols[1],fruitCols[4]]);
  crate(-1.7,-.5,1.15,.4,fruitCols);crate(1.75,-.5,1.1,-.3,[fruitCols[0],fruitCols[2],fruitCols[1]]);
  /* rouleaux de tissus colorés */
  [0xff6bb5,0x12b5c8,0xffb300].forEach(function(col,i){
   var roll=cyl(s,.13,.13,1.7,col,1.62,.85,-.55+i*.3,{roughness:.7});
   roll.rotation.z=.22;
  });
 }
 stall(-5.6,-4.9,.5,"#12b5c8","#ffffff");
 stall(5.6,-4.9,-.5,"#ff5340","#fff3e0");
 stall(-6.8,.2,1.25,"#ffb300","#fff3e0");
 stall(6.8,.2,-1.25,"#b06be8","#ffffff");
 function barrel(x,z){
  var b=grp(g,x,-.5,z);
  cyl(b,.46,.46,1.05,0x8a6238,0,.53,0,{roughness:.9});
  [.18,.53,.88].forEach(function(y){
   var band=torus(b,.47,.035,0x4a3420,0,y,0);band.rotation.x=Math.PI/2;
  });
  sph(b,.4,0xff8a2a,0,1.12,0,1,.4,1);
 }
 barrel(-6.1,4.7);barrel(6.2,4.9);barrel(-6.9,-3.2);barrel(7,-3.4);
 /* sacs d'épices */
 [[-6.5,5.7,0xd94f30],[6.6,5.9,0xe8a81c],[-7.2,-4.4,0x9a4fff],[7.3,-4.6,0x2ea85c]].forEach(function(s2){
  sph(g,.42,0xc8a878,s2[0],-.22,s2[1],1,.78,1,{roughness:1});
  sph(g,.3,s2[2],s2[0],.08,s2[1],1,.42,1,{roughness:1});
 });
 /* guirlandes de lanternes au-dessus de la rue du marché */
 function garland(x1,z1,x2,z2,h){
  var pts=[];
  for(var i=0;i<=10;i++){var t=i/10;
   pts.push([x1+(x2-x1)*t,h-Math.sin(t*Math.PI)*.85,z1+(z2-z1)*t]);}
  tube(g,pts,.025,0x3a2a18);
  for(var j=1;j<10;j++){var p=pts[j];
   var lant=sph(g,.17,[0xffb300,0xff6bb5,0x12b5c8,0xff8a3a][j%4],p[0],p[1]-.3,p[2],1,1.25,1,
    {emissive:[0xff9a00,0xff4fa8,0x0a9ec8,0xff6a00][j%4],emissiveIntensity:.85});
   lant.castShadow=false;
   cyl(g,.02,.02,.18,0x3a2a18,p[0],p[1]-.06,p[2]);
  }
 }
 garland(-7,-6.6,7,-6.6,5.6);
 garland(-8,-1.2,8,-1.2,5.9);
 /* fanions triangulaires */
 function bunting(x1,z1,x2,z2,h){
  var pts=[];
  for(var i=0;i<=10;i++){var t=i/10;
   pts.push([x1+(x2-x1)*t,h-Math.sin(t*Math.PI)*.7,z1+(z2-z1)*t]);}
  tube(g,pts,.02,0x3a2a18);
  for(var j=1;j<10;j++){var p=pts[j];
   var flag=cone(g,.24,.55,[0xff5340,0xffc93c,0x2ee6c8,0xff6bb5,0xb06be8][j%5],
    p[0],p[1]-.3,p[2],{roughness:.7});
   flag.rotation.x=Math.PI;flag.scale.z=.18;
  }
 }
 bunting(-6.4,3.6,6.4,3.6,5.2);
 /* panneau « MARCHÉ » */
 var sign=grp(g,6.1,-.5,-7.4);sign.rotation.y=-.5;
 cyl(sign,.07,.09,2.7,0x7a5636,0,1.35,0);
 var board2=box(sign,2.1,.66,.09,0x9a6e42,0,2.35,0);
 board2.material=new THREE.MeshStandardMaterial({roughness:.85,
  map:canvasTex(256,96,function(g2){
   g2.fillStyle="#9a6e42";g2.fillRect(0,0,256,96);
   g2.strokeStyle="#5e4026";g2.lineWidth=8;g2.strokeRect(4,4,248,88);
   g2.fillStyle="#fff3d6";g2.font="900 46px Trebuchet MS";
   g2.textAlign="center";g2.textBaseline="middle";g2.fillText("MARCHÉ",128,50);
  })});
 return g;
}

var ARENA_THEMES={
 vibe:{sky:0x2a1450,fog:0x4a2a6e,hemiSky:0xbfd8ff,hemiGround:0x5a4028,hemi:.95,
  sun:0xffe0b0,sunI:2.5,rim:0xb06be8,rimI:1.05,fill:0x9fd8ff,back:0xffffff,
  ground:0xffffff,top:0xffffff,side:0x8a6e4a,ring:0xffc93c,crystal:0x9a4fff,
  crystalGlow:0x7a2ffc,flame:0xff8a2a,flameGlow:0xff6a00,banners:[0x6d28b8,0xb8860b],exposure:1.12},
 crystal:{sky:0x160a30,fog:0x2a1450,hemiSky:0xc4a4ff,hemiGround:0x241243,hemi:.8,
  sun:0xd9b8ff,sunI:2.0,rim:0xff6bb5,rimI:1.5,fill:0x7a5cff,back:0xffffff,
  ground:0x8f86b8,top:0xcbb8ff,side:0x5a4a7a,ring:0xb06be8,crystal:0xb06be8,
  crystalGlow:0x8a3ffc,flame:0xb06be8,flameGlow:0x7a2ffc,banners:[0x4a1c86,0x6d28b8],exposure:1.05},
 empire:{sky:0x2e1608,fog:0x5a3418,hemiSky:0xffe0b0,hemiGround:0x5a3418,hemi:.9,
  sun:0xffc978,sunI:2.7,rim:0xff8a3a,rimI:1.25,fill:0xffd95e,back:0xffffff,
  ground:0xc8a878,top:0xffe0ae,side:0x8a5a34,ring:0xffc93c,crystal:0xffb300,
  crystalGlow:0xb8860b,flame:0xff9a2a,flameGlow:0xff7a00,banners:[0x8a5f00,0xb8860b],exposure:1.16},
 jungle:{sky:0x0a2e1e,fog:0x174a32,hemiSky:0xb8ffd8,hemiGround:0x1e4630,hemi:.85,
  sun:0xfff0c8,sunI:2.2,rim:0xb06be8,rimI:.85,fill:0xffd9a8,back:0xffffff,
  ground:0x9fc8a8,top:0xd8e8b8,side:0x5e6e42,ring:0x7cfc9b,crystal:0x2ee6a8,
  crystalGlow:0x12a85c,flame:0xffb347,flameGlow:0xff8a00,banners:[0x145c38,0x1e7a4f],exposure:1.08},
 pirate:{sky:0x081426,fog:0x14263e,hemiSky:0x9fc8ff,hemiGround:0x14263e,hemi:.75,
  sun:0xffe0c0,sunI:1.9,rim:0xb06be8,rimI:1.0,fill:0xffb37a,back:0xffffff,
  ground:0x7a8aa8,top:0xb8c4d8,side:0x3a4658,ring:0x37e0ff,crystal:0x37e0ff,
  crystalGlow:0x1288b8,flame:0xff6a3a,flameGlow:0xe83a12,banners:[0x14263e,0x7a1c14],exposure:1.02},
 minuit:{sky:0x070418,fog:0x1a0f38,hemiSky:0xa8b8ff,hemiGround:0x1a1030,hemi:.72,
  sun:0xb8c8ff,sunI:1.85,rim:0xb06be8,rimI:1.6,fill:0xffd95e,back:0xffffff,
  ground:0x6a74a8,top:0xa8b0d8,side:0x343a5e,ring:0xffd95e,crystal:0xb06be8,
  crystalGlow:0x8a3ffc,flame:0x9a6bff,flameGlow:0x6d28b8,banners:[0x2a1450,0x6d28b8],exposure:1.0},
 lagon:{sky:0x04263a,fog:0x0a4258,hemiSky:0xa8f0ff,hemiGround:0x0a3242,hemi:.82,
  sun:0xffe8c8,sunI:2.1,rim:0xb06be8,rimI:.9,fill:0xffd9a8,back:0xffffff,
  ground:0x5aa8a0,top:0xa8dcd0,side:0x2a5e5a,ring:0x2ee6c8,crystal:0x2ee6c8,
  crystalGlow:0x0a9e8a,flame:0x37e0ff,flameGlow:0x1288b8,banners:[0x0a4a5e,0x12886e],exposure:1.05},
 noir:{sky:0x0a0418,fog:0x1c0b38,hemiSky:0xc4a4ff,hemiGround:0x160a2a,hemi:.8,
  sun:0xffe8ff,sunI:2.6,rim:0xff2b4a,rimI:1.6,fill:0x38e8ff,back:0xffffff,
  ground:0x9a86c4,top:0xb8a6dc,side:0x4a3572,ring:0xc44aff,crystal:0xc44aff,
  crystalGlow:0x8a2ffc,flame:0xff2b4a,flameGlow:0xc21807,banners:[0x2b1052,0x7a1428],exposure:1.08},
 arena:{sky:0x2e0a12,fog:0x4a1420,hemiSky:0xffd0b8,hemiGround:0x4a1c14,hemi:.88,
  sun:0xffb08a,sunI:2.6,rim:0xff4030,rimI:1.35,fill:0xffc93c,back:0xffffff,
  ground:0xc89888,top:0xf2d0ae,side:0x7a4634,ring:0xffb300,crystal:0xff5340,
  crystalGlow:0xc21807,flame:0xff7a2a,flameGlow:0xe84a00,banners:[0x7a1c14,0xb8860b],exposure:1.12},
 /* LA PLAGE : soleil, sable doré, lagon turquoise, fond + déco plage */
 plage:{sky:0x2a7ab8,fog:0x9ad8e8,hemiSky:0xe8f8ff,hemiGround:0xe8d0a0,hemi:1.05,
  sun:0xfff0d0,sunI:2.9,rim:0xb06be8,rimI:.75,fill:0xffe0b0,back:0xffffff,
  ground:0xffe9bb,top:0xfff3d0,side:0xc8a878,ring:0xff8a3a,crystal:0x2ee6c8,
  crystalGlow:0x0a9e8a,flame:0xffb347,flameGlow:0xff8a00,banners:[0xff5340,0x12b5c8],exposure:1.18,water:0x18c8d8},
 /* LE MARCHÉ : lumière chaude de rue marchande, pierre, fond + déco marché */
 marche:{sky:0x3a6ab8,fog:0xe8c8a0,hemiSky:0xfff0d8,hemiGround:0x8a6238,hemi:1.0,
  sun:0xffe0b0,sunI:2.8,rim:0xff8a3a,rimI:1.15,fill:0xffd9a8,back:0xffffff,
  ground:0xd8b890,top:0xf2dcb8,side:0x9a6e42,ring:0xff5340,crystal:0xffb300,
  crystalGlow:0xb8860b,flame:0xff9a2a,flameGlow:0xff7a00,banners:[0xff5340,0xffb300],exposure:1.16,water:0x18b8c8}
};
function applyTheme(name){
 var dungeon=name&&name.indexOf("donjon")===0;
 var t=ARENA_THEMES[dungeon?name.slice(7):name]||ARENA_THEMES.vibe;
 if(!scene)return;
 if(motes)motes.pts.material.color.setHex(t.rim);
 scene.background=null;scene.fog.color.setHex(t.fog);
 var battleEl=document.getElementById("battle");
 if(battleEl){battleEl.dataset.theme=dungeon?"dungeon":(name||"vibe");
  battleEl.classList.toggle("dungeon",dungeon)}
 if(renderer)renderer.toneMappingExposure=t.exposure;
 var L=scene.userData.lights;
 if(L){
  L.hemi.color.setHex(t.hemiSky);L.hemi.groundColor.setHex(t.hemiGround);L.hemi.intensity=t.hemi;
  L.sun.color.setHex(t.sun);L.sun.intensity=t.sunI;
  L.rim.color.setHex(t.rim);L.rim.intensity=t.rimI;
  L.fill.color.setHex(t.fill);
 }
 var ar=scene.userData.arena;if(!ar)return;
 ar.userData.backMats.forEach(function(m,i){
  m.color.setHex(0xffffff);if(i>0)m.color.multiplyScalar(.9);
 });
 if(ar.userData.groundMat)ar.userData.groundMat.color.setHex(0xffffff);
 if(ar.userData.water&&ar.userData.water.material&&t.water)ar.userData.water.material.color.setHex(t.water);
 /* plateforme marbre/mosaïque en vraies couleurs, jamais teintée menthe/orange */
 if(ar.userData.platTopMat)ar.userData.platTopMat.color.setHex(0xffffff);
 if(ar.userData.platSideMat)ar.userData.platSideMat.color.setHex(0x6b5138);
 if(ar.userData.rimMat){ar.userData.rimMat.color.setHex(0xffc93c);
  ar.userData.rimMat.emissive.setHex(0xb8860b);ar.userData.rimMat.emissiveIntensity=.22}
 if(ar.userData.wildGroup&&ar.userData.wildGroup.visible)ar.userData.crystals.forEach(function(m){
  if(m.material.color)m.material.color.setHex(t.crystal);
  if(m.material.emissive)m.material.emissive.setHex(t.crystalGlow);
 });
 ar.userData.flames.forEach(function(m,i){
  if(m.material.color)m.material.color.setHex(i%2?0xffd95e:t.flame);
  if(m.material.emissive)m.material.emissive.setHex(i%2?0xffc93c:t.flameGlow);
 });
 ar.userData.bannerCloths.forEach(function(m,i){
  m.material.color.setHex(t.banners[i%t.banners.length]);
 });
 if(scene.fog){scene.fog.near=dungeon?20:30;scene.fog.far=dungeon?60:90}
 if(dungeon){
  /* salle du donjon 3D : parois, piliers runes, braseros,
     portail — construite une fois, jamais fond uni */
  if(!ar.userData.dungeonGroup)buildDungeon(ar);
  if(ar.userData.dungeonGroup)ar.userData.dungeonGroup.visible=true;
  scene.fog.color.setHex(0x24143f);
  if(renderer)renderer.toneMappingExposure=1.08;
  if(L){
   L.hemi.color.setHex(0xc4a4ff);L.hemi.groundColor.setHex(0x241243);
   L.hemi.intensity=.92;
   L.sun.color.setHex(0xffe0b0);L.sun.intensity=2.35;
   L.rim.color.setHex(0xb06be8);L.rim.intensity=1.25;
   L.fill.color.setHex(0xffd9a8);L.fill.intensity=.72;
  }
  ar.userData.backMats.forEach(function(m,i){
   m.color.setHex(0xffffff);if(i>0)m.color.multiplyScalar(.92)});
 }
}

/* ---------- effets ---------- */
/* effet moderne : un halo lumineux unique qui grandit et
   s'efface — aucune particule vieux jeu dans les combats */
function haloFx(pos,color,n,pow,life,up){
 /* eclat doux et bref, jamais de particules vieux jeu */
 if(reduced)return;
 if(!spriteTex)spriteTex=softSprite();
 var halo=new THREE.Sprite(new THREE.SpriteMaterial({map:spriteTex,
  color:color,transparent:true,opacity:.3,depthWrite:false,
  blending:THREE.AdditiveBlending}));
 halo.position.copy(pos);fxGroup.add(halo);
 rings.push({m:halo,t:0,life:.3,maxR:.85,arc:true,sprite:true});
}
function shockRing(pos,color,maxR,vertical){
 var geo=new THREE.RingGeometry(.965,1,56);
 var mat=new THREE.MeshBasicMaterial({color:color,transparent:true,opacity:.5,side:THREE.DoubleSide,
  depthWrite:false,blending:THREE.AdditiveBlending});
 var m=new THREE.Mesh(geo,mat);m.position.copy(pos);
 if(!vertical)m.rotation.x=-Math.PI/2;
 fxGroup.add(m);
 rings.push({m:m,t:0,life:.48,maxR:maxR||2.6});
 return m;
}
function slashArc(pos,color,big){
 var geo=new THREE.TorusGeometry(big?1.22:.88,big?.045:.034,10,36,Math.PI*1.15);
 var mat=new THREE.MeshBasicMaterial({color:color,transparent:true,opacity:.88,
  depthWrite:false,blending:THREE.AdditiveBlending});
 var m=new THREE.Mesh(geo,mat);m.position.copy(pos);
 m.rotation.z=Math.random()*2.4-.6;
 fxGroup.add(m);
 rings.push({m:m,t:0,life:.28,maxR:1.35,arc:true});
}
function lightPillar(pos,color){
 /* soin : anneau fin au sol, aucun pilier lumineux */
 shockRing(new THREE.Vector3(pos.x,.06,pos.z),color,1.5);
}
function flash(pos,color,inten){
 if(!flashLight)return;
 flashLight.position.copy(pos);flashLight.color.setHex(color);
 flashLight.intensity=inten||26;
}
function chestPos(u){
 var p=new THREE.Vector3();u.rig.root.getWorldPosition(p);
 p.y+=(u.rig.h?u.rig.h*.58:1.45)*(u.rig.root.scale.y||1);return p;
}
function headPos(u){
 var p=new THREE.Vector3();u.rig.head.getWorldPosition(p);
 p.y+=((u.rig.sprite||u.rig.model3d)?.18:.72)*(u.rig.root.scale.y||1);return p;
}
function shake(amt){if(!reduced)shakeAmp=Math.max(shakeAmp,amt)}
function fovPunch(amount){
 if(reduced||!camera)return;
 var start=camera.fov;
 tw(.38,function(k){
  camera.fov=start+Math.sin(k*Math.PI)*amount;
  camera.updateProjectionMatrix();
 }).then(function(){camera.fov=start;camera.updateProjectionMatrix()});
}

/* ---------- caméra ---------- */
function layoutMode(){
 if(!container)return "wide";
 var a=container.clientWidth/Math.max(1,container.clientHeight);
 return a<.82?"portrait":(a<1.18?"square":"wide");
}
function defaultCam(){
 /* camera TROIS-QUARTS (23 dec.) : decalee sur le cote et en
    hauteur, elle voit le volume des heros, le sol en
    perspective et l'ecart de profondeur entre les rangs.
    De face, meme un vrai modele 3D avait l'air plat. */
 var mode=layoutMode();
 /* en campagne la caméra est posée sur l'étape courante du
    chemin : elle a suivi l'équipe vers la droite */
 /* EQUILIBRE DECOR / SOL (Johan, 24 dec. apres z40 : sol pave
    geant jusqu'en bas, decor disparu, juste le ciel orange).
    Camera relevee : le decor du lieu (batiments, palmiers,
    lanternes) occupe le haut et le milieu, les personnages
    sont poses a la jonction vers les deux tiers de l'ecran,
    et le sol naturel ne prend que le bas, en perspective.
    Aucun pont flottant, aucune rue peinte en double : le sol
    3D opaque court toujours jusqu'en bas, il commence juste
    plus bas dans le cadre. */
 if(mode==="portrait")return{pos:new THREE.Vector3(stageX,4.5,17.4),
  look:new THREE.Vector3(stageX,3.3,-.4),fov:55};
 if(mode==="square")return{pos:new THREE.Vector3(stageX-3.0,4.3,14.6),
  look:new THREE.Vector3(stageX+.25,2.35,-.5),fov:47};
 return{pos:new THREE.Vector3(stageX-3.6,4.5,16.6),
  look:new THREE.Vector3(stageX+.3,2.4,-.55),fov:44};
}
function setCam(pos,look,dur){
 var p0=camPosGoal.clone(),l0=camLookGoal.clone();
 return tw(dur||.7,function(k){
  camPosGoal.lerpVectors(p0,pos,k);camLookGoal.lerpVectors(l0,look,k);
 });
}
function camHome(dur){var d=defaultCam();camera.fov=d.fov;camera.updateProjectionMatrix();
 return setCam(d.pos,d.look,dur||.8)}
function camClose(u,dur){
 var p=u.rig.root.position;
 var side=u.side==="hero"?1:-1;
 var rel=p.x-stageX; /* position dans l'étape, pas sur tout le chemin */
 if(layoutMode()==="portrait"){
  /* recule et vise vers le centre : heros ET ennemis restent
     entiers dans le cadre portrait, aucun coupe au bord */
  return setCam(new THREE.Vector3(stageX+rel*.25+side*.3-.5,4.1,16.6),
   new THREE.Vector3(stageX+rel*.3,2.3,p.z*.5),dur||.6);
 }
 return setCam(new THREE.Vector3(stageX+rel*.38+side*.9-1.5,3.5,10.4),
  new THREE.Vector3(stageX+rel*.7,2.15,p.z),dur||.6);
}

/* ---------- unités ---------- */
var currentLayoutMode="wide";
function formationSlots(side,count,mode){
 var hero=side==="hero",sign=hero?-1:1,slots;
 if(mode==="portrait"){
  /* ecartes en diagonale : en portrait les sprites sont larges,
     trop proches ils se cachent les uns derriere les autres */
  /* x resserre : aucun personnage coupe au bord en portrait,
     ils restent en grand au premier plan */
  /* diagonale franche : l'ennemi du fond ne doit jamais être
     caché derrière celui du premier plan (visible entier) */
  /* portrait degage (24 dec., Johan : personnages invisibles
     entasses au centre) : rangs bien ecartes en x et en
     profondeur, chacun entier visible, aucun derriere l'autre */
  /* cascade diagonale large (24 dec., Johan : les autres
     invisibles derriere le premier) : chaque personnage a sa
     colonne et sa profondeur, tetes et corps entiers visibles,
     camera reculee pour que les bords restent dans le cadre */
  if(count<=1)slots=[[1.45,.2]];
  else if(count===2)slots=[[2.0,1.8],[.95,-1.8]];
  else if(count===3)slots=[[2.1,2.05],[.8,-.1],[2.3,-2.4]];
  else slots=[[2.05,2.1],[.8,.55],[2.25,-1.1],[1.0,-2.65]];
 }else{
  var spread=mode==="square"?.88:1;
  if(count<=1)slots=[[2.7*spread,0]];
  else if(count===2)slots=hero?[[4.1*spread,1.8],[1.8*spread,-2.0]]
                               :[[1.8*spread,1.8],[4.1*spread,-2.0]];
  else if(count===3)slots=hero?[[4.9*spread,2.6],[1.6*spread,.15],[3.1*spread,-2.6]]
                               :[[1.6*spread,2.6],[4.9*spread,.15],[3.1*spread,-2.6]];
  else slots=hero?[[4.6*spread,2.5],[2.15*spread,.85],[3.7*spread,-.95],[1.35*spread,-2.5]]
                  :[[2.15*spread,2.5],[4.6*spread,.85],[1.35*spread,-.95],[3.7*spread,-2.5]];
 }
 return slots.map(function(s){return[sign*s[0],s[1]]});
}
function unitScale(u,mode){
 var sprite=!!u.rig.sprite||!!u.rig.model3d;
 if(mode==="portrait")return sprite?(u.side==="hero"?1.05:.92):1.0;
 if(mode==="square")return sprite?(u.side==="hero"?1.6:1.42):1.54;
 return sprite?(u.side==="hero"?1.5:1.36):1.46;
}
function layoutUnits(snap){
 var mode=layoutMode();currentLayoutMode=mode;
 var heroes=units.filter(function(u){return u.side==="hero"});
 var foes=units.filter(function(u){return u.side!=="hero"});
 [heroes,foes].forEach(function(team){
  var slots=formationSlots(team.length&&team[0].side,team.length,mode);
  team.forEach(function(u,i){
   var slot=slots[Math.min(i,slots.length-1)]||[0,0];
   u.home=new THREE.Vector3(slot[0]+stageX,0,slot[1]);
   var base=u.rig.baseScale||1;
   var sc=unitScale(u,mode)*(1+slot[1]*.05); /* echelle perspective : devant plus grand, derriere plus petit */
   var maxW=mode==="portrait"?2.35:2.7;
   if(u.rig.w&&u.rig.w*sc>maxW)sc=maxW/u.rig.w;
   u.rig.root.scale.setScalar(base*sc);
   if(snap&&!u._posing){
    u.rig.root.position.x=u.home.x;
    u.rig.root.position.z=u.home.z;
    if(Math.abs(u.rig.root.position.y)<.02)u.rig.root.position.y=0;
   }
  });
 });
 return mode;
}

/* Gardien du donjon : bouclier rond, hache et cercle a cornes
   en pieces 3D low-poly, poses sur l'ennemi sans changer son design. */
function dungeonGear(u){
 var rig=u.rig,h=rig.h||2.3,w=rig.w||h*.72;
 var g=grp(rig.body,0,0,0);g.name="dungeonGear";
 var steel={metalness:.78,roughness:.38},gold={metalness:.85,roughness:.28};
 var sh=grp(g,-w*.52,h*.44,.2);
 var disc=cyl(sh,.42,.42,.09,0x7a2a1e,0,0,0,{roughness:.7});
 disc.rotation.x=Math.PI/2;
 var rim2=torus(sh,.42,.055,0xb08d5a,0,0,.05,steel);
 sph(sh,.15,0xd9dee8,0,0,.09,1,1,.65,steel);
 [-.24,0,.24].forEach(function(yy){
  box(sh,.78,.07,.03,0x9aa4b5,0,yy,.06,steel);});
 var ax=grp(g,w*.54,h*.46,.16);ax.rotation.z=-.32;
 cyl(ax,.045,.055,1.25,0x6e4a2a,0,0,0,{roughness:.85});
 var blade=box(ax,.42,.52,.07,0xc8d2e0,.24,.42,0,steel);
 blade.rotation.z=.35;
 cone(ax,.09,.34,0xd9dee8,0,.78,0,steel);
 var circ=torus(g,w*.23,.05,0xb08d5a,0,h*.985,.02,gold);
 circ.rotation.x=Math.PI/2.25;
 [-1,1].forEach(function(sd){
  var horn=cone(g,.11,.52,0xe8e2d2,sd*w*.3,h*1.02,0,{roughness:.6});
  horn.rotation.z=sd*-1.05;});
 g.traverse(function(m){m.castShadow=false});
 return g;
}
function makeLabel(u){
 var d=document.createElement("button");
 d.type="button";
 d.setAttribute("aria-label","Cibler "+u.name);
 d.className="u-label "+(u.side==="foe"?"foe":"hero");
 d.innerHTML='<div class="u-status"></div><div class="u-name">'+u.name+'</div>'
  +'<div class="u-hp"><i></i><span></span></div>'
  +'<div class="u-rage" title="'+(u.side==="hero"
    ?"Fureur d'équipe":"Rage de l'ennemi")+'"><i></i></div>';
 /* un seul déclenchement, au toucher : pointerdown + click
    déclenchaient l'attaque deux fois et le second appel pouvait
    retomber sur le tour suivant */
 d.addEventListener("pointerdown",function(ev){
  ev.preventDefault();ev.stopPropagation();
  if(u.targetable&&u.alive&&onTargetClick)onTargetClick(u);
 });
 labelLayer.appendChild(d);u.label=d;
 d._hpFill=d.querySelector(".u-hp i");
 d._hpNum=d.querySelector(".u-hp span");
 d._rageFill=d.querySelector(".u-rage i");
 d._status=d.querySelector(".u-status");
 refreshHP(u);
}
function refreshHP(u){
 if(!u||!u.label)return;
 var pct=Math.max(0,u.hp/u.maxhp*100);
 var fill=u.label._hpFill,num=u.label._hpNum;
 if(fill)fill.style.width=pct+"%";
 if(num)num.textContent=Math.max(0,Math.round(u.hp))+" / "+u.maxhp;
 u.label.classList.toggle("dead",!u.alive);
 u.label.classList.toggle("low",u.alive&&pct<30);
 var rageEl=u.label._rageFill;
 if(rageEl){
  var rv=u.side==="hero"
   ?((typeof B!=="undefined"&&B&&typeof B.fury==="number")
     ?B.fury:(u.rage||0))
   :Math.min(100,(1-Math.max(0,u.hp)/Math.max(1,u.maxhp))*135);
  rageEl.style.width=Math.max(0,Math.min(100,rv))+"%";
 }
 var stEl=u.label._status;
 if(stEl){
  var icons={burn:"Brûlure",poison:"Poison",stun:"Étourdi"},txt="";
  (u.status||[]).forEach(function(st){txt+=(icons[st.kind]||"")+(st.turns>1?" "+st.turns:"")+" · "});
  if(u.shield>0)txt+="Bouclier "+Math.round(u.shield);
  txt=txt.replace(/ · $/,"");
  stEl.textContent=txt;
 }
}
function disposeObject(obj){
 obj.traverse(function(m){
  /* héros 3D : géométrie et textures du GLB sont partagées entre
     combats, on ne détruit que le matériau cloné de l'unité */
  if(m.geometry&&!(m.geometry.userData&&m.geometry.userData.shared))
   m.geometry.dispose();
  if(m.material){
   (Array.isArray(m.material)?m.material:[m.material]).forEach(function(mat){
    if(mat.userData&&mat.userData.shared)return;
    if(mat.map&&mat.map!==spriteTex&&!(mat.map.userData&&mat.map.userData.shared))mat.map.dispose();
    mat.dispose();
   });
  }
  if(m.customDepthMaterial)m.customDepthMaterial.dispose();
 });
}
function clearGroup(group){
 while(group.children.length){
  var child=group.children[0];group.remove(child);disposeObject(child);
 }
}
function createBattleUnit(u){
 var isSprite=!!SPRITE_H[u.kind];
 /* les héros validés entrent en vraie 3D texturée, en
    campagne, donjon et arène (même écran de combat) */
 u.rig=HERO_MODELS[u.kind]?buildModelRig(u.kind,u.side)
  :(isSprite?buildSpriteRig(u.kind,u.side)
   :(BUILDERS[u.kind]||BUILDERS.gorilla)());
 u.rig.baseScale=u.rig.root.scale.x||1;
 u.home=new THREE.Vector3(0,0,0);
 u.rig.root.position.copy(u.home);
 /* modèle face +Z : trois-quarts vers l'adversaire, design lisible */
 /* trois-quarts franc vers l'adversaire : on voit le volume,
    le profil et le design, jamais un personnage plat de face */
 u.faceY=(u.rig.sprite&&!u.rig.model3d)
  ?(u.side==="hero"?.22:-.22):(u.side==="hero"?.8:-.8);
 resetFacing(u);
 u.phase=Math.random()*6.28;
 u.deadShown=false;u.active=false;u.targetable=false;u._posing=false;
 var ring=new THREE.Group();ring.position.y=.05;u.rig.root.add(ring);u.ring=ring;
 ring.material=new THREE.MeshBasicMaterial({color:0xffd95e,
  transparent:true,opacity:0,depthWrite:false,
  blending:THREE.AdditiveBlending});
 var ringMesh=new THREE.Mesh(new THREE.TorusGeometry(.8,.02,10,56),
  ring.material);
 ringMesh.rotation.x=Math.PI/2;ring.add(ringMesh);
 var ringMesh2=new THREE.Mesh(new THREE.TorusGeometry(.58,.012,10,48),
  ring.material);
 ringMesh2.rotation.x=Math.PI/2;ringMesh2.position.y=.012;ring.add(ringMesh2);
 u.shards=null;
 var shadow=new THREE.Mesh(new THREE.CircleGeometry(.72,26),
  new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.3,depthWrite:false}));
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.025;shadow.scale.set(1.15,.62,1);u.rig.root.add(shadow);
 unitGroup.add(u.rig.root);
 makeLabel(u);
 units.push(u);
 return u;
}
function walkUnitsIn(list,fromRight,dur){
 var token=curToken;
 list.forEach(function(u,i){
  if(!u.alive)return;
  var startX=u.home.x+(fromRight?3.4:-3.4);
  u._posing=true;u.rig.root.position.set(startX,0,u.home.z);
  u.rig.body.rotation.x=0;u.rig.body.rotation.z=0;
  /* héros 3D : il entre en marchant de profil, bras et jambes
     en balancier, puis se retourne face à l'adversaire */
  var travelFace=fromRight?-Math.PI/2:Math.PI/2;
  var gait=gaitTracker(u,i*2.1);
  setTimeout(function(){
   if(!alive(token))return;
   tw(dur||.95,function(k){
    u.rig.root.position.x=startX+(u.home.x-startX)*k;
    u.rig.root.position.z=u.home.z;
    if(u.rig.model3d){
     /* vrais pas : la phase avance avec la distance, le pied
        d'appui reste planté ; amplitude qui démarre et se pose
        en douceur comme une vraie marche qui s'arrête */
     u.rig.body.position.y=0;u.rig.body.rotation.z=0;
     var settle=sstep(.72,1,k);
     u.rig.root.rotation.y=travelFace+(u.faceY-travelFace)*settle;
     var amp=.25+.75*Math.pow(Math.sin(Math.PI*Math.min(1,k*1.06)),.6);
     setPose(u.rig,walkPose(u.kind,gait.step(1),amp));
    }else{
     u.rig.body.position.y=Math.abs(Math.sin(k*Math.PI*5+i))*.075*(1-k*.35);
     u.rig.body.rotation.z=Math.sin(k*Math.PI*5+i)*.025;
    }
   },easeIO).then(function(){
    u.rig.root.position.set(u.home.x,0,u.home.z);
    u.rig.body.position.y=0;u.rig.body.rotation.z=0;
    u.rig.body.rotation.y=0;u._posing=false;
    if(u.rig.model3d){setPose(u.rig,neutralPose());resetFacing(u)}
   });
   /* FILET ENTREE (24 dec., Johan : les autres invisibles) :
      si la boucle d'animation est ralentie/figee (telephone
      faible), le tween d'entree peut ne jamais finir et l'unite
      reste hors cadre en _posing. Au bout du delai reel, on la
      pose a sa place, visible, quoi qu'il arrive. */
   setTimeout(function(){
    if(!alive(token)||!u._posing)return;
    if(Math.abs(u.rig.root.position.x-u.home.x)<.05)return;
    u.rig.root.position.set(u.home.x,0,u.home.z);
    u.rig.body.position.y=0;u.rig.body.rotation.z=0;
    u.rig.body.rotation.y=0;u._posing=false;
    if(u.rig.model3d){setPose(u.rig,neutralPose());resetFacing(u)}
   },(dur||.95)*1000+1100);
  },i*70);
 });
}
function setup(heroes,foes,clickCb,theme,decor){
 curToken++;tweens.forEach(function(t){t.res()});tweens=[];
 /* les sprites des unités de CE combat d'abord : un ennemi
    sans texture est invisible, il passe avant le préchargement */
 heroes.concat(foes).forEach(function(u){
  if(SPRITE_H[u.kind])loadSpriteTex(u.kind)});
 onTargetClick=clickCb;stageProgress=0;setStageX(0);
 if(darkFaction&&(!theme||theme==="vibe")&&!decor)theme="noir";
 applyDecor(decor||null);updateBackdropTransform();
 applyTheme(theme||"vibe");enforceGround();
 units=[];clearGroup(unitGroup);clearGroup(fxGroup);
 rings=[];pillars=[];projectiles=[];
 labelLayer.innerHTML="";
 heroes.concat(foes).forEach(createBattleUnit);
 layoutUnits(true);
 var d=defaultCam();
 camPos=d.pos.clone();camLook=d.look.clone();
 camPosGoal=d.pos.clone();camLookGoal=d.look.clone();
 camera.fov=d.fov;camera.updateProjectionMatrix();
 /* l'equipe entre en marchant vers la droite : le decor
    defile vers la gauche pendant son entree, pas figee */
 backWalkUntil=performance.now()+1150;
 walkUnitsIn(heroes,false,.95);
 walkUnitsIn(foes,true,.95);
}
function advanceWave(heroes,foes,clickCb,progress){
 /* AVANCE DANS LE STAGE : l'equipe marche vers la droite le
    long du chemin de pierres horizontal jusqu'a l'etape
    suivante (14 unites plus loin). Les heros partent d'abord,
    la camera suit avec un leger retard puis les rattrape, les
    dalles defilent sous leurs pieds, le premier plan peint
    defile moins vite, le fond encore moins : vraie avance.
    Les ennemis suivants arrivent devant, au bout du chemin.
    Vague 1 -> Vague 2 -> Boss : trois endroits du meme lieu. */
 var token=curToken;onTargetClick=clickCb;
 enforceGround(); /* Boss compris : aucun disque ne revient */
 progress=Math.max(0,Math.min(2,progress||0));
 var backStartProgress=stageProgress;
 var oldStageX=stageX;
 var heroStarts=heroes.map(function(u){
  return{x:u.rig.root.position.x,z:u.rig.root.position.z};
 });
 var oldFoes=units.filter(function(u){return u.side!=="hero"});
 oldFoes.forEach(function(u){
  if(u.label&&u.label.parentNode)u.label.parentNode.removeChild(u.label);
  unitGroup.remove(u.rig.root);disposeObject(u.rig.root);
 });
 units=heroes.slice();
 foes.forEach(createBattleUnit);
 setStageX(progress*STAGE_SEG);
 layoutUnits(false); /* nouvelles positions d'etape, sans teleporter */
 foes.forEach(function(u){
  u._posing=true;u.rig.root.position.x=u.home.x+6.5;
  u.rig.root.position.z=u.home.z;
 });
 var heroGaits=heroes.map(function(u,i){return gaitTracker(u,i*2.1)});
 var foeGaits=foes.map(function(u,i){return gaitTracker(u,i*2.1+1)});
 var camStart=camPosGoal.clone(),lookStart=camLookGoal.clone();
 var home=defaultCam();
 heroes.forEach(function(u){u._posing=true});
 var advP=tw(2.55,function(k){
  /* k lineaire ici : chaque acteur a sa propre courbe.
     Heros d'abord, camera en retard qui rattrape, decor
     pilote par la camera (parallaxe physiquement juste). */
  var e=easeIO(k);
  var camK=Math.max(0,Math.min(1,(k-.1)/.9));
  var camE=easeIO(camK);
  heroes.forEach(function(u,i){
   if(!u.alive)return;
   u.rig.root.position.x=heroStarts[i].x+(u.home.x-heroStarts[i].x)*e;
   u.rig.root.position.z=heroStarts[i].z+(u.home.z-heroStarts[i].z)*e;
   if(u.rig.model3d){
    /* course humanoide de profil vers la droite, pas cales sur
       la distance parcourue, retour face a l'ennemi a l'arrivee */
    u.rig.body.position.y=0;u.rig.body.rotation.z=0;
    var settleH=sstep(.86,1,k);
    u.rig.root.rotation.y=Math.PI/2+(u.faceY-Math.PI/2)*settleH;
    var ampH=.35+.9*Math.pow(Math.sin(Math.PI*Math.min(1,k*1.04)),.55);
    setPose(u.rig,walkPose(u.kind,heroGaits[i].step(1.22),ampH));
   }else{
    u.rig.body.position.y=Math.abs(Math.sin(k*Math.PI*9+i))*.09*(1-k*.3);
    u.rig.body.rotation.z=Math.sin(k*Math.PI*9+i)*.03;
   }
  });
  foes.forEach(function(u,i){
   /* les ennemis suivants apparaissent DEVANT, au bout du
      chemin, et marchent a la rencontre de l'equipe */
   var fk=Math.max(0,Math.min(1,(k-.46)/.54));
   u.rig.root.position.x=u.home.x+6.5*(1-easeIO(fk));
   u.rig.root.position.z=u.home.z;
   if(u.rig.model3d){
    u.rig.body.position.y=0;u.rig.body.rotation.z=0;
    var settleF=sstep(.78,1,fk);
    u.rig.root.rotation.y=-Math.PI/2+(u.faceY+Math.PI/2)*settleF;
    var ampF=fk<=0?0:.3+.8*Math.pow(
     Math.sin(Math.PI*Math.min(1,fk*1.05)),.6);
    setPose(u.rig,walkPose(u.kind,foeGaits[i].step(1.1),ampF));
   }else{
    u.rig.body.position.y=fk<=0?0:
     Math.abs(Math.sin(fk*Math.PI*7+i))*.08*(1-fk*.3);
    u.rig.body.rotation.z=fk<=0?0:Math.sin(fk*Math.PI*7+i)*.028;
   }
  });
  /* le decor defile au rythme de la camera, pas des heros :
     fond lent, plan intermediaire moyen, premier plan rapide,
     dalles du chemin encore plus rapides sous les pieds */
  stageProgress=backStartProgress+(progress-backStartProgress)*e;
  updateBackdropTransform();
  /* ombres et lumieres suivent l'equipe le long du chemin */
  moveStageLights(oldStageX+(stageX-oldStageX)*e);
  /* camera qui suit avec retard : les heros gagnent d'abord du
     terrain dans le cadre, elle recule un peu pour montrer le
     chemin parcouru, vise devant, puis les rattrape a l'arrivee */
  var pull=Math.sin(camE*Math.PI);
  camPosGoal.set(camStart.x+(home.pos.x-camStart.x)*camE,
   camStart.y+(home.pos.y-camStart.y)*camE+pull*.55,
   camStart.z+(home.pos.z-camStart.z)*camE+pull*1.7);
  camLookGoal.set(lookStart.x+(home.look.x-lookStart.x)*camE+pull*1.3,
   lookStart.y+(home.look.y-lookStart.y)*camE,
   lookStart.z+(home.look.z-lookStart.z)*camE);
 },function(k){return k}).then(function(){
  if(!alive(token))return false;
  heroes.concat(foes).forEach(function(u){
   u.rig.root.position.set(u.home.x,0,u.home.z);
   u.rig.body.position.y=0;u.rig.body.rotation.z=0;
   u.rig.body.rotation.y=0;u._posing=false;
   if(u.rig.model3d){setPose(u.rig,neutralPose());resetFacing(u)}
  });
  stageProgress=progress;moveStageLights(stageX);
  updateBackdropTransform();
  camPosGoal.copy(home.pos);camLookGoal.copy(home.look);
  return true;
 });
 /* filet avance d'etape : boucle figee = equipe posee a sa
    place au bout du delai reel, jamais invisible hors cadre */
 return Promise.race([advP,new Promise(function(res){
  setTimeout(function(){
   if(!alive(token)){res(false);return}
   heroes.concat(foes).forEach(function(u){
    u.rig.root.position.set(u.home.x,0,u.home.z);
    u.rig.body.position.y=0;u.rig.body.rotation.z=0;
    u.rig.body.rotation.y=0;u._posing=false;
    if(u.rig.model3d){setPose(u.rig,neutralPose());resetFacing(u)}
   });
   stageProgress=progress;moveStageLights(stageX);
   updateBackdropTransform();
   camPosGoal.copy(home.pos);camLookGoal.copy(home.look);
   res(true);
  },4200);
 })]);
}
function setActive(u){
 units.forEach(function(x){
  x.active=(x===u);
  if(x.label)x.label.classList.toggle("active",x===u);
 });
}
function setTargetable(list){
 units.forEach(function(x){
  x.targetable=list.indexOf(x)>=0&&x.alive;
  if(x.label)x.label.classList.toggle("targetable",x.targetable);
 });
}
var infoLineEl=null,infoLineTimer=null;
function floater(u,txt,color){
 txt=String(txt).replace(/^[\s\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F]+/u,"");
 /* ANNONCES : une seule petite ligne d'info en haut, remplacee
    a chaque fois, jamais empilee ni geante au centre. */
 if(txt.length>18){
  if(!infoLineEl){
   infoLineEl=document.createElement("div");
   infoLineEl.className="floater note";
   document.body.appendChild(infoLineEl);
  }
  infoLineEl.textContent=txt;
  infoLineEl.style.left="50%";infoLineEl.style.top="118px";
  infoLineEl.style.opacity="1";
  clearTimeout(infoLineTimer);
  infoLineTimer=setTimeout(function(){
   if(infoLineEl)infoLineEl.style.opacity="0"},2200);
  return;
 }
 /* DEGATS/SOINS courts : au-dessus de la cible, decales pour
    ne jamais se superposer, 3 maximum par personnage. */
 var p=project(headPos(u));if(!p)return;
 u._floatN=(u._floatN||0);
 if(u._floatN>=3)return;
 var slot=u._floatN++;
 var f=document.createElement("div");
 f.className="floater"+(/CRITIQUE|K\.O/.test(txt)?" crit":(/^\+/.test(txt)?" heal":""));
 f.textContent=txt;f.style.color=color;
 f.style.left=p.x+"px";f.style.top=(p.y-slot*26)+"px";
 document.body.appendChild(f);
 setTimeout(function(){f.remove();u._floatN=Math.max(0,(u._floatN||1)-1)},1100);
}
function project(v){
 var w=container.clientWidth,h=container.clientHeight;
 var p=v.clone().project(camera);
 if(p.z>1)return null;
 var r=container.getBoundingClientRect();
 return{x:r.left+(p.x*.5+.5)*w,y:r.top+(-p.y*.5+.5)*h};
}
function showSplash(ic,name,colorCss){
 if(!splashEl)return;
 splashEl.innerHTML=(/\.(webp|png|jpg)$/.test(ic||"")
  ?'<img class="ss-img" src="'+ic+'" alt="">'
  :'<span class="ss-ic">'+ic+'</span> ')+name;
 splashEl.style.borderColor=colorCss||"#ffc93c";
 splashEl.classList.remove("on");void splashEl.offsetWidth;
 splashEl.classList.add("on");
 clearTimeout(splashEl._h);
 splashEl._h=setTimeout(function(){splashEl.classList.remove("on")},1150);
}
function cssColor(hex){return "#"+hex.toString(16).padStart(6,"0")}

/* ---------- réactions ---------- */
function hitReact(u,crit){
 var rig=u.rig;
 if(rig.spriteMat){
  rig.spriteMat.color.setHex(crit?0xffd95e:0xff7a6a);
  setTimeout(function(){rig.spriteMat.color.setHex(0xffffff)},150);
 }
 rig.body.traverse(function(m){
  if(m.isMesh&&m.material&&m.material.emissive){
   if(m.userData._em===undefined){m.userData._em=m.material.emissive.getHex();
    m.userData._emi=m.material.emissiveIntensity}
   m.material.emissive.setHex(crit?0xffd95e:0xff4030);
   m.material.emissiveIntensity=.85;
  }
 });
 setTimeout(function(){
  rig.body.traverse(function(m){
   if(m.isMesh&&m.material&&m.material.emissive&&m.userData._em!==undefined){
    m.material.emissive.setHex(m.userData._em);
    m.material.emissiveIntensity=m.userData._emi;
   }
  });
 },150);
 var dir=u.side==="hero"?-1:1;
 var x0=rig.root.position.x;
 /* héros 3D touché : bras qui partent en arrière, torse et
    tête qui encaissent, jambes qui titubent */
 var skinHit=rig.model3d&&(!u._posing||!u.alive);
 if(skinHit)u._posing=true;
 tw(.32,function(k){
  rig.root.position.x=x0+dir*Math.sin(k*Math.PI)*.34;
  rig.body.rotation.z=dir*Math.sin(k*Math.PI)*.14;
  if(skinHit&&u.alive){
   var e=Math.sin(k*Math.PI);
   setPose(rig,{
    pelvis:[-.16*e,.2*e,.06*e],
    torso:[-.24*e,.28*e,.08*e],head:[-.32*e,.22*e,0],
    armR:[-1.15*e,-.3*e,-.75*e],armL:[-.95*e,.25*e,.75*e],
    foreR:[-.7*e,0,-.15*e],foreL:[-.55*e,0,.15*e],
    legR:[.38*e,0,-.05*e],legL:[-.3*e,0,.05*e],
    shinR:[.55*e,0,0],shinL:[.34*e,0,0],
    footR:[.34*e,0,0],footL:[-.1*e,0,0],
    shift:[0,-.038*e,-.05*e]});
  }
 }).then(function(){
  if(skinHit&&u.alive){setPose(rig,neutralPose());u._posing=false}
 });
 if(!u.alive&&!u.deadShown){
  u.deadShown=true;
  setTimeout(function(){
   tw(.7,function(k){
    rig.body.rotation.x=-k*1.45;
    rig.body.position.y=-k*.12;
    if(rig.model3d)setPose(rig,{
     pelvis:[-.08*k,.1*k,0],torso:[-.1*k,0,0],
     head:[-.25*k,0,.15*k],
     armR:[-2.5*k,0,-.85*k],armL:[-2.3*k,0,.85*k],
     foreR:[-.5*k,0,0],foreL:[-.45*k,0,0],
     legR:[.25*k,0,-.18*k],legL:[-.15*k,0,.18*k],
     shinR:[.6*k,0,0],shinL:[.35*k,0,0],
     footR:[.4*k,0,0],footL:[.25*k,0,0],
     shift:[0,-.03*k,-.02*k]});
   },easeIn).then(function(){
    rig.body.traverse(function(m){
     if(m.isMesh&&m.material){m.material.transparent=true;m.material.opacity=.5}
    });
   });
  },260);
 }
 refreshHP(u);
}
function victoryPose(winners){
 winners.filter(function(u){return u.alive}).forEach(function(u,i){
  var y0=u.rig.root.position.y;
  u._posing=true;
  setTimeout(function(){
   tw(1.25,function(k){
    var jumpFrac=(k*2.2)%1;
    u.rig.root.position.y=y0+(u.rig.model3d
     ?4*jumpFrac*(1-jumpFrac)*.3*(1-k*.3)
     :Math.abs(Math.sin(k*Math.PI*2.4))*.34*(1-k*.35));
    u.rig.body.rotation.z=u.rig.model3d?0
     :Math.sin(k*Math.PI*2.4)*.035;
    /* victoire du héros 3D : sauts, bras en l'air qui saluent,
       jambes qui kickent en alternance, tête levée */
    if(u.rig.model3d){
     var ph=k*Math.PI*2.2,wave=Math.sin(ph*2),up=sstep(0,.18,k);
     var air=Math.sin(jumpFrac*Math.PI),
      crouch=Math.pow(1-air,2);
     var momo=u.kind==="momo";
     /* Thaï-Thaï célèbre en roulement de tambours : ses bras
        déjà levés battent l'air en alternance */
     var thai=u.kind==="thai";
     setPose(u.rig,{
      pelvis:[.1*crouch,Math.sin(ph)*.1,Math.sin(ph)*.05],
      torso:[-.09*up+.16*crouch,Math.sin(ph)*.14,
       Math.sin(ph)*.07],
      head:[-.18*up,Math.sin(ph*1.4)*.12,0],
      armR:[(thai?-.75+wave*.45:-2.8+wave*.3)*up
       +.5*crouch,0,
       (momo?-.2:thai?-.35:-.5)+Math.cos(ph*2)*.22*up],
      armL:[(thai?-.75-wave*.45:-2.8-wave*.3)*up
       +.5*crouch,0,
       (momo?.2:thai?.35:.5)-Math.cos(ph*2)*.22*up],
      foreR:[-.45*up+wave*.25,0,-.1],
      foreL:[-.45*up-wave*.25,0,.1],
      legR:[-.5*air-.3*crouch,0,-.08],
      legL:[-.35*air-.3*crouch,0,.08],
      shinR:[.95*air+.55*crouch,0,0],
      shinL:[.7*air+.55*crouch,0,0],
      footR:[.5*air+.15*crouch,0,0],
      footL:[.45*air+.15*crouch,0,0],
      shift:[0,-.05*crouch,0]});
     u.rig.body.scale.set(1,1,1);
    }
   },easeIO).then(function(){
    u.rig.root.position.y=y0;u.rig.body.rotation.z=0;
    u.rig.body.rotation.y=0;u.rig.body.scale.set(1,1,1);
    u._posing=false;
    if(u.rig.model3d)setPose(u.rig,neutralPose());
   });
  },i*140);
 });
}

/* ---------- attaques ---------- */
function faceToward(u,targetPos){
 var p=u.rig.root.position;
 if(u.rig.sprite&&!u.rig.model3d){
  var d=targetPos.x>=p.x?1:-1;
  u.rig.flip=(d===u.rig.artDir)?1:-1;
  return;
 }
 u.rig.root.rotation.y=Math.atan2(targetPos.x-p.x,targetPos.z-p.z);
}
function makeCoconut(sc){
 var g=new THREE.Group();
 var shell=new THREE.Mesh(new THREE.SphereGeometry(.34,20,16),
  M(0x6b4423,{roughness:.85}));
 shell.scale.y=.92;g.add(shell);
 var top=new THREE.Mesh(new THREE.SphereGeometry(.2,16,12),
  M(0x8a5f33,{roughness:.9}));
 top.position.y=.2;top.scale.y=.55;g.add(top);
 [[-.11,.1,.3],[.11,.1,.3],[0,-.05,.33]].forEach(function(p){
  var hole=new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),
   new THREE.MeshBasicMaterial({color:0x2a1808}));
  hole.position.set(p[0],p[1],p[2]);g.add(hole);
 });
 var sprout=cone(g,.07,.34,0x2ee66b,0,.48,0,{roughness:.6});
 sprout.rotation.z=.35;
 g.scale.setScalar(sc||1);
 return g;
}
/* Pluie de Noix de Coco de Chipi : de vraies noix de coco tombent du ciel
   sur chaque ennemi, rebondissent et éclatent */
function coconutRain(targets,token,opts){
 var jobs=targets.map(function(t,ti){
  return wait(ti*.14).then(function(){
   if(!alive(token))return;
   var base=t.rig.root.position,landed=false;
   var drops=[];
   for(var i=0;i<8;i++){
    (function(i){
     var coco=makeCoconut(.85+Math.random()*.5);
     var x=base.x+(Math.random()-.5)*1.7,z=base.z+(Math.random()-.5)*1.2;
     var groundY=i<3?1.55+Math.random()*.5:.34;
     coco.position.set(x,6.5+Math.random()*2.6,z);
     coco.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);
     fxGroup.add(coco);
     var delay=i*.09,vy=0,spin=4+Math.random()*6,bounces=0,t0=0;
     drops.push(new Promise(function(resolve){
      projectiles.push({step:function(dt){
       t0+=dt;if(t0<delay)return true;
       vy+=22*dt;coco.position.y-=vy*dt;
       coco.rotation.x+=spin*dt;coco.rotation.z+=spin*.7*dt;
       if(coco.position.y<=groundY){
        coco.position.y=groundY;
        haloFx(coco.position.clone(),0x8a5f33,10,2,.5,.7);
        haloFx(coco.position.clone(),0x2ee66b,6,1.6,.5,.8);
        if(!landed){landed=true;shake(.13);
         impactFx(t,0x9be15d,true,false);
         if(opts.onImpact)opts.onImpact(t);}
        bounces++;
        if(bounces>=2||vy<3){fxGroup.remove(coco);resolve();return false}
        vy*=-.42;coco.position.y=groundY+.02;
       }
       return true;
      }});
     }));
    })(i);
   }
   return Promise.all(drops);
  });
 });
 return Promise.all(jobs);
}
/* Pluie d'Hibiscus de VINNY : de vraies fleurs d'hibiscus tombent
   doucement sur chaque allie et le soignent (aucune particule
   vieux jeu, aucun rebond cartoon) */
function hibiscusRain(targets,token,opts){
 var jobs=targets.map(function(t,ti){
  return wait(ti*.15).then(function(){
   if(!alive(token))return;
   var base=t.rig.root.position,landed=false,drops=[];
   for(var i=0;i<7;i++){
    (function(i){
     var fl=skillShape("hibiscus",0xff6bb5,false,"vinny");
     fl.scale.setScalar(.5+Math.random()*.25);
     var x=base.x+(Math.random()-.5)*1.6,z=base.z+(Math.random()-.5)*1.1;
     var groundY=.5+Math.random()*.9;
     fl.position.set(x,5.6+Math.random()*1.8,z);
     fxGroup.add(fl);
     var delay=i*.1,t0=0,sway=Math.random()*6.28;
     drops.push(new Promise(function(resolve){
      projectiles.push({step:function(dt){
       t0+=dt;if(t0<delay)return true;
       fl.position.y-=dt*2.6;
       fl.position.x=x+Math.sin(elapsed*2.2+sway)*.18;
       fl.rotation.y+=dt*1.6;fl.rotation.x=Math.sin(elapsed*1.8+sway)*.35;
       if(fl.position.y<=groundY){
        if(!landed){landed=true;
         lightPillar(base,0x3ee06f);healCrossFx(base);
         shockRing(new THREE.Vector3(base.x,.07,base.z),0x3ee06f,1.9);
         if(opts.onImpact)opts.onImpact(t);}
        fxGroup.remove(fl);resolve();return false;
       }
       return true;
      }});
     }));
    })(i);
   }
   return Promise.all(drops);
  });
 });
 return Promise.all(jobs);
}
/* ===== SKILLS : PLUS AUCUNE BOULE =====
   Chaque skill part en forme personnalisée selon son icône peinte :
   poing doré, couronne, micro, note, guitare, tambour, enceinte,
   vinyle en feu, flamme, éclair, vague, soleil, lune, tornade,
   hibiscus, palmier, sabre, drapeau pirate, obus, mâchoire de croco,
   éléphant, banane, noix de coco, bouclier, cœur, explosion, synthé,
   casque, volcan... Jamais une sphère lumineuse générique. */
function skillShape(icon,color,big,kind){
 var g=new THREE.Group(),s=big?1.35:1;
 function E(c){return{emissive:c,emissiveIntensity:.55,roughness:.35}}
 function fist(){
  box(g,.52,.46,.5,0xd9a83c,0,0,0,{metalness:.8,roughness:.3});
  for(var i=0;i<4;i++)box(g,.13,.2,.34,0xffc93c,-.2+i*.135,.3,.06,{metalness:.85,roughness:.25});
  box(g,.16,.3,.2,0xb8860b,.34,-.05,.12,{metalness:.8,roughness:.3});
  var cuff=cyl(g,.3,.34,.3,0x7a1c14,0,-.42,0);cuff.rotation.x=.2;
 }
 function crown(){
  cyl(g,.42,.34,.34,0xffc93c,0,-.08,0,{metalness:.85,roughness:.25});
  for(var i=0;i<6;i++){var a=i/6*Math.PI*2;
   cone(g,.11,.42,0xffd95e,Math.cos(a)*.36,.3,Math.sin(a)*.36,{metalness:.85,roughness:.25});
   sph(g,.07,i%2?0xff6bb5:0x9a4fff,Math.cos(a)*.42,-.08,Math.sin(a)*.42,1,1,1,E(i%2?0xff4fa8:0x7a2ffc));}
  sph(g,.13,0xb06be8,0,.12,.3,1,1.25,.6,E(0x8a3ffc));
 }
 function mic(){
  var head=caps(g,.21,.3,0xd9a83c,0,.3,0,{metalness:.75,roughness:.3});
  for(var i=0;i<3;i++){var ring=torus(g,.22,.025,0x8a6238,0,.18+i*.16,0);ring.rotation.x=Math.PI/2}
  cyl(g,.07,.09,.62,0x2a2a34,0,-.28,0);
  torus(g,.11,.035,0xffc93c,0,.02,0).rotation.x=Math.PI/2;
 }
 function note(){
  var n1=torus(g,.2,.075,color,-.18,-.3,0,E(color));n1.scale.set(1.25,.85,1);
  var n2=torus(g,.2,.075,color,.3,-.18,0,E(color));n2.scale.set(1.25,.85,1);
  box(g,.07,.72,.07,color,.02,.05,0,E(color));box(g,.07,.72,.07,color,.5,.17,0,E(color));
  var beam=box(g,.56,.13,.07,color,.26,.42,0,E(color));beam.rotation.z=.22;
 }
 function guitar(){
  var body=sph(g,.4,0x2a2a34,-.12,-.28,0,1.15,1,.34,{roughness:.3});
  sph(g,.3,color,-.12,-.28,.1,1,1,.2,E(color));
  var neck=box(g,.13,.95,.09,0x7a5636,.32,.32,0);neck.rotation.z=-.62;
  var head=box(g,.17,.3,.09,0x2a2a34,.62,.68,0);head.rotation.z=-.62;
  for(var i=0;i<3;i++){var str=box(g,.025,1.15,.02,0xffe9a8,-.02+i*.05,.08,.16,E(0xffc93c));str.rotation.z=-.62}
 }
 function drum(){
  var d=cyl(g,.44,.44,.4,0x9a4a2a,0,0,0,{roughness:.6});d.rotation.x=Math.PI/2;
  var skin=cyl(g,.42,.42,.05,0xf2e2c0,0,0,.21);skin.rotation.x=Math.PI/2;
  torus(g,.44,.045,0xffc93c,0,0,.2,{metalness:.8,roughness:.3});
  var st1=cyl(g,.03,.03,.85,0xe8dcc0,-.35,.45,.25);st1.rotation.z=.7;
  var st2=cyl(g,.03,.03,.85,0xe8dcc0,.35,.45,.25);st2.rotation.z=-.7;
  sph(g,.07,0xff5340,-.62,.72,.25);sph(g,.07,0xff5340,.62,.72,.25);
 }
 function speaker(){
  box(g,.72,.92,.5,0x1c1c26,0,0,0,{roughness:.5});
  var woof=cyl(g,.3,.3,.08,0x3a3a4a,0,-.14,.27);woof.rotation.x=Math.PI/2;
  var coneIn=cone(g,.2,.16,color,0,-.14,.3,E(color));coneIn.rotation.x=-Math.PI/2;
  var tweet=cyl(g,.12,.12,.07,0xffc93c,0,.3,.27,{metalness:.7,roughness:.3});tweet.rotation.x=Math.PI/2;
  for(var i=0;i<3;i++){var arc=torus(g,.28+i*.16,.03,color,.55,-.05,.1,E(color));arc.rotation.z=-.9}
 }
 function vinyl(){
  var disc=cyl(g,.46,.46,.06,0x14141c,0,0,0,{roughness:.25});disc.rotation.x=Math.PI/2;
  var label=cyl(g,.17,.17,.08,0xff5340,0,0,0);label.rotation.x=Math.PI/2;
  torus(g,.34,.02,0x55556a,0,0,.04);torus(g,.26,.02,0x55556a,0,0,.04);
  flameAt(.3,.42,.8);flameAt(-.34,.3,.6);
 }
 function flameAt(x,y,sc){
  var f=cone(g,.2*sc,.72*sc,0xff7a1a,x,y,0,E(0xff6a00));f.rotation.z=-.25;
  var f2=cone(g,.12*sc,.5*sc,0xffd95e,x+.05,y-.04,.06,E(0xffc93c));f2.rotation.z=-.25;
 }
 function flame(){flameAt(0,.05,1.5);flameAt(-.3,-.18,1);flameAt(.32,-.15,1.1)}
 function bolt(){
  var pts=[[.14,.62],[-.2,.05],[.02,.05],[-.16,-.62],[.3,-.02],[.06,-.02]];
  for(var i=0;i<pts.length-1;i++){
   var seg=box(g,.17,.42,.1,0xffd95e,(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2,0,E(0xffb300));
   seg.rotation.z=Math.atan2(pts[i+1][0]-pts[i][0],pts[i][1]-pts[i+1][1]);
  }
 }
 function wave(){
  var w=torus(g,.42,.17,0x18b8d8,0,0,0,E(0x0a9ec8));w.scale.set(1,1.1,.7);
  var crest=cone(g,.2,.55,0xe8fbff,.42,.32,0,E(0x9be8ff));crest.rotation.z=-1.1;
  sph(g,.13,0xe8fbff,-.3,.42,.1,1,.8,1);sph(g,.1,0xe8fbff,.05,.52,.08,1,.8,1);
  sph(g,.09,0xe8fbff,.38,-.05,.14,1,.8,1);
 }
 function sun(){
  var disc=cyl(g,.34,.34,.12,0xffc93c,0,0,0,E(0xffb300));disc.rotation.x=Math.PI/2;
  for(var i=0;i<8;i++){var a=i/8*Math.PI*2;
   var ray=cone(g,.09,.4,0xffd95e,Math.cos(a)*.55,Math.sin(a)*.55,0,E(0xffb300));
   ray.rotation.z=a-Math.PI/2;}
 }
 function moon(){
  var m=torus(g,.42,.17,0xffe9a8,0,0,0,E(0xffd95e));m.scale.set(1,1,.55);
  var cut=sph(g,.4,0x1a1030,.24,.1,.06,1,1,.5);cut.material=new THREE.MeshBasicMaterial({color:0x140a2e,transparent:true,opacity:.92});
  var st=cone(g,.09,.3,0xfff3c4,.48,.42,.1,E(0xffd95e));
  cone(g,.07,.24,0xfff3c4,.62,.12,.1,E(0xffd95e)).rotation.z=.8;
 }
 function tornado(sand){
  var cols=sand?[0xe8c878,0xd9a83c,0xf2d492]:[0x2ee6c8,0x18b8d8,0x9be8ff];
  for(var i=0;i<4;i++){
   var ring=torus(g,.16+i*.15,.09,cols[i%3],(i%2?.07:-.07),-.45+i*.3,0,E(cols[i%3]));
   ring.rotation.x=Math.PI/2;ring.scale.set(1,1,.8);
  }
  cone(g,.14,.4,cols[1],0,-.72,0,E(cols[1])).rotation.x=Math.PI;
 }
 function flower(){
  for(var i=0;i<5;i++){var a=i/5*Math.PI*2;
   var petal=sph(g,.26,0xff6bb5,Math.cos(a)*.3,Math.sin(a)*.3,0,1.25,.8,.32,E(0xff4fa8));
   petal.rotation.z=a;}
  sph(g,.15,0xffd95e,0,0,.1,1,1,.6,E(0xffb300));
  var stamen=cyl(g,.035,.035,.5,0xffe14d,.14,.2,.14);stamen.rotation.z=-.6;
  sph(g,.07,0xff8a3a,.3,.42,.14);
 }
 function carrot(){ /* carotte d'or de VINNY : corps dore, fanes vertes */
  var body=cone(g,.24,.95,0xff9a1a,0,-.18,0,{metalness:.65,roughness:.28,emissive:0xb85c00,emissiveIntensity:.45});
  body.rotation.x=Math.PI;
  torus(g,.2,.035,0xffc93c,0,.12,0,{metalness:.8,roughness:.25}).rotation.x=Math.PI/2;
  torus(g,.15,.03,0xffd95e,0,-.18,0,{metalness:.8,roughness:.25}).rotation.x=Math.PI/2;
  for(var i=0;i<5;i++){var a=i/5*Math.PI*2;
   var leaf=cone(g,.07,.52,0x2fae5c,Math.cos(a)*.13,.48,Math.sin(a)*.13);
   leaf.rotation.z=Math.cos(a)*.55;leaf.rotation.x=-Math.sin(a)*.55;}
  sph(g,.09,0xffe9a8,0,.3,0,1,1,1,E(0xffc93c));
  g.rotation.z=.7;
 }
 function palm(){
  tube(g,[[0,-.6,0],[.08,-.1,0],[.2,.35,0]],.09,0x7a5636);
  for(var i=0;i<7;i++){var a=i/7*Math.PI*2,dx=Math.cos(a),dz=Math.sin(a)*.5;
   tube(g,[[.2,.4,0],[.2+dx*.45,.72,dz],[.2+dx*.85,.42,dz*1.6]],.045,i%2?0x1e8a46:0x2fae5c);}
  sph(g,.11,0x6e4a2a,.1,.28,.08);sph(g,.1,0x6e4a2a,.3,.26,-.05);
 }
 function sabre(){
  var blade=box(g,.09,1.15,.03,0xdfe8f2,0,.28,0,{metalness:.9,roughness:.18});
  cone(g,.07,.3,0xdfe8f2,0,.98,0,{metalness:.9,roughness:.18}).scale.z=.35;
  box(g,.42,.08,.1,0xffc93c,0,-.32,0,{metalness:.85,roughness:.25});
  cyl(g,.055,.065,.4,0x5e2a14,0,-.55,0);
  sph(g,.09,0xb06be8,0,-.32,.07,1,1,.6,E(0x8a3ffc));
  g.rotation.z=.5;
 }
 function flag(){
  cyl(g,.04,.05,1.25,0x7a5636,-.42,0,0);
  var cloth=box(g,.95,.62,.04,0x1c1c26,.08,.3,0);
  sph(g,.17,0xffffff,.08,.36,.05,1,1.05,.4);
  box(g,.2,.12,.05,0xffffff,.08,.16,.05);
  sph(g,.05,0x1c1c26,.02,.4,.1,1,1,.5);sph(g,.05,0x1c1c26,.15,.4,.1,1,1,.5);
  var b1=box(g,.55,.07,.04,0xffffff,.08,-.02,.05);b1.rotation.z=.6;
  var b2=box(g,.55,.07,.04,0xffffff,.08,-.02,.05);b2.rotation.z=-.6;
 }
 function shell(){
  var body=caps(g,.24,.5,0x2a2a34,0,0,0,{metalness:.6,roughness:.35});
  cone(g,.24,.42,0xff5340,0,.52,0,E(0xe83a12));
  torus(g,.25,.045,0xffc93c,0,-.28,0,{metalness:.8,roughness:.3}).rotation.x=Math.PI/2;
  flameAt(0,-.62,.9);g.rotation.z=-.9;
 }
 function croc(){
  var upper=box(g,.95,.2,.42,0x2e8a4f,.05,.17,0);upper.rotation.z=.18;
  var lower=box(g,.9,.16,.38,0x7CFC9B,.02,-.2,0);lower.rotation.z=-.22;
  box(g,.4,.42,.46,0x1e7a3f,-.48,0,0);
  for(var i=0;i<5;i++){
   cone(g,.05,.17,0xffffff,-.25+i*.2,.02,.14).rotation.x=Math.PI;
   cone(g,.05,.15,0xffffff,-.18+i*.2,-.06,-.12);
  }
  sph(g,.09,0xffd95e,-.48,.3,.16);sph(g,.05,0x14141c,-.48,.32,.23,1,1,.5);
 }
 function elephant(){
  sph(g,.42,0x8a94b8,0,.05,0,1,1.05,.85);
  sph(g,.24,0x9aa4c8,-.42,.18,-.05,.45,1,.9);sph(g,.24,0x9aa4c8,.42,.18,-.05,.45,1,.9);
  tube(g,[[0,-.05,.34],[.05,-.45,.48],[.22,-.72,.4]],.11,0x8a94b8);
  cone(g,.06,.42,0xfff3d6,-.24,-.32,.34).rotation.x=2.6;
  cone(g,.06,.42,0xfff3d6,.24,-.32,.34).rotation.x=2.6;
  cyl(g,.2,.24,.16,0xff6bb5,0,.5,0);sph(g,.09,0xffc93c,0,.62,0);
 }
 function giraffe(){
  var neck=box(g,.3,1,.34,0xf2b84a,-.15,-.25,0);neck.rotation.z=.35;
  box(g,.62,.34,.36,0xffc95e,.22,.42,0);
  box(g,.3,.24,.3,0xffe0ae,.58,.34,0);
  cyl(g,.045,.045,.34,0x8a6238,.05,.75,.1);cyl(g,.045,.045,.34,0x8a6238,.05,.75,-.1);
  sph(g,.08,0x8a6238,.05,.95,.1);sph(g,.08,0x8a6238,.05,.95,-.1);
  sph(g,.13,0xb8860b,-.3,-.35,.19,1,1,.4);sph(g,.1,0xb8860b,-.05,-.05,.19,1,1,.4);
  sph(g,.06,0x14141c,.38,.5,.19,1,1,.5);
 }
 function banana(){
  tube(g,[[-.45,.4,0],[-.3,-.25,0],[.15,-.5,0],[.5,-.1,0]],.15,0xffe14d);
  tube(g,[[-.45,.4,.1],[-.28,-.2,.1],[.15,-.42,.1],[.48,-.05,.1]],.09,0xfff3a8);
  cyl(g,.05,.07,.24,0x2e8a4f,-.5,.55,0).rotation.z=.5;
 }
 function shield(){
  var sh=box(g,.78,.95,.14,0x1e9e5c,0,0,0,{roughness:.35});
  var point=cone(g,.39,.5,0x1e9e5c,0,-.68,0);point.rotation.x=Math.PI;point.scale.z=.36;
  box(g,.6,.78,.06,0x2ee66b,0,.02,.09,E(0x12a85c));
  box(g,.16,.55,.06,0xffffff,0,.05,.14);box(g,.42,.16,.06,0xffffff,0,.12,.14);
  torus(g,.3,.04,0xffc93c,0,.02,.1,{metalness:.8,roughness:.3});
 }
 function heart(dark){
  var c=dark?0x2a0a1e:0xff4f7a,glow=dark?0xff2b4a:0xff4fa8;
  sph(g,.27,c,-.2,.18,0,1,1,.62,E(glow));sph(g,.27,c,.2,.18,0,1,1,.62,E(glow));
  var tip=cone(g,.36,.62,c,0,-.28,0,E(glow));tip.rotation.x=Math.PI;tip.scale.z=.62;
  if(dark){var crack=box(g,.05,.7,.05,0xff2b4a,.02,0,.2,E(0xff2b4a));crack.rotation.z=.25}
 }
 function explosion(){
  for(var i=0;i<10;i++){var a=i/10*Math.PI*2;
   var spike=cone(g,.13,.72,i%2?0xff8a2a:0xffd95e,Math.cos(a)*.4,Math.sin(a)*.4,0,E(i%2?0xff6a00:0xffb300));
   spike.rotation.z=a-Math.PI/2;}
  var core=add(g,new THREE.OctahedronGeometry(.3,0),
   M(0xfff3c4,{emissive:0xffc93c,emissiveIntensity:1.1,flatShading:true}),0,0,0);
  core.scale.set(1,1,.6);
 }
 function synth(){
  box(g,1.05,.16,.52,0x1c1c34,0,-.1,0);
  for(var i=0;i<8;i++)box(g,.1,.05,.34,0xffffff,-.44+i*.125,-.01,.06);
  for(var j=0;j<5;j++)box(g,.06,.06,.2,0x14141c,-.36+j*.18,0,-.04);
  for(var k=0;k<4;k++)sph(g,.05,[0xff6bb5,0x2ee6c8,0xffc93c,0xb06be8][k],-.36+k*.24,.02,-.2,1,.6,1,
   E([0xff4fa8,0x0a9e8a,0xffb300,0x8a3ffc][k]));
  g.rotation.x=-.5;
 }
 function mixer(){
  box(g,.95,.18,.7,0x22223a,0,0,0);
  var disc=cyl(g,.3,.3,.06,0x14141c,-.2,.12,0); 
  cyl(g,.11,.11,.08,0xff6bb5,-.2,.13,0);
  for(var i=0;i<3;i++){box(g,.07,.05,.5,0x3a3a5a,.28,.1,-.2+i*.2);
   box(g,.13,.09,.09,0xffc93c,.28,.14,-.28+i*.24)}
  g.rotation.x=-.55;
 }
 function headphones(){
  var band=torus(g,.42,.07,color,0,.05,0,E(color));band.scale.set(1,1.1,.6);
  box(g,.2,.42,.3,0x1c1c26,-.42,-.28,0);box(g,.2,.42,.3,0x1c1c26,.42,-.28,0);
  var pad1=cyl(g,.13,.13,.08,color,-.42,-.28,.16,E(color));pad1.rotation.x=Math.PI/2;
  var pad2=cyl(g,.13,.13,.08,color,.42,-.28,.16,E(color));pad2.rotation.x=Math.PI/2;
 }
 function volcano(){
  cone(g,.55,.95,0x5a3a2a,0,-.15,0,{roughness:.95});
  cone(g,.3,.5,0x7a4a34,0,.12,0);
  cyl(g,.2,.26,.14,0xff6a00,0,.4,0,E(0xff6a00));
  flameAt(0,.78,1.1);flameAt(-.28,.55,.7);flameAt(.3,.6,.8);
  sph(g,.1,0xff8a2a,-.2,.15,.3,1,1.3,.5,E(0xff6a00));
 }
 function shard(c){
  var sh=add(g,new THREE.OctahedronGeometry(.34,0),
   M(c||color,{roughness:.15,emissive:c||color,emissiveIntensity:.8,flatShading:true}),0,0,0);
  sh.scale.set(.75,1.7,.75);
  var sh2=add(g,new THREE.OctahedronGeometry(.2,0),
   M(0xffffff,{roughness:.15,emissive:c||color,emissiveIntensity:.6,flatShading:true}),.3,-.25,.1);
  sh2.scale.set(.7,1.5,.7);sh2.rotation.z=.5;
 }
 function star(){
  for(var i=0;i<5;i++){var a=i/5*Math.PI*2-Math.PI/2;
   var spike=cone(g,.16,.62,0xffd95e,Math.cos(a)*.34,Math.sin(a)*.34,0,E(0xffb300));
   spike.rotation.z=a-Math.PI/2;spike.scale.z=.5;}
  sph(g,.2,0xffe9a8,0,0,0,1,1,.55,E(0xffc93c));
 }
 function healCross(){
  box(g,.24,.78,.14,0x2ee66b,0,0,0,E(0x12c85c));
  box(g,.66,.24,.14,0x2ee66b,0,.1,0,E(0x12c85c));
  var halo=torus(g,.52,.05,0x7CFC9B,0,.62,0,E(0x3ee06f));halo.rotation.x=Math.PI/2.4;
 }
 var name=(icon||"").replace(/^.*\//,"").replace(/\.(webp|png|jpg)$/,"");
 var byIcon={
  fist:fist,crown:crown,mic:mic,notes:note,guitar:guitar,drum:drum,
  speaker:speaker,vinyl:vinyl,flame:flame,lightning:bolt,wave:wave,
  sun:sun,moon:moon,tornado:function(){tornado(false)},
  sandstorm:function(){tornado(true)},hibiscus:flower,palm:palm,carrot:carrot,
  sabre:sabre,pirateflag:flag,cannon:shell,croc:croc,elephant:elephant,
  giraffe:giraffe,banana:banana,shield:shield,
  blackheart:function(){heart(true)},explosion:explosion,synth:synth,
  mixer:mixer,headphones:headphones,volcano:volcano,heal:healCross,
  "heal-hands":healCross,coconut:function(){g.add(makeCoconut(1.15))},
  fury:function(){fist();flameAt(.35,.45,.9);flameAt(-.35,.4,.8)},
  "ult-empire":function(){crown();star()},
  "ult-aurelia":function(){crown();bolt()},
  "ult-coco-chipi":function(){g.add(makeCoconut(1.3))},
  "ult-concert-koko":function(){mic();note()},
  "ult-bass-momo":speaker,"ult-marais-fifi":croc,
  "ult-charge-thai":elephant,"ult-danse-alybaby":function(){flower();palm()},
  "ult-nuit-djindy":function(){moon();vinyl()},
  "ult-sable-riri":function(){tornado(true);sun()},
  "ult-abordage-pirate":function(){flag();sabre()},
  "ult-vibration-koro":guitar,"ult-final-lola":function(){mic();heart(false)},
  "ult-show-milo":function(){star();moon()},
  "ult-distorsion-axel":function(){guitar();bolt()},
  "ult-rave-nyxa":function(){vinyl();headphones()},
  "ult-requiem-vespera":function(){mic();heart(true)},
  "ult-seisme-rusty":function(){speaker();volcano()},
  "ult-batterie-kobalt":function(){drum();explosion()},
  "ult-maree-morgana":wave,"ult-guitare-flamme-grim":function(){flame();guitar()},
  "ult-surcharge-zylo":function(){synth();bolt()},
  "ult-pixels-pixel":synth,"ult-tami":function(){drum();flower()},
  "ult-safira":note,"ult-vulkane":volcano};
 if(name==="heal"&&kind==="vinny")carrot(); /* carotte doree lancee */
 else if(byIcon[name])byIcon[name]();
 else if(kind==="chipi")g.add(makeCoconut(1.15));
 else if(kind==="pirate")shell();
 else if(kind==="kraken"){ /* trident doré, pas une boule */
  cyl(g,.04,.04,.95,0xffc93c,0,-.1,0,{metalness:.85,roughness:.25});
  [-.22,0,.22].forEach(function(x){
   cyl(g,.03,.03,.4,0xffd95e,x,.45,0,{metalness:.85,roughness:.25});
   cone(g,.06,.26,0xffe9a8,x,.75,0,{metalness:.9,roughness:.2});});
  box(g,.55,.07,.07,0xffc93c,0,.28,0,{metalness:.85,roughness:.25});
 }
 else if(kind==="golem")shard(0xb06be8);
 else if(kind==="thai")drum();
 else shard(color); /* éclat d'énergie taillé, jamais une boule */
 g.scale.setScalar(s);
 return g;
}
function projectile(from,to,color,big,token,kind,icon){
 return new Promise(function(resolve){
  if(!spriteTex)spriteTex=softSprite();
  var g=new THREE.Group();
  /* halo lumineux plat derrière la forme du skill (pas de sphère) */
  var glow=new THREE.Sprite(new THREE.SpriteMaterial({map:spriteTex,color:color,
   transparent:true,opacity:.26,depthWrite:false,blending:THREE.AdditiveBlending}));
  glow.scale.set(big?1.05:.8,big?1.05:.8,1);g.add(glow);
  var shape=skillShape(icon,color,big,kind);g.add(shape);
  g.position.copy(from);fxGroup.add(g);
  var mid=from.clone().lerp(to,.5);mid.y+=big?2.2:1.35;
  var t=0,dur=big?.62:.48,trail=0;
  projectiles.push({step:function(dt){
   t+=dt/dur;var k=Math.min(1,t);
   var a=from.clone().lerp(mid,k),b=mid.clone().lerp(to,k);
   g.position.copy(a.lerp(b,k));
   shape.rotation.y+=dt*5.5;shape.rotation.z=Math.sin(elapsed*10)*.14;
   glow.material.opacity=.22+Math.sin(elapsed*26)*.06;
   if(k>=1){fxGroup.remove(g);resolve();return false}
   return true;
  }});
 });
}
var _starTex=null;
function starTex(){
 if(_starTex)return _starTex;
 _starTex=canvasTex(128,128,function(g){
  g.translate(64,64);g.fillStyle="rgba(255,255,255,1)";
  g.beginPath();
  for(var i=0;i<16;i++){
   var a=i/16*Math.PI*2,r=i%2?14:60;
   var x=Math.cos(a)*r,y=Math.sin(a)*r;
   if(i===0)g.moveTo(x,y);else g.lineTo(x,y);
  }
  g.closePath();g.fill();
 });
 _starTex.userData.shared=true;return _starTex;
}
function impactFx(target,color,big,crit){
 var p=chestPos(target);
 haloFx(p,color,1,1,.3,.6);
 shockRing(new THREE.Vector3(target.rig.root.position.x,.06,
  target.rig.root.position.z),color,big?2.2:1.55);
 slashArc(p,color,big);
 flash(p,color,big?24:14);
 shake(big?.11:.055);
 if(big&&!reduced){hitStop=Math.max(hitStop,.055);fovPunch(3)}
}
function castPose(u,token){
 var rig=u.rig;
 if(rig.model3d){
  /* compétence : les deux bras montent au ciel, torse cambré,
     jambes en garde, petit saut de charge */
  u._posing=true;
  var from=clonePose(rig.pose),gather=gatherPoseOf(u.kind),
   to=castPoseOf(u.kind);
  return tw(.44,function(k){
   /* d'abord il se ramasse sur ses genoux, puis tout le corps
      se déploie vers le ciel : jamais un saut de statue */
   if(k<.36)lerpPose(rig,from,gather,easeOut(k/.36));
   else lerpPose(rig,gather,to,easeOut((k-.36)/.64));
   rig.body.position.y=0;
   rig.body.rotation.y=0;rig.body.rotation.x=0;
   var s=1+.02*k;rig.body.scale.set(s,1+.015*k,s);
  });
 }
 if(rig.sprite){
  u._posing=true;
  var dir=u.side==="hero"?1:-1;
  return tw(.34,function(k){
   rig.body.position.y=Math.sin(k*Math.PI)*.34;
   rig.body.rotation.z=dir*.15*k;
   applySpriteScale(rig,1+.07*k,1-.03*k);
  },easeOut);
 }
 var aL=rig.armL.rotation.x,aR=rig.armR.rotation.x;
 return tw(.34,function(k){
  rig.armR.rotation.x=aR+(-2.7-aR)*k;
  rig.armL.rotation.x=aL+(-1.9-aL)*k;
  rig.body.rotation.x=-.14*k;
  rig.body.position.y=Math.sin(k*Math.PI)*.14;
 },easeOut);
}
function resetPose(u){
 var rig=u.rig;
 if(rig.model3d){
  var from=clonePose(rig.pose),to=neutralPose();
  return tw(.36,function(k){
   lerpPose(rig,from,to,k);
   rig.body.position.y*=(1-k);
   rig.body.rotation.y*=(1-k);
   rig.body.rotation.x*=(1-k);
   rig.body.rotation.z*=(1-k);
   var s=1+.02*(1-k);rig.body.scale.set(s,1+.015*(1-k),s);
  }).then(function(){
   u._posing=false;rig.body.scale.set(1,1,1);
   rig.body.rotation.set(0,0,0);setPose(rig,neutralPose());
  });
 }
 if(rig.sprite){
  return tw(.34,function(k){
   rig.body.position.y=0;
   rig.body.rotation.z*=(1-k);
   applySpriteScale(rig,1+.07*(1-k),1-.03*(1-k));
  }).then(function(){u._posing=false;applySpriteScale(rig,1,1)});
 }
 return tw(.34,function(k){
  rig.armR.rotation.x=-2.7*(1-k)+(-.15)*k;
  rig.armL.rotation.x=-1.9*(1-k)+(-.15)*k;
  rig.body.rotation.x=-.14*(1-k);
  rig.body.position.y=0;
  rig.body.rotation.z*=(1-k);
 });
}
/* fouet de lancer : depuis les bras levés de l'armé, le bras
   signature part vers l'ennemi avant que le projectile parte */
function throwPose(u){
 var rig=u.rig;
 if(!rig.model3d)return Promise.resolve();
 var from=clonePose(rig.pose),to=throwPoseOf(u.kind);
 return tw(.19,function(k){
  lerpPose(rig,from,to,k);
  rig.body.position.y=0;
 },easeIn);
}
function meleeStrike(u,target,color,big,token,onImpact){
 var rig=u.rig,home=u.home.clone();
 var tp=target.rig.root.position;
 var dir=u.side==="hero"?1:-1;
 var dest=new THREE.Vector3(tp.x-dir*(big?1.35:1.55),0,tp.z);
 faceToward(u,tp);
 var p0=rig.root.position.clone();
 u._posing=true;
 var windup={pelvis:[.16,-.34,0],torso:[.3,-.5,0],
  head:[-.05,.35,0],
  armR:[.8,-.6,-.35],armL:[-.7,.2,.45],
  foreR:[-1.05,0,-.1],foreL:[-.55,0,.1],
  legR:[.42,0,-.08],legL:[-.36,0,.08],
  shinR:[.62,0,0],shinL:[.5,0,0],
  footR:[.42,0,0],footL:[-.08,0,0],shift:[0,-.055,-.03]};
 var anticipation=tw(big?.2:.13,function(k){
  if(rig.sprite&&!rig.model3d){applySpriteScale(rig,1-.14*k,1+.06*k);rig.body.rotation.z=dir*.1*k}
  /* héros 3D : accroupi, bras signature armé en arrière,
     torse vrillé, prêt à bondir */
  if(rig.model3d){
   rig.body.scale.set(1+.02*k,1-.03*k,1+.02*k);
   lerpPose(rig,neutralPose(),windup,k);
  }
  rig.body.position.y=rig.model3d?0:-.16*k;
  rig.body.rotation.x=rig.model3d?0:.22*k;
  rig.armR.rotation.x=-2.5*k;
  rig.armL.rotation.x=.75*k;
  rig.root.position.x=p0.x-dir*.18*k;
 },easeOut);
 var runGait=gaitTracker(u,0);
 var run=anticipation.then(function(){
  p0=rig.root.position.clone();
  return tw(big?.42:.5,function(k){
  rig.root.position.lerpVectors(p0,dest,k);
  rig.root.position.y=rig.model3d?0
   :Math.abs(Math.sin(k*Math.PI*3))*.22;
  rig.legL.rotation.x=Math.sin(k*Math.PI*6)*.85;
  rig.legR.rotation.x=-Math.sin(k*Math.PI*6)*.85;
  rig.armL.rotation.x=Math.sin(k*Math.PI*6)*.7;
  rig.armR.rotation.x=-2.2*k;
  if(rig.sprite&&!rig.model3d){rig.body.rotation.z=-dir*.24*k;
   applySpriteScale(rig,1,1)}
  /* héros 3D : vraie course, jambes et bras gauche en
     balancier, bras signature toujours armé en arrière */
  if(rig.model3d){
   /* vraie course : pas calés sur la distance, phase de vol
      brève entre deux appuis, bras signature armé en arrière
      coude plié, autre bras qui pompe en opposition */
   var ph=runGait.step(1.3);
   var ramp=.35+.95*Math.pow(Math.sin(Math.PI*Math.min(1,k*1.08)),.55);
   var rp=walkPose(u.kind,ph,ramp);
   rp.armR[0]=.55+Math.sin(ph)*.14;rp.armR[1]=-.55;
   rp.armR[2]=-.3;rp.foreR[0]=-1.0;rp.foreR[2]=-.08;
   rp.torso[0]=.24;rp.head[0]=-.12;rp.head[1]=.18;
   if(u.kind==="vinny"){ /* Bond Tropical : grand bond en arc, pattes repliees */
    rp.legR=[-.85,0,-.1];rp.legL=[-.7,0,.1];
    rp.shinR=[1.15,0,0];rp.shinL=[1.0,0,0];
    rp.armR=[-1.9,0,-.4];rp.armL=[-1.6,0,.4];
    rp.torso=[.3,0,0];rp.head=[-.15,0,0];
   }
   setPose(rig,rp);
   rig.root.position.y=u.kind==="vinny"
    ?Math.sin(Math.PI*Math.min(1,k))*.95
    :Math.max(0,Math.sin(ph*2))*.075*ramp;
   rig.body.rotation.set(0,0,0);rig.body.position.y=0;
   rig.body.scale.set(1,1,1);
  }
  if(big&&Math.random()<.7)haloFx(chestPos(u),color,2,.7,.35,.4);
  });
 });
 return run.then(function(){
  if(!alive(token))return;
  rig.root.position.y=0;rig.legL.rotation.x=0;rig.legR.rotation.x=0;
  slashArc(chestPos(target),color,big);
  setTimeout(function(){if(alive(token))slashArc(chestPos(target),0xffffff,big)},70);
  var strikeFrom=rig.model3d?clonePose(rig.pose):null;
  var strikeTo={pelvis:[.12,.38,.05],torso:[.4,.55,.08],
   head:[.08,-.3,0],
   armR:[.45,.9,-.15],armL:[.7,-.35,.6],
   foreR:[.42,0,0],foreL:[-.7,0,.12],
   legR:[-.62,0,-.1],legL:[.55,0,.12],
   shinR:[.55,0,0],shinL:[.14,0,0],
   footR:[-.1,0,0],footL:[.5,0,0],shift:[0,-.045,.06]};
  return tw(.16,function(k){           /* frappe ! */
   if(rig.sprite&&!rig.model3d){rig.body.rotation.z=-dir*(.24+.2*k);
    applySpriteScale(rig,1,1)}
   /* héros 3D : le bras signature fouette vers l'ennemi,
      torse vrillé dans le coup, fente avant */
   if(rig.model3d){
    lerpPose(rig,strikeFrom,strikeTo,k);
    rig.body.scale.set(1,1,1);
    rig.body.position.y=0;
    rig.body.rotation.set(0,0,0);
   }else{
    rig.body.rotation.y=.55*k*(u.side==="hero"?1:-1);
    rig.body.rotation.x=.3*k;
   }
   rig.armR.rotation.x=-2.2+3.1*k;
   rig.armL.rotation.x=.6-1.7*k;
  },easeIn);
 }).then(function(){
  if(!alive(token))return;
  impactFx(target,color,big,false);
  if(onImpact)onImpact(target);
  return wait(big?.3:.22);
 }).then(function(){
  if(!alive(token))return;
  rig.body.rotation.y=0;rig.body.rotation.x=0;
  if(rig.sprite)rig.body.rotation.z=dir*.14;
  var p1=rig.root.position.clone();
  var strikePose=rig.model3d?clonePose(rig.pose):null;
  var startFace=rig.root.rotation.y;
  var backGait=gaitTracker(u,1.2);
  var backDir=Math.atan2(home.x-p1.x,home.z-p1.z);
  return tw(.58,function(k){           /* retour en place */
   rig.root.position.lerpVectors(p1,home,k);
   rig.root.position.y=rig.model3d?0
    :Math.abs(Math.sin(k*Math.PI*2))*.3;
   rig.legL.rotation.x=Math.sin(k*Math.PI*5)*.8;
   rig.legR.rotation.x=-Math.sin(k*Math.PI*5)*.8;
   rig.armR.rotation.x=-.15*k+ (rig.armR.rotation.x)*(1-k)*0;
   rig.armL.rotation.x=-.15*k;
   if(rig.sprite&&!rig.model3d){rig.body.rotation.z=dir*.14*(1-k);
    applySpriteScale(rig,1+Math.abs(Math.sin(k*Math.PI*2))*.05,1)}
   if(rig.model3d){
    /* il se dégage de la fente, se retourne et rentre en
       marchant dans la direction réelle du retour, pas calés
       sur la distance, puis se remet face à l'adversaire */
    var settleB=sstep(.68,1,k);
    var turn=sstep(0,.38,k);
    var faceNow=startFace+(backDir-startFace)*turn;
    rig.root.rotation.y=faceNow+(u.faceY-faceNow)*settleB;
    var ampB=.3+.7*Math.pow(Math.sin(Math.PI*Math.min(1,k*1.05)),.6);
    var wp=walkPose(u.kind,backGait.step(1.05),ampB);
    if(k<.25)lerpPose(rig,strikePose,wp,easeOut(k/.25));
    else setPose(rig,wp);
    rig.body.rotation.set(0,0,0);rig.body.position.y=0;
    rig.body.scale.set(1,1,1);
   }
  });
 }).then(function(){
  rig.root.position.copy(home);rig.legL.rotation.x=0;rig.legR.rotation.x=0;
  rig.armL.rotation.x=-.15;rig.armR.rotation.x=-.15;
  rig.body.rotation.z=0;if(rig.sprite)applySpriteScale(rig,1,1);u._posing=false;
  if(rig.model3d){rig.body.scale.set(1,1,1);
   rig.body.rotation.set(0,0,0);rig.body.position.y=0;
   setPose(rig,neutralPose());resetFacing(u)}
 });
}
function rangedStrike(u,target,color,big,token,onImpact,icon){
 faceToward(u,target.rig.root.position);
 /* il AVANCE vers l'ennemi en courant dans l'espace avant de
    lancer, puis revient a sa place : jamais un tir immobile
    de face comme un sprite 2D */
 var rig=u.rig,home=u.home.clone(),tp=target.rig.root.position;
 var dx=tp.x-home.x,dz=tp.z-home.z,len=Math.hypot(dx,dz)||1;
 var step=Math.min(1.35,len*.32);
 var dest=new THREE.Vector3(home.x+dx/len*step,0,home.z+dz/len*step);
 var p0=rig.root.position.clone();
 u._posing=true;
 var advGait=gaitTracker(u,.6);
 var advance=tw(.42,function(k){
  rig.root.position.lerpVectors(p0,dest,k);
  rig.root.position.y=rig.model3d?0
   :Math.abs(Math.sin(k*Math.PI*3))*.16;
  if(rig.model3d){
   var ampA=.3+.85*Math.pow(Math.sin(Math.PI*Math.min(1,k*1.06)),.6);
   setPose(rig,walkPose(u.kind,advGait.step(1.15),ampA));
   rig.body.rotation.set(0,0,0);rig.body.position.y=0;
  }else if(rig.sprite){
   rig.body.rotation.z=(u.side==="hero"?-1:1)*.12*k;
  }
  rig.legL.rotation.x=Math.sin(k*Math.PI*6)*.8;
  rig.legR.rotation.x=-Math.sin(k*Math.PI*6)*.8;
 });
 return advance.then(function(){
  if(!alive(token))return;
  rig.root.position.y=0;rig.legL.rotation.x=0;rig.legR.rotation.x=0;
  return castPose(u,token);
 }).then(function(){
  if(!alive(token))return;
  /* le bras fouette vers l'ennemi, le projectile part ensuite */
  return throwPose(u);
 }).then(function(){
  if(!alive(token))return;
  haloFx(chestPos(u).add(new THREE.Vector3(0,.7,0)),color,big?30:16,2,.5,.5);
  flash(chestPos(u),color,16);
  var from=chestPos(u);from.y+=.75;
  return projectile(from,chestPos(target),color,big,token,u.kind,icon);
 }).then(function(){
  if(!alive(token))return;
  impactFx(target,color,big,false);
  if(onImpact)onImpact(target);
  var p1=rig.root.position.clone();
  var throwPoseSaved=rig.model3d?clonePose(rig.pose):null;
  var startFaceR=rig.root.rotation.y;
  var retGait=gaitTracker(u,2.4);
  var backDirR=Math.atan2(home.x-p1.x,home.z-p1.z);
  var retour=tw(.52,function(k){
   rig.root.position.lerpVectors(p1,home,k);
   rig.root.position.y=rig.model3d?0
    :Math.abs(Math.sin(k*Math.PI*2))*.2;
   if(rig.model3d){
    var settle=sstep(.66,1,k),turn=sstep(0,.4,k);
    var faceNow=startFaceR+(backDirR-startFaceR)*turn;
    rig.root.rotation.y=faceNow+(u.faceY-faceNow)*settle;
    var ampR=.3+.7*Math.pow(Math.sin(Math.PI*Math.min(1,k*1.05)),.6);
    var wp=walkPose(u.kind,retGait.step(1.05),ampR);
    if(k<.28)lerpPose(rig,throwPoseSaved,wp,easeOut(k/.28));
    else setPose(rig,wp);
    rig.body.rotation.set(0,0,0);rig.body.position.y=0;
    rig.body.scale.set(1,1,1);
   }
   rig.legL.rotation.x=Math.sin(k*Math.PI*5)*.75;
   rig.legR.rotation.x=-Math.sin(k*Math.PI*5)*.75;
  });
  return retour;
 }).then(function(){
  rig.root.position.copy(home);rig.root.rotation.y=u.faceY;
  rig.legL.rotation.x=0;rig.legR.rotation.x=0;u._posing=false;
  if(rig.model3d){rig.body.scale.set(1,1,1);
   rig.body.rotation.set(0,0,0);rig.body.position.y=0;
   setPose(rig,neutralPose())}
 });
}
/* soin : croix verte + halo de soin qui monte au-dessus du héros */
function healCrossFx(pos){
 var g=skillShape("heal",0x3ee06f,true,null);
 g.position.set(pos.x,1.5,pos.z);fxGroup.add(g);
 var halo=new THREE.Mesh(new THREE.RingGeometry(.55,.72,36),
  new THREE.MeshBasicMaterial({color:0x7CFC9B,transparent:true,opacity:.95,
   side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));
 halo.rotation.x=-Math.PI/2;halo.position.set(pos.x,.12,pos.z);fxGroup.add(halo);
 var t=0;
 projectiles.push({step:function(dt){
  t+=dt;var k=Math.min(1,t/.95);
  g.position.y=1.5+k*1.5;g.rotation.y+=dt*3.2;
  g.scale.setScalar(1.35*(1-k*.35));
  halo.position.y=.12+k*1.7;halo.scale.setScalar(1+k*.9);
  halo.material.opacity=.95*(1-k);
  if(k>=1){fxGroup.remove(g);fxGroup.remove(halo);return false}
  return true;
 }});
}

/* frappe de foudre : arc brise + branches, eclat dynamique */
function lightningStrike(target,color){
 var p=chestPos(target);
 var pts=[],x=p.x,z=p.z;
 for(var i=0;i<=7;i++){
  var k=i/7;
  pts.push([p.x+(i&&i<7?(Math.random()-.5)*1.1*(1-k):0),
   7.6-(7.6-p.y)*k,p.z+(i&&i<7?(Math.random()-.5)*.7*(1-k):0)]);
 }
 var bolt=tube(fxGroup,pts,.075,color,
  {emissive:color,emissiveIntensity:2.4,noMap:true,
   transparent:true,opacity:.98});
 bolt.material.blending=THREE.AdditiveBlending;bolt.castShadow=false;
 for(var b=0;b<3;b++){
  var bp=pts[2+b];
  var br=tube(fxGroup,[bp,
   [bp[0]+(b%2?1.1:-1.1),bp[1]-.9,bp[2]+.3],
   [bp[0]+(b%2?1.7:-1.7),bp[1]-1.9,bp[2]+.5]],.035,0xffffff,
   {emissive:color,emissiveIntensity:2,noMap:true,
    transparent:true,opacity:.9});
  br.material.blending=THREE.AdditiveBlending;br.castShadow=false;
  rings.push({m:br,t:0,life:.3,maxR:1,arc:true,bolt:true});
 }
 rings.push({m:bolt,t:0,life:.34,maxR:1,arc:true,bolt:true});
 flash(p,color,42);shake(.18);
 haloFx(p,color,44,4.6,.8,1.1);haloFx(p,0xffffff,20,3,.5,.8);
 shockRing(new THREE.Vector3(target.rig.root.position.x,.07,
  target.rig.root.position.z),color,3.1);
}
/* pluie de fleches enflammees sur l'escouade ennemie */
function arrowRain(targets,color,token,opts){
 var jobs=[];
 targets.forEach(function(t,ti){
  for(var ai=0;ai<7;ai++){
   (function(t,ai){
    jobs.push(wait(ti*.14+ai*.07).then(function(){
     if(!alive(token))return;
     var dest=new THREE.Vector3(
      t.rig.root.position.x+(Math.random()-.5)*1.5,.25,
      t.rig.root.position.z+(Math.random()-.5)*1.5);
     var from=dest.clone().add(new THREE.Vector3(-3.4,6.4,-1.2));
     var arrow=new THREE.Group();
     var shaft=cyl(arrow,.03,.03,.95,0x8a6238,0,0,0);
     var head=cone(arrow,.1,.34,0xffd95e,0,-.62,0,
      {metalness:.8,roughness:.3,emissive:0xff8a2a,
       emissiveIntensity:1.2,noMap:true});
     head.rotation.x=Math.PI;
     var flame=cone(arrow,.17,.62,0xff8a2a,0,.62,0,
      {emissive:0xff6a00,emissiveIntensity:2,transparent:true,
       opacity:.92,noMap:true});
     shaft.castShadow=false;head.castShadow=false;
     flame.castShadow=false;
     arrow.position.copy(from);
     arrow.rotation.z=.48;arrow.rotation.x=.16;
     fxGroup.add(arrow);
     var tt=0;
     return new Promise(function(res){
      projectiles.push({step:function(dt){
       tt+=dt/.42;var k=Math.min(1,tt);
       arrow.position.lerpVectors(from,dest,k*k);
       if(Math.random()<.75)
        haloFx(arrow.position.clone(),0xffa63c,2,.35,.35,.2);
       if(k>=1){
        fxGroup.remove(arrow);
        haloFx(dest,0xff8a2a,12,2,.55,.9);
        flash(dest,0xffa63c,10);
        res();return false;
       }
       return true;
      }});
     });
    }));
   })(t,ai);
  }
  jobs.push(wait(ti*.14+.62).then(function(){
   if(!alive(token))return;
   impactFx(t,color,true,false);
   if(opts.onImpact)opts.onImpact(t);
  }));
 });
 return Promise.all(jobs);
}
/* mur de boucliers lumineux devant l'escouade */
function shieldWall(u,color){
 var side=u.side==="hero"?1:-1;
 var hexTex=canvasTex(256,160,function(c){
  c.clearRect(0,0,256,160);
  c.strokeStyle="rgba(255,255,255,.95)";c.lineWidth=3;
  for(var hx=0;hx<6;hx++)for(var hy=0;hy<4;hy++){
   var cx=24+hx*42+(hy%2)*21,cy=22+hy*38;
   c.beginPath();
   for(var q=0;q<6;q++){
    var a=q/6*6.283+.52;
    var px=cx+Math.cos(a)*19,py=cy+Math.sin(a)*19;
    if(q)c.lineTo(px,py);else c.moveTo(px,py);
   }
   c.closePath();c.stroke();
  }
 });
 hexTex.wrapS=hexTex.wrapT=THREE.RepeatWrapping;
 var wall=new THREE.Mesh(
  new THREE.CylinderGeometry(4.6,4.6,3.1,24,1,true,-.62,1.24),
  new THREE.MeshBasicMaterial({map:hexTex,color:color,
   transparent:true,opacity:0,side:THREE.DoubleSide,
   depthWrite:false,blending:THREE.AdditiveBlending}));
 var cx=u.rig.root.position.x-side*4.1;
 wall.position.set(cx,1.62,u.rig.root.position.z);
 wall.rotation.y=side>0?Math.PI/2:-Math.PI/2;
 fxGroup.add(wall);
 var t=0;
 projectiles.push({step:function(dt){
  t+=dt;var k=Math.min(1,t/1.5);
  wall.material.opacity=.82*Math.sin(Math.min(1,k*1.15)*Math.PI);
  wall.scale.set(1,.72+.28*Math.min(1,k*3),1);
  if(k>=1){fxGroup.remove(wall);return false}
  return true;
 }});
 flash(new THREE.Vector3(u.rig.root.position.x+side*1.2,1.7,
  u.rig.root.position.z),color,20);
}

function playAttack(u,skillIdx,skill,targets,opts){
 opts=opts||{};
 var token=curToken;
 var color=COLORS[u.kind]||(u.side==="hero"?0xffc93c:0xff4030);
 var big=skillIdx>=1;
 var type=skill.type;
 setTargetable([]);
 if(big)showSplash(skill.ic,skill.n,cssColor(color));
 var battleEl=document.getElementById("battle");
 if(skillIdx===2&&battleEl&&!reduced){
  battleEl.classList.add("cine");fovPunch(6);
  setTimeout(function(){if(alive(token))battleEl.classList.remove("cine")},1500);
 }
 if(opts.onCast)opts.onCast(big);
 var seq;
 if(type==="healall"||type==="healself"){
  seq=camClose(u,.55).then(function(){
   if(u.kind==="vinny"&&skillIdx===2)return hibiscusRain(targets,token,opts)
    .then(function(){return "vinnyRain"});
   shieldWall(u,0x3ee06f);
   if(!alive(token))return;
   return castPose(u,token);
  }).then(function(prev){
   if(!alive(token)||prev==="vinnyRain")return;
   var jobs=targets.map(function(t,i){
    return wait(i*.16).then(function(){
     if(!alive(token))return;
     if(u.kind==="vinny"&&skillIdx===1){ /* carotte doree lancee sur l'allie */
      var from=chestPos(u);from.y+=.7;
      return projectile(from,chestPos(t),0xffb300,true,token,u.kind,skill.ic)
       .then(function(){
        if(!alive(token))return;
        lightPillar(t.rig.root.position,0x3ee06f);
        healCrossFx(t.rig.root.position);
        shockRing(new THREE.Vector3(t.rig.root.position.x,.07,t.rig.root.position.z),0x3ee06f,1.9);
        if(opts.onImpact)opts.onImpact(t);
       });
     }
     lightPillar(t.rig.root.position,0x3ee06f);
     healCrossFx(t.rig.root.position);
     shockRing(new THREE.Vector3(t.rig.root.position.x,.07,t.rig.root.position.z),0x3ee06f,1.9);
     haloFx(new THREE.Vector3(t.rig.root.position.x,.4,t.rig.root.position.z),0x7CFC9B,24,1.4,1,1.6);
     flash(chestPos(t),0x3ee06f,14);
     if(opts.onImpact)opts.onImpact(t);
    });
   });
   return Promise.all(jobs.concat([wait(.75)]));
  }).then(function(){
   if(!alive(token))return;
   return Promise.all([resetPose(u),camHome(.7)]);
  });
 }else if(type==="aoe"){
  seq=camClose(u,.6).then(function(){
   if(!alive(token))return;
   return castPose(u,token);
  }).then(function(){
   if(!alive(token))return;
   haloFx(chestPos(u).add(new THREE.Vector3(0,1,0)),color,44,3.4,.8,.7);
   flash(chestPos(u),color,30);shake(.12);
   camHome(.55);
   if(u.kind==="chipi"&&skillIdx===2){
    shockRing(new THREE.Vector3(u.rig.root.position.x,.07,u.rig.root.position.z),0x9be15d,7.5);
    return coconutRain(targets,token,opts);
   }
   if(skillIdx===2&&(u.kind==="jelly"||u.kind==="djindy"||
      u.kind==="riri"||u.kind==="axelvolt")){
    var ljobs=targets.map(function(t,i){
     return wait(i*.19).then(function(){
      if(!alive(token))return;
      lightningStrike(t,color);
      if(opts.onImpact)opts.onImpact(t);
      return wait(.3);
     });
    });
    return Promise.all(ljobs);
   }
   if(RANGED[u.kind]&&targets.length>1){
    return arrowRain(targets,color,token,opts);
   }
   var jobs=targets.map(function(t,i){
    return wait(i*.17).then(function(){
     if(!alive(token))return;
     var from=chestPos(u);from.y+=1.1;
     return projectile(from,chestPos(t),color,true,token,u.kind,skill.ic).then(function(){
      if(!alive(token))return;
      impactFx(t,color,true,false);
      if(opts.onImpact)opts.onImpact(t);
     });
    });
   });
   shockRing(new THREE.Vector3(u.rig.root.position.x,.07,u.rig.root.position.z),color,7.5);
   return Promise.all(jobs);
  }).then(function(){
   if(!alive(token))return;
   shake(.14);
   return Promise.all([resetPose(u),wait(.3)]);
  }).then(function(){u.rig.root.rotation.y=u.faceY});
 }else{
  var target=targets[0];
  var ranged=!!RANGED[u.kind];
  if(big){
   seq=camClose(u,.55).then(function(){
    if(!alive(token))return;
    haloFx(new THREE.Vector3(u.rig.root.position.x,.2,u.rig.root.position.z),color,30,2.2,.8,1.4);
    shockRing(new THREE.Vector3(u.rig.root.position.x,.07,u.rig.root.position.z),color,2.4);
    return wait(.32);
   }).then(function(){
    if(!alive(token))return;
    camHome(.6);
    return ranged?rangedStrike(u,target,color,true,token,opts.onImpact,skill.ic)
                 :meleeStrike(u,target,color,true,token,opts.onImpact);
   });
  }else{
   seq=ranged?rangedStrike(u,target,color,false,token,opts.onImpact,skill.ic)
             :meleeStrike(u,target,color,false,token,opts.onImpact);
  }
 }
 return seq.then(function(){return alive(token)});
}

function playFury(heroes,targets,opts){
 opts=opts||{};
 var token=curToken;
 showSplash("assets/icons/skills/fury.webp","FUREUR DU DISTRICT !","#ffb300");
 var battleEl=document.getElementById("battle");
 if(battleEl&&!reduced){
  battleEl.classList.add("cine");fovPunch(7);
  setTimeout(function(){if(alive(token))battleEl.classList.remove("cine")},1700);
 }
 shake(.1);
 return camHome(.5).then(function(){
  if(!alive(token)||!targets.length)return;
  var jobs=heroes.map(function(h,i){
   var t=targets[i%targets.length];
   var color=COLORS[h.kind]||0xffc93c;
   return wait(i*.22).then(function(){
    if(!alive(token))return;
    faceToward(h,t.rig.root.position);
    return castPose(h,token);
   }).then(function(){
    if(!alive(token))return;
    return throwPose(h);
   }).then(function(){
    if(!alive(token))return;
    haloFx(chestPos(h).add(new THREE.Vector3(0,.8,0)),color,26,2.4,.6,.7);
    flash(chestPos(h),color,20);
    var from=chestPos(h);from.y+=.85;
    return projectile(from,chestPos(t),color,true,token,h.kind,"fury");
   }).then(function(){
    if(!alive(token))return;
    impactFx(t,color,true,false);
    if(opts.onImpact)opts.onImpact(t,h);
    return resetPose(h);
   }).then(function(){resetFacing(h)});
  });
  return Promise.all(jobs.concat([wait(.35)]));
 }).then(function(){return alive(token)});
}

/* ---------- boucle ---------- */
function updateFx(dt){
 for(var r=rings.length-1;r>=0;r--){
  var rg=rings[r];rg.t+=dt;var k=Math.min(1,rg.t/rg.life);
  if(rg.bolt){rg.m.material.opacity=.98*(1-k)}
  else{
   var s=.3+easeOut(k)*rg.maxR;rg.m.scale.set(s,s,s);
   rg.m.material.opacity=(rg.arc?1:.95)*(1-k);
   if(rg.arc){if(rg.sprite)rg.m.material.rotation+=dt*7;else rg.m.rotation.z+=dt*7}
  }
  if(k>=1){fxGroup.remove(rg.m);rings.splice(r,1)}
 }
 for(var q=pillars.length-1;q>=0;q--){
  var pl=pillars[q];pl.t+=dt;var kk=Math.min(1,pl.t/pl.life);
  pl.m.material.opacity=.42*(1-kk);
  pl.m.scale.set(1+kk*.7,1,1+kk*.7);
  pl.m.rotation.y+=dt*3;
  if(kk>=1){fxGroup.remove(pl.m);pillars.splice(q,1)}
 }
 for(var pr=projectiles.length-1;pr>=0;pr--){
  if(!projectiles[pr].step(dt))projectiles.splice(pr,1);
 }
 if(flashLight&&flashLight.intensity>0)
  flashLight.intensity=Math.max(0,flashLight.intensity-dt*130);
}
function updateUnits(dt){
 var placedLabels=[];
 units.forEach(function(u){
  var rig=u.rig,t=elapsed*2.1+u.phase;
  if(u.alive){
   var amp=u.active?.11:.06;
   /* pendant une pose (marche, attaque, compétence, victoire)
      l'animation procédurale conduit le corps, pas l'idle */
   if(!u._posing){
    if(rig.floaty)rig.body.position.y=.22+Math.sin(t*1.3)*.14;
    /* héros 3D : pieds plantés au sol, la vie vient du bassin,
       des genoux et de la respiration — jamais un rebond */
    else if(rig.model3d)rig.body.position.y=0;
    else if(Math.abs(rig.body.rotation.x)<.2)rig.body.position.y=Math.abs(Math.sin(t))*amp;
    rig.body.rotation.z=rig.model3d?0:Math.sin(t*.85)*.035;
    if(rig.model3d){
     /* idle vivant du héros 3D : bras qui balancent, torse qui
        respire et pivote, tête qui regarde, jambes en appui.
        Le héros actif se met en garde, bras plus hauts. */
     rig.body.rotation.y=0;
     rig.body.scale.set(1,1,1);
     setPose(rig,idlePose(u.kind,t,u.active));
    }
   }
   if(!u._posing){
    /* deplacement reel dans l'espace : leger balancement en
       profondeur, rotation trois-quarts qui vit, et le heros
       actif avance d'un pas vers l'adversaire */
    var dirS=u.side==="hero"?1:-1;
    /* héros 3D : presque aucun déplacement au sol en idle
       (sinon les pieds patinent), juste un pas de garde quand
       il devient actif et un léger balancement d'orientation */
    var drift=rig.model3d?.018:.06;
    var tx=u.home.x+dirS*(u.active?(rig.model3d?.22:.4):0)
     +Math.sin(t*.5+u.phase)*drift;
    var tz=u.home.z+(u.active?(rig.model3d?.12:.24):0)
     +Math.cos(t*.42+u.phase)*drift*1.4;
    var kk=Math.min(1,dt*(rig.model3d?2.6:4.5));
    rig.root.position.x+=(tx-rig.root.position.x)*kk;
    rig.root.position.z+=(tz-rig.root.position.z)*kk;
    rig.root.position.y+=(0-rig.root.position.y)*kk;
    rig.root.rotation.y=u.faceY+Math.sin(t*.45+u.phase)
     *(rig.model3d?.07:.07);
   }
   if(rig.glow)rig.glow.visible=false;
   if(rig.sprite&&!u._posing)applySpriteScale(rig,1,1);
   if(rig.torso&&rig.torso.geometry&&rig.torso.geometry.type==="CapsuleGeometry"){
    var br=1+Math.sin(t*1.5)*.022;rig.torso.scale.set(1.18*br,1,.88*br);
   }
   if(Math.abs(rig.armL.rotation.x+.15)<.4)rig.armL.rotation.x=-.15+Math.sin(t)*.14;
   if(Math.abs(rig.armR.rotation.x+.15)<.4)rig.armR.rotation.x=-.15-Math.sin(t)*.14;
   rig.head.rotation.y=Math.sin(t*.6)*.09;
   if(rig.tail)rig.tail.rotation.y=Math.sin(t*1.6)*.16;
   if(rig.weapon&&u.kind==="djindy")rig.weapon.rotation.z+=dt*3.2;
   if(rig.trunk)rig.trunk.rotation.x=Math.sin(t*1.1)*.06;
   if(rig.armL2)rig.armL2.rotation.x=-.55+Math.abs(Math.sin(t*2.4))*.75;
   if(rig.armR2)rig.armR2.rotation.x=-.55+Math.abs(Math.cos(t*2.4))*.75;
   if(u.kind==="alybaby")rig.head.rotation.z=Math.sin(t*.9)*.09;
   if(u.kind==="koko")rig.body.rotation.y=Math.sin(t*.8)*.08;
   if(u.kind==="momo"&&rig.weapon)rig.weapon.position.y=-.82+Math.abs(Math.sin(t*2))*.05;
   if(u.kind==="fifi")rig.head.rotation.x=Math.sin(t*1.4)*.045;
   if(rig.tentacles)rig.tentacles.forEach(function(tn,i){tn.rotation.y=Math.sin(t*1.2+i)*.07});
   if(rig.core){rig.core.rotation.y+=dt*2.2;
    var cs=1+Math.sin(elapsed*3.2)*.13;rig.core.scale.set(cs,cs*1.5,cs)}
  }
  if(u.ring){
   var target=u.targetable?.6:(u.active?.5:(u.side!=="hero"&&u.alive?.07:0));
   u.ring.material.opacity+=(target-u.ring.material.opacity)*Math.min(1,dt*10);
   u.ring.material.color.setHex((u.targetable||u.side!=="hero")?0xff4030:(COLORS[u.kind]||0xffd95e));
   var s=1+Math.sin(elapsed*(u.targetable?5:2.6))*.035;
   u.ring.scale.set(s,s,s);u.ring.rotation.y+=dt*(u.targetable?1.1:.35);
  }
  if(u.label){
   var p=project(headPos(u));
   if(p){if(u.label.style.display!=="block")
     u.label.style.display="block";
    /* FLUIDITE : largeur mesuree une seule fois (remise a zero
       au redimensionnement), position en transform GPU :
       aucun recalcul de mise en page pendant le combat, et
       l'etiquette suit le heros en douceur, image par image. */
    if(!u.label._half)
     u.label._half=Math.max(34,(u.label.offsetWidth||76)/2);
    var half=u.label._half;
    var lx=Math.round(Math.max(half+3,Math.min(window.innerWidth-half-3,p.x)));
    var ly=Math.round(Math.max(48,Math.min(window.innerHeight-8,p.y)));
    /* plaques qui se touchent (deux ennemis cote a cote) : la
       seconde monte d'un cran, les deux noms restent lisibles */
    for(var guard=0;guard<1;guard++){
     var clash=false;
     for(var pi=0;pi<placedLabels.length;pi++){
      var pl=placedLabels[pi];
      if(Math.abs(pl.x-lx)<pl.half+half-10&&Math.abs(pl.y-ly)<40){clash=true;break}
     }
     if(!clash||ly<=132)break;
     ly-=30;
    }
    placedLabels.push({x:lx,y:ly,half:half});
    if(u.label._lx!==lx||u.label._ly!==ly){
     u.label._lx=lx;u.label._ly=ly;
     u.label.style.transform="translate3d("+lx+"px,"+ly
      +"px,0) translate(-50%,-100%)";
    }}
   else if(u.label.style.display!=="none")
    u.label.style.display="none";
  }
 });
}
function loop(){
 if(!visible||!renderer){rafId=null;return}
 rafId=requestAnimationFrame(loop);
 try{loopFrame()}catch(e){if(!loop._err){loop._err=1;console.error("Battle3D frame",e)}}
}
var frameEma=16,frameCount=0,qualityStage=0,renderTick=0;
var adaptWarm=0,goodFrames=0;
/* LISSE (23 dec., Johan : "encore pas mal pixelise, plus lisse
   du mieux que tu puisse faire") : rendu en supersampling.
   PC ecran 1x : on rend a 1.5x puis le navigateur reduit,
   bords des heros et textures fondus, plus d'escaliers.
   Mobile : jusqu'a 2x le DPR reel au lieu de 1.1x flou.
   Si l'appareil rame VRAIMENT (moins de ~30 i/s soutenues),
   on redescend par paliers doux, jamais sous 1x sur PC, et
   on remonte tout seul quand ca redevient fluide. Avant, un
   simple pic faisait tomber le rendu a 0.65x pour toujours :
   c'etait ca, le pixelise sur son PC. */
function qualityPixelRatio(stage){
 var dpr=window.devicePixelRatio||1;
 var small=Math.min(window.innerWidth,window.innerHeight)<760;
 if(lowPowerFlag)return [1,.92,.85,.78][stage]||.78;
 if(small)return [Math.min(dpr,1.6),1.4,1.2,1][stage]||1; /* z43: mobile plafonne a 1.6x, moins de pixels a dessiner, image toujours nette */
 return [Math.min(Math.max(dpr,1.5),2),1.35,1.18,1][stage]||1;
}
function applyQualityStage(){
 if(!renderer)return;
 renderer.setPixelRatio(qualityPixelRatio(qualityStage));resize();
 if(qualityStage>=2&&renderer.shadowMap.enabled){
  renderer.shadowMap.enabled=false;
  scene.traverse(function(o){
   if(o.material)o.material.needsUpdate=true});
 }
}
function adaptQuality(rawMs){
 frameEma=frameEma*.85+rawMs*.15;
 if(adaptWarm<60){adaptWarm++;return} /* pics de chargement ignores */
 if(++frameCount<20)return; /* z43: baisse de qualite plus reactive si ca rame */
 frameCount=0;
 if(frameEma>30&&qualityStage<3){
  qualityStage=frameEma>85?3:qualityStage+1;
  applyQualityStage();goodFrames=0;frameEma=26;
 }else if(frameEma<18.5&&qualityStage>0){
  if(++goodFrames>=8){ /* ~4 s fluides : on remonte d'un palier */
   qualityStage--;goodFrames=0;applyQualityStage();
  }
 }else goodFrames=0;
}
function loopFrame(){
 var now=performance.now();var rawMs=now-lastT;
 var dt=Math.min(.3,Math.max(0,rawMs/1000));lastT=now;
 if(rawMs>0&&rawMs<1000)adaptQuality(rawMs);
 var sdt=dt*speedMul();
 if(hitStop>0){hitStop-=dt;sdt*=0.12}
 elapsed+=sdt;
 /* tweens */
 for(var i=tweens.length-1;i>=0;i--){
  var t=tweens[i];t.t+=sdt;
  var k=Math.min(1,t.t/t.dur);
  try{t.fn(t.ease(k))}catch(e){}
  if(k>=1){tweens.splice(i,1);t.res()}
 }
 updateFx(sdt);
 updateUnits(sdt);
 updateMotes();
 /* Accessoires low-poly retires : aucune animation parasite. */
 /* caméra douce + secousse */
 camPos.lerp(camPosGoal,Math.min(1,dt*5.5));
 camLook.lerp(camLookGoal,Math.min(1,dt*5.5));
 camera.position.copy(camPos);
 if(!reduced){
  /* orbite lente : la camera tourne doucement autour de
     l'arene, le volume des heros et la parallaxe du decor
     se voient en continu (amplitude reduite en gros plan) */
  var orbAmp=Math.max(.3,Math.min(1,(camPos.z-8)/4));
  camera.position.x+=Math.sin(elapsed*.32)*1.05*orbAmp;
  camera.position.y+=Math.sin(elapsed*.23+1.2)*.3*orbAmp;
  camera.position.z+=Math.cos(elapsed*.32)*.45*orbAmp;
 }
 if(shakeAmp>.002){
  camera.position.x+=(Math.random()-.5)*shakeAmp;
  camera.position.y+=(Math.random()-.5)*shakeAmp*.7;
  shakeAmp*=Math.pow(.0018,dt);
 }else shakeAmp=0;
 camera.lookAt(camLook);
 /* derive du decor : lente et continue pendant le combat
    (le lieu vit), acceleree pendant l'entree en marchant ;
    entre les etapes c'est stageProgress qui pilote le gros
    du defilement, synchronise sur la marche et le sol 3D.
    Rien si l'utilisateur prefere les mouvements reduits. */
 if(!reduced&&visible&&backImgEl){
  var walking=performance.now()<backWalkUntil;
  var rate=campaignMode?(walking?.085:.006):(walking?.03:.0025);
  /* pas de remise a zero : le repli modulo la periode de
     chaque couche dans updateBackdropTransform borne deja
     l'affichage, sans aucun saut visible */
  backDrift+=rate*dt;
 }
 updateBackdropTransform();
 /* appareil tres faible : on rend 1 image sur 2 ou 3, le
    combat et les boutons restent reactifs, jamais de gel */
 renderTick++;
 var skip=frameEma>140?3:frameEma>90?2:1;
 if(renderTick%skip===0){
  if(renderer.shadowMap.enabled)
   renderer.shadowMap.needsUpdate=(renderTick%2===0);
  renderer.render(scene,camera);
 }
}
function resize(){
 units.forEach(function(u){if(u.label)u.label._half=0});
 if(!renderer||!container)return;
 var w=container.clientWidth,h=container.clientHeight;
 if(!w||!h)return;
 renderer.setSize(w,h,false);
 if(composer)composer.setSize(w,h);
 camera.aspect=w/h;
 var oldMode=currentLayoutMode;
 var d=defaultCam();
 camera.fov=d.fov;
 camera.updateProjectionMatrix();
 if(units.length&&layoutMode()!==oldMode){
  layoutUnits(true);
  if(visible)camHome(.45);
 }
}
/* FLUIDITE lancement donjon : construction du combat 3D decoupee
   en etapes (~8 ms entre les images pendant le prechauffage).
   Avant, init() faisait tout d'un bloc (renderer, arene, sprites,
   bloom) puis la 1re image compilait tous les shaders : gel au
   clic "Lancer le donjon". Maintenant warm() prepare tout en
   arriere-plan, compilation comprise ; si Johan lance avant la
   fin, startBattle attend la fin des tranches sans geler. */
var initing=false,initWaiters=[],pendingSteps=null,pendingIdx=0;
function initSteps(cont,labels,splash){
 if(inited||initing)return null;
 container=cont;labelLayer=labels;splashEl=splash;
 if(typeof THREE==="undefined"){
  container.innerHTML='<div style="display:grid;place-items:center;height:100%;font-weight:900;padding:20px;text-align:center">⚠️ La 3D n\'a pas pu charger sur cet appareil.</div>';
  return null;
 }
 initing=true;
 var smallScreen,lowPower;
 return [
 function(){
 var smallScreen0=Math.min(window.innerWidth,window.innerHeight)<760;
 var lowPower0=(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4)||
  (navigator.deviceMemory&&navigator.deviceMemory<=4);
 try{
  renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:"high-performance"});
 }catch(e){
  container.innerHTML='<div style="display:grid;place-items:center;height:100%;font-weight:900;padding:20px;text-align:center">⚠️ WebGL indisponible sur cet appareil.</div>';
  return false;
 }
 smallScreen=smallScreen0;lowPower=lowPower0;
 /* FLUIDITE : rendu logiciel ou GPU tres faible detecte ->
    qualite legere d'emblee (pas d'ombres, pas de bloom, DPR 1) */
 try{
  var gl=renderer.getContext();
  var ext=gl.getExtension("WEBGL_debug_renderer_info");
  var rname=ext?String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)):"";
  if(/swiftshader|llvmpipe|software|angle \(google/i.test(rname)
     &&/swiftshader|llvmpipe|software/i.test(rname))lowPower=true;
 }catch(e){}
 lowPowerFlag=lowPower;qualityStage=0;adaptWarm=0;
 renderer.setPixelRatio(qualityPixelRatio(0)); /* supersampling lisse, voir qualityPixelRatio */
 renderer.shadowMap.enabled=!lowPower;
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false; /* ombres 1 image sur 2 */
 renderer.shadowMap.needsUpdate=true;
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.setClearColor(0x000000,0);
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.12;
 renderer.domElement.id="arenaCanvas";
 container.appendChild(renderer.domElement);
 },
 function(){
 scene=new THREE.Scene();
 /* environnement studio : l'or, les gemmes et les armures brillent
    comme du vrai métal premium, pas du plastique plat */
 if(!lowPower)try{
  var pmrem=new THREE.PMREMGenerator(renderer);
  scene.environment=pmrem.fromScene(new THREE.RoomEnvironment(),.04).texture;
 }catch(e){}
 scene.background=null;
 scene.fog=new THREE.Fog(0x4a2a6e,34,86);
 camera=new THREE.PerspectiveCamera(47,1.6,.1,220);
 var d=defaultCam();
 camPos=d.pos.clone();camLook=d.look.clone();
 camPosGoal=d.pos.clone();camLookGoal=d.look.clone();
 var hemi=new THREE.HemisphereLight(0xd8e8ff,0x6a4a2c,1.18);scene.add(hemi);
 var sun=new THREE.DirectionalLight(0xffe3b8,3.1);
 sun.position.set(-9,15,9);sun.castShadow=!lowPower;
 var shadowSize=(Math.min(window.innerWidth,window.innerHeight)<760)?1024:1536;
 sun.shadow.mapSize.set(shadowSize,shadowSize);
 sun.shadow.camera.left=-13;sun.shadow.camera.right=13;
 sun.shadow.camera.top=13;sun.shadow.camera.bottom=-13;
 sun.shadow.camera.far=45;sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;sun.shadow.radius=2;
 scene.add(sun.target); /* la cible suit l'équipe sur le chemin campagne */
 scene.add(sun);
 var rim=new THREE.DirectionalLight(0xb06be8,1.35);
 rim.position.set(8,7,-11);scene.add(rim);
 var fill=new THREE.DirectionalLight(0xcfe4ff,.85);
 fill.position.set(0,5,16);scene.add(fill);
 flashLight=new THREE.PointLight(0xffffff,0,16,1.5);scene.add(flashLight);
 scene.userData.lights={hemi:hemi,sun:sun,rim:rim,fill:fill};
 },
 function(){
 scene.userData.arena=buildArena();makeMotes();applyDecor(null);applyTheme("vibe");
 preloadSprites();
 },
 function(){
 unitGroup=new THREE.Group();scene.add(unitGroup);
 fxGroup=new THREE.Group();scene.add(fxGroup);
 lastT=performance.now();
 raycaster=new THREE.Raycaster();pointerV=new THREE.Vector2();
 renderer.domElement.addEventListener("pointerdown",function(ev){
  if(!onTargetClick)return;
  var r=renderer.domElement.getBoundingClientRect();
  pointerV.x=((ev.clientX-r.left)/r.width)*2-1;
  pointerV.y=-((ev.clientY-r.top)/r.height)*2+1;
  raycaster.setFromCamera(pointerV,camera);
  var hits=raycaster.intersectObjects(unitGroup.children,true);
  /* les grands rectangles transparents des sprites se recouvrent :
     on ignore les héros, les morts et les non-ciblables au lieu de
     perdre le toucher sur le premier objet traversé */
  for(var i=0;i<hits.length;i++){
   var obj=hits[i].object;
   while(obj&&obj.parent!==unitGroup)obj=obj.parent;
   var u=units.filter(function(x){return x.rig.root===obj})[0];
   if(u&&u.side==="foe"&&u.alive&&u.targetable){onTargetClick(u);return}
  }
  /* toucher indulgent : l'ennemi ciblable le plus proche du doigt
     (à moins de 110 px de son centre) reçoit l'attaque */
  var best=null,bestD=110;
  units.forEach(function(x){
   if(x.side!=="foe"||!x.alive||!x.targetable)return;
   var p=project(chestPos(x));if(!p)return;
   var d=Math.hypot(p.x-ev.clientX,p.y-ev.clientY);
   if(d<bestD){bestD=d;best=x}
  });
  if(best)onTargetClick(best);
 });
 window.addEventListener("resize",function(){resize();
  if(visible&&units.length){var dd=defaultCam();
   if(camPosGoal.distanceTo(dd.pos)>6)camHome(.5)}});
 },
 function(){
 /* FLUIDITE + FOND PEINT : pas de bloom plein ecran. Il
    coutait tres cher et rendait un fond noir opaque qui
    cachait la peinture du lieu. Rendu direct, fond visible,
    effets sobres (halos/anneaux) toujours la. */
 composer=null;
 resize();
 inited=true;
 loop();
 }];
}
function initDone(ok){
 initing=false;pendingSteps=null;pendingIdx=0;
 var w=initWaiters;initWaiters=[];
 w.forEach(function(cb){try{cb(ok)}catch(e){}});
}
function init(cont,labels,splash){
 if(inited)return true;
 if(initing)return false;
 var steps=initSteps(cont,labels,splash);
 if(!steps)return inited;
 try{
  for(var i=0;i<steps.length;i++){
   if(steps[i]()===false){initDone(false);return false}
  }
 }catch(err){
  if(window.console)console.error("Battle3D init",err);
  initDone(false);return false;
 }
 initDone(true);
 return true;
}
function initAsync(cont,labels,splash,cb){
 if(inited){if(cb)cb(true);return}
 if(cb)initWaiters.push(cb);
 if(initing)return;
 var steps=initSteps(cont,labels,splash);
 if(!steps){initDone(inited);return}
 pendingSteps=steps;pendingIdx=0;
 (function slice(){
  if(!pendingSteps)return; /* termine en synchrone entre-temps */
  var t0=performance.now();
  try{
   while(pendingIdx<pendingSteps.length&&performance.now()-t0<8){
    if(pendingSteps[pendingIdx++]()===false){initDone(false);return}
   }
  }catch(err){
   if(window.console)console.error("Battle3D init",err);
   initDone(false);return;
  }
  if(pendingSteps&&pendingIdx<pendingSteps.length){
   requestAnimationFrame(slice);return}
  if(pendingSteps)initDone(true);
 })();
}
/* filet : termine la construction d'un coup si les tranches
   trainent (onglet bride, rAF ralenti) au moment du lancement */
function finishInit(){
 if(inited)return true;
 if(!pendingSteps)return false;
 try{
  while(pendingIdx<pendingSteps.length){
   if(pendingSteps[pendingIdx++]()===false){initDone(false);return false}
  }
 }catch(err){
  if(window.console)console.error("Battle3D init",err);
  initDone(false);return false;
 }
 initDone(true);
 return true;
}
function warmAll(cb){
 var a=document.getElementById("arena3d"),
  l=document.getElementById("labels3d"),
  sp=document.getElementById("skillSplash");
 if(!a||!l){if(cb)cb(false);return}
 initAsync(a,l,sp,function(ok){
  if(!ok){if(cb)cb(false);return}
  /* donjon + compilation shaders, aussi par tranches */
  var jobs=[function(){
    try{if(renderer&&scene&&camera&&!lowPowerFlag)
     renderer.compile(scene,camera)}catch(e){}
    /* héros 3D : préchargés un par un en temps mort, sans
       bloquer le lancement d'un combat (sprite en attendant) */
    preloadHeroModels();
    preloadBackdrops();
   }];
  (function next(){
   if(!jobs.length){if(cb)cb(true);return}
   try{jobs.shift()()}catch(e){}
   setTimeout(next,0); /* jamais dependant du rAF */
  })();
 });
}
window.Battle3D={
 init:init,
 initAsync:initAsync,
 finishInit:finishInit,
 warm:warmAll,
 isBuilding:function(){return initing},
 preload:preloadSprites,
 preloadHeroes:preloadHeroes,
 setup:setup,
 advanceWave:advanceWave,
 setActive:setActive,
 setTargetable:setTargetable,
 playAttack:playAttack,
 playFury:playFury,
 floater:floater,
 refreshHP:refreshHP,
 hitReact:hitReact,
 victoryPose:victoryPose,
 showSplash:showSplash,
 cancel:function(){curToken++;hitStop=0;tweens.forEach(function(t){t.res()});tweens=[];
  var b=document.getElementById("battle");if(b)b.classList.remove("cine")},
 setVisible:function(v){
  visible=!!v;
  if(visible&&inited&&camera){resize();lastT=performance.now();
   var d=defaultCam();camera.fov=d.fov;camera.updateProjectionMatrix();
   if(!rafId)loop();}
 },
 setFactionDark:setFactionDark,
 warmDungeon:function(){return inited},
 isReady:function(){return inited}
};
})();
