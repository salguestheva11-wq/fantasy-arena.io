/* Fantasy Arena.io · créatures du mode Boss (une par arène), dessinées en formes simples (le jeu n'a pas de modèles 3D pour elles)
   Chaque créature : make(kind) construit le modèle (face à +z, pieds au sol) et pose(e,h,dt) l'anime après la pose commune (combat.js).
   Les pattes arrière (legs) et avant (arms) sont animées par la pose commune ; le reste par pose().
   Les détails lumineux (h.glows) pulsent et brillent plus fort quand le boss est enragé (beastPose, js/boss.js).
   Chargé après boss.js (BEAST et dragonPose y sont déclarés). */

function beastKit(){const root=new THREE.Group(),rig=new THREE.Group();root.add(rig);const mats=[],glows=[];
  const mk=(c,o)=>{const m=std(c,o);m.color.convertSRGBToLinear();mats.push(m);return m;};   // couleurs en sRGB, comme le reste de l'affichage
  const stone=c=>mk(c,{roughness:.95,flatShading:true});                                    // pierre taillée : facettes visibles
  const em=(c,i=1)=>{const m=std(c,{emissive:c,emissiveIntensity:i,roughness:.4});m.color.convertSRGBToLinear();m.userData.ei=i;glows.push(m);return m;};   // détail lumineux
  const glow=c=>new THREE.MeshBasicMaterial({color:c});
  const S=(r,m,x,y,z,sx=1,sy=1,sz=1,p=rig)=>{const o=add(G.sph(r,16,12),m,x,y,z,p);o.scale.set(sx,sy,sz);return o;};
  const rock=(r,m,x,y,z,sx=1,sy=1,sz=1,p=rig,d=0)=>{const o=add(new THREE.IcosahedronGeometry(r,d),m,x,y,z,p);o.scale.set(sx,sy,sz);o.rotation.set(r*3,r*5,r*7);return o;};
  const Bx=(w,h,d,m,x,y,z,p=rig)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
  const Cn=(r,h,m,x,y,z,rx=0,ry=0,rz=0,p=rig,seg=7)=>{const o=add(new THREE.ConeGeometry(r,h,seg),m,x,y,z,p);o.rotation.set(rx,ry,rz);return o;};
  const Cy=(a,b,h,m,x,y,z,p=rig,seg=10,open=false)=>add(G.cyl(a,b,h,seg,open),m,x,y,z,p);
  const Tor=(R,t,m,x,y,z,rx=0,ry=0,rz=0,p=rig,arc=TAU)=>{const o=add(new THREE.TorusGeometry(R,t,6,20,arc),m,x,y,z,p);o.rotation.set(rx,ry,rz);return o;};
  const grp=(x,y,z,p=rig)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g;};
  const bone=(m,a,b,r,p=rig)=>{const d=new V3().subVectors(b,a),L=d.length(),o=add(G.cyl(r,r,L,6),m,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,p);o.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize());return o;};
  /* plume (cône aplati) qui part de a dans la direction d */
  const feather=(len,w,m,a,d,p=rig)=>{d=d.clone().normalize();const o=add(new THREE.ConeGeometry(w,len,6),m,a.x+d.x*len/2,a.y+d.y*len/2,a.z+d.z*len/2,p);
    o.quaternion.setFromUnitVectors(new V3(0,-1,0),d);o.scale.z=.28;return o;};
  const finish=(kind,H,sh=2.2)=>{const blob=add(blobGeo,blobMat,0,.02,0,root);blob.rotation.x=-Math.PI/2;blob.scale.setScalar(sh);
    const fr=add(footGeo,addMat(0xff5a4a),0,.04,0,root);fr.material.opacity=.7;fr.rotation.x=-Math.PI/2;fr.scale.setScalar(sh*.92);
    root.scale.setScalar(MON[kind].scale);return Object.assign({root,rig,mats,glows,orb:null,kind},H);};
  return {root,rig,mats,mk,stone,em,glow,S,rock,Bx,Cn,Cy,Tor,grp,bone,feather,finish};}

/* aile tendue entre l'épaule et 3 doigts (même forme retournée pour l'aile gauche) ; plumes optionnelles le long du bord */
function wingPair(K,mat,boneM,tipM,P,x,y,z,fea){const g=new THREE.BufferGeometry(),v=[];
  for(let i=1;i<P.length-1;i++)v.push(...P[0],...P[i],...P[i+1]);g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();
  return [-1,1].map(s=>{const w=K.grp(x*s,y,z);w.scale.x=s;add(g,mat,0,0,0,w);
    for(let i=1;i<P.length-1;i++){const [a,b,c]=P[i];K.bone(boneM,new V3(),new V3(a,b,c),.035,w);}
    K.Cn(.05,.22,tipM,P[1][0],P[1][1]+.08,P[1][2],0,0,0,w,5);
    if(fea)for(let k=0;k<=8;k++){const t=k/8*(P.length-2),i=1+Math.min(P.length-3,Math.floor(t)),f=t-(i-1),A=new V3(...P[i]),B=new V3(...P[i+1]),pt=A.lerp(B,f);
      const d=pt.clone().normalize().add(new V3(0,-.15,-.9)).normalize();K.feather(fea.len*(1-k*.05),.13,k%2?fea.m2:fea.m,pt,d,w);}
    return w;});}
function flapWings(e,W,base,slow){const f=e.leap?Math.sin(clock*14)*.7:Math.sin(clock*slow)*.18+(e.spWind>0&&e.spKind==='leap'?-.6:0);
  W.forEach((w,i)=>{w.rotation.z=(i?1:-1)*(base+f);w.rotation.y=(i?1:-1)*.3;});}   // aile gauche retournée (scale.x=-1) : angles opposés
const busy=e=>e.spWind>0||e.breath>0||(e.animT>0&&(e.animType==='slash'||e.animType==='nova'));
const emit=(o,c,v,life,size)=>{if(LOWGFX)return;const p=new V3();o.getWorldPosition(p);spawnP(p,c,v,life,size);};

/* ---------- Golem des lanternes (Temple des lanternes) ----------
   Pierres taillées et moussues, lanterne allumée dans la poitrine, corde sacrée et papiers pliés, toit de pagode, runes qui luisent. */
BEAST.golem={make(kind){const K=beastKit(),{stone,mk,em,S,rock,Bx,Cn,Tor,grp}=K;
  const st=stone(0xa39c8a),st2=stone(0x7a7464),moss=mk(0x6a9a3e,{roughness:1,flatShading:true}),wood=mk(0xa8301f,{roughness:.6}),
    gold=mk(0xd9a93c,{metalness:.6,roughness:.35}),rope=mk(0xd8c08a,{roughness:.9}),paper=mk(0xf6f1e4,{roughness:.8,side:THREE.DoubleSide}),
    rune=em(0xffa63a,1.2),fire=em(0xffc050,1.6),eye=em(0xffe080,2);
  const legs=[-1,1].map(s=>{const p=grp(.46*s,1.0,0);rock(.34,st2,0,-.3,0,1,1.25,1,p);rock(.38,st,0,-.84,.08,1.3,.55,1.5,p);Bx(.32,.05,.05,rune,0,-.35,.32,p);return p;});
  rock(.55,st2,0,1.12,0,1.45,.6,1);
  rock(.85,st,0,1.9,0,1.25,1.0,.85,K.rig,1);
  const lan=S(.25,fire,0,1.85,.62,1,1.25,.55);   // lanterne dans la poitrine, dans sa cage de bois
  for(const s of[-1,1])Bx(.07,.66,.07,wood,.28*s,1.85,.66);
  Bx(.66,.07,.09,wood,0,2.18,.66);Bx(.66,.07,.09,wood,0,1.52,.66);Cn(.08,.14,gold,0,2.26,.66,0,0,0,K.rig,6);
  Tor(.86,.07,rope,0,1.38,0,Math.PI/2,0,0).scale.set(1.12,.82,1);   // corde sacrée autour de la taille
  for(const x of[-.45,-.15,.15,.45]){const sd=Bx(.13,.3,.01,paper,x,1.17,.74);sd.rotation.z=x>0?.2:-.2;}   // papiers pliés
  for(const s of[-1,1]){rock(.44,st2,1.0*s,2.42,0);S(.32,moss,1.0*s,2.68,-.04,1,.35,1);
    for(const y of[2.0,2.25])Bx(.04,.16,.04,rune,.62*s,y,.62);}
  S(.26,moss,-.3,2.62,-.25,1.2,.35,1);S(.18,moss,.35,1.3,.55,1,.5,.6);
  const head=grp(0,2.82,.1);rock(.34,st,0,0,0,1.1,.95,1,head);
  for(const s of[-1,1])Bx(.14,.06,.05,eye,.13*s,.03,.3,head);
  Cn(.74,.32,wood,0,.4,0,0,Math.PI/4,0,head,4);Cn(.46,.28,wood,0,.66,0,0,Math.PI/4,0,head,4);   // pagode à deux étages
  Tor(.42,.025,gold,0,.25,0,Math.PI/2,Math.PI/4,0,head,TAU).scale.set(1.2,1.2,1);Cn(.06,.3,gold,0,.92,0,0,0,0,head,6);S(.06,gold,0,.8,0,1,1,1,head);
  const arms=[-1,1].map(s=>{const p=grp(1.02*s,2.22,0);rock(.3,st,0,-.45,0,1,1.4,1,p);rock(.3,st2,0,-1.0,.05,1,1.3,1,p);
    Tor(.27,.04,rune,0,-1.0,.05,Math.PI/2,0,0,p);rock(.4,st,0,-1.48,.1,1.2,1,1.2,p);return p;});
  return K.finish(kind,{legs,arms,mouth:lan,parts:{lan,head}},2.5);},
 pose(e,h){const P=h.parts,k=1+Math.sin(clock*5)*.08+(busy(e)?.25:0);P.lan.scale.set(k,k*1.25,k*.55);P.head.rotation.y=Math.sin(clock*.9)*.15;
  if(Math.random()<.12)emit(P.lan,0xffb040,new V3(rnd(.4),1.2,rnd(.4)),.7,.3);}};

/* ---------- ours debout : Panda colosse (bambous) et Grizzli des glaces (neige) ---------- */
function makeBear(kind,o){const K=beastKit(),{mk,em,S,Cn,Cy,grp}=K;
  const fur=mk(o.fur,{roughness:.95}),fur2=mk(o.fur2,{roughness:.95}),dark=mk(0x1a1416,{roughness:.5}),claw=o.clawEm?em(o.claw,.9):mk(o.claw,{roughness:.3,metalness:.2}),eye=em(o.eye,2);
  const legs=[-1,1].map(s=>{const p=grp(.38*s,.82,-.05);S(.28,fur2,0,-.3,0,1,1.4,1,p);S(.23,fur2,0,-.74,.1,1.1,.5,1.45,p);
    for(const c of[-1,0,1])Cn(.03,.12,claw,c*.08,-.8,.42,Math.PI/2,0,0,p,5);return p;});
  S(.74,fur,0,1.38,0,1,1.12,.86);
  S(.52,o.belly?mk(o.belly,{roughness:.95}):fur,0,1.22,.32,.9,1,.6);
  const head=grp(0,2.26,.15);S(.43,fur,0,0,0,1,.92,.95,head);
  const sn=o.snout?mk(o.snout,{roughness:.9}):fur;S(.21,sn,0,-.08,.36,1,.8,1,head);S(.075,dark,0,-.01,.56,1.25,.8,1,head);
  const jaw=grp(0,-.2,.22,head);S(.13,sn,0,0,.12,1,.5,1.1,jaw);for(const s of[-1,1])Cn(.025,.08,mk(0xf4f0e6),.07*s,.05,.2,Math.PI,0,0,jaw,4);
  for(const s of[-1,1]){S(.14,o.ear?mk(o.ear,{roughness:.9}):fur2,.31*s,.33,-.02,1,1,.6,head);
    if(o.patch)S(.13,dark,.15*s,.08,.31,1,1.35,.6,head);
    S(.05,eye,.15*s,.1,.37,1,1,1,head);Cn(.05,.14,fur2,.16*s,.2,.33,0,0,-1.3*s,head,4);}   // yeux et sourcils
  const arms=[-1,1].map(s=>{const p=grp(.7*s,1.8,.05);S(.25,fur2,0,-.3,0,1,1.5,1,p);S(.21,fur2,0,-.76,.05,1,1,1,p);
    for(const c of[-1,0,1])Cn(.035,.18,claw,c*.08,-.9,.15,Math.PI*.62,0,0,p,5);return p;});
  return {K,mk,em,S,Cn,Cy,grp,head,jaw,arms,legs,fur,fur2};}
function bearPose(e,h){const P=h.parts;P.head.rotation.x=Math.sin(clock*2)*.04-(busy(e)?.2:0);P.jaw.rotation.x=busy(e)?.5:.05;}
BEAST.panda={make(kind){const b=makeBear(kind,{fur:0xf4f1e8,fur2:0x1e1c22,ear:0x1e1c22,patch:1,snout:0xf9f6ee,claw:0x3a3530,eye:0x7dff7a}),{K,mk,em,S,Cn,Cy,grp}=b;
  const bam=mk(0x6cbf3a,{roughness:.6}),node=mk(0x3f8a24,{roughness:.6}),leaf=mk(0x4fae3a,{roughness:.7,side:THREE.DoubleSide}),straw=mk(0xdcbc70,{roughness:.9}),
    band=mk(0xc0302a,{roughness:.7}),pink=mk(0xf29aa8,{roughness:.8}),jade=em(0x5dffa0,.8);
  S(.76,b.fur2,0,1.78,-.02,1.02,.4,.9);   // bande noire des épaules, comme un vrai panda
  Cy(.62,.66,.16,band,0,1.0,0,K.rig,20);S(.11,band,.2,1.0,.62,1,.8,.6);for(const s of[-1,1]){const t=Cn(.07,.32,band,.2+.08*s,.82,.6,0,0,.3*s,K.rig,4);t.scale.z=.4;}   // ceinture d'arts martiaux
  S(.11,jade,-.25,1.02,.6,1,1,.6);   // médaillon de jade
  for(const s of[-1,1])S(.06,pink,.25*s,-.08,.3,1,.6,.5,b.head);   // joues
  for(const a of b.arms)S(.09,pink,0,-.84,.16,1,.6,.8,a);
  Cn(.66,.3,straw,0,.44,-.02,0,0,0,b.head,18);Cy(.3,.32,.09,band,0,.32,-.02,b.head,16);   // chapeau de paille
  for(const s of[-1,1]){const l=Cn(.06,.34,leaf,.22*s,.38,.1,-.4,0,.9*s,b.head,4);l.scale.z=.3;}
  const st=grp(0,-.85,.16,b.arms[1]);for(let i=0;i<5;i++){Cy(.06,.06,.5,bam,0,-.9+i*.5,0,st,8);Cy(.075,.075,.06,node,0,-.65+i*.5,0,st,8);}   // bâton de bambou
  for(const s of[-1,1]){const l=Cn(.07,.36,leaf,.1*s,1.45,0,0,0,.9*s,st,4);l.scale.z=.3;}
  return K.finish(kind,{legs:b.legs,arms:b.arms,mouth:b.head,parts:{head:b.head,jaw:b.jaw}},2.3);},pose:bearPose};
BEAST.grizzli={make(kind){const b=makeBear(kind,{fur:0xe6f0f7,fur2:0xb7cee0,belly:0xf6fbff,snout:0xd2e2ee,claw:0x9fe8ff,clawEm:1,eye:0x7fe8ff}),{K,mk,em,S,Cn}=b;
  const ice=em(0x8fdcff,.45),ice2=mk(0xd8f4ff,{roughness:.1,metalness:.2}),deep=em(0x4fb8ff,.7);
  S(.5,b.fur,0,2.0,-.25,1.1,.6,.8);   // bosse des épaules
  [[0,2.25,-.55,-.6,0,0,.62],[-.32,2.05,-.6,-.7,0,.35,.5],[.34,2.1,-.58,-.7,0,-.35,.52],[0,1.7,-.72,-1.1,0,0,.44],[-.5,2.25,-.3,-.3,0,.7,.4],[.52,2.25,-.28,-.3,0,-.7,.42],[-.18,1.45,-.78,-1.3,0,.3,.34],[.2,1.5,-.76,-1.3,0,-.3,.34]]
    .forEach(([x,y,z,rx,ry,rz,h],i)=>Cn(.12,h,i%3?ice2:ice,x,y,z,rx,ry,rz,K.rig,5));   // cristaux de glace sur le dos
  [[0,1.62,.62,0],[-.24,1.38,.6,.3],[.24,1.38,.6,-.3]].forEach(([x,y,z,rz])=>{const c=Cn(.13,.34,deep,x,y,z,.25,0,rz,K.rig,4);c.scale.z=.45;});   // armure de glace sur le poitrail
  for(let i=0;i<5;i++){const a=(i-2)*.32;Cn(.05,.2+(i===2?.14:0),ice,Math.sin(a)*.3,.36,Math.cos(a)*.1-.02,-.2,0,-a,b.head,4);}   // couronne de glace
  for(const s of[-1,1]){S(.21,ice2,0,.05,0,1.15,.5,1.15,b.arms[s<0?0:1]);Cn(.07,.24,ice,0,.2,0,0,0,-.4*s,b.arms[s<0?0:1],4);}   // épaulières de glace
  return K.finish(kind,{legs:b.legs,arms:b.arms,mouth:b.jaw,parts:{head:b.head,jaw:b.jaw}},2.3);},
 pose(e,h){bearPose(e,h);if(Math.random()<(busy(e)?.5:.06))emit(h.parts.jaw,0xd8f4ff,new V3(rnd(.3),.3,.9),.6,.35);}};   // souffle givré

/* ---------- Dragon de lave (volcan) : écailles sombres, plaques dorées, fissures de lave, grandes cornes ---------- */
BEAST.dragon={make(kind){const K=beastKit(),{mk,em,glow,S,Cn,Bx,grp,rig}=K;
  const scale=mk(0x8a1a10,{roughness:.5}),dark=mk(0x3e0c08,{roughness:.6}),belly=mk(0xe8a43a,{roughness:.55,metalness:.15}),horn=mk(0x2a1a14,{roughness:.35}),
    wingM=mk(0xb8361a,{roughness:.8,side:THREE.DoubleSide}),lava=em(0xff6a1a,1.4),eye=em(0xffd040,2),fire=glow(0xff9a2a);
  S(.7,scale,0,1.15,0,.86,.74,1.45);
  for(let i=0;i<6;i++){const p=S(.3,belly,0,.72+Math.abs(i-2.5)*.03,.75-i*.3,1.3-Math.abs(i-2.5)*.12,.3,.55);}   // plaques du ventre
  for(let i=0;i<7;i++){const z=.8-i*.3,c=Cn(.1,.36-Math.abs(i-2)*.03,horn,0,1.72-Math.abs(i-2)*.05,z,-.35,0,0,rig,5);}
  for(const s of[-1,1])for(const [y,z,ry] of[[1.25,.35,.3],[1.05,-.15,-.2],[1.3,-.55,.15],[1.0,.5,-.4],[1.42,0,.1]]){   // fissures de lave posées sur les flancs
    const u=(y-1.15)/.52,v=z/1.05,x=.6*Math.sqrt(Math.max(0,1-u*u-v*v));const c=S(.05,lava,(x-.012)*s,y,z,.25,.55,2.6);c.rotation.set(-u*.6,ry*s+v*s*.8,0);}
  const neck=new THREE.Group();neck.position.set(0,1.4,.8);neck.rotation.x=.7;rig.add(neck);
  add(G.cyl(.22,.32,1,10),scale,0,.45,0,neck);for(let i=0;i<4;i++)S(.17,belly,0,.15+i*.24,.2,1,.5,.5,neck);
  for(let i=0;i<3;i++){const c=add(new THREE.ConeGeometry(.06,.22,5),horn,0,.25+i*.28,-.22,neck);c.rotation.x=-.9;}
  const head=new THREE.Group();head.position.set(0,.98,0);head.rotation.x=-.7;neck.add(head);
  S(.31,scale,0,0,0,1,.85,1.15,head);const snout=add(new THREE.BoxGeometry(.3,.18,.5),scale,0,-.05,.38,head);snout.rotation.x=.08;
  for(const s of[-1,1]){S(.055,eye,.17*s,.1,.2,1,.8,1,head);const br=Bx(.16,.05,.12,dark,.16*s,.17,.2,head);br.rotation.z=-.4*s;   // yeux et arcades
    S(.03,fire,.08*s,0,.63,1,1,1,head);
    const h1=Cn(.08,.6,horn,.18*s,.2,-.18,-1.25,0,-.3*s,head,7),h2=Cn(.05,.3,horn,.0,.32,0,.6,0,0,h1,6);h2.position.set(0,.36,.05);   // grandes cornes recourbées
    Cn(.04,.24,horn,.28*s,.0,-.05,-1.4,0,-1*s,head,5);Cn(.03,.16,horn,.2*s,-.12,.25,-1.6,0,-1.2*s,head,4);}
  const jaw=new THREE.Group();jaw.position.set(0,-.12,.05);head.add(jaw);add(new THREE.BoxGeometry(.28,.09,.5),dark,0,-.03,.3,jaw);
  for(const s of[-1,1])for(let i=0;i<4;i++)add(new THREE.ConeGeometry(.025,.09,4),mk(0xf4ead0),.11*s,.05,.14+i*.12,jaw);
  const glowM=add(G.sph(.12,8,6),fire,0,-.04,.4,head);glowM.visible=false;   // braise dans la gueule pendant le souffle
  const leg=(x,y,z,big)=>{const p=new THREE.Group();p.position.set(x,y,z);rig.add(p);S(big?.27:.21,scale,0,-.2,0,1,1.5,1,p);
    add(G.cyl(.12,.09,.5,8),dark,0,-.6,.04,p);S(.15,dark,0,-.85,.12,1.1,.5,1.5,p);
    for(const c of[-1,0,1]){const cl=add(new THREE.ConeGeometry(.035,.15,5),horn,c*.07,-.88,.34,p);cl.rotation.x=Math.PI/2;}return p;};
  const legs=[leg(-.48,.95,-.55,1),leg(.48,.95,-.55,1)],arms=[leg(-.44,.95,.6),leg(.44,.95,.6)];
  const wings=wingPair(K,wingM,dark,horn,[[0,0,0],[2.0,.55,-.15],[1.65,-.25,-.8],[1.1,-.45,-1.1],[.45,-.3,-.95]],.42,1.62,.25);
  for(const w of wings)for(const [a,b] of[[[.2,0,-.1],[1.5,-.1,-.6]],[[.2,0,-.2],[.9,-.3,-.9]]]){const v=K.bone(lava,new V3(...a),new V3(...b),.012,w);}   // veines de lave dans les ailes
  const tail=[];let par=rig;for(let i=0;i<7;i++){const g=new THREE.Group();g.position.set(0,i?0:1.05,i?-.36:-.95);par.add(g);
    S(.26-i*.03,scale,0,0,-.2,1,.85,1.4,g);if(i<6){const c=add(new THREE.ConeGeometry(.05,.18,5),horn,0,.2-i*.025,-.2,g);c.rotation.x=-.4;}tail.push(g);par=g;}
  const tip=add(new THREE.ConeGeometry(.16,.36,4),horn,0,0,-.35,par);tip.rotation.x=-Math.PI/2;tip.scale.set(1,1,.35);const flame=S(.1,lava,0,0,-.55,1,1,1.6,par);
  return K.finish(kind,{legs,arms,mouth:head,parts:{flame},drag:{neck,head,jaw,glow:glowM,wings,tail}},2.4);},
 pose(e,h,dt){dragonPose(e,h,dt);if(Math.random()<.2)emit(h.parts.flame,0xff7a1a,new V3(rnd(.3),.8,rnd(.3)),.5,.35);}};

/* ---------- Scorpion des sables (désert) : carapace en plaques, anneaux d'or, hiéroglyphes lumineux, dard empoisonné ---------- */
BEAST.scorpion={make(kind){const K=beastKit(),{mk,em,S,Cn,Tor,grp,bone,rig}=K;
  const sh=mk(0xd2a04a,{roughness:.4,metalness:.15}),sh2=mk(0x8a5a1e,{roughness:.5}),plate=mk(0x5a3a16,{roughness:.35,metalness:.2}),dark=mk(0x3a2412,{roughness:.5}),
    gold=mk(0xffd060,{metalness:.7,roughness:.25}),glyph=em(0x4fe8ff,1.2),sting=em(0x9dff4a,1.8),eye=em(0xff5a2a,2);
  S(.64,sh,0,.62,.35,1,.5,1.1);S(.5,plate,0,.8,.35,.9,.25,1);
  for(let i=0;i<4;i++){S(.55-i*.05,i%2?sh2:sh,0,.6,-.35-i*.32,1,.45,.6);S(.44-i*.04,plate,0,.78,-.35-i*.32,1,.22,.55);}   // anneaux et plaques du dos
  for(let i=0;i<4;i++)S(.04,glyph,0,.9,.1-i*.32,1.6,.5,1);for(const s of[-1,1])S(.035,glyph,.2*s,.88,.35,1,.5,1.6);   // hiéroglyphes
  for(const s of[-1,1]){S(.06,eye,.12*s,.94,.84);S(.045,eye,.24*s,.9,.74);const md=Cn(.04,.18,dark,.08*s,.5,.98,Math.PI/2,0,0,rig,4);}   // yeux et mandibules
  const ext=[];for(const s of[-1,1])for(let i=0;i<4;i++){const p=grp(.48*s,.62,.35-i*.32);const a=new V3(.55*s,.3,0),b=new V3(1.02*s,-.6,.1-i*.08);
    bone(sh2,new V3(),a,.07,p);S(.07,gold,a.x,a.y,a.z,1,1,1,p);bone(dark,a,b,.05,p);ext.push(p);}
  const arms=[-1,1].map(s=>{const p=grp(.42*s,.68,.8);bone(sh,new V3(),new V3(.25*s,.1,.5),.09,p);Tor(.1,.03,gold,.13*s,.05,.25,0,.4*s,0,p);
    S(.25,sh,.3*s,.12,.85,1,.7,1.4,p);S(.18,plate,.3*s,.22,.85,1,.4,1.2,p);
    Cn(.08,.44,sh2,.38*s,.12,1.24,Math.PI/2,0,.25*s,p);Cn(.07,.36,sh2,.2*s,.12,1.18,Math.PI/2,0,-.35*s,p);
    for(let k=0;k<3;k++)Cn(.02,.07,gold,.28*s,.12,1.08+k*.08,0,0,-Math.PI/2*s,p,4);return p;});   // pinces dentelées
  const tail=[];let par=rig;for(let i=0;i<6;i++){const g=new THREE.Group();g.position.set(0,i?0:.68,i?-.32:-1.45);g.rotation.x=.5;par.add(g);
    S(.2-i*.015,i%2?sh2:sh,0,0,-.16,1,.9,1.2,g);Tor(.19-i*.015,.025,gold,0,0,-.02,0,0,0,g);tail.push(g);par=g;}   // anneaux d'or
  S(.16,sh,0,0,-.4,1,1,1.3,par);const st=Cn(.08,.38,sting,0,-.05,-.64,-Math.PI/2,0,0,par,6);
  return K.finish(kind,{legs:[ext[0],ext[4]],arms,mouth:st,parts:{tail,ext,st}},2.6);},
 pose(e,h){const P=h.parts,mv=Math.min(1,e.vel.length()/3);
  P.ext.forEach((p,i)=>{p.rotation.set(0,Math.sin(clock*14+i*1.3)*.3*mv,Math.sin(clock*14+i*1.3+1)*.15*mv);});
  const strike=e.animT>0&&e.animType==='slash'?Math.sin((1-e.animT/e.animD)*Math.PI):0,coil=busy(e)?.12:0;
  P.tail.forEach((g,i)=>{g.rotation.x=.5+coil+strike*(i<3?.25:-.1);g.rotation.y=Math.sin(clock*2-i*.6)*.06;});
  if(Math.random()<.1)emit(P.st,0x9dff4a,new V3(rnd(.3),-.3,rnd(.3)),.5,.25);}};

/* ---------- Spectre des tombes (cimetière) : flotte, doublure lumineuse, chaînes, âmes en orbite, faux ---------- */
BEAST.spectre={make(kind){const K=beastKit(),{mk,em,glow,S,Cn,Cy,Tor,grp,bone,rig}=K;
  const robe=mk(0x241a34,{roughness:.9,side:THREE.DoubleSide}),robe2=mk(0x3a2a52,{roughness:.9}),lining=em(0x8a4aff,.6),bonM=mk(0xe8e2d0,{roughness:.6}),
    metal=mk(0x9aa0aa,{metalness:.7,roughness:.3}),chain=mk(0x6a6a72,{metalness:.8,roughness:.4}),wood=mk(0x3a2a20,{roughness:.8}),
    voidM=new THREE.MeshBasicMaterial({color:0x05030a}),eye=em(0x3dff8a,1),soul=em(0x3dff8a,.7),edge=em(0x6dffa8,.6);
  Cy(.32,.95,1.9,robe,0,1.15,0,rig,14,true);
  const ln=Cy(.3,.9,1.85,lining,0,1.15,0,rig,14,true);ln.material.side=THREE.BackSide;   // doublure qui luit sous la robe
  for(let i=0;i<12;i++){const a=i/12*TAU,c=Cn(.15,.5+(i%3)*.12,robe2,Math.sin(a)*.86,.18,Math.cos(a)*.86,Math.PI,0,0,rig,5);S(.04,soul,Math.sin(a)*.86,-.08-(i%3)*.12,Math.cos(a)*.86);}   // lambeaux aux pointes d'âmes
  for(let k=0;k<9;k++){const a=k/9*TAU*1.1;Tor(.05,.015,chain,Math.sin(a)*(.6-k*.03),1.75-k*.13,Math.cos(a)*(.6-k*.03),0,a,Math.PI/2*(k%2));}   // chaîne enroulée
  for(let k=0;k<5;k++)Cy(.025,.025,.1,lining,0,1.75-k*.22,.52-k*.04,rig,6).rotation.x=.25;   // runes sur le devant
  S(.38,robe2,0,1.95,0,1.3,.5,1.1);
  S(.42,robe2,0,2.32,-.02,1,1.1,1.05);Cn(.2,.55,robe2,0,2.58,-.36,-1.1,0,0);Tor(.31,.03,lining,0,2.22,.2,0,0,0).scale.set(1,1.2,1);   // capuche et son bord lumineux
  S(.3,voidM,0,2.27,.19,1,1.1,.6);for(const s of[-1,1])S(.065,eye,.11*s,2.32,.41,1,.7,1);
  const arms=[-1,1].map(s=>{const p=grp(.5*s,2.0,.05);Cy(.14,.22,.8,robe2,0,-.4,0,p,8);S(.09,bonM,0,-.84,.05,1,1,1,p);
    for(let f=0;f<3;f++)bone(bonM,new V3((f-1)*.04,-.88,.08),new V3((f-1)*.05,-1.02,.14),.014,p);return p;});   // mains squelettiques
  const lan=grp(0,-.95,.1,arms[0]);Cy(.01,.01,.4,metal,0,-.2,0,lan,4);const sl=S(.15,soul,0,-.5,0,1,1.2,1,lan);Cy(.12,.16,.06,metal,0,-.33,0,lan,8);Cy(.16,.12,.06,metal,0,-.68,0,lan,8);
  for(let k=0;k<4;k++){const a=k/4*TAU;Cy(.01,.01,.33,metal,Math.sin(a)*.13,-.5,Math.cos(a)*.13,lan,4);}
  const sc=grp(0,-.9,.1,arms[1]);Cy(.035,.035,2.9,wood,0,.35,0,sc,6);Tor(.05,.02,metal,0,1.7,0,Math.PI/2,0,0,sc);
  const bl=Tor(.72,.06,metal,0,1.62,0,0,Math.PI/2,Math.PI*.3,sc,Math.PI*.75);bl.scale.set(1,1,2.4);
  const be=Tor(.75,.018,edge,0,1.62,0,0,Math.PI/2,Math.PI*.3,sc,Math.PI*.75);   // tranchant lumineux de la faux
  const orb=grp(0,1.4,0);const souls=[0,1,2].map(i=>S(.11,soul,0,0,0,1,1.3,1,orb));   // âmes en orbite
  return K.finish(kind,{legs:[grp(0,0,0),grp(0,0,0)],arms,mouth:sl,parts:{sl,orb,souls}},2);},
 pose(e,h){if(e.dead)return;const P=h.parts;h.rig.position.y=.45+Math.sin(clock*2)*.12;h.rig.rotation.z=Math.sin(clock*1.3)*.04;
  const k=1+Math.sin(clock*6)*.15+(busy(e)?.3:0);P.sl.scale.set(k,k*1.2,k);
  P.souls.forEach((s,i)=>{const a=clock*(busy(e)?3.5:1.6)+i*TAU/3;s.position.set(Math.cos(a)*1.25,Math.sin(clock*2+i)*.35,Math.sin(a)*1.25);});
  if(Math.random()<.15)emit(P.sl,0x7dffb0,new V3(rnd(.5),1.2,rnd(.5)),.8,.35);
  if(Math.random()<.2)emit(P.souls[(Math.random()*3)|0],0x5dff9a,new V3(0,.4,0),.5,.3);}};

/* ---------- Phénix céleste (palais céleste) : oiseau d'or élancé, ailes en plumes, auréole, longues plumes de flammes ---------- */
BEAST.phenix={make(kind){const K=beastKit(),{mk,em,S,Cn,Cy,Tor,grp,feather,rig}=K;
  const gold=mk(0xf2b53a,{roughness:.4,metalness:.3}),white=mk(0xfff4dc,{roughness:.6}),red=mk(0xe8502a,{roughness:.6,side:THREE.DoubleSide}),
    orange=mk(0xff8a2a,{roughness:.6,side:THREE.DoubleSide}),beak=mk(0xffe08a,{metalness:.6,roughness:.25}),fea=mk(0xffc84a,{roughness:.55,side:THREE.DoubleSide}),
    eye=em(0x4fe8ff,2.2),flame=em(0xffb030,1.6),halo=em(0xfff0a0,1.4);
  const body=S(.5,gold,0,1.62,0,.72,.82,1.25);body.rotation.x=-.25;
  for(let i=0;i<7;i++){const a=(i-3)*.22;feather(.42,.1,i%2?orange:red,new V3(Math.sin(a)*.3,1.82-Math.abs(i-3)*.03,.42),new V3(Math.sin(a)*.3,-1,.35));}   // plumes de feu du poitrail
  S(.32,white,0,1.62,.28,.7,.9,.6);
  {const nk=Cy(.13,.2,.7,gold,0,2.2,.52,rig,10);nk.rotation.x=.3;}   // cou élancé
  const head=grp(0,2.55,.62);S(.24,gold,0,0,0,1,.95,1.1,head);
  const bk=Cn(.08,.3,beak,0,-.04,.3,Math.PI/2,0,0,head,6);Cn(.04,.1,beak,0,-.12,.43,Math.PI*.85,0,0,head,5);   // bec crochu
  for(const s of[-1,1]){S(.045,eye,.13*s,.05,.15,1,.8,1,head);const m=Cn(.03,.18,red,.15*s,.02,.06,Math.PI/2,0,0,head,4);m.rotation.set(Math.PI/2,0,-.3*s);}
  for(let i=0;i<5;i++){const a=(i-2)*.18;feather(.55+(2-Math.abs(i-2))*.12,.06,i%2?red:fea,new V3(Math.sin(a)*.1,.18,-.05),new V3(Math.sin(a)*.5,.9,-.7),head);}   // crête
  const hl=Tor(.42,.03,halo,0,.15,-.35,0,0,0,head);   // auréole
  const legs=[-1,1].map(s=>{const p=grp(.22*s,1.18,.05);Cy(.06,.05,.4,gold,0,-.15,0,p,6);Cy(.04,.04,.5,beak,0,-.55,0,p,6);
    for(const c of[-1,0,1])Cn(.03,.18,beak,c*.07,-.82,.1,Math.PI*.55,c*.4,0,p,5);Cn(.03,.15,beak,0,-.82,-.08,-Math.PI*.55,0,0,p,5);return p;});
  const W=wingPair(K,fea,beak,red,[[0,0,0],[2.3,.65,-.1],[2.05,-.05,-.75],[1.4,-.35,-1.05],[.5,-.2,-.85]],.34,1.9,.1,{len:.75,m:red,m2:orange});
  const tail=[];for(let i=0;i<5;i++){const g=grp(0,1.42,-.65);g.rotation.set(-.25-Math.abs(i-2)*.05,(i-2)*.25,0);const L=1.4+(2-Math.abs(i-2))*.5;
    const pl=Cn(.13,L,i%2?red:fea,0,0,-L/2,-Math.PI/2,0,0,g,6);pl.scale.z=.25;const tip=S(.12,flame,0,0,-L-.05,1,.5,1.6,g);   // plumes de queue à pointe de flamme
    S(.06,mk(0x3a7aff,{roughness:.4}),0,.02,-L*.8,1,.3,1,g);tail.push({g,tip});}
  return K.finish(kind,{legs,arms:[grp(0,0,0),grp(0,0,0)],mouth:head,parts:{W,tail,head,hl}},2.4);},
 pose(e,h){const P=h.parts;flapWings(e,P.W,.5,3.2);
  P.tail.forEach(({g},i)=>{g.rotation.y=(i-2)*.25+Math.sin(clock*2.5+i)*.07;g.rotation.x=-.25-Math.abs(i-2)*.05+Math.sin(clock*2+i*.5)*.06;});
  P.head.rotation.x=e.breath>0||(e.spWind>0&&e.spKind==='breath')?.25:Math.sin(clock*1.7)*.05;P.hl.rotation.z=clock*.8;
  if(Math.random()<.3){const t=P.tail[(Math.random()*5)|0].tip;emit(t,Math.random()<.5?0xffd04a:0xff7a2a,new V3(rnd(.4),.7,rnd(.4)),.6,.4);}}};
