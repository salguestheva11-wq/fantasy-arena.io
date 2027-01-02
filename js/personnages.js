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
  H.cls=cls;H.look=look||null;if(HERO_MODEL[cls])useModel(H);
  return H;
}

/* ---------- modèles 3D animés (fichiers .glb) ----------
   Personnages du pack gratuit « KayKit Adventurers » (licence CC0, Kay Lousberg, voir assets/models/LICENSE-KayKit.txt).
   Les fichiers ont été allégés : ils ne contiennent que les animations utilisées.
   Tant qu'un fichier n'est pas chargé, ou s'il est introuvable, le personnage en formes simples reste affiché :
   le jeu fonctionne dans tous les cas. */
const MODELS={knight:{url:'assets/models/knight.glb'},mage:{url:'assets/models/mage.glb'},
  rogue:{url:'assets/models/rogue.glb'},rogue_hooded:{url:'assets/models/rogue_hooded.glb'}};
for(const k in MODELS)Object.assign(MODELS[k],{gltf:null,waiting:[],loading:false,failed:false,height:2.3});
const BASE_CLIPS={idle:'Idle',run:'Running_A',stun:'Hit_A',death:'Death_A'};
const KNIGHT_HIDE=['1H_Sword_Offhand','Badge_Shield','Rectangle_Shield','Spike_Shield','2H_Sword'],
  MAGE_HIDE=['Spellbook','Spellbook_open','1H_Wand'];
/* Chaque classe : quel modèle, quels objets cacher, quelles animations, et ses couleurs de base (col)
   quand elle réutilise le modèle d'une autre classe. */
const HERO_MODEL={
  guerrier:{m:'knight',hide:KNIGHT_HIDE,clips:{slash:'1H_Melee_Attack_Slice_Diagonal',whirl:'2H_Melee_Attack_Spinning',charge:'Block_Attack'}},
  // Samouraï : le chevalier en armure de samouraï laquée indigo foncé (kabuto à cornes dorées, sode, kusazuri), katana à deux mains
  ronin:{m:'knight',hide:['1H_Sword','1H_Sword_Offhand','Badge_Shield','Rectangle_Shield','Round_Shield','Spike_Shield'],
    clips:{idle:'2H_Melee_Idle',slash:'2H_Melee_Attack_Slice',charge:'Block'},col:{cloth:0x0b0c20,trim:0xd9a93c,met:0x1a1e5c,metS:.85,metD:.5}},   // indigo foncé
  mage:{m:'mage',hide:MAGE_HIDE,clips:{cast:'Spellcast_Shoot',nova:'Spellcast_Raise'}},
  // Nécromancien : le mage en robe vert sombre, bâton à lueur verte
  necro:{m:'mage',hide:MAGE_HIDE,clips:{cast:'Spellcast_Shoot',nova:'Spellcast_Raise'},col:{cloth:0x1e3a22,trim:0x5dff7a,met:0x3a3640},emb:[['glow',0x5dff7a]]},
  archer:{m:'rogue',hide:['Knife','Knife_Offhand','1H_Crossbow','Throwable'],clips:{shoot:'2H_Ranged_Shoot'}},
  // Assassin : capuche violet nuit, pour ne pas ressembler à l'Archer
  assassin:{m:'rogue_hooded',hide:['1H_Crossbow','2H_Crossbow','Throwable'],clips:{slash:'Dualwield_Melee_Attack_Slice',shoot:'Throw'},
    col:{cloth:0x4a2f86,trim:0xb070ff,met:0x3a3a48}}};
const FIRST_MODELS=['knight','mage'];   // premier combat d'un nouveau joueur : ces deux modèles suffisent, les autres attendent (voir depart.js)
const introWanted=()=>{try{return !save.tuto&&!save.matches;}catch(err){return true;}};   // nouveau joueur ? (sauvegarde pas encore lue : on suppose que oui)
function loadModel(key){const M=MODELS[key];if(!M||M.gltf||M.loading||M.failed||!THREE.GLTFLoader)return;if(window.FA_HOLD&&introWanted()&&!FIRST_MODELS.includes(key)){M.late=true;return;}M.loading=true;
  glbLoad(M.url,g=>{M.gltf=g;M.loading=false;g.scene.traverse(o=>{if(o.geometry)keep(o.geometry);});   // formes d'origine partagées par toutes les copies
    const box=new THREE.Box3();g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{if(o.isSkinnedMesh)box.expandByObject(o);});   // taille du corps seul (sans armes ni chapeau)
    M.scale=M.height/Math.max(.01,box.max.y-box.min.y);
    for(const H of M.waiting)H.mon?H.mon():attachModel(H,M);M.waiting=[];modelLoaded(key);},
  undefined,err=>{M.failed=true;M.loading=false;for(const H of M.waiting)if(!H.mon&&H.rig)H.rig.visible=true;M.waiting=[];console.warn('Modèle 3D introuvable :',M.url,err);});}   // modèle introuvable : on remontre le corps de secours
function useModel(H){const V=HERO_MODEL[H.cls],M=V&&MODELS[V.m];if(!M||M.failed||!THREE.GLTFLoader||!THREE.SkeletonUtils)return;
  if(M.gltf)attachModel(H,M);else{H.rig.visible=false;M.waiting.push(H);loadModel(V.m);}}   // pendant le chargement, on cache l'ancien corps provisoire (plus de « prototype » au démarrage)
function attachModel(H,M){const V=HERO_MODEL[H.cls];
  const obj=THREE.SkeletonUtils.clone(M.gltf.scene);obj.scale.setScalar(M.scale);
  obj.traverse(o=>{if(V.hide.includes(o.name))o.visible=false;if(o.name==='Mage_Hat'){o.scale.setScalar(.72);o.position.y=.48;}   // chapeau du mage plus discret
    if(o.isMesh){o.material=o.material.clone();H.mats.push(o.material);o.frustumCulled=false;}});   // matériaux propres à ce personnage (clignotement quand il est touché)
  H.rig.visible=false;H.root.add(obj);H.model=obj;
  dressModel(H,obj);if(H.look&&H.look.myth&&H.look.myth.length)mythDress(H,obj,H.look.myth);
  const mixer=new THREE.AnimationMixer(obj),acts={},clips=Object.assign({},BASE_CLIPS,V.clips);
  for(const k in clips){const c=THREE.AnimationClip.findByName(M.gltf.animations,clips[k]);if(c)acts[k]=mixer.clipAction(c);}
  H.anim={mixer,acts,k:null,cur:null,lastT:0,dead:false};
  playClip(H.anim,'idle',0);mixer.update(0);}

/* ---------- apparence des modèles 3D : couleurs et objets selon le niveau ----------
   Niv. 10 : brassards dorés · Niv. 15 (voie choisie) : couleurs et emblème de la voie
   Niv. 30 : arme lumineuse et orbes de la voie · Niv. 40 : couronne de légende.
   Les skins achetés remplacent les couleurs et l'emblème. */
/* ---------- objets mythiques visibles sur le héros ----------
   Arme : arme rouge incandescente · Casque : couronne de flammes · Armure : cristaux rouges aux épaules
   Bottes : anneaux de feu aux chevilles. Au moins un objet mythique : lueur rouge au sol et étincelles (voir heroAnimate). */
const MYTH_C=0xff3a5a,MYTH_G=0xffd75a,WEAPON_MESH=['1H_Sword','2H_Sword','1H_Sword_Offhand','2H_Staff','1H_Wand','Knife','Knife_Offhand','1H_Crossbow','2H_Crossbow','Spellbook','Throwable'];
function mythDress(H,obj,slots){const bone=n=>obj.getObjectByName(n),head=bone('head'),chest=bone('chest'),hand=bone('handslotr'),has=s=>slots.includes(s);
  const bas=c=>new THREE.MeshBasicMaterial({color:c}),put=(geo,mat,x,y,z,par)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);par.add(m);return m;};
  const glow=(par,c,s,y=0)=>{const g=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.85}));g.scale.setScalar(s);g.position.y=y;par.add(g);return g;};
  if(has('arme')){obj.traverse(o=>{if(o.isMesh&&o.visible&&WEAPON_MESH.includes(o.name)){o.material.emissive=new THREE.Color(MYTH_C);o.material.emissiveIntensity=.85;}});if(hand)glow(hand,MYTH_C,2.1);}
  if(has('casque')&&head){const r=put(new THREE.TorusGeometry(.42,.05,6,28),bas(MYTH_G),0,1.16,0,head);r.rotation.x=Math.PI/2;
    for(let k=0;k<8;k++){const a=k/8*Math.PI*2,f=put(new THREE.ConeGeometry(.07,.32,5),bas(k%2?MYTH_G:MYTH_C),Math.sin(a)*.42,1.32,Math.cos(a)*.42,head);f.rotation.set(Math.cos(a)*.25,0,-Math.sin(a)*.25);}
    glow(head,MYTH_C,1.4,1.25);}
  if(has('armure')&&chest)for(const sd of[-1,1])for(let k=0;k<3;k++){const f=put(new THREE.OctahedronGeometry(.085),bas(k===1?MYTH_G:MYTH_C),(.36+k*.07)*sd,.36+k*.05,(k-1)*.07,chest);f.scale.y=2;f.rotation.z=-.5*sd;}
  if(has('bottes'))for(const n of['footl','footr']){const b=bone(n);if(!b)continue;const r=put(new THREE.TorusGeometry(.2,.035,6,20),bas(MYTH_C),0,.12,0,b);r.rotation.x=Math.PI/2;glow(b,MYTH_C,.7,.1);}
  const a=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowTex,color:MYTH_C,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.5}));
  a.rotation.x=-Math.PI/2;a.position.y=.16;a.renderOrder=2;a.scale.setScalar(3/(H.root.scale.x||1));H.root.add(a);H.myth=a;
  if(typeof runeTex!=='undefined'){const rr=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:runeTex,color:MYTH_C,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.95}));
    rr.rotation.x=-Math.PI/2;rr.position.y=.17;rr.renderOrder=3;rr.scale.setScalar(2.3/(H.root.scale.x||1));H.root.add(rr);H.mythR=rr;}}   // cercle de runes rouges qui tourne sous les pieds
const VOIE_EMB={paladin:'halo',berserker:'horns',pyro:'flames',cryo:'crystals',elite:'circlet',rodeur:'leaves',
  ombre:'crystals',venin:'drops',kensei:'glow',bushido:'orbit',liche:'spikes',fleau:'horns'};
// Décorations de chaque skin sur le modèle 3D : nom seul = couleur d'effet du skin, [nom, couleur] = couleur imposée
const WTIP={dragon:0xffb030,phenix:0xfff1a0,tengu:0x6a5a9a,akuma:0xff3a20,yomi:0xb07aff};   // couleur de la pointe des ailes
// Pièces du modèle 3D changées par le skin : cachées, recolorées (lum = lumineuse) ou allongées, pour coller à la description
// texture « matcap » d'or poli : donne un rendu métallique brillant sans dépendre des lumières (créée une seule fois, partagée)
/* métal noir bleuté (casque corbeau du Karasu Tengu) : reflets clairs en haut, bord sombre, petite lueur bleue */
let CROW_MC=null;function crowMatcap(){if(CROW_MC)return CROW_MC;const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');
  let g=x.createRadialGradient(64,64,8,64,64,64);g.addColorStop(0,'#4a5068');g.addColorStop(.5,'#23263a');g.addColorStop(.85,'#101119');g.addColorStop(1,'#2a3270');x.fillStyle=g;x.fillRect(0,0,128,128);
  g=x.createRadialGradient(46,36,1,46,36,26);g.addColorStop(0,'rgba(235,240,255,1)');g.addColorStop(.3,'rgba(170,185,235,.6)');g.addColorStop(1,'rgba(120,140,220,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
  g=x.createRadialGradient(90,96,1,90,96,20);g.addColorStop(0,'rgba(120,150,255,.5)');g.addColorStop(1,'rgba(120,150,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
  CROW_MC=new THREE.CanvasTexture(cv);if(THREE.sRGBEncoding)CROW_MC.encoding=THREE.sRGBEncoding;return CROW_MC;}
let GOLD_MC=null,SHINE_MC=null;function goldMatcap(neutral){if(neutral?SHINE_MC:GOLD_MC)return neutral?SHINE_MC:GOLD_MC;const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');
  let g=x.createRadialGradient(64,64,10,64,64,64);if(neutral){g.addColorStop(0,'#ffffff');g.addColorStop(.45,'#e6e2da');g.addColorStop(.8,'#8c867c');g.addColorStop(1,'#3a3630');}else{g.addColorStop(0,'#ffe27a');g.addColorStop(.45,'#e0a42a');g.addColorStop(.8,'#8a5508');g.addColorStop(1,'#3a2002');}
  x.fillStyle=g;x.fillRect(0,0,128,128);
  g=x.createRadialGradient(44,38,2,44,38,30);g.addColorStop(0,'rgba(255,255,240,1)');g.addColorStop(.35,'rgba(255,245,200,.7)');g.addColorStop(1,'rgba(255,240,180,0)');
  x.fillStyle=g;x.fillRect(0,0,128,128);
  g=x.createRadialGradient(92,98,2,92,98,22);g.addColorStop(0,'rgba(255,220,140,.55)');g.addColorStop(1,'rgba(255,220,140,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
  const T=new THREE.CanvasTexture(cv);if(THREE.sRGBEncoding)T.encoding=THREE.sRGBEncoding;if(neutral)SHINE_MC=T;else GOLD_MC=T;return T;}
// apparence de base d'une classe, sans skin (le Samouraï porte la même armure que ses skins, en noir et rouge)
const BASE_MOD={ronin:{hide:['Knight_Helmet','Knight_Cape'],katana:{on:'2H_Sword',L:1.95,tsuba:0xd9a93c}}};
const BASE_EMB={ronin:[['yoroi',{p:0x08091c,l:0x1c1e5a,crest:'kuwagata'}]]};
function medRed(side){const m=new THREE.MeshMatcapMaterial({matcap:goldMatcap(true),color:0xdb1f1f});m.color.convertSRGBToLinear();if(side)m.side=THREE.DoubleSide;return m;}   // rouge du médaillon du Dragon d'or
// plume de feu (dégradé de couleur de la base à la pointe) : ailes et coiffe du phénix
// ailes débloquées avec les arènes (voir COS dans economie.js)
const WING_EMB={wing_temple:['wings',{c:0xc0392b,tip:0xffd27a}],wing_bambou:['wings',{c:0x2f9a5a,tip:0xd8ffb0}],wing_volcan:['phoenixwings',null],wing_neige:['wings',{c:0xe4f6ff,tip:0x6fd6ff,hot:true}],
  wing_desert:['dragonwings',{m:0xc9853a,b:0xf4dfa0}],wing_tombes:['bonewings',0x5dffa0],wing_celeste:['wings',{c:0xfff2d0,tip:0xffb92e,hot:true}]};
const PHX_PAL={w:.2,big:[0xffc838,0xff3a12,0xd81c10],arm:[0xffa424,0xe0281a],sm:[0xfff0a0,0xff9a24],glow:0xff6a1a},
  CROW_PAL={w:.17,big:[0x0a0a10,0x26304a,0x1c2236],arm:[0x0c0c12,0x1e2638],sm:[0x14141c,0x2c3550],glow:0};   // corbeau : noir à reflets bleu nuit
function featherGeo(L,w,c0,c1){const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(-w*.62,L*.38,w*.12,L);sh.quadraticCurveTo(w*.6,L*.5,w*.08,L*.12);sh.lineTo(0,0);
  const g=new THREE.ShapeGeometry(sh,8),p=g.attributes.position,col=new Float32Array(p.count*3),C0=new THREE.Color(c0),C1=new THREE.Color(c1);
  for(let i=0;i<p.count;i++){const t=Math.min(1,Math.max(0,p.getY(i)/L)),c=C0.clone().lerp(C1,Math.pow(t,1.3)).convertSRGBToLinear();col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));return g;}
const SKIN_MOD={dragon:{hide:['Knight_Helmet'],gold:['1H_Sword','Round_Shield'],shine:['Knight_Body','Knight_ArmLeft','Knight_ArmRight','Knight_LegLeft','Knight_LegRight']},samourai:{},jade:{hide:['Knight_Helmet'],tint:{'1H_Sword':[0x9fffd6,1]},len:{'1H_Sword':1.25},glow:{'1H_Sword':0x5fffb0}},
  onmyoji:{hide:['Mage_Hat']},phenix:{hide:['Mage_Hat']},kitsune:{hide:['Rogue_Cape']},ombre:{tint:{'2H_Crossbow':[0x8a4ae0]}},tengu:{tint:{'2H_Crossbow':[0xf0c040]}},
  kirin:{hide:['Knight_Helmet','Knight_Cape'],katana:{on:'2H_Sword',L:1.95,tsuba:0xe8c050,lum:0xbff4ff,glow:0x7fe0ff}},shogun:{hide:['Knight_Helmet','Knight_Cape'],katana:{on:'2H_Sword',L:1.95,tsuba:0xe8c050}},
  akuma:{hide:['Knight_Helmet','Knight_Cape'],katana:{on:'2H_Sword',L:1.95,tsuba:0x9a1010,blade:0x2a2228,glow:0xff4a1a}},jiangshi:{},faucheuse:{hide:['Mage_Hat','Mage_Cape']}};
const SKIN_EMB={samourai:['plume',['cape',0x7a1410]],jade:['jadecrown','glow',['cape',0x0f3d2c]],dragon:['dragonhelm',['dragonwings',{m:'med',b:'gold'}],['cape',0x5a0a0a]],
  onmyoji:['talismans','eboshi'],lune:['moon','circlet','orbit'],phenix:['phoenixwings','orbit','phoenixcrest'],
  kitsune:['foxears','foxtails'],ombre:[['facescarf',0x1a181f],'orbit'],tengu:['crowwings',['crowhelm',0x0c0c12]],
  spectre:['glow','orbit',['scarf',0xdff4ff]],oni:['horns',['spikes','black']],sakura:['petals',['cape',0x6a1f3a],'circlet'],
  shogun:[['yoroi',{p:0x1c2a4a,l:0xc8d2e4,crest:'moon'}]],kirin:[['yoroi',{p:0xf4f1ea,l:0xe8c050,crest:'kirin'}],'glow'],akuma:[['yoroi',{p:0x1a1218,l:0xb01010,crest:'oni'}],['dragonwings',{m:0x6a0c12,b:0x1a1218}]],
  faucheuse:['glow','reaperhood'],jiangshi:['circlet'],yomi:['moon','orbit',['bonewings',0x5dff7a]]};
/* Recolore la texture « palette » du modèle : les tissus prennent la couleur principale, le doré la couleur
   d'ornement, le métal est légèrement teinté. La peau, le cuir et le bois ne changent pas. Résultat mis en cache. */
const TEXC={};
function rgb2hsl(r,g,b){const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;
  if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h/=6;}return [h,s,l];}
function hsl2rgb(h,s,l){if(!s)return [l,l,l];const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q,f=t=>{t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p;};
  return [f(h+1/3),f(h),f(h-1/3)];}
const hexHsl=c=>rgb2hsl(((c>>16)&255)/255,((c>>8)&255)/255,(c&255)/255);
/* Tête sans cheveux : on retire les triangles de la tête dont la couleur (texture d'origine) est celle des cheveux,
   pour poser un casque directement sur le crâne (comme le casque du guerrier). Une copie par modèle, gardée en mémoire. */
const BALD={};
function baldGeo(g,tex){if(BALD[g.uuid])return BALD[g.uuid];
  try{const N=256,cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d');x.drawImage(tex.image,0,0,N,N);const p=x.getImageData(0,0,N,N).data;
    const uv=g.attributes.uv,ix=g.index?g.index.array:[...Array(g.attributes.position.count).keys()],keep=[];
    const hair=(u,v)=>{const px=Math.min(N-1,Math.max(0,Math.floor(((u%1)+1)%1*N))),py=Math.min(N-1,Math.max(0,Math.floor((tex.flipY?1-(((v%1)+1)%1):((v%1)+1)%1)*N))),i=(py*N+px)*4;
      const [h,s,l]=rgb2hsl(p[i]/255,p[i+1]/255,p[i+2]/255);return h>.02&&h<.12&&l<.56&&s>.25;};
    for(let t=0;t<ix.length;t+=3){const a=ix[t],b=ix[t+1],c=ix[t+2];
      if(!hair((uv.getX(a)+uv.getX(b)+uv.getX(c))/3,(uv.getY(a)+uv.getY(b)+uv.getY(c))/3))keep.push(a,b,c);}
    const ng=g.clone();ng.setIndex(keep);return BALD[g.uuid]=ng;}
  catch(err){return BALD[g.uuid]=g;}}
function recolorTex(src,key,col){if(TEXC[key])return TEXC[key];
  try{const N=512,cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d');x.drawImage(src.image,0,0,N,N);
    const img=x.getImageData(0,0,N,N),p=img.data,C=hexHsl(col.cloth),T=hexHsl(col.trim),M=col.met!=null?hexHsl(col.met):null,H0=col.hairK!=null?hexHsl(col.hairK):null;
    const cl=v=>Math.min(.96,Math.max(.03,v));
    for(let i=0;i<p.length;i+=4){const [h,s,l]=rgb2hsl(p[i]/255,p[i+1]/255,p[i+2]/255);let o=null;
      const warm=h>.02&&h<.12;
      if(H0&&warm&&l<.56&&s>.25){o=hsl2rgb(H0[0],H0[1],cl(H0[2]+(l-.4)*.35));p[i]=o[0]*255;p[i+1]=o[1]*255;p[i+2]=o[2]*255;continue;}   // cheveux → noir plume
      if(warm&&(l>.6||s<.6))continue;                                   // peau, cuir, bois
      if(h>=.11&&h<=.18&&s>.45)o=hsl2rgb(T[0],Math.max(.35,T[1]),cl(T[2]+(l-.6)*.9));   // doré → ornement
      else if(s>.18)o=hsl2rgb(C[0],C[1]*.95,cl(C[2]+(l-.45)*.8));         // tissu → couleur principale
      else if(M)o=hsl2rgb(M[0],Math.min(col.metS?.85:.45,M[1]*(col.metS||.6)),cl((l*.55+M[2]*.45)*(col.metD||1)));   // metD : assombrit le métal (armure foncée) // métal gris → légère teinte
      if(o){p[i]=o[0]*255;p[i+1]=o[1]*255;p[i+2]=o[2]*255;}}
    x.putImageData(img,0,0);
    const t=new THREE.CanvasTexture(cv);t.flipY=src.flipY;t.encoding=src.encoding;t.wrapS=src.wrapS;t.wrapT=src.wrapT;t.magFilter=src.magFilter;
    return TEXC[key]=t;}
  catch(err){return TEXC[key]=src;}}
function dressModel(H,obj){const cls=H.cls,V=HERO_MODEL[cls],look=H.look||{},t=look.tier||0,
    sp=t>=2&&look.spec&&SPEC_LOOK[look.spec]?look.spec:null,L=sp?SPEC_LOOK[sp]:null,S=look.skinId&&SKINS[look.skinId]&&SKINS[look.skinId].cls===cls?SKINS[look.skinId]:null;
  const O=!S&&look.cosC?look.cosC:null,base=L?{cloth:L.cloth,trim:L.trim,met:L.met}:V.col||null;   // O : couleur de tenue achetée en boutique (tissu + ornements)
  const col=S?{cloth:S.cloth,trim:S.trim,met:S.met,metS:S.metS,hairK:S.hairK}:O?Object.assign({},base||{},{cloth:O.c,trim:O.t||(base&&base.trim)||0xd9a93c,met:O.c,metS:.7}):base;
  if(col){const key=V.m+'|'+cls+'|'+(S?'skin:'+look.skinId:(O?'cos:'+O.c+':'+O.t+':':'')+(sp||'base'));
    obj.traverse(o=>{if(o.isMesh&&o.material.map){o.userData.map0=o.userData.map0||o.material.map;o.material.map=recolorTex(o.material.map,key,col);}});}
  const fx=(S&&(S.fx||S.trim))||(L&&L.fx)||CLS_FX[cls];
  const bone=n=>obj.getObjectByName(n),head=bone('head'),chest=bone('chest'),hand=bone('handslotr');
  const bas=c=>new THREE.MeshBasicMaterial({color:c}),mt=c=>{const m=std(c,{metalness:.6,roughness:.35});H.mats.push(m);return m;};
  const mat0=c=>{const m=std(c,{metalness:0,roughness:.65});H.mats.push(m);return m;};   // matière mate (chapeaux)
  const put=(geo,mat,x,y,z,par)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);par.add(m);return m;};
  // Emblèmes accrochés aux os : ils suivent les mouvements (tête : 0 à 1,1 au-dessus de l'os « head »)
  const EMB={
    halo:c=>{if(!head)return;const h=put(new THREE.TorusGeometry(.36,.04,8,32),bas(c),0,1.32,0,head);h.rotation.x=Math.PI/2;},
    horns:c=>{if(!head)return;for(const sd of[-1,1]){const h=put(new THREE.ConeGeometry(.09,.5,8),mt(0xe8dcc0),.46*sd,.85,0,head);h.rotation.z=-.75*sd;}},
    ears:c=>{if(!head)return;for(const sd of[-1,1]){const h=put(new THREE.ConeGeometry(.12,.34,4),mt(0xf2ece4),.3*sd,1.12,-.05,head);h.rotation.z=-.3*sd;}},
    crest:c=>{if(!head)return;for(const sd of[-1,1]){const h=put(new THREE.ConeGeometry(.05,.6,6),mt(c),.24*sd,1.2,.68,head);h.rotation.set(.25,0,-.6*sd);}
      put(new THREE.SphereGeometry(.09,10,8),mt(c),0,.95,.72,head);},
    circlet:c=>{if(!head)return;const r=put(new THREE.TorusGeometry(.53,.035,6,32),mt(0xd9a93c),0,.72,0,head);r.rotation.x=Math.PI/2;
      put(new THREE.OctahedronGeometry(.08),bas(c),0,.72,.54,head);},
    spikes:c=>{if(!head)return;const sm=c==='black'?(()=>{const m=new THREE.MeshMatcapMaterial({matcap:goldMatcap(true),color:0x17141c});H.mats.push(m);return m;})():bas(c);for(let k=0;k<5;k++){const a=(k-2)*.38;const s=put(new THREE.ConeGeometry(.05,.3,5),sm,Math.sin(a)*.42,1.08,Math.cos(a)*.2,head);s.rotation.z=-a*.6;}},
    flames:c=>{if(!chest)return;for(const sd of[-1,1])for(let k=0;k<3;k++){const f=put(new THREE.ConeGeometry(.06,.3,6),bas(c),(.36+k*.08)*sd,.32,(k-1)*.08,chest);f.rotation.z=-(k-1)*.3*sd;}},
    crystals:c=>{if(!chest)return;for(const sd of[-1,1])for(let k=0;k<2;k++){const f=put(new THREE.OctahedronGeometry(.09),bas(c),(.38+k*.1)*sd,.34+k*.06,0,chest);f.scale.y=1.8;f.rotation.z=-.4*sd;}},
    leaves:c=>{if(!chest)return;for(const sd of[-1,1]){const f=put(new THREE.ConeGeometry(.1,.3,4),bas(c),.42*sd,.3,0,chest);f.rotation.z=-1.1*sd;f.scale.z=.3;}},
    drops:c=>{if(!chest)return;for(const sd of[-1,1])for(let k=0;k<2;k++)put(new THREE.SphereGeometry(.06,8,6),bas(c),(.38+k*.08)*sd,.3-k*.1,.05,chest);},
    glow:c=>{if(!hand)return;const g=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));
      g.scale.setScalar(1.4);hand.add(g);H.glow=g;},
    orbit:c=>{const g=new THREE.Group();g.position.y=1.3;H.root.add(g);for(let k=0;k<3;k++){const a=k/3*TAU;put(new THREE.SphereGeometry(.12,10,8),bas(c),Math.cos(a)*.95,0,Math.sin(a)*.95,g);}H.spin=g;},
    // nouvelles décorations : ailes, queues, cape, lune, talismans, foulard, nez de tengu, casque kabuto, pétales
    // ailes en plumes : grandes rémiges en éventail (dégradé vers une pointe lumineuse) + petites plumes de couverture ; elles battent doucement
    wings:c=>{if(!chest)return;const sid=H.look&&H.look.skinId;let tip=WTIP[sid]||0xffffff,hot=sid==='phenix'||sid==='dragon';
      if(c&&typeof c==='object'){tip=c.tip;hot=!!c.hot;c=c.c;}   // ailes d'arène : couleur de la pointe donnée
      const fm=col=>{if(hot)return bas(col);const m=std(col,{metalness:.15,roughness:.55});H.mats.push(m);return m;},C1=new THREE.Color(c),C2=new THREE.Color(tip);
      const fg=new THREE.SphereGeometry(.5,12,8),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),S=new THREE.Vector3(),P=new THREE.Vector3();
      const mk=(x,y,z,rz,sx,sy,sz)=>M.compose(P.set(x,y,z),Q.setFromEuler(E.set(0,0,rz)),S.set(sx,sy,sz)).clone(),tipM=mk(0,.36,.15,0,.75,.28,1);
      // chaque aile = 2 objets seulement (plumes fusionnées + pointes lumineuses) au lieu de 22 : bien plus léger pour le téléphone
      for(const sd of[-1,1]){const g=new THREE.Group();g.position.set(.18*sd,.1,-.42);g.rotation.set(-.1,.45*sd,0);g.scale.setScalar(1.35);chest.add(g);const body=[],tips=[];
        const feather=(th,L,off,col,z,w)=>{const m=mk(sd*Math.cos(th)*(off+L/2),Math.sin(th)*(off+L/2),z,sd*(th-Math.PI/2),w,L,.05);body.push({g:fg,m,c:col});tips.push({g:fg,m:m.clone().multiply(tipM),c:tip});};
        for(let k=0;k<6;k++)feather(-.4+k*.22,1.15-Math.abs(k-3)*.1,.1,C1.clone().lerp(C2,k/5*.3).getHex(),-.03*k,.3);
        for(let k=0;k<4;k++)feather(-.2+k*.22,.6,.02,C1.clone().multiplyScalar(.72).getHex(),.06,.28);
        body.push({g:fg,m:mk(.25*sd,.12,.08,0,.55,.2,.12),c});
        let bm;if(hot)bm=new THREE.MeshBasicMaterial({vertexColors:true});else{bm=std(0xffffff,{vertexColors:true,metalness:.15,roughness:.55});H.mats.push(bm);}
        g.add(new THREE.Mesh(mergeGeo(body),bm));g.add(new THREE.Mesh(mergeGeo(tips),new THREE.MeshBasicMaterial({vertexColors:true})));
        H.wings.push([g,sd,g.rotation.y]);}fg.dispose();},
    foxtails:()=>{if(!chest)return;const mat=new THREE.MeshLambertMaterial({vertexColors:true});H.mats.push(mat);
      const OR=new THREE.Color(0xf07a1e),DK=new THREE.Color(0xc4520e),WH=new THREE.Color(0xfbf6ee),items=[],M=new THREE.Matrix4();
      const tail=(spread,lift,len)=>{   // tube à rayon variable le long d'une courbe en S (fin à la base, gonflé, pointe blanche)
        const pts=[new THREE.Vector3(0,0,0),new THREE.Vector3(spread*.25,.18,-.32),new THREE.Vector3(spread*.62,.55+lift,-.52),new THREE.Vector3(spread*.9,.98+lift,-.38),new THREE.Vector3(spread*1.0,1.2+lift,-.12)].map(v=>v.multiplyScalar(len));
        const cv=new THREE.CatmullRomCurve3(pts),N=22,R=12,pos=[],col=[],idx=[],fr=cv.computeFrenetFrames(N,false);
        for(let i=0;i<=N;i++){const t=i/N,P=cv.getPointAt(t),rad=(.035+.17*Math.pow(Math.sin(Math.min(1,t*1.08)*Math.PI*.95),1.4))*len*(1+.06*Math.sin(t*30)),
            c=t>.78?WH:t<.15?DK.clone().lerp(OR,t/.15):OR;
          for(let j=0;j<=R;j++){const a=j/R*Math.PI*2,n=fr.normals[i].clone().multiplyScalar(Math.cos(a)).add(fr.binormals[i].clone().multiplyScalar(Math.sin(a)));
            const fluff=1+.08*Math.sin(a*3+i);pos.push(P.x+n.x*rad*fluff,P.y+n.y*rad*fluff,P.z+n.z*rad*fluff);const cc=c.clone().convertSRGBToLinear();col.push(cc.r,cc.g,cc.b);}}
        for(let i=0;i<N;i++)for(let j=0;j<R;j++){const a=i*(R+1)+j,b=a+R+1;idx.push(a,b,a+1,b,b+1,a+1);}
        const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g;};
      for(const [sp,lf,ln] of[[-1.05,.12,.95],[0,.2,1.08],[1.05,.12,.95]])items.push({g:tail(sp,lf,ln),m:M.clone()});
      const geo=mergeGeo(items);for(const it of items)it.g.dispose();const tm=new THREE.Mesh(geo,mat);tm.position.set(0,-.5,-.3);tm.scale.setScalar(.95);chest.add(tm);H.tails=tm;},
    foxears:()=>{if(!head)return;const o=std(0xf07a1e,{roughness:.7}),w=bas(0xfbf6ee),k=bas(0x2a1a14);o.color.convertSRGBToLinear();H.mats.push(o);
      for(const sd of[-1,1]){const e=put(new THREE.ConeGeometry(.17,.48,4),o,.3*sd,1.14,-.05,head);e.rotation.set(0,Math.PI/4,-.28*sd);e.scale.z=.55;
        const i=put(new THREE.ConeGeometry(.09,.26,4),w,0,-.04,.05,e);i.scale.z=.5;put(new THREE.ConeGeometry(.06,.1,4),k,0,.17,0,e);}},
    tails:c=>{if(!chest)return;const m=mt(c),tip=bas(0xff7a3a);for(let k=0;k<3;k++){const a=(k-1)*.55,g=new THREE.Group();g.position.set(0,-.55,-.28);g.rotation.set(-.9,0,a);g.scale.setScalar(1.35);chest.add(g);
      const t=put(new THREE.SphereGeometry(.16,10,8),m,0,.38,0,g);t.scale.set(1,2.8,1);put(new THREE.SphereGeometry(.1,8,6),tip,0,.82,0,g);}},
    cape:c=>{if(!chest)return;const cp=put(new THREE.PlaneGeometry(.78,1.35),new THREE.MeshStandardMaterial({color:c,side:THREE.DoubleSide,roughness:.8}),0,-.42,-.34,chest);cp.rotation.x=.18;H.mats.push(cp.material);},
    moon:c=>{if(!head)return;const full=true;   // Impératrice lunaire et Roi de Yomi : cercle complet derrière la tête
      const m=put(new THREE.TorusGeometry(.5,.06,8,full?48:32,full?Math.PI*2:Math.PI*1.3),bas(c),0,.85,-.42,head);m.rotation.z=-.9;
      for(let k=0;k<3;k++)put(new THREE.OctahedronGeometry(.05),bas(0xffffff),Math.cos(k*2.1)*.75,.9+Math.sin(k*2.1)*.5,-.45,head);},
    talisman:c=>{if(!head)return;const p=put(new THREE.BoxGeometry(.24,.38,.02),bas(0xf2e2a0),0,.36,.5,head);p.rotation.x=-.12;put(new THREE.BoxGeometry(.05,.34,.025),bas(0xc0392b),0,0,.003,p);},
    talismans:c=>{const g=new THREE.Group();g.position.y=1.25;H.root.add(g);for(let k=0;k<5;k++){const a=k/5*TAU,p=put(new THREE.BoxGeometry(.13,.22,.01),bas(0xf6f0e0),Math.cos(a)*.85,Math.sin(k*1.7)*.15,Math.sin(a)*.85,g);p.rotation.y=-a;
      put(new THREE.BoxGeometry(.035,.16,.012),bas(c),0,0,.003,p);}H.spin=g;},
    // foulard de ninja remonté sur le bas du visage (nez et bouche), noué derrière la tête
    facescarf:c=>{if(!head)return;const m=mat0(c);m.color.convertSRGBToLinear();   // même noir que la cape (sa texture est déjà en couleurs écran)
  const g=new THREE.Group();g.position.set(0,.2,.02);head.add(g);
      const b=put(new THREE.SphereGeometry(.5,20,12,0,Math.PI*2,Math.PI*.455,Math.PI*.19),m,0,0,0,g);b.scale.set(1.08,1.15,1.08);b.material.side=THREE.DoubleSide;
      put(new THREE.SphereGeometry(.07,8,6),m,0,.03,-.53,g);
      for(const sd of[-1,1]){const t=put(new THREE.BoxGeometry(.1,.32,.025),m,.06*sd,-.12,-.56,g);t.rotation.set(.35,0,.25*sd);}},
    scarf:c=>{if(!chest)return;const m=mt(c);const r=put(new THREE.TorusGeometry(.3,.08,8,20),m,0,.58,0,chest);r.rotation.x=Math.PI/2;
      for(const sd of[-1,1]){const t=put(new THREE.BoxGeometry(.12,.6,.03),m,.08*sd,.28,-.32,chest);t.rotation.set(.5,0,.15*sd);}},
    nose:c=>{if(!head)return;const n=put(new THREE.ConeGeometry(.08,.5,10),mt(0xd9341e),0,.22,.68,head);n.rotation.x=Math.PI/2+.18;},   // nez au milieu du visage, sous les yeux, pointe un peu vers le bas
    // coiffes décrites dans les skins (posés sur le visage : avant de la tête vers z ≈ 0,45)
    ell:(par,mat,x,y,z,sx,sy,sz)=>{const m=put(new THREE.SphereGeometry(.5,16,12),mat,x,y,z,par);m.scale.set(sx,sy,sz);return m;},
    eboshi:c=>{if(!head)return;const k=std(0x121218,{metalness:.1,roughness:.3});H.mats.push(k);const h=put(new THREE.CylinderGeometry(.2,.3,.55,16),k,0,.98,-.1,head);h.rotation.x=-.3;
      EMB.ell(head,k,0,1.24,-.18,.4,.2,.4);
      put(new THREE.TorusGeometry(.34,.03,6,24),mt(0xc0392b),0,.7,0,head).rotation.x=Math.PI/2;},
    plumes:c=>{if(!head)return;const r=put(new THREE.TorusGeometry(.5,.05,6,28),mt(0xffc040),0,.7,0,head);r.rotation.x=Math.PI/2;
      for(let k=0;k<7;k++){const a=(k-3)*.32,col=k%2?0xffd060:0xff6a2a,f=EMB.ell(head,bas(col),Math.sin(a)*.42,1.05-Math.abs(k-3)*.05,Math.cos(a)*.15-.1,.14,.5,.06);f.rotation.z=-a*.8;}},
    // casque en tête de dragon : long museau avec crocs au-dessus du front,
    // yeux rouges sous de grosses arcades, cornes courbées vers l'arrière, crête et collerette d'écailles
    // casque tête de corbeau (Karasu Tengu) : calotte noire luisante, grand bec crochu au-dessus du visage, yeux dorés,
    // plumes sur les joues et longue crête de plumes noir-bleu vers l'arrière
    crowhelm:c=>{if(!head)return;const hc=typeof c==='number'?c:0x0c0c12,blk=k=>{const m=new THREE.MeshMatcapMaterial({matcap:crowMatcap(),color:k===hc?0xffffff:0xc8d0ff});H.mats.push(m);return m;},   // métal noir bleuté qui brille, du même noir que la tenue
      K=blk(hc),B=blk(new THREE.Color(hc).lerp(new THREE.Color(0x3a3a46),.25).getHex()),Y=bas(0xffc23a),P=bas(0x120c08),g=new THREE.Group();head.add(g);
      const cap=put(new THREE.SphereGeometry(.6,28,16,0,TAU,0,Math.PI*.45),K,0,.55,-.01,g);cap.material.side=THREE.DoubleSide;   // posé sur le crâne, jusqu'aux sourcils
      put(new THREE.SphereGeometry(.6,28,10,Math.PI*.92,Math.PI*1.16,Math.PI*.44,Math.PI*.36),K,0,.55,-.01,g);                // côtés et arrière jusqu'à la nuque
      const nk=put(new THREE.SphereGeometry(.6,24,8,Math.PI*.78,Math.PI*1.44,Math.PI*.7,Math.PI*.3),K,0,.6,-.05,g);nk.material.side=THREE.DoubleSide;   // protège-nuque (plus de cheveux dessous)
      // bec court au-dessus du front
      const up=put(new THREE.ConeGeometry(.17,.5,4),B,0,.88,.76,g);up.rotation.x=Math.PI/2+.18;up.rotation.y=Math.PI/4;up.scale.set(1.1,1,.65);
      EMB.ell(g,K,0,.9,.5,.3,.2,.24);                                                        // front bombé
      for(const sd of[-1,1]){put(new THREE.SphereGeometry(.085,10,8),Y,.25*sd,1.0,.47,g);put(new THREE.SphereGeometry(.042,8,6),P,.27*sd,1.0,.53,g);   // yeux dorés
        const br=EMB.ell(g,K,.27*sd,1.09,.45,.2,.07,.15);br.rotation.z=.3*sd;}              // sourcils froncés
      mergeGroup(g);
      // plumes : crête vers l'arrière (plus de plumes sur les joues : on les prenait pour des cheveux)
      const vm=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});H.mats.push(vm);const items=[],M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),S=new THREE.Vector3(1,1,1);
      const add=(L,w,x,y,z,ex,ey,ez)=>items.push({g:featherGeo(L,w,hc,new THREE.Color(hc).lerp(new THREE.Color(0x2a2a36),.5).getHex()),m:M.compose(new THREE.Vector3(x,y,z),Q.setFromEuler(E.set(ex,ey,ez)),S).clone()});
      for(let k=0;k<7;k++){const a=.15+k*.24;add(.95-k*.05,.28,0,.58+Math.cos(a)*.6,-.02-Math.sin(a)*.6+.1,-.35-k*.3,0,0);}   // crête qui suit le dessus du casque
      const geo=mergeGeo(items);for(const it of items)it.g.dispose();head.add(new THREE.Mesh(geo,vm));},
    // capuche et grande cape noires de la Faucheuse : la capuche entoure la tête (ouverte devant), la cape tombe dans le dos jusqu'au sol, bas déchiré
    reaperhood:()=>{const m=std(0x0b0b0f,{roughness:.95});m.side=THREE.DoubleSide;H.mats.push(m);
      if(head){const hg=new THREE.SphereGeometry(.66,24,16,Math.PI/2+.75,TAU-1.5,0,Math.PI*.78);const ho=put(hg,m,0,.5,-.06,head);ho.scale.set(1.12,1.1,1.2);
        const tip=put(new THREE.ConeGeometry(.3,.5,12),m,0,1.05,-.42,head);tip.rotation.x=-1.0;
        const rim=put(new THREE.TorusGeometry(.6,.05,6,20,Math.PI*1.1),m,0,.55,.1,head);rim.rotation.set(0,0,-Math.PI*.05);rim.scale.set(1.15,1.2,1);}
      if(chest){const cg=new THREE.CylinderGeometry(.46,.74,1.5,24,6,true,Math.PI/2-.15,Math.PI+.3),pa=cg.attributes.position;
        for(let i=0;i<pa.count;i++){const y=pa.getY(i);if(y<-.74){const a=Math.atan2(pa.getX(i),pa.getZ(i));pa.setY(i,y+(Math.round(a*6)%2?.16:0));}}   // bas en dents de scie
        cg.computeVertexNormals();put(cg,m,0,-.3,-.04,chest);}},
    dragonhelm:c=>{if(!head)return;const gold=c=>{const m=new THREE.MeshMatcapMaterial({color:c,matcap:goldMatcap()});H.mats.push(m);return m;},   // or poli (reflets métalliques)
      G=gold(0xffffff),D=gold(0xd08a50),R=medRed(),E=R,T=mt(0xfff0c8),K=bas(0x1a0a06),g=new THREE.Group();head.add(g);
      const UP=new THREE.Vector3(0,1,0),seg=(m,ax,ay,az,bx,by,bz,r0,r1)=>{const A=new THREE.Vector3(ax,ay,az),B=new THREE.Vector3(bx,by,bz),d=B.clone().sub(A),L=d.length();
        const o=put(r1>0?new THREE.CylinderGeometry(r1,r0,L,8):new THREE.ConeGeometry(r0,L,8),m,0,0,0,g);o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(UP,d.normalize());return o;};
      const cap=put(new THREE.SphereGeometry(.62,24,14,0,TAU,0,Math.PI*.43),G,0,.58,-.02,g);cap.material.side=THREE.DoubleSide;
      put(new THREE.SphereGeometry(.62,24,10,Math.PI*.82,Math.PI*1.36,Math.PI*.42,Math.PI*.36),G,0,.58,-.02,g);
      for(let r=0;r<3;r++)for(let k=0;k<9;k++){const a=Math.PI*.62+k/8*Math.PI*.76,R0=.6-r*.05,y=.78+r*.14,rr=Math.sqrt(Math.max(.05,.62*.62-(y-.58)*(y-.58)));   // écailles
        const sc=put(new THREE.SphereGeometry(.07,6,4,0,TAU,0,Math.PI/2),D,Math.sin(a)*rr,y,Math.cos(a)*rr-.02,g);sc.lookAt(sc.position.x*3,y+.6,sc.position.z*3-.06);}
      // museau (mâchoire supérieure) qui avance au-dessus du visage
      const mz=put(new THREE.CylinderGeometry(.15,.33,.64,12),G,0,.86,.62,g);mz.rotation.x=Math.PI/2;mz.scale.set(1.2,1,.62);
      EMB.ell(g,G,0,.88,.94,.3,.2,.2);                                                       // bout du nez
      for(const sd of[-1,1]){
        EMB.ell(g,D,.08*sd,.96,.99,.08,.06,.08);put(new THREE.SphereGeometry(.028,6,5),K,.085*sd,.95,1.04,g);   // naseaux
        for(let k=0;k<5;k++){const t=k/4,z=.4+t*.5,rr=.33-.18*t,f=put(new THREE.ConeGeometry(.032,.13-t*.03,5),T,rr*1.05*sd,.86-rr*.58-.05,z,g);f.rotation.x=Math.PI;}   // crocs du haut
        put(new THREE.SphereGeometry(.075,10,8),E,.26*sd,1.0,.46,g);                        // yeux
        const br=EMB.ell(g,D,.27*sd,1.08,.46,.22,.08,.16);br.rotation.z=-.35*sd;             // arcades
        // cornes recourbées vers l'arrière
        seg(T,.24*sd,1.12,.12,.34*sd,1.36,-.22,.1,.075);seg(T,.34*sd,1.36,-.22,.4*sd,1.38,-.62,.075,0);
        seg(T,.36*sd,.95,.05,.5*sd,1.0,-.2,.05,0);
        for(let k=0;k<3;k++){const fn=put(new THREE.ConeGeometry(.05,.32-k*.05,4),R,.6*sd,.66-k*.16,-.14-k*.04,g);fn.rotation.set(-1.3,0,-.7*sd);}}   // collerette
      for(let k=0;k<5;k++){const sp=put(new THREE.ConeGeometry(.05,.22-k*.02,4),R,0,1.17-k*.09,.18-k*.2,g);sp.rotation.x=-.4-k*.25;}   // crête
      mergeGroup(g);},
    // ailes de dragon : os dorés et membrane, qui battent comme les autres ailes
    // ailes de phénix : plumes de feu en éventail (or au centre, orange puis rouge au bout), pointes qui rougeoient ; une seule pièce par aile
    phoenixcrest:()=>{if(!head)return;const vm=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});H.mats.push(vm);
      const cap=new THREE.SphereGeometry(.56,22,12,0,Math.PI*2,0,Math.PI*.5),p=cap.attributes.position,col=new Float32Array(p.count*3),A=new THREE.Color(0xff3a12),B=new THREE.Color(0xffc838);
      for(let i=0;i<p.count;i++){const c=A.clone().lerp(B,Math.pow(Math.max(0,p.getY(i))/.56,.8)).convertSRGBToLinear();col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
      cap.setAttribute('color',new THREE.BufferAttribute(col,3));const cm=put(cap,vm,0,.48,-.12,head);cm.scale.set(1.12,1,1.2);
      const nape=new THREE.SphereGeometry(.56,16,6,Math.PI*1.05,Math.PI*.9,Math.PI*.5,Math.PI*.36);   // nuque : prolonge la coiffe derrière jusqu'au chignon
      nape.setAttribute('color',new THREE.BufferAttribute(new Float32Array(nape.attributes.position.count*3).map((_,i)=>[A.clone().convertSRGBToLinear().r,A.clone().convertSRGBToLinear().g,A.clone().convertSRGBToLinear().b][i%3]),3));
      put(nape,vm,0,.48,-.12,head).scale.set(1.12,1,1.2);
      const bun=new THREE.SphereGeometry(.22,14,10),bp=bun.attributes.position,bc=new Float32Array(bp.count*3);   // chignon derrière la tête, même dégradé
      for(let i=0;i<bp.count;i++){const c=A.clone().lerp(B,Math.min(1,Math.max(0,(bp.getY(i)+.22)/.44))).convertSRGBToLinear();bc[i*3]=c.r;bc[i*3+1]=c.g;bc[i*3+2]=c.b;}
      bun.setAttribute('color',new THREE.BufferAttribute(bc,3));put(bun,vm,0,.02,-.63,head).scale.set(1.05,1.08,.8);
      const g=new THREE.Group();g.position.set(0,.9,-.2);head.add(g);const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Z=new THREE.Vector3(0,0,1),items=[];
      for(let k=0;k<9;k++){const a=(k-4)*17,L=.95-Math.abs(k-4)*.09;items.push({g:featherGeo(L,.24,0xffc838,Math.abs(k-4)>2?0xd81c10:0xff3a12),m:M.compose(new THREE.Vector3(0,0,-Math.abs(k-4)*.02),Q.setFromAxisAngle(Z,-a*Math.PI/180),new THREE.Vector3(1,1,1)).clone()});}
      const geo=mergeGeo(items);for(const it of items)it.g.dispose();g.add(new THREE.Mesh(geo,vm));
      const r=put(new THREE.TorusGeometry(.565,.05,6,28),bas(0xffc838),0,.5,-.12,head);r.rotation.x=Math.PI/2;r.scale.set(1.13,1.21,1);},
    crowwings:()=>EMB.phoenixwings(CROW_PAL),
    // karasu tengu : bec de corbeau noir et luisant, tokin (petit chapeau noir des yamabushi) sur le front
    crowbeak:()=>{if(!head)return;const k=new THREE.MeshMatcapMaterial({matcap:goldMatcap(true),color:0x3a3a46});H.mats.push(k);
      const g=new THREE.Group();g.position.set(0,.3,.46);head.add(g);
      const up=put(new THREE.ConeGeometry(.17,.62,4),k,0,0,.26,g);up.rotation.x=Math.PI/2+.28;up.rotation.y=Math.PI/4;up.scale.set(1.15,1,.75);   // bec supérieur, crochu vers le bas
      const tip=put(new THREE.ConeGeometry(.055,.16,4),k,0,-.11,.55,g);tip.rotation.x=Math.PI*.82;tip.rotation.y=Math.PI/4;                        // pointe recourbée
      const lo=put(new THREE.ConeGeometry(.11,.38,4),k,0,-.12,.18,g);lo.rotation.x=Math.PI/2+.12;lo.rotation.y=Math.PI/4;lo.scale.set(1.1,1,.55);},   // bec inférieur
    tokin:()=>{if(!head)return;const k=std(0x0e0e12,{metalness:.2,roughness:.45});H.mats.push(k);
      const t=put(new THREE.CylinderGeometry(.13,.16,.16,12),k,0,.92,.24,head);t.rotation.x=.45;
      for(let i=0;i<12;i++){const a=i/12*Math.PI*2,r=put(new THREE.BoxGeometry(.02,.17,.02),k,Math.cos(a)*.155,0,Math.sin(a)*.155,t);}   // plis du tokin
      const cord=bas(0xd9341e);for(const sd of[-1,1]){const c=put(new THREE.TorusGeometry(.42,.014,5,20,1.1),cord,0,.62,.05,head);c.rotation.set(Math.PI/2,0,sd>0?-.25:Math.PI-.85);}},
    // yuigesa : pompons des moines des montagnes sur la poitrine (2 colonnes de 3)
    yuigesa:c=>{if(!chest)return;const m=bas(c||0xf2f0ea),cr=bas(0xd9341e);
      for(const sd of[-1,1]){put(new THREE.CylinderGeometry(.012,.012,.5,5),cr,.15*sd,-.12,.36,chest);
        for(let k=0;k<3;k++){const b=put(new THREE.IcosahedronGeometry(.075,1),m,.15*sd,.08-k*.2,.4,chest);b.scale.z=.8;}}},
    phoenixwings:pal=>{if(!chest)return;const P=pal&&typeof pal==='object'?pal:PHX_PAL;const mat=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});H.mats.push(mat);
      const C0=new THREE.Color(),C1=new THREE.Color(),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Z=new THREE.Vector3(0,0,1),S=new THREE.Vector3(1,1,1);
      const feather=featherGeo;
      const place=(g,x,y,z,deg)=>({g,m:M.compose(new THREE.Vector3(x,y,z),Q.setFromAxisAngle(Z,(deg-90)*Math.PI/180),S).clone()});
      for(const sd of[-1,1]){const grp=new THREE.Group();grp.position.set(.16*sd,.18,-.4);grp.rotation.set(-.12,.42*sd,0);grp.scale.set(1.3*sd,1.3,1.3);chest.add(grp);
        const W=[.58,.52],items=[],tips=[];
        for(let k=0;k<8;k++){const a=82-k*11,L=1.3-k*.06;items.push(place(feather(L,P.w,P.big[0],k>4?P.big[2]:P.big[1]),W[0],W[1],0,a));
          tips.push([W[0]+Math.cos(a*Math.PI/180)*L,W[1]+Math.sin(a*Math.PI/180)*L]);}                                  // grandes plumes
        for(let k=0;k<6;k++){const t=.15+k*.16;items.push(place(feather(.85+k*.03,P.w,P.arm[0],P.arm[1]),W[0]*t,W[1]*t,.012,-58+k*9));}   // plumes du bras
        for(let k=0;k<6;k++){const t=.1+k*.17;items.push(place(feather(.42,.16,P.sm[0],P.sm[1]),W[0]*t,W[1]*t,.024,-25+k*12));}       // petites plumes dorées
        const geo=mergeGeo(items);for(const it of items)it.g.dispose();grp.add(new THREE.Mesh(geo,mat));
        if(P.glow)for(const [x,y] of tips.slice(0,6)){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:P.glow,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.85}));
          sp.position.set(x,y,.03);sp.scale.setScalar(.42);grp.add(sp);}
        H.wings.push([grp,sd,grp.rotation.y]);}},
    // ailes de nécromancien : squelette d'os (bras, articulations, longues phalanges), voile d'ombre déchiré et âmes vertes au bout des doigts
    bonewings:c=>{if(!chest)return;const soul=typeof c==='number'?c:0x5dff7a;
      const bone=std(0xe6dcc2,{roughness:.55,metalness:.05});bone.color.convertSRGBToLinear();H.mats.push(bone);
      const mem=new THREE.MeshBasicMaterial({color:0x140a1e,transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false});mem.color.convertSRGBToLinear();H.mats.push(mem);
      const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),V=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0),cyl=new THREE.CylinderGeometry(.022,.03,1,6),ball=new THREE.SphereGeometry(.05,8,6);
      for(const sd of[-1,1]){const g=new THREE.Group();g.position.set(.18*sd,.15,-.42);g.rotation.set(-.1,.45*sd,0);g.scale.setScalar(1.3);chest.add(g);
        const P=(x,y)=>new THREE.Vector2(x*sd,y),el=P(.42,.62),wr=P(.78,.82),tips=[P(1.3,1.15),P(1.55,.6),P(1.45,.0),P(1.1,-.45),P(.6,-.5)];
        // voile déchiré : entre chaque doigt, un bord en dents de scie qui remonte vers le poignet
        const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(el.x,el.y);sh.lineTo(wr.x,wr.y);let prev=tips[0];sh.lineTo(prev.x,prev.y);
        for(let i=1;i<tips.length;i++){const t=tips[i];for(let k=1;k<=4;k++){const f=k/5,x=prev.x+(t.x-prev.x)*f,y=prev.y+(t.y-prev.y)*f,inw=(k%2?.55:.2)*(1.2-Math.abs(f-.5));
            sh.lineTo(x+(wr.x-x)*inw,y+(wr.y-y)*inw);}sh.lineTo(t.x,t.y);prev=t;}
        sh.lineTo(.15*sd,-.2);sh.lineTo(0,0);g.add(new THREE.Mesh(new THREE.ShapeGeometry(sh,4),mem));
        const seg=(a,b,r)=>{const A=new THREE.Vector3(a.x,a.y,.012),B=new THREE.Vector3(b.x,b.y,.012),d=B.clone().sub(A),L=d.length();Q.setFromUnitVectors(UP,d.normalize());return {g:cyl,m:M.compose(A.clone().lerp(B,.5),Q,V.set(r,L,r)).clone()};};
        const jt=(p,r)=>({g:ball,m:M.compose(V.set(p.x,p.y,.012).clone(),Q.identity(),new THREE.Vector3(r,r,r)).clone()});
        const bs=[seg(new THREE.Vector2(0,0),el,1.5),seg(el,wr,1.3),jt(el,1.1),jt(wr,1)];
        for(const t of tips){const mid=new THREE.Vector2(wr.x+(t.x-wr.x)*.55,wr.y+(t.y-wr.y)*.55);bs.push(seg(wr,mid,.8),seg(mid,t,.6),jt(mid,.6));}   // phalanges en 2 os
        g.add(new THREE.Mesh(mergeGeo(bs),bone));
        put(new THREE.ConeGeometry(.04,.2,6),bone,wr.x,wr.y+.12,.012,g);                       // griffe du pouce
        for(const t of tips.slice(0,4)){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:soul,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.9}));
          sp.position.set(t.x,t.y,.03);sp.scale.setScalar(.36);g.add(sp);}                     // âmes vertes au bout des doigts
        H.wings.push([g,sd,g.rotation.y]);}},
    dragonwings:c=>{if(!chest)return;const o=typeof c==='object'?c:{m:c,b:0xf0c040};const mem=o.m==='med'?medRed(true):std(o.m,{metalness:.1,roughness:.6,side:THREE.DoubleSide});H.mats.push(mem);mem.side=THREE.DoubleSide;
      const bone=o.b==='gold'?(()=>{const m=new THREE.MeshMatcapMaterial({matcap:goldMatcap()});H.mats.push(m);return m;})():mt(o.b),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),V=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0),cyl=new THREE.CylinderGeometry(.025,.035,1,6);
      for(const sd of[-1,1]){const g=new THREE.Group();g.position.set(.18*sd,.15,-.42);g.rotation.set(-.1,.45*sd,0);g.scale.setScalar(1.3);chest.add(g);
        const P=(x,y)=>new THREE.Vector2(x*sd,y),el=P(.5,.5),tips=[P(1.25,.95),P(1.45,.45),P(1.3,-.05),P(.95,-.35),P(.45,-.3)];
        const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(el.x,el.y);
        let prev=tips[0];sh.lineTo(prev.x,prev.y);
        for(let i=1;i<tips.length;i++){const t=tips[i],mx=(prev.x+t.x)/2,my=(prev.y+t.y)/2,cx=(mx+el.x*.35)/1.35,cy=(my+el.y*.35)/1.35;sh.quadraticCurveTo(cx,cy,t.x,t.y);prev=t;}   // bords festonnés entre les doigts
        sh.lineTo(0,-.05);sh.lineTo(0,0);
        const mg=new THREE.ShapeGeometry(sh,6);g.add(new THREE.Mesh(mg,mem));
        const seg=(a,b,r)=>{const A=new THREE.Vector3(a.x,a.y,.01),B=new THREE.Vector3(b.x,b.y,.01),d=B.clone().sub(A),L=d.length();
          Q.setFromUnitVectors(UP,d.normalize());return {g:cyl,m:M.compose(A.clone().lerp(B,.5),Q,V.set(r,L,r)).clone()};};
        const bs=[seg(new THREE.Vector2(0,0),el,1.4)];for(const t of tips)bs.push(seg(el,t,1));
        g.add(new THREE.Mesh(mergeGeo(bs),bone));
        const cl=put(new THREE.ConeGeometry(.04,.16,6),bone,el.x,el.y+.08,.01,g);
        H.wings.push([g,sd,g.rotation.y]);}
      cyl.dispose();},
    dragonheads:c=>{if(!chest)return;const G=mt(0xf0c040),E=bas(0xff3a10);
      for(const sd of[-1,1]){const g=new THREE.Group();g.position.set(.62*sd,.62,.08);g.scale.setScalar(1.25);chest.add(g);
        EMB.ell(g,G,0,0,.05,.3,.24,.36);const sn=put(new THREE.ConeGeometry(.1,.26,8),G,0,-.02,.28,g);sn.rotation.x=Math.PI/2;
        for(const s2 of[-1,1]){put(new THREE.SphereGeometry(.035,8,6),E,.08*s2,.06,.18,g);const h=put(new THREE.ConeGeometry(.03,.22,6),mt(0xfff0c0),.08*s2,.16,-.05,g);h.rotation.x=-.7;}}},
    // couronne de jade : bandeau doré à pointes, pierres de jade lumineuses
    jadecrown:c=>{if(!head)return;const G=mt(0xe8c860),J=bas(0x7dffc4),cr=new THREE.Group();cr.position.y=.98;head.add(cr);
      put(new THREE.CylinderGeometry(.4,.37,.13,20,1,true),G,0,0,0,cr).material.side=THREE.DoubleSide;
      for(let k=0;k<7;k++){const a=k/7*TAU,big=k%2===0;put(new THREE.ConeGeometry(big?.07:.05,big?.26:.17,5),G,Math.sin(a)*.38,.14+(big?.05:0),Math.cos(a)*.38,cr);
        if(big)put(new THREE.OctahedronGeometry(.055),J,Math.sin(a)*.405,.02,Math.cos(a)*.405,cr);}},
    // armure de samouraï : kabuto (bol, visière, couvre-nuque à lamelles, rabats, cimier), épaulières sode, jupe kusazuri et ceinture
    yoroi:o=>{const lac=c=>{const m=std(c,{metalness:.25,roughness:.38});H.mats.push(m);return m;},P=lac(o.p),L=lac(o.l),Gd=mt(0xe8c050),
      bx=(g,m,w,h,d,x,y,z,rx,ry,rz)=>{const b=put(new THREE.BoxGeometry(w,h,d),m,x,y,z,g);b.rotation.order='YXZ';b.rotation.set(rx||0,ry||0,rz||0);return b;};
      if(head){const g=new THREE.Group();head.add(g);
        const bowl=put(new THREE.SphereGeometry(.63,24,12,0,TAU,0,Math.PI*.45),P,0,.6,0,g);bowl.material.side=THREE.DoubleSide;
        for(let k=0;k<8;k++){const a=k/8*TAU,r=put(new THREE.TorusGeometry(.63,.012,4,20,Math.PI*.45),Gd,0,.6,0,g);r.rotation.set(0,a,Math.PI/2);}   // nervures du bol
        put(new THREE.CylinderGeometry(.72,.72,.035,20,1,false,-Math.PI*.42,Math.PI*.84),P,0,.74,0,g);                              // visière
        for(let i=0;i<3;i++){const y=.66-i*.15,r0=.64+i*.06;
          put(new THREE.CylinderGeometry(r0,r0+.07,.15,22,1,true,Math.PI*.32,Math.PI*1.36),P,0,y,-.02,g).material.side=THREE.DoubleSide;   // couvre-nuque
          put(new THREE.CylinderGeometry(r0+.075,r0+.075,.028,22,1,true,Math.PI*.32,Math.PI*1.36),L,0,y-.075,-.02,g).material.side=THREE.DoubleSide;}
        for(const sd of[-1,1])bx(g,P,.05,.26,.26,.62*sd,.64,.34,0,.7*sd,0);                                                          // rabats fukigaeshi
        put(new THREE.SphereGeometry(.06,10,8),Gd,0,.8,.66,g);                                                                       // attache du cimier
        if(o.crest==='kuwagata')for(const sd of[-1,1])bx(g,Gd,.07,.62,.025,.16*sd,1.08,.64,-.15,0,-.38*sd);
        if(o.crest==='moon'){const m=put(new THREE.TorusGeometry(.34,.05,6,28,Math.PI),Gd,0,1.13,.64,g);m.rotation.z=Math.PI;}
        if(o.crest==='kirin'){for(const sd of[-1,1]){const h=put(new THREE.ConeGeometry(.06,.5,6),Gd,.12*sd,1.02,.5,g);h.rotation.set(-.6,0,-.25*sd);
            const h2=put(new THREE.ConeGeometry(.035,.2,5),Gd,.17*sd,1.06,.42,g);h2.rotation.set(-.2,0,-.9*sd);}
          put(new THREE.OctahedronGeometry(.07),bas(0x7fe0ff),0,.84,.69,g);}
        if(o.crest==='oni')for(const sd of[-1,1]){const h=put(new THREE.ConeGeometry(.1,.62,8),L,.42*sd,1.06,.2,g);h.rotation.set(-.25,0,-.6*sd);
          put(new THREE.ConeGeometry(.06,.16,6),Gd,.62*sd,1.32,.12,g).rotation.set(-.25,0,-.6*sd);}
        mergeGroup(g);}
      if(chest){const g=new THREE.Group();chest.add(g);
        for(const sd of[-1,1])for(let k=0;k<3;k++){const x=(.47+k*.025)*sd,y=.24-k*.13;
          bx(g,P,.05,.12,.34,x,y,0,0,0,.2*sd);bx(g,L,.055,.022,.35,x+.005*sd,y-.065,0,0,0,.2*sd);}                                    // épaulières sode
        for(let k=0;k<3;k++)bx(g,L,.5-k*.04,.025,.03,0,-.02-k*.11,.37);                                                             // laçage du plastron
        mergeGroup(g);}
      const hp=bone('hips');if(hp){const g=new THREE.Group();hp.add(g);
        put(new THREE.CylinderGeometry(.43,.43,.08,22,1,true),L,0,.2,0,g).material.side=THREE.DoubleSide;                          // ceinture
        for(const a of[-2.6,-1.55,-.5,.5,1.55,2.6])for(let k=0;k<3;k++){const R=.44+k*.03,sx=Math.sin(a),cz=Math.cos(a);
          bx(g,P,.3,.12,.04,sx*R,.1-k*.13,cz*R,.18,a,0);bx(g,L,.31,.022,.045,sx*(R+.012),.04-k*.13,cz*(R+.012),.18,a,0);}           // jupe kusazuri
        mergeGroup(g);}},
    // plumet de chevalier : crinière rouge sur le haut du casque, qui retombe dans le dos
    plume:c=>{if(!head)return;const g=new THREE.Group();head.add(g);const P=mat0(0xc0201a),Gd=mt(0xe8c050);
      put(new THREE.CylinderGeometry(.07,.09,.12,10),Gd,0,1.3,.12,g);
      for(let k=0;k<8;k++){const a=.35-k*.22,y=.62+.74*Math.cos(a),z=.74*Math.sin(a)-.04,e=EMB.ell(g,P,0,y,z,.14,.34-k*.015,.2);e.lookAt(0,y+(y-.62)*3,z+z*3);e.rotateX(Math.PI/2);}
      mergeGroup(g);},
    kabuto:c=>{if(!head)return;const k=put(new THREE.TorusGeometry(.34,.05,6,24,Math.PI),mt(0xe8c050),0,.95,.42,head);k.rotation.set(.2,0,0);
      put(new THREE.SphereGeometry(.07,10,8),bas(c),0,.82,.5,head);},
    petals:c=>{const g=new THREE.Group();g.position.y=1.1;H.root.add(g);const m=bas(c);for(let k=0;k<8;k++){const a=k/8*TAU,p=put(new THREE.CircleGeometry(.08,6),m,Math.cos(a)*(.7+k%2*.25),Math.sin(k*2.3)*.4,Math.sin(a)*(.7+k%2*.25),g);p.rotation.set(k,k*.7,0);p.material.side=THREE.DoubleSide;}H.spin=g;},
    crown:()=>{if(!head)return;const hat=V.m==='mage',R=hat?.34:.24,cr=new THREE.Group();cr.position.y=hat?1.18:1.12;head.add(cr);   // au-dessus du bord du chapeau pour les mages
      put(new THREE.CylinderGeometry(R,R*.92,.09,16,1,true),mt(0xd9a93c),0,0,0,cr);
      for(let k=0;k<5;k++){const a=k/5*TAU;put(new THREE.ConeGeometry(.045,.16,5),mt(0xd9a93c),Math.cos(a)*R*.92,.1,Math.sin(a)*R*.92,cr);}}};
  H.spin=null;H.glow=null;H.wings=[];
  for(const [k,c] of V.emb||[])EMB[k](c);                                 // emblème propre à la classe (cimier du Samouraï…)
  if(t>=1)for(const n of['lowerarml','lowerarmr']){const b=bone(n);if(b){const r=put(new THREE.TorusGeometry(.1,.03,6,18),mt(0xd9a93c),0,.12,0,b);r.rotation.x=Math.PI/2;}}
  // Katana : poignée tressée, garde ronde (tsuba), lame fine et légèrement courbe ; posé à la place de l'épée du modèle (même main, même sens)
  const katana=(ref,K)=>{const g=new THREE.Group();g.position.copy(ref.position);g.quaternion.copy(ref.quaternion);g.scale.copy(ref.scale);ref.parent.add(g);
    const L=K.L,w=.15,c=.16,N=12,cx=t=>-c*t*t,sh=new THREE.Shape();sh.moveTo(-w/2,0);
    for(let i=1;i<=N;i++){const t=i/N*.93;sh.lineTo(-w/2+cx(t),t*L);}sh.lineTo(-w/2+cx(1)+w*.15,L);
    for(let i=N;i>=0;i--){const t=i/N*.93;sh.lineTo(-w/2+w*(1-.35*t)+cx(t),t*L);}
    const bg=new THREE.ExtrudeGeometry(sh,{depth:.022,bevelEnabled:false});bg.translate(0,.06,-.011);
    const bm=K.lum?bas(K.lum):(()=>{const m=std(K.blade||0xe4eaf2,{metalness:.85,roughness:.22});H.mats.push(m);return m;})();
    put(bg,bm,0,0,0,g);
    put(new THREE.CylinderGeometry(.042,.046,.44,8),mat0(0x17120f),0,-.2,0,g);                       // poignée tressée
    for(let k=0;k<4;k++)put(new THREE.OctahedronGeometry(.035),mt(0xd9c9a0),0,-.06-k*.1,.03,g);       // losanges du tressage
    put(new THREE.SphereGeometry(.05,10,8),mt(K.tsuba),0,-.43,0,g);                                    // pommeau
    put(new THREE.CylinderGeometry(.13,.13,.035,18),mt(K.tsuba),0,.02,0,g);                            // tsuba
    put(new THREE.BoxGeometry(.07,.06,.04),mt(0xe8c860),0,.07,0,g);                                    // habaki
    if(K.glow)for(const t of[.3,.55,.8]){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:K.glow,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.75}));
      sp.position.set(cx(t)*.6,.06+t*L,0);sp.scale.setScalar(.75);g.add(sp);}};
  // Faux : long manche noir et grande lame courbe d'acier, à la place du bâton (même main)
  // couleurs : manche = tissu sombre du skin, bagues = ornements, lame = acier teinté de la couleur d'effet, lueur = couleur d'effet
  const scythe=ref=>{const g=new THREE.Group();g.position.copy(ref.position);g.quaternion.copy(ref.quaternion);g.scale.copy(ref.scale);ref.parent.add(g);
    const cc=(col&&col.cloth)||0x1e3a22,tc=(col&&col.trim)||fx,dk=new THREE.Color(cc).multiplyScalar(.55).getHex(),
      bl=new THREE.Color(0xc8ccd6).lerp(new THREE.Color(fx),.28).getHex();
    put(new THREE.CylinderGeometry(.035,.045,2.3,8),mat0(dk),0,.2,0,g);                                           // manche
    for(const y of[-.25,.35])put(new THREE.TorusGeometry(.05,.018,6,12),mt(tc),0,y,0,g).rotation.x=Math.PI/2;      // poignées
    put(new THREE.CylinderGeometry(.06,.06,.16,8),mt(tc),0,1.3,0,g);                                             // collier de la lame
    const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(-.55,.42,-1.15,.05);sh.quadraticCurveTo(-.6,.22,0,-.16);sh.closePath();   // lame en croissant
    const bg=new THREE.ExtrudeGeometry(sh,{depth:.025,bevelEnabled:false});bg.translate(0,0,-.0125);
    const bm=std(bl,{metalness:.85,roughness:.25});H.mats.push(bm);put(bg,bm,0,1.3,0,g);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:fx,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.5}));sp.position.set(-.55,1.48,0);sp.scale.setScalar(.7);g.add(sp);};
  const SM=S?SKIN_MOD[look.skinId]:BASE_MOD[cls];
  if(SM)obj.traverse(o=>{if(!o.isMesh)return;if(SM.hide&&SM.hide.includes(o.name))o.visible=false;
    const tc=SM.tint&&SM.tint[o.name];if(tc){o.material=tc[1]?bas(tc[0]):mt(tc[0]);}
    const L=SM.len&&SM.len[o.name];if(L)o.scale.y*=L;
    // or poli comme le casque : tout en or (armes) ou reflets métalliques sur les couleurs de l'armure
    if((SM.gold&&SM.gold.includes(o.name))||(SM.shine&&SM.shine.includes(o.name))){const sh=SM.shine&&SM.shine.includes(o.name),
      m=new THREE.MeshMatcapMaterial({matcap:goldMatcap(sh),map:sh?o.material.map:null,skinning:!!o.isSkinnedMesh});H.mats.push(m);o.material=m;}
    const K=SM.katana;if(K&&o.name===K.on&&o.parent){o.visible=false;katana(o,K);}
    if(SM.bald===o.name&&o.userData.map0)o.geometry=baldGeo(o.geometry,o.userData.map0);   // crâne nu sous le casque
    const gc=SM.glow&&SM.glow[o.name];if(gc){o.geometry.computeBoundingBox();const bb=o.geometry.boundingBox,sz=bb.getSize(new THREE.Vector3()),   // lame lumineuse : halos le long de la lame
      ax=sz.x>sz.y?(sz.x>sz.z?'x':'z'):(sz.y>sz.z?'y':'z');
      for(const t of[.35,.6,.85]){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:gc,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.8}));
        bb.getCenter(sp.position);sp.position[ax]=bb.min[ax]+sz[ax]*t;sp.scale.setScalar(sz[ax]*.62);o.add(sp);}}});
  if(cls==='necro'){const st=obj.getObjectByName('2H_Staff');if(st&&st.parent&&!st.userData.faux){st.userData.faux=1;st.visible=false;scythe(st);}}   // tous les nécromanciens ont une faux
  if(!S)for(const [n,c] of BASE_EMB[cls]||[])EMB[n](c);                    // tenue de base (armure du Samouraï)
  const WG=look.wing&&WING_EMB[look.wing],WN=['wings','dragonwings','phoenixwings','crowwings','bonewings'];
  if(S)for(const k of SKIN_EMB[look.skinId]||[]){const [n,c]=Array.isArray(k)?k:[k,fx];if(WG&&WN.includes(n))continue;if(EMB[n])EMB[n](c);}   // les ailes choisies remplacent celles du skin
  else if(sp&&VOIE_EMB[sp])EMB[VOIE_EMB[sp]](fx);
  if(WG&&EMB[WG[0]])EMB[WG[0]](WG[1]);   // ailes d'arène, sur tous les héros et tous les skins
  if(t>=3&&(sp||S)){if(!H.glow)EMB.glow(fx);if(!H.spin)EMB.orbit(fx);}
  if(t>=4)EMB.crown();
  H.specCol=(sp||S&&S.fx)?fx:null;H.specRate=t>=4?.3:t>=3?.2:.08;}

/* Joue une animation avec un court fondu. « once » : jouée une fois, accélérée pour durer « dur » secondes. */
function playClip(A,k,fade,once,dur){const a=A.acts[k];if(!a)return;
  if(A.k===k&&!once)return;
  a.reset();a.setEffectiveWeight(1);
  if(once){a.setLoop(THREE.LoopOnce,1);a.clampWhenFinished=true;a.timeScale=dur?Math.min(3.2,Math.max(.6,a.getClip().duration/dur)):1;}
  else{a.setLoop(THREE.LoopRepeat,Infinity);a.timeScale=1;}
  a.play();
  if(A.cur&&A.cur!==a){if(fade>0)A.cur.crossFadeTo(a,fade,false);else A.cur.stop();}
  A.cur=a;A.k=k;}
/* Choisit l'animation d'après l'état du personnage (appelé à chaque image par updEnt). */
function heroAnimate(e,dt){const A=e.h.anim;
  if(e.h.myth){const on=!e.dead&&!(e.invis>0);e.h.myth.visible=on;if(e.h.mythR){e.h.mythR.visible=on;e.h.mythR.rotation.z+=dt*.7;}if(on){e.h.myth.material.opacity=.62+.22*Math.sin(performance.now()/330);
    if(Math.random()<dt*9)spawnP(new V3(e.pos.x+rnd(.55),.15,e.pos.z+rnd(.55)),Math.random()<.3?0xffd75a:0xff4d6a,new V3(rnd(.25),1.2+Math.random(),rnd(.25)),.9,.2);}}   // aura mythique
  if(A.hold>0&&!e.dead){A.hold-=dt;A.mixer.update(dt);return;}   // le squelette sort de terre
  if(e.dead){if(!A.dead){A.dead=true;playClip(A,'death',.1,true,.8);}}
  else{
    if(A.dead){A.dead=false;A.mixer.stopAllAction();A.cur=null;A.k=null;playClip(A,'idle',0);}
    const fresh=e.animT>0&&e.animT>A.lastT+1e-3;                        // nouvelle attaque (même si c'est la même que la précédente)
    if(e.animT>0&&A.acts[e.animType]){if(fresh||A.k!==e.animType)playClip(A,e.animType,.06,e.animType!=='whirl',e.animD);}
    else if(e.stun>0)playClip(A,'stun',.1);
    else{const sp=e.vel.length();
      if(sp>.6){playClip(A,'run',.15);A.acts.run.timeScale=Math.min(1.6,Math.max(.7,sp/6));}
      else playClip(A,'idle',.2);}}
  A.lastT=e.animT;A.mixer.update(dt);}
/* Quand un modèle arrive, on refait les portraits du menu qui l'utilisent. */
function modelLoaded(key){if(typeof PCACHE!=='undefined'){for(const c in HERO_MODEL)if(HERO_MODEL[c].m===key)for(const k in PCACHE)if(k.startsWith(c+'|'))delete PCACHE[k];
  if(typeof renderPortraits==='function'&&typeof save!=='undefined')try{renderPortraits();if(typeof renderCards==='function'&&$('#tree'))renderCards();}catch(err){}}}
for(const k in MODELS)if(!MODELS[k].mon)loadModel(k);   // on commence les téléchargements dès le démarrage

/* Paliers d'apparence. Niv. 15 et 30 demandent d'avoir choisi une voie (sinon on reste au palier précédent). */
const RANKS=['Novice','Aguerri','Vétéran','Champion','Légende'],TIER_L=[1,10,15,30,40],
  UNLOCK=['Tenue de base','Brassards dorés','Couleurs et emblème de la voie','Arme lumineuse et orbes de la voie','Couronne de légende'];
const tierOf=(lvl,spec)=>{const t=lvl>=40?4:lvl>=30?3:lvl>=15?2:lvl>=10?1:0;return t>=2&&!spec?1:t;};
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
  samourai:{cls:'guerrier',n:'Chevalier écarlate',r:1,price:500,d:"Armure d'acier, plumet et cape écarlates, épée et bouclier",cloth:0xa3201b,met:0xc8ccd6,trim:0xd9a93c,metS:.6},
  jade:{cls:'guerrier',n:'Général de jade',r:2,price:900,d:'Armure de jade, lame de jade lumineuse, couronne et longue cape',cloth:0x1f6b4f,met:0x3fbf8f,trim:0xe8c860,fx:0x5fe0a0},
  dragon:{cls:'guerrier',n:"Dragon d'or",r:3,price:1500,d:"Armure d'or brillante, casque tête de dragon, ailes rouge et or, cape rouge",cloth:0x8a1010,met:0xf0c040,trim:0xff6a2a,fx:0xffa030},
  onmyoji:{cls:'mage',n:'Onmyōji',r:1,price:500,d:'Robe blanche, haut chapeau noir, talismans de papier en orbite',cloth:0xf4f1ea,met:0x1a1a22,trim:0xc0392b},
  lune:{cls:'mage',n:'Impératrice lunaire',r:2,price:900,d:"Robe et chapeau bleu nuit, cercle de lune derrière la tête, orbes d'argent en orbite",cloth:0x3a4f8a,met:0xdfe8ff,trim:0xbfd4ff,fx:0xcfe0ff,orb:0xe8f0ff},
  phenix:{cls:'mage',n:'Sage du phénix',r:3,price:1500,d:'Robe rouge, ailes de phénix en plumes de feu, coiffe et couronne de plumes de feu, orbe solaire',cloth:0xb32a12,met:0xffc040,trim:0xffe08a,fx:0xff7a2a,orb:0xffb040},
  kitsune:{cls:'archer',n:'Kitsune',r:1,price:500,d:'Oreilles et trois queues de renard orange au bout blanc, cheveux roux, tenue blanche et rouge',hairK:0xe8762a,cloth:0xf2ece4,met:0xc0392b,trim:0xc0392b},
  ombre:{cls:'archer',n:"Chasseur de l'ombre",r:2,price:900,d:'Tenue ninja noire, bandana noir sur le visage, arc et particules violets',cloth:0x15131c,met:0x6a3aa8,trim:0x9a5aff,fx:0x9a5aff},
  spectre:{cls:'assassin',n:'Spectre pâle',r:1,price:500,d:'Tenue blanche de fantôme, foulard flottant, lueurs bleutées en orbite',cloth:0xe8eef6,met:0x7a8ca8,trim:0x9fe6ff,fx:0x9fe6ff},
  oni:{cls:'assassin',n:'Oni écarlate',r:2,price:900,d:'Tenue rouge sang, cornes de démon et pointes noires',cloth:0x9a1414,met:0x1a1012,trim:0xffb02a,fx:0xff4a2a},
  sakura:{cls:'assassin',n:'Lame de sakura',r:3,price:1500,d:"Capuche rose, diadème et dagues d'or, cape, pétales de cerisier qui tourbillonnent",cloth:0xf08ab0,met:0xf0c040,trim:0xffe08a,fx:0xffb0d0},
  shogun:{cls:'ronin',n:"Shogun d'acier",r:1,price:500,d:"Armure de samouraï bleu nuit à lacets d'argent, kabuto au croissant d'or, katana",cloth:0x1c2a4a,met:0xb8c4d8,trim:0xe8c050,metS:.4},
  kirin:{cls:'ronin',n:'Kirin céleste',r:2,price:900,d:"Armure de samouraï blanche et or, kabuto à cornes de kirin, lame lumineuse",cloth:0xf2efe6,met:0xf6f3ec,metS:.35,trim:0xe8c050,fx:0x7fe0ff},
  akuma:{cls:'ronin',n:'Akuma',r:3,price:1500,d:'Armure de samouraï noire et rouge, kabuto à cornes de démon, ailes de démon',cloth:0x16101a,met:0x9a1010,trim:0xff4a1a,fx:0xff5a1a},
  faucheuse:{cls:'necro',n:'Faucheuse',r:1,price:500,d:"Grande cape noire à capuche qui couvre la tête et le dos, faux à lame d'acier, lueur pâle",cloth:0x1a1a20,met:0x26262e,trim:0xe8e2d0,fx:0xe8e2d0,metS:.3},
  jiangshi:{cls:'necro',n:'Jiangshi',r:2,price:900,d:"Robe de mandarin bleue, chapeau à bandeau d'or",cloth:0x203a6a,met:0x2a1a1a,trim:0xe8c050,fx:0xf2e2a0},
  yomi:{cls:'necro',n:'Roi de Yomi',r:3,price:1500,d:"Robe violette, chapeau noir, cercle spectral vert, âmes vertes en orbite, ailes d'os au voile d'ombre déchiré",cloth:0x4a1a6a,met:0x2a2030,trim:0x5dff7a,fx:0x5dff7a},
  tengu:{cls:'archer',n:'Karasu Tengu',r:3,price:1500,d:"Tenue noire, tête de corbeau du même noir que les cheveux, ailes de corbeau, arc d'or",hairK:0x0c0c12,cloth:0x1a1a24,met:0xf0c040,trim:0xd9341e,fx:0xffd060}};
function dressSkin(H,id,P){const S=SKINS[id],{rig}=H,bas=c=>new THREE.MeshBasicMaterial({color:c}),fxm=bas(S.fx||S.trim);
  P.cl.color.setHex(S.cloth);P.met.color.setHex(S.met);P.trim.color.setHex(S.trim);if(H.orb&&S.orb)H.orb.material.color.setHex(S.orb);if(H.cape)H.cape.material.color.setHex(darker(S.cloth));
  const helm=(c,ry=.26)=>add(new THREE.SphereGeometry(ry,18,12,0,TAU,0,Math.PI*.55),P.mk(c,{metalness:.6,roughness:.35}),0,2.12,-.01,rig);
  const wing=(m,w,h)=>{for(const sd of[-1,1]){const g=new THREE.Group();g.position.set(.16*sd,1.72,-.3);g.rotation.set(-.25,-.35*sd,.55*sd);rig.add(g);
    const a=add(new THREE.ConeGeometry(h*.5,w,3),m,.45*sd,0,0,g);a.rotation.z=-Math.PI/2*sd;a.scale.z=.12;}};
  switch(id){
    case 'samourai':{helm(0xc8ccd6);const pl=add(new THREE.BoxGeometry(.06,.16,.4),P.mk(0xc0201a),0,2.42,-.04,rig);pl.rotation.x=.3;break;}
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
    case 'lune':{const m=add(new THREE.TorusGeometry(.34,.04,8,40,Math.PI*2),fxm,0,2.2,-.24,rig);m.rotation.z=-Math.PI*.12;
      add(new THREE.ConeGeometry(.03,.14,5),fxm,0,2.36,.1,rig);break;}
    case 'phenix':{wing(bas(0xff7a2a),1.1,.7);for(let k=0;k<5;k++){const f=add(new THREE.ConeGeometry(.03,.26,5),bas(k%2?0xffd060:0xff5a2a),(k-2)*.07,2.38,-.05,rig);f.rotation.z=(k-2)*.25;}break;}
    case 'kitsune':{
      for(const sd of[-1,1]){const e=add(new THREE.ConeGeometry(.07,.2,4),P.mk(0xfaf6f0),.12*sd,2.36,0,rig);e.rotation.z=-.25*sd;add(new THREE.BoxGeometry(.06,.015,.01),bas(0xc0392b),.07*sd,2.15,.2,rig);}
      for(let k=-1;k<=1;k++){const g=new THREE.Group();g.position.set(0,.95,-.2);g.rotation.set(-.9,0,k*.5);rig.add(g);add(new THREE.ConeGeometry(.11,.7,10),P.mk(0xf2a24a),0,.35,0,g);add(new THREE.ConeGeometry(.06,.18,8),P.mk(0xfaf6f0),0,.72,0,g);}break;}
    case 'ombre':{if(P.bw)for(const ch of P.bw.children)ch.material=fxm;
      for(const sh of P.shs){const sp=add(new THREE.ConeGeometry(.04,.18,5),P.met,0,.12,0,sh);}break;}
    case 'tengu':{wing(P.mk(0x111118),1.15,.75);if(P.bw&&P.bw.children[0])P.bw.children[0].material=gold;break;}}   // un seul nez : celui posé sur le visage du vrai modèle
  if(S.fx&&H.specCol==null){H.specCol=S.fx;H.specRate=.12;}}
const MON={imp:{n:'Squelette',hp:70,speed:6,dmg:9,range:1.6,cd:1.1,scale:.8,col:0x6a2a8a},
  brute:{n:'Squelette guerrier',hp:180,speed:4.3,dmg:17,range:2,cd:1.6,scale:1.25,col:0x8a3a2a},
  boss:{n:'Roi squelette',hp:1300,speed:4,dmg:24,range:2.6,cd:1.5,scale:2.1,col:0x3a1a4a}};
function makeMonster(kind){if(MON[kind]&&MON[kind].beast&&typeof BEAST!=='undefined'&&BEAST[MON[kind].beast])return makeBeast(kind);const M=MON[kind],root=new THREE.Group(),rig=new THREE.Group();root.add(rig);const mats=[];
  const mk=(c,o)=>{const m=std(c,o);mats.push(m);return m;};
  const body=mk(M.col,{roughness:.55}),belly=mk(0xc98a6a),horn=mk(0xe8dcc0,{roughness:.4}),dark=mk(0x1c1420),eye=new THREE.MeshBasicMaterial({color:isBossKind(kind)?0xff3a2a:0xffe14a});
  const legs=[],arms=[];
  for(const s of[-1,1]){const p=new THREE.Group();p.position.set(.24*s,.62,0);add(G.cyl(.13,.1,.58),body,0,-.29,0,p);const f=add(G.sph(.13),dark,0,-.58,.06,p);f.scale.set(1,.6,1.4);rig.add(p);legs.push(p);}
  const b=add(G.sph(.56,18,14),body,0,1.08,0,rig);b.scale.set(1,.9,.92);
  const bl=add(G.sph(.4,16,12),belly,0,1,.2,rig);bl.scale.set(1,.95,.7);
  for(const s of[-1,1]){const h=add(new THREE.ConeGeometry(.1,.42,8),horn,.26*s,1.6,.05,rig);h.rotation.z=-.5*s;
    add(G.sph(.07,8,6),eye,.17*s,1.22,.47,rig);}
  add(new THREE.BoxGeometry(.32,.05,.05),dark,0,.98,.52,rig);
  for(const s of[-1,1]){const p=new THREE.Group();p.position.set(.56*s,1.2,0);add(G.cyl(.1,.08,.6),body,0,-.3,0,p);
    for(const c of[-1,0,1]){const cl=add(new THREE.ConeGeometry(.04,.2,5),horn,c*.06,-.68,.05,p);cl.rotation.x=Math.PI;}rig.add(p);arms.push(p);}
  if(isBossKind(kind)){add(new THREE.TorusGeometry(.32,.06,6,16),mk(0xd9a93c,{metalness:.8,roughness:.3}),0,1.72,0,rig).rotation.x=Math.PI/2;}
  const blob=add(blobGeo,blobMat,0,.02,0,root);blob.rotation.x=-Math.PI/2;
  const fr=add(footGeo,addMat(0xff5a4a),0,.04,0,root);fr.material.opacity=.7;fr.rotation.x=-Math.PI/2;
  root.scale.setScalar(M.scale);const H={root,rig,legs,arms,mats,orb:null,kind};if(MON_MODEL[kind])useMonModel(H);return H;}

/* ---------- monstres du mode Coop en squelettes 3D (pack KayKit Skeletons) ----------
   Ils sortent de terre en apparaissant et tombent en morceaux en mourant. Si un modèle ne charge pas, le monstre simple reste. */
Object.assign(MODELS,{skel_minion:{url:'assets/models/skel_minion.glb'},skel_warrior:{url:'assets/models/skel_warrior.glb'},skel_mage:{url:'assets/models/skel_mage.glb'}});
for(const k of['skel_minion','skel_warrior','skel_mage'])Object.assign(MODELS[k],{gltf:null,waiting:[],loading:false,failed:false,height:2.3,mon:true});
setTimeout(()=>{for(const k of['skel_minion','skel_warrior','skel_mage'])loadModel(k);loadWeapons();},4000);   // téléchargés peu après les héros, avant la première partie en Coop
const SKEL_CLIPS={idle:'Idle_Combat',run:'Running_A',stun:'Hit_A',death:'Death_C_Skeletons',spawn:'Spawn_Ground_Skeletons'};
const MON_MODEL={imp:{m:'skel_minion',r:'Skeleton_Blade',clips:{slash:'1H_Melee_Attack_Chop'}},
  brute:{m:'skel_warrior',r:'Skeleton_Axe',l:'Skeleton_Shield_Small_A',clips:{slash:'1H_Melee_Attack_Slice_Horizontal'}},
  boss:{m:'skel_mage',r:'Skeleton_Staff',clips:{slash:'2H_Melee_Attack_Chop',nova:'Spellcast_Summon'},eyes:0xff3a2a,aura:0xb050ff}};
const WEAP={g:null,wait:[],loading:false};
function loadWeapons(){if(WEAP.g||WEAP.loading||!THREE.GLTFLoader)return;WEAP.loading=true;
  glbLoad('assets/models/skel_weapons.glb',g=>{WEAP.g={};g.scene.traverse(o=>{if(o.isMesh)WEAP.g[o.name]=o;});for(const f of WEAP.wait)f();WEAP.wait=[];},undefined,()=>{WEAP.loading=false;});}
function useMonModel(H){const V=MON_MODEL[H.kind],M=MODELS[V.m];if(!M||M.failed||!THREE.GLTFLoader||!THREE.SkeletonUtils)return;
  const go=()=>attachMon(H,M);if(M.gltf)go();else{M.waiting.push({mon:go});loadModel(V.m);}}
/* Un squelette KayKit est fait de 8 ou 9 morceaux (bras, jambes, tête, cape…) qui partagent la même texture et les mêmes os :
   on les fusionne une fois pour toutes en un seul morceau. Le téléphone dessine alors 1 objet au lieu de 9 par monstre
   (à la vague 10 : ~20 dessins au lieu de ~180 à chaque image). Les yeux restent à part quand ils changent de couleur (Roi squelette). */
function mergeSkel(M,keepEyes){if(M.merged)return;M.merged=true;
  try{const parts=[];M.gltf.scene.traverse(o=>{if(o.isSkinnedMesh&&!(keepEyes&&/Eyes/.test(o.name)))parts.push(o);});if(parts.length<2)return;
    const p0=parts[0],par=p0.parent,names=['position','normal','uv','skinIndex','skinWeight'];
    if(!parts.every(p=>p.parent===par&&p.skeleton.bones[0]===p0.skeleton.bones[0]&&p.bindMatrix.equals(p0.bindMatrix)&&p.geometry.index&&names.every(n=>p.geometry.attributes[n])))return;
    const g=new THREE.BufferGeometry();let nv=0,ni=0;for(const p of parts){nv+=p.geometry.attributes.position.count;ni+=p.geometry.index.count;}
    for(const n of names){const a0=p0.geometry.attributes[n],arr=new a0.array.constructor(nv*a0.itemSize);let o=0;
      for(const p of parts){const a=p.geometry.attributes[n];arr.set(a.array.subarray(0,a.count*a.itemSize),o);o+=a.count*a.itemSize;}
      g.setAttribute(n,new THREE.BufferAttribute(arr,a0.itemSize,a0.normalized));}
    const idx=new (nv>65535?Uint32Array:Uint16Array)(ni);let io=0,vo=0;
    for(const p of parts){const ix=p.geometry.index.array;for(let i=0;i<p.geometry.index.count;i++)idx[io++]=ix[i]+vo;vo+=p.geometry.attributes.position.count;}
    g.setIndex(new THREE.BufferAttribute(idx,1));g.computeBoundingSphere();
    const m=new THREE.SkinnedMesh(g,p0.material);m.name='Skeleton_Merged';m.bind(p0.skeleton,p0.bindMatrix);par.add(m);
    for(const p of parts)par.remove(p);}catch(err){}}
function attachMon(H,M){const V=MON_MODEL[H.kind];if(H.dead0)return;mergeSkel(M,!!V.eyes);
  const obj=THREE.SkeletonUtils.clone(M.gltf.scene);obj.scale.setScalar(M.scale);
  /* Téléphone : éclairage simple (Lambert) pour les monstres, 3 à 4 fois moins de calculs par pixel que l'éclairage « réaliste ».
     Aux vagues 6 à 10 il y a jusqu'à 20 squelettes à l'écran : c'est là que la carte graphique saturait. */
  const lite=m=>LOWGFX&&m.isMeshStandardMaterial?new THREE.MeshLambertMaterial({map:m.map,emissive:m.emissive,emissiveMap:m.emissiveMap,skinning:m.skinning,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest,side:m.side,color:m.color.clone().multiplyScalar(.82)}):m.clone();   // un peu plus sombre : Lambert rend plus clair
  obj.traverse(o=>{if(o.isMesh){o.material=lite(o.material);H.mats.push(o.material);o.frustumCulled=false;
    if(V.eyes&&/Eyes/.test(o.name)){o.material=new THREE.MeshBasicMaterial({color:V.eyes,skinning:true});}
    else if(V.tint&&o.material.color)o.material.color.multiply(new THREE.Color(V.tint));}});   // couleur propre à chaque boss du mode Boss   // yeux rouges du Roi squelette
  H.rig.visible=false;H.root.add(obj);H.model=obj;
  const arm=()=>{for(const [side,bone] of [['r','handslotr'],['l','handslotl']]){const n=V[side],b=obj.getObjectByName(bone);if(!n||!b||!WEAP.g[n])continue;
      const w=new THREE.Mesh(WEAP.g[n].geometry,lite(WEAP.g[n].material));H.mats.push(w.material);w.frustumCulled=false;b.add(w);}};
  if(WEAP.g)arm();else{WEAP.wait.push(arm);loadWeapons();}
  if(V.aura){const a=new THREE.Mesh(new THREE.PlaneGeometry(3.4,3.4),new THREE.MeshBasicMaterial({map:glowTex,color:V.aura,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.8}));a.rotation.x=-Math.PI/2;a.position.y=.06;H.root.add(a);}   // lueur violette au sol sous le Roi
  const mixer=new THREE.AnimationMixer(obj),acts={},clips=Object.assign({},SKEL_CLIPS,V.clips);
  for(const k in clips){const c=THREE.AnimationClip.findByName(M.gltf.animations,clips[k]);if(c)acts[k]=mixer.clipAction(c);}
  H.anim={mixer,acts,k:null,cur:null,lastT:0,dead:false,hold:0};
  if(acts.spawn){playClip(H.anim,'spawn',0,true,1.1);H.anim.hold=1.1;}else playClip(H.anim,'idle',0);mixer.update(0);}
