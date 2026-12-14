/* Fantasy Arena.io · Chambre du héros : le menu en 3D, en temps réel.
   Une chambre de joueur fantasy (néons violets et bleus, bois, lanternes) : on touche les objets pour ouvrir les menus.
   Armoire → skins · portail → modes de jeu · présentoir d'armes → équipement et forge · coffre au trésor → marché
   étagère à trophées → route des trophées · écran → quêtes du jour · socles avec figurines → choix de la classe.
   Le lit et la fenêtre (ciel selon l'heure) sont là pour l'ambiance. Le bouton « Menu simple » rend l'ancien menu. */
const ROOM={built:false,acts:[],lbls:[],t:0,chk:0,pan:0,hero:null,heroK:'',figs:{},figK:{}};
const roomWanted=()=>save.room!==false;

/* ---------- petites aides de construction ---------- */
function cvTex(w,h,f,rep){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
  if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);}return t;}
const lin=c=>new THREE.Color(c).convertSRGBToLinear();
function rbox(p,w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);p.add(o);return o;}
function rcyl(p,r0,r1,h,m,x,y,z,n=16){const o=new THREE.Mesh(new THREE.CylinderGeometry(r0,r1,h,n),m);o.position.set(x,y,z);p.add(o);return o;}
const glowM=(c,op=1)=>new THREE.MeshBasicMaterial({color:lin(c),transparent:op<1,opacity:op});
function rglow(p,c,s,x,y,z,op=.8){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:op}));
  sp.position.set(x,y,z);sp.scale.setScalar(s);p.add(sp);return sp;}
/* objet que l'on peut toucher : groupe + étiquette au-dessus */
function ract(sc,act,x,y,z,label,ly,big){const g=new THREE.Group();g.position.set(x,y,z);g.userData.act=act;sc.add(g);ROOM.acts.push(g);
  if(label){const b=document.createElement('button');b.className='rlbl'+(big?' big':'');b.dataset.ract=act;b.innerHTML=label;$('#roomlbl').appendChild(b);
    ROOM.lbls.push({el:b,g,off:new THREE.Vector3(0,ly,0)});}
  return g;}

/* ---------- textures ---------- */
const TX={};
function roomTextures(){
  TX.floor=cvTex(256,256,(x,w,h)=>{for(let i=0;i<8;i++){const y=i*32,c=[ '#4a2c1c','#55331f','#4f2f1d','#5a3722'][i%4];x.fillStyle=c;x.fillRect(0,y,w,32);
      x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,y,w,2);const o=(i*97)%w;x.fillRect(o,y,2,32);x.fillRect((o+128)%w,y,2,32);
      x.fillStyle='rgba(255,220,170,.05)';for(let k=0;k<6;k++)x.fillRect(Math.random()*w,y+4+Math.random()*24,40+Math.random()*60,1);}},[5,7]);
  TX.wall=cvTex(256,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1a1238');g.addColorStop(1,'#241a4a');x.fillStyle=g;x.fillRect(0,0,w,h);
      x.strokeStyle='rgba(150,120,255,.12)';x.lineWidth=3;for(let i=0;i<2;i++)x.strokeRect(14+i*128,20,100,h-40);},[5,1]);
  TX.rug=cvTex(512,512,(x,w)=>{const C=w/2,g=x.createRadialGradient(C,C,20,C,C,C);g.addColorStop(0,'#2a3a9a');g.addColorStop(.85,'#17205a');g.addColorStop(1,'rgba(0,0,0,0)');
      x.fillStyle=g;x.beginPath();x.arc(C,C,C,0,7);x.fill();x.strokeStyle='#e8c050';x.lineWidth=10;x.beginPath();x.arc(C,C,C-26,0,7);x.stroke();x.lineWidth=3;x.beginPath();x.arc(C,C,C-48,0,7);x.stroke();
      x.fillStyle='#e8c050';for(let i=0;i<12;i++){const a=i/12*Math.PI*2;x.save();x.translate(C+Math.cos(a)*(C-37),C+Math.sin(a)*(C-37));x.rotate(a+Math.PI/4);x.fillRect(-7,-7,14,14);x.restore();}});
  TX.swirl=cvTex(256,256,(x,w)=>{const C=w/2,g=x.createRadialGradient(C,C,0,C,C,C);g.addColorStop(0,'#ffffff');g.addColorStop(.25,'#b48cff');g.addColorStop(.7,'#4a2ad0');g.addColorStop(1,'rgba(40,10,120,0)');
      x.fillStyle=g;x.fillRect(0,0,w,w);x.globalCompositeOperation='lighter';x.lineWidth=5;
      for(let k=0;k<5;k++){x.strokeStyle=`rgba(${120+k*25},${180-k*10},255,.45)`;x.beginPath();for(let t=0;t<1;t+=.01){const a=t*Math.PI*3.2+k*1.26,r=t*C*.95;t?x.lineTo(C+Math.cos(a)*r,C+Math.sin(a)*r):x.moveTo(C,C);}x.stroke();}});
  TX.screen=cvTex(512,300,(x,w,h)=>{x.fillStyle='#0c1838';x.fillRect(0,0,w,h);x.fillStyle='#4fd1ff';x.font='bold 46px sans-serif';x.fillText('QUÊTES',28,64);
      for(let i=0;i<3;i++){x.fillStyle='rgba(79,209,255,.25)';x.fillRect(28,100+i*62,w-56,30);x.fillStyle=['#ffc23a','#5dff7a','#b979ff'][i];x.fillRect(28,100+i*62,(w-56)*[.8,.45,.25][i],30);}
      x.strokeStyle='rgba(79,209,255,.6)';x.lineWidth=6;x.strokeRect(3,3,w-6,h-6);});
  TX.sky=null;}
/* ciel de la fenêtre : jour, coucher de soleil ou nuit étoilée selon l'heure de l'appareil */
function skyTex(){const hr=new Date().getHours(),day=hr>=8&&hr<18,eve=(hr>=18&&hr<21)||(hr>=6&&hr<8);
  return cvTex(128,160,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);
    if(day){g.addColorStop(0,'#3a8ae8');g.addColorStop(1,'#a8dcff');}else if(eve){g.addColorStop(0,'#3a2a7a');g.addColorStop(.6,'#e8607a');g.addColorStop(1,'#ffb060');}else{g.addColorStop(0,'#050818');g.addColorStop(1,'#1a1a4a');}
    x.fillStyle=g;x.fillRect(0,0,w,h);
    if(day){x.fillStyle='rgba(255,255,255,.85)';for(const [a,b,r] of[[30,40,14],[46,36,18],[62,42,13],[90,90,12],[104,86,16]]){x.beginPath();x.arc(a,b,r,0,7);x.fill();}}
    else{x.fillStyle='#fff';for(let i=0;i<40;i++)x.fillRect(Math.random()*w,Math.random()*h*.8,1.5,1.5);x.fillStyle=eve?'#ffe8a0':'#f4f1ea';x.beginPath();x.arc(92,38,15,0,7);x.fill();}
    // montagnes au loin
    x.fillStyle=day?'#2a5a7a':'#120c2a';x.beginPath();x.moveTo(0,h);x.lineTo(0,120);x.lineTo(30,96);x.lineTo(58,118);x.lineTo(88,90);x.lineTo(128,122);x.lineTo(128,h);x.fill();});}

/* ---------- la chambre ---------- */
function roomBuild(){ROOM.built=true;roomTextures();
  const sc=new THREE.Scene();sc.background=lin(0x150f2c);ROOM.sc=sc;ROOM.cam=new THREE.PerspectiveCamera(42,1,.1,80);ROOM.ray=new THREE.Raycaster();
  sc.add(new THREE.HemisphereLight(0x9a8cff,0x2a1830,LOWGFX?.95:.8));const dl=new THREE.DirectionalLight(0xffe2c4,.6);dl.position.set(3,9,7);sc.add(dl);
  const wood=std(0x6a3f24),dark=std(0x3a2416),gold=std(0xd9a93c,{metalness:.6,roughness:.35}),stone=std(0x4a4560),metal=std(0xc8ccd6,{metalness:.7,roughness:.3});
  // sol, murs, plinthes et néons
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(14,18),std(0xffffff,{map:TX.floor}));fl.rotation.x=-Math.PI/2;fl.position.z=4;sc.add(fl);
  const wm=std(0xffffff,{map:TX.wall});
  const bw=new THREE.Mesh(new THREE.PlaneGeometry(14,9),wm);bw.position.set(0,4.5,-5);sc.add(bw);
  for(const sd of[-1,1]){const w=new THREE.Mesh(new THREE.PlaneGeometry(18,9),wm);w.position.set(7*sd,4.5,4);w.rotation.y=-Math.PI/2*sd;sc.add(w);
    rbox(sc,.06,.06,18,glowM(0x4fd1ff),6.95*sd,5.9,4);rbox(sc,.1,.25,18,dark,6.95*sd,.12,4);}
  rbox(sc,14,.06,.06,glowM(0x9a5cff),0,5.9,-4.95);rbox(sc,14,.06,.06,glowM(0x9a5cff),0,.3,-4.95);rbox(sc,14,.25,.1,dark,0,.12,-4.95);
  // tapis lumineux au centre
  const rug=new THREE.Mesh(new THREE.CircleGeometry(1.7,48),new THREE.MeshBasicMaterial({map:TX.rug,transparent:true}));rug.rotation.x=-Math.PI/2;rug.position.set(0,.012,.3);sc.add(rug);
  ROOM.ring=new THREE.Mesh(new THREE.TorusGeometry(1.45,.03,6,60),glowM(0x4fd1ff,.85));ROOM.ring.rotation.x=Math.PI/2;ROOM.ring.position.set(0,.03,.3);sc.add(ROOM.ring);

  // armoire → skins
  {const g=ract(sc,'skins',-4.3,0,-4.35,`${svg(ICO.shirt,'mini')} Skins`,3.75);
    rbox(g,2,3.3,1,dark,0,1.65,0);rbox(g,2.2,.2,1.12,gold,0,3.35,0);rbox(g,2.1,.15,1.06,wood,0,.08,0);
    for(const sd of[-1,1]){rbox(g,.94,3,.05,wood,.48*sd,1.65,.52);rbox(g,.06,.3,.06,gold,.1*sd,1.7,.57);rbox(g,.7,.05,.02,gold,.48*sd,2.9,.55);rbox(g,.7,.05,.02,gold,.48*sd,.45,.55);}
    rbox(g,.04,2.9,.02,glowM(0xb979ff),0,1.65,.56);rglow(g,0xb979ff,1.6,0,1.7,.7,.45);}
  // portail magique → modes de jeu
  {const g=ract(sc,'play',0,0,-4.55,`${svg(ICO.swords,'mini')} Jouer`,4.05,true);
    rbox(g,4,.3,1.2,stone,0,.15,0);rbox(g,3.2,.2,1,stone,0,.4,0);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(1.6,.24,12,48),stone);ring.position.y=2.25;g.add(ring);
    const rune=new THREE.Mesh(new THREE.TorusGeometry(1.6,.06,6,64),glowM(0x8a6cff));rune.position.set(0,2.25,.2);g.add(rune);
    const disc=new THREE.Mesh(new THREE.CircleGeometry(1.42,48),new THREE.MeshBasicMaterial({map:TX.swirl,transparent:true,depthWrite:false}));disc.position.set(0,2.25,.02);g.add(disc);ROOM.swirl=disc;
    for(const sd of[-1,1])rcyl(g,.18,.24,.5,gold,1.75*sd,.75,0,8);
    rglow(g,0x8a5cff,4.5,0,2.25,.3,.5);if(!LOWGFX){const pl=new THREE.PointLight(0x8a5cff,1.3,9);pl.position.set(0,2.3,1.2);g.add(pl);}}
  // présentoir d'armes → équipement et forge
  {const g=ract(sc,'eq',4.3,0,-4.4,`${svg(ICO.sword,'mini')} Équipement`,3.2);
    for(const sd of[-1,1])rbox(g,.16,2.7,.16,wood,.95*sd,1.35,0);rbox(g,2.2,.14,.14,wood,0,1.05,0);rbox(g,2.2,.14,.14,wood,0,2.45,0);rbox(g,2.4,.12,.5,dark,0,.06,0);
    rbox(g,.12,1.55,.04,metal,-.55,1.7,.12);rbox(g,.5,.08,.1,gold,-.55,.95,.12);rbox(g,.08,.3,.08,dark,-.55,.75,.12);   // épée
    const bow=new THREE.Mesh(new THREE.TorusGeometry(.72,.045,6,24,Math.PI),wood);bow.rotation.z=-Math.PI/2;bow.position.set(.1,1.7,.12);g.add(bow);rbox(g,.015,1.44,.015,glowM(0xf4f1ea),.1,1.7,.12);   // arc
    rcyl(g,.035,.035,2.1,dark,.65,1.4,.12,6);const orb=new THREE.Mesh(new THREE.SphereGeometry(.13,12,10),glowM(0x6ad8ff));orb.position.set(.65,2.5,.12);g.add(orb);rglow(g,0x6ad8ff,.7,.65,2.5,.2,.7);}   // bâton
  // bureau gaming avec écran → quêtes du jour
  {const g=ract(sc,'quests',5.9,0,-.9,`${svg(ICO.check,'mini')} Quêtes`,2.9);g.rotation.y=-Math.PI/2;
    rbox(g,2.4,.1,1,dark,0,1.15,0);for(const sx of[-1,1])rbox(g,.1,1.1,.9,dark,1.1*sx,.55,0);rbox(g,2.3,.04,.04,glowM(0x4fd1ff),0,1.08,.48);
    rbox(g,1.8,1.06,.08,std(0x111122),0,1.95,-.3);const scr=new THREE.Mesh(new THREE.PlaneGeometry(1.68,.96),new THREE.MeshBasicMaterial({map:TX.screen}));scr.position.set(0,1.95,-.255);g.add(scr);
    rbox(g,.12,.4,.12,dark,0,1.35,-.3);rbox(g,.7,.04,.25,std(0x222233),.1,1.22,.15);
    rbox(g,.8,.12,.8,std(0x5a2a8a),0,.75,1);rbox(g,.8,1,.12,std(0x5a2a8a),0,1.3,1.38);rcyl(g,.05,.05,.7,dark,0,.38,1,6);rglow(g,0x4fd1ff,2.4,0,1.95,.1,.35);}
  // coffre au trésor → marché
  {const g=ract(sc,'shop',4.6,0,1,`${svg(ICO.coin,'mini')} Marché`,1.75);g.rotation.y=-.55;
    rbox(g,1.3,.7,.85,std(0x8e1f18),0,.35,0);const lid=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,1.3,14,1,false,0,Math.PI),std(0xa8281e));lid.rotation.z=Math.PI/2;lid.position.y=.7;g.add(lid);
    for(const sx of[-.45,.45])rbox(g,.1,.72,.88,gold,sx,.36,0);rbox(g,.22,.26,.06,gold,0,.62,.44);rglow(g,0xffc23a,1.6,0,.9,.2,.45);}
  // étagère à trophées → route des trophées
  {const g=ract(sc,'tro',-2.15,3.75,-4.78,`${svg(ICO.trophy,'mini')} Trophées`,.95);g.rotation.y=Math.PI/2;
    rbox(g,.4,.08,2.4,wood,0,0,0);for(const z of[-1.1,1.1])rbox(g,.3,.3,.06,dark,0,-.18,z);
    [[-.75,.9],[0,1.15],[.75,.8]].forEach(([z,s])=>{const t=new THREE.Group();t.position.set(0,.04,z);t.scale.setScalar(s);g.add(t);
      rbox(t,.28,.08,.28,dark,0,.04,0);rcyl(t,.04,.06,.2,gold,0,.18,0,8);const cup=new THREE.Mesh(new THREE.CylinderGeometry(.2,.09,.3,12),gold);cup.position.y=.43;t.add(cup);
      for(const sz of[-1,1]){const h=new THREE.Mesh(new THREE.TorusGeometry(.08,.02,6,10),gold);h.position.set(0,.45,.2*sz);h.rotation.y=Math.PI/2;t.add(h);}});
    rglow(g,0xffc23a,1.8,.1,.5,0,.3);}
  // lit (décor)
  {const g=new THREE.Group();g.position.set(-5.35,0,1.7);sc.add(g);
    rbox(g,2.2,.45,3.1,wood,0,.22,0);rbox(g,2,.25,2.9,std(0xe8e4f0),0,.55,0);rbox(g,2.08,.14,1.9,std(0x5a2a9a),0,.72,.55);rbox(g,1.2,.2,.55,std(0xf4f1ea),0,.78,-1.05);
    rbox(g,2.2,1.3,.15,wood,0,.9,-1.55);rbox(g,2.3,.1,.2,gold,0,1.58,-1.55);}
  // fenêtre (décor) : ciel selon l'heure
  {const g=new THREE.Group();g.position.set(-6.96,3.05,-3.5);g.rotation.y=Math.PI/2;sc.add(g);
    ROOM.sky=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.9),new THREE.MeshBasicMaterial({map:skyTex()}));g.add(ROOM.sky);ROOM.skyH=new Date().getHours();
    for(const sx of[-1,1])rbox(g,.12,2.1,.1,wood,.8*sx,0,.03);for(const sy of[-1,1])rbox(g,1.72,.12,.1,wood,0,1*sy,.03);rbox(g,.06,1.9,.06,wood,0,0,.04);rbox(g,1.5,.06,.06,wood,0,0,.04);}
  // lanternes suspendues
  for(const x of[-3.2,3.2]){const g=new THREE.Group();g.position.set(x,4.9,-2.2);sc.add(g);rbox(g,.02,1.2,.02,dark,0,.9,0);
    const l=new THREE.Mesh(new THREE.SphereGeometry(.26,12,10),glowM(0xffa04a));l.scale.y=1.3;g.add(l);rbox(g,.3,.06,.3,dark,0,.36,0);rbox(g,.3,.06,.3,dark,0,-.36,0);
    rglow(g,0xff9a4a,1.8,0,0,0,.5);if(!LOWGFX){const pl=new THREE.PointLight(0xff9a4a,.55,6);g.add(pl);}}
  // socles des classes (figurines)
  Object.keys(CLASSES).forEach((c,i,a)=>{const x=(i-(a.length-1)/2)*1.6,g=ract(sc,'cls:'+c,x,0,3.4,`<span class="rcn">${esc(CLASSES[c].name)}</span>`,1.2);g.rotation.y=-x*.06;
    rcyl(g,.48,.55,.34,stone,0,.17,0,20);const r=new THREE.Mesh(new THREE.TorusGeometry(.5,.03,6,32),glowM(0x4fd1ff,.9));r.rotation.x=Math.PI/2;r.position.y=.35;g.add(r);g.userData.ring=r;});
  roomHero(true);roomFigs(true);}

/* héros au centre : la classe choisie avec son skin, refait quand le choix change */
function roomHero(force){const look=myLook(chosen),k=chosen+'|'+JSON.stringify(look);if(!force&&k===ROOM.heroK)return;ROOM.heroK=k;
  if(ROOM.hero){ROOM.sc.remove(ROOM.hero.root);}
  const h=makeHero(chosen,0x2f6fd0,0x4fd1ff,null,look);h.root.position.set(0,0,.3);h.root.scale.setScalar(1.2);ROOM.sc.add(h.root);ROOM.hero=h;
  for(const ch of h.root.children)if(ch.geometry===blobGeo||ch.geometry===footGeo)ch.visible=false;}
function roomFigs(force){for(const g of ROOM.acts){const a=g.userData.act;if(!a.startsWith('cls:'))continue;const c=a.slice(4),own=owns(c),k=own+'|'+(save.cos.cls[c]||'');
    if(!force&&ROOM.figK[c]===k)continue;ROOM.figK[c]=k;if(ROOM.figs[c])g.remove(ROOM.figs[c].root);
    const h=makeHero(c,0x2f6fd0,0x4fd1ff,null,own?myLook(c):{tier:0});h.root.position.y=.34;h.root.scale.setScalar(.38);g.add(h.root);ROOM.figs[c]=h;
    for(const ch of h.root.children)if(ch.geometry===blobGeo||ch.geometry===footGeo)ch.visible=false;
    const L=ROOM.lbls.find(l=>l.g===g);if(L)L.el.innerHTML=`${own?'':svg(ICO.lock,'mini')}<span class="rcn">${esc(CLASSES[c].name)}</span>`;}}
function animHero(h,dt,t){if(!h)return;const A=h.anim;if(A){playClip(A,'idle',.2);A.mixer.update(dt);}
  for(const [g,sd,b] of h.wings||[])g.rotation.y=b+Math.sin(t*3.2)*.22*sd;if(h.spin)h.spin.rotation.y+=dt*2.4;if(h.glow)h.glow.material.opacity=.65+.35*Math.sin(t*5);}

/* ---------- chaque image ---------- */
function roomTick(dt){const R=ROOM;R.t+=dt;const t=R.t;
  if((R.chk-=dt)<=0){R.chk=.5;roomHero();roomFigs();const hr=new Date().getHours();if(hr!==R.skyH){R.skyH=hr;R.sky.material.map.dispose();R.sky.material.map=skyTex();}}
  const el=renderer.domElement,W=el.clientWidth||innerWidth,H=el.clientHeight||innerHeight,a=W/H,cam=R.cam;
  // cadrage : plus large et plus loin sur un écran en hauteur (téléphone tenu droit), on peut alors glisser pour voir les côtés
  const fov=a<1?58:40,d=Math.max(a<1?10.5:13.2,4.9/(Math.tan(fov*Math.PI/360)*a));R.panMax=a<1.3?Math.min(4.5,(1.3-a)*7):0;R.pan=Math.max(-R.panMax,Math.min(R.panMax,R.pan));
  if(cam.fov!==fov||cam.aspect!==a){cam.fov=fov;cam.aspect=a;cam.updateProjectionMatrix();}
  cam.position.set(R.pan+Math.sin(t*.25)*.25,2.2+d*.36,-.5+d);cam.lookAt(R.pan*.8,a<1?1.55:1.05,-.6);
  if(R.swirl)R.swirl.rotation.z-=dt*.9;if(R.ring){R.ring.material.opacity=.55+.3*Math.sin(t*2.2);}
  animHero(R.hero,dt,t);if(R.hero)R.hero.root.rotation.y=Math.sin(t*.35)*.35;
  for(const c in R.figs){const h=R.figs[c],on=c===chosen;animHero(h,dt,t);h.root.rotation.y=on?Math.sin(t*1.2)*.4:0;h.root.position.y=.34+(on?.08+Math.sin(t*3)*.04:0);
    const g=h.root.parent,r=g&&g.userData.ring;if(r){r.material.color.copy(lin(on?0xffc23a:owns(c)?0x4fd1ff:0x555066));r.scale.setScalar(on?1.08+.05*Math.sin(t*4):1);}}
  // étiquettes au-dessus des objets
  const v=new THREE.Vector3();for(const L of R.lbls){L.g.updateMatrixWorld();v.copy(L.off).applyMatrix4(L.g.matrixWorld).project(cam);
    const vis=v.z<1&&Math.abs(v.x)<1.1&&Math.abs(v.y)<1.1;L.el.style.display=vis?'':'none';if(vis)L.el.style.transform=`translate(${(v.x*.5+.5)*W}px,${(-v.y*.5+.5)*H}px) translate(-50%,-100%)`;
    L.el.classList.toggle('on',L.g.userData.act==='cls:'+chosen);}}
/* appelé par la boucle du jeu au menu : dessine la chambre à la place de l'arène */
function roomRender(dt){if(!roomWanted()||$('#menu').classList.contains('hide'))return false;if(!ROOM.built)roomBuild();roomTick(dt);renderer.render(ROOM.sc,ROOM.cam);return true;}

/* ---------- toucher les objets ---------- */
function roomAct(a){audioOn();sfx('click');
  if(a==='skins'){skinTab=chosen;openPanel('prem');setTimeout(()=>{const h=[...document.querySelectorAll('#pbody h3')].find(x=>/Skins de classe|Class skins/.test(x.textContent));if(h)h.scrollIntoView({block:'start'});},80);}
  else if(a==='play')roomModes();
  else if(a==='eq')openPanel('eq');
  else if(a==='shop')openPanel('market');
  else if(a==='tro')openPanel('tro');
  else if(a==='quests')roomQuests();
  else if(a.startsWith('cls:')){selCls(a.slice(4));renderCards();}}
function roomModes(){const m=id=>{const b=$('#'+id);return b&&!b.classList.contains('hide')?`<button class="mode ${b.className.replace('mode','').trim()}" data-rm="${id}">${b.innerHTML}</button>`:'';};
  $('#sheet').innerHTML=`<div class="dbox rmodes"><h2>Portail des combats</h2><div class="modes">${m('play')}${m('coop')}${m('online')}</div><button class="go alt" id="shx">Fermer</button></div>`;$('#sheet').classList.remove('hide');}
/* les quêtes du jour s'affichent dans une fenêtre (le bloc est déplacé, puis remis à sa place à la fermeture) */
function roomQuests(){const q=$('#quests');$('#sheet').innerHTML=`<div class="dbox rquests"><div id="qslot"></div><button class="go alt" id="shx">Fermer</button></div>`;$('#qslot').appendChild(q);$('#sheet').classList.remove('hide');}
new MutationObserver(()=>{const q=$('#quests');if($('#sheet').classList.contains('hide')&&q&&q.parentElement&&q.parentElement.id==='qslot')$('#tree').after(q);}).observe($('#sheet'),{attributes:true,attributeFilter:['class']});
$('#sheet').addEventListener('click',ev=>{const b=ev.target.closest('[data-rm]');if(!b)return;$('#sheet').classList.add('hide');$('#'+b.dataset.rm).click();});
$('#roomlbl').addEventListener('click',ev=>{const b=ev.target.closest('[data-ract]');if(b)roomAct(b.dataset.ract);});
// toucher directement l'objet en 3D (et glisser pour regarder sur les côtés quand le téléphone est tenu droit)
{let p0=null;const cv=renderer.domElement,active=()=>state==='menu'&&roomWanted()&&ROOM.built&&!$('#menu').classList.contains('hide');
  cv.addEventListener('pointerdown',ev=>{if(active())p0={x:ev.clientX,y:ev.clientY,pan:ROOM.pan,moved:false};});
  cv.addEventListener('pointermove',ev=>{if(!active())return;if(p0){const dx=ev.clientX-p0.x;if(Math.abs(dx)>8)p0.moved=true;if(ROOM.panMax)ROOM.pan=p0.pan-dx*.02;}
    else if(!touch){cv.style.cursor=roomHit(ev)?'pointer':'';}});
  cv.addEventListener('pointerup',ev=>{if(!active()||!p0)return;const mv=p0.moved;p0=null;if(mv)return;const a=roomHit(ev);if(a)roomAct(a);});}
function roomHit(ev){const r=renderer.domElement.getBoundingClientRect(),m=new THREE.Vector2((ev.clientX-r.left)/r.width*2-1,-(ev.clientY-r.top)/r.height*2+1);
  ROOM.ray.setFromCamera(m,ROOM.cam);const hit=ROOM.ray.intersectObjects(ROOM.acts,true)[0];if(!hit)return null;let o=hit.object;while(o&&!o.userData.act)o=o.parent;return o?o.userData.act:null;}
/* bouton « Menu simple » / « Chambre 3D » */
function roomSync(){const on=roomWanted();$('#menu').classList.toggle('room',on);const b=$('#roomt');if(b)b.innerHTML=on?`${svg(ICO.chart)}Menu simple`:`${svg(ICO.crown)}Chambre 3D`;}
$('#roomt').addEventListener('click',()=>{save.room=!roomWanted();persist();roomSync();sfx('click');});
roomSync();
