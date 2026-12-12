/* Fantasy Arena.io · Moteur : réglages, rendu 3D, textures et arène
   Fichier chargé dans l'ordre par index.html : les fichiers partagent les mêmes variables globales. */

const $=s=>document.querySelector(s);
const V3=THREE.Vector3, TAU=Math.PI*2, R=22, KILLS=5, MATCH=120, WAVES=10;
const touch=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window&&navigator.maxTouchPoints>0);
if(touch)document.body.classList.add('touch');
/* bloque le zoom par double-tap et par pincement (Safari iOS ignore user-scalable=no) */
{let lastT=0;const field=t=>t&&t.closest&&t.closest('input,textarea,select');
  document.addEventListener('touchend',ev=>{const now=Date.now();if(now-lastT<350&&!field(ev.target))ev.preventDefault();lastT=now;},{passive:false});
  document.addEventListener('touchmove',ev=>{if(ev.touches.length>1)ev.preventDefault();},{passive:false});
  for(const g of['gesturestart','gesturechange','gestureend'])document.addEventListener(g,ev=>ev.preventDefault(),{passive:false});
  document.addEventListener('dblclick',ev=>{if(!field(ev.target))ev.preventDefault();},{passive:false});}
let API=(()=>{try{return localStorage.getItem('fa-server')||'https://fantasy-arena-server-fcgs.onrender.com';}catch(err){return 'https://fantasy-arena-server-fcgs.onrender.com';}})();
$('#ctl').textContent=touch?'Commandes : joystick à gauche de l\'écran, boutons d\'action à droite. Un appui bref vise automatiquement l\'ennemi le plus proche ou la cible verrouillée. Glisse depuis le bouton d\'attaque ou de compétence pour viser à la main : un tracé montre la direction, l\'action part quand tu relâches (ramène le doigt au centre pour annuler). Le jeu est plus confortable en mode paysage.':'Commandes : ZQSD / WASD ou flèches pour bouger, souris pour viser, clic gauche pour attaquer, clic droit ou 1 et 2 pour les compétences, Espace pour esquiver, Tab pour verrouiller une cible.';

/* ---------- rendu ---------- */
const wrap=$('#game');
/* Fluidité : sur téléphone, éclairage plus léger, pas d'anticrénelage sur les écrans haute densité,
   et résolution ajustée en continu pour garder 60 images/s (voir gfxTick). */
const LOWGFX=touch,PR_MAX=Math.min(devicePixelRatio,touch?1.6:2),PR_MIN=touch?.8:1;
const renderer=new THREE.WebGLRenderer({antialias:!touch||devicePixelRatio<2,powerPreference:'high-performance'});
renderer.setPixelRatio(PR_MAX);
let gfx={pr:PR_MAX,acc:0,n:0,good:0,prevPr:0,prevAvg:0,capT:0,skip:2};
function gfxTick(dt){if(document.hidden)return;gfx.acc+=dt;gfx.n++;if(gfx.acc<1.5)return;
  const avg=gfx.acc/gfx.n*1000;gfx.acc=0;gfx.n=0;if(gfx.skip>0){gfx.skip--;return;}gfx.capT=Math.max(0,gfx.capT-1.5);
  // Baisse sans effet : l'écran est bridé (mode économie d'énergie, 30 images/s) → on revient en arrière.
  if(gfx.prevPr&&avg>gfx.prevAvg*.9){gfx.pr=gfx.prevPr;gfx.prevPr=0;gfx.capT=30;renderer.setPixelRatio(gfx.pr);gfx.skip=1;return;}
  gfx.prevPr=0;
  if(avg>19&&gfx.pr>PR_MIN&&!gfx.capT){gfx.prevPr=gfx.pr;gfx.prevAvg=avg;gfx.pr=Math.max(PR_MIN,+(gfx.pr*.85).toFixed(2));renderer.setPixelRatio(gfx.pr);gfx.good=0;gfx.skip=1;}
  else if(avg<14.5&&gfx.pr<PR_MAX){if(++gfx.good>=3){gfx.pr=Math.min(PR_MAX,+(gfx.pr*1.1).toFixed(2));renderer.setPixelRatio(gfx.pr);gfx.good=0;gfx.skip=1;}}
  else gfx.good=0;}
renderer.outputEncoding=THREE.sRGBEncoding;
wrap.appendChild(renderer.domElement);
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x070b18);
scene.fog=new THREE.Fog(0x070b18,40,85);
const cam=new THREE.PerspectiveCamera(46,1,.5,220);
let W=1,H=1,camDist=1;
function resize(){W=innerWidth;H=innerHeight;renderer.setSize(W,H);cam.aspect=W/H;camDist=W<H?1.55:1;cam.updateProjectionMatrix();}
addEventListener('resize',resize);resize();

const hemiL=new THREE.HemisphereLight(0x7f98ff,0x22142a,LOWGFX?.6:.85);scene.add(hemiL); // éclairage léger (téléphone) plus clair à intensité égale : compensé
const sun=new THREE.DirectionalLight(0xffe0c0,.85);sun.position.set(-10,30,14);scene.add(sun);
const coreL=new THREE.PointLight(0x3aa8ff,1.6,26);coreL.position.set(0,4,0);scene.add(coreL);

/* ---------- textures ---------- */
function cv(n){const c=document.createElement('canvas');c.width=c.height=n;return [c,c.getContext('2d')];}
const glowTex=(()=>{const [c,x]=cv(64);const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
const floorTex=(()=>{const [c,x]=cv(1024),m=512;
  const g=x.createRadialGradient(m,m,30,m,m,m);g.addColorStop(0,'#4a5266');g.addColorStop(.7,'#2c3242');g.addColorStop(1,'#1c2130');x.fillStyle=g;x.fillRect(0,0,1024,1024);
  for(let i=0;i<5000;i++){x.fillStyle=`rgba(${Math.random()<.5?255:0},${Math.random()<.5?255:0},255,${Math.random()*.05})`;x.fillRect(Math.random()*1024,Math.random()*1024,2+Math.random()*3,2+Math.random()*3);}
  x.strokeStyle='rgba(8,10,18,.8)';x.lineWidth=5;
  const rings=[70,150,230,310,390,470];
  rings.forEach((r,i)=>{x.beginPath();x.arc(m,m,r,0,TAU);x.stroke();const n=6+i*6,o=i*.37,r2=rings[i+1]||512;
    for(let k=0;k<n;k++){const a=o+k/n*TAU;x.beginPath();x.moveTo(m+Math.cos(a)*r,m+Math.sin(a)*r);x.lineTo(m+Math.cos(a)*r2,m+Math.sin(a)*r2);x.stroke();}});
  x.lineWidth=3;x.strokeStyle='rgba(120,170,255,.28)';
  for(let k=0;k<32;k++){const a=k/32*TAU;x.save();x.translate(m+Math.cos(a)*430,m+Math.sin(a)*430);x.rotate(a+Math.PI/2);
    x.beginPath();x.arc(0,0,14,.3,Math.PI-.3);x.stroke();x.beginPath();x.moveTo(-8,-12);x.lineTo(8,-12);x.moveTo(0,-20);x.lineTo(0,-4);x.stroke();x.restore();}
  x.strokeStyle='rgba(10,12,22,.7)';x.lineWidth=2;
  for(let k=0;k<40;k++){let px=Math.random()*1024,py=Math.random()*1024;x.beginPath();x.moveTo(px,py);for(let j=0;j<4;j++){px+=(Math.random()-.5)*40;py+=(Math.random()-.5)*40;x.lineTo(px,py);}x.stroke();}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t;})();

/* ---------- arène ---------- */
const add=(geo,mat,x=0,y=0,z=0,p=scene)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);p.add(m);return m;};
const std=(c,o={})=>{if(!LOWGFX)return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.7,metalness:0},o));
  const {roughness,metalness,...rest}=o;return new THREE.MeshLambertMaterial(Object.assign({color:c},rest));};
const addMat=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
add(new THREE.CircleGeometry(95,48),std(0x0d1222),0,-.05,0).rotation.x=-Math.PI/2;
const floorMesh=add(new THREE.CircleGeometry(R+.6,96),std(0xffffff,{map:floorTex,roughness:.85}),0,0,0);floorMesh.rotation.x=-Math.PI/2;
const runeMats=[];
function glowRing(r1,r2,c,op,y=.03){const m=addMat(c);m.opacity=op;runeMats.push([m,op]);const r=add(new THREE.RingGeometry(r1,r2,96),m,0,y,0);r.rotation.x=-Math.PI/2;return r;}
glowRing(2.5,2.75,0x4fd1ff,.7);glowRing(4.3,4.45,0x4fd1ff,.55);glowRing(R-.55,R-.35,0x3a9cff,.6);glowRing(15.6,15.7,0x5b7cff,.25);
for(let k=0;k<6;k++){const a=k/6*TAU+.4;const r=add(new THREE.RingGeometry(.25,.42,24),runeMats[0][0],Math.cos(a)*4.37,.035,Math.sin(a)*4.37);r.rotation.x=-Math.PI/2;}
const stone=std(0x3a4154,{roughness:.9}),stoneD=std(0x262b3a,{roughness:.9});
const wall=add(new THREE.CylinderGeometry(R+.6,R+.6,1.3,96,1,true),std(0x30364a,{side:THREE.DoubleSide,roughness:.9}),0,.65,0);
add(new THREE.TorusGeometry(R+.6,.22,8,96),stoneD,0,1.3,0).rotation.x=-Math.PI/2;
const lacquer=std(0xb3261e,{roughness:.45}),gold=std(0xd9a93c,{metalness:.8,roughness:.35}),lanternM=std(0xff6a2a,{emissive:0xff4a14,emissiveIntensity:1.3});
/* Obstacles (piliers et murs) et buissons de la carte en cours : voir js/cartes.js et buildMap plus bas. */
const OBST=[],BUSHES=[];let mapId='temple';
const lanternN=touch?2:4;
for(let k=0;k<8;k++){const a=k/8*TAU,x=Math.cos(a)*(R+1.6),z=Math.sin(a)*(R+1.6);
  add(new THREE.CylinderGeometry(.14,.18,3.2,8),stoneD,x,1.6,z);
  add(new THREE.CylinderGeometry(.42,.42,.7,10),lanternM,x,3.4,z);
  add(new THREE.ConeGeometry(.6,.35,10),lacquer,x,3.95,z);
  if(k%(8/lanternN)===1){const l=new THREE.PointLight(0xff7a3a,1.4,15);l.position.set(Math.cos(a)*(R-1),3.2,Math.sin(a)*(R-1));scene.add(l);}}
function torii(x,z,ry,s){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);scene.add(g);
  add(new THREE.CylinderGeometry(.35,.42,7,12),lacquer,-3,3.5,0,g);add(new THREE.CylinderGeometry(.35,.42,7,12),lacquer,3,3.5,0,g);
  add(new THREE.BoxGeometry(9,.55,.7),std(0x1b1a22),0,7.3,0,g);add(new THREE.BoxGeometry(7.6,.4,.5),lacquer,0,6,0,g);}
torii(0,-R-9,0,1.4);torii(-R-7,-12,Math.PI/2.6,1.1);torii(R+7,-12,-Math.PI/2.6,1.1);
for(let k=0;k<7;k++){const a=-Math.PI/2+(k-3)*.32,r=58+Math.random()*8;const h=10+Math.random()*12;
  add(new THREE.ConeGeometry(9+Math.random()*6,h,6),std(0x121a30,{roughness:1}),Math.cos(a)*r,h/2-1,Math.sin(a)*r);}
let motesRef=null;const motes=(()=>{const n=140,p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=Math.random()*TAU,r=Math.random()*R;p[i*3]=Math.cos(a)*r;p[i*3+1]=.5+Math.random()*6;p[i*3+2]=Math.sin(a)*r;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const m=new THREE.Points(g,new THREE.PointsMaterial({size:.35,map:glowTex,color:0x7fd8ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(m);return m;})();

/* ---------- cartes : décor, obstacles et buissons propres à chaque arène ---------- */
const mapG=new THREE.Group();scene.add(mapG);
const bushTex=(()=>{const [c,x]=cv(64);x.fillStyle='#fff';x.fillRect(0,0,64,64);for(let i=0;i<220;i++){const v=150+Math.random()*105|0;x.fillStyle=`rgb(${v},${v},${v})`;x.beginPath();x.arc(Math.random()*64,Math.random()*64,2+Math.random()*4,0,TAU);x.fill();}const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;})();
function pillarMesh(kind,o){const x=o.ax,z=o.az,g=new THREE.Group();g.position.set(x,0,z);mapG.add(g);
  if(kind==='lacquer'){add(new THREE.CylinderGeometry(1.5,1.7,.5,16),stone,0,.25,0,g);add(new THREE.CylinderGeometry(.9,.9,4.2,16),lacquer,0,2.6,0,g);
    add(new THREE.TorusGeometry(.92,.08,6,20),gold,0,1.2,0,g).rotation.x=Math.PI/2;add(new THREE.TorusGeometry(.92,.08,6,20),gold,0,4.1,0,g).rotation.x=Math.PI/2;
    add(new THREE.CylinderGeometry(1.4,1.1,.4,4),stoneD,0,4.9,0,g).rotation.y=Math.PI/4;}
  else if(kind==='bamboo'){const m=std(0x7fae4a,{roughness:.6}),n=std(0x4f7a2a);for(let k=0;k<5;k++){const a=k/5*TAU,h=5+Math.random()*3,rr=k?.55:0;
      add(new THREE.CylinderGeometry(.18,.2,h,8),m,Math.cos(a)*rr,h/2,Math.sin(a)*rr,g);for(let j=1;j<h;j+=1.2)add(new THREE.TorusGeometry(.2,.04,4,10),n,Math.cos(a)*rr,j,Math.sin(a)*rr,g).rotation.x=Math.PI/2;}}
  else if(kind==='rock'){const m=std(0x3a2a26,{roughness:1});const r1=add(new THREE.DodecahedronGeometry(o.r*1.1,0),m,0,o.r*.8,0,g);r1.scale.y=1.6;
    const lava=add(new THREE.TorusGeometry(o.r*1.05,.07,6,18),std(0xff6a2a,{emissive:0xff4a14,emissiveIntensity:1.2}),0,.12,0,g);lava.rotation.x=Math.PI/2;}
  else{const m=std(0xbfe8ff,{roughness:.2,metalness:.1});add(new THREE.OctahedronGeometry(o.r*1.1,0),m,0,o.r*1.2,0,g).scale.y=2.2;}}
function wallMesh(th,o){const len=Math.hypot(o.bx-o.ax,o.bz-o.az)+o.r*2,g=new THREE.Group();g.position.set((o.ax+o.bx)/2,0,(o.az+o.bz)/2);g.rotation.y=-Math.atan2(o.bz-o.az,o.bx-o.ax);mapG.add(g);
  const m=std(th.wall,{roughness:.9}),cap=std(new THREE.Color(th.wall).multiplyScalar(.7).getHex(),{roughness:.9});
  if(th.pillar==='bamboo'){for(let x=-len/2+.25;x<len/2;x+=.42){const h=2.6+Math.random()*1.6;add(new THREE.CylinderGeometry(.16,.18,h,7),std(0x8ab84f,{roughness:.6}),x,h/2,(Math.random()-.5)*.3,g);}add(new THREE.BoxGeometry(len,.12,.14),std(0x5a3a22),0,1.4,0,g);}
  else{add(new THREE.BoxGeometry(len,1.5,o.r*2),m,0,.75,0,g);add(new THREE.BoxGeometry(len+.1,.18,o.r*2+.18),cap,0,1.56,0,g);
    if(th.pillar==='lacquer')for(const sx of[-1,1])add(new THREE.CylinderGeometry(.22,.22,.5,8),lanternM,sx*(len/2-.3),1.9,0,g);}}
function bushMesh(th,b){const g=new THREE.Group();g.position.set(b.x,0,b.z);mapG.add(g);const m=std(th.bush,{map:bushTex,roughness:1});
  const n=Math.round(b.r*4);for(let k=0;k<n;k++){const a=Math.random()*TAU,d=Math.random()*b.r*.75,s=.55+Math.random()*.5;
    const c=add(G2.ico(s),m,Math.cos(a)*d,s*.55,Math.sin(a)*d,g);c.scale.y=.8;}
  const ring=add(new THREE.RingGeometry(b.r-.08,b.r,40),addMat(th.glow),0,.04,0,g);ring.rotation.x=-Math.PI/2;ring.material.opacity=.18;}
const G2={ico:s=>new THREE.IcosahedronGeometry(s,0)};
function buildMap(id){if(!CARTES.MAPS[id])id='temple';mapId=id;const M=CARTES.MAPS[id],th=M.theme;
  while(mapG.children.length)mapG.remove(mapG.children[0]);
  OBST.length=0;OBST.push(...CARTES.obstaclesOf(id));BUSHES.length=0;BUSHES.push(...CARTES.bushesOf(id));
  for(const o of OBST)if(o.kind==='pillar')pillarMesh(th.pillar,o);else wallMesh(th,o);
  for(const b of BUSHES)bushMesh(th,b);
  scene.background.set(th.bg);scene.fog.color.set(th.bg);hemiL.color.set(th.hemi);floorMesh.material.color.set(th.floor);
  for(const [m] of runeMats)m.color.set(th.glow);motes.material.color.set(th.mote);coreL.color.set(th.glow);}
buildMap('temple');
