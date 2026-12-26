/* Fantasy Arena.io · créatures du mode Boss (une par arène), dessinées en formes simples comme le Dragon de lave (js/boss.js)
   Chaque créature : make(kind) construit le modèle (face à +z, pieds au sol) et pose(e,h,dt) l'anime après la pose commune (combat.js).
   Les pattes arrière (legs) et avant (arms) sont animées par la pose commune ; le reste par pose().
   Chargé après boss.js (BEAST y est déclaré). */

function beastKit(){const root=new THREE.Group(),rig=new THREE.Group();root.add(rig);const mats=[];
  const mk=(c,o)=>{const m=std(c,o);m.color.convertSRGBToLinear();mats.push(m);return m;};   // couleurs en sRGB, comme le reste de l'affichage
  const glow=c=>new THREE.MeshBasicMaterial({color:c});
  const S=(r,m,x,y,z,sx=1,sy=1,sz=1,p=rig)=>{const o=add(G.sph(r,16,12),m,x,y,z,p);o.scale.set(sx,sy,sz);return o;};
  const Bx=(w,h,d,m,x,y,z,p=rig)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
  const Cn=(r,h,m,x,y,z,rx=0,ry=0,rz=0,p=rig,seg=7)=>{const o=add(new THREE.ConeGeometry(r,h,seg),m,x,y,z,p);o.rotation.set(rx,ry,rz);return o;};
  const Cy=(a,b,h,m,x,y,z,p=rig,seg=10,open=false)=>add(G.cyl(a,b,h,seg,open),m,x,y,z,p);
  const grp=(x,y,z,p=rig)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g;};
  const bone=(m,a,b,r,p=rig)=>{const d=new V3().subVectors(b,a),L=d.length(),o=add(G.cyl(r,r,L,6),m,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,p);o.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize());return o;};
  const finish=(kind,H,sh=2.2)=>{const blob=add(blobGeo,blobMat,0,.02,0,root);blob.rotation.x=-Math.PI/2;blob.scale.setScalar(sh);
    const fr=add(footGeo,addMat(0xff5a4a),0,.04,0,root);fr.material.opacity=.7;fr.rotation.x=-Math.PI/2;fr.scale.setScalar(sh*.92);
    root.scale.setScalar(MON[kind].scale);return Object.assign({root,rig,mats,orb:null,kind},H);};
  return {root,rig,mats,mk,glow,S,Bx,Cn,Cy,grp,bone,finish};}

/* aile tendue entre l'épaule et 3 doigts (même forme retournée pour l'aile gauche) */
function wingPair(K,mat,boneM,tipM,P,x,y,z){const g=new THREE.BufferGeometry(),v=[];
  for(let i=1;i<P.length-1;i++)v.push(...P[0],...P[i],...P[i+1]);g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();
  return [-1,1].map(s=>{const w=K.grp(x*s,y,z);w.scale.x=s;add(g,mat,0,0,0,w);
    for(let i=1;i<P.length-1;i++){const [a,b,c]=P[i];K.bone(boneM,new V3(),new V3(a,b,c),.035,w);}
    K.Cn(.05,.22,tipM,P[1][0],P[1][1]+.08,P[1][2],0,0,0,w,5);return w;});}
function flapWings(e,W,base,slow){const fly=e.leap?1:0,f=fly?Math.sin(clock*14)*.7:Math.sin(clock*slow)*.18+(e.spWind>0&&e.spKind==='leap'?-.6:0);
  W.forEach((w,i)=>{w.rotation.z=(i?1:-1)*(base+f);w.rotation.y=(i?1:-1)*.3;});}   // aile gauche retournée (scale.x=-1) : angles opposés
const busy=e=>e.spWind>0||e.breath>0||(e.animT>0&&(e.animType==='slash'||e.animType==='nova'));

/* ---------- Golem des lanternes (Temple des lanternes) : pierre moussue, lanterne allumée dans la poitrine, toit de temple ---------- */
BEAST.golem={make(kind){const K=beastKit(),{mk,glow,S,Bx,Cn,grp}=K;
  const st=mk(0x9a9486,{roughness:.95}),st2=mk(0x6e695f,{roughness:.95}),moss=mk(0x5f8a3a,{roughness:1}),wood=mk(0x9a2a1e,{roughness:.6}),
    gold=mk(0xd9a93c,{metalness:.6,roughness:.35}),fire=glow(0xffb040),eye=glow(0xffd070);
  const legs=[-1,1].map(s=>{const p=grp(.42*s,.95,0);Bx(.42,.7,.45,st2,0,-.35,0,p);Bx(.52,.28,.64,st,0,-.82,.06,p);return p;});
  Bx(1.0,.4,.6,st2,0,1.05,0);
  const torso=Bx(1.35,1.0,.85,st,0,1.75,0);torso.rotation.x=.08;
  Bx(1.5,.18,.95,wood,0,2.28,0);   // linteau rouge, comme les portes du temple
  const lan=S(.24,fire,0,1.72,.44,1,1.2,.6);   // lanterne dans la poitrine
  for(const s of[-1,1])Bx(.07,.62,.07,wood,.27*s,1.72,.47);
  Bx(.62,.07,.09,wood,0,2.03,.47);Bx(.62,.07,.09,wood,0,1.41,.47);
  S(.3,moss,-.55,2.36,-.1,1,.35,1);S(.22,moss,.42,2.37,.15,1,.3,1);S(.18,moss,.3,1.2,.32,1,.5,.5);
  const head=grp(0,2.6,.05);Bx(.56,.45,.5,st,0,0,0,head);
  for(const s of[-1,1])Bx(.13,.06,.04,eye,.13*s,.02,.26,head);
  Cn(.64,.38,wood,0,.42,0,0,Math.PI/4,0,head,4);Cn(.08,.24,gold,0,.72,0,0,0,0,head,6);
  const arms=[-1,1].map(s=>{const p=grp(.88*s,2.05,0);S(.3,st2,0,0,0,1,1,1,p);Bx(.36,.75,.38,st,0,-.5,0,p);Bx(.32,.5,.34,st2,0,-1.05,.05,p);Bx(.52,.44,.52,st,0,-1.45,.08,p);return p;});
  return K.finish(kind,{legs,arms,mouth:lan,parts:{lan,head}},2.4);},
 pose(e,h){const P=h.parts,k=1+Math.sin(clock*5)*.08+(busy(e)?.25:0);P.lan.scale.set(k,k*1.2,k*.6);P.head.rotation.y=Math.sin(clock*.9)*.15;}};

/* ---------- ours debout : Panda colosse (bambous) et Grizzli des glaces (neige) ---------- */
function makeBear(kind,o){const K=beastKit(),{mk,glow,S,Cn,Cy,grp}=K;
  const fur=mk(o.fur,{roughness:.95}),fur2=mk(o.fur2,{roughness:.95}),dark=mk(0x1a1416,{roughness:.5}),claw=mk(o.claw,{roughness:.3,metalness:.2}),eye=glow(o.eye);
  const legs=[-1,1].map(s=>{const p=grp(.38*s,.82,-.05);S(.27,fur2,0,-.3,0,1,1.4,1,p);S(.22,fur2,0,-.74,.1,1.1,.5,1.45,p);return p;});
  S(.72,fur,0,1.38,0,1,1.12,.85);
  S(.5,o.belly?mk(o.belly,{roughness:.95}):fur,0,1.22,.3,.9,1,.6);
  const head=grp(0,2.24,.15);S(.42,fur,0,0,0,1,.92,.95,head);S(.2,o.snout?mk(o.snout,{roughness:.9}):fur,0,-.08,.36,1,.8,1,head);S(.07,dark,0,-.02,.55,1.2,.8,1,head);
  const jaw=grp(0,-.2,.22,head);S(.13,o.snout?mk(o.snout,{roughness:.9}):fur,0,0,.12,1,.5,1.1,jaw);
  for(const s of[-1,1]){S(.13,o.ear?mk(o.ear,{roughness:.9}):fur2,.3*s,.33,-.02,1,1,.6,head);
    if(o.patch)S(.12,dark,.15*s,.08,.31,1,1.3,.6,head);
    S(.045,eye,.15*s,.1,.37,1,1,1,head);}
  const arms=[-1,1].map(s=>{const p=grp(.68*s,1.78,.05);S(.24,fur2,0,-.3,0,1,1.5,1,p);S(.2,fur2,0,-.76,.05,1,1,1,p);
    for(const c of[-1,0,1])Cn(.035,.17,claw,c*.08,-.9,.15,Math.PI*.62,0,0,p,5);return p;});
  return {K,mk,glow,S,Cn,Cy,grp,head,jaw,arms,legs};}
function bearPose(e,h){const P=h.parts;P.head.rotation.x=Math.sin(clock*2)*.04-(busy(e)?.2:0);P.jaw.rotation.x=busy(e)?.5:.05;}
BEAST.panda={make(kind){const b=makeBear(kind,{fur:0xf2efe6,fur2:0x1e1c22,ear:0x1e1c22,patch:1,snout:0xf7f4ec,claw:0x3a3530,eye:0x7dff7a}),{K,mk,S,Cn,Cy,grp}=b;
  const bam=mk(0x6cbf3a,{roughness:.6}),node=mk(0x3f8a24,{roughness:.6}),straw=mk(0xd9b76a,{roughness:.9}),band=mk(0xc0302a,{roughness:.7});
  Cn(.62,.28,straw,0,.42,-.02,0,0,0,b.head,16);Cy(.3,.32,.08,band,0,.3,-.02,b.head,16);   // chapeau de paille
  const st=grp(0,-.85,.16,b.arms[1]);for(let i=0;i<5;i++){Cy(.06,.06,.5,bam,0,-.9+i*.5,0,st,8);Cy(.075,.075,.06,node,0,-.65+i*.5,0,st,8);}   // bâton de bambou
  for(const s of[-1,1]){const l=Cn(.06,.3,bam,.09*s,1.4,0,0,0,.9*s,st,4);l.scale.z=.3;}
  S(.32,band,0,1.95,-.1,1.25,.25,1);   // foulard
  return K.finish(kind,{legs:b.legs,arms:b.arms,mouth:b.head,parts:{head:b.head,jaw:b.jaw}},2.3);},pose:bearPose};
BEAST.grizzli={make(kind){const b=makeBear(kind,{fur:0xe4eef5,fur2:0xb7cee0,belly:0xf6fbff,snout:0xd2e2ee,claw:0x9fe8ff,eye:0x7fe8ff}),{K,mk,S,Cn}=b;
  const ice=mk(0x8fdcff,{roughness:.1,metalness:.3}),ice2=mk(0xd8f4ff,{roughness:.1,metalness:.2});
  [[0,2.0,-.45,-.6,0,0,.5],[-.28,1.8,-.5,-.7,0,.35,.4],[.3,1.85,-.48,-.7,0,-.35,.42],[0,1.5,-.62,-1.1,0,0,.36],[-.4,2.05,-.2,-.3,0,.7,.32],[.42,2.05,-.18,-.3,0,-.7,.34]]
    .forEach(([x,y,z,rx,ry,rz,h],i)=>Cn(.11,h,i%2?ice2:ice,x,y,z,rx,ry,rz,K.rig,5));   // cristaux de glace sur le dos
  for(const s of[-1,1])S(.2,ice,0,.05,0,1.1,.5,1.1,b.arms[s<0?0:1]);   // épaulières de glace
  Cn(.06,.22,ice2,.0,.42,.08,-.3,0,0,b.head,5);
  return K.finish(kind,{legs:b.legs,arms:b.arms,mouth:b.head,parts:{head:b.head,jaw:b.jaw}},2.3);},pose:bearPose};

/* ---------- Scorpion des sables (désert) : 8 pattes, pinces, queue recourbée au dard luisant ---------- */
BEAST.scorpion={make(kind){const K=beastKit(),{mk,glow,S,Cn,grp,bone,rig}=K;
  const sh=mk(0xd2a04a,{roughness:.4,metalness:.15}),sh2=mk(0x8a5a1e,{roughness:.5}),dark=mk(0x3a2412,{roughness:.5}),sting=glow(0x9dff4a),eye=glow(0xff5a2a);
  S(.62,sh,0,.62,.35,1,.5,1.1);
  for(let i=0;i<4;i++)S(.55-i*.05,i%2?sh2:sh,0,.6,-.35-i*.32,1,.45,.6);
  for(const s of[-1,1]){S(.06,eye,.12*s,.92,.82);S(.045,eye,.24*s,.88,.72);}
  const ext=[];for(const s of[-1,1])for(let i=0;i<4;i++){const p=grp(.48*s,.62,.35-i*.32);const a=new V3(.55*s,.28,0),b=new V3(1.0*s,-.6,.1-i*.08);
    bone(sh2,new V3(),a,.07,p);bone(dark,a,b,.05,p);ext.push(p);}
  const arms=[-1,1].map(s=>{const p=grp(.42*s,.68,.8);bone(sh,new V3(),new V3(.25*s,.1,.5),.09,p);S(.24,sh,.3*s,.12,.85,1,.7,1.4,p);
    Cn(.08,.42,sh2,.38*s,.12,1.22,Math.PI/2,0,.25*s,p);Cn(.07,.34,sh2,.2*s,.12,1.16,Math.PI/2,0,-.35*s,p);return p;});
  const tail=[];let par=rig;for(let i=0;i<6;i++){const g=new THREE.Group();g.position.set(0,i?0:.68,i?-.32:-1.45);g.rotation.x=.5;par.add(g);
    S(.2-i*.015,i%2?sh2:sh,0,0,-.16,1,.9,1.2,g);tail.push(g);par=g;}
  S(.15,sh,0,0,-.4,1,1,1.3,par);const st=Cn(.08,.34,sting,0,-.05,-.62,-Math.PI/2,0,0,par,6);
  return K.finish(kind,{legs:[ext[0],ext[4]],arms,mouth:st,parts:{tail,ext}},2.6);},
 pose(e,h){const P=h.parts,mv=Math.min(1,e.vel.length()/3);
  P.ext.forEach((p,i)=>{p.rotation.set(0,Math.sin(clock*14+i*1.3)*.3*mv,Math.sin(clock*14+i*1.3+1)*.15*mv);});
  const strike=e.animT>0&&e.animType==='slash'?Math.sin((1-e.animT/e.animD)*Math.PI):0,coil=busy(e)?.12:0;
  P.tail.forEach((g,i)=>{g.rotation.x=.5+coil+strike*(i<3?.25:-.1);g.rotation.y=Math.sin(clock*2-i*.6)*.06;});}};

/* ---------- Spectre des tombes (cimetière) : flotte, capuche sans visage, faux et lanterne d'âmes ---------- */
BEAST.spectre={make(kind){const K=beastKit(),{mk,glow,S,Cn,Cy,grp,rig}=K;
  const robe=mk(0x2a1f3a,{roughness:.9,side:THREE.DoubleSide}),robe2=mk(0x40305a,{roughness:.9}),bone=mk(0xe8e2d0,{roughness:.6}),
    metal=mk(0x9aa0aa,{metalness:.7,roughness:.3}),wood=mk(0x3a2a20,{roughness:.8}),voidM=new THREE.MeshBasicMaterial({color:0x05030a}),eye=glow(0x5dff9a),soul=glow(0x7dffb0);
  Cy(.32,.95,1.9,robe,0,1.15,0,rig,14,true);
  for(let i=0;i<10;i++){const a=i/10*TAU;Cn(.15,.5,robe2,Math.sin(a)*.86,.18,Math.cos(a)*.86,Math.PI,0,0,rig,5);}
  S(.36,robe2,0,1.95,0,1.3,.5,1.1);   // épaules
  S(.42,robe2,0,2.32,-.02,1,1.1,1.05);Cn(.2,.5,robe2,0,2.55,-.35,-1.1,0,0);
  S(.3,voidM,0,2.27,.19,1,1.1,.6);for(const s of[-1,1])S(.06,eye,.11*s,2.32,.4);
  const arms=[-1,1].map(s=>{const p=grp(.5*s,2.0,.05);Cy(.14,.21,.8,robe2,0,-.4,0,p,8);S(.1,bone,0,-.86,.05,1,1,1,p);return p;});
  const lan=grp(0,-.95,.1,arms[0]);Cy(.01,.01,.4,metal,0,-.2,0,lan,4);const sl=S(.15,soul,0,-.5,0,1,1.2,1,lan);Cy(.12,.16,.06,metal,0,-.33,0,lan,8);Cy(.16,.12,.06,metal,0,-.68,0,lan,8);
  const sc=grp(0,-.9,.1,arms[1]);Cy(.035,.035,2.8,wood,0,.3,0,sc,6);
  const bl=add(new THREE.TorusGeometry(.7,.05,4,16,Math.PI*.75),metal,0,1.55,.0,sc);bl.rotation.set(0,Math.PI/2,Math.PI*.3);bl.scale.set(1,1,2.2);
  return K.finish(kind,{legs:[grp(0,0,0),grp(0,0,0)],arms,mouth:sl,parts:{sl}},2);},
 pose(e,h){if(e.dead)return;h.rig.position.y=.45+Math.sin(clock*2)*.12;h.rig.rotation.z=Math.sin(clock*1.3)*.04;
  const k=1+Math.sin(clock*6)*.15+(busy(e)?.3:0);h.parts.sl.scale.set(k,k*1.2,k);
  if(!LOWGFX&&Math.random()<.15){const p=new V3();h.parts.sl.getWorldPosition(p);spawnP(p,0x7dffb0,new V3(rnd(.5),1.2,rnd(.5)),.8,.35);}}};

/* ---------- Phénix céleste (palais céleste) : oiseau d'or et de feu, grandes ailes, longues plumes de queue ---------- */
BEAST.phenix={make(kind){const K=beastKit(),{mk,glow,S,Cn,Cy,grp,rig}=K;
  const gold=mk(0xf2b53a,{roughness:.45,metalness:.25}),white=mk(0xfff4dc,{roughness:.6}),red=mk(0xe8502a,{roughness:.6,side:THREE.DoubleSide}),
    beak=mk(0xffd77a,{metalness:.5,roughness:.3}),fea=mk(0xffc84a,{roughness:.6,side:THREE.DoubleSide}),eye=glow(0x4fe8ff),fire=glow(0xfff0a0);
  S(.6,gold,0,1.55,0,.85,.9,1.2);S(.45,white,0,1.5,.32,.8,.9,.6);
  S(.24,gold,0,2.02,.4,1,1.3,1);
  const head=grp(0,2.38,.55);S(.3,gold,0,0,0,1,.95,1.05,head);Cn(.1,.34,beak,0,-.05,.36,Math.PI/2,0,0,head,6);
  for(const s of[-1,1])S(.05,eye,.16*s,.06,.2,1,1,1,head);
  for(let i=0;i<3;i++)Cn(.05,.5-i*.08,red,0,.25,-.05-i*.1,-.5-i*.3,0,0,head,5);
  const legs=[-1,1].map(s=>{const p=grp(.25*s,1.08,0);Cy(.05,.05,.75,beak,0,-.42,0,p,6);for(const c of[-1,0,1])Cn(.03,.18,beak,c*.07,-.8,.1,Math.PI*.55,c*.4,0,p,5);return p;});
  const W=wingPair(K,fea,beak,red,[[0,0,0],[2.2,.6,-.1],[2.0,-.05,-.75],[1.35,-.35,-1.05],[.5,-.2,-.85]],.38,1.85,.1);
  const tail=[];for(let i=0;i<5;i++){const g=grp(0,1.35,-.6);g.rotation.set(-.3,(i-2)*.28,0);const pl=Cn(.13,1.7,i%2?red:fea,0,0,-.85,-Math.PI/2,0,0,g,6);pl.scale.z=.25;S(.08,fire,0,0,-1.75,1,1,1,g);tail.push(g);}
  return K.finish(kind,{legs,arms:[grp(0,0,0),grp(0,0,0)],mouth:head,parts:{W,tail,head}},2.4);},
 pose(e,h){const P=h.parts;flapWings(e,P.W,.5,3.2);P.tail.forEach((g,i)=>{g.rotation.y=(i-2)*.28+Math.sin(clock*2.5+i)*.06;g.rotation.x=-.3+Math.sin(clock*2)*.05;});
  P.head.rotation.x=e.breath>0||(e.spWind>0&&e.spKind==='breath')?.25:Math.sin(clock*1.7)*.05;
  if(!LOWGFX&&Math.random()<.12){const p=new V3();P.tail[2].children[1].getWorldPosition(p);spawnP(p,0xffd04a,new V3(rnd(.4),.6,rnd(.4)),.6,.4);}}};
