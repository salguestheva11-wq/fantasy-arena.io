/* Fantasy Arena.io · Personnages : modèles 3D, rangs, spécialisations, skins et monstres
   Fichier chargé dans l'ordre par index.html : les fichiers partagent les mêmes variables globales. */

/* ---------- personnages ---------- */
const G={cyl:(a,b,h,s=12,open=false)=>new THREE.CylinderGeometry(a,b,h,s,1,open),sph:(r,w=16,h=12)=>new THREE.SphereGeometry(r,w,h)};
const blobGeo=new THREE.CircleGeometry(.75,24),blobMat=new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.45,depthWrite:false});
const footGeo=new THREE.RingGeometry(.62,.76,40);
function makeHero(cls,cloth,ringC,trimC,look){
  const root=new THREE.Group(),rig=new THREE.Group();root.add(rig);const mats=[];
  const mk=(c,o)=>{const m=std(c,o);mats.push(m);return m;};
  const BASE={assassin:'archer',ronin:'guerrier',necro:'mage'},bc=BASE[cls]||cls,W=bc==='guerrier',A=bc==='archer';
  const skin=mk(0xe9bd98,{roughness:.6}),cl=mk(cloth),dark=mk(0x24212c),hair=mk(0x17121a),
        met=mk(W?0xbfc7d3:0xd6aa48,{metalness:.8,roughness:.32}),trim=mk(trimC!=null?trimC:W?0xb3261e:A?0xc9d4b0:0xd6aa48,{metalness:W||A?0:.7,roughness:.4}),
        wood=mk(0x5b3a22);
  const legs=[],arms=[],shs=[];let q=null;
  for(const s of[-1,1]){const p=new THREE.Group();p.position.set(.17*s,1.0,0);
    add(G.cyl(.115,.09,.9),W?cl:dark,0,-.45,0,p);const b=add(G.sph(.12),dark,0,-.92,.05,p);b.scale.set(1,.7,1.5);rig.add(p);legs.push(p);}
  add(G.cyl(.28,.26,.26),dark,0,1.02,0,rig);
  const tor=add(G.cyl(.34,.25,.74,14),W?met:A?wood:cl,0,1.5,0,rig);tor.scale.z=.74;
  if(W){add(new THREE.BoxGeometry(.38,.62,.05),trim,0,.84,.19,rig);add(new THREE.BoxGeometry(.38,.62,.05),trim,0,.84,-.19,rig);}
  else if(A){add(new THREE.BoxGeometry(.5,1.05,.04),cl,0,1.35,-.24,rig).rotation.x=.12;
    q=add(G.cyl(.09,.08,.62,8),wood,-.16,1.6,-.28,rig);q.rotation.z=.4;
    for(let i=0;i<3;i++){const f=add(new THREE.ConeGeometry(.04,.14,5),trim,-.28+i*.05,1.95+i*.02,-.28,rig);f.rotation.z=.4;}}
  else{const sk=add(G.cyl(.27,.56,1.02,18,true),cl,0,.6,0,rig);sk.material=sk.material.clone();sk.material.side=THREE.DoubleSide;mats.push(sk.material);sk.scale.z=.85;
       add(new THREE.BoxGeometry(.16,.9,.04),trim,0,.75,.24,rig);}
  add(G.cyl(.29,.29,.1,14),W?dark:met,0,1.15,0,rig);
  add(G.cyl(.08,.09,.16),skin,0,1.92,0,rig);
  const head=add(G.sph(.21),skin,0,2.1,0,rig);head.scale.set(.92,1.06,.96);
  for(const s of[-1,1])add(G.sph(.03,8,6),dark,.075*s,2.12,.188,rig);
  add(new THREE.SphereGeometry(.225,16,12,0,TAU,0,Math.PI*.55),hair,0,2.11,-.015,rig);
  if(A){add(new THREE.SphereGeometry(.25,16,12,0,TAU,0,Math.PI*.62),cl,0,2.1,-.04,rig);}
  else if(W){add(G.sph(.085),hair,0,2.36,-.06,rig);const hb=add(new THREE.TorusGeometry(.212,.025,6,24),trim,0,2.17,0,rig);hb.rotation.x=Math.PI/2;}
  else{add(G.cyl(.07,.1,.18),met,0,2.34,-.02,rig);const hp=add(G.cyl(.012,.012,.42,6),met,0,2.36,-.02,rig);hp.rotation.z=Math.PI/2;
       const lh=add(G.cyl(.16,.1,.7,10),hair,0,1.82,-.14,rig);lh.scale.z=.5;}
  for(const s of[-1,1]){const sh=add(G.sph(W?.2:.14),W?met:cl,.4*s,1.8,0,rig);sh.scale.set(1.15,.72,1.05);shs.push(sh);}
  for(const s of[-1,1]){const p=new THREE.Group();p.position.set(.43*s,1.78,0);
    add(W||A?G.cyl(.085,.075,.7):G.cyl(.09,.16,.7),cl,0,-.35,0,p);if(A)add(G.cyl(.085,.085,.22),wood,0,-.55,0,p);if(W)add(G.cyl(.09,.09,.24),met,0,-.55,0,p);
    add(G.sph(.085),skin,0,-.74,0,p);rig.add(p);arms.push(p);}
  let orb=null,sw=null,shd=null,bw=null,st=null;
  if(W){sw=new THREE.Group();sw.position.set(0,-.74,0);sw.rotation.x=Math.PI/2.3;arms[0].add(sw);
    add(new THREE.BoxGeometry(.075,1.1,.022),mk(0xe6edf7,{metalness:.9,roughness:.2}),0,.68,0,sw);
    add(new THREE.BoxGeometry(.32,.05,.08),trim,0,.12,0,sw);add(G.cyl(.03,.03,.24,6),dark,0,0,0,sw);
    shd=new THREE.Group();shd.position.set(.12,-.45,.12);shd.rotation.set(Math.PI/2,0,-.25);arms[1].add(shd);
    add(G.cyl(.38,.38,.06,22),trim,0,0,0,shd);const rim=add(new THREE.TorusGeometry(.38,.035,6,24),gold,0,0,0,shd);rim.rotation.x=Math.PI/2;add(G.sph(.08),gold,0,.05,0,shd);}
  else if(A){bw=new THREE.Group();bw.position.set(0,-.74,.05);bw.rotation.y=-Math.PI/2;arms[1].add(bw);
    const arc=add(new THREE.TorusGeometry(.62,.035,6,20,Math.PI),wood,0,0,0,bw);arc.rotation.z=-Math.PI/2;
    add(G.cyl(.008,.008,1.24,4),mk(0xf0f0f0),0,0,0,bw);}
  else{st=new THREE.Group();st.position.set(0,-.74,.05);arms[0].add(st);
    add(G.cyl(.035,.035,2.1,6),wood,0,.25,0,st);
    orb=add(G.sph(.15),new THREE.MeshBasicMaterial({color:0xc58bff}),0,1.38,0,st);
    const rg=add(new THREE.TorusGeometry(.2,.025,6,20),gold,0,1.38,0,st);rg.rotation.y=Math.PI/2;}
  /* Nouveaux personnages : même silhouette de base, armes et coiffes propres. */
  if(cls==='assassin'){if(bw)bw.visible=false;if(q)q.visible=false;
    const bl=mk(0xd8dde8,{metalness:.9,roughness:.25}),hilt=mk(0x2a1a3a);
    for(const a of arms){const g=new THREE.Group();g.position.set(0,-.74,.04);g.rotation.x=Math.PI/2.2;a.add(g);add(new THREE.BoxGeometry(.05,.5,.02),bl,0,.32,0,g);add(new THREE.BoxGeometry(.16,.04,.06),hilt,0,.06,0,g);}
    add(new THREE.SphereGeometry(.26,16,12,0,TAU,0,Math.PI*.7),mk(0x1c1626),0,2.1,-.02,rig);
    add(new THREE.BoxGeometry(.34,.1,.1),mk(0x2a1a3a),0,2.03,.15,rig);}
  else if(cls==='ronin'){if(shd)shd.visible=false;if(sw)sw.visible=false;
    const k=new THREE.Group();k.position.set(0,-.74,0);k.rotation.x=Math.PI/2.3;arms[0].add(k);const bl=mk(0xeef2f8,{metalness:.9,roughness:.2});
    for(let i=0;i<6;i++){const b=add(new THREE.BoxGeometry(.05,.26,.02),bl,0,.2+i*.24,i*i*.008,k);b.rotation.x=-i*.03;}
    add(new THREE.CylinderGeometry(.03,.03,.34,6),mk(0x1a1a22),0,-.05,0,k);add(new THREE.CylinderGeometry(.07,.07,.02,10),gold,0,.12,0,k);
    add(new THREE.SphereGeometry(.25,16,12,0,TAU,0,Math.PI*.5),met,0,2.13,-.01,rig);
    for(const sd of[-1,1]){const h=add(new THREE.ConeGeometry(.04,.36,6),gold,.14*sd,2.42,.1,rig);h.rotation.z=-.5*sd;}
    add(new THREE.CylinderGeometry(.33,.36,.05,16),met,0,2.13,0,rig);}
  else if(cls==='necro'){if(orb)orb.material=new THREE.MeshBasicMaterial({color:0x5dff7a});
    if(st){const sk=add(G.sph(.13,10,8),mk(0xe8e2d0),0,1.62,0,st);sk.scale.set(1,.9,1.1);for(const sd of[-1,1])add(G.sph(.03,6,5),new THREE.MeshBasicMaterial({color:0x5dff7a}),.045*sd,1.63,.11,st);}
    add(new THREE.SphereGeometry(.27,16,12,0,TAU,0,Math.PI*.68),mk(0x141018),0,2.1,-.03,rig);}
  const blob=add(blobGeo,blobMat,0,.02,0,root);blob.rotation.x=-Math.PI/2;
  const fr=add(footGeo,addMat(ringC),0,.04,0,root);fr.material.opacity=.8;fr.rotation.x=-Math.PI/2;
  const H={root,rig,legs,arms,mats,orb,spin:null,glow:null,specCol:null,specRate:0};
  if(look){const P={cl,met,trim,wood,shs,sw,shd,bw,st,q,W,A,mk};dress(H,cls,look,P);if(look.skinId&&SKINS[look.skinId])dressSkin(H,look.skinId,P);}
  return H;
}

const RANKS=['Novice','Aguerri','Vétéran','Champion','Légende'],TIER_L=[1,10,20,30,40],
  UNLOCK=['Tenue de base','Brassards et épaulières dorés','Cape de vétéran','Apparence de spécialisation','Arme lumineuse et couronne'];
const tierOf=(lvl,spec)=>{const t=lvl>=40?4:lvl>=30?3:lvl>=20?2:lvl>=10?1:0;return t>=3&&!spec?2:t;};
const SPEC_LOOK={paladin:{cloth:0xf2efe6,met:0xf0cf6a,trim:0xd9a93c,fx:0xffe08a},berserker:{cloth:0x7a1616,met:0x5a5f6a,trim:0x2a1010,fx:0xff4a3a},
  lame:{cloth:0x1c2a4a,met:0xc8d4ea,trim:0x4fd1ff,fx:0x7fd8ff},pyro:{cloth:0xb3361e,met:0xffb050,trim:0xffd27a,fx:0xff7a2a,orb:0xff8a3a},
  cryo:{cloth:0xdff4ff,met:0x9fe8ff,trim:0x4fb8ff,fx:0xbff0ff,orb:0x9fe8ff},arcane:{cloth:0x3a1a6a,met:0xd6aa48,trim:0xb979ff,fx:0xc58bff,orb:0xd08bff},
  elite:{cloth:0x2a3a2e,met:0xd6aa48,trim:0xf2c14e,fx:0xf2c14e},rodeur:{cloth:0x2f7d3f,met:0x8a6a3a,trim:0x9fe08a,fx:0x8fe08a},
  volee:{cloth:0x7a3a1e,met:0x8a6a3a,trim:0xe0a060,fx:0xffb070},
  ombre:{cloth:0x14121c,met:0x6a3aa8,trim:0xb070ff,fx:0xb070ff},venin:{cloth:0x1e3a1e,met:0x5a8a3a,trim:0x9dff8a,fx:0x9dff8a},
  kensei:{cloth:0xf2efe6,met:0xc8d4ea,trim:0xb3261e,fx:0xff7a6a},bushido:{cloth:0x1a1a22,met:0xd6aa48,trim:0xf2c14e,fx:0xffd060},
  liche:{cloth:0x2a1a3a,met:0x9fe8ff,trim:0x7fd8ff,fx:0x9fe8ff,orb:0x9fe8ff},fleau:{cloth:0x1a2a12,met:0x5dff7a,trim:0x3a8a2a,fx:0x5dff7a,orb:0x5dff7a}};
const CLS_FX={guerrier:0xffc060,mage:0xc58bff,archer:0xfff0c0,assassin:0xb070ff,ronin:0xff5a4a,necro:0x5dff7a};
const darker=c=>((((c>>16)&255)*.6)<<16)|((((c>>8)&255)*.6)<<8)|((c&255)*.6|0);
function dress(H,cls,look,P){const t=look.tier||0,L=look.spec&&t>=3?SPEC_LOOK[look.spec]:null,{rig,arms}=H;
  const bas=new THREE.MeshBasicMaterial({color:L?L.fx:CLS_FX[cls]});
  if(L){if(!look.skin)P.cl.color.setHex(L.cloth);P.met.color.setHex(L.met);if(!look.skin)P.trim.color.setHex(L.trim);if(H.orb&&L.orb)H.orb.material.color.setHex(L.orb);}
  if(t>=1){for(const a of arms){const b=add(new THREE.TorusGeometry(.1,.025,6,16),gold,0,-.2,0,a);b.rotation.x=Math.PI/2;}
    for(const sh of P.shs){sh.scale.multiplyScalar(1.22);const r=add(new THREE.TorusGeometry(P.W?.2:.14,.024,6,18),gold,0,0,0,sh);r.rotation.x=Math.PI/2;}}
  if(t>=2){const cape=add(new THREE.BoxGeometry(.56,1.15,.03),P.mk(darker(P.cl.color.getHex())),0,1.28,-.25,rig);cape.rotation.x=.14;H.cape=cape;add(G.sph(.06,10,8),gold,0,1.15,.27,rig);}
  if(L)switch(look.spec){
    case 'paladin':{const halo=add(new THREE.TorusGeometry(.2,.022,8,28),bas,0,2.52,-.02,rig);halo.rotation.x=Math.PI/2;if(P.shd)P.shd.scale.setScalar(1.25);break;}
    case 'berserker':for(const sd of[-1,1]){const h=add(new THREE.ConeGeometry(.055,.32,8),P.mk(0xe8dcc0),.17*sd,2.3,0,rig);h.rotation.z=-.7*sd;}if(P.sw)P.sw.scale.set(1.9,1.05,1);break;
    case 'lame':{if(P.shd)P.shd.visible=false;const s2=new THREE.Group();s2.position.set(0,-.74,0);s2.rotation.x=Math.PI/2.3;arms[1].add(s2);
      add(new THREE.BoxGeometry(.075,1.1,.022),bas,0,.68,0,s2);add(new THREE.BoxGeometry(.3,.05,.08),P.trim,0,.12,0,s2);if(P.sw&&P.sw.children[0])P.sw.children[0].material=bas;break;}
    case 'pyro':case 'cryo':for(const sh of P.shs)for(let k=0;k<3;k++){const c=add(look.spec==='pyro'?new THREE.ConeGeometry(.05,.24,6):new THREE.OctahedronGeometry(.08),bas,(k-1)*.08,.14,0,sh);c.rotation.z=(k-1)*.4;}break;
    case 'arcane':{const g=new THREE.Group();g.position.y=1.25;rig.add(g);for(let k=0;k<3;k++){const a=k/3*TAU;add(G.sph(.07,10,8),bas,Math.cos(a)*.62,0,Math.sin(a)*.62,g);}H.spin=g;if(H.orb)H.orb.scale.setScalar(1.3);break;}
    case 'elite':if(P.bw)P.bw.scale.setScalar(1.3);break;
    case 'rodeur':for(const sh of P.shs){const l=add(new THREE.ConeGeometry(.09,.26,4),bas,0,.1,0,sh);l.rotation.z=.9;}if(H.cape)H.cape.scale.y=1.3;break;
    case 'volee':if(P.q){P.q.scale.set(1.6,1.3,1.6);for(let k=0;k<4;k++){const f=add(new THREE.ConeGeometry(.04,.14,5),bas,-.36+k*.06,2.06,-.3,rig);f.rotation.z=.4;}}break;}
  if(t>=4){const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:L?L.fx:CLS_FX[cls],blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));gl.scale.setScalar(.8);
    if(P.sw){gl.position.set(0,1.1,0);P.sw.add(gl);}else if(P.st){gl.position.set(0,1.38,0);gl.scale.setScalar(1.1);P.st.add(gl);}else if(P.bw)P.bw.add(gl);H.glow=gl;
    const cr=new THREE.Group();cr.position.set(0,2.33,0);rig.add(cr);add(new THREE.CylinderGeometry(.16,.15,.07,14,1,true),gold,0,0,0,cr);
    for(let k=0;k<5;k++){const a=k/5*TAU;add(new THREE.ConeGeometry(.035,.12,5),gold,Math.cos(a)*.15,.08,Math.sin(a)*.15,cr);}}
  H.specCol=L?L.fx:null;H.specRate=t>=4?.3:.14;}
/* ---------- skins de classe (achat en cristaux) ---------- */
const SKINS={
  samourai:{cls:'guerrier',n:'Samouraï écarlate',r:1,price:500,d:'Casque kabuto à cornes dorées, armure laquée rouge, longue lame sans bouclier',cloth:0xa3201b,met:0x2a1a1a,trim:0xd9a93c},
  jade:{cls:'guerrier',n:'Général de jade',r:2,price:900,d:'Armure de jade, lame de jade lumineuse, couronne et longue cape',cloth:0x1f6b4f,met:0x3fbf8f,trim:0xe8c860,fx:0x5fe0a0},
  dragon:{cls:'guerrier',n:"Dragon d'or",r:3,price:1500,d:"Armure d'or, têtes de dragon sur les épaules, grandes cornes, braises",cloth:0x8a1010,met:0xf0c040,trim:0xff6a2a,fx:0xffa030},
  onmyoji:{cls:'mage',n:'Onmyōji',r:1,price:500,d:'Robe blanche, haut chapeau noir, talismans de papier en orbite',cloth:0xf4f1ea,met:0x1a1a22,trim:0xc0392b},
  lune:{cls:'mage',n:'Impératrice lunaire',r:2,price:900,d:"Robe bleu nuit, croissant de lune lumineux, orbe d'argent, étoiles",cloth:0x3a4f8a,met:0xdfe8ff,trim:0xbfd4ff,fx:0xcfe0ff,orb:0xe8f0ff},
  phenix:{cls:'mage',n:'Sage du phénix',r:3,price:1500,d:'Ailes de feu, couronne de plumes, orbe solaire, flammes',cloth:0xb32a12,met:0xffc040,trim:0xffe08a,fx:0xff7a2a,orb:0xffb040},
  kitsune:{cls:'archer',n:'Kitsune',r:1,price:500,d:'Masque de renard, oreilles et trois queues, tenue blanche et rouge',cloth:0xf2ece4,met:0xc0392b,trim:0xc0392b},
  ombre:{cls:'archer',n:"Chasseur de l'ombre",r:2,price:900,d:'Tenue ninja noire, foulard, arc et particules violets',cloth:0x15131c,met:0x6a3aa8,trim:0x9a5aff,fx:0x9a5aff},
  tengu:{cls:'archer',n:'Tengu céleste',r:3,price:1500,d:"Ailes de corbeau, masque rouge au long nez, arc d'or",cloth:0x1a1a24,met:0xf0c040,trim:0xd9341e,fx:0xffd060}};
function dressSkin(H,id,P){const S=SKINS[id],{rig}=H,bas=c=>new THREE.MeshBasicMaterial({color:c}),fxm=bas(S.fx||S.trim);
  P.cl.color.setHex(S.cloth);P.met.color.setHex(S.met);P.trim.color.setHex(S.trim);if(H.orb&&S.orb)H.orb.material.color.setHex(S.orb);if(H.cape)H.cape.material.color.setHex(darker(S.cloth));
  const helm=(c,ry=.26)=>add(new THREE.SphereGeometry(ry,18,12,0,TAU,0,Math.PI*.55),P.mk(c,{metalness:.6,roughness:.35}),0,2.12,-.01,rig);
  const wing=(m,w,h)=>{for(const sd of[-1,1]){const g=new THREE.Group();g.position.set(.16*sd,1.72,-.3);g.rotation.set(-.25,-.35*sd,.55*sd);rig.add(g);
    const a=add(new THREE.ConeGeometry(h*.5,w,3),m,.45*sd,0,0,g);a.rotation.z=-Math.PI/2*sd;a.scale.z=.12;}};
  switch(id){
    case 'samourai':{helm(0x1a1214);for(const sd of[-1,1]){const k=add(new THREE.ConeGeometry(.035,.36,6),gold,.12*sd,2.42,.18,rig);k.rotation.z=-.55*sd;}
      add(new THREE.CylinderGeometry(.24,.34,.16,18,1,true),P.mk(S.cloth,{side:THREE.DoubleSide}),0,2.0,-.02,rig);
      for(const sh of P.shs)sh.scale.set(1.7,.5,1.25);if(P.shd)P.shd.visible=false;if(P.sw)P.sw.scale.set(.8,1.3,1);break;}
    case 'jade':{const cr=add(new THREE.TorusGeometry(.22,.035,6,22),gold,0,2.26,0,rig);cr.rotation.x=Math.PI/2;add(new THREE.ConeGeometry(.06,.18,4),bas(0x5fe0a0),0,2.38,.12,rig);
      if(P.sw&&P.sw.children[0])P.sw.children[0].material=fxm;const c=add(new THREE.BoxGeometry(.6,1.5,.03),P.mk(darker(S.cloth)),0,1.1,-.27,rig);c.rotation.x=.12;
      for(const sh of P.shs){const t=add(new THREE.ConeGeometry(.04,.2,6),bas(0x5fe0a0),0,-.15,0,sh);t.rotation.x=Math.PI;}break;}
    case 'dragon':{for(const sh of P.shs){const sn=add(new THREE.ConeGeometry(.09,.32,6),P.met,0,0,.2,sh);sn.rotation.x=Math.PI/2;
        for(const sd of[-1,1]){const hn=add(new THREE.ConeGeometry(.03,.16,5),fxm,.06*sd,.12,0,sh);hn.rotation.z=-.4*sd;}add(G.sph(.03,6,5),bas(0xff3a1a),0,.06,.16,sh);}
      for(const sd of[-1,1]){const hn=add(new THREE.ConeGeometry(.06,.5,8),gold,.16*sd,2.38,-.06,rig);hn.rotation.set(-.6,0,-.9*sd);}
      const c=add(new THREE.BoxGeometry(.62,1.4,.03),P.mk(0x8a1010),0,1.15,-.27,rig);c.rotation.x=.12;break;}
    case 'onmyoji':{const hat=add(new THREE.CylinderGeometry(.11,.16,.42,14),P.mk(0x111116),0,2.48,-.04,rig);hat.rotation.x=-.18;
      const g=new THREE.Group();g.position.y=1.4;rig.add(g);for(let k=0;k<4;k++){const a=k/4*TAU,pp=add(new THREE.BoxGeometry(.11,.18,.01),P.mk(0xf6f0e0),Math.cos(a)*.6,Math.sin(k)*.1,Math.sin(a)*.6,g);pp.rotation.y=-a;
        add(new THREE.BoxGeometry(.03,.14,.012),bas(0xc0392b),0,0,.002,pp);}H.spin=g;break;}
    case 'lune':{const m=add(new THREE.TorusGeometry(.34,.04,8,30,Math.PI*1.25),fxm,0,2.2,-.24,rig);m.rotation.z=-Math.PI*.12;
      add(new THREE.ConeGeometry(.03,.14,5),fxm,0,2.36,.1,rig);break;}
    case 'phenix':{wing(bas(0xff7a2a),1.1,.7);for(let k=0;k<5;k++){const f=add(new THREE.ConeGeometry(.03,.26,5),bas(k%2?0xffd060:0xff5a2a),(k-2)*.07,2.38,-.05,rig);f.rotation.z=(k-2)*.25;}break;}
    case 'kitsune':{const sn=add(new THREE.ConeGeometry(.1,.22,10),P.mk(0xfaf6f0),0,2.06,.24,rig);sn.rotation.x=Math.PI/2;add(G.sph(.025,6,5),P.mk(0x1a1214),0,2.06,.36,rig);
      for(const sd of[-1,1]){const e=add(new THREE.ConeGeometry(.07,.2,4),P.mk(0xfaf6f0),.12*sd,2.36,0,rig);e.rotation.z=-.25*sd;add(new THREE.BoxGeometry(.06,.015,.01),bas(0xc0392b),.07*sd,2.15,.2,rig);}
      for(let k=-1;k<=1;k++){const g=new THREE.Group();g.position.set(0,.95,-.2);g.rotation.set(-.9,0,k*.5);rig.add(g);add(new THREE.ConeGeometry(.11,.7,10),P.mk(0xf2a24a),0,.35,0,g);add(new THREE.ConeGeometry(.06,.18,8),P.mk(0xfaf6f0),0,.72,0,g);}break;}
    case 'ombre':{add(new THREE.BoxGeometry(.34,.12,.08),P.mk(0x0e0d14),0,2.02,.15,rig);if(P.bw)for(const ch of P.bw.children)ch.material=fxm;
      for(const sh of P.shs){const sp=add(new THREE.ConeGeometry(.04,.18,5),P.met,0,.12,0,sh);}break;}
    case 'tengu':{wing(P.mk(0x111118),1.15,.75);const no=add(new THREE.ConeGeometry(.045,.3,8),P.mk(0xd9341e),0,2.1,.32,rig);no.rotation.x=Math.PI/2;
      add(new THREE.BoxGeometry(.3,.12,.06),P.mk(0xd9341e),0,2.14,.18,rig);if(P.bw&&P.bw.children[0])P.bw.children[0].material=gold;break;}}
  if(S.fx&&H.specCol==null){H.specCol=S.fx;H.specRate=.12;}}
const MON={imp:{n:'Diablotin',hp:70,speed:6,dmg:9,range:1.6,cd:1.1,scale:.8,col:0x6a2a8a},
  brute:{n:'Brute',hp:180,speed:4.3,dmg:17,range:2,cd:1.6,scale:1.25,col:0x8a3a2a},
  boss:{n:'Seigneur démon',hp:1300,speed:4,dmg:24,range:2.6,cd:1.5,scale:2.1,col:0x3a1a4a}};
function makeMonster(kind){const M=MON[kind],root=new THREE.Group(),rig=new THREE.Group();root.add(rig);const mats=[];
  const mk=(c,o)=>{const m=std(c,o);mats.push(m);return m;};
  const body=mk(M.col,{roughness:.55}),belly=mk(0xc98a6a),horn=mk(0xe8dcc0,{roughness:.4}),dark=mk(0x1c1420),eye=new THREE.MeshBasicMaterial({color:kind==='boss'?0xff3a2a:0xffe14a});
  const legs=[],arms=[];
  for(const s of[-1,1]){const p=new THREE.Group();p.position.set(.24*s,.62,0);add(G.cyl(.13,.1,.58),body,0,-.29,0,p);const f=add(G.sph(.13),dark,0,-.58,.06,p);f.scale.set(1,.6,1.4);rig.add(p);legs.push(p);}
  const b=add(G.sph(.56,18,14),body,0,1.08,0,rig);b.scale.set(1,.9,.92);
  const bl=add(G.sph(.4,16,12),belly,0,1,.2,rig);bl.scale.set(1,.95,.7);
  for(const s of[-1,1]){const h=add(new THREE.ConeGeometry(.1,.42,8),horn,.26*s,1.6,.05,rig);h.rotation.z=-.5*s;
    add(G.sph(.07,8,6),eye,.17*s,1.22,.47,rig);}
  add(new THREE.BoxGeometry(.32,.05,.05),dark,0,.98,.52,rig);
  for(const s of[-1,1]){const p=new THREE.Group();p.position.set(.56*s,1.2,0);add(G.cyl(.1,.08,.6),body,0,-.3,0,p);
    for(const c of[-1,0,1]){const cl=add(new THREE.ConeGeometry(.04,.2,5),horn,c*.06,-.68,.05,p);cl.rotation.x=Math.PI;}rig.add(p);arms.push(p);}
  if(kind==='boss'){add(new THREE.TorusGeometry(.32,.06,6,16),mk(0xd9a93c,{metalness:.8,roughness:.3}),0,1.72,0,rig).rotation.x=Math.PI/2;}
  const blob=add(blobGeo,blobMat,0,.02,0,root);blob.rotation.x=-Math.PI/2;
  const fr=add(footGeo,addMat(0xff5a4a),0,.04,0,root);fr.material.opacity=.7;fr.rotation.x=-Math.PI/2;
  root.scale.setScalar(M.scale);return {root,rig,legs,arms,mats,orb:null};}
