/* Bonk Heroes · Moteur : réglages, rendu 3D, textures et arène
   Fichier chargé dans l'ordre par index.html : les fichiers partagent les mêmes variables globales. */

const $=s=>document.querySelector(s);
const V3=THREE.Vector3, TAU=Math.PI*2, R=22, KILLS=5, MATCH=120, WAVES=5;
const touch=window.FA_TOUCH!=null?!!window.FA_TOUCH:(matchMedia('(pointer:coarse)').matches||('ontouchstart' in window&&navigator.maxTouchPoints>0));   // FA_TOUCH : donné par CrazyGames (type d'appareil)
if(touch)document.body.classList.add('touch');
if(window.FA_CG){document.body.classList.add('cg');if(!window.FA_CG_ADS)document.body.classList.add('noads');}   // noads : boutons de pub cachés (Basic Launch CrazyGames : pubs désactivées)   // version CrazyGames : pas de comptes, guilde ni mode en ligne
/* bloque le zoom par double-tap et par pincement (Safari iOS ignore user-scalable=no) */
{let lastT=0;const field=t=>t&&t.closest&&t.closest('input,textarea,select');
  document.addEventListener('touchend',ev=>{const now=Date.now();if(now-lastT<350&&!field(ev.target))ev.preventDefault();lastT=now;},{passive:false});
  document.addEventListener('touchmove',ev=>{if(ev.touches.length>1)ev.preventDefault();},{passive:false});
  for(const g of['gesturestart','gesturechange','gestureend'])document.addEventListener(g,ev=>ev.preventDefault(),{passive:false});
  document.addEventListener('dblclick',ev=>{if(!field(ev.target))ev.preventDefault();},{passive:false});}
let API=window.FA_CG?'':(()=>{try{return localStorage.getItem('fa-server')||'https://fantasy-arena-server-fcgs.onrender.com';}catch(err){return 'https://fantasy-arena-server-fcgs.onrender.com';}})();
$('#ctl').textContent=touch?'Commandes : joystick à gauche de l\'écran, boutons d\'action à droite. Un appui bref vise automatiquement l\'ennemi le plus proche ou la cible verrouillée. Glisse depuis le bouton d\'attaque ou de compétence pour viser à la main : un tracé montre la direction, l\'action part quand tu relâches (ramène le doigt au centre pour annuler). Le jeu est plus confortable en mode paysage.':'Commandes : ZQSD / WASD ou flèches pour bouger, souris pour viser, clic gauche pour attaquer, clic droit ou 1 et 2 pour les compétences, Espace pour esquiver, Tab pour verrouiller une cible.';

/* ---------- rendu ---------- */
const wrap=$('#game');
/* Fluidité : sur téléphone, éclairage plus léger, pas d'anticrénelage sur les écrans haute densité,
   et résolution ajustée en continu pour garder 60 images/s (voir gfxTick). */
// Téléphone : on démarre à 2 pixels par point (net sur les écrans très denses) et on monte jusqu'à 2,4 si le téléphone suit ;
// l'anticrénelage (bords lisses) est activé partout : sur les puces de téléphone il ne coûte presque rien.
const LOWGFX=touch,PR_MAX=Math.min(devicePixelRatio,touch?2.1:2),PR_MIN=touch?1:1,PR_START=Math.min(PR_MAX,2);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(PR_START);
let gfx={pr:PR_START,t:0,n:0,slow:0,sum:0,good:0,prevPr:0,prevSlow:0,capT:0,skip:2};
/* Résolution automatique. Avant, elle baissait au moindre ralentissement (chargement d'une partie, écran de fin…)
   et ne remontait presque jamais sur un téléphone à 60 images/s : la qualité baissait à chaque partie.
   Maintenant : on ne mesure qu'en combat, on ignore les à-coups de chargement, et on remonte dès que ça redevient fluide. */
function gfxTick(dt){if(document.hidden||(typeof state!=='undefined'&&state!=='play')){gfx.t=gfx.n=gfx.slow=gfx.sum=0;return;}
  if(dt>.2)return;gfx.t+=dt;gfx.n++;gfx.sum+=dt;if(dt>.024)gfx.slow++;if(gfx.t<2)return;
  const sf=gfx.slow/gfx.n,avg=gfx.sum/gfx.n*1000;if(window.deskSlow)deskSlow(avg);gfx.t=gfx.n=gfx.slow=gfx.sum=0;if(gfx.skip>0){gfx.skip--;return;}gfx.capT=Math.max(0,gfx.capT-2);
  // Baisse sans effet (écran bridé à 30 images/s en mode économie d'énergie) → on revient en arrière et on n'insiste plus.
  if(gfx.prevPr&&sf>gfx.prevSlow*.7){gfx.pr=gfx.prevPr;gfx.prevPr=0;gfx.capT=40;renderer.setPixelRatio(gfx.pr);gfx.skip=1;return;}
  gfx.prevPr=0;
  if(sf>(touch?.15:.3)&&gfx.pr>PR_MIN&&!gfx.capT){gfx.prevPr=gfx.pr;gfx.prevSlow=sf;gfx.pr=Math.max(PR_MIN,+(gfx.pr*.88).toFixed(2));renderer.setPixelRatio(gfx.pr);gfx.good=0;gfx.skip=1;}
  else if(sf<.06&&avg<19&&gfx.pr<PR_MAX){if(++gfx.good>=2){gfx.pr=Math.min(PR_MAX,+(gfx.pr*1.12).toFixed(2));renderer.setPixelRatio(gfx.pr);gfx.good=0;gfx.skip=1;}}
  else gfx.good=0;}
function gfxReset(){gfx.skip=2;gfx.prevPr=0;gfx.good=0;if(gfx.pr<PR_START){gfx.pr=PR_START;renderer.setPixelRatio(gfx.pr);}}   // chaque nouvelle partie repart en pleine qualité
renderer.outputEncoding=THREE.sRGBEncoding;
/* Couleurs vives : chaque matériau sort un peu plus saturé et plus clair (ajout de 2 calculs par pixel, sans passe en plus). */
THREE.ShaderChunk.encodings_fragment+='\n{float gl=dot(gl_FragColor.rgb,vec3(.3,.59,.11));gl_FragColor.rgb=max(vec3(0.),mix(vec3(gl),gl_FragColor.rgb,1.38))*1.05;}\n';
wrap.appendChild(renderer.domElement);
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x070b18);
scene.fog=new THREE.Fog(0x070b18,40,85);
const cam=new THREE.PerspectiveCamera(46,1,4,220);   // plan proche à 4 : la caméra est toujours à plus de 13 du décor, et la profondeur est bien plus précise sur téléphone (évite le scintillement du sol)
let W=1,H=1,camDist=1;
function resize(){W=innerWidth;H=innerHeight;renderer.setSize(W,H);cam.aspect=W/H;camDist=W<H?1.55:1;cam.updateProjectionMatrix();}
addEventListener('resize',resize);resize();

const hemiL=new THREE.HemisphereLight(0x7f98ff,0x5a4a86,LOWGFX?.6:.8);scene.add(hemiL); // éclairage léger (téléphone) plus clair à intensité égale : compensé
const sun=new THREE.DirectionalLight(0xfff0d8,.85);sun.position.set(-10,30,14);scene.add(sun);
const coreL=new THREE.PointLight(0x3aa8ff,1.6,26);coreL.position.set(0,4,0);scene.add(coreL);

/* ---------- textures ---------- */
function cv(n){const c=document.createElement('canvas');c.width=c.height=n;return [c,c.getContext('2d')];}
const glowTex=(()=>{const [c,x]=cv(64);const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
const floorTex=(()=>{const [c,x]=cv(1024),m=512;
  const g=x.createRadialGradient(m,m,30,m,m,m);g.addColorStop(0,'#b4b4b8');g.addColorStop(.7,'#9a9aa0');g.addColorStop(1,'#84848c');x.fillStyle=g;x.fillRect(0,0,1024,1024);
  for(let i=0;i<5000;i++){x.fillStyle=`rgba(${Math.random()<.5?255:0},${Math.random()<.5?255:0},255,${Math.random()*.05})`;x.fillRect(Math.random()*1024,Math.random()*1024,2+Math.random()*3,2+Math.random()*3);}
  x.strokeStyle='rgba(40,46,84,.5)';x.lineWidth=5;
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
const vivMat=(c,map)=>{const m=new THREE.MeshBasicMaterial({color:c,map:map||null,transparent:true,depthWrite:false,side:THREE.DoubleSide});m.color.convertSRGBToLinear();return m;};   // effets au sol et coups : vraie couleur, lisible sur un sol clair
const groundM=std(0x0d1222);add(new THREE.CircleGeometry(95,48),groundM,0,-.05,0).rotation.x=-Math.PI/2;
const floorMesh=add(new THREE.CircleGeometry(R+.6,96),std(0xffffff,{map:floorTex,roughness:.85}),0,0,0);floorMesh.rotation.x=-Math.PI/2;
const runeMats=[];
function glowRing(r1,r2,c,op,y=.03){const m=addMat(c);m.opacity=op;runeMats.push([m,op]);const r=add(new THREE.RingGeometry(r1,r2,96),m,0,y,0);r.rotation.x=-Math.PI/2;return r;}
glowRing(2.5,2.75,0x4fd1ff,.7);glowRing(4.3,4.45,0x4fd1ff,.55);glowRing(R-.55,R-.35,0x3a9cff,.6);glowRing(15.6,15.7,0x5b7cff,.25);
for(let k=0;k<6;k++){const a=k/6*TAU+.4;const r=add(new THREE.RingGeometry(.25,.42,24),runeMats[0][0],Math.cos(a)*4.37,.035,Math.sin(a)*4.37);r.rotation.x=-Math.PI/2;}
const stone=std(0x3a4154,{roughness:.9}),stoneD=std(0x262b3a,{roughness:.9});
const wall=add(new THREE.CylinderGeometry(R+.6,R+.6,1.3,96,1,true),std(0x30364a,{side:THREE.DoubleSide,roughness:.9}),0,.65,0);
const rimTop=add(new THREE.TorusGeometry(R+.6,.22,8,96),stoneD,0,1.3,0);rimTop.rotation.x=-Math.PI/2;
const lacquer=std(0xb3261e,{roughness:.45}),gold=std(0xd9a93c,{metalness:.8,roughness:.35}),lanternM=std(0xff6a2a,{emissive:0xff4a14,emissiveIntensity:1.3});
/* Obstacles (piliers et murs) et buissons de la carte en cours : voir js/cartes.js et buildMap plus bas. */
const OBST=[],BUSHES=[];let mapId='temple';
const lanternN=touch?2:4,baseDeco=new THREE.Group();scene.add(baseDeco);   // décor en formes simples, remplacé par les modèles 3D sur les cartes qui en ont
for(let k=0;k<8;k++){const a=k/8*TAU,x=Math.cos(a)*(R+1.6),z=Math.sin(a)*(R+1.6);
  add(new THREE.CylinderGeometry(.14,.18,3.2,8),stoneD,x,1.6,z,baseDeco);
  add(new THREE.CylinderGeometry(.42,.42,.7,10),lanternM,x,3.4,z,baseDeco);
  add(new THREE.ConeGeometry(.6,.35,10),lacquer,x,3.95,z,baseDeco);
  if(k%(8/lanternN)===1){const l=new THREE.PointLight(0xff7a3a,1.4,15);l.position.set(Math.cos(a)*(R-1),3.2,Math.sin(a)*(R-1));scene.add(l);}}
function torii(x,z,ry,s){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);baseDeco.add(g);
  add(new THREE.CylinderGeometry(.35,.42,7,12),lacquer,-3,3.5,0,g);add(new THREE.CylinderGeometry(.35,.42,7,12),lacquer,3,3.5,0,g);
  add(new THREE.BoxGeometry(9,.55,.7),std(0x1b1a22),0,7.3,0,g);add(new THREE.BoxGeometry(7.6,.4,.5),lacquer,0,6,0,g);}
torii(0,-R-9,0,1.4);torii(-R-7,-12,Math.PI/2.6,1.1);torii(R+7,-12,-Math.PI/2.6,1.1);
const hillM=std(0x121a30,{roughness:1}),hillsG=new THREE.Group();scene.add(hillsG);   // collines sombres du fond (cachées dans le désert et le ciel)
for(let k=0;k<7;k++){const a=-Math.PI/2+(k-3)*.32,r=58+Math.random()*8;const h=10+Math.random()*12;
  add(new THREE.ConeGeometry(9+Math.random()*6,h,6),hillM,Math.cos(a)*r,h/2-1,Math.sin(a)*r,hillsG);}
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
  if(th.pillar==='bamboo'){const bm=std(0x8ab84f,{roughness:.6});for(let x=-len/2+.25;x<len/2;x+=.42){const h=2.6+Math.random()*1.6;add(new THREE.CylinderGeometry(.16,.18,h,7),bm,x,h/2,(Math.random()-.5)*.3,g);}add(new THREE.BoxGeometry(len,.12,.14),std(0x5a3a22),0,1.4,0,g);}
  else{add(new THREE.BoxGeometry(len,1.5,o.r*2),m,0,.75,0,g);add(new THREE.BoxGeometry(len+.1,.18,o.r*2+.18),cap,0,1.56,0,g);
    if(th.pillar==='lacquer')for(const sx of[-1,1])add(new THREE.CylinderGeometry(.22,.22,.5,8),lanternM,sx*(len/2-.3),1.9,0,g);}}
/* Buissons dans le style des modèles KayKit : boules de feuillage lisses, plus claires en haut, avec fleurs, braises ou neige selon la carte.
   Ils bougent doucement au vent et frémissent quand quelqu'un passe dedans. */
const BUSH_STYLE={temple:{c:[0x23703a,0x4fa846],deco:'flowers',dc:[0xff7ab0,0xffe066,0xffffff]},bambou:{c:[0x1d7a34,0x5cc040],deco:'flowers',dc:[0xffe066,0xffffff]},
  volcan:{c:[0x4a2a22,0x8a4a2c],deco:'embers',dc:[0xff6a1a,0xffa040]},neige:{c:[0x1f5a52,0x3f8f7a],deco:'snow',dc:[0xffffff]},
  desert:{c:[0x4f6424,0x748034],deco:'flowers',dc:[0xff7a4a,0xffe066]},tombes:{c:[0x2a3a44,0x47606a],deco:'embers',dc:[0x5dffa0,0xb0ffd8]},celeste:{c:[0xdfe8ff,0xffffff],deco:'flowers',dc:[0xffd76a,0xffb0d0]}};
const bushGeo=(()=>{const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position,col=new Float32Array(p.count*3);   // boule à facettes un peu bosselée, foncée en bas et claire en haut
  const j=(x,y,z)=>{const h=Math.sin(x*12.9898+y*78.233+z*37.719)*43758.5453;return 1+(h-Math.floor(h)-.5)*.28;};
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=j(Math.round(x*100),Math.round(y*100),Math.round(z*100));p.setXYZ(i,x*k,y*k,z*k);
    const t=Math.min(1,Math.max(0,(y+.8)/1.6)),v=.45+.55*t;col[i*3]=col[i*3+1]=col[i*3+2]=v;}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();return g;})();
const capGeo=new THREE.SphereGeometry(1.04,10,4,0,TAU,0,Math.PI*.27),dotGeo=new THREE.IcosahedronGeometry(1,1);
const decoMats={};function bushDeco(k,c){const key=k+c;return decoMats[key]||(decoMats[key]=k==='embers'?new THREE.MeshBasicMaterial({color:c}):k==='snow'?std(c,{roughness:.6,flatShading:true}):std(c,{roughness:.5}));}   // matériaux partagés : les fleurs d'un buisson fusionnent
const bushMats={};function bushMat(c){return bushMats[c]||(bushMats[c]=std(c,{vertexColors:true,flatShading:true,roughness:.9}));}
const BUSHG=[];
function bushMesh(th,b){const st=BUSH_STYLE[mapId]||BUSH_STYLE.temple,g=new THREE.Group();g.position.set(b.x,0,b.z);mapG.add(g);
  let seed=Math.round(b.x*31+b.z*17)+999;const rr=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const n=Math.round(b.r*3.2)+2,blobs=[];
  for(let k=0;k<n;k++){const a=k/n*TAU+rr()*.6,d=k===0?0:b.r*(.35+rr()*.4),s=(k===0?1:.65+rr()*.35)*Math.min(1.25,b.r*.5);
    const x=Math.cos(a)*d,z=Math.sin(a)*d,y=s*.55,m=add(bushGeo,bushMat(rr()<.5?st.c[0]:st.c[1]),x,y,z,g);m.scale.set(s,s*.85,s);m.rotation.y=rr()*TAU;blobs.push([x,y,z,s]);
    if(st.deco==='snow'){const c=add(capGeo,bushDeco('snow',0xf4fbff),x,y+s*.08,z,g);c.scale.set(s,s*.85,s);}}
  if(st.deco!=='snow')for(let k=0;k<Math.round(b.r*4);k++){const [x,y,z,s]=blobs[Math.floor(rr()*blobs.length)],a=rr()*TAU,h=.35+rr()*.55;   // petites fleurs ou braises sur le dessus
    const px=x+Math.cos(a)*s*.62*Math.sqrt(1-h*h),pz=z+Math.sin(a)*s*.62*Math.sqrt(1-h*h),c=st.dc[k%st.dc.length];
    const mat=bushDeco(st.deco,c);const f=add(dotGeo,mat,px,y+h*s*.85,pz,g);f.scale.setScalar(st.deco==='embers'?.07:.09);}
  const ring=add(new THREE.RingGeometry(b.r-.08,b.r,40),addMat(th.glow),0,.04,0,g);ring.rotation.x=-Math.PI/2;ring.material.opacity=.14;
  mergeGroup(g);BUSHG.push({g,b,ph:rr()*9,shake:0});}
function bushTick(t,dt){for(const B of BUSHG){if(B.g.parent!==mapG)continue;
    if(typeof ents!=='undefined')for(const e of ents)if(!e.dead&&e.vel&&e.vel.lengthSq()>1&&Math.hypot(e.pos.x-B.b.x,e.pos.z-B.b.z)<B.b.r){B.shake=Math.min(1,B.shake+dt*6);
        if(Math.random()<dt*6)spawnP(new THREE.Vector3(e.pos.x,.8,e.pos.z),(BUSH_STYLE[mapId]||BUSH_STYLE.temple).c[1],new THREE.Vector3((Math.random()-.5)*2,1.4,(Math.random()-.5)*2),.5,.22,3);}   // feuilles qui volent
    B.shake=Math.max(0,B.shake-dt*2);const w=Math.sin(t*1.3+B.ph)*.025+Math.sin(t*22+B.ph)*.06*B.shake;B.g.rotation.z=w;B.g.rotation.x=w*.6;B.g.scale.y=1+Math.sin(t*1.7+B.ph)*.02;}}
const G2={ico:s=>new THREE.IcosahedronGeometry(s,0)};
/* ---------- libérer la mémoire de la carte graphique ----------
   Quand un personnage, un monstre ou un décor disparaît, ses formes 3D, ses matériaux et la « texture d'os » de son
   animation restent sinon dans la carte graphique : partie après partie, le téléphone ralentit puis peut planter.
   Les formes et matériaux partagés (modèles KayKit d'origine, formes communes) sont marqués avec keep() et gardés. */
const KEEP_GEO=new WeakSet(),KEEP_MAT=new WeakSet();
/* ---------- fusion de pièces : moins d'objets à dessiner = moins de lag sur téléphone ----------
   mergeGeo assemble plusieurs formes (chacune avec sa place et, si on veut, sa couleur) en une seule.
   mergeGroup fait ça pour toutes les pièces d'un groupe qui partagent le même matériau (le groupe peut toujours bouger). */
function mergeGeo(items){const geos=items.map(it=>{const g=it.g.index?it.g.toNonIndexed():it.g.clone();g.applyMatrix4(it.m);
    if(it.c!=null){const c=new THREE.Color(it.c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let j=0;j<n;j++){a[j*3]=c.r;a[j*3+1]=c.g;a[j*3+2]=c.b;}g.setAttribute('color',new THREE.BufferAttribute(a,3));}return g;});
  const out=new THREE.BufferGeometry(),names=Object.keys(geos[0].attributes).filter(k=>geos.every(g=>g.attributes[k]&&g.attributes[k].itemSize===geos[0].attributes[k].itemSize));
  for(const k of names){let tot=0;for(const g of geos)tot+=g.attributes[k].array.length;const arr=new Float32Array(tot);let o=0;for(const g of geos){arr.set(g.attributes[k].array,o);o+=g.attributes[k].array.length;}out.setAttribute(k,new THREE.BufferAttribute(arr,geos[0].attributes[k].itemSize));}
  for(const g of geos)g.dispose();return out;}
function mergeGroup(g){const by=new Map();for(const c of g.children)if(c.isMesh&&!c.isInstancedMesh&&!c.isSkinnedMesh&&!c.children.length&&!c.userData.own){if(!by.has(c.material))by.set(c.material,[]);by.get(c.material).push(c);}
  for(const [mat,l] of by){if(l.length<2)continue;const geo=mergeGeo(l.map(m=>{m.updateMatrix();return {g:m.geometry,m:m.matrix};}));
    for(const m of l){g.remove(m);if(!KEEP_GEO.has(m.geometry))m.geometry.dispose();}g.add(new THREE.Mesh(geo,mat));}}
function keep(...xs){for(const x of xs)if(x)(x.isMaterial?KEEP_MAT:KEEP_GEO).add(x);}
function freeObj(root,geoOnly){if(!root)return;root.traverse(o=>{if(o.skeleton&&o.skeleton.boneTexture)o.skeleton.dispose();
  if(o.geometry&&!KEEP_GEO.has(o.geometry))o.geometry.dispose();if(geoOnly)return;
  const ms=Array.isArray(o.material)?o.material:o.material?[o.material]:[];for(const m of ms)if(!KEEP_MAT.has(m))m.dispose();});}
function buildMap(id){if(!CARTES.MAPS[id])id='temple';mapId=id;const M=CARTES.MAPS[id],th=M.theme;
  while(mapG.children.length){const c=mapG.children[0];mapG.remove(c);freeObj(c,true);}BUSHG.length=0;
  OBST.length=0;OBST.push(...CARTES.obstaclesOf(id));BUSHES.length=0;BUSHES.push(...CARTES.bushesOf(id));
  const K=KIT.ready&&KIT_MAPS[id];baseDeco.visible=wall.visible=rimTop.visible=!K;floorMesh.visible=!K||!!K.floor;   // vrai booléen : three.js ne cache un objet que si visible vaut exactement false
  buildKit(K?id:null);
  if(!K||!K.obst)for(const o of OBST)if(o.kind==='pillar')pillarMesh(th.pillar,o);else wallMesh(th,o);
  for(const b of BUSHES)bushMesh(th,b);
  for(const c of mapG.children)if(c.isGroup&&!BUSHG.some(B=>B.g===c))mergeGroup(c);   // piliers et murs : une pièce par matériau
  scene.fog.color.set(th.bg).convertSRGBToLinear();{const b=scene.background.set(th.bg),l=b.r*.3+b.g*.59+b.b*.11;for(const k of['r','g','b'])b[k]=Math.min(1,Math.max(0,l+(b[k]-l)*1.38)*1.05);}   // le fond suit le même réglage que les matériaux : pas de bord visible à l'horizon
  hemiL.color.set(th.hemi);floorMesh.material.color.set(th.floor).convertSRGBToLinear().multiplyScalar(2*(th.floorK||1));groundM.color.set(th.ground).convertSRGBToLinear().multiplyScalar(.75);hillM.color.set(th.hill||0x121a30).convertSRGBToLinear();hillsG.visible=!th.noHills;
  for(const [m] of runeMats)m.color.set(th.glow);motes.material.color.set(th.mote);coreL.color.set(th.glow);}
/* ---------- décor en modèles 3D (packs KayKit Dungeon et Medieval Hexagon, même style que les personnages) ----------
   Les obstacles gardent exactement leur place et leur taille : seul l'habillage change
   (le serveur et les collisions ne sont pas touchés). Une pièce « nom@variante » utilise une teinte (neige, roche sombre). */
const KIT={ready:false,n:0,g:{},v:{}},kitG=new THREE.Group(),kitFlames=[];scene.add(kitG);
const KIT_MAPS={temple:{fn:kitTemple,obst:1,floor:0},bambou:{fn:kitBambou,obst:0,floor:1},volcan:{fn:kitVolcan,obst:1,floor:1},neige:{fn:kitNeige,obst:1,floor:1},
  desert:{fn:kitDesert,obst:1,floor:1},tombes:{fn:kitTombes,obst:1,floor:1},celeste:{fn:kitCeleste,obst:1,floor:1}};
const KIT_VAR={snow:m=>{m.color.setHex(0xffffff);m.emissive=new THREE.Color(0x8aa4bf);},dark:m=>m.color.setHex(0x5a4642),ash:m=>m.color.setHex(0x3a2e2c),
  sand:m=>{m.color.setHex(0xffc88a);m.emissive=new THREE.Color(0x4a2c10);},marble:m=>{m.color.setHex(0xfff4dc);m.emissive=new THREE.Color(0x6a6250);},grave:m=>m.color.setHex(0x7a88a0)};
function kitMat(name){const [b,v]=name.split('@'),k=KIT.g[b];if(!k)return null;if(!v)return k.mat;const key=name;if(!KIT.v[key]){const m=k.mat.clone();KIT_VAR[v](m);KIT.v[key]=m;}return KIT.v[key];}
const flameMat=c=>new THREE.SpriteMaterial({map:glowTex,color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true});
function kitInst(name,list){const k=KIT.g[name.split('@')[0]];if(!k||!list.length)return null;const im=new THREE.InstancedMesh(k.geo,kitMat(name),list.length),o=new THREE.Object3D();
  list.forEach((t,i)=>{o.position.set(t[0],t[1],t[2]);o.rotation.set(0,t[3]||0,0);const sc=t[4]||1;o.scale.set(t[5]||sc,t[6]||sc,t[7]||sc);o.updateMatrix();im.setMatrixAt(i,o.matrix);});
  im.frustumCulled=false;kitG.add(im);return im;}
function kitFlame(x,y,z,s=1,c=0xff6a1a,c2=0xffb050){const f=new THREE.Sprite(flameMat(c));f.position.set(x,y,z);f.scale.setScalar(1.8*s);kitG.add(f);const k=new THREE.Sprite(flameMat(c2));k.scale.setScalar(.4);f.add(k);kitFlames.push({f,s,c:c===0xff6a1a?0xff8a3a:c,ph:Math.random()*9});}
function kitTick(t){for(const k of kitFlames){const v=1+Math.sin(t*11+k.ph)*.08+Math.sin(t*23+k.ph*2)*.05;k.f.scale.setScalar(1.8*k.s*v);
    if(Math.random()<.03)spawnP(new THREE.Vector3(k.f.position.x,k.f.position.y+.2,k.f.position.z),k.c,new THREE.Vector3((Math.random()-.5)*.4,1.2,(Math.random()-.5)*.4),.9,.18);}}   // braises qui s'envolent
function buildKit(id){while(kitG.children.length){const c=kitG.children.pop();if(c.isSprite||c.userData.own){c.material.dispose();}}kitFlames.length=0;if(!id)return;
  let seed=7;const rr=()=>(seed=(seed*16807)%2147483647)/2147483647;const L={};const put=(n,...t)=>(L[n]=L[n]||[]).push(t);
  KIT_MAPS[id].fn(put,rr);for(const n in L)kitInst(n,L[n]);}
const face=a=>-a-Math.PI/2;   // rotation qui tourne la face avant (+z) d'une pièce vers le centre de l'arène
const rnd2=f=>f()*2-1;
function kitGlow(x,z,r,c,op=.5){const m=addMat(c);m.opacity=op;const d=add(new THREE.CircleGeometry(r,24),m,x,.03,z,kitG);d.rotation.x=-Math.PI/2;d.userData.own=1;return d;}   // flaque lumineuse au sol (lave)
// anneau de rochers autour de l'arène (cartes nature), bas pour ne jamais cacher les joueurs
function rockRim(put,rr,v){const n=46;for(let k=0;k<n;k++){const a=(k+.5)/n*TAU,r=R+1.1+rr()*.3;put((k%3?'rock_single_E':'rock_single_C')+v,Math.cos(a)*r,-.05,Math.sin(a)*r,rr()*TAU,0,5+rr()*1.5,4+rr()*2.5,5+rr()*1.5);}}
// murets de pierre à la taille exacte des collisions
function rockWalls(put,rr,v){for(const o of OBST)if(o.kind!=='pillar'){const len=Math.hypot(o.bx-o.ax,o.bz-o.az),n=Math.max(2,Math.round(len/1.3)+1),w=(o.r*2+.35)/.34;   // rangée de gros rochers le long du muret
  for(let i=0;i<n;i++){const t=i/(n-1);put((i%2?'rock_single_C':'rock_single_D')+v,o.ax+(o.bx-o.ax)*t,-.05,o.az+(o.bz-o.az)*t,rr()*TAU,0,w*(.9+rr()*.25),6.5+rr()*2,w*(.9+rr()*.25));}}}
/* ordinateur : l'écran large montre l'extérieur du temple, on y met une forêt (2 dessins en tout) */
function templeTrees(rr0){let s=11;const rr=()=>(s=(s*16807)%2147483647)/2147483647,n=230,o=new THREE.Object3D(),col=new THREE.Color(),
    leaf=new THREE.InstancedMesh(TREE_G[0],TREE_M[0],n*2),trunk=new THREE.InstancedMesh(TREE_G[1],TREE_M[1],n);
  for(let i=0;i<n;i++){const a=rr()*TAU,r=34+Math.pow(rr(),.8)*34,x=Math.cos(a)*r,z=Math.sin(a)*r,h=3.2+rr()*2.6,ry=rr()*TAU;col.setHSL(.34+rr()*.09,.45,.26+rr()*.1).convertSRGBToLinear();
    o.rotation.set(0,ry,0);o.position.set(x,h*.42+.5,z);o.scale.set(h*.42,h*.62,h*.42);o.updateMatrix();leaf.setMatrixAt(i*2,o.matrix);leaf.setColorAt(i*2,col);
    o.position.y=h*.8+.5;o.scale.set(h*.3,h*.5,h*.3);o.updateMatrix();leaf.setMatrixAt(i*2+1,o.matrix);leaf.setColorAt(i*2+1,col.offsetHSL(0,0,.05));
    o.position.y=.4;o.scale.set(h*.1,1.2,h*.1);o.updateMatrix();trunk.setMatrixAt(i,o.matrix);}
  leaf.frustumCulled=trunk.frustumCulled=false;kitG.add(leaf,trunk);}
const TREE_G=[new THREE.ConeGeometry(1,1,7),new THREE.CylinderGeometry(.8,1,1,6)],TREE_M=[std(0xffffff,{flatShading:true}),std(0x6b3f22)];
const camSide=a=>Math.sin(a)>.25;   // la caméra regarde vers -z : ce qui est du côté +z passe devant elle
function scatter(put,rr,names,n,r0,r1,s0,s1,v=''){for(let k=0;k<n;k++){const a=rr()*TAU,r=r0+rr()*(r1-r0);put(names[k%names.length]+v,Math.cos(a)*r,0,Math.sin(a)*r,rr()*TAU,s0+rr()*(s1-s0));}}

function kitTemple(put,rr){
  if(!touch)templeTrees(rr);
  // sol en dalles, jusqu'au-delà du mur du fond
  for(let x=-34;x<=34;x+=4)for(let z=-34;z<=34;z+=4)if(Math.hypot(x,z)<31)put('floor_tile_large',x,-.05,z,((x+z)/4&1)*Math.PI/2);
  // bordure de l'arène : murets bas
  const nb=36;for(let k=0;k<nb;k++){const a=(k+.5)/nb*TAU;put('barrier_column',Math.cos(a)*(R+.95),0,Math.sin(a)*(R+.95),face(a),0,(TAU*(R+.95)/nb)/4*1.02,1,1);}
  // mur du fond avec arches et brèches
  const nw=30,RW=30;for(let k=0;k<nw;k++){const a=(k+.5)/nw*TAU,n=k%5===2?'wall_broken':k%3===0?'wall_arched':'wall';put(n,Math.cos(a)*RW,0,Math.sin(a)*RW,face(a),0,(TAU*RW/nw)/4*1.01,1.5,1.5);
    if(k%3===1){const b=Math.cos(a)*(RW-.75*1.5-.05),c=Math.sin(a)*(RW-.75*1.5-.05);put(k%2?'banner_patternA_red':'banner_thin_red',b,.6,c,face(a),1.4);}}
  // obstacles : piliers sculptés et murets
  for(const o of OBST){if(o.kind==='pillar'){const a=Math.atan2(o.az,o.ax),s=o.r*2/1.5;put('pillar',o.ax,0,o.az,face(a),0,s,1.3,s);
      const d=.75*s;put('banner_thin_red',o.ax-Math.cos(a)*(d-.33),.4,o.az-Math.sin(a)*(d-.33),face(a),1);
      const tx=o.ax+Math.cos(a)*d,tz=o.az+Math.sin(a)*d;put('torch_mounted',tx,2.6,tz,face(a)+Math.PI);kitFlame(tx+Math.cos(a)*.45,3.25,tz+Math.sin(a)*.45,.8);}
    else{const len=Math.hypot(o.bx-o.ax,o.bz-o.az)+o.r*2,ry=-Math.atan2(o.bz-o.az,o.bx-o.ax),mx=(o.ax+o.bx)/2,mz=(o.az+o.bz)/2;put('barrier_column',mx,0,mz,ry,0,len/4,1,o.r*2/.7);
      put('candle_triple',mx+Math.cos(-ry)*(len/2-.5),1.4,mz+Math.sin(-ry)*(len/2-.5),ry);kitFlame(mx+Math.cos(-ry)*(len/2-.5),2.1,mz+Math.sin(-ry)*(len/2-.5),.45);}}
  // colonnes à torche autour de l'arène
  for(let k=0;k<8;k++){const a=k/8*TAU+TAU/16,r=R+3.2,x=Math.cos(a)*r,z=Math.sin(a)*r;put('pillar_decorated',x,0,z,face(a),.9);
    const tx=x-Math.cos(a)*.7,tz=z-Math.sin(a)*.7;put('torch_mounted',tx,2.3,tz,face(a));kitFlame(tx-Math.cos(a)*.45,2.95,tz-Math.sin(a)*.45,.9);}
  // tonneaux, caisses, gravats et trésors
  const props=['barrel_large','barrel_small_stack','crates_stacked','keg_decorated','rubble_half','coin_stack_large','sword_shield','barrel_large','crates_stacked'];
  for(let k=0;k<22;k++){const a=k/22*TAU+rr()*.15,r=R+5+rr()*3,n=props[k%props.length];put(n,Math.cos(a)*r,n==='sword_shield'?.8:0,Math.sin(a)*r,face(a)+rnd2(rr)*.8,.8+rr()*.3);}}

function kitBambou(put,rr){   // forêt : grands arbres, rochers, petit campement ; les bambous (obstacles) restent ceux du jeu
  rockRim(put,rr,'');
  const big=['trees_A_large','trees_B_large','trees_A_medium','trees_B_medium'];
  for(let k=0;k<34;k++){const a=(k+rr()*.6)/34*TAU,r=26+rr()*8;if(camSide(a)&&r>29)continue;put(big[k%4],Math.cos(a)*r,0,Math.sin(a)*r,rr()*TAU,4.2+rr()*1.4);}
  for(let k=0;k<18;k++){const a=(k+rr()*.5)/18*TAU,r=R+4+rr()*2.5;if(camSide(a))continue;put(k%2?'tree_single_A':'tree_single_B',Math.cos(a)*r,0,Math.sin(a)*r,rr()*TAU,3.6+rr()*1.2);}
  for(let k=0;k<8;k++){const a=k/8*TAU+.2,r=40+rr()*4;if(camSide(a))continue;put('hills_A_trees',Math.cos(a)*r,-.2,Math.sin(a)*r,rr()*TAU,9+rr()*3);}
  scatter(put,rr,['rock_single_A','rock_single_B','rock_single_D'],16,R+2,R+6,4,6);
  const a=-Math.PI/2-.5,cx=Math.cos(a)*(R+3.6),cz=Math.sin(a)*(R+3.6);put('tent',cx,0,cz,face(a)+.4,4.2);put('flag_red',cx+2.4,0,cz+.8,0,5);
  put('resource_lumber',cx-2.6,0,cz+.6,.6,4);put('barrel',cx+1.6,0,cz+2.2,0,4.5);put('sack',cx-1.2,0,cz+2.4,1,5);kitFlame(cx+.2,.5,cz+2.6,.7);}

function kitVolcan(put,rr){   // cratère : pics de roche sombre, montagnes, coulées de lave
  rockRim(put,rr,'@ash');rockWalls(put,rr,'@ash');
  for(const o of OBST)if(o.kind==='pillar'){const s=o.r*2.25/1.8;put('mountain_C@ash',o.ax,0,o.az,rr()*TAU,0,s,s*1.3,s);
    const t=add(new THREE.TorusGeometry(o.r*1.08,.09,6,22),std(0xff6a2a,{emissive:0xff4a14,emissiveIntensity:1.4}),o.ax,.1,o.az,kitG);t.rotation.x=Math.PI/2;t.userData.own=1;kitGlow(o.ax,o.az,o.r*1.6,0xff5a1a,.25);}
  for(let k=0;k<16;k++){const a=(k+rr()*.5)/16*TAU,r=33+rr()*6;if(camSide(a))continue;put(k%2?'mountain_A@dark':'mountain_B@dark',Math.cos(a)*r,0,Math.sin(a)*r,rr()*TAU,8+rr()*4);}
  scatter(put,rr,['rock_single_A','rock_single_C','rock_single_D','rock_single_B'],22,R+2,R+9,4,7,'@ash');
  for(let k=0;k<10;k++){const a=(k+.5)/10*TAU+rr()*.3,r=R+3.5+rr()*4,x=Math.cos(a)*r,z=Math.sin(a)*r;kitGlow(x,z,1.4+rr()*1.4,0xff5a1a,.55);kitFlame(x,.4,z,.8);}
  put('rubble_large@ash',Math.cos(1)*(R+6),0,Math.sin(1)*(R+6),.5,.9);put('rubble_half@ash',Math.cos(3.6)*(R+5),0,Math.sin(3.6)*(R+5),2,1);}

function kitNeige(put,rr){   // sommet : montagnes et sapins enneigés, rochers givrés, campement
  rockRim(put,rr,'@snow');rockWalls(put,rr,'@snow');
  for(let k=0;k<16;k++){const a=(k+rr()*.5)/16*TAU,r=34+rr()*6;if(camSide(a))continue;put(['mountain_A@snow','mountain_B@snow','mountain_C@snow'][k%3],Math.cos(a)*r,0,Math.sin(a)*r,rr()*TAU,9+rr()*4);}
  for(let k=0;k<26;k++){const a=(k+rr()*.6)/26*TAU,r=R+4+rr()*7;if(camSide(a))continue;put(k%3?'tree_single_B@snow':'trees_B_medium@snow',Math.cos(a)*r,0,Math.sin(a)*r,rr()*TAU,3.6+rr()*1.4);}
  scatter(put,rr,['rock_single_A','rock_single_C','rock_single_D'],16,R+2,R+7,4,6,'@snow');
  const a=Math.PI/2+.6,cx=Math.cos(a)*(R+4),cz=Math.sin(a)*(R+4);put('tent@snow',cx,0,cz,face(a),4.2);put('flag_red',cx-2.4,0,cz,0,5);put('weaponrack',cx+2.2,0,cz-.6,face(a),5);kitFlame(cx,.5,cz-2.4,.8);}

/* Pièces faites à la main pour les arènes 5 à 7 : un groupe par objet, que buildMap fusionne et libère tout seul. */
const KM={sand:std(0xd9a862,{roughness:.95,flatShading:true}),sandD:std(0xa8763c,{roughness:.95,flatShading:true}),trunk:std(0x8a5a30),palm:std(0x5a9a3a,{side:THREE.DoubleSide}),cactus:std(0x4f8a3f),
  tomb:std(0x8a94a8,{roughness:.9}),tombD:std(0x5a6478,{roughness:.9}),iron:std(0x20242e),dead:std(0x3a3038,{roughness:1}),marble:std(0xf6eeda,{roughness:.35}),gold:std(0xf0b83a,{metalness:.6,roughness:.35,emissive:0x5a3a00}),cloud:std(0xffffff,{emissive:0x8090b8,roughness:1})};
function piece(x,z,ry=0,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);mapG.add(g);return g;}
const wallDim=o=>({len:Math.hypot(o.bx-o.ax,o.bz-o.az)+o.r*2,ry:-Math.atan2(o.bz-o.az,o.bx-o.ax),x:(o.ax+o.bx)/2,z:(o.az+o.bz)/2});

function kitDesert(put,rr){   // ruines : colonnes de grès, pyramides, palmiers et cactus
  rockRim(put,rr,'@sand');
  for(const o of OBST){if(o.kind==='pillar'){const s=o.r*2/1.5,h=o.r>1.1?1.05:.55+rr()*.2;put('pillar@sand',o.ax,0,o.az,rr()*TAU,0,s,h,s);
      if(o.r<=1.1){const g=piece(o.ax,o.az,rr()*TAU);add(new THREE.DodecahedronGeometry(.62,0),KM.sandD,.1,4*h+.2,0,g);}else kitFlame(o.ax,4.75,o.az,.8);}
    else{const d=wallDim(o);put('barrier_column@sand',d.x,0,d.z,d.ry,0,d.len/4,1,o.r*2/.7);}}
  for(const [a,r,s] of[[-Math.PI/2,56,20],[-Math.PI/2-.62,50,13],[-Math.PI/2+.62,52,15]]){const h=s*1.05;add(new THREE.ConeGeometry(s,h,4),KM.sand,0,h/2-.3,0,piece(Math.cos(a)*r,Math.sin(a)*r,Math.PI/4));}
  for(let k=0;k<12;k++){const a=(k+rr()*.6)/12*TAU,r=R+4+rr()*5;if(camSide(a))continue;const g=piece(Math.cos(a)*r,Math.sin(a)*r,rr()*TAU,1+rr()*.35);
    if(k%3===0){add(new THREE.CylinderGeometry(.38,.44,3,9),KM.cactus,0,1.5,0,g);for(const sd of[-1,1]){const y=1.2+(sd>0?.4:0);const b=add(new THREE.CylinderGeometry(.2,.2,.8,8),KM.cactus,.6*sd,y,0,g);b.rotation.z=Math.PI/2;add(new THREE.CylinderGeometry(.2,.22,1.1,8),KM.cactus,.95*sd,y+.45,0,g);}}
    else{for(let j=0;j<5;j++)add(new THREE.CylinderGeometry(.22-j*.02,.27-j*.02,1.05,8),KM.trunk,j*j*.05,.5+j,0,g).rotation.z=-j*.05;
      for(let j=0;j<7;j++){const b=j/7*TAU,l=add(new THREE.ConeGeometry(.42,2.7,4),KM.palm,.8+Math.cos(b)*1.15,4.85,Math.sin(b)*1.15,g);l.scale.z=.25;l.rotation.set(0,-b,-Math.PI/2-.35,'YXZ');}}}
  scatter(put,rr,['rock_single_A','rock_single_C','rock_single_D','rock_single_B'],20,R+2,R+9,4,7,'@sand');
  const pr=['crates_stacked','barrel_large','coin_stack_large','rubble_half@sand','sword_shield'];for(let k=0;k<9;k++){const a=k/9*TAU+.3,r=R+4+rr()*2,n=pr[k%pr.length];put(n,Math.cos(a)*r,n==='sword_shield'?.8:0,Math.sin(a)*r,face(a)+rnd2(rr)*.6,.9);}}

function kitTombes(put,rr){   // cimetière : tombes, mausolées, arbres morts, grille et feux follets verts
  rockRim(put,rr,'@grave');
  const stoneT=(g,w,h,t,m)=>{add(new THREE.BoxGeometry(w,h,t),m,0,h/2,0,g);const c=add(new THREE.CylinderGeometry(w/2,w/2,t,18,1,false,-Math.PI/2,Math.PI),m,0,h,0,g);c.rotation.x=-Math.PI/2;c.rotation.order='XYZ';};
  OBST.forEach((o,i)=>{if(o.kind==='pillar'){const g=piece(o.ax,o.az,face(Math.atan2(o.az,o.ax)));   // mausolée
      add(new THREE.BoxGeometry(2.3,.35,2.3),KM.tombD,0,.17,0,g);add(new THREE.BoxGeometry(1.8,2.6,1.8),KM.tomb,0,1.6,0,g);const t=add(new THREE.ConeGeometry(1.75,1.1,4),KM.tombD,0,3.45,0,g);t.rotation.y=Math.PI/4;
      add(new THREE.BoxGeometry(.8,1.5,.1),KM.iron,0,1.1,.92,g);add(new THREE.BoxGeometry(.14,.9,.14),KM.tomb,0,4.3,0,g);add(new THREE.BoxGeometry(.55,.14,.14),KM.tomb,0,4.45,0,g);
      kitFlame(o.ax*.92,1,o.az*.92,.7,0x3dff90,0xc8ffe0);}
    else{const d=wallDim(o),g=piece(d.x,d.z,d.ry),h=i%3===1?1.5:1.1;add(new THREE.BoxGeometry(d.len,.25,1),KM.tombD,0,.12,0,g);
      if(i%3===1){add(new THREE.BoxGeometry(.4,2.5,.4),KM.tomb,0,1.35,0,g);add(new THREE.BoxGeometry(1.5,.4,.4),KM.tomb,0,1.85,0,g);add(new THREE.BoxGeometry(d.len*.85,.55,.75),KM.tomb,0,.4,0,g);}
      else{stoneT(g,d.len*.72,h,.5,KM.tomb);if(i%2)kitFlame(d.x,.55,d.z+.7,.45,0x3dff90,0xc8ffe0);}}});
  for(let k=0;k<16;k++){const a=(k+rr()*.5)/16*TAU,r=R+4+rr()*6;if(camSide(a))continue;const g=piece(Math.cos(a)*r,Math.sin(a)*r,rr()*TAU,1.1+rr()*.5);   // arbres morts
    add(new THREE.CylinderGeometry(.2,.42,3.4,7),KM.dead,0,1.7,0,g);for(let j=0;j<5;j++){const b=j*2.4,q=add(new THREE.CylinderGeometry(.05,.15,1.9,5),KM.dead,Math.cos(b)*.6,2.5+j*.32,Math.sin(b)*.6,g);q.rotation.set(Math.sin(b)*.95,0,-Math.cos(b)*.95);}}
  for(let k=0;k<20;k++){const a=(k+.5)/20*TAU+rr()*.1,r=R+2.6+rr()*2;if(camSide(a))continue;stoneT(piece(Math.cos(a)*r,Math.sin(a)*r,face(a)+rnd2(rr)*.4),.9,.9+rr()*.5,.3,k%2?KM.tomb:KM.tombD);}   // tombes du fond
  {const g=piece(0,0);for(let k=0;k<72;k++){const a=k/72*TAU;if(camSide(a))continue;const x=Math.cos(a)*(R+12),z=Math.sin(a)*(R+12);add(new THREE.CylinderGeometry(.07,.07,3,5),KM.iron,x,1.5,z,g);add(new THREE.ConeGeometry(.16,.4,5),KM.iron,x,3.2,z,g);const b=add(new THREE.BoxGeometry(TAU*(R+12)/72,.1,.08),KM.iron,x,2.4,z,g);b.rotation.y=face(a);}}
  for(let k=0;k<9;k++){const a=(k+.5)/9*TAU,r=R+3+rr()*3;kitFlame(Math.cos(a)*r,1+rr(),Math.sin(a)*r,.55,0x3dff90,0xc8ffe0);}
  for(const b of BUSHES)kitGlow(b.x,b.z,b.r*1.5,0x2a8a60,.16);}

function kitCeleste(put,rr){   // palais au-dessus des nuages : colonnes de marbre et d'or, temples et mer de nuages
  const nb=36;for(let k=0;k<nb;k++){const a=(k+.5)/nb*TAU;put('barrier_column@marble',Math.cos(a)*(R+.95),0,Math.sin(a)*(R+.95),face(a),0,(TAU*(R+.95)/nb)/4*1.02,.8,1);}
  const col=(g,r,h)=>{add(new THREE.CylinderGeometry(r*.98,r,.35,18),KM.gold,0,.18,0,g);add(new THREE.CylinderGeometry(r*.72,r*.8,h,16),KM.marble,0,h/2+.3,0,g);add(new THREE.TorusGeometry(r*.76,.07,6,20),KM.gold,0,h*.3,0,g).rotation.x=Math.PI/2;add(new THREE.CylinderGeometry(r*1.05,r*.75,.4,16),KM.gold,0,h+.45,0,g);};
  for(const o of OBST){if(o.kind==='pillar'){const g=piece(o.ax,o.az);col(g,o.r,3.2);add(new THREE.OctahedronGeometry(.42,0),KM.gold,0,4.4,0,g).scale.y=1.4;}
    else{const d=wallDim(o),g=piece(d.x,d.z,d.ry);add(new THREE.BoxGeometry(d.len,1.15,o.r*1.8),KM.marble,0,.58,0,g);add(new THREE.BoxGeometry(d.len+.1,.16,o.r*2),KM.gold,0,1.22,0,g);for(const sd of[-1,1])add(new THREE.SphereGeometry(.28,12,8),KM.gold,sd*(d.len/2-.35),1.5,0,g);}}
  for(const a of[-Math.PI/2,-Math.PI/2-.85,-Math.PI/2+.85]){const g=piece(Math.cos(a)*(R+8),Math.sin(a)*(R+8),face(a),1.1);   // trois petits temples
    add(new THREE.BoxGeometry(8.4,.6,4),KM.marble,0,.3,0,g);for(const x of[-3.4,-1.15,1.15,3.4]){const c=piece(0,0);c.parent.remove(c);col(c,.5,4);for(const m of[...c.children]){m.position.x+=x;m.position.y+=.6;m.position.z+=1.2;g.add(m);}}
    add(new THREE.BoxGeometry(8.6,.7,4.2),KM.gold,0,5.6,0,g);const t=add(new THREE.CylinderGeometry(0.01,4.9,2,4,1),KM.marble,0,6.9,0,g);t.rotation.y=Math.PI/4;t.scale.z=.55;}
  for(let k=0;k<30;k++){const a=(k+rr()*.5)/30*TAU,r=R+4.5+rr()*4,low=camSide(a);put('cloud_big@marble',Math.cos(a)*r,low?-2.6:-1.4,Math.sin(a)*r,rr()*TAU,low?1.3:1.5+rr()*.8);}   // mer de nuages (basse devant la caméra)
  for(let k=0;k<34;k++){const a=rr()*TAU,r=R+12+rr()*22;put('cloud_big@marble',Math.cos(a)*r,-2.2,Math.sin(a)*r,rr()*TAU,2.4+rr()*1.8);}}

/* Charge un modèle 3D : d'abord la version compressée (X.bin, faite par outils/compresser-modeles.mjs), sinon le .glb d'origine. */
function glbLoad(url,done,prog,fail){const L=new THREE.GLTFLoader(),plain=()=>L.load(url,done,prog,fail);
  if(typeof DecompressionStream==='undefined'||!location.protocol.startsWith('http'))return plain();
  (async()=>{const r=await fetch(url.replace(/\.glb$/,'.bin'));if(!r.ok)throw 0;let b=await r.arrayBuffer();const h=new Uint8Array(b,0,2);
    if(h[0]===0x1f&&h[1]===0x8b)b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();   // certains sites le décompressent eux-mêmes
    return new Promise((ok,ko)=>L.parse(b,'',ok,ko));})().then(g=>setTimeout(()=>done(g)),plain);}
function kitLoad(url,fix){if(!THREE.GLTFLoader)return;glbLoad(url,gl=>{gl.scene.updateMatrixWorld(true);
  gl.scene.traverse(o=>{if(!o.isMesh)return;let m=o.material;if(m.map){m.map.anisotropy=4;}if(LOWGFX)m=new THREE.MeshLambertMaterial({map:m.map});
    const g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);KIT.g[o.name]={geo:g,mat:m};if(fix)fix(o.name,KIT.g[o.name]);});
  if(++KIT.n===2){KIT.ready=true;if(KIT_MAPS[mapId])buildMap(mapId);}},undefined,()=>console.warn('Décor 3D introuvable ('+url+') : décor simple conservé'));}
kitLoad('assets/models/dungeon.glb',(n,k)=>{if(n==='floor_tile_large'){k.mat=k.mat.clone();k.mat.color.setHex(0x5468e0);}});   // dalles bleu lavande
kitLoad('assets/models/nature.glb');
buildMap('temple');
