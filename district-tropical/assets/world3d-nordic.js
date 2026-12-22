/* DISTRICT TROPICAL — CARTE MONDE 3D TROPICALE (Three.js / WebGL)
   Design d'origine de Johan, pleine lumiere lisible : chateaux
   peints a toits violets et or (ses images castle-1..4 + skins),
   herbe tropicale, sable dore, lagon turquoise, palmiers. Camera perspective 45 degres suivant exactement
   W.cam (meme centre, meme echelle) : clics et etiquettes DOM
   restent justes. HUD et gameplay inchanges (ressources, tchat
   bas gauche, coordonnees, grille X/Y, brouillard, marches
   vert/bleu/rouge, 3 zones, muraille 8+4 portes, parcelles,
   domes 7 jours). Repli carte peinte si WebGL indisponible.

   PASSE FLUIDITE (21/12, zoom/deplacement qui ramaient) :
   - Tuile = 250 px carte (la grille de terre fait 288x180 tuiles),
     chunk = 32x32 tuiles = 8000 px, carte = 9x6 chunks.
   - Culling strict : seuls les chunks intersectant le rectangle
     visible + marge de 2 tuiles sont rendus (terrain, nature,
     muraille) ; entites et troupes testees une a une contre ce
     meme rectangle. Hors ecran = jamais dessine ni mis a jour.
   - Cache par chunk : terrain pre-calcule (geometrie basse
     immediate + haute en file, 1 construction par image max,
     prefetch de l'anneau voisin), nature deterministe mise en
     cache par chunk et par bande de zoom (LRU), muraille
     decoupee en chunks une seule fois. Pendant un glissement,
     aucun recalcul : on bascule des visibilites.
   - LOD selon le zoom : pres = tout ; moyen = sans herbe fine
     ni fumee ; loin = arbres simplifies, entites allegees ;
     strategique (dezoom fort) = ni nature, ni micro-details,
     ni ombres fines, terrain basse resolution, il reste
     forteresses, territoires colores, etiquettes et marches.
   - Boucle rAF nettoyee : plus de plafond 30 fps, aucune
     allocation par image (pas d'objet, pas de chaine, pas de
     gradient, aucun shadowBlur), devicePixelRatio plafonne a
     1.5 (1.2 mobile / 1.4 bureau, moins si qualite adaptative),
     televersements GPU limites aux instances reellement
     utilisees (update ranges), ombres re-rendues seulement
     quand la cellule soleil ou les entites changent.
   Honnete : low-poly compose et textures procedurales, pas des
   modeles sculptes de gros studio ; la fluidite reelle depend
   du telephone, la qualite adaptative allege si ca rame. */
(function(){
"use strict";
var STRETCH=1/Math.cos(Math.PI/4); /* 1.4142 : sol projete = carte */
var reduced=window.matchMedia&&
 window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var isMobile=function(){return window.innerWidth<760};
var renderer=null,scene=null,camera=null,canvas=null,sun=null;
var water=null,waterNorm=null,flameMat=null,emberPts=null,smokePts=null;
var terrainMat=null,terrainMatLite=null,waterMat=null,waterMatLite=null;
var inited=false,failed=false,built=false;
var quality=0,slowSince=0,lastT=0,elapsed=0,lastRenderAt=0,lastShadow=0;
var deltaEma=16.7,cpuEma=4,fpsEma=60,shadowDirty=true;
var emitters=[],marchPool=[],soldierPool=null;
var texCache={},castleSprites=[],castleSpriteN=0,headPool=[];
var entitiesDirty=false; /* image peinte chargee -> reposer les chateaux */
var selRing=null,headings={},lastMarchN=0;
var dummy=null,tmpColor=null,poolOverride=null;
/* --- chunks / culling / LOD --- */
var TILE=250,CHUNK=32*TILE,MARGIN=2*TILE; /* tuile, chunk 32x32, marge 2 tuiles */
var CHX=9,CHY=6; /* recalcules a l'init depuis MAP_W/MAP_H */
var LOD=0; /* 0 pres, 1 moyen, 2 loin, 3 strategique */
var vx0=0,vy0=0,vx1=0,vy1=0; /* rectangle visible + marge, px carte */
var viewCx0=0,viewCy0=0,viewCx1=-1,viewCy1=-1;
var prevCx0=-999,prevCy0=-999,prevCx1=-999,prevCy1=-999;
var prevBand=-1,prevQuality=-1,lastEntityAt=0;
var terrainChunks={},natureCache={},wallChunks={};
var buildQueue=[],queued={},natureClock=0;
var worldEl=null,vpEl=null,viewW=0,viewH=0,sizeAt=-1000;
var prevAspect=0,prevDist=0,sunSnapX=1e9,sunSnapZ=1e9,shadowR=0;
var emberSeed=null,idleTick=0,renderTick=0;
function lodBand(z){return z>=0.30?0:z>=0.16?1:z>=0.085?2:3}

function hash(a,b){var h=Math.sin(a*127.1+b*311.7)*43758.5453;
 return h-Math.floor(h)}
function hashStr(s){var h=2166136261;for(var i=0;i<s.length;i++){
 h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0)/4294967295}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function smooth(a,b,v){var t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)}
function vnoise(x,y){
 var xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi;
 var u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
 var a=hash(xi,yi),b=hash(xi+1,yi),c=hash(xi,yi+1),d=hash(xi+1,yi+1);
 return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
}
function fbm(x,y){return vnoise(x,y)*.55+vnoise(x*2.13+7,y*2.13+3)*.3
 +vnoise(x*4.7+13,y*4.7+9)*.15}

/* ---------- terre ferme + distance a l'eau (vraie grille du jeu) --- */
var distGrid=null;
function buildDistGrid(){
 if(distGrid||typeof landBits!=="function")return;
 var bits=landBits(),W2=LAND_W,H2=LAND_H;
 distGrid=new Float32Array(W2*H2);
 var q=[];
 for(var i=0;i<W2*H2;i++){
  var land=(bits[i>>3]>>(i&7))&1;
  distGrid[i]=land?999:0;
  if(!land)q.push(i);
 }
 var head=0;
 while(head<q.length){
  var c=q[head++],cx=c%W2,cy=(c/W2)|0,d=distGrid[c]+1;
  if(d>28)continue;
  var nb=[cx>0?c-1:-1,cx<W2-1?c+1:-1,cy>0?c-W2:-1,cy<H2-1?c+W2:-1];
  for(var k=0;k<4;k++){var n=nb[k];
   if(n>=0&&distGrid[n]>d){distGrid[n]=d;q.push(n)}}
 }
}
function landDistAt(x,y){
 if(!distGrid)return 4;
 var fx=clamp(x/MAP_W*LAND_W-.5,0,LAND_W-1.001);
 var fy=clamp(y/MAP_H*LAND_H-.5,0,LAND_H-1.001);
 var x0=Math.floor(fx),y0=Math.floor(fy),tx=fx-x0,ty=fy-y0;
 var i=y0*LAND_W+x0;
 var a=distGrid[i],b=distGrid[i+1],c=distGrid[i+LAND_W],
  d=distGrid[i+LAND_W+1];
 return a+(b-a)*tx+(c-a)*ty+(a-b-c+d)*tx*ty;
}
function isLand(x,y){
 return typeof isFlatLand==="function"&&isFlatLand(x,y);
}
/* relief : plaine jouable presque plate pres des cotes, collines
   douces a l'interieur, chute franche vers l'eau (falaises de cote),
   fond marin sombre. Les modeles se posent sur heightAt(). */
function heightAt(x,y){
 var d=landDistAt(x,y);
 if(d<=0.02)return -1.55;
 var shore=smooth(0,1.6,d);
 var base=-1.55+shore*1.72; /* berge ~0.17 */
 var inland=smooth(3.5,13,d);
 var hills=Math.max(0,fbm(x/5200,y/5200)-.46)*2.1;
 var ridge=Math.max(0,fbm(x/2100+31,y/2100+17)-.58)*1.5;
 return base+inland*(hills*.62+ridge*.5);
}

/* ---------- textures procedurales (couleur / normal / roughness) -- */
function makeTex(size,draw,repeat){
 var cv=document.createElement("canvas");cv.width=cv.height=size;
 draw(cv.getContext("2d"),size);
 var t=new THREE.CanvasTexture(cv);
 t.wrapS=t.wrapT=THREE.RepeatWrapping;
 if(repeat)t.repeat.set(repeat[0],repeat[1]);
 t.anisotropy=4;
 return t;
}
function noiseTex(base,spots,repeat,seed){
 return makeTex(256,function(g,s){
  g.fillStyle=base;g.fillRect(0,0,s,s);
  for(var i=0;i<5200;i++){
   var h=hash(i+seed*91,seed*57+i*.37);
   g.fillStyle=spots[i%spots.length];
   g.globalAlpha=.16+h*.5;
   var w=1+h*5;
   g.fillRect(hash(i,seed)*s,hash(seed,i*1.7)*s,w,w*(.5+h));
  }
  g.globalAlpha=1;
 },repeat);
}
function normalTex(repeat,seed,strength){
 return makeTex(quality>=2?128:256,function(g,s){
  var img=g.createImageData(s,s);
  function hgt(x,y){return fbm((x% s)/26+seed,(y%s)/26+seed*2)}
  for(var y=0;y<s;y++)for(var x=0;x<s;x++){
   var dx=(hgt(x+1,y)-hgt(x-1,y))*strength;
   var dy=(hgt(x,y+1)-hgt(x,y-1))*strength;
   var inv=1/Math.sqrt(dx*dx+dy*dy+1),o=(y*s+x)*4;
   img.data[o]=(-dx*inv*.5+.5)*255;
   img.data[o+1]=(dy*inv*.5+.5)*255;
   img.data[o+2]=(inv*.5+.5)*255;
   img.data[o+3]=255;
  }
  g.putImageData(img,0,0);
 },repeat);
}
function woodTex(){
 return makeTex(256,function(g,s){
  g.fillStyle="#8a6238";g.fillRect(0,0,s,s);
  for(var x=0;x<s;x+=32){
   g.fillStyle=x%64?"#9c7142":"#7d5830";g.fillRect(x,0,30,s);
   g.fillStyle="rgba(16,10,5,.85)";g.fillRect(x+30,0,2,s);
   for(var i=0;i<26;i++){
    g.strokeStyle="rgba("+(20+hash(x,i)*40|0)+","
     +(14+hash(i,x)*26|0)+",8,"+(.25+hash(i,x*3)*.4)+")";
    g.lineWidth=1+hash(x+i,i)*1.6;
    var gx=x+3+hash(i*3,x)*26;
    g.beginPath();g.moveTo(gx,0);
    g.bezierCurveTo(gx+3,s*.33,gx-3,s*.66,gx+2,s);g.stroke();
   }
  }
 },[1,1]);
}
function stoneTex(){
 return makeTex(256,function(g,s){
  g.fillStyle="#7d7264";g.fillRect(0,0,s,s);
  var rows=5;
  for(var r=0;r<rows;r++){
   var y=r*s/rows,off=(r%2)*42;
   for(var x=-1;x<4;x++){
    var bx=x*84+off,bw=80,bh=s/rows-4;
    var v=136+hash(r,x+4)*38;
    g.fillStyle="rgb("+(v|0)+","+((v-8)|0)+","+((v-26)|0)+")";
    g.fillRect(bx+2,y+2,bw,bh);
    for(var i=0;i<130;i++){
     g.fillStyle=hash(i,r+x)>0.5?"rgba(255,244,214,.14)"
      :"rgba(74,52,26,.20)";
     g.fillRect(bx+3+hash(i*2,r)*76,y+3+hash(r,i*3)*(bh-4),
      1+hash(i,x)*3,1+hash(x,i)*2);
    }
   }
  }
  g.fillStyle="rgba(52,46,40,.9)";
  for(var r2=0;r2<=rows;r2++)g.fillRect(0,r2*s/rows-2,s,4);
 },[1,1]);
}
function sailTex(){
 return makeTex(128,function(g,s){
  for(var x=0;x<s;x+=16){
   g.fillStyle=(x/16)%2?"#0e9a8a":"#fff3d6";g.fillRect(x,0,16,s);
  }
  for(var i=0;i<900;i++){
   g.fillStyle="rgba(20,14,8,"+(.08+hash(i,4)*.22)+")";
   g.fillRect(hash(i,1)*s,hash(2,i)*s,2,2);
  }
 },[1,1]);
}
function spriteTex(){
 return makeTex(64,function(g,s){
  var gr=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);
  gr.addColorStop(0,"rgba(255,255,255,1)");
  gr.addColorStop(.4,"rgba(255,255,255,.45)");
  gr.addColorStop(1,"rgba(255,255,255,0)");
  g.fillStyle=gr;g.fillRect(0,0,s,s);
 },[1,1]);
}

/* ---------- materiaux + geometries partagees, pools instances ---- */
var MATS={},GEOS={},POOLS={};
function std(o){
 /* qualite legere : Lambert (beaucoup moins cher que Standard
    + normal maps sur GPU faible / rendu logiciel), meme design */
 if(quality>=2||(window.DTPerf&&DTPerf.lite&&DTPerf.lite())){
  var l={color:o.color};
  if(o.map)l.map=o.map;
  if(o.emissive){l.emissive=o.emissive;
   l.emissiveIntensity=o.emissiveIntensity||1}
  if(o.side)l.side=o.side;
  if(o.transparent){l.transparent=true;l.opacity=o.opacity}
  if(o.depthWrite===false)l.depthWrite=false;
  return new THREE.MeshLambertMaterial(l);
 }
 return new THREE.MeshStandardMaterial(o);
}
function buildAssets(){
 var nrm=normalTex([1,1],3,2.2);
 var wood=woodTex(),stone=stoneTex();
 MATS={
  stone:std({map:stone,normalMap:nrm,normalScale:new THREE.Vector2(.5,.5),
   color:0xd9c9ae,roughness:.92}),
  stoneDark:std({map:stone,normalMap:nrm,color:0xb7a582,roughness:.95}),
  granite:std({normalMap:nrm,color:0xa99572,roughness:.98,flatShading:true}),
  wood:std({map:wood,normalMap:nrm,color:0xe8c493,roughness:.9}),
  woodDark:std({map:wood,normalMap:nrm,color:0xc08a4e,roughness:.93}),
  roofSlate:std({normalMap:nrm,color:0x7b2fbf,roughness:.62,flatShading:true}), /* toits violets du design d'origine */
  roofWood:std({map:wood,color:0xd96a35,roughness:.85,flatShading:true}), /* tuiles terracotta */
  iron:std({color:0x6b5a8a,roughness:.45,metalness:.6}),
  gold:std({color:0xffc93c,roughness:.3,metalness:.85}),
  banner:std({color:0xffffff,roughness:.9,side:THREE.DoubleSide}),
  flame:std({color:0xff7a26,
   emissive:0xff5a00,emissiveIntensity:2.4,roughness:.6}),
  emberCore:std({color:0xffc36b,
   emissive:0xff9a2a,emissiveIntensity:3.2,roughness:.6}),
  leaf:std({color:0x8fce9e,roughness:.96,flatShading:true}),
  trunk:std({map:wood,color:0xa67f57,roughness:.97}),
  rock:std({normalMap:nrm,color:0xffffff,roughness:.98,flatShading:true}),
  crystal:std({color:0xb45cff,roughness:.25,metalness:.15,
   emissive:0x5a1e9e,emissiveIntensity:.9,flatShading:true}),
  beast:std({color:0x8a6a4a,roughness:.95,flatShading:true}),
  bone:std({color:0xfff0d0,roughness:.9}),
  tent:std({color:0xf0dfba,roughness:.95,flatShading:true}),
  field:std({color:0x9ab54e,roughness:1}),
  /* DOME DE PROTECTION (demande Johan 21/12, « le dome ») :
     bulle bleutee translucide a facettes hexagonales, bien
     visible par-dessus le chateau peint, qui reste lisible
     dessous. Materiau basic = jamais assombri par la lumiere. */
  /* joli dome (retour Johan 22/12) : voile translucide bleu dore
     tres leger, JAMAIS de filaire blanc, profondeur respectee
     pour ne pas recouvrir les chateaux voisins : on voit le
     chateau pierre/toits violets dessous, en entier. */
  dome:new THREE.MeshBasicMaterial({color:0x8fd8ff,transparent:true,
   opacity:.15,side:THREE.FrontSide,depthWrite:false,depthTest:true}),
  domeWire:new THREE.MeshBasicMaterial({color:0xffe9a8,transparent:true,
   opacity:0,wireframe:true,depthWrite:false,depthTest:true}),
  domeRing:new THREE.MeshBasicMaterial({color:0xffd95e,transparent:true,
   opacity:.85,side:THREE.DoubleSide,depthWrite:false,depthTest:true}),
  sail:std({map:sailTex(),roughness:.94,side:THREE.DoubleSide})
 };
 flameMat=MATS.flame;
 /* muraille : pierre repetee le long du segment, fini les
    planches beiges etirees sur 4 unites */
 var wallTex=stone.clone();wallTex.needsUpdate=true;
 wallTex.repeat.set(3,1);
 MATS.wall=std({map:wallTex,normalMap:nrm,
  normalScale:new THREE.Vector2(.5,.5),
  color:0xcabfa8,roughness:.95});
 MATS.wallDark=std({map:wallTex,normalMap:nrm,
  color:0xa99a80,roughness:.97});
 /* prisme a toit en batiere (section triangulaire, longueur X) */
 function prismGeo(){
  var v=[[-.5,0,-.5],[.5,0,-.5],[.5,0,.5],[-.5,0,.5],
         [-.5,1,0],[.5,1,0]];
  var f=[[0,1,5,4],[3,5,2],[3,4,5],[0,4,3],[1,2,5],[0,3,2,1]];
  var pos=[],idx=[];
  f.forEach(function(face){
   var base=pos.length/3;
   face.forEach(function(i){pos.push(v[i][0],v[i][1],v[i][2])});
   if(face.length===3)idx.push(base,base+1,base+2);
   else idx.push(base,base+1,base+2,base,base+2,base+3);
  });
  var g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
  g.setIndex(idx);g.computeVertexNormals();
  var uv=new Float32Array(pos.length/3*2);
  g.setAttribute("uv",new THREE.BufferAttribute(uv,2));
  return g;
 }
 function hullGeo(){
  /* coque de drakkar : sections effilees aux deux bouts */
  var secs=[[-1,.06,.34],[-.72,.3,.12],[-.3,.42,0],[.3,.42,0],
   [.72,.3,.12],[1,.06,.34]];
  var pos=[],idx=[];
  secs.forEach(function(s){
   pos.push(s[0],s[2],-s[1], s[0],s[2]+.34,-s[1]*.82,
    s[0],s[2]+.34,s[1]*.82, s[0],s[2],s[1]);
  });
  for(var i=0;i<secs.length-1;i++){
   var a=i*4,b=(i+1)*4;
   for(var k=0;k<3;k++)
    idx.push(a+k,b+k,b+k+1, a+k,b+k+1,a+k+1);
   idx.push(a+3,b+3,b, a+3,b,a);
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
  g.setIndex(idx);g.computeVertexNormals();
  var uv=new Float32Array(pos.length/3*2);
  g.setAttribute("uv",new THREE.BufferAttribute(uv,2));
  return g;
 }
 GEOS={
  box:new THREE.BoxGeometry(1,1,1),
  cyl:new THREE.CylinderGeometry(.5,.56,1,9),
  cylT:new THREE.CylinderGeometry(.34,.52,1,9),
  cone:new THREE.ConeGeometry(.5,1,9),
  cone6:new THREE.ConeGeometry(.5,1,6),
  spike:new THREE.ConeGeometry(.5,1,6),
  sphere:new THREE.SphereGeometry(.5,10,7),
  /* 12 meridiens x 6 paralleles : facettes hexagonales lisibles */
  dome:new THREE.SphereGeometry(.5,12,6,0,Math.PI*2,0,Math.PI/2),
  domeRing:new THREE.RingGeometry(.42,.5,36),
  rock:new THREE.DodecahedronGeometry(.5,0),
  prism:prismGeo(),
  disc:new THREE.CylinderGeometry(.5,.5,1,14),
  hull:hullGeo()
 };
}
function pool(name,geo,mat,cap,shadow,dynamic){
 if(POOLS[name])return POOLS[name];
 var im=new THREE.InstancedMesh(geo,mat,cap);
 im.count=0;
 /* culling frustum reel : la sphere englobante est calculee au
    flush ; les pools dynamiques (troupes) restent toujours rendus */
 im.frustumCulled=!dynamic;
 im.castShadow=shadow!==false;im.receiveShadow=true;
 im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 scene.add(im);
 POOLS[name]={im:im,n:0,cap:cap,dynamic:!!dynamic};
 return POOLS[name];
}
function makePools(){
 /* entites (reconstruites seulement quand le jeu de chunks
    visibles, la bande LOD ou l'etat du monde change) */
 pool("eStone",GEOS.box,MATS.stone,2600);
 pool("eStoneD",GEOS.box,MATS.stoneDark,1600);
 pool("eWood",GEOS.box,MATS.wood,2200);
 pool("eWoodD",GEOS.box,MATS.woodDark,2600);
 pool("eRoofS",GEOS.prism,MATS.roofSlate,700);
 pool("eRoofW",GEOS.prism,MATS.roofWood,700);
 pool("eTower",GEOS.cyl,MATS.stone,700);
 pool("eTowerD",GEOS.cyl,MATS.stoneDark,500);
 pool("eConeS",GEOS.cone,MATS.roofSlate,700);
 pool("eConeW",GEOS.cone,MATS.roofWood,400);
 pool("eSpike",GEOS.spike,MATS.woodDark,5200);
 pool("eBanner",GEOS.box,MATS.banner,500,false);
 pool("eFlame",GEOS.cone6,MATS.flame,600,false);
 pool("eCore",GEOS.sphere,MATS.emberCore,300,false);
 pool("eIron",GEOS.box,MATS.iron,700);
 pool("eGold",GEOS.box,MATS.gold,300,false);
 pool("eCrystal",GEOS.cone6,MATS.crystal,300,false);
 pool("eRock",GEOS.rock,MATS.rock,700);
 pool("eBeast",GEOS.sphere,MATS.beast,300);
 pool("eBone",GEOS.cone6,MATS.bone,300);
 pool("eTent",GEOS.prism,MATS.tent,300);
 pool("eField",GEOS.box,MATS.field,300,false);
 pool("eDome",GEOS.dome,MATS.dome,160,false);
 pool("eDomeWire",GEOS.dome,MATS.domeWire,160,false);
 pool("eDomeRing",GEOS.domeRing,MATS.domeRing,160,false);
 /* le dome se dessine APRES les chateaux peints (sprites ordre 5) :
    la bulle recouvre le chateau sans le cacher */
 POOLS.eDome.im.renderOrder=9;
 POOLS.eDomeWire.im.renderOrder=10;
 POOLS.eDomeRing.im.renderOrder=8;
 pool("eDisc",GEOS.disc,MATS.stoneDark,300);
 pool("eTrunk",GEOS.cyl,MATS.trunk,420);
 pool("eLeaf",GEOS.cone,MATS.leaf,980);
 /* muraille et nature vivent dans des pools PAR CHUNK mis en
    cache (voir chunkPools) : hors ecran, zero instance dessinee */
}
var ENTITY_POOLS=["eStone","eStoneD","eWood","eWoodD","eRoofS","eRoofW",
 "eTower","eTowerD","eConeS","eConeW","eSpike","eBanner","eFlame",
 "eCore","eIron","eGold","eCrystal","eRock","eBeast","eBone","eTent",
 "eField","eDome","eDomeWire","eDomeRing","eDisc","eTrunk","eLeaf"];
function resetPools(names){
 for(var i=0;i<names.length;i++){var p=POOLS[names[i]];if(p)p.n=0}
}
function flushPools(names){
 for(var i=0;i<names.length;i++){
  var p=POOLS[names[i]];if(!p)continue;
  var im=p.im;
  im.count=p.n;im.visible=p.n>0;
  if(p.n>0){
   /* ne televerser que les instances utilisees, pas la capacite */
   var ma=im.instanceMatrix;
   if(ma.clearUpdateRanges)ma.clearUpdateRanges();
   if(ma.addUpdateRange)ma.addUpdateRange(0,p.n*16);
   ma.needsUpdate=true;
   if(im.instanceColor){
    var ca=im.instanceColor;
    if(ca.clearUpdateRanges)ca.clearUpdateRanges();
    if(ca.addUpdateRange)ca.addUpdateRange(0,p.n*3);
    ca.needsUpdate=true;
   }
   if(!p.dynamic&&im.computeBoundingSphere)im.computeBoundingSphere();
  }
 }
}
/* pools d'un chunk mis en cache : defs = [nom,geo,mat,cap,ombre] */
function chunkPools(defs){
 var ov={},group=new THREE.Group(),meshes={};
 for(var i=0;i<defs.length;i++){
  var d=defs[i];
  var im=new THREE.InstancedMesh(d[1],d[2],d[3]);
  im.count=0;im.frustumCulled=true;
  im.castShadow=d[4]!==false;im.receiveShadow=true;
  group.add(im);meshes[d[0]]=im;
  ov[d[0]]={im:im,n:0,cap:d[3]};
 }
 group.visible=false;
 scene.add(group);
 return{ov:ov,group:group,meshes:meshes};
}
function finishChunkPools(cp){
 for(var name in cp.ov){
  var p=cp.ov[name],im=p.im;
  im.count=p.n;im.visible=p.n>0;
  if(p.n>0&&im.computeBoundingSphere)im.computeBoundingSphere();
 }
}
function disposeChunkPools(cp){
 scene.remove(cp.group);
 for(var name in cp.meshes){
  var im=cp.meshes[name];
  if(im.dispose)im.dispose();
 }
}
/* emet une piece : entite (ex,ey) en px carte, angle a, piece locale
   (lx,lz) en unites (1 unite = 100 px), ly hauteur, echelles,
   rotations. Aucune allocation : maths en ligne, pas d'objet. */
function emit(name,ex,ey,baseH,a,lx,ly,lz,sx,sy,sz,rx,ry,rz,color){
 var p=poolOverride?poolOverride[name]:POOLS[name];
 if(!p||p.n>=p.cap)return;
 var ca=Math.cos(a),sa=Math.sin(a);
 var mx=ex+(lx*ca-lz*sa)*100,my=ey+(lx*sa+lz*ca)*100;
 dummy.position.set((mx-MAP_W/2)/100,baseH+ly,
  (my-MAP_H/2)/100*STRETCH);
 dummy.rotation.order="YXZ";
 dummy.rotation.set(rx||0,(ry||0)-a,rz||0);
 dummy.scale.set(sx,sy,sz*STRETCH);
 dummy.updateMatrix();
 p.im.setMatrixAt(p.n,dummy.matrix);
 if(color!=null)tmpColor.set(color);else tmpColor.setRGB(1,1,1);
 p.im.setColorAt(p.n,tmpColor);
 p.n++;
}
function clanColor(tag){
 if(typeof CLANS!=="undefined"&&CLANS[tag])return CLANS[tag].color;
 return "#8a7a5a";
}
function desat(hex,f){
 tmpColor.set(hex);
 var g=(tmpColor.r+tmpColor.g+tmpColor.b)/3;
 tmpColor.r=g+(tmpColor.r-g)*f;
 tmpColor.g=g+(tmpColor.g-g)*f;
 tmpColor.b=g+(tmpColor.b-g)*f;
 return tmpColor.getHex();
}


/* ---------- images peintes de Johan en billboards 3D ----------
   Chateaux (castle-1..4, skins, forteresse royale), heros
   principal et monture en tete de marche : ses vraies images
   detourees, posees dans la scene 3D. Textures en cache,
   sprites en pool : aucun chargement ni allocation par image. */
function paintedTex(src){
 var rec=texCache[src];
 if(rec){
  /* un echec de chargement (reseau) ne doit JAMAIS condamner le
     chateau peint aux blocs de repli : on reessaie toutes les 4 s */
  if(rec.failed&&!rec.tex&&performance.now()>rec.retryAt){
   rec.failed=false;loadPainted(src,rec);
  }
  return rec;
 }
 rec={tex:null,aspect:.75,failed:false,retryAt:0};
 texCache[src]=rec;
 loadPainted(src,rec);
 return rec;
}
function loadPainted(src,rec){
 try{
  new THREE.TextureLoader().load(src,function(t){
   t.colorSpace=THREE.SRGBColorSpace;
   t.anisotropy=Math.min(4,renderer?renderer.capabilities
    .getMaxAnisotropy():4);
   rec.tex=t;rec.failed=false;
   if(t.image&&t.image.width)
    rec.aspect=t.image.width/t.image.height;
   shadowDirty=true;
   entitiesDirty=true; /* le chateau peint remplace le repli tout de suite */
  },undefined,function(){
   rec.failed=true;rec.retryAt=performance.now()+4000;
  });
 }catch(e){rec.failed=true;rec.retryAt=performance.now()+4000}
}
function makePaintedSprite(order){
 var mat=new THREE.SpriteMaterial({transparent:true,depthWrite:false,
  alphaTest:.05});
 var sp=new THREE.Sprite(mat);
 sp.center.set(.5,0); /* ancre au sol */
 sp.renderOrder=order;
 sp.visible=false;
 scene.add(sp);
 return sp;
}
function buildCastleSprites(){
 for(var i=0;i<80;i++)castleSprites.push(makePaintedSprite(5));
 /* prechargement des 4 chateaux + forteresse : premiere
    ouverture du Monde deja belle, sans clignotement */
 ["assets/buildings/castle-1.png","assets/buildings/castle-2.png",
  "assets/buildings/castle-3.png","assets/buildings/castle-4.png",
  "assets/buildings/forteresse-royale.png"].forEach(paintedTex);
}
function castleBillboard(src,ex,ey,h,width){
 if(castleSpriteN>=castleSprites.length)return false;
 var rec=paintedTex(src);
 if(!rec.tex)return false; /* repli pierre/toits violets en attendant */
 var sp=castleSprites[castleSpriteN++];
 sp.material.map=rec.tex;
 sp.material.color.setHex(0xffffff);
 sp.material.opacity=rec.tex?1:0;
 sp.material.needsUpdate=true;
 sp.position.set((ex-MAP_W/2)/100,h-.04,
  (ey-MAP_H/2)/100*STRETCH);
 sp.scale.set(width,width/Math.max(.3,rec.aspect),1);
 sp.visible=!!rec.tex;
 return true;
}
function palmTree(ex,ey,h,a,lx,lz,s){
 emit("eTrunk",ex,ey,h,a,lx,.34*s,lz,.08*s,.7*s,.08*s,.16,0,.12);
 emit("eLeaf",ex,ey,h,a,lx+.1*s,.78*s,lz,.68*s,.3*s,.68*s,
  0,a,0,0x1f8a4c);
 emit("eLeaf",ex,ey,h,a,lx+.1*s,.94*s,lz,.46*s,.26*s,.46*s,
  0,a+1.2,0,0x2aa85e);
}

/* ---------- pieces du design tropical d'origine ---------------- */
function brazier(ex,ey,h,a,lx,lz,s){
 if(LOD>=3)return; /* vue strategique : pas de micro-detail */
 s=s||1;
 emit("eIron",ex,ey,h,a,lx,.16*s,lz,.1*s,.32*s,.1*s);
 emit("eIron",ex,ey,h,a,lx,.36*s,lz,.34*s,.12*s,.34*s);
 emit("eFlame",ex,ey,h,a,lx,.62*s,lz,.3*s,.55*s,.3*s);
 emit("eCore",ex,ey,h,a,lx,.48*s,lz,.16*s,.2*s,.16*s);
}
function banner(ex,ey,h,a,lx,ly,lz,color,s){
 s=s||1;
 emit("eWoodD",ex,ey,h,a,lx,ly,lz,.065*s,1.1*s,.065*s);
 emit("eGold",ex,ey,h,a,lx,ly+.58*s,lz,.11*s,.11*s,.11*s);
 emit("eBanner",ex,ey,h,a,lx+.17*s,ly+.32*s,lz,.34*s,.46*s,.03*s,
  0,0,0,color); /* couleur de clan pleine, design d'origine */
}
function palisade(ex,ey,h,a,radius,gapAngle,n,ht){
 if(LOD>=3)return; /* vue strategique : silhouette seulement */
 n=n||16;ht=ht||.52;
 for(var i=0;i<n;i++){
  var t=i/n*Math.PI*2;
  var d=Math.atan2(Math.sin(t-gapAngle),Math.cos(t-gapAngle));
  if(Math.abs(d)<.34)continue; /* ouverture d'entree */
  var lx=Math.cos(t)*radius,lz=Math.sin(t)*radius;
  emit("eSpike",ex,ey,h,a,lx,ht/2,lz,.13,ht,.13,
   Math.sin(t)*.06,0,-Math.cos(t)*.06);
 }
}
function house(ex,ey,h,a,lx,lz,w,d,ht,roofPool,wallPool){
 emit(wallPool||"eWood",ex,ey,h,a,lx,ht/2,lz,w,ht,d);
 emit(roofPool||"eRoofW",ex,ey,h,a,lx,ht,lz,w*1.14,ht*.72,d*1.18);
 emit("eWoodD",ex,ey,h,a,lx+w*.18,ht*.34,lz+d/2+.012,.2,ht*.62,.03);
 emit("eCore",ex,ey,h,a,lx-w*.24,ht*.55,lz+d/2+.015,.13,.15,.03);
}
function watchTower(ex,ey,h,a,lx,lz,r,ht,stonePool){
 emit(stonePool||"eTower",ex,ey,h,a,lx,ht/2,lz,r*2,ht,r*2);
 emit("eWoodD",ex,ey,h,a,lx,ht+.09,lz,r*2.35,.18,r*2.35);
 emit("eConeS",ex,ey,h,a,lx,ht+.18+r*.85,lz,r*2.25,r*1.7,r*2.25);
 emit("eGold",ex,ey,h,a,lx,ht+.18+r*1.82,lz,.1,.22,.1);
 emit("eCore",ex,ey,h,a,lx,ht*.72,lz+r*.92,.12,.17,.04);
}
function keep(ex,ey,h,a,s,roofPool){
 emit("eStone",ex,ey,h,a,0,.55*s,0,1.1*s,1.1*s,.95*s);
 emit("eStoneD",ex,ey,h,a,0,1.13*s,0,1.22*s,.12*s,1.05*s);
 /* grand toit violet pointu + faite dore, comme ses chateaux */
 emit(roofPool||"eRoofS",ex,ey,h,a,0,1.16*s,0,1.14*s,.85*s,1.02*s);
 emit("eGold",ex,ey,h,a,0,2.02*s,0,1.16*s,.07*s,.09*s);
 emit("eGold",ex,ey,h,a,-.55*s,2.1*s,0,.09*s,.24*s,.09*s);
 emit("eGold",ex,ey,h,a,.55*s,2.1*s,0,.09*s,.24*s,.09*s);
 emit("eWoodD",ex,ey,h,a,.14*s,.36*s,.49*s,.3*s,.72*s,.05*s);
 emit("eCore",ex,ey,h,a,-.3*s,.74*s,.49*s,.15*s,.22*s,.04*s);
 emit("eCore",ex,ey,h,a,.38*s,.74*s,.49*s,.15*s,.22*s,.04*s);
 emit("eCore",ex,ey,h,a,-.3*s,.34*s,.49*s,.13*s,.18*s,.04*s);
}
function fortress(ex,ey,h,a,s,color,opts){
 opts=opts||{};
 /* terrasse de pierre claire + liseré d'or : le chateau peint
    de Johan est pose dessus, lisible a tous les zooms */
 var src=opts.art||null;
 var w=opts.width||(2.9*s);
 /* socle de pierre sable discret sous le chateau peint d'origine,
    sans gros disque dore : on voit le chateau, pas la terrasse */
 emit("eDisc",ex,ey,h,a,0,.035*s,0,w*1.02,.07*s,w*1.02);
 var painted=src?castleBillboard(src,ex,ey,h+.05*s,w):false;
 if(!painted){
  /* repli temporaire dans le MEME design que ses anciens
     chateaux : pierre claire, toits violets pointus, dorures,
     fenetres chaudes — jamais des blocs gris */
  keep(ex,ey,h+.05*s,a,s*1.3);
  watchTower(ex,ey,h,a,-.88*s,-.45*s,.3*s,1.75*s);
  watchTower(ex,ey,h,a,.88*s,-.45*s,.3*s,1.75*s);
  watchTower(ex,ey,h,a,0,-.78*s,.34*s,2.15*s);
  house(ex,ey,h,a,-.62*s,.55*s,.55*s,.45*s,.46*s,"eRoofS","eStone");
  house(ex,ey,h,a,.64*s,.57*s,.5*s,.4*s,.42*s,"eRoofS","eStone");
 }
 /* bannieres de clan + braseros + palmiers, aux cotes du
    chateau peint (jamais par-dessus son image) */
 banner(ex,ey,h,a,-w*.6,1.05*s,w*.3,color,1.15*s);
 banner(ex,ey,h,a,w*.6,1.05*s,w*.3,color,1.15*s);
 brazier(ex,ey,h,a,-w*.36,w*.52,.95*s);
 brazier(ex,ey,h,a,w*.36,w*.52,.95*s);
 if(LOD<3){
  palmTree(ex,ey,h,a,-w*.64,-.35*s,.95*s);
  palmTree(ex,ey,h,a,w*.66,-.2*s,.85*s);
 }
 if(opts.big&&LOD<2){
  /* fontaine doree devant le chateau du joueur / royal */
  emit("eDisc",ex,ey,h,a,0,.1*s,1.32*s,.72*s,.2*s,.72*s,0,0,0,0xffc93c);
  emit("eCrystal",ex,ey,h,a,0,.42*s,1.32*s,.2*s,.5*s,.2*s);
 }
 if(opts.dome){
  /* LE DOME : bulle bleutee hexagonale par-dessus tout le
     chateau (diametre 1,55x sa largeur, hauteur au-dessus des
     fleches), anneau lumineux au sol, facettes en fil clair.
     Chateau lisible dessous, protection impossible a manquer. */
  /* taille raisonnable : diametre 1,3x le chateau, hauteur juste
     au-dessus des fleches (avant : 1,9x / 2,05x en oeuf filaire
     blanc geant qui cachait les chateaux et se chevauchait) */
  var dd=w*1.3,dh=w*1.48;
  emit("eDome",ex,ey,h,a,0,.02,0,dd,dh*2,dd);
  emit("eDomeRing",ex,ey,h,0,0,.06*s,0,dd,dd*STRETCH,1,-Math.PI/2,0,0);
 }
 emitters.push({x:ex,y:ey,h:h+1.5*s});
}
function gateModel(ex,ey,h,a,zone,color){
 var s=zone===3?1.12:.98;
 var accent=zone===3?"#b45cff":"#ffc93c"; /* violet royal / or */
 watchTower(ex,ey,h,a,-.78*s,0,.34*s,1.55*s);
 watchTower(ex,ey,h,a,.78*s,0,.34*s,1.55*s);
 emit("eStone",ex,ey,h,a,0,1.28*s,0,1.35*s,.42*s,.62*s);
 emit("eStoneD",ex,ey,h,a,0,1.56*s,0,1.5*s,.16*s,.72*s);
 for(var i=-2;i<=2;i++)
  emit("eStoneD",ex,ey,h,a,i*.3*s,1.78*s,0,.17*s,.3*s,.6*s);
 /* herse de fer sombre */
 for(var k=-3;k<=3;k++)
  emit("eIron",ex,ey,h,a,k*.13*s,.62*s,0,.055*s,1.2*s,.055*s);
 emit("eIron",ex,ey,h,a,0,.95*s,0,.92*s,.07*s,.07*s);
 emit("eIron",ex,ey,h,a,0,.35*s,0,.92*s,.07*s,.07*s);
 /* ailes de muraille + palissades pointues */
 emit("eStone",ex,ey,h,a,-1.55*s,.42*s,0,.95*s,.84*s,.4*s);
 emit("eStone",ex,ey,h,a,1.55*s,.42*s,0,.95*s,.84*s,.4*s);
 for(var j=0;j<5;j++){
  emit("eSpike",ex,ey,h,a,(-1.95+j*.2)*s,1.02*s,0,.12*s,.42*s,.12*s);
  emit("eSpike",ex,ey,h,a,(1.15+j*.2)*s,1.02*s,0,.12*s,.42*s,.12*s);
 }
 brazier(ex,ey,h,a,-.52*s,.55*s,1.05*s);
 brazier(ex,ey,h,a,.52*s,.55*s,1.05*s);
 banner(ex,ey,h,a,-.78*s,2.35*s,0,accent,1.1*s);
 banner(ex,ey,h,a,.78*s,2.35*s,0,color||accent,1.1*s);
 emitters.push({x:ex,y:ey,h:h+1.9*s});
}
function village(ex,ey,h,a,s,color){
 palisade(ex,ey,h,a,.92*s,Math.PI/2,15,.46*s);
 house(ex,ey,h,a,-.38*s,-.25*s,.62*s,.5*s,.5*s,"eRoofW","eWood");
 house(ex,ey,h,a,.42*s,-.32*s,.54*s,.44*s,.44*s,"eRoofW","eWoodD");
 house(ex,ey,h,a,.05*s,.38*s,.5*s,.42*s,.4*s,"eRoofS","eWood");
 watchTower(ex,ey,h,a,-.72*s,.45*s,.17*s,.95*s,"eTowerD");
 brazier(ex,ey,h,a,.55*s,.55*s,.85*s);
 banner(ex,ey,h,a,0,1.15*s,-.1*s,color,.95*s);
 emitters.push({x:ex,y:ey,h:h+.95*s});
}
function temple(ex,ey,h,a,s,color){
 emit("eStoneD",ex,ey,h,a,0,.1*s,0,1.5*s,.2*s,1.15*s);
 emit("eStone",ex,ey,h,a,0,.28*s,0,1.28*s,.18*s,.98*s);
 for(var i=-2;i<=2;i++){
  emit("eTower",ex,ey,h,a,i*.3*s,.78*s,.42*s,.15*s,.85*s,.15*s);
  emit("eTower",ex,ey,h,a,i*.3*s,.78*s,-.42*s,.15*s,.85*s,.15*s);
 }
 emit("eStone",ex,ey,h,a,0,1.28*s,0,1.45*s,.16*s,1.05*s);
 emit("eRoofS",ex,ey,h,a,0,1.36*s,0,1.4*s,.5*s,1.02*s);
 emit("eGold",ex,ey,h,a,0,1.62*s,.0,1.46*s,.07*s,1.08*s);
 emit("eGold",ex,ey,h,a,0,1.95*s,0,.1*s,.3*s,.1*s);
 brazier(ex,ey,h,a,-.62*s,.62*s,1*s);
 brazier(ex,ey,h,a,.62*s,.62*s,1*s);
 banner(ex,ey,h,a,0,1.6*s,0,color,.9*s);
}
function mineModel(ex,ey,h,a,s,color,crystal){
 emit("eRock",ex,ey,h,a,-.3*s,.42*s,-.2*s,1.15*s,1*s,.95*s,
  .2,a,.15,0x8b8f93);
 emit("eRock",ex,ey,h,a,.45*s,.3*s,.25*s,.8*s,.68*s,.7*s,
  -.15,a*2,.3,0x767a7e);
 emit("eWoodD",ex,ey,h,a,-.42*s,.42*s,.48*s,.1*s,.84*s,.1*s);
 emit("eWoodD",ex,ey,h,a,.42*s,.42*s,.48*s,.1*s,.84*s,.1*s);
 emit("eWoodD",ex,ey,h,a,0,.88*s,.48*s,.95*s,.1*s,.12*s);
 emit("eIron",ex,ey,h,a,0,.3*s,.5*s,.55*s,.6*s,.04*s);
 if(crystal)for(var i=0;i<4;i++)
  emit("eCrystal",ex,ey,h,a,(-.5+i*.3)*s,.32*s,(.55+(i%2)*.18)*s,
   .2*s,.62*s,.2*s,(hash(i,ex)-.5)*.5,0,(hash(ey,i)-.5)*.5);
 else for(var j=0;j<5;j++)
  emit("eGold",ex,ey,h,a,(-.55+j*.26)*s,.1*s,.62*s,.13*s,.09*s,.13*s,
   0,hash(j,ex)*3,0);
 brazier(ex,ey,h,a,.72*s,.6*s,.8*s);
 banner(ex,ey,h,a,-.72*s,1*s,.3*s,color,.85*s);
}
function beast(ex,ey,h,a,s,tier,kind){
 var KIND_COL={crab:0xc4502e,spider:0x5a3a7a,snake:0x3e8a3a,
  tiger:0xd9822e,panther:0x3a3444,scorpion:0x8a5a2e,
  gorilla:0x4a3a30,croc:0x4a7a3a,boar:0x7a5c3e,parrot:0x2ea86a,
  golem:0x7a6a8a,kraken:0x2e8a9a,octopus:0xb04a8a,jelly:0x7ab8e8,
  shark:0x6a8aa8};
 var dark=KIND_COL[kind]||(tier>=2?0x6b5138:tier===1?0x7a5c3e:0x86684a);
 emit("eBeast",ex,ey,h,a,0,.42*s,0,1.05*s,.72*s,.58*s,0,0,0,dark);
 emit("eBeast",ex,ey,h,a,.58*s,.58*s,0,.52*s,.5*s,.46*s,0,0,-.2,dark);
 emit("eBone",ex,ey,h,a,.62*s,.92*s,-.2*s,.13*s,.5*s,.13*s,.5,0,-.5);
 emit("eBone",ex,ey,h,a,.62*s,.92*s,.2*s,.13*s,.5*s,.13*s,-.5,0,-.5);
 emit("eCore",ex,ey,h,a,.82*s,.62*s,-.13*s,.07*s,.07*s,.07*s);
 emit("eCore",ex,ey,h,a,.82*s,.62*s,.13*s,.07*s,.07*s,.07*s);
 for(var i=0;i<4;i++)
  emit("eBeast",ex,ey,h,a,(i<2?.34:-.34)*s,.18*s,(i%2?.2:-.2)*s,
   .16*s,.38*s,.16*s,0,0,0,dark);
 for(var k=0;k<4;k++)
  emit("eBone",ex,ey,h,a,(.3-k*.24)*s,.82*s,0,.1*s,.34*s,.1*s,0,0,.35);
 emit("eBeast",ex,ey,h,a,-.62*s,.5*s,0,.5*s,.14*s,.14*s,0,0,.7,dark);
 if(tier>=1)brazier(ex,ey,h,a,-.75*s,.7*s,.9*s);
 if(tier>=2){
  /* BOSS du Monde impossible a manquer : couronne doree + anneau
     rouge au sol, en plus de sa grande taille */
  emit("eDisc",ex,ey,h,a,0,.03*s,0,2.5*s,.06*s,2.5*s,0,0,0,0xff3b30);
  emit("eGold",ex,ey,h,a,.58*s,1.02*s,0,.5*s,.16*s,.5*s);
  for(var ci=-1;ci<=1;ci++)
   emit("eGold",ex,ey,h,a,.58*s+ci*.18*s,1.24*s,ci*.12*s,.1*s,.3*s,.1*s);
 }
}
function campModel(ex,ey,h,a,s,color,pirate){
 palisade(ex,ey,h,a,.88*s,Math.PI/2,14,.5*s);
 emit("eTent",ex,ey,h,a,-.35*s,0,-.2*s,.72*s,.62*s,.62*s);
 emit("eTent",ex,ey,h,a,.42*s,0,-.3*s,.6*s,.52*s,.54*s,0,.5,0);
 emit("eTent",ex,ey,h,a,.1*s,0,.42*s,.55*s,.46*s,.5*s,0,-.4,0);
 brazier(ex,ey,h,a,0,.05*s,1.15*s);
 if(pirate){
  emit("eWoodD",ex,ey,h,a,-.65*s,.95*s,.35*s,.07*s,1.9*s,.07*s);
  emit("eBanner",ex,ey,h,a,-.45*s,1.62*s,.35*s,.42*s,.3*s,.03*s,
   0,0,0,0x2a2726);
 }
 banner(ex,ey,h,a,.65*s,1.05*s,.3*s,color,.9*s);
 emitters.push({x:ex,y:ey,h:h+.8*s});
}
function resModel(ex,ey,h,a,s,cur){
 if(cur==="wood"){
  for(var i=0;i<6;i++){
   var lx=(hash(i,ex)-.5)*1.3*s,lz=(hash(ey,i)-.5)*1.1*s;
   var th=(1.15+hash(i*3,ey)*.7)*s;
   emit("eTrunk",ex,ey,h,a,lx,th*.22,lz,.13*s,th*.45,.13*s);
   emit("eLeaf",ex,ey,h,a,lx,th*.62,lz,.62*s,th*.85,.62*s,
    0,hash(i,ey)*3,0,0x1f8a4c);
   emit("eLeaf",ex,ey,h,a,lx,th*.92,lz,.42*s,th*.6,.42*s,
    0,hash(ey,i)*3,0,0x2aa85e);
  }
  return;
 }
 if(cur==="food"){
  emit("eField",ex,ey,h,a,0,.05*s,0,1.5*s,.1*s,1.15*s);
  for(var r=0;r<5;r++)
   emit("eField",ex,ey,h,a,0,.13*s,(-.44+r*.22)*s,1.42*s,.08*s,.1*s);
  house(ex,ey,h,a,-.85*s,-.55*s,.5*s,.42*s,.42*s,"eRoofW","eWoodD");
  return;
 }
 if(cur==="stone"||cur==="iron"){
  for(var k=0;k<6;k++)
   emit("eRock",ex,ey,h,a,(hash(k,ex)-.5)*1.3*s,.3*s,
    (hash(ey,k)-.5)*1.05*s,(.55+hash(k,ey)*.5)*s,
    (.5+hash(ex,k)*.55)*s,(.55+hash(k*2,ex)*.4)*s,
    hash(k,1)*.6,hash(k,2)*3,hash(k,3)*.6,
    cur==="iron"?0xa87a4a:0xcbb28f);
  if(cur==="iron")for(var j=0;j<4;j++)
   emit("eGold",ex,ey,h,a,(hash(j,ey)-.5)*s,.55*s,(hash(ex,j)-.5)*s,
    .1*s,.08*s,.1*s,0,j,0);
  return;
 }
 if(cur==="energy"){
  emit("eStoneD",ex,ey,h,a,0,.12*s,0,1.05*s,.24*s,1.05*s);
  emit("eStone",ex,ey,h,a,0,.85*s,0,.34*s,1.35*s,.34*s,0,.4,0);
  emit("eCrystal",ex,ey,h,a,0,1.72*s,0,.3*s,.62*s,.3*s);
  brazier(ex,ey,h,a,-.62*s,.5*s,.8*s);
  brazier(ex,ey,h,a,.62*s,.5*s,.8*s);
  return;
 }
 mineModel(ex,ey,h,a,s,"#8a7a5a",cur==="gems");
}

/* ---------- terrain en chunks 32x32 tuiles, mis en cache -------
   Chaque chunk est pre-calcule une fois (geometrie basse
   immediate, haute en file d'attente) puis simplement affiche
   ou masque selon le rectangle visible + 2 tuiles. Le sol
   n'est jamais redessine ni recalcule pendant un glissement. */
var TERRAIN_COLORS=null;
function terrainColorAt(mx,my,h,d,tmp){
 var C=TERRAIN_COLORS;
 var n=fbm(mx/2600+5,my/2600+9),n2=fbm(mx/900+21,my/900+4);
 if(h<-0.55)tmp.copy(C.bed);
 else if(d<1.4)tmp.copy(C.shore).lerp(C.wet,n*.5);
 else{
  tmp.copy(C.olive).lerp(C.olive2,n);
  if(n2>.58)tmp.lerp(C.wet,smooth(.58,.78,n2)*.75);
  if(n2<.36)tmp.lerp(C.dry,smooth(.36,.2,n2)*.5);
  if(h>.62)tmp.lerp(C.granite,smooth(.62,1.25,h)*.8);
 }
 var v=.88+n2*.24;
 tmp.r*=v;tmp.g*=v;tmp.b*=v;
 return tmp;
}
function terrainGeo(cx,cy,seg){
 var x0=cx*CHUNK,y0=cy*CHUNK;
 var w=Math.min(CHUNK,MAP_W-x0),h=Math.min(CHUNK,MAP_H-y0);
 var nv=(seg+1)*(seg+1);
 var pos=new Float32Array(nv*3),col=new Float32Array(nv*3),
  uv=new Float32Array(nv*2);
 var tmp=new THREE.Color(),vi=0;
 for(var iy=0;iy<=seg;iy++)for(var ix=0;ix<=seg;ix++){
  var mx=x0+ix/seg*w,my=y0+iy/seg*h;
  var hh=heightAt(mx,my);
  pos[vi*3]=(mx-MAP_W/2)/100;
  pos[vi*3+1]=hh;
  pos[vi*3+2]=(my-MAP_H/2)/100*STRETCH;
  terrainColorAt(mx,my,hh,landDistAt(mx,my),tmp);
  col[vi*3]=tmp.r;col[vi*3+1]=tmp.g;col[vi*3+2]=tmp.b;
  uv[vi*2]=mx/MAP_W*170;uv[vi*2+1]=my/MAP_H*106;
  vi++;
 }
 var idx=new Uint32Array(seg*seg*6),ii=0;
 for(var jy=0;jy<seg;jy++)for(var jx=0;jx<seg;jx++){
  var a=jy*(seg+1)+jx,b=a+1,c=a+seg+1,d2=c+1;
  idx[ii++]=a;idx[ii++]=c;idx[ii++]=b;
  idx[ii++]=b;idx[ii++]=c;idx[ii++]=d2;
 }
 var geo=new THREE.BufferGeometry();
 geo.setAttribute("position",new THREE.BufferAttribute(pos,3));
 geo.setAttribute("color",new THREE.BufferAttribute(col,3));
 geo.setAttribute("uv",new THREE.BufferAttribute(uv,2));
 geo.setIndex(new THREE.BufferAttribute(idx,1));
 geo.computeVertexNormals();
 geo.computeBoundingSphere();
 return geo;
}
function buildTerrainAssets(){
 TERRAIN_COLORS={
  olive:new THREE.Color(0x3f8f3c),olive2:new THREE.Color(0x2c6e30),
  wet:new THREE.Color(0xa39054),granite:new THREE.Color(0xb09a72),
  shore:new THREE.Color(0xeed9a0),bed:new THREE.Color(0x1b7f96),
  dry:new THREE.Color(0x93a856)};
 var detail=noiseTex("#c9cfa4",["#a8b57e","#ddd8b8","#8a9a5e",
  "#c2bc98"],[1,1],11);
 detail.colorSpace=THREE.SRGBColorSpace;
 var nrm=normalTex([1,1],8,2.6);
 terrainMat=new THREE.MeshStandardMaterial({map:detail,
  normalMap:nrm,normalScale:new THREE.Vector2(.55,.55),
  roughnessMap:detail,roughness:1,metalness:0,vertexColors:true});
 terrainMatLite=new THREE.MeshLambertMaterial({map:detail,
  vertexColors:true});
 /* eau profonde bleu-acier : un seul plan redimensionne au
    rectangle visible, jamais plus grand que l'ecran + marge */
 waterNorm=normalTex([40,28],23,1.6);
 waterMat=new THREE.MeshStandardMaterial({color:0x14a8c0,
  normalMap:waterNorm,normalScale:new THREE.Vector2(.7,.7),
  roughness:.14,metalness:.2,transparent:true,opacity:.93});
 waterMatLite=new THREE.MeshLambertMaterial({color:0x14a8c0,
  transparent:true,opacity:.94});
 water=new THREE.Mesh(new THREE.PlaneGeometry(1,1),
  quality>=3?waterMatLite:waterMat);
 water.rotation.x=-Math.PI/2;
 water.position.y=-0.38;
 water.receiveShadow=true;
 water.frustumCulled=false;
 scene.add(water);
}
function terrainChunk(cx,cy){
 var k=cy*CHX+cx,rec=terrainChunks[k];
 if(rec)return rec;
 /* basse resolution immediate (225 sommets, < 1 ms) : le chunk
    est visible tout de suite, la haute arrive par la file */
 var lo=terrainGeo(cx,cy,14);
 var mesh=new THREE.Mesh(lo,quality>=3?terrainMatLite:terrainMat);
 mesh.receiveShadow=true;
 mesh.visible=false;
 scene.add(mesh);
 rec={cx:cx,cy:cy,mesh:mesh,lo:lo,hi:null};
 terrainChunks[k]=rec;
 return rec;
}
function buildTerrainHi(cx,cy){
 var rec=terrainChunk(cx,cy);
 if(rec.hi)return;
 /* tessellation bornee : la construction d'un chunk doit tenir
    dans une image sur telephone (prefetch + file font le reste) */
 rec.hi=terrainGeo(cx,cy,isMobile()?28:40);
 applyChunkVisibility();
}
/* muraille de pierre reliant les portes, decoupee en chunks une
   seule fois : seuls les chunks visibles sont dessines, les
   creneaux et flammes (micro-details) disparaissent en vue
   strategique. Sans trou, sauf aux portes. */
function buildWalls(){
 if(typeof WGATES==="undefined")return;
 var byChunk={};
 function wallCp(x,y){
  var cx=clamp(Math.floor(x/CHUNK),0,CHX-1),
   cy=clamp(Math.floor(y/CHUNK),0,CHY-1);
  var k=cy*CHX+cx;
  if(!byChunk[k]){
   byChunk[k]=chunkPools([
    ["wStone",GEOS.box,MATS.wall,180],
    ["wCrenel",GEOS.box,MATS.wallDark,180],
    ["wTower",GEOS.cyl,MATS.stoneDark,28],
    ["wCone",GEOS.cone,MATS.roofSlate,28],
    ["wFlame",GEOS.cone6,MATS.flame,28,false]]);
   byChunk[k].cx=cx;byChunk[k].cy=cy;
  }
  return byChunk[k];
 }
 [ZONE2_R,ZONE3_R].forEach(function(r,zi){
  var zone=zi===0?2:3;
  var steps=zone===2?420:280;
  for(var i=0;i<steps;i++){
   var t=i/steps*Math.PI*2;
   var x=MAP_W/2+Math.cos(t)*r*MAP_W/2;
   var y=MAP_H/2+Math.sin(t)*r*MAP_H/2;
   var nearGate=false;
   for(var g=0;g<WGATES.length;g++){
    if(WGATES[g].zone!==zone)continue;
    if(Math.hypot(WGATES[g].x-x,WGATES[g].y-y)<330){nearGate=true;break}
   }
   if(nearGate)continue;
   var tx=-Math.sin(t)*MAP_W/2,ty=Math.cos(t)*MAP_H/2;
   var a=Math.atan2(ty,tx);
   var segLen=Math.hypot(tx,ty)/steps*2*Math.PI/100;
   var h=Math.max(heightAt(x,y),-0.1);
   var wallH=zone===3?1.02:.88;
   poolOverride=wallCp(x,y).ov;
   emit("wStone",x,y,h,a,0,wallH/2,0,segLen*1.04,wallH,.42);
   emit("wCrenel",x,y,h,a,(i%2?-.26:.26)*segLen,wallH+.13,-.13,
    segLen*.4,.26,.15);
   if(i%(zone===2?18:16)===0){
    emit("wTower",x,y,h,a,0,.78,0,.72,1.56,.72);
    emit("wCone",x,y,h,a,0,1.95,0,.95,.85,.95);
    if(i%(zone===2?36:32)===0)
     emit("wFlame",x,y,h,a,0,1.72,.42,.26,.5,.26);
   }
  }
 });
 poolOverride=null;
 for(var k in byChunk){
  finishChunkPools(byChunk[k]);
  wallChunks[k]=byChunk[k];
 }
}
/* ---------- nature par chunk : coniferes, rochers, herbe ---------- */
/* ---------- index spatial : buckets par chunk + grille entites --
   Les entites sont rangees par chunk une fois (rafraichi toutes
   les 2 s pour l'etat) : reconstruire la vue ne parcourt que
   les buckets des chunks visibles, jamais toute la carte. */
var entityPts=[],entGrid={},buckets={},dynEls=[],dynAt=0;
function chunkKeyOf(x,y){
 var cx=clamp(Math.floor(x/CHUNK),0,CHX-1);
 var cy=clamp(Math.floor(y/CHUNK),0,CHY-1);
 return cy*CHX+cx;
}
function collectEntityPts(){
 entityPts.length=0;entGrid={};buckets={};
 function bucketFor(x,y){
  var k=chunkKeyOf(x,y);
  return buckets[k]||(buckets[k]={players:[],builds:[],res:[],
   gates:[],mobs:[],dyn:[]});
 }
 function addPt(x,y){
  var pt={x:x,y:y};entityPts.push(pt);
  var k=Math.floor(x/600)+":"+Math.floor(y/600);
  (entGrid[k]||(entGrid[k]=[])).push(pt);
 }
 function addList(list,kind){
  if(!list)return;
  for(var i=0;i<list.length;i++){
   var o=list[i];
   addPt(o.x,o.y);
   bucketFor(o.x,o.y)[kind].push(o);
  }
 }
 if(typeof WPLAYERS!=="undefined")addList(WPLAYERS,"players");
 if(typeof ME!=="undefined"){
  addPt(ME.x,ME.y);bucketFor(ME.x,ME.y).players.push(ME);
 }
 if(typeof WBUILDS!=="undefined")addList(WBUILDS,"builds");
 if(typeof WRES!=="undefined")addList(WRES,"res");
 if(typeof WGATES!=="undefined")addList(WGATES,"gates");
 if(typeof WMOBS!=="undefined")addList(WMOBS,"mobs");
 addPt(MAP_W/2,MAP_H/2);
 /* entites dynamiques lues dans le DOM (camps, drapeaux,
    sanctuaires, tresors, caravane, batiments de clan, portails,
    parcelles) : liste mise en cache, relue toutes les 2,5 s,
    positions relues a chaque reconstruction (caravane). */
 var now=performance.now();
 if(now-dynAt>2500||!dynEls.length){
  dynAt=now;
  dynEls=Array.prototype.slice.call(document.querySelectorAll(
   "#worldCamps>button,#worldClanBuilds>button,#worldFlags>button,"+
   "#worldShrines>button,#worldTreasure>button,#worldExplore>button,"+
   "#worldCaravan>button,#worldTp>button,#worldParcelBuilds>button"));
 }
 for(var i=0;i<dynEls.length;i++){
  var el=dynEls[i];
  if(!el.isConnected)continue;
  var x=parseFloat(el.style.left),y=parseFloat(el.style.top);
  if(isNaN(x)||isNaN(y))continue;
  addPt(x,y);
  bucketFor(x,y).dyn.push(el);
 }
}
function clearOfEntities(x,y,minD){
 var gx=Math.floor(x/600),gy=Math.floor(y/600),md2=minD*minD;
 for(var ax=gx-1;ax<=gx+1;ax++)for(var ay=gy-1;ay<=gy+1;ay++){
  var cell=entGrid[ax+":"+ay];if(!cell)continue;
  for(var i=0;i<cell.length;i++){
   var dx=cell[i].x-x,dy=cell[i].y-y;
   if(dx*dx+dy*dy<md2)return false;
  }
 }
 return true;
}
function nearWall(x,y){
 if(typeof zoneDist!=="function")return false;
 var d=zoneDist(x,y);
 return Math.abs(d-ZONE2_R)<.014||Math.abs(d-ZONE3_R)<.014;
}
/* ---------- nature par chunk et par bande LOD, en cache --------
   Coniferes sombres elances, rochers de granit, herbe olive.
   Deterministe (hash de cellule) : un chunk construit une fois
   est reaffiche tel quel a chaque retour, sans recalcul.
   Bande 2 (loin) : arbres simplifies, ni herbe ni cailloux fins.
   Bande 3 (strategique) : nature entierement masquee. */
var NATURE_STEP=[290,400,620],NATURE_SEM=[1,1.55,2.1];
function natureKey(cx,cy,band){
 return cx+","+cy+","+band+","+(quality>=2?1:0);
}
function buildNatureChunk(cx,cy,band){
 var key=natureKey(cx,cy,band);
 if(natureCache[key])return natureCache[key];
 var cp=chunkPools([
  ["tTrunk",GEOS.cyl,MATS.trunk,560],
  ["tLeaf",GEOS.cone,MATS.leaf,1700],
  ["nRock",GEOS.rock,MATS.rock,240],
  ["nGrass",GEOS.cone6,MATS.leaf,360,false]]);
 cp.cx=cx;cp.cy=cy;cp.band=band;cp.qf=quality>=2?1:0;
 cp.lastUse=++natureClock;
 poolOverride=cp.ov;
 var step=NATURE_STEP[band],sem=NATURE_SEM[band];
 var density=quality>=3?.12:quality>=2?.28:1;
 var x0=cx*CHUNK,x1=Math.min(MAP_W,x0+CHUNK);
 var y0=cy*CHUNK,y1=Math.min(MAP_H,y0+CHUNK);
 for(var gx=Math.floor(x0/step);gx*step<x1;gx++)
 for(var gy=Math.floor(y0/step);gy*step<y1;gy++){
  var hsh=hash(gx*3+11,gy*5+7);
  var x=(gx+.15+.7*hash(gy,gx))*step;
  var y=(gy+.15+.7*hash(gx+9,gy+3))*step;
  if(x<x0||x>=x1||y<y0||y>=y1)continue;
  if(x<250||y<250||x>MAP_W-250||y>MAP_H-250)continue;
  var d=landDistAt(x,y);
  var forest=fbm(x/4300+41,y/4300+27);
  if(d>1.6&&forest>.44&&hsh<.86*density&&
     clearOfEntities(x,y,300)&&!nearWall(x,y)){
   var th=(1.55+hsh*1.05)*sem;
   var baseH=heightAt(x,y);
   var tone=[0x1f8a4c,0x27985a,0x1c7d55,0x35a862][(hsh*4)|0];
   /* palmier : tronc fin incline, couronne large et plate */
   emit("tTrunk",x,y,baseH,0,0,th*.26,0,.11*sem,th*.55,.11*sem,
    .12,0,.09);
   emit("tLeaf",x,y,baseH,0,.1*sem,th*.6,0,.88*sem,th*.34,.88*sem,
    0,hsh*6.28,0,tone);
   emit("tLeaf",x,y,baseH,0,.1*sem,th*.76,0,.72*sem,th*.3,.72*sem,
    0,hsh*9.4,0,tone);
   if(band<2)
    emit("tLeaf",x,y,baseH,0,.1*sem,th*.9,0,.42*sem,th*.26,.42*sem,
     0,hsh*4.2,0,tone);
   if(hsh>.72&&band<2){
    var x2=x+150,y2=y+90;
    if(isLand(x2,y2)){
     var th2=th*.55,bh2=heightAt(x2,y2);
     emit("tTrunk",x2,y2,bh2,0,0,th2*.2,0,.1*sem,th2*.42,.1*sem);
     emit("tLeaf",x2,y2,bh2,0,0,th2*.66,0,.5*sem,th2*.85,.5*sem,
      0,hsh*7,0,tone);
    }
   }
  }else if(d>0.4&&hsh>.9&&clearOfEntities(x,y,260)){
   var rs=(.42+hsh*.55)*sem;
   var cliff=d<2.2?1.5:1;
   emit("nRock",x,y,heightAt(x,y),0,0,rs*.32*cliff,0,
    rs*1.25,rs*.85*cliff,rs,
    hash(gx,gy)*.7,hsh*6.28,hash(gy,gx)*.6,
    [0x9a8a72,0xa89880,0x8a7a64][(hsh*3)|0]);
   if(hsh>.96&&band<2)
    emit("nRock",x+180,y+120,heightAt(x+180,y+120),0,0,rs*.2,0,
     rs*.7,rs*.55,rs*.6,.4,hsh*9,.3,0x8a7a64);
  }else if(band<2&&quality<2&&d>1.2&&hsh>.62&&hsh<.78&&
     clearOfEntities(x,y,220)&&!nearWall(x,y)){
   emit("nGrass",x,y,heightAt(x,y),0,0,.14*sem,0,.42*sem,.3*sem,
    .42*sem,0,hsh*6.28,0,hsh>.7?0x35a862:0x27985a);
  }
 }
 poolOverride=null;
 finishChunkPools(cp);
 natureCache[key]=cp;
 applyChunkVisibility();
 return cp;
}
/* ---------- file de construction + visibilite des chunks -------
   Au plus UNE construction lourde par image (terrain haute
   resolution ou nature d'un chunk) : jamais de pic pendant le
   glissement. L'anneau voisin est pre-construit en arriere-plan
   pour que l'entree dans un nouveau chunk soit deja prete. */
function queueBuild(kind,cx,cy,band,front){
 if(cx<0||cy<0||cx>=CHX||cy>=CHY)return;
 var k=kind+cx+","+cy+","+band+","+(quality>=2?1:0);
 if(queued[k])return;
 queued[k]=1;
 var it={kind:kind,cx:cx,cy:cy,band:band,key:k};
 if(front)buildQueue.unshift(it);else buildQueue.push(it);
}
function processBuildQueue(){
 if(!buildQueue.length)return;
 var it=buildQueue.shift();
 delete queued[it.key];
 if(it.kind==="terrain")buildTerrainHi(it.cx,it.cy);
 else buildNatureChunk(it.cx,it.cy,it.band);
}
function chunkInView(cx,cy){
 return cx>=viewCx0&&cx<=viewCx1&&cy>=viewCy0&&cy<=viewCy1;
}
function applyChunkVisibility(){
 var k,rec;
 for(k in terrainChunks){
  rec=terrainChunks[k];
  var vis=chunkInView(rec.cx,rec.cy);
  rec.mesh.visible=vis;
  if(vis){
   var geo=(LOD>=3||!rec.hi)?rec.lo:rec.hi;
   if(rec.mesh.geometry!==geo)rec.mesh.geometry=geo;
   var mat=quality>=3?terrainMatLite:terrainMat;
   if(rec.mesh.material!==mat)rec.mesh.material=mat;
  }
 }
 for(k in wallChunks){
  rec=wallChunks[k];
  rec.group.visible=chunkInView(rec.cx,rec.cy);
  if(rec.group.visible){
   /* creneaux + flammes : micro-details, hors vue strategique */
   var micro=LOD<3;
   if(rec.meshes.wCrenel.count>0)rec.meshes.wCrenel.visible=micro;
   if(rec.meshes.wFlame.count>0)rec.meshes.wFlame.visible=micro;
  }
 }
 for(k in natureCache){
  rec=natureCache[k];
  var show=LOD<3&&rec.band===LOD&&rec.qf===(quality>=2?1:0)&&
   chunkInView(rec.cx,rec.cy);
  rec.group.visible=show;
  if(show)rec.lastUse=++natureClock;
 }
}
function evictNatureCache(){
 var keys=Object.keys(natureCache);
 if(keys.length<=30)return;
 keys.sort(function(a,b){
  return natureCache[a].lastUse-natureCache[b].lastUse});
 for(var i=0;i<keys.length-30;i++){
  var rec=natureCache[keys[i]];
  if(rec.group.visible)continue;
  disposeChunkPools(rec);
  delete natureCache[keys[i]];
 }
}
function syncChunks(){
 var cx,cy;
 for(cy=viewCy0;cy<=viewCy1;cy++)for(cx=viewCx0;cx<=viewCx1;cx++){
  var rec=terrainChunk(cx,cy); /* basse resolution immediate */
  if(LOD<3){
   if(quality<3&&!rec.hi)queueBuild("terrain",cx,cy,0,true);
   /* nature meme en qualite minimale, mais tres eparse :
      la carte ne doit jamais etre un gazon vide */
   if(!natureCache[natureKey(cx,cy,LOD)])
    queueBuild("nature",cx,cy,LOD,true);
  }
 }
 /* prefetch de l'anneau voisin, en arriere-plan */
 if(LOD<3){
  for(cy=viewCy0-1;cy<=viewCy1+1;cy++)
  for(cx=viewCx0-1;cx<=viewCx1+1;cx++){
   if(chunkInView(cx,cy))continue;
   if(cx<0||cy<0||cx>=CHX||cy>=CHY)continue;
   var r2=terrainChunks[cy*CHX+cx];
   if(!r2||!r2.hi)queueBuild("terrain",cx,cy,0,false);
   if(quality<3&&!natureCache[natureKey(cx,cy,LOD)])
    queueBuild("nature",cx,cy,LOD,false);
  }
 }
 applyChunkVisibility();
 evictNatureCache();
 shadowDirty=true;
}

/* ---------- entites : forteresses 3D sous les etiquettes DOM ----- */
/* test exact contre le rectangle visible + marge 2 tuiles */
function inView(x,y){
 return x>=vx0&&x<=vx1&&y>=vy0&&y<=vy1;
}
function eachVisible(kind,fn){
 for(var cy=viewCy0;cy<=viewCy1;cy++)
 for(var cx=viewCx0;cx<=viewCx1;cx++){
  var b=buckets[cy*CHX+cx];
  if(!b)continue;
  var arr=b[kind];
  for(var i=0;i<arr.length;i++)fn(arr[i]);
 }
}
function rebuildEntities(){
 resetPools(ENTITY_POOLS);
 emitters.length=0;
 castleSpriteN=0;
 function angleFor(id){return (hashStr(id)-.5)*.9}
 eachVisible("players",function(p){
   if(!inView(p.x,p.y))return;
   var s=p.me?1.12:.92+Math.min(.3,(p.lvl||1)*.018);
   var dome=false;
   try{dome=typeof playerShielded==="function"&&playerShielded(p)}
   catch(e){}
   /* son chateau peint : le tien avec ton skin, les autres
      selon leur niveau (castle-1..4 du design d'origine) */
   var art=null,width=null;
   try{
    if(p.me&&typeof ownCastleArt==="function"){
     art=ownCastleArt();
     /* anciens chateaux peints, en grand et lisibles (Johan) */
     width=(192+(typeof S!=="undefined"?(S.castle||1):1)*7)/100*1.62;
    }else if(typeof castleArtFor==="function"){
     art=castleArtFor(p.lvl||1);
     width=(128+(p.lvl||1)*7)/100*1.58;
    }
   }catch(e){}
   fortress(p.x,p.y,Math.max(heightAt(p.x,p.y),0),
    angleFor(p.id),s,clanColor(p.clan),
    {big:p.me,dome:dome,art:art,width:width});
 });
 eachVisible("builds",function(b){
  if(!inView(b.x,b.y))return;
  var h=Math.max(heightAt(b.x,b.y),b.boss?-0.35:0);
  var a=angleFor(b.id),s=.95+Math.min(.35,b.lvl*.03);
  var col=b.owner?clanColor(b.owner):"#8a7a5a";
  if(b.boss){
   for(var i=0;i<6;i++){
    var t=i/6*Math.PI*2;
    emit("eBeast",b.x,b.y,h,a,Math.cos(t)*.8*s,.55*s,Math.sin(t)*.8*s,
     .3*s,1.5*s,.3*s,Math.sin(t)*.55,0,-Math.cos(t)*.55,0x7b2fbf);
   }
   emit("eRock",b.x,b.y,h,a,0,.3*s,0,1.2*s,.8*s,1*s,.2,a,.1,0xcbb28f);
   brazier(b.x,b.y,h,a,0,1.15*s,1.1*s);
  }else if(b.type==="Fort"){
   var bart=null;
   try{if(typeof castleArtFor==="function")bart=castleArtFor(b.lvl||1)}
   catch(e){}
   fortress(b.x,b.y,h,a,s,col,{big:b.lvl>=8,art:bart,width:2.7*s});
  }
  else if(b.type==="Temple")temple(b.x,b.y,h,a,s,col);
  else if(b.type==="Mine")mineModel(b.x,b.y,h,a,s,col,false);
  else if(b.type==="Tour de guet"){
   watchTower(b.x,b.y,h,a,0,0,.34*s,1.9*s);
   palisade(b.x,b.y,h,a,.75*s,Math.PI/2,12,.5*s);
   brazier(b.x,b.y,h,a,.55*s,.55*s,.9*s);
   banner(b.x,b.y,h,a,0,2.5*s,0,col,s);
  }else if(b.type==="Phare"){
   emit("eTower",b.x,b.y,h,a,0,.95*s,0,.72*s,1.9*s,.72*s);
   emit("eStoneD",b.x,b.y,h,a,0,1.35*s,0,.78*s,.3*s,.78*s);
   emit("eCore",b.x,b.y,h,a,0,2.05*s,0,.34*s,.4*s,.34*s);
   emit("eConeS",b.x,b.y,h,a,0,2.5*s,0,.85*s,.6*s,.85*s);
   house(b.x,b.y,h,a,.75*s,.45*s,.55*s,.45*s,.45*s,"eRoofW","eWood");
   banner(b.x,b.y,h,a,-.6*s,1.1*s,.4*s,col,.9*s);
  }else village(b.x,b.y,h,a,s,col);
 });
 eachVisible("res",function(r){
  if(!inView(r.x,r.y))return;
  resModel(r.x,r.y,Math.max(heightAt(r.x,r.y),0),angleFor(r.id),
   .92+Math.min(.3,r.lvl*.035),r.cur);
 });
 eachVisible("gates",function(g){
  if(!inView(g.x,g.y))return;
  var col="#8a7a5a";
  try{var owner=typeof gateOwner==="function"?gateOwner(g):null;
   if(owner)col=clanColor(owner)}catch(e){}
  /* porte orientee le long de la muraille (tangente) */
  var t=Math.atan2((g.y-MAP_H/2)/(MAP_H/2),(g.x-MAP_W/2)/(MAP_W/2));
  var a=Math.atan2(Math.cos(t)*MAP_H/2,-Math.sin(t)*MAP_W/2);
  gateModel(g.x,g.y,Math.max(heightAt(g.x,g.y),0),a,g.zone,col);
 });
 if(inView(MAP_W/2,MAP_H/2)){
  var fh=Math.max(heightAt(MAP_W/2,MAP_H/2),0);
  fortress(MAP_W/2,MAP_H/2,fh,.4,1.85,"#ffc93c",
   {big:true,art:"assets/buildings/forteresse-royale.png",width:5.4});
  banner(MAP_W/2,MAP_H/2,fh,.4,0,4.6,-1.9,"#ffc93c",1.6);
 }
 eachVisible("mobs",function(m){
  if(!m.alive||!inView(m.x,m.y))return;
  var waterMob=["octopus","jelly","shark","kraken"].indexOf(m.kind)>=0;
  var h=waterMob?-0.32:Math.max(heightAt(m.x,m.y),0);
  beast(m.x,m.y,h,angleFor(m.id),
   (m.tier===2?1.95:m.tier===1?1.12:.92),m.tier,m.kind);
 });
 /* entites dynamiques du DOM, via les buckets de chunks visibles :
    memes positions que les boutons cliquables, aucune regle touchee */
 eachVisible("dyn",function(el){
  if(!el.isConnected)return;
  var x=parseFloat(el.style.left),y=parseFloat(el.style.top);
  if(isNaN(x)||isNaN(y)||!inView(x,y))return;
  var kind=el.getAttribute("data-kind")||el.className;
  var a2=angleFor(kind+x+"_"+y);
  var h2=Math.max(heightAt(x,y),0);
  var cc=el.style.getPropertyValue("--cc")||"#8a7a5a";
  if(kind.indexOf("pcamp")>=0||el.className.indexOf("wpcamp")>=0)
   campModel(x,y,h2,a2,1,cc,true);
  else if(kind.indexOf("caravan")>=0){
   emit("eWood",x,y,h2,a2,0,.42,0,1.05,.5,.62);
   emit("eTent",x,y,h2,a2,0,.67,0,1.1,.5,.68);
   emit("eIron",x,y,h2,a2,-.38,.24,-.36,.42,.42,.08,Math.PI/2,0,0);
   emit("eIron",x,y,h2,a2,.38,.24,-.36,.42,.42,.08,Math.PI/2,0,0);
   emit("eIron",x,y,h2,a2,-.38,.24,.36,.42,.42,.08,Math.PI/2,0,0);
   emit("eIron",x,y,h2,a2,.38,.24,.36,.42,.42,.08,Math.PI/2,0,0);
   brazier(x,y,h2,a2,.75,.5,.8);
  }else if(kind.indexOf("flag")>=0||
      el.className.indexOf("wflag")>=0){
   emit("eStoneD",x,y,h2,a2,0,.14,0,.85,.28,.85);
   watchTower(x,y,h2,a2,0,0,.26,1.45,"eTowerD");
   banner(x,y,h2,a2,0,2.15,0,cc,1.05);
   brazier(x,y,h2,a2,.55,.5,.85);
  }else if(el.className.indexOf("wshrine")>=0){
   for(var k=0;k<7;k++){
    var tt=k/7*Math.PI*2;
    emit("eStone",x,y,h2,a2,Math.cos(tt)*.72,.55,Math.sin(tt)*.72,
     .24,1.1,.24,(hash(k,x)-.5)*.14,tt,(hash(y,k)-.5)*.14);
   }
   emit("eStoneD",x,y,h2,a2,0,.24,0,.62,.48,.62);
   emit("eFlame",x,y,h2,a2,0,.78,0,.34,.62,.34);
  }else if(el.className.indexOf("wtreasure")>=0){
   emit("eWoodD",x,y,h2,a2,0,.26,0,.78,.52,.55);
   emit("eRoofW",x,y,h2,a2,0,.52,0,.82,.3,.6);
   emit("eGold",x,y,h2,a2,0,.34,.29,.16,.22,.04);
   emit("eRock",x,y,h2,a2,-.65,.28,-.3,.6,.55,.5,.3,a2,.2,0x7d8185);
  }else if(el.className.indexOf("wexplore")>=0){
   emit("eStone",x,y,h2,a2,-.5,.7,-.3,.3,1.4,.3,.06,0,.1);
   emit("eStone",x,y,h2,a2,.45,.5,.25,.3,1,.3,-.08,0,-.12);
   emit("eStoneD",x,y,h2,a2,0,.16,.45,.9,.32,.3,0,.5,0);
   brazier(x,y,h2,a2,.65,.55,.8);
  }else if(el.className.indexOf("wcbuild")>=0)
   village(x,y,h2,a2,.95,cc);
  else{ /* portail / pad : disque de pierre + obelisque */
   emit("eDisc",x,y,h2,a2,0,.07,0,1.25,.14,1.25);
   emit("eStone",x,y,h2,a2,0,.75,-.45,.3,1.5,.3,0,.4,0);
   emit("eCrystal",x,y,h2,a2,0,1.72,-.45,.26,.55,.26);
   brazier(x,y,h2,a2,-.55,.45,.8);
   brazier(x,y,h2,a2,.55,.45,.8);
  }
 });
 flushPools(ENTITY_POOLS);
 for(var ci=castleSpriteN;ci<castleSprites.length;ci++)
  castleSprites[ci].visible=false;
 shadowDirty=true;
}

/* ---------- marches : troupe sombre a pied / drakkar sur l'eau ---- */
function buildMarchPools(){
 soldierPool={
  body:pool("sBody",GEOS.cyl,MATS.banner,90,true,true),
  helm:pool("sHelm",GEOS.cone6,MATS.gold,90,true,true),
  shield:pool("sShield",GEOS.disc,MATS.banner,90,true,true),
  spear:pool("sSpear",GEOS.cyl,MATS.woodDark,90,true,true),
  banner:pool("sBanner",GEOS.box,MATS.banner,24,false,true),
  ring:new THREE.InstancedMesh(
   new THREE.RingGeometry(.42,.5,28),
   new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,
    opacity:.85,side:THREE.DoubleSide,depthWrite:false}),16)
 };
 soldierPool.ring.count=0;
 soldierPool.ring.frustumCulled=false;
 soldierPool.ring.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 scene.add(soldierPool.ring);
 selRing=new THREE.Mesh(new THREE.RingGeometry(.86,.96,36),
  new THREE.MeshBasicMaterial({color:0xd8c690,transparent:true,
   opacity:.8,side:THREE.DoubleSide,depthWrite:false}));
 selRing.rotation.x=-Math.PI/2;
 selRing.visible=false;
 scene.add(selRing);
 /* tetes de marche peintes : heros principal + sa monture
    (skin equipe = aura doree), pool fixe, textures en cache */
 for(var hi=0;hi<14;hi++){
  var aura=makePaintedSprite(6);
  aura.material.map=spriteTex();
  aura.material.alphaTest=0;
  aura.material.color.setHex(0xffc93c);
  aura.center.set(.5,.5);
  headPool.push({mount:makePaintedSprite(7),
   rider:makePaintedSprite(8),aura:aura});
 }
 /* drakkars (pool de groupes, max 4 marches en eau visibles) */
 for(var i=0;i<4;i++){
  var g=new THREE.Group();
  var hull=new THREE.Mesh(GEOS.hull,MATS.woodDark);
  hull.scale.set(1.55,1.15,1.5*STRETCH);
  hull.castShadow=true;g.add(hull);
  var mast=new THREE.Mesh(GEOS.cyl,MATS.woodDark);
  mast.scale.set(.09,1.7,.09);mast.position.y=1.05;g.add(mast);
  var sail=new THREE.Mesh(new THREE.PlaneGeometry(1.05,.82),
   MATS.sail);
  sail.position.set(0,1.28,0);sail.castShadow=true;g.add(sail);
  var yard=new THREE.Mesh(GEOS.cyl,MATS.woodDark);
  yard.scale.set(.05,1.2,.05);yard.rotation.z=Math.PI/2;
  yard.position.y=1.72;g.add(yard);
  for(var k=0;k<5;k++){
   [-1,1].forEach(function(side){
    var sh=new THREE.Mesh(GEOS.disc,k%2?MATS.wood:MATS.iron);
    sh.scale.set(.3,.05,.3);
    sh.rotation.x=Math.PI/2;
    sh.position.set(-.85+k*.42,.52,side*.58*STRETCH);
    g.add(sh);
   });
  }
  var lamp=new THREE.Mesh(GEOS.sphere,MATS.emberCore);
  lamp.scale.set(.16,.16,.16);lamp.position.set(1.45,.78,0);g.add(lamp);
  g.visible=false;
  scene.add(g);
  marchPool.push(g);
 }
}
function relationColor(m){
 if(m.mine)return 0x2ee66b;
 if(m.clan==="DT"||m.ownerId==="DT")return 0x38b6ff;
 var targetsMe=m.kind==="attack"||m.kind==="raid"||
  (typeof ME!=="undefined"&&m.to&&
   Math.hypot(m.to.x-ME.x,m.to.y-ME.y)<900);
 return targetsMe?0xff5340:0x9a8d76;
}
var MARCH_POOLS=["sBody","sHelm","sShield","sSpear","sBanner"];
function updateMarches(){
 /* troupes : testees contre le rectangle visible + 2 tuiles,
    hors ecran totalement ignorees. Aucune allocation par image :
    boucles simples, headings reutilises, maths en ligne. */
 var marches=(window.W&&W.marches)||null;
 var nMarch=marches?marches.length:0;
 if(!nMarch&&!lastMarchN){
  updateSelRing();
  return;
 }
 if(!nMarch){
  for(var hk=0;hk<headPool.length;hk++){
   headPool[hk].mount.visible=false;
   headPool[hk].rider.visible=false;
   headPool[hk].aura.visible=false;
  }
 }
 lastMarchN=nMarch;
 resetPools(MARCH_POOLS);
 var ringN=0,boatN=0,headN=0,i,g;
 for(i=0;i<marchPool.length;i++)marchPool[i].visible=false;
 for(var mi=0;mi<nMarch;mi++){
  var m=marches[mi];
  if(!m.pos||!inView(m.pos.x,m.pos.y))continue;
  var key=m.id||mi;
  var prev=headings[key];
  var ang=prev?prev.a:0;
  if(prev&&(Math.abs(m.pos.x-prev.x)>2||Math.abs(m.pos.y-prev.y)>2))
   ang=Math.atan2(m.pos.y-prev.y,m.pos.x-prev.x);
  if(prev){prev.x=m.pos.x;prev.y=m.pos.y;prev.a=ang}
  else headings[key]={x:m.pos.x,y:m.pos.y,a:ang};
  var onWater=!!m._onWater;
  var baseH=onWater?-0.34:Math.max(heightAt(m.pos.x,m.pos.y),0);
  var col=relationColor(m);
  if(ringN<16){
   dummy.position.set((m.pos.x-MAP_W/2)/100,baseH+.06,
    (m.pos.y-MAP_H/2)/100*STRETCH);
   dummy.rotation.order="YXZ";
   dummy.rotation.set(-Math.PI/2,0,0);
   var pulse=reduced?1.5:1.5+Math.sin(elapsed*3.2)*.14;
   dummy.scale.set(pulse,pulse*STRETCH,1);
   dummy.updateMatrix();
   soldierPool.ring.setMatrixAt(ringN,dummy.matrix);
   tmpColor.setHex(col);soldierPool.ring.setColorAt(ringN,tmpColor);
   ringN++;
  }
  if(onWater){
   if(boatN<marchPool.length){
    g=marchPool[boatN++];
    g.position.set((m.pos.x-MAP_W/2)/100,
     baseH+(reduced?0:Math.sin(elapsed*1.7+m.pos.x*.001)*.045),
     (m.pos.y-MAP_H/2)/100*STRETCH);
    g.rotation.y=-ang;
    g.rotation.z=reduced?0:Math.sin(elapsed*1.4)*.035;
    g.visible=true;
   }
  }
  /* TETE DE MARCHE : ton heros principal SUR SA MONTURE,
     images peintes de Johan, skin equipe = aura doree.
     Sur l'eau : le heros reste visible sur le bateau. */
  var head=headPool[headN<14?headN++:13];
  var leaderId=null,mountId=m.mountId||null,skinOn=false;
  try{
   leaderId=(typeof marchLeaderId==="function")
    ?marchLeaderId(m):(m.heroId||"s2f");
   if(!mountId&&typeof marchMountId==="function")
    mountId=marchMountId(m);
   skinOn=!!(m.mine&&mountId
    &&typeof mountSkinOn==="function"&&mountSkinOn(mountId));
  }catch(e){}
  var flip=(m._flip!=null?m._flip:(Math.cos(ang)<-0.18?-1:1));
  var gallop=(reduced||m.stopped)?0:Math.abs(Math.sin(elapsed*8.5))*.06;
  var hx=(m.pos.x-MAP_W/2)/100,hz=(m.pos.y-MAP_H/2)/100*STRETCH;
  var big=m.mine?1.18:1;
  if(head){
   var mRec=mountId?paintedTex("assets/montures/"+mountId+".webp"):null;
   var rRec=leaderId?paintedTex("assets/sprites/"+leaderId+".png"):null;
   var mw=(skinOn?2.15:2.0)*big;
   head.mount.visible=!onWater&&!!(mRec&&mRec.tex);
   if(mRec&&mRec.tex){
    head.mount.material.map=mRec.tex;
    head.mount.material.color.setHex(skinOn?0xffe9b0:0xffffff);
    head.mount.material.needsUpdate=true;
    head.mount.position.set(hx,baseH+.02+gallop,hz);
    head.mount.scale.set(flip*mw,mw/Math.max(.4,mRec.aspect),1);
   }
   var rh=(onWater?1.1:1.34)*big;
   head.rider.visible=!!(rRec&&rRec.tex);
   if(rRec&&rRec.tex){
    head.rider.material.map=rRec.tex;
    head.rider.material.color.setHex(0xffffff);
    head.rider.material.needsUpdate=true;
    /* assis sur la selle : centre legerement en arriere */
    head.rider.position.set(
     hx-Math.cos(ang)*.1,baseH+(onWater?.55:.74)*big+gallop*1.4,
     hz-Math.sin(ang)*.1*STRETCH);
    head.rider.scale.set(flip*rh*Math.max(.3,rRec.aspect),rh,1);
   }
   head.aura.visible=skinOn&&!onWater;
   if(skinOn){
    var pulse=reduced?2.5:2.5+Math.sin(elapsed*4)*.28;
    head.aura.position.set(hx,baseH+.95*big,hz);
    head.aura.scale.set(pulse*big,pulse*big,1);
    head.aura.material.opacity=.5;
   }
  }
  /* colonne derriere : porte-banniere du clan, puis rangs de
     soldats aux couleurs du District (turquoise/or/violet).
     Vue strategique : anneau + heros monte + banniere. */
  var clanCol=0x0e7a6a;
  try{
   if(m.mine)clanCol=0x0e7a6a;
   else if(m.clan==="DT")clanCol=0x2f7fd0;
   else clanCol=new THREE.Color(clanColor(m.clan)).getHex();
  }catch(e){}
  if(LOD<3&&!onWater){
   var ranks=m.mine?7:5;
   for(i=0;i<ranks;i++){
    var back=-.95-Math.floor(i/2)*.52;
    var side=(i%2)?-.3:.3;
    if(i===0){back=-.95;side=0} /* porte-banniere, centre */
    var bob=reduced||m.stopped?0:
     Math.abs(Math.sin(elapsed*7+i*1.3))*.07;
    var sc=i===0?1.05:.92;
    emit("sBody",m.pos.x,m.pos.y,baseH+bob,ang,back,.34*sc,side,
     .36*sc,.68*sc,.36*sc,0,0,0,clanCol);
    emit("sHelm",m.pos.x,m.pos.y,baseH+bob,ang,back,.84*sc,side,
     .38*sc,.36*sc,.38*sc);
    emit("sShield",m.pos.x,m.pos.y,baseH+bob,ang,back+.17*sc,.42*sc,
     side-.21*sc,.46*sc,.05*sc,.46*sc,Math.PI/2,0,0,
     i%2?0x7b2fbf:0xffc93c);
    emit("sSpear",m.pos.x,m.pos.y,baseH+bob,ang,back-.05*sc,.74*sc,
     side+.23*sc,.045*sc,1.4*sc,.045*sc,0,0,.16);
   }
  }
  /* grande banniere de clan du porte-banniere, couleur pleine */
  emit("sBanner",m.pos.x,m.pos.y,baseH,ang,-.95,1.35,0,
   .05,1.7,.05);
  emit("sBanner",m.pos.x,m.pos.y,baseH,ang,-.74,1.86,0,
   .38,.5,.03,0,0,0,clanCol);
 }
 for(var hj=headN;hj<headPool.length;hj++){
  headPool[hj].mount.visible=false;
  headPool[hj].rider.visible=false;
  headPool[hj].aura.visible=false;
 }
 flushPools(MARCH_POOLS);
 soldierPool.ring.count=ringN;
 soldierPool.ring.visible=ringN>0;
 if(ringN>0){
  var rma=soldierPool.ring.instanceMatrix;
  if(rma.clearUpdateRanges)rma.clearUpdateRanges();
  if(rma.addUpdateRange)rma.addUpdateRange(0,ringN*16);
  rma.needsUpdate=true;
  if(soldierPool.ring.instanceColor){
   var rca=soldierPool.ring.instanceColor;
   if(rca.clearUpdateRanges)rca.clearUpdateRanges();
   if(rca.addUpdateRange)rca.addUpdateRange(0,ringN*3);
   rca.needsUpdate=true;
  }
 }
 updateSelRing();
}
function updateSelRing(){
 var sel=window.W&&W.sel;
 var target=null;
 try{
  if(sel&&typeof selTarget==="function")target=selTarget();
  if(target&&target.pos)target=target.pos;
 }catch(e){}
 if(target&&target.x!=null&&inView(target.x,target.y)){
  selRing.position.set((target.x-MAP_W/2)/100,
   Math.max(heightAt(target.x,target.y),0)+.07,
   (target.y-MAP_H/2)/100*STRETCH);
  selRing.scale.set(1.5,1.5*STRETCH,1);
  selRing.visible=true;
 }else selRing.visible=false;
}

/* ---------- braises / poussiere + fumee des foyers ---------------- */
function buildParticles(){
 var tex=spriteTex();
 function points(n,color,size,opacity,additive){
  var g=new THREE.BufferGeometry();
  var attr=new THREE.BufferAttribute(new Float32Array(n*3),3);
  attr.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute("position",attr);
  var m=new THREE.PointsMaterial({color:color,size:size,map:tex,
   transparent:true,opacity:opacity,depthWrite:false,
   sizeAttenuation:true,
   blending:additive?THREE.AdditiveBlending:THREE.NormalBlending});
  var pt=new THREE.Points(g,m);
  pt.frustumCulled=false;
  scene.add(pt);
  return pt;
 }
 var nEmber=isMobile()?150:320;
 emberPts=points(nEmber,0xffc93c,.09,.5,true);
 smokePts=points(140,0xffffff,.5,.13,false);
 /* graines pre-calculees une fois : la boucle ne fait plus que
    de l'arithmetique, aucun hash trigonometrique par image */
 emberSeed=new Float32Array(nEmber*3);
 for(var i=0;i<nEmber;i++){
  emberSeed[i*3]=hash(i,7);
  emberSeed[i*3+1]=hash(3,i);
  emberSeed[i*3+2]=hash(i*2,11);
 }
}
function updateParticles(){
 if(!emberPts)return;
 var show=quality<3&&LOD<3;
 emberPts.visible=show;
 smokePts.visible=show&&quality<2&&LOD<2;
 if(!show)return;
 var cx=(W.cam.x-MAP_W/2)/100,cz=(W.cam.y-MAP_H/2)/100*STRETCH;
 var pos=emberPts.geometry.attributes.position;
 var arr=pos.array;
 var span=Math.max(9,Math.min(46,420/(100*W.cam.z)));
 for(var i=0;i<pos.count;i++){
  var h1=emberSeed[i*3],h2=emberSeed[i*3+1],h3=emberSeed[i*3+2];
  var drift=reduced?0:elapsed*(.14+h3*.2);
  arr[i*3]=cx+(((h1+drift*.013)%1)-.5)*span*1.7;
  arr[i*3+1]=.25+((h3+(reduced?0:elapsed*.028*(0.6+h1)))%1)*3.4;
  arr[i*3+2]=cz+(((h2+drift*.008)%1)-.5)*span*1.7*STRETCH;
 }
 pos.needsUpdate=true;
 if(!smokePts.visible)return;
 var sp=smokePts.geometry.attributes.position;
 var sarr=sp.array,nEmit=emitters.length;
 for(var j=0;j<sp.count;j++){
  if(!nEmit){sarr[j*3+1]=-50;continue}
  var e=emitters[j%nEmit];
  var ph=reduced?.4:((elapsed*.11)+((j*37)%100)/100)%1;
  sarr[j*3]=(e.x+ph*260-MAP_W/2)/100;
  sarr[j*3+1]=e.h+ph*1.7;
  sarr[j*3+2]=(e.y-ph*90-MAP_H/2)/100*STRETCH;
 }
 sp.needsUpdate=true;
 smokePts.material.size=.4+clamp(.3/W.cam.z,0,2)*.22;
}

/* ---------- scene, lumiere cinematographique, camera 45 degres --- */
function dprForQuality(){
 /* devicePixelRatio plafonne a 1.5 maximum, puis allege par
    la qualite adaptative si le telephone rame */
 var cap=Math.min(window.devicePixelRatio||1,1.5);
 if(quality>=3)return Math.min(cap,.5);
 if(quality===2)return Math.min(cap,.75);
 if(quality===1)return Math.min(cap,isMobile()?1:1.15);
 return Math.min(cap,isMobile()?1.05:1.15);
}
function computeView(vw,vh){
 var z=W.cam.z;
 var hw=vw/2/z+MARGIN,hh=vh/2/z+MARGIN;
 vx0=W.cam.x-hw;vx1=W.cam.x+hw;
 vy0=W.cam.y-hh;vy1=W.cam.y+hh;
 viewCx0=clamp(Math.floor(vx0/CHUNK),0,CHX-1);
 viewCx1=clamp(Math.floor(vx1/CHUNK),0,CHX-1);
 viewCy0=clamp(Math.floor(vy0/CHUNK),0,CHY-1);
 viewCy1=clamp(Math.floor(vy1/CHUNK),0,CHY-1);
 LOD=lodBand(z);
}
/* FLUIDITE premiere ouverture Monde : la construction 3D est
   decoupee en etapes. Avant, init() faisait tout d'un bloc
   (grille de distance, textures procedurales, pools, sprites
   chateaux, terrain, muraille, particules, chunks) : plusieurs
   centaines de ms a quelques secondes de gel, soit en ville
   pendant le prechauffage, soit a la premiere ouverture.
   Maintenant initAsync() avance par tranches de ~8 ms entre les
   images ; la carte peinte 2D reste visible et glissable, puis
   la 3D prend le relais quand elle est prete. init() synchrone
   reste en repli. */
var initing=false,initWaiters=[];
function initSteps(){
 if(inited||initing)return null;
 if(typeof THREE==="undefined"||typeof MAP_W==="undefined"){
  failed=true;return null}
 var vp=document.getElementById("worldViewport");
 if(!vp)return null;
 inited=true;initing=true;
 return [
 function(){
  CHX=Math.ceil(MAP_W/CHUNK);CHY=Math.ceil(MAP_H/CHUNK);
  buildDistGrid();
  dummy=new THREE.Object3D();
  tmpColor=new THREE.Color();
 },
 function(){
  canvas=document.createElement("canvas");
  canvas.id="dtWorld3d";
  canvas.setAttribute("aria-hidden","true");
  canvas.style.display="none"; /* visible seulement quand pret */
  var wm=document.getElementById("worldMap");
  if(wm)vp.insertBefore(canvas,wm);else vp.appendChild(canvas);
  renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:false,
   powerPreference:"high-performance"});
  try{ /* rendu logiciel / tres faible : qualite minimale d'emblee */
   var gl=renderer.getContext();
   var ext=gl.getExtension("WEBGL_debug_renderer_info");
   var rname=ext?String(gl.getParameter(
    ext.UNMASKED_RENDERER_WEBGL)):"";
   if(/swiftshader|llvmpipe|software/i.test(rname))quality=3;
  }catch(e){}
  var lite=window.DTPerf&&DTPerf.lite&&DTPerf.lite();
  if(lite&&quality<2)quality=2;
  if((navigator.hardwareConcurrency||8)<=4&&quality<1)quality=1;
  if(navigator.deviceMemory&&navigator.deviceMemory<=3&&quality<2)
   quality=2;
  renderer.setPixelRatio(dprForQuality());
  renderer.shadowMap.enabled=quality<3;
  renderer.shadowMap.type=THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false; /* ombres a la demande */
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.1;
  canvas.addEventListener("webglcontextlost",function(e){
   e.preventDefault();fail("contexte WebGL perdu")});
 },
 function(){
  scene=new THREE.Scene();
  scene.background=new THREE.Color(0x8fe0ea);
  scene.fog=new THREE.FogExp2(0xc4f0f2,0.0012);
  camera=new THREE.PerspectiveCamera(15,1,.1,9000);
  sun=new THREE.DirectionalLight(0xfff0c8,3.1);
  sun.castShadow=true;
  sun.shadow.mapSize.set(isMobile()?768:1024,isMobile()?768:1024);
  sun.shadow.bias=-0.0004;
  sun.shadow.normalBias=.03;
  if("intensity" in sun.shadow)sun.shadow.intensity=.68;
  scene.add(sun);scene.add(sun.target);
  scene.add(new THREE.HemisphereLight(0xe8fbff,0x8a7a4a,1.2));
  scene.add(new THREE.AmbientLight(0xfff3de,.3));
  var fill=new THREE.DirectionalLight(0xbdf3ff,.85);
  fill.position.set(300,220,420);
  scene.add(fill);
 },
 function(){buildAssets()},
 function(){makePools()},
 function(){buildCastleSprites()},
 function(){buildTerrainAssets()},
 function(){buildWalls()},
 function(){buildMarchPools()},
 function(){buildParticles()},
 function(){
  collectEntityPts();
  built=true;
  document.body.classList.add("dt-nordic3d");
  if(canvas)canvas.style.display="";
  ["dtTerrainFx","dtWaterFx","dtDecor3d"].forEach(function(id){
   var el=document.getElementById(id);
   if(el&&el.parentNode)el.parentNode.removeChild(el);
  });
  if(window.March3D){
   try{March3D.clear()}catch(e){}
   March3D.add=function(){return false};
   var mc=document.getElementById("march3dCanvas");
   if(mc)mc.style.display="none";
  }
 },
 function(){
  /* pre-construction autour de la camera courante */
  if(window.W&&W.cam){
   computeView(window.innerWidth||800,window.innerHeight||600);
   syncChunks();
   rebuildEntities();
   lastEntityAt=performance.now();
   prevCx0=viewCx0;prevCy0=viewCy0;prevCx1=viewCx1;prevCy1=viewCy1;
   prevBand=LOD;prevQuality=quality;
  }
 },
 function(){
  /* compilation des shaders en arriere-plan : la premiere image
     3D ne paie plus la compilation de tous les programmes */
  try{if(renderer&&scene&&camera&&quality<3)
   renderer.compile(scene,camera)}catch(e){}
 }];
}
function initDone(ok){
 initing=false;
 var w=initWaiters;initWaiters=[];
 w.forEach(function(cb){try{cb(ok)}catch(e){}});
}
function init(){
 if(built)return !failed;
 if(initing)return false; /* construction par tranches en cours */
 var steps=initSteps();
 if(!steps)return !failed&&built;
 try{
  steps.forEach(function(fn){fn()});
  initDone(true);
  return true;
 }catch(err){
  fail(String(err&&err.message||err));
  initDone(false);
  return false;
 }
}
function initAsync(cb){
 if(built){if(cb)cb(!failed);return}
 if(cb)initWaiters.push(cb);
 if(initing)return;
 var steps=initSteps();
 if(!steps){initDone(built&&!failed);return}
 var i=0;
 (function slice(){
  var t0=performance.now();
  try{
   while(i<steps.length&&performance.now()-t0<8)steps[i++]();
  }catch(err){
   fail(String(err&&err.message||err));
   initDone(false);
   return;
  }
  if(i<steps.length){requestAnimationFrame(slice);return}
  initDone(true);
 })();
}
function fail(reason){
 failed=true;
 document.body.classList.remove("dt-nordic3d");
 if(canvas)canvas.style.display="none";
 if(window.console&&console.warn)
  console.warn("[District Tropical] carte 3D indisponible, "+
   "repli carte peinte :",reason);
 /* repli : redessiner immediatement les couches 2D masquees */
 try{if(typeof applyCam==="function")applyCam()}catch(e){}
}
function applyQuality(){
 if(!renderer)return;
 renderer.setPixelRatio(dprForQuality());
 sizeAt=-1000;prevCx0=-999; /* re-sync chunks + entites */
 var sh=quality<3;
 if(renderer.shadowMap.enabled!==sh){
  renderer.shadowMap.enabled=sh;
  scene.traverse(function(o){
   if(o.material)o.material.needsUpdate=true});
 }
 if(water)water.material=quality>=3?waterMatLite:waterMat;
 shadowDirty=true;
}
function frame(t){
 requestAnimationFrame(frame);
 if(!worldEl)worldEl=document.getElementById("world");
 if(!worldEl||!worldEl.classList.contains("on")||
    !window.W||!W.cam||document.hidden){
  if(canvas&&canvas.style.display!=="none")
   canvas.style.display="none";
  lastT=0;
  /* pre-construction en arriere-plan pendant la ville : une
     construction toutes les 6 images, sans gener le reste.
     FLUIDITE : jamais pendant un combat (donjon/arene). */
  var battleEl=document.getElementById("battle");
  if(built&&buildQueue.length&&++idleTick%6===0
     &&!(battleEl&&battleEl.classList.contains("on")))
   processBuildQueue();
  return;
 }
 if(failed)return;
 /* plus de plafond 30 fps : on rend a chaque image, le culling
    et le cache par chunk font le travail. Seule la qualite
    minimale (rendu logiciel) reste a 30 fps. */
 if(quality>=3&&t-lastRenderAt<33)return;
 var dtMs=lastT?t-lastT:16.7;
 lastT=t;lastRenderAt=t;
 if(dtMs>0&&dtMs<250){
  deltaEma=deltaEma*.94+dtMs*.06;
  fpsEma=1000/deltaEma;
 }
 var cpu0=performance.now();
 if(!built){initAsync();return} /* carte peinte en attendant, 3D par tranches */
 if(canvas.style.display)canvas.style.display="";
 if(!vpEl)vpEl=document.getElementById("worldViewport");
 /* taille relue au plus une fois par seconde (jamais de recalcul
    de mise en page force par image) */
 if(t-sizeAt>900){
  sizeAt=t;
  var nw=vpEl.clientWidth,nh=vpEl.clientHeight;
  if(nw>9&&nh>9&&(nw!==viewW||nh!==viewH)){
   viewW=nw;viewH=nh;
   renderer.setSize(viewW,viewH,false);
   prevCx0=-999;
  }
 }
 if(viewW<10||viewH<10)return;
 elapsed+=Math.min(.1,dtMs/1000);
 var z=W.cam.z;
 computeView(viewW,viewH);
 /* reconstruction seulement si le jeu de chunks visibles, la
    bande LOD ou la qualite change ; sinon zero recalcul */
 if(viewCx0!==prevCx0||viewCy0!==prevCy0||viewCx1!==prevCx1||
    viewCy1!==prevCy1||LOD!==prevBand||quality!==prevQuality){
  prevCx0=viewCx0;prevCy0=viewCy0;prevCx1=viewCx1;prevCy1=viewCy1;
  prevBand=LOD;prevQuality=quality;
  try{syncChunks();rebuildEntities()}catch(e){
   if(window.console)console.warn("[carte 3D] chunk",e);
  }
  lastEntityAt=t;
 }else if(entitiesDirty||t-lastEntityAt>2000){
  /* etat du monde (domes, proprietaires, mobs) : 1 fois / 2 s,
     jamais pendant les images de glissement ; tout de suite
     quand une image de chateau vient de charger */
  entitiesDirty=false;
  lastEntityAt=t;
  try{collectEntityPts();rebuildEntities()}catch(e){}
 }
 /* au plus une construction lourde par image, et jamais
    quand l'image precedente a deja depasse le budget :
    le glissement du doigt reste prioritaire */
 if(deltaEma<26||idleTick%3===0)processBuildQueue();
 idleTick++;
 /* camera perspective 45 degres, meme centre et meme echelle
    que la carte de jeu. Aucune allocation : nombres seulement. */
 var tx=(W.cam.x-MAP_W/2)/100,tz=(W.cam.y-MAP_H/2)/100*STRETCH;
 var focal=(viewH/2)/Math.tan(15*Math.PI/360);
 var dist=focal/(100*z);
 var aspect=viewW/viewH;
 if(Math.abs(aspect-prevAspect)>.001||
    Math.abs(Math.log(dist/(prevDist||dist)))>.02){
  prevAspect=aspect;prevDist=dist;
  camera.aspect=aspect;
  camera.near=Math.max(.1,dist*.25);
  camera.far=dist*3.2+1600;
  camera.updateProjectionMatrix();
 }
 camera.position.set(tx,dist*.70710678,tz+dist*.70710678);
 camera.lookAt(tx,0,tz);
 scene.fog.density=0.0048*z*(quality>=2?.7:1);
 /* soleil bas : cible accrochee a une grille de 4 unites, les
    ombres ne sont re-rendues que quand la cellule change */
 var viewU=Math.max(viewW,viewH)/(100*z);
 var sr=clamp(viewU*.78,14,90);
 var snapX=Math.round(tx/4)*4,snapZ=Math.round(tz/4)*4;
 if(snapX!==sunSnapX||snapZ!==sunSnapZ||
    Math.abs(sr-shadowR)>shadowR*.12){
  sunSnapX=snapX;sunSnapZ=snapZ;shadowR=sr;
  var sunDist=Math.max(60,sr*3.1);
  sun.position.set(snapX-sunDist*.72,sunDist*.55,
   snapZ-sunDist*.42);
  sun.target.position.set(snapX,0,snapZ);
  var sc=sun.shadow.camera;
  sc.left=-sr;sc.right=sr;sc.top=sr;sc.bottom=-sr;
  sc.near=1;sc.far=sunDist*3;
  sc.updateProjectionMatrix();
  shadowDirty=true;
 }
 sun.castShadow=quality<3&&LOD<3;
 if(shadowDirty&&sun.castShadow&&t-lastShadow>250){
  lastShadow=t;shadowDirty=false;
  renderer.shadowMap.needsUpdate=true;
 }
 if(flameMat)
  flameMat.emissiveIntensity=2.25+Math.sin(elapsed*11)*.35;
 /* le dome respire doucement : on le voit vivre, sans clignoter */
 if(MATS.dome)
  MATS.dome.opacity=reduced?.15:.15+Math.sin(elapsed*2.2)*.025;
 if(water){
  /* plan d'eau limite au rectangle visible + marge */
  var ww=(vx1-vx0)/100,wh=(vy1-vy0)/100*STRETCH;
  water.scale.set(ww,wh,1);
  water.position.x=tx;water.position.z=tz;
  if(waterNorm)waterNorm.repeat.set(ww/11,wh/11);
  if(waterNorm&&!reduced){
   waterNorm.offset.x=(elapsed*.006)%1;
   waterNorm.offset.y=(elapsed*.004)%1;
  }
 }
 try{if(quality<3||idleTick%2===0)updateMarches();
  updateParticles()}catch(e){}
 /* GPU faible : rendu 1 image sur 2 ou 3, le doigt et les
    boutons restent reactifs, jamais de gel de la carte */
 renderTick++;
 var skip=deltaEma>110?3:deltaEma>55?2:1;
 if(renderTick%skip===0)renderer.render(scene,camera);
 var cpuMs=performance.now()-cpu0;
 cpuEma=cpuEma*.92+cpuMs*.08;
 /* qualite adaptative mesuree sur les intervalles reels entre
    images ET le temps CPU : on allege (DPR, particules, ombres,
    materiaux) sans jamais retirer de contenu au jeu */
 if(quality<3&&deltaEma>21&&cpuEma>7){
  if(!slowSince)slowSince=t;
  else if(t-slowSince>900){
   /* tres lent (rendu logiciel, vieux telephone) : on saute
      directement a la qualite minimale, sans gel prolonge */
   quality=deltaEma>42?3:quality+1;
   slowSince=0;deltaEma=16.7;cpuEma=4;
   applyQuality();
  }
 }else slowSince=0;
}
function boot(){
 /* pre-construction en temps mort pendant la ville, comme le DOM
    Monde : la premiere ouverture ne bloque pas le doigt. */
 function tryInit(){
  if(typeof MAP_W==="undefined"||typeof W==="undefined")return;
  initAsync();
 }
 if(window.requestIdleCallback)
  requestIdleCallback(tryInit,{timeout:2500});
 else setTimeout(tryInit,4000);
 window.addEventListener("resize",function(){sizeAt=-1000});
 requestAnimationFrame(frame);
}
if(document.readyState==="loading")
 document.addEventListener("DOMContentLoaded",boot);
else boot();
window.DTWorld3d={
 warm:function(cb){initAsync(cb)},
 building:function(){return initing},
 active:function(){return built&&!failed},
 quality:function(){return quality},
 setQuality:function(q){quality=clamp(q|0,0,3);applyQuality()},
 heightAt:heightAt,
 stats:function(){
  var n=0,k;
  for(k in POOLS)n+=POOLS[k].n;
  var visChunks=0;
  for(k in terrainChunks)if(terrainChunks[k].mesh.visible)visChunks++;
  return{
   fps:Math.round(fpsEma*10)/10,
   frameMs:Math.round(deltaEma*10)/10,
   cpuMs:Math.round(cpuEma*10)/10,
   quality:quality,lod:LOD,
   dpr:renderer?renderer.getPixelRatio():0,
   visibleChunks:visChunks,
   cachedTerrain:Object.keys(terrainChunks).length,
   cachedNature:Object.keys(natureCache).length,
   queuedBuilds:buildQueue.length,
   instances:n,emitters:emitters.length,
   drawCalls:renderer?renderer.info.render.calls:0,
   triangles:renderer?renderer.info.render.triangles:0};
 }
};
})();
