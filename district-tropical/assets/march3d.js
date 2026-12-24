/* DISTRICT TROPICAL — marche sur la carte Monde (WebGL / Three.js)
   TOUT dans le design peint d'origine de Johan, rien d'autre :
   LE heros assis dans la selle de SA monture peinte (selle violette
   et or, buste qui sort de la selle, monture devant), porte-banniere
   du clan, colonne composee de ses heros en rotation selon la
   faction (infanterie au bouclier violet et or, cavalerie assise sur
   le cheval du District, archers, guerisseurs, catapulte peinte),
   banniere et pennon aux couleurs du clan qui ondulent.
   Colonne posee au sol sur la carte plate (ombre de contact, anneau
   du clan, poussiere), orientee dans le sens du deplacement, virages
   suivis, rebonds pas / trot / galop selon la vitesse reelle.
   Leger pour mobile : nombre de marches limite (la tienne a
   priorite), baisse de qualite automatique puis repli complet sur la
   marche peinte si l'appareil ne suit pas ou si WebGL echoue. */
(function(){
"use strict";
var TILT=34*Math.PI/180,SIN=Math.sin(TILT),COS=Math.cos(TILT);
var renderer=null,scene=null,camera=null,canvas=null,ground=null,sun=null;
var inited=false,failed=false,rafId=null,lastT=0,elapsed=0;
var marches=new Map(); /* march -> {info,chars:Map,dust,mine} */
var matCache={},geoCache={},texCache={};
var qualityStage=0,frameEma=16,stageAt=0,renderStart=0,lastRenderAt=0;
var lastError="";
var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var isMobile=function(){return window.innerWidth<760};
var MAX_MARCHES=function(){return isMobile()?2:3};
var MAX_TROOPS=function(){return isMobile()?8:12};

/* ---------- materiaux / geometries partages ---------- */
function mat(color,rough,metal,emis){
 var key=color+"|"+(rough==null?.72:rough)+"|"+(metal||0)+"|"+(emis||"");
 if(!matCache[key]){
  var m=new THREE.MeshStandardMaterial({color:new THREE.Color(color),
   roughness:rough==null?.72:rough,metalness:metal||0});
  if(emis){m.emissive=new THREE.Color(emis);m.emissiveIntensity=.85}
  matCache[key]=m;
 }
 return matCache[key];
}
function geo(key,make){
 if(!geoCache[key]){geoCache[key]=make();geoCache[key].userData.shared=true}
 return geoCache[key];
}
function M4(x,y,z,rx,ry,rz,sx,sy,sz){
 var m=new THREE.Matrix4(),q=new THREE.Quaternion()
  .setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0));
 m.compose(new THREE.Vector3(x||0,y||0,z||0),q,
  new THREE.Vector3(sx==null?1:sx,sy==null?1:sy,sz==null?1:sz));
 return m;
}
/* Part : accumule des primitives transformees, fusionnees par materiau
   en un seul maillage par segment articule (peu d'appels de dessin). */
function Part(){this.byMat=new Map()}
Part.prototype.add=function(geometry,material,matrix){
 var g=geometry.clone();if(matrix)g.applyMatrix4(matrix);
 if(!this.byMat.has(material))this.byMat.set(material,[]);
 this.byMat.get(material).push(g);return this;
};
Part.prototype.box=function(w,h,d,c,x,y,z,o){
 o=o||{};return this.add(geo("b"+w+","+h+","+d,function(){
  return new THREE.BoxGeometry(w,h,d)}),mat(c,o.rough,o.metal,o.emis),
  M4(x,y,z,o.rx,o.ry,o.rz,o.sx,o.sy,o.sz));};
Part.prototype.sph=function(r,c,x,y,z,o){
 o=o||{};return this.add(geo("s"+r,function(){
  return new THREE.SphereGeometry(r,16,12)}),mat(c,o.rough,o.metal,o.emis),
  M4(x,y,z,o.rx,o.ry,o.rz,o.sx,o.sy,o.sz));};
Part.prototype.cyl=function(rt,rb,h,c,x,y,z,o){
 o=o||{};return this.add(geo("c"+rt+","+rb+","+h,function(){
  return new THREE.CylinderGeometry(rt,rb,h,14)}),mat(c,o.rough,o.metal,o.emis),
  M4(x,y,z,o.rx,o.ry,o.rz,o.sx,o.sy,o.sz));};
Part.prototype.cone=function(r,h,c,x,y,z,o){
 o=o||{};return this.add(geo("k"+r+","+h,function(){
  return new THREE.ConeGeometry(r,h,14)}),mat(c,o.rough,o.metal,o.emis),
  M4(x,y,z,o.rx,o.ry,o.rz,o.sx,o.sy,o.sz));};
Part.prototype.caps=function(r,len,c,x,y,z,o){
 o=o||{};return this.add(geo("p"+r+","+len,function(){
  return new THREE.CapsuleGeometry(r,len,5,12)}),mat(c,o.rough,o.metal,o.emis),
  M4(x,y,z,o.rx,o.ry,o.rz,o.sx,o.sy,o.sz));};
Part.prototype.tor=function(r,tube,c,x,y,z,o){
 o=o||{};return this.add(geo("t"+r+","+tube+","+(o.arc||0),function(){
  return new THREE.TorusGeometry(r,tube,10,22,o.arc||Math.PI*2)}),
  mat(c,o.rough,o.metal,o.emis),M4(x,y,z,o.rx,o.ry,o.rz,o.sx,o.sy,o.sz));};
Part.prototype.build=function(parent,shadow){
 var self=this;
 this.byMat.forEach(function(list,material){
  var merged=list.length===1?list[0]
   :THREE.BufferGeometryUtils.mergeGeometries(list,false);
  if(list.length>1)list.forEach(function(g){g.dispose()});
  var mesh=new THREE.Mesh(merged,material);
  mesh.castShadow=shadow!==false;mesh.receiveShadow=false;
  parent.add(mesh);
 });
 this.byMat.clear();return parent;
};
function grp(parent,x,y,z){
 var g=new THREE.Group();g.position.set(x||0,y||0,z||0);
 if(parent)parent.add(g);return g;
}
function shade(hex,f){
 var c=new THREE.Color(hex);c.multiplyScalar(f);
 return "#"+c.getHexString();
}
function mixc(a,b,f){
 var c=new THREE.Color(a).lerp(new THREE.Color(b),f);
 return "#"+c.getHexString();
}

/* ---------- textures peintes (banniere, cape, bouclier, ombre) ---------- */
function canvasTex(key,w,h,draw){
 if(texCache[key])return texCache[key];
 var cv=document.createElement("canvas");cv.width=w;cv.height=h;
 draw(cv.getContext("2d"),w,h);
 var tex=new THREE.CanvasTexture(cv);
 tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
 texCache[key]=tex;return tex;
}
function drawCrown(cx,x,y,s,color){
 cx.fillStyle=color;cx.beginPath();
 cx.moveTo(x-s,y+s*.55);cx.lineTo(x-s,y-s*.35);cx.lineTo(x-s*.45,y+s*.05);
 cx.lineTo(x,y-s*.7);cx.lineTo(x+s*.45,y+s*.05);cx.lineTo(x+s,y-s*.35);
 cx.lineTo(x+s,y+s*.55);cx.closePath();cx.fill();
 cx.fillRect(x-s,y+s*.62,s*2,s*.22);
}
function flagTexture(tag,color,accent){
 return canvasTex("flag|"+tag+"|"+color+"|"+accent,320,200,function(cx,w,h){
  var g=cx.createLinearGradient(0,0,w,h);
  g.addColorStop(0,mixc(color,"#ffffff",.22));g.addColorStop(.55,color);
  g.addColorStop(1,shade(color,.55));
  cx.fillStyle=g;cx.fillRect(0,0,w,h);
  /* queue d'hirondelle transparente au bout */
  cx.globalCompositeOperation="destination-out";
  cx.beginPath();cx.moveTo(w,h*.28);cx.lineTo(w-58,h/2);cx.lineTo(w,h*.72);
  cx.closePath();cx.fill();
  cx.globalCompositeOperation="source-over";
  cx.strokeStyle=accent;cx.lineWidth=10;cx.strokeRect(7,7,w-14,h-14);
  cx.strokeStyle="rgba(255,255,255,.55)";cx.lineWidth=3;
  cx.strokeRect(20,20,w-40,h-40);
  drawCrown(cx,86,58,34,accent);
  cx.fillStyle="#fff6e0";cx.font="900 84px system-ui,sans-serif";
  cx.textAlign="center";cx.textBaseline="middle";
  cx.shadowColor="rgba(0,0,0,.55)";cx.shadowBlur=6;cx.shadowOffsetY=4;
  cx.fillText(tag||"DT",168,132);
  cx.shadowBlur=0;cx.shadowOffsetY=0;
  cx.fillStyle=accent;
  for(var i=0;i<7;i++){var fx=16+i*44;
   cx.beginPath();cx.moveTo(fx,h-4);cx.lineTo(fx+14,h-4);cx.lineTo(fx+7,h-24);
   cx.closePath();cx.fill()}
 });
}
function capeTexture(pal){
 return canvasTex("cape|"+pal.secondary+"|"+pal.accent,192,256,function(cx,w,h){
  var g=cx.createLinearGradient(0,0,0,h);
  g.addColorStop(0,mixc(pal.secondary,"#ffffff",.14));
  g.addColorStop(1,shade(pal.secondary,.5));
  cx.fillStyle=g;cx.fillRect(0,0,w,h);
  cx.strokeStyle=pal.accent;cx.lineWidth=9;cx.strokeRect(6,6,w-12,h-12);
  drawCrown(cx,w/2,86,42,pal.accent);
  cx.fillStyle=pal.accent;cx.beginPath();
  cx.arc(w/2,168,17,0,Math.PI*2);cx.fill();
  cx.fillStyle=shade(pal.secondary,.6);cx.beginPath();
  cx.arc(w/2,168,9,0,Math.PI*2);cx.fill();
 });
}
function shieldTexture(pal){
 return canvasTex("shield|"+pal.primary+"|"+pal.secondary+"|"+pal.accent,
  192,256,function(cx,w,h){
  var g=cx.createLinearGradient(0,0,w,h);
  g.addColorStop(0,mixc(pal.secondary,"#ffffff",.25));
  g.addColorStop(.6,pal.secondary);g.addColorStop(1,shade(pal.primary,1.15));
  cx.fillStyle=g;cx.fillRect(0,0,w,h);
  cx.fillStyle=pal.primary;cx.fillRect(w/2-17,0,34,h);
  cx.strokeStyle=pal.accent;cx.lineWidth=12;cx.strokeRect(7,7,w-14,h-14);
  drawCrown(cx,w/2,74,38,pal.accent);
  cx.fillStyle=pal.accent;cx.beginPath();
  cx.arc(w/2,158,25,0,Math.PI*2);cx.fill();
  cx.fillStyle="#fff6e0";cx.beginPath();
  cx.arc(w/2-7,150,9,0,Math.PI*2);cx.fill();
 });
}
function blobTexture(){
 return canvasTex("blob",128,128,function(cx,w,h){
  var g=cx.createRadialGradient(64,64,4,64,64,62);
  g.addColorStop(0,"rgba(10,18,8,.52)");g.addColorStop(.62,"rgba(10,18,8,.30)");
  g.addColorStop(1,"rgba(10,18,8,0)");
  cx.fillStyle=g;cx.fillRect(0,0,w,h);
 });
}
var blobGeo=null,ringGeo=null;
function groundBlob(wrap,w,opacity){
 if(!blobGeo){blobGeo=new THREE.PlaneGeometry(1,1);blobGeo.userData.shared=true}
 var m=new THREE.Mesh(blobGeo,new THREE.MeshBasicMaterial({
  map:blobTexture(),transparent:true,opacity:opacity==null?.9:opacity,
  depthWrite:false}));
 m.rotation.x=-Math.PI/2;m.position.y=1.6;m.scale.set(w,w*.46/COS,1);
 m.renderOrder=1;wrap.add(m);return m;
}
function clanRing(wrap,w,color){
 if(!ringGeo){ringGeo=new THREE.RingGeometry(.9,1,40);ringGeo.userData.shared=true}
 var m=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({
  color:new THREE.Color(color),transparent:true,opacity:.85,
  depthWrite:false,side:THREE.DoubleSide}));
 m.rotation.x=-Math.PI/2;m.position.y=2.4;m.scale.set(w,w*.46/COS,1);
 m.renderOrder=2;wrap.add(m);return m;
}
/* tissu ondule : cape, banniere, pennon (vertices animes) */
function cloth(w,h,segX,segY,material){
 var g=new THREE.PlaneGeometry(w,h,segX,segY);
 var mesh=new THREE.Mesh(g,material);
 mesh.castShadow=true;
 return{mesh:mesh,geo:g,base:g.attributes.position.array.slice(),w:w,h:h};
}
function waveCloth(c,t,amp,freq,anchor){
 /* anchor "left" : fixe a gauche, libre a droite ; "top" : fixe en haut */
 var pos=c.geo.attributes.position,base=c.base;
 for(var i=0;i<pos.count;i++){
  var bx=base[i*3],by=base[i*3+1];
  var f=anchor==="top"?(.5-by/c.h):(bx/c.w+.5);
  pos.setZ(i,Math.sin(bx*freq-t)*amp*f
   +Math.sin(by*3.1-t*.72)*amp*.35*f);
 }
 pos.needsUpdate=true;c.geo.computeVertexNormals();
}

/* ---------- traits des heros (chef reconnaissable) ---------- */
/* Chaque heros garde SON design peint : traits, tenue, couleurs et
   accessoire signature (micro, vinyle, casquette a son nom, medaillon).
   Le chef et l'adjoint de marche sont donc reconnaissables, pas des
   chevaliers generiques. */
var HERO_LOOK={
 s2f:{skin:"#e8b08a",hair:"#211a16",beard:true,chain:true,slick:true,
  outfit:{jacket:"#15151c",shirt:"#f5f2ea",pants:"#17171f",shoes:"#ffffff",
   trim:"#e8b93c",hoodie:"#f5f2ea",item:"point"}},
 koko:{skin:"#d9b48c",fur:"#5a3d24",cap:"#111116",capText:"KOKO",glasses:true,
  ears:"round",muzzle:"#d9b48c",chain:true,
  outfit:{jacket:"#14532d",shirt:"#111116",pants:"#1c2430",shoes:"#d9a441",
   trim:"#e8b93c",floral:"#ff8a2b",pendant:"K",item:"mic",mic:"#22222a"}},
 fifi:{skin:"#8fbf6a",fur:"#3f7a3a",snout:"croc",cap:"#111116",capText:"FIFI",
  glasses:true,chain:true,armColor:"#5da24a",tail:"croc",
  outfit:{jacket:"#15151c",shirt:"#6aa84f",pants:"#14141a",shoes:"#1a1a20",
   trim:"#e8b93c",vest:true,pendant:"F",item:"peace"}},
 momo:{skin:"#c9a06a",fur:"#7a5230",cap:"#111116",capText:"MOMO",phones:true,
  phoneColor:"#e8b93c",glasses:true,ears:"round",muzzle:"#c9a06a",chain:true,
  outfit:{jacket:"#15151c",shirt:"#15151c",pants:"#14141a",shoes:"#1a1a20",
   trim:"#e8b93c",hoodie:"#15151c",pendant:"M",item:"pad"}},
 thai:{skin:"#9aa0ac",fur:"#8a8f9a",trunk:true,ears:"big",band:true,
  bandText:"THAÏ-THAÏ",chain:true,armColor:"#8a8f9a",
  outfit:{jacket:"#8a8f9a",shirt:"#9aa0ac",pants:"#3b2a6b",shoes:"#8a8f9a",
   trim:"#ffd23c",bare:true,pendant:"H",item:"stick"}},
 alybaby:{skin:"#f2d492",fur:"#e8c87a",ossicones:true,cap:"#ff5fa2",
  capText:"ALYBABY",bow:"#ff8ac2",spots:true,chain:true,
  outfit:{jacket:"#1a1218",shirt:"#1a1218",pants:"#f2d492",shoes:"#ff5fa2",
   trim:"#ff5fa2",skirt:"#ff5fa2",pendant:"A",item:"mic",mic:"#ff5fa2"}},
 djindy:{skin:"#e8b08a",hair:"#9aa0ac",beard:true,beardColor:"#8a8f9a",
  chain:true,phones:true,phoneColor:"#e8b93c",slick:true,
  outfit:{jacket:"#15151c",shirt:"#111116",pants:"#14141a",shoes:"#1a1a20",
   trim:"#e8b93c",item:"vinyl",label:"#e8b93c"}},
 chipi:{skin:"#f4ead8",fur:"#f0e8da",ears:"cat",hat:"straw",eyes:"#2b7fff",
  chain:true,tail:"cat",
  outfit:{jacket:"#1a1a20",shirt:"#f4ead8",pants:"#14141a",shoes:"#14141a",
   trim:"#e8b93c",vest:true,bowtie:"#14141a",item:"stick"}},
 riri:{skin:"#f0e0c8",fur:"#c9b090",spikes:true,cap:"#d92b2b",capText:"RIRI",
  glasses:true,
  outfit:{jacket:"#f0e6d2",shirt:"#ffffff",pants:"#f0e6d2",shoes:"#ffffff",
   trim:"#d9c9a8",pendant:"♥",pendantColor:"#d92b2b",item:"point"}},
 pirate:{skin:"#e8b08a",hair:"#2a211c",beard:true,hat:"pirate",feather:"#d92b2b",
  glasses:true,glassesGlow:"#38e8ff",chain:true,
  outfit:{jacket:"#14141c",shirt:"#0d0d12",pants:"#14141a",shoes:"#0d0d12",
   trim:"#38e8ff",coat:true,item:"saber"}},
 koro:{skin:"#8a5a3b",hair:"#2a1c10",dreads:true,glasses:true,chain:true,
  outfit:{jacket:"#1f9d6c",shirt:"#ffd23c",pants:"#e8dcc0",shoes:"#f0e6d2",
   trim:"#d92b2b",floral:"#ffd23c",pendant:"☀",item:"guitar",guitar:"#c98a3c"}},
 lola:{skin:"#8a5a3b",hair:"#1c1008",hairLong:true,flower:"#fff3c4",
  outfit:{jacket:"#0e5a6b",shirt:"#12809c",pants:"#0e5a6b",shoes:"#e8b93c",
   trim:"#ffb35e",dress:"#0e7a8a",item:"mic",mic:"#c9cfdd"}},
 milo:{skin:"#e8b08a",hair:"#171321",hat:"fedora",
  outfit:{jacket:"#171321",shirt:"#0d0d16",pants:"#111116",shoes:"#0d0d16",
   trim:"#ff5fa2",floral:"#38e8ff",item:"point"}},
 axelvolt:{skin:"#e8b08a",hair:"#171321",mohawk:"#ff2b4a",
  outfit:{jacket:"#14141c",shirt:"#0c0c12",pants:"#111116",shoes:"#7b2ff2",
   trim:"#ff2b4a",item:"guitar",guitar:"#7b2ff2"}},
 nyxascratch:{skin:"#e8b08a",hair:"#3a1a6b",hairLong:true,phones:true,
  phoneColor:"#38e8ff",
  outfit:{jacket:"#0d0d1c",shirt:"#0a0a18",pants:"#0d0d1c",shoes:"#38e8ff",
   trim:"#38e8ff",neon:true,item:"vinyl",label:"#c44aff"}},
 vespera:{skin:"#f0c8a0",hair:"#141014",hairLong:true,
  outfit:{jacket:"#2a0d16",shirt:"#8f1d2c",pants:"#160a10",shoes:"#141014",
   trim:"#ff4a5c",dress:"#5c1220",item:"mic",mic:"#c9cfdd"}},
 rustyriff:{skin:"#c98a5e",hair:"#4a2c14",beard:true,beardColor:"#a84a1f",
  outfit:{jacket:"#8a4a1f",shirt:"#1c120a",pants:"#3a2412",shoes:"#4a2c14",
   trim:"#ff8a3c",spiked:true,item:"bass",guitar:"#6b3a1a"}},
 kobalt:{skin:"#e8b08a",hair:"#1450c8",mohawk:"#2277ff",
  outfit:{jacket:"#e86a10",shirt:"#14141c",pants:"#14141c",shoes:"#e86a10",
   trim:"#14141c",item:"sticks"}},
 morgana:{skin:"#f0c8a0",hair:"#d8dce8",hairLong:true,
  outfit:{jacket:"#241436",shirt:"#3a1a6b",pants:"#120a20",shoes:"#6a1a9a",
   trim:"#c44aff",dress:"#3a1a6b",item:"bass",guitar:"#6a1a9a"}},
 grimreverb:{skin:"#e8b08a",hair:"#0d0d0d",hairLong:true,beard:true,
  outfit:{jacket:"#111116",shirt:"#241436",pants:"#111116",shoes:"#0d0d0d",
   trim:"#ff6a2b",coat:true,item:"flamemic"}},
 zylo:{skin:"#3a4a5a",hair:"#14506a",hood:true,mask:true,
  outfit:{jacket:"#0d1420",shirt:"#081018",pants:"#0d1420",shoes:"#0d1420",
   trim:"#38e8ff",neon:true,coat:true,item:"keytar"}},
 pixelvenom:{skin:"#f0c8a0",hair:"#1c1028",hairLong:true,catPhones:true,
  outfit:{jacket:"#1a0d24",shirt:"#100a1c",pants:"#1a0d24",shoes:"#ff5fa2",
   trim:"#ff5fa2",neon:true,item:"cube"}},
 tami:{skin:"#8a5a3b",hair:"#1c1008",hairLong:true,flower:"#ff8a3c",
  outfit:{jacket:"#0e9db5",shirt:"#12b5cc",pants:"#0e7a8a",shoes:"#e8b93c",
   trim:"#ffb35e",skirt:"#0e9db5",item:"sticks"}},
 safira:{skin:"#f0c8a0",hair:"#2a1458",hairLong:true,
  outfit:{jacket:"#1a0d33",shirt:"#120a20",pants:"#120a20",shoes:"#6a1a9a",
   trim:"#c44aff",dress:"#2a1458",item:"violin"}},
 vulkane:{skin:"#8a5a3b",fur:"#4a3a34",horns:true,lava:true,
  outfit:{jacket:"#3a2418",shirt:"#8a5a3b",pants:"#8f2c07",shoes:"#2a1a10",
   trim:"#ff8a3c",bare:true,spiked:true,item:"hammer"}},
 ouf:{skin:"#8a5a3b",hair:"#0a0a0c",hood:true,mask:true,
  outfit:{jacket:"#0a0a0c",shirt:"#111116",pants:"#0a0a0c",shoes:"#0a0a0c",
   trim:"#e8b93c",item:"mic"}},
 aurelia:{skin:"#f0c8a0",hair:"#1c1430",hairLong:true,crown:true,
  outfit:{jacket:"#241436",shirt:"#120a20",pants:"#120a20",shoes:"#e8b93c",
   trim:"#ffd95e",dress:"#3a1a6b",item:"mic",mic:"#e8b93c"}}
};

/* texte peint sur casquette / medaillon (FIFI, KOKO, MOMO, RIRI, lettre) */
function textPlane(text,color,w,h,bg){
 var tex=canvasTex("txt|"+text+"|"+color+"|"+(bg||""),256,96,function(cx,cw,ch){
  if(bg){cx.fillStyle=bg;cx.beginPath();cx.arc(cw/2,ch/2,44,0,Math.PI*2);cx.fill();
   cx.strokeStyle=color;cx.lineWidth=5;cx.stroke()}
  cx.fillStyle=color;cx.textAlign="center";cx.textBaseline="middle";
  var fs=text.length>4?44:text.length>2?58:76;
  cx.font="900 "+fs+"px system-ui,sans-serif";
  cx.shadowColor="rgba(0,0,0,.6)";cx.shadowBlur=4;cx.shadowOffsetY=2;
  cx.fillText(text,cw/2,ch/2+2);
 });
 var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
  new THREE.MeshStandardMaterial({map:tex,transparent:true,roughness:.6,
   alphaTest:.08,side:THREE.DoubleSide}));
 m.castShadow=false;return m;
}
function buildHead(pal,look,opts){
 opts=opts||{};
 var head=new THREE.Group(),p=new Part();
 var skin=look.skin||"#e8b08a";
 p.sph(.225,skin,0,0,0,{rough:.62,sx:.94,sy:1.06,sz:.96});
 p.sph(.1,skin,0,-.13,.1,{rough:.62,sx:1.05,sy:.8,sz:.9}); /* machoire */
 if(look.snout==="croc"){
  p.box(.3,.15,.46,look.fur,0,-.1,.3,{rough:.7});
  p.box(.26,.09,.4,mixc(look.fur,"#ffffff",.35),0,-.2,.28,{rough:.7});
  for(var ti=0;ti<5;ti++){
   p.cone(.022,.07,"#fff6e0",-.11+ti*.055,-.19,.44,{rx:Math.PI,rough:.4});
   p.cone(.02,.06,"#fff6e0",-.11+ti*.055,-.16,.2,{rough:.4});
  }
  p.sph(.035,"#14100c",-.07,-.02,.5,{});p.sph(.035,"#14100c",.07,-.02,.5,{});
 }else if(look.trunk){
  p.caps(.075,.3,look.fur,0,-.22,.24,{rx:.5,rough:.75});
  p.caps(.06,.26,look.fur,0,-.48,.34,{rx:-.25,rough:.75});
  p.cone(.16,.3,"#fff6e0",-.17,-.2,.2,{rx:2.6,rz:.5,rough:.4});
  p.cone(.16,.3,"#fff6e0",.17,-.2,.2,{rx:2.6,rz:-.5,rough:.4});
 }else{
  p.sph(.045,shade(skin,.92),0,-.045,.215,{rough:.6,sx:.8,sy:1.15,sz:.8});
 }
 /* yeux + sourcils (sauf lunettes / masque) */
 if(!look.glasses&&!look.mask){
  [-1,1].forEach(function(sd){
   p.sph(.034,"#ffffff",sd*.085,.035,.195,{rough:.3,sx:1,sy:1.2,sz:.55});
   p.sph(.021,look.eyes||"#14100c",sd*.085,.04,.222,{rough:.25});
   p.box(.075,.018,.02,look.hair||look.fur||"#2a211c",sd*.088,.105,.2,
    {rz:sd*-.18,rough:.8});
  });
 }
 if(look.glasses){
  var lens=look.glassesGlow||"#1a1a24";
  p.box(.35,.09,.05,"#0d0d12",0,.04,.2,{rough:.25,metal:.3});
  p.box(.14,.06,.02,lens,-.09,.045,.228,
   {rough:.15,metal:.6,emis:look.glassesGlow?shade(lens,.45):""});
  p.box(.14,.06,.02,lens,.09,.045,.228,
   {rough:.15,metal:.6,emis:look.glassesGlow?shade(lens,.45):""});
  p.box(.05,.02,.02,"#e8b93c",0,.07,.225,{rough:.3,metal:.8});
 }
 if(look.mask)p.box(.36,.17,.06,pal.primary,0,.05,.19,{rough:.4,metal:.4});
 if(look.patch){
  p.cyl(.065,.065,.03,"#101018",.09,.04,.21,{rx:Math.PI/2,rough:.6});
  p.box(.4,.035,.02,"#101018",0,.1,.18,{rz:.5,rough:.6});
 }
 if(look.muzzle){
  p.sph(.13,look.muzzle,0,-.11,.15,{rough:.8,sx:1.05,sy:.78,sz:.85});
  p.sph(.045,"#2a1a10",0,-.055,.26,{rough:.5,sx:1.25,sy:.7,sz:.7});
  p.box(.09,.018,.02,"#5a3d24",0,-.16,.24,{rough:.8});
 }
 if(look.beard){
  var bc=look.beardColor||look.hair||"#2a211c";
  p.sph(.155,bc,0,-.185,.07,{rough:.92,sx:1.05,sy:.8,sz:.9});
  p.sph(.09,bc,0,-.13,.16,{rough:.92,sx:.85,sy:.7,sz:.7});
  [-1,1].forEach(function(sd){
   p.sph(.07,bc,sd*.15,-.08,.1,{rough:.92,sx:.6,sy:1.1,sz:.8})});
 }
 if(look.ears==="round")[-1,1].forEach(function(sd){
  p.sph(.095,look.fur||skin,sd*.23,.1,-.02,{rough:.85,sx:.45,sy:1,sz:1});
  p.sph(.055,mixc(look.fur||skin,"#ffb3c8",.5),sd*.265,.1,-.02,
   {rough:.8,sx:.3,sy:1,sz:1});
 });
 if(look.ears==="cat")[-1,1].forEach(function(sd){
  p.cone(.085,.2,look.fur,sd*.14,.26,-.02,{rz:sd*-.25,rough:.85});
  p.cone(.045,.11,"#ffb3c8",sd*.14,.25,.03,{rz:sd*-.25,rough:.8});
 });
 if(look.ears==="big")[-1,1].forEach(function(sd){
  p.sph(.21,look.fur,sd*.27,-.02,-.06,{rough:.8,sx:.32,sy:1.15,sz:1});
  p.sph(.15,mixc(look.fur,"#ffb3c8",.45),sd*.31,-.02,-.03,
   {rough:.8,sx:.2,sy:1.05,sz:.9});
 });
 if(look.ossicones)[-1,1].forEach(function(sd){
  p.cyl(.032,.042,.17,look.fur,sd*.1,.3,-.02,{rz:sd*-.18,rough:.8});
  p.sph(.052,"#8a5a2b",sd*.13,.4,-.02,{rough:.75});
  p.sph(.09,look.fur,sd*.24,.12,-.02,{rough:.85,sx:.4,sy:.8,sz:1});
 });
 if(look.spots)[[-.14,.12,.14],[.15,.02,.15],[-.05,-.12,.19],[.12,.16,.1]]
  .forEach(function(s){p.sph(.045,"#b5762e",s[0],s[1],s[2],
   {rough:.8,sx:1,sy:1,sz:.4})});
 if(look.mane)p.sph(.34,look.mane,0,.02,-.1,{rough:.95,sx:1,sy:1.12,sz:.72});
 if(look.spikes)for(var si=0;si<7;si++){
  var a=-.9+si*.3;
  p.cone(.05,.24,"#6b4a2f",Math.sin(a)*.2,.12+Math.cos(a)*.14,-.14,
   {rx:-.7,rz:-Math.sin(a)*.7,rough:.9});
 }
 if(look.horns)[-1,1].forEach(function(sd){
  p.cone(.06,.34,"#2a211c",sd*.2,.24,-.04,{rz:sd*-.85,rough:.55});
 });
 if(look.lava)[[-.1,.14,.16],[.12,-.02,.18],[0,-.16,.16]].forEach(function(s){
  p.box(.09,.025,.02,"#ff6a2b",s[0],s[1],s[2],{rz:.6,emis:"#ff4400",rough:.4});
 });
 /* cheveux / coiffes */
 if(opts.helm){
  var helmC=opts.helmColor||pal.accent;
  p.sph(.245,helmC,0,.075,-.025,{rough:.34,metal:.62,sx:1,sy:.8,sz:1});
  p.cyl(.25,.255,.07,shade(helmC,.8),0,.045,-.01,{rough:.38,metal:.6});
  p.box(.05,.17,.03,helmC,0,-.05,.225,{rough:.34,metal:.62}); /* nasal */
  [-1,1].forEach(function(sd){
   p.box(.03,.16,.15,helmC,sd*.205,-.06,.05,{rough:.38,metal:.6});
  });
  if(opts.crest==="mohawk"){
   for(var ci=0;ci<5;ci++)p.box(.045,.17,.13,pal.secondary,0,.3,-.16+ci*.085,
    {rx:-.25+ci*.12,rough:.85});
  }else if(opts.crest==="transverse"){
   p.box(.42,.15,.05,pal.secondary,0,.31,-.02,{rough:.85});
  }else if(opts.crest){
   p.cone(.06,.26,pal.secondary,0,.34,-.06,{rx:-.35,rough:.85});
  }
  p.sph(.045,pal.secondary,0,.16,.21,{rough:.3,emis:shade(pal.secondary,.4)});
 }else if(look.crown){
  p.cyl(.185,.205,.13,"#ffd95e",0,.24,0,{rough:.28,metal:.85});
  for(var ki=0;ki<6;ki++){
   var ka=ki/6*Math.PI*2;
   p.cone(.045,.17,"#ffd95e",Math.sin(ka)*.17,.37,Math.cos(ka)*.17,
    {rough:.28,metal:.85});
  }
  p.sph(.05,pal.secondary,0,.25,.2,{rough:.25,emis:shade(pal.secondary,.35)});
  if(look.hair)p.sph(.23,look.hair,0,.1,-.06,{rough:.9,sx:1,sy:.72,sz:1});
 }else if(look.cap){
  p.sph(.245,look.cap,0,.1,-.02,{rough:.75,sx:1,sy:.74,sz:1});
  p.box(.32,.035,.22,look.cap,0,.125,.28,{rx:.14,rough:.75});
  p.sph(.04,shade(look.cap,.7),0,.275,-.02,{rough:.7});
  if(look.bow)[-1,1].forEach(function(sd){
   p.cone(.07,.16,look.bow,sd*.13,.3,.06,{rz:sd*1.25,rough:.7,sx:1,sy:1,sz:.55})});
 }else if(look.hat==="pirate"){
  p.cyl(.31,.33,.05,"#171321",0,.17,0,{rough:.7});
  p.sph(.22,"#171321",0,.2,0,{rough:.7,sx:1,sy:.75,sz:1});
  p.sph(.06,"#fff6e0",0,.24,.2,{rough:.5,sx:1,sy:1.1,sz:.5});
  if(look.feather)for(var fi=0;fi<3;fi++)
   p.cone(.045,.34,look.feather,.2+fi*.045,.42,-.06-fi*.03,
    {rz:-.5-fi*.18,rx:-.25,rough:.85,sx:1,sy:1,sz:.4});
 }else if(look.hat==="straw"){
  p.cyl(.34,.36,.035,"#e8cf8f",0,.16,0,{rough:.85});
  p.cyl(.19,.22,.15,"#e8cf8f",0,.24,0,{rough:.85});
  p.cyl(.225,.225,.05,"#6b4423",0,.19,0,{rough:.8});
 }else if(look.hat==="fedora"){
  p.cyl(.32,.34,.04,pal.primary,0,.16,0,{rough:.7});
  p.cyl(.19,.21,.17,pal.primary,0,.25,0,{rough:.7});
  p.cyl(.215,.215,.05,pal.accent,0,.2,0,{rough:.5});
 }else if(look.hood){
  p.cone(.29,.5,pal.primary,0,.17,-.06,{rough:.85,sx:1,sy:1,sz:1});
  p.tor(.21,.035,pal.accent,0,.08,.08,{rx:.35,rough:.5});
 }else if(look.mohawk){
  for(var mi=0;mi<6;mi++)p.box(.05,.24,.12,look.mohawk,0,.3,-.18+mi*.075,
   {rx:-.3+mi*.13,rough:.85});
  if(look.hair)p.sph(.23,look.hair,0,.08,-.05,{rough:.9,sx:1,sy:.7,sz:1});
 }else if(look.hairLong){
  p.sph(.24,look.hair,0,.1,-.05,{rough:.88,sx:1,sy:.85,sz:1});
  p.box(.42,.62,.14,look.hair,0,-.22,-.18,{rx:.1,rough:.88});
 }else if(look.band){
  p.cyl(.235,.24,.09,pal.accent,0,.16,0,{rough:.5,metal:.3});
  p.sph(.05,pal.secondary,0,.16,.23,{rough:.3,emis:shade(pal.secondary,.35)});
  if(look.hair)p.sph(.23,look.hair,0,.14,-.06,{rough:.9,sx:1,sy:.62,sz:1});
 }else if(look.slick){
  p.sph(.238,look.hair,0,.115,-.05,{rough:.72,sx:1,sy:.72,sz:1});
  p.box(.36,.09,.16,look.hair,0,.225,.08,{rx:-.42,rough:.72});
  [-1,1].forEach(function(sd){
   p.box(.05,.2,.16,look.hair,sd*.215,.02,-.02,{rough:.8})});
 }else if(look.dreads){
  p.sph(.24,look.hair,0,.12,-.05,{rough:.92,sx:1,sy:.75,sz:1});
  for(var di2=0;di2<8;di2++){
   var da=di2/8*Math.PI*2;
   p.caps(.035,.34,look.hair,Math.sin(da)*.21,-.12,Math.cos(da)*.21-.03,
    {rz:Math.sin(da)*.22,rx:-Math.cos(da)*.18,rough:.92});
  }
 }else if(look.hair){
  p.sph(.235,look.hair,0,.1,-.045,{rough:.9,sx:1,sy:.74,sz:1});
  p.box(.34,.1,.08,look.hair,0,.2,.13,{rx:-.3,rough:.9});
 }else if(look.fur){
  p.sph(.23,look.fur,0,.12,-.05,{rough:.9,sx:1,sy:.66,sz:1});
 }
 if(look.flower){
  for(var fl=0;fl<5;fl++){
   var fa=fl/5*Math.PI*2;
   p.sph(.05,look.flower,.19+Math.cos(fa)*.055,.24+Math.sin(fa)*.055,.1,
    {rough:.7,sx:1,sy:1,sz:.5});
  }
  p.sph(.04,"#ff8a2b",.19,.24,.13,{rough:.6});
 }
 if(look.catPhones){
  p.tor(.245,.032,"#1a0d24",0,.12,0,{ry:Math.PI/2,rough:.5});
  [-1,1].forEach(function(sd){
   p.cone(.075,.17,"#1a0d24",sd*.16,.3,-.02,{rz:sd*-.2,rough:.7});
   p.cone(.04,.1,"#ff5fa2",sd*.16,.29,.03,{rz:sd*-.2,rough:.7,
    emis:"#7a1a4a"});
   p.cyl(.09,.09,.07,"#ff5fa2",sd*.245,.02,0,
    {rz:Math.PI/2,rough:.45,emis:"#5c1030"});
  });
 }
 if(look.phones){
  var phc=look.phoneColor||pal.secondary;
  p.tor(.245,.035,"#171321",0,.1,0,{ry:Math.PI/2,rough:.5});
  [-1,1].forEach(function(sd){
   p.cyl(.1,.1,.075,phc,sd*.245,.02,0,
    {rz:Math.PI/2,rough:.4,metal:.35,emis:shade(phc,.28)});
   p.cyl(.055,.055,.085,"#171321",sd*.255,.02,0,{rz:Math.PI/2,rough:.5});
  });
 }
 p.build(head);
 if(look.capText&&!opts.helm){
  var capLab=textPlane(look.capText,"#ffd95e",.34,.13);
  capLab.position.set(0,.19,.252);capLab.rotation.x=-.28;head.add(capLab);
 }
 if(look.bandText&&!opts.helm){
  var bandLab=textPlane(look.bandText,"#ffd95e",.36,.12);
  bandLab.position.set(0,.16,.252);bandLab.rotation.x=-.15;head.add(bandLab);
 }
 head.position.set(0,opts.y||1.84,0);
 return head;
}

/* ---------- soldat articule (face +Z, pieds a y=0) ---------- */
var SKINS=["#e8b08a","#c98a5e","#8a5a3b","#f0c8a0","#6b4429"];
function buildSoldier(pal,opts){
 opts=opts||{};
 var type=opts.type||"inf";
 var g=new THREE.Group(),bob=grp(g);
 var skin=opts.skin||SKINS[0];
 var clothCol=type==="heal"?(pal.soft||"#f4f1e6"):pal.secondary;
 var armor=type==="inf"||type==="cav"||type==="banner";
 /* jambes articulees */
 function leg(side){
  var hip=grp(bob,side*.145,.98,0),p=new Part();
  p.caps(.105,.34,type==="heal"?clothCol:pal.primary,0,-.24,0,{rough:.85});
  p.sph(.1,type==="heal"?clothCol:pal.primary,0,-.02,0,{rough:.85});
  p.build(hip);
  var knee=grp(hip,0,-.48,0),q=new Part();
  q.caps(.085,.3,type==="heal"?clothCol:shade(pal.primary,1.25),0,-.2,0,{rough:.85});
  q.cyl(.105,.115,.13,"#4a3319",0,-.38,0,{rough:.8}); /* revers botte */
  q.box(.16,.1,.3,"#241708",0,-.46,.06,{rough:.75});
  q.box(.17,.045,.32,"#171008",0,-.5,.07,{rough:.8});
  if(armor)q.sph(.09,pal.accent,0,-.02,.07,{rough:.38,metal:.55,sx:1,sy:1,sz:.6});
  q.build(knee);
  return{hip:hip,knee:knee};
 }
 var legL=leg(-1),legR=leg(1);
 /* torse */
 var tp=new Part();
 if(type==="heal"){
  tp.cone(.37,.95,clothCol,0,.78,0,{rough:.85});
  tp.cyl(.3,.37,.16,pal.secondary,0,.36,0,{rough:.8});
  tp.tor(.31,.03,pal.accent,0,.46,0,{rx:Math.PI/2,rough:.45});
 }
 tp.caps(.28,.38,clothCol,0,1.32,0,{rough:.7,sx:1.08,sy:1,sz:.82});
 if(armor){
  tp.sph(.3,shade(pal.secondary,1.12),0,1.42,.03,
   {rough:.42,metal:.35,sx:1.05,sy:.95,sz:.8});
  tp.box(.07,.42,.05,pal.accent,0,1.36,.26,{rough:.35,metal:.6});
  [-1,1].forEach(function(sd){
   tp.sph(.16,pal.accent,sd*.36,1.56,0,{rough:.36,metal:.6,sx:1,sy:.72,sz:1});
   tp.sph(.13,shade(pal.accent,.82),sd*.39,1.47,0,{rough:.4,metal:.55,sx:1,sy:.6,sz:1});
  });
  for(var ti=-2;ti<=2;ti++)
   tp.box(.13,.24,.04,pal.primary,ti*.13,.9,.2,{rx:.22,rough:.7});
 }else{
  tp.box(.5,.14,.36,pal.primary,0,1.08,0,{rough:.75});
  tp.box(.44,.3,.05,shade(clothCol,.82),0,1.4,.22,{rough:.8});
 }
 tp.cyl(.29,.31,.13,"#4a3319",0,1.04,0,{rough:.8,sx:1,sy:1,sz:.85});
 tp.box(.14,.1,.05,pal.accent,0,1.04,.26,{rough:.32,metal:.7});
 tp.sph(.085,pal.accent,0,1.5,.25,{rough:.3,metal:.4,emis:shade(pal.accent,.3),
  sx:1,sy:1,sz:.55});
 if(opts.chain)tp.tor(.17,.028,"#ffd95e",0,1.56,.13,
  {rx:.5,rough:.3,metal:.85});
 if(type==="arch"){
  tp.box(.34,.42,.16,"#6b4423",.16,1.34,-.3,{rz:.18,rough:.85}); /* carquois */
  for(var ai=0;ai<3;ai++){
   tp.cyl(.016,.016,.4,"#8a5a34",.08+ai*.08,1.66,-.32,{rz:.18,rough:.8});
   tp.cone(.045,.12,pal.accent,.05+ai*.08,1.88,-.32,{rz:.18,rough:.7});
  }
  tp.box(.2,.24,.1,"#6b4423",-.3,1.02,.14,{rough:.85}); /* sacoche */
 }
 if(type==="heal"){
  tp.box(.12,.55,.05,pal.secondary,0,1.34,.24,{rz:.6,rough:.8});
  tp.box(.2,.26,.1,"#2e9e6b",.3,1.04,.12,{rough:.8});
  tp.sph(.05,"#3fe0a0",.3,1.1,.19,{rough:.3,emis:"#1d7a52"});
 }
 tp.build(bob);
 /* bras articules */
 function arm(side){
  var sh=grp(bob,side*.37,1.52,0),p=new Part();
  p.caps(.095,.26,clothCol,0,-.18,0,{rough:.75});
  p.sph(.1,clothCol,0,-.02,0,{rough:.75});
  p.build(sh);
  var el=grp(sh,0,-.38,0),q=new Part();
  q.caps(.08,.24,armor?shade(pal.secondary,1.05):skin,0,-.16,0,{rough:.7});
  q.cyl(.09,.095,.1,"#4a3319",0,-.3,0,{rough:.8});
  q.sph(.09,skin,0,-.42,0,{rough:.62});
  q.build(el);
  return{sh:sh,el:el,hand:grp(el,0,-.42,0)};
 }
 var armL=arm(-1),armR=arm(1);
 /* tete */
 var look=opts.look||{skin:skin};
 var headOpts={y:1.86};
 if(type==="inf"){headOpts.helm=true;headOpts.crest="transverse"}
 else if(type==="cav"||type==="banner"){headOpts.helm=true;headOpts.crest="mohawk"}
 else if(type==="arch")look={skin:skin,hood:true};
 else if(type==="heal")look={skin:skin,band:true};
 var head=buildHead(pal,look,headOpts);bob.add(head);
 var rig={group:g,bob:bob,legL:legL,legR:legR,armL:armL,armR:armR,
  head:head,kind:"foot",type:type};
 /* equipement selon le type */
 if(type==="inf"||type==="cav"){
  var shP=new Part();
  var shape=new THREE.Shape();
  shape.moveTo(-.3,.42);shape.lineTo(.3,.42);shape.lineTo(.3,-.05);
  shape.quadraticCurveTo(.3,-.34,0,-.48);
  shape.quadraticCurveTo(-.3,-.34,-.3,-.05);shape.closePath();
  var backGeo=new THREE.ExtrudeGeometry(shape,{depth:.05,bevelEnabled:true,
   bevelThickness:.02,bevelSize:.02,bevelSegments:1});
  shP.add(backGeo,mat(shade(pal.primary,1.2),.5,.35),M4(0,0,-.03));
  var frontGeo=new THREE.ShapeGeometry(shape);
  var uv=frontGeo.attributes.uv;
  for(var ui=0;ui<uv.count;ui++)
   uv.setXY(ui,(uv.getX(ui)+.3)/.6,(uv.getY(ui)+.48)/.9);
  var front=new THREE.Mesh(frontGeo,new THREE.MeshStandardMaterial({
   map:shieldTexture(pal),roughness:.48,metalness:.3}));
  front.position.z=.045;front.castShadow=true;
  var shieldG=grp(armL.el,-.16,-.34,.2);
  shP.build(shieldG);shieldG.add(front);
  shieldG.rotation.set(-.12,.35,.08);
 }
 if(type==="inf"||type==="banner"){
  var swP=new Part();
  swP.cyl(.028,.028,.17,"#4a3319",0,.02,0,{rough:.75});
  swP.box(.17,.04,.05,pal.accent,0,-.08,0,{rough:.32,metal:.75});
  swP.box(.045,.56,.1,"#dfe6ee",0,-.38,0,{rough:.22,metal:.9});
  swP.cone(.05,.14,"#dfe6ee",0,-.72,0,{rx:Math.PI,rough:.22,metal:.9,sx:.5,sz:1});
  swP.sph(.045,pal.accent,0,.13,0,{rough:.3,metal:.7});
  swP.build(armR.hand);
 }
 if(type==="cav"){
  var laP=new Part();
  laP.cyl(.032,.038,2.5,"#8a5a34",0,.75,0,{rough:.8});
  laP.cone(.055,.34,"#dfe6ee",0,2.14,0,{rough:.22,metal:.9});
  laP.sph(.06,pal.accent,0,1.92,0,{rough:.32,metal:.7});
  laP.build(armR.hand);
  var pen=cloth(.62,.17,8,2,new THREE.MeshStandardMaterial({
   color:new THREE.Color(pal.secondary),roughness:.85,side:THREE.DoubleSide}));
  /* pennon triangulaire qui file vers l'arriere */
  var pp=pen.geo.attributes.position;
  for(var pi=0;pi<pp.count;pi++){
   var px=pp.getX(pi),f=px/.62+.5;
   pp.setY(pi,pp.getY(pi)*(1-f*.92));
  }
  pen.base=pen.geo.attributes.position.array.slice();
  pen.mesh.position.set(0,1.78,-.31);pen.mesh.rotation.y=Math.PI/2;
  armR.hand.add(pen.mesh);rig.pennant=pen;
 }
 if(type==="arch"){
  var bowG=grp(armL.hand,-.05,0,.1),bp=new Part();
  bp.tor(.42,.032,"#6b4423",0,0,0,{rz:2.35,arc:3.6,rough:.8});
  bp.cyl(.008,.008,.78,"#f4f1e6",-.3,0,0,{rough:.6});
  bp.build(bowG);bowG.rotation.z=.15;
 }
 if(type==="heal"){
  var stP=new Part();
  stP.cyl(.032,.04,1.65,"#6b4423",0,.18,0,{rough:.82});
  stP.tor(.13,.028,"#ffd95e",0,1.12,0,{rough:.3,metal:.8});
  stP.build(armR.hand);
  var orb=grp(armR.hand,0,1.12,0),op=new Part();
  op.sph(.105,"#3fe0a0",0,0,0,{rough:.25,emis:"#1d9e6b"});
  op.sph(.04,"#d8ffe4",-.035,.04,.07,{rough:.2,emis:"#3fe0a0"});
  op.build(orb);
  var sparks=grp(orb),sp=new Part();
  for(var si2=0;si2<3;si2++){
   var sa=si2/3*Math.PI*2;
   sp.sph(.032,"#8fffc8",Math.cos(sa)*.2,Math.sin(sa*2)*.06,Math.sin(sa)*.2,
    {rough:.3,emis:"#2e9e6b"});
  }
  sp.build(sparks,false);
  rig.orb=orb;rig.sparks=sparks;
 }
 if(opts.cape){
  var cape=cloth(.58,.95,8,7,new THREE.MeshStandardMaterial({
   map:capeTexture(pal),roughness:.88,side:THREE.DoubleSide}));
  cape.mesh.position.set(0,1.18,-.34);cape.mesh.rotation.x=.14;
  bob.add(cape.mesh);rig.cape=cape;
 }
 return rig;
}

/* ---------- montures detaillees ---------- */
var MOUNTS={
 cheval:{body:"#a86a34",dark:"#4a2c14",muzzle:"#c98a5e",blanket:"#7b2ff2"},
 poney:{body:"#c9a06a",dark:"#7a5a34",muzzle:"#e8cf9f",blanket:"#2e9e6b",small:.84},
 zebre:{body:"#f0ead8",dark:"#22222a",muzzle:"#3a3a44",blanket:"#e8b93c",stripes:true},
 tigre:{body:"#e8862a",dark:"#2a1a10",muzzle:"#fff3e0",blanket:"#7b2ff2",stripes:true,cat:true},
 licorne:{body:"#f4f0fa",dark:"#c9a2ff",muzzle:"#ffe3f1",blanket:"#ff8ad8",horn:true,pastel:true},
 dragon:{body:"#2e9e6b",dark:"#14532d",muzzle:"#8fe0b8",blanket:"#ffd95e",wings:true,dragon:true},
 lionvip:{body:"#d9a441",dark:"#8a5a12",muzzle:"#f2dcab",blanket:"#7b2ff2",mane:true,cat:true},
 dragonvip:{body:"#6d3bd1",dark:"#2a1458",muzzle:"#c9a2ff",blanket:"#ffd95e",wings:true,dragon:true,crystal:true}
};
function buildMount(mountId,pal,opts){
 opts=opts||{};
 var cfg=MOUNTS[mountId]||MOUNTS.cheval;
 var g=new THREE.Group(),bob=grp(g),p=new Part();
 var bodyC=cfg.body,darkC=cfg.dark;
 /* corps : baril, poitrail, croupe, ventre */
 p.caps(.37,.78,bodyC,0,1.1,0,{rx:Math.PI/2,rough:.78,sx:.94,sy:1,sz:1});
 p.sph(.35,bodyC,0,1.12,.42,{rough:.78,sx:.92,sy:1,sz:1});
 p.sph(.36,bodyC,0,1.14,-.44,{rough:.78,sx:.96,sy:1,sz:1});
 p.sph(.33,mixc(bodyC,"#ffffff",.18),0,.92,-.02,{rough:.82,sx:.9,sy:.85,sz:1.5});
 if(cfg.stripes)for(var i=0;i<5;i++)
  p.tor(.375,.04,darkC,0,1.11,-.42+i*.24,{rough:.85,sx:.94,sy:1.02,sz:.55});
 if(cfg.dragon){
  for(var di=0;di<6;di++)
   p.cone(.07,.24,darkC,0,1.52,-.55+di*.22,{rx:-.35,rough:.6});
  for(var bi=0;bi<4;bi++)
   p.box(.4,.05,.16,mixc(bodyC,"#ffffff",.45),0,.8,.34-bi*.24,
    {rx:.5,rough:.7});
 }
 /* tapis de selle brode + selle + sangles */
 var blanket=pal?pal.secondary:cfg.blanket;
 [-1,1].forEach(function(sd){
  p.box(.05,.42,.74,blanket,sd*.37,1.24,-.02,{rough:.85});
  p.box(.055,.08,.74,pal?pal.accent:"#ffd95e",sd*.375,1.06,-.02,{rough:.6});
 });
 p.box(.66,.13,.78,blanket,0,1.44,-.02,{rough:.85});
 p.box(.46,.15,.52,"#5e3a1c",0,1.55,-.02,{rough:.62});
 p.box(.4,.1,.14,"#4a2c14",0,1.62,.2,{rx:-.4,rough:.62});
 p.box(.4,.12,.14,"#4a2c14",0,1.64,-.26,{rx:.45,rough:.62});
 p.tor(.4,.035,"#4a2c14",0,1.1,.08,{rough:.75,sx:.95,sy:1.05,sz:.6});
 p.sph(.07,pal?pal.accent:"#ffd95e",0,1.46,.4,{rough:.32,metal:.6,sz:.6});
 if(opts.barding){
  p.sph(.34,pal.accent,0,1.08,.52,{rough:.38,metal:.55,sx:.9,sy:1,sz:.55});
  p.sph(.09,pal.secondary,0,1.16,.72,{rough:.3,emis:shade(pal.secondary,.3),sz:.5});
 }
 p.build(bob);
 /* encolure + tete */
 var neck=grp(bob,0,1.3,.5),np=new Part();
 np.caps(.21,.44,bodyC,0,.24,.08,{rx:-.68,rough:.78});
 np.caps(.17,.34,bodyC,0,.44,.24,{rx:-.68,rough:.78});
 if(cfg.mane){
  np.sph(.4,darkC,0,.42,.02,{rough:.95,sx:1,sy:1.15,sz:.8});
  for(var li=0;li<9;li++){
   var la=li/9*Math.PI*2;
   np.cone(.09,.34,shade(darkC,.85),Math.sin(la)*.34,.42+Math.cos(la)*.36,-.02,
    {rz:-Math.sin(la)*.8,rx:Math.cos(la)*.3,rough:.95});
  }
 }else if(!cfg.dragon){
  var maneCols=cfg.pastel?["#38e8ff","#ff8ad8","#ffd95e","#c9a2ff","#3fe0a0"]
   :[darkC,darkC,darkC,darkC,darkC];
  for(var mi=0;mi<5;mi++)
   np.cone(.11,.4,maneCols[mi],0,.62-mi*.17,-.02-mi*.085,
    {rx:-.85,rough:.92,sx:.42,sy:1,sz:1});
 }
 if(cfg.dragon)for(var hi=0;hi<3;hi++)
  np.cone(.055,.2,darkC,0,.66-hi*.16,.02-hi*.1,{rx:-.6,rough:.6});
 np.build(neck);
 var headG=grp(neck,0,.58,.36),hp=new Part();
 hp.sph(.2,bodyC,0,0,0,{rough:.75,sx:.88,sy:1,sz:1.05});
 if(cfg.cat){
  hp.sph(.17,cfg.muzzle,0,-.1,.16,{rough:.78,sx:1.05,sy:.8,sz:.9});
  hp.sph(.045,"#8f1d2c",0,-.04,.32,{rough:.5,sx:1.2,sy:.7,sz:.6});
  [-1,1].forEach(function(sd){
   hp.sph(.085,bodyC,sd*.15,.19,-.03,{rough:.85,sx:1,sy:1,sz:.45});
   hp.sph(.05,"#ffb3c8",sd*.15,.19,.015,{rough:.8,sx:1,sy:1,sz:.3});
  });
  if(mountId==="tigre")for(var tsi=0;tsi<3;tsi++)
   hp.box(.05,.16,.03,darkC,-.09+tsi*.09,.16,.14,{rz:-.2+tsi*.2,rough:.85});
 }else{
  var muz=capsuleMuzzle(hp,cfg);
  hp.box(.2,.16,.3,cfg.muzzle,0,-.2,.34,{rough:.75});
  hp.sph(.035,darkC,-.06,-.17,.48,{rough:.6});
  hp.sph(.035,darkC,.06,-.17,.48,{rough:.6});
  [-1,1].forEach(function(sd){
   hp.cone(.06,.24,cfg.dragon?darkC:bodyC,sd*.11,.26,-.05,
    {rz:sd*-.22,rough:.8});
   hp.cone(.032,.15,"#ffb3c8",sd*.105,.25,-.01,{rz:sd*-.22,rough:.8});
  });
  hp.cone(.09,.3,cfg.pastel?"#38e8ff":darkC,0,.3,.02,{rx:-.5,rough:.92,sx:.5});
 }
 if(cfg.dragon){
  hp.box(.24,.13,.42,bodyC,0,-.12,.3,{rough:.7});
  hp.box(.2,.07,.36,mixc(bodyC,"#ffffff",.3),0,-.22,.28,{rough:.7});
  for(var dti=0;dti<4;dti++){
   hp.cone(.025,.09,"#fff6e0",-.09+dti*.06,-.2,.44,{rx:Math.PI,rough:.4});
   hp.cone(.022,.07,"#fff6e0",-.09+dti*.06,-.17,.24,{rough:.4});
  }
  [-1,1].forEach(function(sd){
   hp.cone(.05,.34,"#fff3c4",sd*.16,.22,-.14,{rx:-1.15,rz:sd*-.4,rough:.45});
   hp.sph(.04,"#ff6a2b",sd*.07,-.06,.5,{rough:.4,emis:"#cc3300"});
  });
  if(cfg.crystal)hp.cone(.07,.3,"#c44aff",0,.34,-.02,
   {rx:-.4,rough:.25,emis:"#6a1a9a"});
 }
 if(cfg.horn){
  hp.cone(.055,.46,"#ffd95e",0,.36,.14,{rx:.55,rough:.28,metal:.8});
  hp.tor(.045,.014,"#ff8ad8",0,.32,.1,{rx:1.1,rough:.4});
  hp.tor(.035,.012,"#38e8ff",0,.42,.17,{rx:1.1,rough:.4});
 }
 [-1,1].forEach(function(sd){
  hp.sph(.042,"#14100c",sd*.155,.05,.13,{rough:.25});
  hp.sph(.015,"#ffffff",sd*.17,.075,.16,{rough:.2});
 });
 /* bride + mors */
 hp.tor(.17,.025,"#4a2c14",0,-.14,.3,{rx:.35,rough:.7,sx:.85,sy:1,sz:1});
 hp.sph(.04,pal?pal.accent:"#ffd95e",-.17,-.1,.24,{rough:.32,metal:.7});
 hp.sph(.04,pal?pal.accent:"#ffd95e",.17,-.1,.24,{rough:.32,metal:.7});
 hp.build(headG);
 /* renes jusqu'a la selle */
 var rp=new Part();
 [-1,1].forEach(function(sd){
  rp.cyl(.016,.016,.95,"#4a2c14",sd*.17,1.72,.62,{rx:1.12,rough:.75});
 });
 rp.build(bob);
 /* queue */
 var tail=grp(bob,0,1.32,-.78),tap=new Part();
 if(cfg.cat){
  tap.caps(.05,.55,bodyC,0,-.3,-.14,{rx:.45,rough:.85});
  tap.sph(.11,darkC,0,-.62,-.3,{rough:.92});
 }else if(cfg.dragon){
  tap.caps(.09,.7,bodyC,0,-.22,-.3,{rx:.85,rough:.75});
  tap.cone(.14,.34,darkC,0,-.42,-.72,{rx:-1.9,rough:.65,sx:1,sy:1,sz:.35});
 }else{
  var tailCols=cfg.pastel?["#ff8ad8","#38e8ff","#ffd95e"]:[darkC,darkC,darkC];
  for(var tai=0;tai<3;tai++)
   tap.caps(.075,.5,tailCols[tai],(tai-1)*.07,-.34,-.12,
    {rx:.4,rz:(tai-1)*.16,rough:.92});
 }
 tap.build(tail);
 /* jambes articulees : epaule/hanche + genou + sabot */
 var legs=[];
 [[-.21,.46,1],[.21,.46,1],[-.21,-.48,0],[.21,-.48,0]].forEach(function(cfgLeg){
  var hip=grp(bob,cfgLeg[0],.86,cfgLeg[1]),lp=new Part();
  lp.caps(.115,.34,bodyC,0,-.24,0,{rough:.8});
  lp.sph(.13,bodyC,0,-.04,0,{rough:.8,sx:.9,sy:1.15,sz:1});
  if(cfg.stripes)lp.tor(.105,.03,darkC,0,-.26,0,{rx:Math.PI/2,rough:.85});
  lp.build(hip);
  var knee=grp(hip,0,-.5,0),kp=new Part();
  kp.caps(.075,.28,mixc(bodyC,"#ffffff",.12),0,-.18,0,{rough:.8});
  kp.sph(.07,bodyC,0,-.36,0,{rough:.8});
  kp.cyl(.085,.095,.11,cfg.cat?cfg.muzzle:"#241708",0,-.42,.02,{rough:.65});
  if(cfg.cat)for(var cli=0;cli<3;cli++)
   kp.cone(.018,.07,"#fff6e0",-.045+cli*.045,-.45,.12,{rx:1.35,rough:.4});
  if(cfg.dragon)kp.cone(.03,.12,darkC,0,-.3,-.09,{rx:-.7,rough:.6});
  kp.build(knee);
  legs.push({hip:hip,knee:knee,front:!!cfgLeg[2]});
 });
 /* ailes de dragon */
 var wings=[];
 if(cfg.wings)[-1,1].forEach(function(sd){
  var wing=grp(bob,sd*.3,1.5,-.12);
  var shape=new THREE.Shape();
  shape.moveTo(0,0);shape.lineTo(.95,.42);shape.lineTo(1.15,.05);
  shape.lineTo(.82,-.12);shape.lineTo(.88,-.42);shape.lineTo(.45,-.3);
  shape.lineTo(.3,-.55);shape.lineTo(0,-.3);shape.closePath();
  var mem=new THREE.Mesh(new THREE.ShapeGeometry(shape),
   new THREE.MeshStandardMaterial({color:new THREE.Color(
    cfg.crystal?"#c44aff":darkC),roughness:.65,side:THREE.DoubleSide,
    transparent:true,opacity:.92,
    emissive:new THREE.Color(cfg.crystal?"#3a0d5c":"#0a2e1a"),
    emissiveIntensity:.5}));
  mem.rotation.x=-Math.PI/2;mem.scale.x=sd;mem.castShadow=true;
  wing.add(mem);
  var wp=new Part();
  wp.cyl(.035,.045,1.05,darkC,sd*.48,.06,.12,{rz:sd*1.25,rough:.65});
  wp.cone(.05,.22,cfg.crystal?"#c44aff":darkC,sd*.98,.14,.3,
   {rz:sd*-1.2,rough:.5});
  wp.build(wing);
  wing.rotation.z=sd*.38;
  wings.push({g:wing,side:sd});
 });
 if(cfg.small)g.scale.setScalar(cfg.small);
 return{group:g,bob:bob,legs:legs,neck:neck,headG:headG,tail:tail,
  wings:wings,kind:"mount"};
}
function capsuleMuzzle(hp,cfg){
 hp.caps(.145,.3,cfg.body,0,-.13,.22,{rx:1.12,rough:.75});
 return true;
}
/* accessoire signature du heros, dans la main droite levee :
   S2F pointe du doigt comme sur son affiche, DJ INDY RÄ leve son
   vinyle, Alybaby/Koko leur micro, Momo son pad, Thai-Thai et Chipi
   leur baguette, les dark leurs guitares... */
function heroItem(hand,out,rig){
 var it=out.item||"point",p=new Part();
 if(it==="point"){
  p.sph(.085,out.skin||"#e8b08a",0,0,.02,{rough:.62});
  p.caps(.032,.13,out.skin||"#e8b08a",0,.01,.17,{rx:Math.PI/2,rough:.62});
  p.tor(.045,.016,"#ffd95e",0,.01,.1,{rough:.28,metal:.85});
  p.build(hand);return{sh:-1.42,el:-.06};
 }
 if(it==="peace"){
  p.sph(.085,out.skin||"#5da24a",0,0,.02,{rough:.65});
  [-1,1].forEach(function(sd){
   p.caps(.03,.15,out.skin||"#5da24a",sd*.045,.16,.03,
    {rz:sd*-.28,rough:.65})});
  p.build(hand);return{sh:-2.35,el:-.3};
 }
 if(it==="mic"||it==="flamemic"){
  p.cyl(.035,.042,.34,"#22222a",0,.1,0,{rough:.5,metal:.4});
  p.sph(.085,out.mic||"#c9cfdd",0,.34,0,{rough:.35,metal:.55});
  p.tor(.06,.014,out.trim||"#ffd95e",0,.26,0,{rx:Math.PI/2,rough:.3,metal:.8});
  if(it==="flamemic"){
   p.cone(.09,.34,"#ff6a2b",0,.58,0,{rough:.5,emis:"#cc3300"});
   p.cone(.055,.26,"#ffb35e",.03,.62,.02,{rz:-.25,rough:.5,emis:"#ff6a2b"});
   p.cone(.04,.2,"#fff3c4",-.02,.6,-.02,{rz:.2,rough:.5,emis:"#ffb35e"});
  }
  p.build(hand);return{sh:-2.5,el:-.42};
 }
 if(it==="vinyl"){
  p.cyl(.34,.34,.035,"#101014",0,.42,.02,{rx:Math.PI/2,rough:.32,metal:.35});
  p.cyl(.13,.13,.045,out.label||"#ffd95e",0,.42,.02,
   {rx:Math.PI/2,rough:.4,emis:shade(out.label||"#ffd95e",.3)});
  p.cyl(.035,.035,.055,"#101014",0,.42,.02,{rx:Math.PI/2,rough:.4});
  p.tor(.24,.012,"#3a3a44",0,.42,.045,{rough:.35,metal:.5});
  p.build(hand);return{sh:-2.62,el:-.18};
 }
 if(it==="stick"||it==="sticks"){
  p.cyl(.02,.026,.62,"#d9b48c",0,.26,0,{rz:.12,rough:.7});
  p.sph(.04,"#f0e6d2",-.04,.58,0,{rough:.7});
  if(it==="sticks"){
   p.cyl(.02,.026,.58,"#d9b48c",.09,.22,.05,{rz:-.3,rx:.25,rough:.7});
   p.sph(.04,"#f0e6d2",.18,.5,.12,{rough:.7});
  }
  p.build(hand);return{sh:-2.55,el:-.35};
 }
 if(it==="pad"){
  p.box(.52,.09,.4,"#171321",0,.16,.08,{rx:-.5,rough:.45,metal:.3});
  for(var px=0;px<4;px++)for(var pz=0;pz<3;pz++)
   p.box(.09,.03,.09,pz===1?"#ff5fa2":"#c44aff",
    -.18+px*.12,.22-pz*.035,-.02+pz*.11,
    {rx:-.5,rough:.35,emis:pz===1?"#7a1a4a":"#4a0d6b"});
  p.build(hand);return{sh:-1.15,el:-.75};
 }
 if(it==="guitar"||it==="bass"||it==="keytar"||it==="violin"){
  var gc=out.guitar||"#7b2ff2";
  if(it==="keytar"){
   p.box(.3,1.05,.12,"#0d1420",.1,.42,0,{rz:-.5,rough:.4,metal:.35});
   for(var kk=0;kk<7;kk++)
    p.box(.16,.07,.03,"#f4f1e6",.1+(kk-3)*.055,.42+(kk-3)*-.11,.075,
     {rz:-.5,rough:.5});
   p.box(.34,.1,.13,"#38e8ff",-.12,.86,0,{rz:-.5,rough:.35,emis:"#14506a"});
  }else if(it==="violin"){
   p.sph(.17,"#2a1458",0,.3,0,{rough:.4,sx:1,sy:1.25,sz:.45});
   p.cyl(.025,.03,.62,"#2a1458",.14,.72,0,{rz:-.35,rough:.45});
   p.cyl(.012,.012,.7,"#d9b48c",-.12,.55,.08,{rz:.5,rough:.6});
  }else{
   var shape=new THREE.Shape();
   shape.moveTo(0,-.42);shape.lineTo(.3,-.3);shape.lineTo(.22,-.02);
   shape.lineTo(.34,.22);shape.lineTo(.1,.3);shape.lineTo(-.05,.12);
   shape.lineTo(-.26,.3);shape.lineTo(-.3,-.05);shape.lineTo(-.18,-.34);
   shape.closePath();
   var gGeo=new THREE.ExtrudeGeometry(shape,{depth:.09,bevelEnabled:true,
    bevelThickness:.015,bevelSize:.015,bevelSegments:1});
   p.add(gGeo,mat(gc,.38,.3,shade(gc,.32)),M4(0,.28,-.045,0,0,-.42));
   p.box(.09,.95,.05,"#241436",.34,.82,0,{rz:-.42,rough:.5});
   p.box(.14,.2,.06,gc,.55,1.22,0,{rz:-.42,rough:.4,emis:shade(gc,.3)});
   for(var gs=0;gs<3;gs++)
    p.cyl(.008,.008,.95,"#dfe6ee",.3+gs*.045,.82,.045,{rz:-.42,rough:.3,metal:.8});
  }
  p.build(hand);return{sh:-.95,el:-.85};
 }
 if(it==="cube"){
  p.box(.26,.26,.26,"#c44aff",0,.3,0,
   {rx:.5,ry:.6,rough:.25,emis:"#6a1a9a"});
  p.box(.15,.15,.15,"#38e8ff",.05,.34,.06,
   {rx:.2,ry:.9,rough:.25,emis:"#14506a"});
  p.build(hand);return{sh:-2.45,el:-.3};
 }
 if(it==="saber"){
  p.cyl(.035,.04,.3,"#22222a",0,.02,0,{rough:.45,metal:.6});
  p.cyl(.028,.012,1.05,"#38e8ff",0,.68,0,{rough:.2,emis:"#12809c"});
  p.cyl(.05,.05,.06,"#ffd95e",0,.16,0,{rough:.3,metal:.85});
  p.build(hand);return{sh:-2.55,el:-.25};
 }
 if(it==="hammer"){
  p.cyl(.04,.045,.85,"#3a2418",0,.3,0,{rough:.7});
  p.box(.34,.3,.3,"#4a3a34",0,.82,0,{rough:.55,metal:.35});
  p.box(.36,.08,.32,"#ff6a2b",0,.82,0,{rough:.45,emis:"#cc3300"});
  p.build(hand);return{sh:-2.5,el:-.3};
 }
 p.build(hand);return{sh:-2.4,el:-.3};
}
/* cavalier : chef / adjoint = LE heros de Johan dans sa tenue peinte ;
   cavalier de troupe ou rival sans heros = armure aux couleurs du clan */
function buildRider(pal,opts){
 opts=opts||{};
 var g=new THREE.Group(),bob=grp(g),p=new Part();
 var look=opts.look||{skin:opts.skin||SKINS[0]};
 var out=look.outfit||null;
 var skin=look.skin||opts.skin||SKINS[0];
 var pants=out?out.pants:pal.primary;
 var jacket=out?out.jacket:pal.secondary;
 var trim=out?out.trim:pal.accent;
 [-1,1].forEach(function(sd){
  p.caps(.105,.34,pants,sd*.31,1.52,.16,{rx:-1.12,rz:sd*.34,rough:.85});
  if(out&&out.skirt&&!out.dress)
   p.caps(.085,.3,skin,sd*.44,1.2,.32,{rough:.75});
  else p.caps(.09,.34,pants,sd*.44,1.2,.32,{rough:.85});
  if(out){
   /* baskets de son design : semelle claire + tige coloree */
   p.box(.16,.07,.32,"#f4f1e6",sd*.44,.95,.42,{rough:.7});
   p.box(.15,.1,.29,out.shoes,sd*.44,1.02,.4,{rough:.62});
   p.box(.15,.045,.1,trim,sd*.44,1.05,.52,{rough:.55});
  }else{
   p.cyl(.1,.11,.12,"#4a3319",sd*.44,1.08,.32,{rough:.8});
   p.box(.15,.09,.29,"#241708",sd*.44,.98,.4,{rough:.75});
   p.sph(.15,pal.accent,sd*.37,2.06,0,{rough:.36,metal:.6,sx:1,sy:.72,sz:1});
  }
 });
 if(out&&out.spiked)[-1,1].forEach(function(sd){
  p.sph(.17,jacket,sd*.38,2.08,0,{rough:.5,metal:.45,sx:1,sy:.75,sz:1});
  for(var spi=0;spi<4;spi++)
   p.cone(.035,.16,trim,sd*(.3+spi*.06),2.24,-.09+spi*.06,
    {rz:sd*-.5,rough:.45,metal:.5});
 });
 /* torse : veste de son design, chemise/hoodie dessous, liseres */
 p.caps(.28,.4,jacket,0,1.92,0,{rough:.72,sx:1.1,sy:1,sz:.84});
 if(out){
  if(out.dress||out.skirt){
   p.cone(.46,.72,out.dress||out.skirt,0,1.42,-.02,
    {rough:.82,sx:1,sy:1,sz:.88});
   p.tor(.3,.035,trim,0,1.74,0,{rx:Math.PI/2,rough:.5,sz:.85});
  }
  if(out.coat)p.cone(.42,.85,jacket,0,1.4,-.1,{rough:.82,sx:1,sy:1,sz:.8});
  /* panneau devant : hoodie blanc de S2F, tee noir, torse nu de Thai */
  p.sph(.24,out.shirt,0,1.94,.13,{rough:.78,sx:.78,sy:1.05,sz:.62});
  if(out.vest)[-1,1].forEach(function(sd){
   p.box(.17,.52,.07,jacket,sd*.21,1.94,.2,{ry:sd*-.35,rough:.72});
   p.box(.035,.52,.03,trim,sd*.13,1.94,.26,{ry:sd*-.2,rough:.45,metal:.4});
  });
  else[-1,1].forEach(function(sd){
   p.box(.04,.5,.03,trim,sd*.155,1.94,.245,
    {rz:sd*.1,rough:.4,metal:.45,emis:out.neon?shade(trim,.4):""});
  });
  if(out.hoodie){
   p.tor(.19,.075,out.hoodie,0,2.22,-.14,{rx:.9,rough:.85});
   p.box(.2,.16,.05,out.hoodie,0,1.72,.25,{rough:.85});
   [-1,1].forEach(function(sd){
    p.cyl(.014,.014,.2,"#d9d2c0",sd*.06,2.08,.27,{rough:.8})});
  }
  if(out.bowtie){
   [-1,1].forEach(function(sd){
    p.cone(.055,.11,out.bowtie,sd*.06,2.2,.24,{rz:sd*1.45,rough:.7,sz:.5})});
   p.sph(.035,"#d92b2b",.13,2.18,.24,{rough:.5});
  }
  if(out.floral){
   var flPos=[[-.24,2.05,.17],[.25,1.9,.16],[-.27,1.78,.13],
    [.2,2.14,.15],[0,1.68,.24]];
   flPos.forEach(function(fp){
    for(var fpi=0;fpi<5;fpi++){
     var fpa=fpi/5*Math.PI*2;
     p.sph(.032,out.floral,fp[0]+Math.cos(fpa)*.04,
      fp[1]+Math.sin(fpa)*.04,fp[2],{rough:.7,sz:.45});
    }
    p.sph(.026,"#ffd23c",fp[0],fp[1],fp[2]+.015,{rough:.6,sz:.45});
   });
  }
  p.cyl(.29,.31,.11,shade(pants,.8),0,1.62,0,{rough:.82,sz:.85});
  p.box(.15,.1,.05,trim,0,1.62,.26,{rough:.32,metal:.7});
 }else{
  p.sph(.3,shade(pal.secondary,1.14),0,2.0,.03,
   {rough:.42,metal:.32,sx:1.05,sy:.95,sz:.8});
  p.box(.07,.44,.05,pal.accent,0,1.94,.26,{rough:.35,metal:.6});
  p.cyl(.29,.31,.13,"#4a3319",0,1.62,0,{rough:.8,sz:.85});
  p.box(.15,.11,.05,pal.accent,0,1.62,.26,{rough:.32,metal:.7});
  p.sph(.09,pal.accent,0,2.08,.25,{rough:.3,emis:shade(pal.accent,.3),sz:.55});
 }
 if(look.chain||opts.chain){
  p.tor(.175,.032,"#ffd95e",0,2.13,.14,{rx:.52,rough:.28,metal:.88});
  p.tor(.15,.024,"#e8b93c",0,2.08,.16,{rx:.52,rough:.3,metal:.85});
 }
 p.build(bob);
 if(out&&out.pendant){
  var pend=textPlane(out.pendant,out.pendantColor||"#3a2a08",.17,.17,
   out.pendantColor?"#f5f2ea":"#ffd95e");
  pend.position.set(0,1.93,.3);pend.rotation.x=-.12;bob.add(pend);
 }
 /* queue de Fifi le croco / Chipi le chat, derriere la selle */
 if(look.tail){
  var tp2=new Part();
  if(look.tail==="croc"){
   for(var tai2=0;tai2<4;tai2++)
    tp2.cone(.11-tai2*.02,.34,"#3f7a3a",0,1.5-tai2*.14,-.34-tai2*.24,
     {rx:-1.25+tai2*.16,rough:.8});
   for(var tsi2=0;tsi2<4;tsi2++)
    tp2.cone(.035,.12,"#2e5a2a",0,1.62-tsi2*.14,-.4-tsi2*.24,
     {rx:-.4,rough:.8});
  }else{
   tp2.caps(.045,.4,"#e8e0d0",.12,1.55,-.38,{rx:.8,rz:-.4,rough:.85});
   tp2.caps(.04,.34,"#e8e0d0",.3,1.78,-.52,{rx:-.3,rz:-.7,rough:.85});
   tp2.sph(.055,"#c9b8a0",.42,1.94,-.5,{rough:.85});
  }
  tp2.build(bob);
 }
 function arm(side){
  var sh=grp(bob,side*.37,2.1,0),ap=new Part();
  var sleeve=look.armColor&&out?look.armColor:jacket;
  ap.caps(.095,.26,sleeve,0,-.18,0,{rough:.75});
  ap.sph(.1,sleeve,0,-.02,0,{rough:.75});
  if(out)ap.tor(.095,.02,trim,0,-.32,0,{rx:Math.PI/2,rough:.45,
   emis:out.neon?shade(trim,.4):""});
  ap.build(sh);
  var el=grp(sh,0,-.38,0),ep=new Part();
  ep.caps(.08,.24,out?(look.armColor||jacket):shade(pal.secondary,1.05),
   0,-.16,0,{rough:.72});
  if(out)ep.tor(.082,.02,trim,0,-.29,0,{rx:Math.PI/2,rough:.45});
  else ep.cyl(.09,.095,.1,"#4a3319",0,-.3,0,{rough:.8});
  ep.sph(.088,skin,0,-.42,0,{rough:.62});
  ep.build(el);
  return{sh:sh,el:el,hand:grp(el,0,-.42,0)};
 }
 var armL=arm(-1),armR=arm(1);
 armL.sh.rotation.x=-.8;armL.el.rotation.x=-.35; /* renes */
 var head=buildHead(pal,look,{y:2.46});bob.add(head);
 if(out)head.scale.setScalar(1.14); /* tete lisible : on reconnait le heros */
 var rig={group:g,bob:bob,armL:armL,armR:armR,head:head,kind:"rider"};
 if(out&&(opts.swordUp||opts.heroItem)){
  var pose=heroItem(armR.hand,
   {item:out.item,mic:out.mic,label:out.label,guitar:out.guitar,
    trim:trim,skin:skin},rig);
  armR.sh.rotation.x=pose.sh;armR.el.rotation.x=pose.el;
  rig.heroPose=pose;
 }else if(opts.swordUp){
  armR.sh.rotation.x=-2.55;armR.el.rotation.x=-.25;
  var swP=new Part();
  swP.cyl(.03,.03,.18,"#4a3319",0,.02,0,{rough:.75});
  swP.box(.19,.045,.055,"#ffd95e",0,-.09,0,{rough:.3,metal:.8});
  swP.box(.05,.66,.11,"#eef4fb",0,-.45,0,{rough:.2,metal:.92});
  swP.cone(.055,.16,"#eef4fb",0,-.85,0,{rx:Math.PI,rough:.2,metal:.92,sx:.5});
  swP.sph(.055,pal.secondary,0,.15,0,{rough:.28,emis:shade(pal.secondary,.3)});
  swP.build(armR.hand);
 }else{
  armR.sh.rotation.x=-.8;armR.el.rotation.x=-.35;
 }
 if(opts.cape&&!out){
  var cape=cloth(.62,1.05,8,7,new THREE.MeshStandardMaterial({
   map:capeTexture(pal),roughness:.88,side:THREE.DoubleSide}));
  cape.mesh.position.set(0,1.72,-.36);cape.mesh.rotation.x=.2;
  bob.add(cape.mesh);rig.cape=cape;
 }
 if(opts.pennant){
  var pp=new Part();
  pp.cyl(.028,.034,1.7,"#6b4423",.3,2.0,-.34,{rx:.18,rough:.8});
  pp.sph(.06,"#ffd95e",.3,2.88,-.5,{rough:.3,metal:.8});
  pp.build(bob);
  var pen=cloth(.78,.24,9,2,new THREE.MeshStandardMaterial({
   map:flagTexture(opts.tag||"DT",opts.color||pal.secondary,pal.accent),
   roughness:.88,side:THREE.DoubleSide,alphaTest:.45}));
  pen.mesh.position.set(.3,2.72,-.89);pen.mesh.rotation.y=Math.PI/2;
  bob.add(pen.mesh);rig.pennant=pen;
 }
 return rig;
}
/* ---------- LE heros de Johan, dans SON design, en tete de marche ----------
   Le chef (et l'adjoint) n'est plus un modele generique recolorie :
   c'est son personnage peint exact (assets/sprites/<heros>.png, le
   meme que partout dans le jeu : S2F veste noire et or, hoodie blanc,
   doigt pointe ; Alybaby, Fifi, DJ INDY RA...) pose sur la monture 3D
   animee. Le panneau fait toujours face a la camera (on reconnait son
   visage et sa tenue dans toutes les directions), se retourne quand la
   marche part vers l'ouest, et rebondit avec l'allure de la monture.
   Voir buildPaintedMounted ci-dessous : monture, porte-banniere,
   troupes, equipement et siege sont eux aussi dans le design peint
   d'origine de Johan, animes dans la meme scene. */
var heroTexCache={};
function heroTexture(heroId,plane){
 var rec=heroTexCache[heroId];
 if(!rec){
  rec=heroTexCache[heroId]={tex:null,aspect:.46,planes:[]};
  var loader=new THREE.TextureLoader();
  loader.load("assets/sprites/"+heroId+".png",function(tex){
   tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
   rec.tex=tex;
   if(tex.image&&tex.image.height)
    rec.aspect=tex.image.width/tex.image.height;
   rec.planes.forEach(function(pl){
    pl.material.map=tex;pl.material.needsUpdate=true;
    pl.userData.baseScaleX=2.02*rec.aspect;
    pl.scale.x=pl.userData.baseScaleX*(pl.userData.flip||1);
    pl.visible=true;
   });
   rec.planes.length=0;
  },undefined,function(){rec.failed=true});
 }
 if(rec.tex){
  plane.material.map=rec.tex;plane.material.needsUpdate=true;
  plane.userData.baseScaleX=2.02*rec.aspect;plane.visible=true;
 }else if(!rec.failed){
  plane.visible=false;rec.planes.push(plane);
 }
}
function buildHeroRider(heroId,pal,opts){
 opts=opts||{};
 var g=new THREE.Group(),bob=grp(g);
 var plane=new THREE.Mesh(new THREE.PlaneGeometry(1,2.02),
  new THREE.MeshBasicMaterial({transparent:true,alphaTest:.38,
   side:THREE.DoubleSide,toneMapped:false}));
 plane.position.set(0,2.04,.06);
 plane.userData.baseScaleX=2.02*.46;plane.userData.flip=1;
 plane.scale.x=plane.userData.baseScaleX;
 plane.castShadow=false;plane.receiveShadow=false;
 bob.add(plane);
 heroTexture(heroId,plane);
 var rig={group:g,bob:bob,armL:null,armR:null,head:null,
  kind:"rider",heroPlane:plane,heroId:heroId};
 if(opts.pennant){
  var pp=new Part();
  pp.cyl(.028,.034,1.85,"#6b4423",.36,2.05,-.3,{rx:.16,rough:.8});
  pp.sph(.06,"#ffd95e",.36,3.0,-.45,{rough:.3,metal:.8});
  pp.build(bob);
  var pen=cloth(.82,.25,9,2,new THREE.MeshStandardMaterial({
   map:flagTexture(opts.tag||"DT",opts.color||pal.secondary,pal.accent),
   roughness:.88,side:THREE.DoubleSide,alphaTest:.45}));
  pen.mesh.position.set(.36,2.84,-.82);pen.mesh.rotation.y=Math.PI/2;
  bob.add(pen.mesh);rig.pennant=pen;
 }
 return rig;
}
/* ---------- TOUT le meme design d'origine peint du District ----------
   Demande de Johan : la monture et tout le reste doivent avoir le meme
   design d'origine que ses images. La colonne entiere est donc composee
   de ses visuels peints d'origine, animes dans la scene 3D (ombres au
   sol, anneau du clan, poussiere, banniere qui ondule, rebonds au pas /
   trot / galop, retournement selon la direction) :
   - chef : SON heros peint sur SA monture peinte (assets/montures/),
     selle violette et or comme sur son affiche ;
   - porte-banniere : son heros + grande banniere du clan ondulee ;
   - troupes : son heros en soldat + equipement d'origine (bouclier or
     et violet, arc, croix de guerisseur), cavalerie sur monture peinte ;
   - siege : sa catapulte peinte d'origine, banniere violette et or.
   Aucun modele generique d'un autre style dans la colonne. */
var paintedTexCache={};
/* uvRect optionnel {u0,v0,u1,v1} : ne montre qu'un morceau de l'image
   (le buste du heros assis, par exemple) sans toucher a la texture
   partagee. */
function paintedPlane(src,height,centerY,renderOrder,uvRect){
 var geo=new THREE.PlaneGeometry(1,height);
 var uv=geo.attributes.uv;
 var u0=uvRect?uvRect.u0:0,u1=uvRect?uvRect.u1:1,
     v0=uvRect?uvRect.v0:0,v1=uvRect?uvRect.v1:1;
 for(var i=0;i<uv.count;i++)
  uv.setXY(i,u0+uv.getX(i)*(u1-u0),v0+uv.getY(i)*(v1-v0));
 var plane=new THREE.Mesh(geo,
  new THREE.MeshBasicMaterial({transparent:true,alphaTest:.38,
   depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));
 plane.position.y=centerY;plane.renderOrder=renderOrder||5;
 plane.castShadow=false;plane.receiveShadow=false;
 plane.userData.h=height;
 plane.userData.uvW=(u1-u0)/Math.max(.01,(v1-v0));
 var rec=paintedTexCache[src];
 if(!rec){
  rec=paintedTexCache[src]={tex:null,aspect:1,planes:[]};
  new THREE.TextureLoader().load(src,function(tex){
   tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;rec.tex=tex;
   if(tex.image&&tex.image.height)rec.aspect=tex.image.width/tex.image.height;
   rec.planes.forEach(function(pl){
    pl.material.map=tex;pl.material.needsUpdate=true;
    pl.scale.x=pl.userData.h*rec.aspect*pl.userData.uvW;pl.visible=true;});
   rec.planes.length=0;
  },undefined,function(){rec.failed=true});
 }
 if(rec.tex){
  plane.material.map=rec.tex;plane.material.needsUpdate=true;
  plane.scale.x=height*rec.aspect*plane.userData.uvW;
 }else if(!rec.failed){plane.visible=false;rec.planes.push(plane)}
 return plane;
}
var PAINTED_MOUNTS={cheval:1,poney:1,zebre:1,tigre:1,licorne:1,
 dragon:1,lionvip:1,dragonvip:1};
/* les heros de Johan, par faction : la colonne de marche est composee
   d'eux en rotation, dans leur design peint d'origine */
var TROPICAL_HEROES=["s2f","koko","fifi","momo","thai","alybaby",
 "djindy","chipi","riri"];
var DARK_HEROES=["axelvolt","nyxascratch","vespera","rustyriff",
 "kobalt","morgana","grimreverb","zylo","pixelvenom","ouf"];
function buildPennant(pal,tag,color){
 var g=new THREE.Group(),pp=new Part();
 pp.cyl(.028,.034,1.9,"#6b4423",.38,2.05,-.34,{rx:.16,rough:.8});
 pp.sph(.06,"#ffd95e",.38,3.04,-.5,{rough:.3,metal:.8});
 pp.build(g);
 var pen=cloth(.84,.26,9,2,new THREE.MeshStandardMaterial({
  map:flagTexture(tag||"DT",color||pal.secondary,pal.accent),
  roughness:.88,side:THREE.DoubleSide,alphaTest:.45}));
 pen.mesh.position.set(.38,2.86,-.86);pen.mesh.rotation.y=Math.PI/2;
 g.add(pen.mesh);
 return{group:g,pennant:pen};
}
/* Selle de chaque monture peinte : [x du siege en fraction de la
   largeur de l'image, hauteur du siege en fraction de la hauteur,
   echelle du cavalier]. Le heros est ASSIS dans la selle : on ne
   montre que son buste (haut du sprite d'origine), la monture passe
   devant et cache le bas, comme un vrai cavalier de profil. */
var MOUNT_SEAT={
 cheval:[.41,.65,1,1.094],poney:[.42,.60,.92,1.29],zebre:[.42,.64,1,1.007],
 tigre:[.40,.62,1,1.331],licorne:[.45,.64,1,1.177],dragon:[.38,.66,.98,.952],
 lionvip:[.36,.56,1.02,.8],dragonvip:[.44,.54,1.02,1.333]
};
/* chef / adjoint / cavalerie : heros peint assis sur sa monture
   peinte, meme design d'origine */
function buildPaintedMounted(heroId,mountId,pal,opts){
 opts=opts||{};
 var sc=opts.scale||1;
 var g=new THREE.Group(),billboard=grp(g);
 var heroBob=grp(billboard),mountBob=grp(billboard);
 var mid=PAINTED_MOUNTS[mountId]?mountId:"cheval";
 var seat=MOUNT_SEAT[mid]||MOUNT_SEAT.cheval;
 var mountH=1.78*sc,mountBottom=.05*sc;
 var mountPlane=paintedPlane("assets/montures/"+mid+".webp",
  mountH,mountBottom+mountH/2,6);
 mountBob.add(mountPlane);
 /* buste du heros : haut 58 % de son sprite d'origine, taille
    proportionnee a la monture, taille posee dans la selle */
 var heroFull=2.02*sc*seat[2],bustH=heroFull*.58;
 var saddleY=mountBottom+mountH*seat[1];
 var heroPlane=paintedPlane("assets/sprites/"+heroId+".png",
  bustH,saddleY+bustH/2-.13*sc,5,{u0:0,u1:1,v0:.42,v1:1});
 /* cavalier centre sur le siege de SA monture (seat[3] = proportions
    reelles de l'image de la monture) */
 heroPlane.position.x=(seat[0]-.5)*mountH*seat[3];
 heroBob.add(heroPlane);
 var rig={group:g,bob:mountBob,billboard:billboard,mountBob:mountBob,
  heroBob:heroBob,paintKind:"mounted",kind:"mounted",heroPlane:heroPlane};
 if(opts.pennant){
  var pen=buildPennant(pal,opts.tag,opts.color);
  g.add(pen.group);rig.pennant=pen.pennant;
 }
 return rig;
}
function buildPaintedBanner(heroId,pal,tag,color){
 var g=new THREE.Group(),billboard=grp(g),bob=grp(billboard);
 bob.add(paintedPlane("assets/sprites/"+heroId+".png",1.9,.98,5));
 var poleP=new Part();
 poleP.cyl(.04,.05,3.1,"#6b4423",.46,1.58,.1,{rough:.8});
 poleP.cone(.08,.28,pal.accent,.46,3.26,.1,{rough:.32,metal:.7});
 poleP.sph(.08,pal.secondary,.46,3.02,.1,
  {rough:.28,emis:shade(pal.secondary,.3)});
 poleP.cyl(.06,.06,.34,"#ffd95e",.46,2.9,.1,{rz:Math.PI/2,rough:.35,metal:.7});
 poleP.build(g);
 var flag=cloth(1.3,.82,12,5,new THREE.MeshStandardMaterial({
  map:flagTexture(tag,color,pal.accent),roughness:.88,
  side:THREE.DoubleSide,alphaTest:.45}));
 flag.mesh.position.set(.46,2.5,-.56);flag.mesh.rotation.y=Math.PI/2;
 g.add(flag.mesh);
 return{group:g,bob:bob,billboard:billboard,flag:flag,
  paintKind:"banner",kind:"foot"};
}
/* equipement d'origine a taille d'equipement : bouclier violet et or
   tenu devant, arc et carquois, baton et sac de guerisseur */
var TROOP_PROP={inf:["assets/icons/troop-inf.webp",.8,.34,.8],
 arch:["assets/icons/troop-arch.webp",1.08,.4,.98],
 heal:["assets/icons/troop-heal.webp",1.08,.38,.98]};
function buildPaintedTroop(type,heroId,pal){
 if(type==="cav"){
  var rig=buildPaintedMounted(heroId,"cheval",pal,{scale:.78});
  rig.type=type;return rig;
 }
 var g=new THREE.Group(),billboard=grp(g),bob=grp(billboard);
 bob.add(paintedPlane("assets/sprites/"+heroId+".png",1.9,.98,5));
 var prop=TROOP_PROP[type]||TROOP_PROP.inf;
 var propPlane=paintedPlane(prop[0],prop[1],prop[3],6);
 propPlane.position.x=prop[2];bob.add(propPlane);
 return{group:g,bob:bob,billboard:billboard,paintKind:"troop",
  kind:"foot",type:type};
}
function buildPaintedSiege(){
 var g=new THREE.Group(),billboard=grp(g),bob=grp(billboard);
 bob.add(paintedPlane("assets/icons/troop-siege.webp",1.28,.68,5));
 return{group:g,bob:bob,billboard:billboard,paintKind:"siege",
  kind:"foot",type:"siege"};
}
/* animation de la colonne peinte d'origine : face camera, retournement
   est/ouest, rebonds synchronises avec l'allure reelle de la marche */
function animatePainted(rig,ch,ph,move,t,gait){
 if(rig.billboard){
  rig.billboard.rotation.y=-ch.heading;
  var dxh=Math.sin(ch.heading);
  if(ch.heroFlip==null)ch.heroFlip=dxh<-0.18?-1:1;
  else if(dxh<-0.18)ch.heroFlip=-1;
  else if(dxh>0.18)ch.heroFlip=1;
  rig.billboard.scale.x=ch.heroFlip;
 }
 var waveSpeed=ch.stopped?2.4:6.5+ch.speed/420;
 if(rig.paintKind==="mounted"){
  var gallop=gait.name==="gallop",trot=gait.name==="trot";
  var amp=gallop?.11:trot?.06:.032;
  var bounce=(gallop?Math.max(0,Math.sin(ph+.6))
    :Math.abs(Math.sin(ph)))*amp*move
    +(1-move)*Math.sin(t*1.8+ph)*.012;
  if(rig.mountBob){
   rig.mountBob.position.y=bounce;
   rig.mountBob.rotation.z=Math.sin(ph)*(gallop?.045:.02)*move;
   var sq=1+Math.sin(ph*2)*.012*move;
   rig.mountBob.scale.set(2-sq,sq,1);
  }
  if(rig.heroBob){
   /* assis dans la selle : le cavalier suit la monture de pres */
   rig.heroBob.position.y=bounce*1.06
    +Math.abs(Math.sin(ph+.5))*.018*move;
   rig.heroBob.rotation.z=Math.sin(ph)*.02*move;
  }
  if(rig.pennant)waveCloth(rig.pennant,t*waveSpeed,.07+move*.05,6.5,"left");
 }else if(rig.paintKind==="siege"){
  rig.bob.position.y=Math.abs(Math.sin(ph*2))*.02*move;
  rig.bob.rotation.z=Math.sin(ph*2)*.014*move;
 }else{
  /* soldats et porte-banniere au pas : rebond + balancement alternes */
  rig.bob.position.y=Math.abs(Math.cos(ph))*.075*move
   +(1-move)*Math.sin(t*2.1+ph)*.012;
  rig.bob.rotation.z=Math.sin(ph)*.04*move;
  if(rig.flag)waveCloth(rig.flag,t*waveSpeed,.085+move*.05,4.4,"left");
 }
}
function buildBanner(pal,tag,color,skin){
 var rig=buildSoldier(pal,{type:"banner",skin:skin,cape:true});
 var poleP=new Part();
 poleP.cyl(.038,.048,3.05,"#6b4423",.44,1.72,.12,{rough:.8});
 poleP.cone(.075,.26,pal.accent,.44,3.36,.12,{rough:.32,metal:.7});
 poleP.sph(.075,pal.secondary,.44,3.14,.12,
  {rough:.28,emis:shade(pal.secondary,.3)});
 poleP.cyl(.055,.055,.3,"#ffd95e",.44,2.98,.12,{rz:Math.PI/2,rough:.35,metal:.7});
 poleP.build(rig.bob);
 rig.armR.sh.rotation.x=-.55;rig.armR.el.rotation.x=-.9;
 var flag=cloth(1.28,.8,12,5,new THREE.MeshStandardMaterial({
  map:flagTexture(tag,color,pal.accent),roughness:.88,
  side:THREE.DoubleSide,alphaTest:.45}));
 flag.mesh.position.set(.44,2.66,-.52);flag.mesh.rotation.y=Math.PI/2;
 rig.bob.add(flag.mesh);rig.flag=flag;
 return rig;
}
function buildSiege(pal,skin){
 var g=new THREE.Group(),bob=grp(g),p=new Part();
 p.box(.92,.2,1.35,"#6b4423",0,.56,0,{rough:.85});
 p.box(1.0,.13,.34,pal.secondary,0,.72,.46,{rough:.8});
 p.box(.86,.1,.2,pal.accent,0,.72,-.52,{rough:.55,metal:.35});
 [-1,1].forEach(function(sd){
  var post=p.box(.13,1.0,.13,"#6b4423",sd*.36,1.08,-.02,{rx:.16,rough:.85});
  p.box(.11,.8,.11,"#8a5a34",sd*.36,.98,.34,{rx:-.55,rough:.85});
  p.box(.06,.5,.9,blanketSide(pal),sd*.48,.86,-.05,{rough:.85});
 });
 p.cyl(.16,.16,.8,"#c9a06a",0,.92,-.02,{rz:Math.PI/2,rough:.9}); /* torsion */
 for(var ri=0;ri<4;ri++)
  p.tor(.165,.022,"#8a5a34",-.3+ri*.2,.92,-.02,{ry:Math.PI/2,rough:.85});
 p.box(.54,.34,.54,pal.primary,0,.86,-.46,{rough:.8});
 p.sph(.16,"#9aa3b0",-.18,1.12,-.46,{rough:.9});
 p.sph(.13,"#7d8794",.16,1.08,-.5,{rough:.9});
 p.cyl(.17,.19,.42,"#8a5a34",.34,.82,.42,{rough:.85});
 p.tor(.18,.025,"#4a3319",.34,.94,.42,{rx:Math.PI/2,rough:.8});
 p.build(bob);
 /* roues a rayons qui tournent */
 var wheels=[];
 [[-.54,.44,.36],[.54,.44,.36],[-.54,-.48,.29],[.54,-.48,.29]].forEach(
 function(wcfg){
  var wheel=grp(bob,wcfg[0],wcfg[2],wcfg[1]),wp=new Part(),r=wcfg[2];
  wp.tor(r-.045,.05,"#4a3319",0,0,0,{ry:Math.PI/2,rough:.85});
  wp.cyl(.09,.09,.14,"#6b4423",0,0,0,{rz:Math.PI/2,rough:.8});
  for(var si=0;si<6;si++){
   var a=si/6*Math.PI;
   wp.cyl(.026,.026,(r-.05)*2,"#8a5a34",0,0,0,{rx:a,rough:.85});
  }
  wp.build(wheel);wheels.push({g:wheel,r:r});
 });
 var arm=grp(bob,0,.95,-.02),ap=new Part();
 ap.box(.14,1.35,.14,"#8a5a34",0,.52,.1,{rx:.32,rough:.85});
 ap.box(.34,.09,.34,"#6b4423",0,1.18,.3,{rough:.85});
 ap.sph(.19,"#9aa3b0",0,1.34,.32,{rough:.92});
 ap.sph(.07,"#c9d2dd",-.06,1.44,.4,{rough:.85});
 ap.build(arm);
 /* servant qui pousse derriere */
 var crew=buildSoldier(pal,{type:"inf",skin:skin});
 crew.group.position.set(0,0,-1.18);crew.group.scale.setScalar(.94);
 g.add(crew.group);
 crew.armL.sh.rotation.x=-1.25;crew.armR.sh.rotation.x=-1.25;
 crew.armL.el.rotation.x=-.2;crew.armR.el.rotation.x=-.2;
 crew.bob.rotation.x=.16;
 return{group:g,bob:bob,arm:arm,wheels:wheels,crew:crew,kind:"siege"};
}
function blanketSide(pal){return pal.secondary}
function buildTroop(type,pal,skin){
 if(type==="cav"){
  var mount=buildMount("cheval",pal,{barding:true});
  var rider=buildRider(pal,{skin:skin});
  rider.group.position.y=-.14;
  /* lance levee a la place des renes a droite */
  rider.armR.sh.rotation.x=-.25;rider.armR.el.rotation.x=-.55;
  var laP=new Part();
  laP.cyl(.032,.038,2.5,"#8a5a34",0,.75,0,{rough:.8});
  laP.cone(.055,.34,"#dfe6ee",0,2.14,0,{rough:.22,metal:.9});
  laP.sph(.06,pal.accent,0,1.92,0,{rough:.32,metal:.7});
  laP.build(rider.armR.hand);
  var pen=cloth(.62,.17,8,2,new THREE.MeshStandardMaterial({
   color:new THREE.Color(pal.secondary),roughness:.85,side:THREE.DoubleSide}));
  var pp=pen.geo.attributes.position;
  for(var pi=0;pi<pp.count;pi++){
   var px=pp.getX(pi),f=px/.62+.5;
   pp.setY(pi,pp.getY(pi)*(1-f*.92));
  }
  pen.base=pen.geo.attributes.position.array.slice();
  pen.mesh.position.set(0,1.78,-.31);pen.mesh.rotation.y=Math.PI/2;
  rider.armR.hand.add(pen.mesh);rider.pennant=pen;
  mount.group.add(rider.group);
  return{group:mount.group,bob:mount.bob,mount:mount,rider:rider,kind:"cav"};
 }
 if(type==="siege")return buildSiege(pal,skin);
 return buildSoldier(pal,{type:type||"inf",skin:skin});
}

/* ---------- poussiere de la colonne ---------- */
function makeDust(color){
 var N=isMobile()?56:96;
 var pos=new Float32Array(N*3),size=new Float32Array(N),
     alpha=new Float32Array(N),vel=new Float32Array(N*3),
     life=new Float32Array(N),maxLife=new Float32Array(N);
 for(var i=0;i<N;i++){pos[i*3+1]=-9999;life[i]=0;maxLife[i]=1}
 var g=new THREE.BufferGeometry();
 g.setAttribute("position",new THREE.BufferAttribute(pos,3));
 g.setAttribute("aSize",new THREE.BufferAttribute(size,1));
 g.setAttribute("aAlpha",new THREE.BufferAttribute(alpha,1));
 var m=new THREE.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{uColor:{value:new THREE.Color(color||"#e8d9ae")},
   uScale:{value:1},uTex:{value:blobTexture()}},
  vertexShader:"attribute float aSize;attribute float aAlpha;"+
   "varying float vA;uniform float uScale;"+
   "void main(){vA=aAlpha;vec4 mv=modelViewMatrix*vec4(position,1.0);"+
   "gl_PointSize=aSize*uScale;gl_Position=projectionMatrix*mv;}",
  fragmentShader:"uniform vec3 uColor;uniform sampler2D uTex;varying float vA;"+
   "void main(){vec4 t=texture2D(uTex,gl_PointCoord);"+
   "gl_FragColor=vec4(uColor,t.a*vA);}"});
 var points=new THREE.Points(g,m);
 points.frustumCulled=false;points.renderOrder=3;
 return{points:points,pos:pos,size:size,alpha:alpha,vel:vel,life:life,
  maxLife:maxLife,N:N,cursor:0,acc:0};
}
function dustSpawn(d,x,y,z,heading,speed){
 var i=d.cursor;d.cursor=(d.cursor+1)%d.N;
 var back=heading+Math.PI+(Math.random()-.5)*.9;
 var sp=26+Math.random()*46+speed*.012;
 d.pos[i*3]=x+(Math.random()-.5)*34;
 d.pos[i*3+1]=y+Math.random()*10;
 d.pos[i*3+2]=z+(Math.random()-.5)*34;
 d.vel[i*3]=Math.sin(back)*sp;
 d.vel[i*3+1]=16+Math.random()*30;
 d.vel[i*3+2]=Math.cos(back)*sp;
 d.maxLife[i]=d.life[i]=.85+Math.random()*.85;
 d.size[i]=26+Math.random()*38;
}
function dustUpdate(d,dt){
 for(var i=0;i<d.N;i++){
  if(d.life[i]<=0){d.alpha[i]=0;continue}
  d.life[i]-=dt;
  var f=Math.max(0,d.life[i]/d.maxLife[i]);
  d.pos[i*3]+=d.vel[i*3]*dt;
  d.pos[i*3+1]+=d.vel[i*3+1]*dt;
  d.pos[i*3+2]+=d.vel[i*3+2]*dt;
  d.vel[i*3]*=(1-dt*.9);d.vel[i*3+2]*=(1-dt*.9);
  d.vel[i*3+1]*=(1-dt*1.4);
  d.size[i]+=dt*34;
  d.alpha[i]=Math.sin(Math.min(1,(1-f)*3)*Math.PI/2)*f*.34;
 }
 d.points.geometry.attributes.position.needsUpdate=true;
 d.points.geometry.attributes.aSize.needsUpdate=true;
 d.points.geometry.attributes.aAlpha.needsUpdate=true;
}

/* ---------- scene ---------- */
function init(){
 if(inited)return !failed;
 inited=true;
 try{
  if(typeof THREE==="undefined")throw new Error("three absent");
  var vp=document.getElementById("worldViewport");
  if(!vp)throw new Error("viewport absent");
  canvas=document.createElement("canvas");
  canvas.id="march3dCanvas";canvas.setAttribute("aria-hidden","true");
  canvas.style.cssText="position:absolute;inset:0;width:100%;height:100%;"+
   "pointer-events:none;z-index:5";
  vp.appendChild(canvas);
  renderer=new THREE.WebGLRenderer({canvas:canvas,alpha:true,
   antialias:true,powerPreference:"high-performance"});
  renderer.setClearColor(0x000000,0);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.14;
  canvas.addEventListener("webglcontextlost",function(e){
   e.preventDefault();fail("contexte WebGL perdu");
  });
  scene=new THREE.Scene();
  camera=new THREE.OrthographicCamera(-100,100,100,-100,100,16000);
  scene.add(new THREE.HemisphereLight(0xd8f0ff,0x4a6b34,1.05));
  scene.add(new THREE.AmbientLight(0xfff2d8,.32));
  sun=new THREE.DirectionalLight(0xfff0d0,2.55);
  sun.castShadow=true;
  var sm=isMobile()?512:1024;
  sun.shadow.mapSize.set(sm,sm);
  sun.shadow.bias=-0.0006;sun.shadow.radius=3;
  scene.add(sun);scene.add(sun.target);
  var fill=new THREE.DirectionalLight(0xbfe0ff,.55);
  fill.position.set(2200,1800,2600);scene.add(fill);
  ground=new THREE.Mesh(new THREE.PlaneGeometry(1,1),
   new THREE.ShadowMaterial({opacity:.32}));
  ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;
  ground.position.y=0;scene.add(ground);
  return true;
 }catch(err){
  lastError=String(err&&err.message||err);
  if(canvas&&canvas.parentNode)canvas.parentNode.removeChild(canvas);
  canvas=null;renderer=null;scene=null;camera=null;
  failed=false;fail("WebGL indisponible");
  return false;
 }
}
function fail(reason){
 if(failed)return;
 failed=true;lastError=reason;
 clearAll();
 if(canvas)canvas.style.display="none";
 if(window.March3D&&March3D.onFallback)March3D.onFallback(reason);
}
function scaleFor(mapH,localH){return mapH/(localH*SIN)}
function makeChar(rig,mapH,localH,speed,phase,blobW,ringColor){
 var wrap=new THREE.Group();
 var s=scaleFor(mapH,localH);
 rig.group.scale.multiplyScalar(s);
 wrap.add(rig.group);
 groundBlob(wrap,blobW||mapH*.95);
 var ring=ringColor?clanRing(wrap,blobW*.5,ringColor):null;
 scene.add(wrap);
 return{wrap:wrap,rig:rig,tx:0,ty:0,heading:0,targetHeading:0,
  phase:phase||0,speed:speed||1250,stopped:false,placed:false,
  move:0,ring:ring,kind:rig.kind||"foot",rank:0};
}
function palette(info){
 if(info.palette)return info.palette;
 if(info.mine)return{primary:"#171321",secondary:"#7b2ff2",
  accent:"#ffd95e",soft:"#fff3c4"};
 if(info.clan&&info.clan!=="DT")return{primary:"#2a0d0d",
  secondary:"#b91c1c",accent:"#ff8a5c",soft:"#ffd9d2"};
 return{primary:"#241436",secondary:"#7b2ff2",accent:"#ffd95e",soft:"#fff3c4"};
}
function add(m,info){
 if(failed||!m||marches.has(m))return marches.has(m);
 if(marches.size>=MAX_MARCHES()){
  if(!info.mine)return false;
  var evicted=null;
  marches.forEach(function(v,k){if(!evicted&&!v.mine)evicted=k});
  if(!evicted)return false;
  remove(evicted);
  if(window.March3D&&March3D.onEvict)March3D.onEvict(evicted);
 }
 if(!init())return false;
 try{
  var pal=palette(info),chars=new Map();
  /* TOUT dans le design peint d'origine, jamais de modele generique :
     chef assis sur sa monture, et la colonne composee des heros de
     Johan en rotation (pas des clones du chef) selon sa faction. */
  var leaderId=HERO_LOOK[info.heroId]?info.heroId:"s2f";
  var pool=DARK_HEROES.indexOf(leaderId)>=0?DARK_HEROES:TROPICAL_HEROES;
  var poolStart=Math.max(0,pool.indexOf(leaderId));
  var colIdx=0;
  var nextHero=function(){
   colIdx++;
   return pool[(poolStart+colIdx)%pool.length];
  };
  var headRig=buildPaintedMounted(leaderId,info.mountId||"cheval",pal,
   {pennant:true,tag:info.clan||"DT",color:info.color||pal.secondary});
  /* echelle des chateaux (Johan, 20/12) : chef lisible mais jamais
     geant par rapport a la carte, colonne courte derriere lui */
  chars.set("head",makeChar(headRig,54,2.45,info.speed,0,70,
   info.mine?"#ffd95e":(info.color||pal.secondary)));
  var troopsShown=0;
  (info.units||[]).forEach(function(u,i){
   var rig,mapH=30,localH=2.0,blobW=34;
   if(u.kind==="banner"){
    rig=buildPaintedBanner(nextHero(),pal,info.clan||"DT",
     info.color||pal.secondary);
    mapH=40;localH=2.95;blobW=40;
   }else if(u.kind==="hero2"){
    var pal2=info.palette2||pal;
    rig=buildPaintedMounted(
     HERO_LOOK[info.hero2Id]?info.hero2Id:nextHero(),
     info.hero2MountId||"cheval",pal2,{});
    mapH=48;localH=2.45;blobW=62;
   }else if(u.kind==="siege"){
    rig=buildPaintedSiege();mapH=31;localH=1.55;blobW=50;
   }else{
    if(troopsShown>=MAX_TROOPS())return;
    troopsShown++;
    rig=buildPaintedTroop(u.type||"inf",nextHero(),pal);
    if(u.type==="cav"){mapH=36;localH=1.92;blobW=46}
    else if(u.type==="siege"){mapH=31;localH=1.55;blobW=50}
   }
   var ch=makeChar(rig,mapH,localH,info.speed,i*.85,blobW,null);
   ch.rank=u.rank||0;ch.unitKind=u.kind;
   chars.set(u.key,ch);
  });
  var dust=makeDust(info.mine?"#f2dcab":"#e0d2ac");
  scene.add(dust.points);
  marches.set(m,{info:info,chars:chars,dust:dust,mine:!!info.mine,
   born:elapsed});
  startLoop();
  return true;
 }catch(err){
  fail("erreur de creation 3D : "+(err&&err.message||err));
  return false;
 }
}
function disposeChar(ch){
 scene.remove(ch.wrap);
 ch.wrap.traverse(function(o){
  if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose();
  if(o.material&&o.material.map&&o.material.transparent)o.material.dispose();
 });
}
function remove(m){
 var rec=marches.get(m);if(!rec)return;
 rec.chars.forEach(disposeChar);
 if(rec.dust){
  scene.remove(rec.dust.points);
  rec.dust.points.geometry.dispose();rec.dust.points.material.dispose();
 }
 marches.delete(m);
}
function clearAll(){
 var list=[];marches.forEach(function(v,k){list.push(k)});
 list.forEach(remove);
}
function setChar(m,key,x,y,dx,dy,stopped){
 var rec=marches.get(m);if(!rec)return;
 var ch=rec.chars.get(key);if(!ch)return;
 ch.tx=x;ch.ty=y;ch.stopped=!!stopped;
 if(dx||dy)ch.targetHeading=Math.atan2(dx,(dy||0)/COS);
 if(!ch.placed){
  ch.placed=true;ch.heading=ch.targetHeading;
  ch.wrap.position.set(x,0,y/COS);
  ch.wrap.rotation.y=ch.heading;
 }
}
/* ---------- animation ---------- */
function gaitOf(speed){
 if(speed<1020)return{name:"walk",freq:1.12,amp:.5};
 if(speed<1780)return{name:"trot",freq:1.62,amp:.62};
 return{name:"gallop",freq:2.02,amp:.78};
}
function animateFoot(rig,ph,move,t,opts){
 opts=opts||{};
 var swing=Math.sin(ph)*.66*move;
 rig.legL.hip.rotation.x=-swing;
 rig.legR.hip.rotation.x=swing;
 rig.legL.knee.rotation.x=(Math.max(0,Math.cos(ph))*.95+.06)*move;
 rig.legR.knee.rotation.x=(Math.max(0,-Math.cos(ph))*.95+.06)*move;
 if(!opts.armsFixed){
  rig.armL.sh.rotation.x=swing*.78;
  rig.armR.sh.rotation.x=-swing*.78;
  rig.armL.el.rotation.x=-(.28+Math.max(0,-Math.cos(ph))*.4)*move-.08;
  rig.armR.el.rotation.x=-(.28+Math.max(0,Math.cos(ph))*.4)*move-.08;
 }
 rig.bob.position.y=Math.abs(Math.cos(ph))*.075*move
  +(1-move)*Math.sin(t*2.1+ph)*.012;
 rig.bob.rotation.x=(opts.lean==null?.08:opts.lean)*move;
 rig.bob.rotation.z=Math.sin(ph)*.035*move;
 if(rig.head){
  rig.head.rotation.x=Math.sin(ph*2)*.045*move;
  rig.head.rotation.y=(1-move)*Math.sin(t*.55+ph)*.22;
 }
}
function animateMount(rig,ph,move,t,gait){
 var offs=gait.name==="walk"?[0,Math.PI,-Math.PI/2,Math.PI/2]
  :gait.name==="trot"?[0,Math.PI,Math.PI,0]
  :[0,.38,Math.PI,Math.PI+.38];
 rig.mount.legs.forEach(function(leg,i){
  var a=ph+offs[i];
  leg.hip.rotation.x=-Math.sin(a)*gait.amp*move;
  leg.knee.rotation.x=(Math.max(0,Math.cos(a))*(leg.front?1.05:.8)+.05)*move;
 });
 var bobAmp=gait.name==="gallop"?.11:gait.name==="trot"?.055:.03;
 rig.mount.bob.position.y=(gait.name==="gallop"
  ?Math.max(0,Math.sin(ph+.6))*bobAmp
  :Math.abs(Math.sin(ph))*bobAmp)*move
  +(1-move)*Math.sin(t*1.8+ph)*.01;
 rig.mount.bob.rotation.x=(gait.name==="gallop"
  ?Math.sin(ph)*.085:Math.sin(ph*2)*.018)*move;
 rig.mount.neck.rotation.x=(gait.name==="gallop"
  ?Math.sin(ph-.7)*.14:Math.sin(ph)*.06)*move
  +(1-move)*Math.sin(t*.7+ph)*.05;
 rig.mount.headG.rotation.x=-rig.mount.neck.rotation.x*.55;
 rig.mount.tail.rotation.z=Math.sin(ph*.5+t*1.7)*(.16+.22*move);
 rig.mount.tail.rotation.x=-.12*move+(gait.name==="gallop"?.3*move:0);
 rig.mount.wings.forEach(function(w){
  w.g.rotation.z=w.side*(.38+Math.sin(ph*.9+t*.4)*(.1+.3*move));
 });
 if(rig.rider){
  var seat=gait.name==="gallop"?Math.sin(ph+.9)*.07
   :Math.abs(Math.sin(ph+.5))*.045;
  rig.rider.bob.position.y=seat*move;
  rig.rider.bob.rotation.x=(gait.name==="gallop"?.16:.07)*move
   +Math.sin(ph)*.03*move;
  if(rig.rider.head)rig.rider.head.rotation.y=(1-move)*Math.sin(t*.5+ph)*.2;
 }
}
function animateChar(ch,dt,t){
 var gait=gaitOf(ch.speed);
 var target=ch.stopped?0:1;
 ch.move+=(target-ch.move)*(1-Math.exp(-dt*3.2));
 if(reduced)ch.move*=.45;
 var freq=(ch.kind==="mounted"||ch.kind==="cav")?gait.freq
  :1.42+Math.min(.5,ch.speed/3200);
 ch.phase+=dt*freq*Math.PI*2*Math.max(ch.move,.001)*(reduced?.55:1);
 var ph=ch.phase,rig=ch.rig,move=ch.move;
 if(rig.paintKind)animatePainted(rig,ch,ph,move,t,gait);
 else if(rig.legL){
  var armsFixed=rig.type==="banner";
  animateFoot(rig,ph,move,t,{armsFixed:armsFixed});
  if(armsFixed){
   rig.armL.sh.rotation.x=Math.sin(ph)*.5*move;
   rig.armL.el.rotation.x=-.3*move-.1;
   rig.armR.sh.rotation.x=-.55;rig.armR.el.rotation.x=-.9;
  }
 }
 if(rig.mount)animateMount(rig,ph,move,t,gait);
 if(rig.kind==="siege"){
  rig.bob.position.y=Math.abs(Math.sin(ph*2))*.022*move;
  rig.bob.rotation.z=Math.sin(ph*2)*.012*move;
  rig.arm.rotation.x=Math.sin(ph*2)*.035*move;
  rig.wheels.forEach(function(w){w.g.rotation.x-=dt*move*ch.speed/260/w.r});
  if(rig.crew){
   animateFoot(rig.crew,ph,move,t,{armsFixed:true,lean:.16});
   rig.crew.armL.sh.rotation.x=-1.25;rig.crew.armR.sh.rotation.x=-1.25;
   rig.crew.armL.el.rotation.x=-.2;rig.crew.armR.el.rotation.x=-.2;
  }
 }
 var waveSpeed=ch.stopped?2.4:6.5+ch.speed/420;
 if(rig.flag)waveCloth(rig.flag,t*waveSpeed,.085+move*.05,4.4,"left");
 if(rig.cape)waveCloth(rig.cape,t*(waveSpeed*.85),.06+move*.07,5.2,"top");
 if(rig.rider&&rig.rider.cape)
  waveCloth(rig.rider.cape,t*(waveSpeed*.85),.06+move*.08,5.2,"top");
 if(rig.rider&&rig.rider.pennant)
  waveCloth(rig.rider.pennant,t*waveSpeed,.07+move*.05,6.5,"left");
 if(rig.pennant)waveCloth(rig.pennant,t*waveSpeed,.06+move*.04,7,"left");
 if(rig.orb){
  rig.orb.position.y=1.12+Math.sin(t*2.6+ph)*.045;
  if(rig.sparks)rig.sparks.rotation.y=t*2.2+ph;
 }
 if(ch.ring){
  var pulse=1+Math.sin(t*3.2)*.045;
  ch.ring.scale.x=ch.ring.userData.w?ch.ring.userData.w*pulse:ch.ring.scale.x;
  ch.ring.material.opacity=.45+Math.sin(t*3.2)*.15;
 }
 var k=1-Math.exp(-dt*20);
 var px=ch.wrap.position.x,pz=ch.wrap.position.z;
 var tx=ch.tx,tz=ch.ty/COS;
 if(Math.hypot(tx-px,tz-pz)>900){px=tx;pz=tz}
 else{px+=(tx-px)*k;pz+=(tz-pz)*k}
 ch.wrap.position.set(px,0,pz);
 var dh=ch.targetHeading-ch.heading;
 while(dh>Math.PI)dh-=Math.PI*2;
 while(dh<-Math.PI)dh+=Math.PI*2;
 ch.heading+=dh*(1-Math.exp(-dt*7));
 ch.wrap.rotation.y=ch.heading;
}
function startLoop(){
 if(rafId||failed)return;
 lastT=performance.now();renderStart=lastT;stageAt=lastT;
 var step=function(now){
  rafId=requestAnimationFrame(step);
  var dt=Math.min(.05,(now-lastT)/1000);lastT=now;
  try{render(dt,now)}catch(err){fail("erreur de rendu 3D : "+(err&&err.message||err))}
 };
 rafId=requestAnimationFrame(step);
}
function render(dt,now){
 if(!marches.size)return;
 var world=document.getElementById("world");
 if(!world||!world.classList.contains("on")){lastRenderAt=0;return}
 if(document.hidden){lastRenderAt=0;return}
 if(!lastRenderAt||now-lastRenderAt>2500){
  renderStart=now;stageAt=now;frameEma=16;
 }
 lastRenderAt=now;
 var vp=document.getElementById("worldViewport");
 var W=window.W;if(!vp||!W||!W.cam)return;
 var vw=vp.clientWidth,vh=vp.clientHeight;
 if(!vw||!vh)return;
 var z=W.cam.z;
 var show3d=z>=.07;
 if(canvas.style.display===(show3d?"none":""))canvas.style.display=show3d?"":"none";
 if(document.body.classList.contains("march3d-far")===show3d)
  document.body.classList.toggle("march3d-far",!show3d);
 if(!show3d)return;
 var pr=Math.min(window.devicePixelRatio||1,
  qualityStage>=1?1:(isMobile()?1.15:1.35));
 var cw=Math.round(vw*pr),chh=Math.round(vh*pr);
 if(canvas.width!==cw||canvas.height!==chh){
  renderer.setPixelRatio(1);
  renderer.setSize(cw,chh,false);
 }
 var halfW=vw/(2*z),halfH=vh/(2*z);
 camera.left=-halfW;camera.right=halfW;
 camera.top=halfH;camera.bottom=-halfH;
 camera.updateProjectionMatrix();
 var cx=W.cam.x,cz=W.cam.y/COS,L=6000;
 camera.position.set(cx,Math.cos(TILT)*L,cz+Math.sin(TILT)*L);
 camera.lookAt(cx,0,cz);
 ground.position.set(cx,0,cz);
 var gSize=Math.max(halfW,halfH/COS)*2.4;
 ground.scale.set(gSize,gSize,1);
 sun.position.set(cx-1700,3400,cz-1200);
 sun.target.position.set(cx,0,cz);
 var shadowR=Math.max(halfW,halfH/COS)*1.12;
 var sc=sun.shadow.camera;
 if(Math.abs(sc.right-shadowR)>shadowR*.08){
  sc.left=-shadowR;sc.right=shadowR;sc.top=shadowR;sc.bottom=-shadowR;
  sc.near=200;sc.far=9000;sc.updateProjectionMatrix();
 }
 elapsed+=dt;
 marches.forEach(function(rec){
  rec.chars.forEach(function(ch){
   if(ch.ring&&!ch.ring.userData.w)ch.ring.userData.w=ch.ring.scale.x;
   animateChar(ch,dt,elapsed);
  });
  /* poussiere : derriere le chef et les rangs, selon la vitesse */
  var dust=rec.dust;
  if(dust){
   dust.points.material.uniforms.uScale.value=z*pr;
   dust.points.visible=z>=.16&&qualityStage<2&&!reduced;
   if(dust.points.visible){
    var head=rec.chars.get("head");
    if(head&&!head.stopped){
     dust.acc+=dt*(rec.mine?26:16)*(0.5+head.speed/1600);
     var charsArr=[];rec.chars.forEach(function(c){charsArr.push(c)});
     while(dust.acc>=1){
      dust.acc-=1;
      var c=charsArr[Math.floor(Math.random()*charsArr.length)];
      if(!c||c.stopped)continue;
      dustSpawn(dust,c.wrap.position.x,4,c.wrap.position.z,
       c.heading,c.speed);
     }
    }
    dustUpdate(dust,dt);
   }
  }
 });
 renderer.render(scene,camera);
 if(dt>0&&dt<.2){
  frameEma=frameEma*.94+(dt*1000)*.06;frameCountGuard(now);
 }
}
var frameCount=0;
function frameCountGuard(now){
 frameCount++;
 if(now-renderStart>8000&&now-stageAt>5000&&frameEma>46){
  qualityStage++;stageAt=now;frameEma=20;
  if(qualityStage===2){
   renderer.shadowMap.enabled=false;
   scene.traverse(function(o){if(o.material)o.material.needsUpdate=true});
  }else if(qualityStage>=3){
   fail("appareil trop lent pour la 3D");
  }
 }
}
window.March3D={
 onFallback:null,onEvict:null,
 add:add,remove:remove,clear:clearAll,
 has:function(m){return marches.has(m)},
 count:function(){return marches.size},
 failed:function(){return failed},
 setHead:function(m,x,y,dx,dy,stopped){setChar(m,"head",x,y,dx,dy,stopped)},
 setUnit:function(m,u,x,y,dx,dy,stopped){
  if(u&&u._m3key!=null)setChar(m,u._m3key,x,y,dx,dy,stopped);
 },
 lastError:function(){return lastError},
 reset:function(){
  failed=false;qualityStage=0;frameEma=16;lastError="";
  renderStart=performance.now();stageAt=renderStart;
  if(!renderer){inited=false;if(canvas&&canvas.parentNode)
   canvas.parentNode.removeChild(canvas);canvas=null}
  if(renderer)renderer.shadowMap.enabled=true;
  if(canvas)canvas.style.display="";
 }
};
})();
