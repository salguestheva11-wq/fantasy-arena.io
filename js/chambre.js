/* Bonk Heroes · Chambre du héros : le menu en 3D, en temps réel.
   Une chambre de joueur fantasy (néons violets et bleus, bois, lanternes). Le héros s'y promène : on touche le sol pour marcher
   (ou ZQSD / flèches sur ordinateur) et une icône ou un objet pour y aller et l'ouvrir. Pas d'écritures : chaque objet a une icône
   colorée et un rond lumineux au sol ; son nom n'apparaît que quand le héros est tout près.
   Ordinateur gaming → combats, marché et skins · armoire → équipement et forge ·
   étagère du mur gauche → trophées · tableau du mur droit → quêtes · porte du mur droit → entraînement · figurines → choix de la classe.
   Le bouton « Menu simple » rend l'ancien menu. */
const ROOM={built:false,acts:[],lbls:[],t:0,chk:0,hero:null,heroK:'',figs:{},figK:{},hp:null,hr:0,hrT:null,tgt:null,pend:null,keys:{},stuck:0,camX:0,spots:[],poof:0};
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
/* ---------- textures ---------- */
const TX={};
function roomTextures(){
  TX.floor=cvTex(256,256,(x,w,h)=>{for(let i=0;i<8;i++){const y=i*32,c=['#a06a48','#b07852','#a67050','#ba825c'][i%4];x.fillStyle=c;x.fillRect(0,y,w,32);
      x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,y,w,2);const o=(i*97)%w;x.fillRect(o,y,2,32);x.fillRect((o+128)%w,y,2,32);
      x.fillStyle='rgba(255,220,170,.05)';for(let k=0;k<6;k++)x.fillRect(Math.random()*w,y+4+Math.random()*24,40+Math.random()*60,1);}},[5,7]);
  TX.wall=cvTex(256,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#4a3ad8');g.addColorStop(1,'#7a5cf0');x.fillStyle=g;x.fillRect(0,0,w,h);
      x.strokeStyle='rgba(170,140,255,.18)';x.lineWidth=3;for(let i=0;i<2;i++)x.strokeRect(14+i*128,20,100,h-40);},[5,1]);
  TX.rug=cvTex(512,512,(x,w)=>{const C=w/2,g=x.createRadialGradient(C,C,20,C,C,C);g.addColorStop(0,'#3f7bff');g.addColorStop(.85,'#2348d8');g.addColorStop(1,'rgba(0,0,0,0)');
      x.fillStyle=g;x.beginPath();x.arc(C,C,C,0,7);x.fill();x.strokeStyle='#e8c050';x.lineWidth=10;x.beginPath();x.arc(C,C,C-26,0,7);x.stroke();x.lineWidth=3;x.beginPath();x.arc(C,C,C-48,0,7);x.stroke();
      x.fillStyle='#e8c050';for(let i=0;i<12;i++){const a=i/12*Math.PI*2;x.save();x.translate(C+Math.cos(a)*(C-37),C+Math.sin(a)*(C-37));x.rotate(a+Math.PI/4);x.fillRect(-7,-7,14,14);x.restore();}});
  TX.swirl=cvTex(256,256,(x,w)=>{const C=w/2,g=x.createRadialGradient(C,C,0,C,C,C);g.addColorStop(0,'#ffffff');g.addColorStop(.25,'#b48cff');g.addColorStop(.7,'#4a2ad0');g.addColorStop(1,'rgba(40,10,120,0)');
      x.fillStyle=g;x.fillRect(0,0,w,w);x.globalCompositeOperation='lighter';x.lineWidth=5;
      for(let k=0;k<5;k++){x.strokeStyle=`rgba(${120+k*25},${180-k*10},255,.45)`;x.beginPath();for(let t=0;t<1;t+=.01){const a=t*Math.PI*3.2+k*1.26,r=t*C*.95;t?x.lineTo(C+Math.cos(a)*r,C+Math.sin(a)*r):x.moveTo(C,C);}x.stroke();}});
  TX.board=cvTex(256,320,(x,w,h)=>{x.fillStyle='#f1dfb0';x.fillRect(0,0,w,h);x.fillStyle='rgba(120,80,30,.15)';for(let k=0;k<40;k++)x.fillRect(Math.random()*w,Math.random()*h,30,2);
      for(let i=0;i<3;i++){const y=40+i*92;x.strokeStyle='#5a3a1a';x.lineWidth=7;x.strokeRect(26,y,44,44);x.strokeStyle='#2f9a4f';x.lineWidth=9;x.beginPath();x.moveTo(34,y+22);x.lineTo(46,y+34);x.lineTo(66,y+8);x.stroke();
        x.fillStyle='rgba(90,58,26,.25)';x.fillRect(88,y+8,140,28);x.fillStyle=['#ffb020','#3fc46a','#9a5cff'][i];x.fillRect(88,y+8,140*[.9,.55,.3][i],28);}});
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

/* objets que l'on peut toucher : couleur, icône, nom (montré seulement de près), point où le héros vient se placer */
const ROBJ={play:{c:'#ffc23a',i:'swords',n:'Arène',big:1,ap:[0,-3.05]},pc:{c:'#b979ff',i:'coin',n:'Ordinateur',ap:[4.75,-2.75]},eq:{c:'#5fb0ff',i:'sword',n:'Équipement et Forge',ap:[-4.3,-3.15]},
  tro:{c:'#ff9a4a',i:'trophy',n:'Trophées',ap:[-5.75,-1.4]},quests:{c:'#4fd1ff',i:'check',n:'Quêtes',ap:[5.75,-1.6]},
  train:{c:'#7be36a',i:'target',n:'Entraînement',ap:[5.85,1.7]}};
const RCOL=[];   // obstacles au sol : [x, z, rayon]
function ract(sc,act,x,y,z,ly,o={}){const g=new THREE.Group();g.position.set(x,y,z);g.userData.act=act;sc.add(g);ROOM.acts.push(g);
  const b=document.createElement('button'),fig=act.startsWith('cls:');b.className='rlbl'+(o.big?' big':'')+(fig?' fig':'');b.dataset.ract=act;
  b.style.setProperty('--c',o.c||'#4fd1ff');b.setAttribute('aria-label',o.n||'');
  b.innerHTML=`<i>${o.i?svg(ICO[o.i]):''}</i><span class="nm">${esc(o.n||'')}</span><b class="bdg"></b>`;$('#roomlbl').appendChild(b);
  ROOM.lbls.push({el:b,g,act,off:new THREE.Vector3(0,ly,0)});return g;}
/* rond lumineux au sol devant chaque objet : « viens ici » */
let spotTex=null;
function rspot(sc,act,c,x,z,r=.62){if(!spotTex)spotTex=cvTex(128,128,(g,w)=>{const C=w/2,r=g.createRadialGradient(C,C,0,C,C,C);r.addColorStop(0,'rgba(255,255,255,.55)');r.addColorStop(.62,'rgba(255,255,255,.18)');
    r.addColorStop(.8,'rgba(255,255,255,.9)');r.addColorStop(.9,'rgba(255,255,255,.2)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,w);});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(r*2,r*2),new THREE.MeshBasicMaterial({map:spotTex,color:lin(c),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
  m.rotation.x=-Math.PI/2;m.position.set(x,.02,z);sc.add(m);ROOM.spots.push({m,act});return m;}

/* ---------- la chambre ---------- */
function roomBuild(){ROOM.built=true;roomTextures();RCOL.length=0;
  const sc=new THREE.Scene();sc.background=lin(0x3a28b0);ROOM.sc=sc;ROOM.cam=new THREE.PerspectiveCamera(42,1,.1,80);ROOM.ray=new THREE.Raycaster();
  sc.add(new THREE.HemisphereLight(0xe0d8ff,0x7a5a7a,LOWGFX?1.25:1.1));const dl=new THREE.DirectionalLight(0xfff0dc,.75);dl.position.set(3,9,7);sc.add(dl);
  const wood=std(0x8a5530),dark=std(0x4a2e1c),gold=std(0xe8b84a,{metalness:.5,roughness:.35}),stone=std(0x6a6488),metal=std(0xd8dce6,{metalness:.6,roughness:.3});
  // sol, murs, plinthes et néons
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(14,18),std(0xffffff,{map:TX.floor}));fl.rotation.x=-Math.PI/2;fl.position.z=4;sc.add(fl);ROOM.floor=fl;
  const wm=std(0xffffff,{map:TX.wall});
  const bw=new THREE.Mesh(new THREE.PlaneGeometry(14,9),wm);bw.position.set(0,4.5,-5);sc.add(bw);
  for(const sd of[-1,1]){const w=new THREE.Mesh(new THREE.PlaneGeometry(18,9),wm);w.position.set(7*sd,4.5,4);w.rotation.y=-Math.PI/2*sd;sc.add(w);
    rbox(sc,.06,.06,18,glowM(0x4fd1ff),6.95*sd,5.9,4);rbox(sc,.1,.25,18,dark,6.95*sd,.12,4);}
  rbox(sc,14,.06,.06,glowM(0x9a5cff),0,5.9,-4.95);rbox(sc,14,.06,.06,glowM(0x9a5cff),0,.3,-4.95);rbox(sc,14,.25,.1,dark,0,.12,-4.95);
  // tapis lumineux au centre
  const rug=new THREE.Mesh(new THREE.CircleGeometry(1.7,48),new THREE.MeshBasicMaterial({map:TX.rug,transparent:true,depthWrite:false}));rug.rotation.x=-Math.PI/2;rug.position.set(0,.012,.6);sc.add(rug);

  // ordinateur gaming → marché et skins (écran à spirale magique)
  {const o=ROBJ.pc,g=ract(sc,'pc',4.3,0,-4.1,3.55,o);
    rbox(g,3.4,.14,1.2,dark,0,1.1,0);for(const sx of[-1,1])rbox(g,.14,1.1,1.1,dark,1.6*sx,.55,0);rbox(g,3.3,.05,.05,glowM(0x9a5cff),0,1.03,.6);
    rbox(g,2.7,1.6,.12,std(0x16142a),0,2.2,-.25);rbox(g,2.8,1.7,.06,glowM(0x8a5cff),0,2.2,-.33);
    const scr=new THREE.Mesh(new THREE.PlaneGeometry(2.5,1.42),new THREE.MeshBasicMaterial({color:lin(0x1a0c4a)}));scr.position.set(0,2.2,-.185);g.add(scr);
    TX.swirl.center.set(.5,.5);const sw=new THREE.Mesh(new THREE.CircleGeometry(.66,40),new THREE.MeshBasicMaterial({map:TX.swirl,transparent:true,depthWrite:false}));sw.position.set(0,2.2,-.18);g.add(sw);ROOM.swirl=sw;
    rbox(g,.16,.5,.16,dark,0,1.4,-.25);rbox(g,.9,.05,.3,std(0x26243a),-.1,1.2,.2);rbox(g,.85,.02,.25,glowM(0x4fd1ff,.7),-.1,1.23,.2);rbox(g,.22,.05,.3,std(0x26243a),.6,1.2,.2);
    for(const sx of[-1,1]){rbox(g,.34,.8,.34,std(0x16142a),1.25*sx,1.57,-.15);rbox(g,.3,.04,.3,glowM(sx<0?0xff4fd8:0x4fd1ff),1.25*sx,1.98,-.15);}   // tours lumineuses
    rglow(g,0x8a5cff,5,0,2.2,.2,.55);if(!LOWGFX){const pl=new THREE.PointLight(0x9a6cff,1.4,9);pl.position.set(0,2.2,1.2);g.add(pl);}
    RCOL.push([3.15,-4.1,.72],[4.3,-4.1,.72],[5.45,-4.1,.72]);rspot(sc,'pc',o.c,...o.ap,.75);}
  // fauteuil gamer (décor, devant le bureau)
  {const g=new THREE.Group();g.position.set(3.55,0,-3.3);g.rotation.y=.25;sc.add(g);const pu=std(0x6a2ab0);
    rbox(g,.8,.14,.8,pu,0,.72,0);rbox(g,.8,1.1,.14,pu,0,1.32,.36);rbox(g,.04,.9,.02,glowM(0xff4fd8),0,1.32,.28);rcyl(g,.05,.05,.6,dark,0,.38,0,6);rcyl(g,.4,.4,.06,dark,0,.06,0,10);RCOL.push([3.55,-3.3,.45]);}
  // armoire → skins
  // armoire de l'équipement et de la forge (sous-onglets dans le panneau) : bouclier et épée sur les portes, casque posé dessus
  {const o=ROBJ.eq,g=ract(sc,'eq',-4.3,0,-4.35,3.85,o);
    rbox(g,2,3.3,1,dark,0,1.65,0);rbox(g,2.2,.2,1.12,gold,0,3.35,0);rbox(g,2.1,.15,1.06,wood,0,.08,0);
    for(const sd of[-1,1]){rbox(g,.94,3,.05,wood,.48*sd,1.65,.52);rbox(g,.06,.3,.06,gold,.1*sd,1.7,.57);rbox(g,.7,.05,.02,gold,.48*sd,2.9,.55);rbox(g,.7,.05,.02,gold,.48*sd,.45,.55);}
    const sh=rcyl(g,.3,.3,.06,std(0x2f5fa8),-.48,1.95,.58,20);sh.rotation.x=Math.PI/2;const bo=rcyl(g,.09,.09,.08,gold,-.48,1.95,.6,12);bo.rotation.x=Math.PI/2;   // bouclier
    rbox(g,.08,.9,.03,metal,.48,2.05,.58);rbox(g,.34,.07,.05,gold,.48,1.62,.59);rbox(g,.07,.22,.05,dark,.48,1.47,.59);   // épée
    const hm=new THREE.Mesh(new THREE.SphereGeometry(.3,16,10,0,Math.PI*2,0,Math.PI/2),metal);hm.position.set(.45,3.45,0);g.add(hm);rbox(g,.06,.22,.5,std(0xd03030),.45,3.78,0);   // casque à crête
    rbox(g,.04,2.9,.02,glowM(0x5fb0ff),0,1.65,.56);rglow(g,0x5fb0ff,1.6,0,1.7,.7,.45);RCOL.push([-4.8,-4.3,.65],[-3.8,-4.3,.65]);rspot(sc,'eq',o.c,...o.ap);}
  // porte de l'arène (au milieu du mur du fond) → les combats : arche de pierre, herse, épées croisées et torches
  {const o=ROBJ.play,g=ract(sc,'play',0,0,-4.88,4.05,o);const iron=std(0x2a2a32,{metalness:.6,roughness:.45}),red=std(0xa8281e);
    rbox(g,2.1,3,.06,glowM(0x2a0806),0,1.5,-.02);const fire=rglow(g,0xff5a2a,3.2,0,1.3,.05,.55);ROOM.gateFx=fire;   // lueur rouge au fond
    for(const sd of[-1,1]){rbox(g,.5,3.4,.6,stone,1.3*sd,1.7,.1);rbox(g,.62,.22,.7,stone,1.3*sd,.11,.1);rbox(g,.62,.2,.7,stone,1.3*sd,3.45,.1);}   // piliers
    const arc=new THREE.Mesh(new THREE.TorusGeometry(1.3,.26,8,20,Math.PI),stone);arc.position.set(0,3.3,.1);g.add(arc);   // arche
    const bk=new THREE.Mesh(new THREE.CircleGeometry(1.08,24,0,Math.PI),glowM(0x2a0806));bk.position.set(0,3.28,-.02);g.add(bk);   // fond sombre aussi sous l'arche (plus de mur bleu visible)
    for(let k=-4;k<=4;k++){const x=k*.24,top=3.3+Math.sqrt(Math.max(0,1.06*1.06-x*x))-.02,h=top-.15;rbox(g,.06,h,.06,iron,x,.15+h/2,.2);}   // herse jusqu'à la pierre de l'arche
    for(const y of[.7,1.6,2.5,3.4])rbox(g,y>3?1.9:2.1,.06,.06,iron,0,y,.2);   // herse
    rbox(g,1.1,.7,.08,red,0,4.15,.25);for(const sd of[-1,1]){const sw=rbox(g,.08,1.2,.05,metal,0,4.15,.32);sw.rotation.z=.75*sd;}   // bannière et épées croisées
    for(const sd of[-1,1]){rcyl(g,.06,.04,.5,wood,1.85*sd,2.3,.35,6);const fl=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),glowM(0xffa040));fl.position.set(1.85*sd,2.62,.35);fl.scale.y=1.5;g.add(fl);rglow(g,0xff8a30,1.1,1.85*sd,2.65,.4,.7);}   // torches
    RCOL.push([-1.2,-4.6,.45],[1.2,-4.6,.45]);rspot(sc,'play',o.c,...o.ap,.75);}
  // étagère à trophées sur le mur de gauche → route des trophées
  {const o=ROBJ.tro,g=ract(sc,'tro',-6.75,2.3,-1.4,1.25,o);
    for(const y of[0,.85]){rbox(g,.45,.08,2.4,wood,0,y,0);for(const z of[-1.1,1.1])rbox(g,.34,.3,.06,dark,0,y-.18,z);}
    const cup=(y,z,s,m)=>{const t=new THREE.Group();t.position.set(.02,y+.04,z);t.scale.setScalar(s);g.add(t);
      rbox(t,.28,.08,.28,dark,0,.04,0);rcyl(t,.04,.06,.2,m,0,.18,0,8);const c=new THREE.Mesh(new THREE.CylinderGeometry(.2,.09,.3,12),m);c.position.y=.43;t.add(c);
      for(const sz of[-1,1]){const h=new THREE.Mesh(new THREE.TorusGeometry(.08,.02,6,10),m);h.position.set(0,.45,.2*sz);h.rotation.y=Math.PI/2;t.add(h);}};
    cup(0,-.75,.9,gold);cup(0,0,1.15,gold);cup(0,.75,.8,metal);cup(.85,-.55,.85,std(0xc07a3a,{metalness:.5,roughness:.4}));cup(.85,.45,1,gold);
    rglow(g,0xffc23a,2.2,.3,.6,0,.35);rspot(sc,'tro',o.c,...o.ap);}
  // tableau des quêtes sur le mur de droite
  {const o=ROBJ.quests,g=ract(sc,'quests',6.85,2.3,-1.6,1.25,o);g.rotation.y=-Math.PI/2;
    rbox(g,1.7,2,.1,wood,0,0,0);const p=new THREE.Mesh(new THREE.PlaneGeometry(1.45,1.8),new THREE.MeshBasicMaterial({map:TX.board}));p.position.z=.06;p.scale.set(.95,.95,1);g.add(p);
    for(const [x,y] of[[-.6,.78],[.6,.78]])rcyl(g,.05,.05,.06,std(0xd03030),x,y,.09,8).rotation.x=Math.PI/2;rglow(g,0x4fd1ff,2.4,0,0,.3,.25);rspot(sc,'quests',o.c,...o.ap);}
  // porte du mur de droite → terrain d'entraînement (avec le héros choisi)
  {const o=ROBJ.train,g=ract(sc,'train',6.93,0,1.7,3.15,o);g.rotation.y=-Math.PI/2;
    const door=std(0x5a3520),iron=std(0x3a3a44,{metalness:.6,roughness:.4});
    rbox(g,1.5,2.6,.08,std(0x140d08),0,1.3,0);   // ouverture sombre
    for(const sx of[-1,1])rbox(g,.18,2.75,.22,wood,.84*sx,1.375,.06);rbox(g,1.86,.2,.22,wood,0,2.78,.06);   // encadrement
    const pan=rbox(g,1.36,2.5,.1,door,0,1.25,.07);for(const x of[-.45,-.15,.15,.45])rbox(g,.02,2.46,.02,dark,x,1.25,.13);   // planches
    for(const y of[.55,1.95])rbox(g,1.4,.1,.04,iron,0,y,.14);rcyl(g,.07,.07,.06,gold,.48,1.2,.15,10).rotation.x=Math.PI/2;   // ferrures et poignée
    const tg=new THREE.Group();tg.position.set(0,2.3,.17);g.add(tg);   // cible peinte au-dessus
    for(const [r,c] of[[.24,0xd8d0c0],[.17,0xd03030],[.1,0xd8d0c0],[.04,0xd03030]]){const d=new THREE.Mesh(new THREE.CircleGeometry(r,24),std(c));d.position.z=(.24-r)*.05;tg.add(d);}
    rbox(g,.06,2.9,.02,glowM(0x7be36a),-.96,1.45,.18);rbox(g,.06,2.9,.02,glowM(0x7be36a),.96,1.45,.18);rbox(g,1.98,.06,.02,glowM(0x7be36a),0,2.92,.18);
    rglow(g,0x7be36a,1.8,0,1.3,.4,.3);RCOL.push([6.75,1.7,.5]);rspot(sc,'train',o.c,...o.ap);}
  // fenêtre (décor) sur le mur de gauche : ciel selon l'heure
  {const g=new THREE.Group();g.position.set(-6.96,3.05,2);g.rotation.y=Math.PI/2;sc.add(g);
    ROOM.sky=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.9),new THREE.MeshBasicMaterial({map:skyTex()}));g.add(ROOM.sky);ROOM.skyH=new Date().getHours();
    for(const sx of[-1,1])rbox(g,.12,2.1,.1,wood,.8*sx,0,.03);for(const sy of[-1,1])rbox(g,1.72,.12,.1,wood,0,1*sy,.03);rbox(g,.06,1.9,.06,wood,0,0,.04);rbox(g,1.5,.06,.06,wood,0,0,.04);}
  // lanternes suspendues
  for(const x of[-3.2,3.2]){const g=new THREE.Group();g.position.set(x,4.9,-2.2);sc.add(g);rbox(g,.02,1.2,.02,dark,0,.9,0);
    const l=new THREE.Mesh(new THREE.SphereGeometry(.26,12,10),glowM(0xffa04a));l.scale.y=1.3;g.add(l);rbox(g,.3,.06,.3,dark,0,.36,0);rbox(g,.3,.06,.3,dark,0,-.36,0);
    rglow(g,0xff9a4a,1.8,0,0,0,.5);if(!LOWGFX){const pl=new THREE.PointLight(0xff9a4a,.55,6);g.add(pl);}}
  // socles des classes (figurines)
  Object.keys(CLASSES).forEach((c,i,a)=>{const x=(i-(a.length-1)/2)*1.6,g=ract(sc,'cls:'+c,x,0,3.5,0,{n:CLASSES[c].name});ROOM.lbls[ROOM.lbls.length-1].off.set(0,0,.56);g.rotation.y=-x*.06;
    rcyl(g,.48,.55,.34,stone,0,.17,0,20);const r=new THREE.Mesh(new THREE.TorusGeometry(.5,.03,6,32),glowM(0x4fd1ff,.9));r.rotation.x=Math.PI/2;r.position.y=.35;g.add(r);g.userData.ring=r;
    g.userData.ap=[x,2.65];RCOL.push([x,3.5,.55]);});
  // marque au sol là où l'on a touché
  ROOM.mark=new THREE.Mesh(new THREE.RingGeometry(.22,.32,28),new THREE.MeshBasicMaterial({color:lin(0xffffff),transparent:true,opacity:0,depthWrite:false}));ROOM.mark.rotation.x=-Math.PI/2;ROOM.mark.position.y=.03;sc.add(ROOM.mark);
  ROOM.hp=new THREE.Vector3(0,0,.9);roomHero(true);roomFigs(true);
  if(!save.roomTip){save.roomTip=1;persist();setTimeout(()=>toast(touch?'Touche le sol pour marcher, et une icône pour y aller':'Clique sur une icône pour y aller, ou marche avec ZQSD',5000),900);}}

/* héros : la classe choisie avec son skin, refait quand le choix change (il garde sa place) */
function roomHero(force){const look=myLook(chosen),k=chosen+'|'+JSON.stringify(look);if(!force&&k===ROOM.heroK)return;const swap=!!ROOM.hero;ROOM.heroK=k;
  if(ROOM.hero){ROOM.sc.remove(ROOM.hero.root);}
  const h=makeHero(chosen,0x2f6fd0,0x4fd1ff,null,look);h.root.position.copy(ROOM.hp);h.root.rotation.y=ROOM.hr;h.root.scale.setScalar(1.1);ROOM.sc.add(h.root);ROOM.hero=h;
  for(const ch of h.root.children)if(ch.geometry===blobGeo||ch.geometry===footGeo)ch.visible=false;
  if(swap)ROOM.poof=.5;}
function roomFigs(force){for(const g of ROOM.acts){const a=g.userData.act;if(!a.startsWith('cls:'))continue;const c=a.slice(4),own=owns(c),pr=save.prog[c],k=own+'|'+(save.cos.cls[c]||'')+'|'+pr.lvl+'|'+(pr.spec||'');
    if(!force&&ROOM.figK[c]===k)continue;ROOM.figK[c]=k;if(ROOM.figs[c])g.remove(ROOM.figs[c].root);
    const h=makeHero(c,0x2f6fd0,0x4fd1ff,null,own?myLook(c):{tier:0});h.root.position.y=.34;h.root.scale.setScalar(.38);g.add(h.root);ROOM.figs[c]=h;
    for(const ch of h.root.children)if(ch.geometry===blobGeo||ch.geometry===footGeo)ch.visible=false;
    const L=ROOM.lbls.find(l=>l.g===g);if(L){L.el.classList.toggle('lock',!own);L.el.querySelector('i').innerHTML=own?'':svg(ICO.lock);
      // évolutions : niveau + 4 étapes (niv. 10, 15, 30, 40) ; une flèche dorée quand une évolution est à choisir
      let ev=L.el.querySelector('.evo');if(!ev){ev=document.createElement('span');ev.className='evo';L.el.insertBefore(ev,L.el.querySelector('.nm'));}
      const tr=tierOf(pr.lvl,pr.spec),rdy=own&&pr.lvl>=SPEC_L&&!pr.spec;
      ev.classList.toggle('rdy',rdy);ev.innerHTML=own?`<b>${pr.lvl}</b>${[1,2,3,4].map(n=>`<s class="${tr>=n?'on':''}"></s>`).join('')}${rdy?`<em data-evo="${c}">${svg(ICO.up)}</em>`:''}`:'';}}}
function animHero(h,dt,t,clip){if(!h)return;const A=h.anim;if(A){playClip(A,clip||'idle',.15);A.mixer.update(dt);}
  for(const [g,sd,b] of h.wings||[])g.rotation.y=b+Math.sin(t*3.2)*.22*sd;if(h.spin)h.spin.rotation.y+=dt*2.4;if(h.glow)h.glow.material.opacity=.65+.35*Math.sin(t*5);}

/* ---------- déplacement du héros ---------- */
const apOf=a=>a.startsWith('cls:')?(ROOM.acts.find(g=>g.userData.act===a).userData.ap):ROBJ[a].ap;
function roomGo(a){const ap=apOf(a),hp=ROOM.hp;if(Math.hypot(hp.x-ap[0],hp.z-ap[1])<.45){ROOM.tgt=null;roomFace(a);roomAct(a);return;}
  ROOM.tgt=new THREE.Vector3(ap[0],0,ap[1]);ROOM.pend=a;ROOM.stuck=0;sfx('click');}
function roomFace(a){const g=ROOM.acts.find(x=>x.userData.act===a);if(g)ROOM.hrT=Math.atan2(g.position.x-ROOM.hp.x,g.position.z-ROOM.hp.z);}
function roomMove(dt){const R=ROOM,hp=R.hp,k=R.keys;let dx=0,dz=0;
  const kx=(k.d||k.arrowright?1:0)-(k.q||k.a||k.arrowleft?1:0),kz=(k.s||k.arrowdown?1:0)-(k.z||k.w||k.arrowup?1:0);
  if(kx||kz){R.tgt=null;R.pend=null;const l=Math.hypot(kx,kz);dx=kx/l;dz=kz/l;}
  else if(RJ.v.lengthSq()>.0004){R.tgt=null;R.pend=null;dx=RJ.v.x;dz=RJ.v.y;}
  else if(R.tgt){const vx=R.tgt.x-hp.x,vz=R.tgt.z-hp.z,d=Math.hypot(vx,vz);
    if(d<.1){R.tgt=null;if(R.pend){const a=R.pend;R.pend=null;roomFace(a);setTimeout(()=>{if(roomActive())roomAct(a);},120);}}
    else{dx=vx/d;dz=vz/d;}}
  const moving=!!(dx||dz);
  if(moving){const sp=4.2*dt,ox=hp.x,oz=hp.z;hp.x+=dx*sp;hp.z+=dz*sp;
    for(const [cx,cz,r] of RCOL){const ex=hp.x-cx,ez=hp.z-cz,d=Math.hypot(ex,ez),m=r+.3;if(d<m&&d>1e-4){hp.x=cx+ex/d*m;hp.z=cz+ez/d*m;}}
    hp.x=Math.max(-6.35,Math.min(6.35,hp.x));hp.z=Math.max(-3.55,Math.min(4.6,hp.z));
    R.hrT=Math.atan2(dx,dz);
    // bloqué contre un meuble : on arrive quand même à destination
    if(R.tgt){const pr=Math.hypot(hp.x-ox,hp.z-oz);R.stuck=pr<sp*.35?R.stuck+dt:0;if(R.stuck>.45){hp.x=R.tgt.x;hp.z=R.tgt.z;R.stuck=0;}}}
  if(R.hrT!=null){let d=R.hrT-R.hr;d=Math.atan2(Math.sin(d),Math.cos(d));R.hr+=d*Math.min(1,dt*12);}
  return moving;}
/* bouton qui apparaît quand le héros est près d'un objet (ou d'une figurine) */
let rgoA=null;
function roomGoBtn(a){const b=$('#rgo');if(!b)return;if(a===rgoA)return;rgoA=a;b.classList.toggle('on',!!a);if(!a)return;
  let c,i,n;if(a.startsWith('cls:')){const k=a.slice(4),own=owns(k);c=own?'#ffc23a':'#9a8cc8';i=own?'check':'lock';n=k===chosen?CLASSES[k].name:own?['Choisir',CLASSES[k].name]:['Débloquer',CLASSES[k].name];}
  else{const o=ROBJ[a];c=o.c;i=o.i;n=o.n;}
  b.style.setProperty('--c',c);b.innerHTML=`<i>${svg(ICO[i])}</i>`+(Array.isArray(n)?`<small>${esc(n[0])}</small> <span>${esc(n[1])}</span>`:`<span>${esc(n)}</span>`);}
function roomNear(){let best=null,bd=1.4;for(const L of ROOM.lbls){const ap=apOf(L.act),d=Math.hypot(ROOM.hp.x-ap[0],ROOM.hp.z-ap[1]);if(d<bd){bd=d;best=L.act;}}return best;}

/* ---------- chaque image ---------- */
function roomTick(dt){const R=ROOM;R.t+=dt;const t=R.t;
  if((R.chk-=dt)<=0){R.chk=.5;roomHero();roomFigs();const hr=new Date().getHours();if(hr!==R.skyH){R.skyH=hr;R.sky.material.map.dispose();R.sky.material.map=skyTex();}
    const qd=(save.quests||[]).filter(q=>q.p>=q.goal&&!q.claimed).length,L=R.lbls.find(l=>l.act==='quests');if(L)L.el.querySelector('.bdg').textContent=qd||'';}
  const moving=roomActive()?roomMove(dt):false,h=R.hero;
  if(h){h.root.position.copy(R.hp);h.root.rotation.y=R.hr;animHero(h,dt,t,moving?'run':'idle');
    if(R.poof>0){R.poof-=dt;const s=1.1*(1+Math.sin(Math.min(1,(.5-R.poof)/.5)*Math.PI)*.18);h.root.scale.setScalar(s);}}
  const el=renderer.domElement,W=el.clientWidth||innerWidth,H=el.clientHeight||innerHeight,a=W/H,cam=R.cam;
  // cadrage : la caméra suit le héros sur les côtés (plus fort quand le téléphone est tenu droit)
  const fov=a<1?58:40,d=Math.max(a<1?10.5:13.2,4.9/(Math.tan(fov*Math.PI/360)*a)),pm=a<1.3?Math.min(4.5,(1.3-a)*7):.8;
  const tx=Math.max(-pm,Math.min(pm,R.hp.x*(a<1.3?.9:.25)));R.camX+=(tx-R.camX)*Math.min(1,dt*3);
  if(cam.fov!==fov||cam.aspect!==a){cam.fov=fov;cam.aspect=a;cam.updateProjectionMatrix();}
  cam.position.set(R.camX,2.2+d*.36,-.5+d);cam.lookAt(R.camX*.85,a<1?1.55:1.05,-.6);
  if(R.swirl)R.swirl.rotation.z-=dt*1.4;
  if(R.mark.material.opacity>0){R.mark.material.opacity=Math.max(0,R.mark.material.opacity-dt*1.6);R.mark.scale.setScalar(1+(1-R.mark.material.opacity)*.6);}
  const act=roomActive(),near=act?roomNear():null;$('#roomlbl').classList.toggle('off',!act);$('#menu').classList.toggle('cov',!act);   // une page ouverte par-dessus : on cache les icônes
  roomGoBtn(near);
  for(const s of R.spots){const on=s.act===near;s.m.material.opacity=(on?.95:.45)+.2*Math.sin(t*3+(s.m.position.x));}
  for(const c in R.figs){const fh=R.figs[c],on=c===chosen;animHero(fh,dt,t);fh.root.rotation.y=on?Math.sin(t*1.2)*.4:0;fh.root.position.y=.34+(on?.08+Math.sin(t*3)*.04:0);
    const g=fh.root.parent,r=g&&g.userData.ring;if(r){r.material.color.copy(lin(on?0xffc23a:near==='cls:'+c?0xffffff:owns(c)?0x4fd1ff:0x555066));r.scale.setScalar(on?1.08+.05*Math.sin(t*4):1);}}
  // icônes au-dessus des objets ; le nom n'apparaît que quand le héros est tout près
  const v=new THREE.Vector3();for(const L of R.lbls){L.g.updateMatrixWorld();v.copy(L.off).applyMatrix4(L.g.matrixWorld).project(cam);
    const fig=L.act.startsWith('cls:'),vis=v.z<1&&Math.abs(v.x)<1.1&&Math.abs(v.y)<1.1&&true;
    L.el.style.display=vis?'':'none';let px=(v.x*.5+.5)*W,py=(-v.y*.5+.5)*H;if(!touch&&!fig){px=Math.max(50,Math.min(W-48,px));py=Math.max(py,L.act==='play'?100:84);}   // ordinateur : le nom est toujours affiché, il ne doit pas sortir de la fenêtre
    if(vis)L.el.style.transform=`translate(${px}px,${py}px) translate(-50%,${fig?'1px':'-100%'})`;   // figurines : nom sous le socle
    L.el.classList.toggle('near',L.act===near);}}
/* appelé par la boucle du jeu au menu : dessine la chambre à la place de l'arène */
function roomRender(dt){if(window.FA_HOLD&&introWanted())return false;if(!roomWanted()||$('#menu').classList.contains('hide'))return false;if(!ROOM.built)roomBuild();roomTick(dt);renderer.render(ROOM.sc,ROOM.cam);return true;}
const roomActive=()=>state==='menu'&&roomWanted()&&ROOM.built&&!$('#menu').classList.contains('hide')&&$('#panel').classList.contains('hide')&&$('#sheet').classList.contains('hide')&&$('#daily').classList.contains('hide')&&$('#lvlup').classList.contains('hide')&&$('#adov').classList.contains('hide');

/* ---------- ouvrir les menus ---------- */
function roomAct(a){audioOn();sfx('click');ROOM.keys={};
  if(a==='skins'){skinTab=chosen;skSub='cls';openPanel('skins');}
  else if(a==='play')roomModes();
  else if(a==='pc')roomPC();
  else if(a==='eq')openPanel('eq');
  else if(a==='shop')openPanel('market');
  else if(a==='tro')openPanel('tro');
  else if(a==='quests')roomQuests();
  else if(a==='train'){startTrial(chosen,save.prog[chosen].spec||null);trial.room=true;}
  else if(a.startsWith('cls:')){selCls(a.slice(4));renderCards();}}
function roomModes(){roomRescueQ();const m=id=>{const b=$('#'+id);return b&&!b.classList.contains('hide')?`<button class="mode ${b.className.replace('mode','').trim()}" data-rm="${id}">${b.innerHTML}</button>`:'';};
  $('#sheet').innerHTML=`<div class="dbox rmodes"><h2>Arène</h2><div class="modes">${m('play')}${m('coop')}${m('boss')}${m('online')}</div><button class="go alt" id="shx">Fermer</button></div>`;$('#sheet').classList.remove('hide');}
function roomPC(){roomRescueQ();$('#sheet').innerHTML=`<div class="dbox rmodes"><h2>Ordinateur</h2>
    <div class="rpc"><button data-rx="market" style="--c:#4fd88a">${svg(ICO.coin)}<b>Marché</b></button><button data-rx="skins" style="--c:#b979ff">${svg(ICO.shirt)}<b>Skins</b></button></div>
    <button class="go alt" id="shx">Fermer</button></div>`;$('#sheet').classList.remove('hide');}
/* les quêtes du jour s'affichent dans une fenêtre (le bloc est déplacé, puis remis à sa place à la fermeture) */
function roomRescueQ(){const q=$('#quests');if(q&&q.parentElement&&q.parentElement.id==='qslot')$('#tree').after(q);}   // remet la liste des quêtes à sa place avant de changer la fenêtre
function roomQuests(){const q=$('#quests');$('#sheet').innerHTML=`<div class="dbox rquests"><div id="qslot"></div><button class="go alt" id="shx">Fermer</button></div>`;$('#qslot').appendChild(q);$('#sheet').classList.remove('hide');}
new MutationObserver(()=>{const q=$('#quests');if($('#sheet').classList.contains('hide')&&q&&q.parentElement&&q.parentElement.id==='qslot')$('#tree').after(q);}).observe($('#sheet'),{attributes:true,attributeFilter:['class']});
$('#sheet').addEventListener('click',ev=>{const x=ev.target.closest('[data-rx]');if(x){$('#sheet').classList.add('hide');sfx('click');if(x.dataset.rx==='skins'){skinTab=chosen;skSub='cls';openPanel('skins');}else openPanel('market');return;}
  const b=ev.target.closest('[data-rm]');if(!b)return;$('#sheet').classList.add('hide');$('#'+b.dataset.rm).click();});
$('#roomlbl').addEventListener('click',ev=>{const e=ev.target.closest('[data-evo]');if(e&&roomActive()){audioOn();sfx('click');selCls(e.dataset.evo);renderCards();openPanel('cls');return;}
});
/* Joystick de la chambre : on pose le doigt n'importe où (ou on glisse la souris) et un joystick apparaît sous le doigt.
   Plus de « toucher pour marcher » : quand le héros arrive près d'un objet, un bouton apparaît pour l'ouvrir. */
/* Le joystick reste visible en bas à gauche (au repos) pour qu'on comprenne tout de suite comment marcher. */
const RJ={id:null,x:0,y:0,v:new THREE.Vector2()};
{const b=document.createElement('div');b.id='rjbase';b.className='rest';b.innerHTML='<div id="rjknob"></div><span class="rjhint">Glisse pour marcher</span>';document.body.appendChild(b);RJ.b=b;RJ.k=b.firstChild;
  if(save.rjOk)b.classList.add('ok');
  const cv=renderer.domElement,M=52,end=ev=>{if(ev&&ev.pointerId!==RJ.id)return;RJ.id=null;RJ.v.set(0,0);b.style.left=b.style.top='';RJ.k.style.transform='';b.classList.add('rest');};RJ.end=()=>end();
  cv.addEventListener('pointerdown',ev=>{if(!roomActive())return;audioOn();RJ.id=ev.pointerId;RJ.x=ev.clientX;RJ.y=ev.clientY;RJ.v.set(0,0);
    b.style.left=RJ.x+'px';b.style.top=RJ.y+'px';RJ.k.style.transform='';b.classList.remove('rest');try{cv.setPointerCapture(ev.pointerId);}catch(err){}});
  cv.addEventListener('pointermove',ev=>{if(ev.pointerId!==RJ.id)return;let dx=ev.clientX-RJ.x,dy=ev.clientY-RJ.y;const l=Math.hypot(dx,dy);
    if(l>M){const k=(l-M)/l;RJ.x+=dx*k;RJ.y+=dy*k;dx-=dx*k;dy-=dy*k;b.style.left=RJ.x+'px';b.style.top=RJ.y+'px';}   // le cercle suit le doigt
    RJ.k.style.transform=`translate(${dx}px,${dy}px)`;const L=Math.min(l,M),sp=L<5?0:Math.min(1,(L-5)/(M*.5-5));RJ.v.set(sp?dx/L*sp:0,sp?dy/L*sp:0);if(sp&&!save.rjOk){save.rjOk=1;persist();b.classList.add('ok');}});
  for(const e of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(e,end);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)end();});}
function roomHit(ev){const r=renderer.domElement.getBoundingClientRect(),m=new THREE.Vector2((ev.clientX-r.left)/r.width*2-1,-(ev.clientY-r.top)/r.height*2+1);
  ROOM.ray.setFromCamera(m,ROOM.cam);const hit=ROOM.ray.intersectObjects(ROOM.acts,true)[0];if(!hit)return null;let o=hit.object;while(o&&!o.userData.act)o=o.parent;return o?o.userData.act:null;}
{const b=document.createElement('button');b.id='rgo';b.type='button';document.body.appendChild(b);
  b.addEventListener('click',()=>{const a=rgoA;if(!a||!roomActive())return;RJ.end();roomFace(a);roomAct(a);rgoA=null;});}
// clavier : ZQSD / WASD / flèches pour marcher, Entrée / Espace / E pour ouvrir l'objet tout proche
const RKEYS=['z','q','s','d','w','a','arrowup','arrowdown','arrowleft','arrowright'];
addEventListener('keydown',ev=>{if(!roomActive()||ev.target.closest&&ev.target.closest('input,textarea'))return;const k=ev.key.toLowerCase();
  if(RKEYS.includes(k)){ROOM.keys[k]=true;ev.preventDefault();}
  else if(k==='enter'||k===' '||k==='e'){const a=roomNear();if(a){ev.preventDefault();roomFace(a);roomAct(a);}}});
addEventListener('keyup',ev=>{delete ROOM.keys[ev.key.toLowerCase()];});
addEventListener('blur',()=>{ROOM.keys={};});
/* menu déroulant à droite (les boutons Passe, Boutique, Son…) */
const rmenuSet=on=>{$('#menu').classList.toggle('mopen',on);if(!on&&roomWanted())$('#info').classList.add('hide');$('#rmenu').setAttribute('aria-expanded',on);};
$('#rmenu').addEventListener('click',ev=>{ev.stopPropagation();audioOn();sfx('click');rmenuSet(!$('#menu').classList.contains('mopen'));});
document.addEventListener('click',ev=>{if(!$('#menu').classList.contains('mopen'))return;const t=ev.target;if(t.closest('#info'))return;if(t.closest('.tiles')&&t.closest('#infob'))return;if(!t.closest('#rmenu'))rmenuSet(false);});
/* bouton « Menu simple » / « Chambre 3D » */
function roomSync(){const on=roomWanted();$('#menu').classList.toggle('room',on);const b=$('#roomt');if(b)b.innerHTML=on?`${svg(ICO.chart)}Menu simple`:`${svg(ICO.crown)}Chambre 3D`;}
$('#roomt').addEventListener('click',()=>{save.room=!roomWanted();persist();roomSync();sfx('click');});
roomSync();
