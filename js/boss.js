/* Fantasy Arena.io · Mode Boss : un boss par arène
   Toi et deux alliés affrontez le boss de chaque arène, dans l'ordre des arènes : vaincre un boss débloque le suivant.
   Chaque boss est une créature de son arène (golem, panda, dragon, grizzli, scorpion, spectre, phénix) avec ses attaques spéciales :
     slam   : onde de choc autour de lui (annoncée par un cercle au sol)
     charge : fonce en ligne droite sur sa cible (annoncée par une flèche au sol)
     volley : salve de projectiles en éventail ou en cercle
     summon : invoque des serviteurs squelettes
     breath : souffle en cône qui suit lentement la cible
     leap   : bond ou envol, puis atterrissage en onde de choc sur le cercle annoncé
   Sous la moitié de sa vie, le boss est enragé : attaques spéciales plus fréquentes.
   Fichier chargé dans l'ordre par index.html : les fichiers partagent les mêmes variables globales. */

const BEAST={};   // créatures dessinées en formes simples : dragon (ci-dessous), les autres dans js/betes.js
const BOSSES=[
  {id:'temple', n:'Golem des lanternes',beast:'golem',aura:0xff9a3a,
   hp:1800,dmg:18,speed:3.6,scale:1.25,cd:1.6,range:2.8,rad:1.3,sp:['slam','charge','volley'],spCd:5.6,slam:{r:5,col:0xffa040},volley:{n:8,ring:1,col:0xffb040,dmg:14,sp:10}},
  {id:'bambou', n:'Panda colosse',beast:'panda',aura:0x5fd86a,
   hp:2600,dmg:21,speed:4.3,scale:1.25,cd:1.2,range:2.6,rad:1.2,sp:['charge','volley','slam'],spCd:5.1,slam:{r:4.6,col:0x7de05a},volley:{n:5,fan:.9,col:0x7de05a,dmg:15,sp:15}},
  {id:'volcan', n:'Dragon de lave',beast:'dragon',aura:0xff4a1a,
   hp:3500,dmg:24,speed:3.8,scale:1.45,cd:1.6,range:2.4,rad:1.5,sp:['breath','volley','leap'],spCd:4.7,volley:{n:10,ring:1,col:0xff7a2a,dmg:16,sp:11},
   breath:{col:[0xff7a1a,0xffd04a],tele:0xff5a1a},leap:{h:4.2,r:4.6,col:0xff5a1a}},
  {id:'neige',  n:'Grizzli des glaces',beast:'grizzli',aura:0x7fd8ff,
   hp:4500,dmg:27,speed:4.5,scale:1.35,cd:1.4,range:2.6,rad:1.3,sp:['slam','leap','volley'],spCd:4.3,slam:{r:5,col:0x9fe8ff,slow:2.2},
   leap:{h:1.8,r:4,col:0x9fe8ff,slow:1.5},volley:{n:7,fan:1.1,col:0xaef0ff,dmg:15,sp:14,slow:1.6}},
  {id:'desert', n:'Scorpion des sables',beast:'scorpion',aura:0xffb040,
   hp:5700,dmg:30,speed:4.9,scale:1.3,cd:1.3,range:2.8,rad:1.5,sp:['charge','volley','slam'],spCd:4.0,slam:{r:4.6,col:0xffc060},
   volley:{n:6,fan:1.2,col:0x9dff4a,dmg:12,sp:14,poison:{dps:8,t:3}}},
  {id:'tombes', n:'Spectre des tombes',beast:'spectre',aura:0x9a4aff,
   hp:7000,dmg:33,speed:4.4,scale:1.3,cd:1.5,range:2.8,rad:1.2,sp:['summon','slam','volley'],spCd:3.7,slam:{r:5,col:0x5dff9a},volley:{n:12,ring:1,col:0x5dff9a,dmg:16,sp:10}},
  {id:'celeste',n:'Phénix céleste',beast:'phenix',aura:0xffd76a,
   hp:8500,dmg:37,speed:5.0,scale:1.35,cd:1.3,range:2.7,rad:1.4,sp:['leap','breath','volley'],spCd:3.4,
   leap:{h:5,r:5,col:0xffd76a},breath:{col:[0xfff0a0,0xffb040],tele:0xffd76a},volley:{n:12,ring:1,col:0xfff0a0,dmg:18,sp:12}}];
/* chaque boss devient un type de monstre (stats dans MON ; apparence : BEAST[beast]) */
BOSSES.forEach((B,i)=>{const k='B_'+B.id;B.k=k;B.i=i;
  MON[k]={n:B.n,hp:B.hp,speed:B.speed,dmg:B.dmg,range:B.range,cd:B.cd,scale:B.scale,col:B.aura,boss:true,beast:B.beast};});
/* rang de difficulté : chaque boss est plus fort que le précédent, et ses récompenses grandissent dans la même proportion
   (×1 pour le premier, ×4 pour le dernier). Utilisé par bossEnd, l'écran de fin (partie.js), la liste des boss et le serveur (anticheat.js). */
const bossMul=i=>1+i*.5;
function bossReward(i,win){const m=bossMul(i);
  return win?{gold:Math.round(80*m),xp:Math.round(150*m),n:i>=4?3:2,luck:1.25+i*.12,fGold:Math.round(150*m),fCry:Math.round(10*m)}
            :{gold:Math.round(25*m),xp:Math.round(60*m),n:1,luck:1,fGold:0,fCry:0};}
const isBossKind=k=>k==='boss'||!!(MON[k]&&MON[k].boss);

if(!save.boss||typeof save.boss!=='object')save.boss={beat:[]};if(!Array.isArray(save.boss.beat))save.boss.beat=[];
const bossOpen=i=>i===0||save.boss.beat.includes(BOSSES[i].id)||save.boss.beat.includes(BOSSES[i-1].id);
let bossSel=0,bossFight=null;
const bossArena=()=>BOSSES[bossSel].id;

/* ---------- choix du boss ---------- */
function bossPick(){const fst=BOSSES.findIndex(B=>!save.boss.beat.includes(B.id));
  $('#sheet').innerHTML=`<div class="dbox bpick"><h2>Boss des arènes</h2><p class="sum">Affronte le boss de chaque arène avec tes deux alliés. Chaque victoire débloque le boss suivant.</p><div class="blist">`
    +BOSSES.map((B,i)=>{const beat=save.boss.beat.includes(B.id),open=bossOpen(i),M=CARTES.MAPS[B.id];
      return `<button class="bcard${beat?' beat':''}${open?'':' lk'}${i===fst?' next':''}" data-bs="${i}" ${open?'':'disabled'} style="--bc:${hex(B.aura)}">`
        +`<span class="bico">${svg(open?ICO.skull:ICO.lock)}</span><span class="grow"><b>${B.n}</b><small>${M?M.n:''}</small>`
        +`<span class="bdif" title="Difficulté">${'★'.repeat(i+1)}<i>${'★'.repeat(BOSSES.length-1-i)}</i></span>`
        +`<span class="brew">${(R=>`<span class="cur gold">+${R.gold}</span> par victoire${beat?'':` · 1<sup>re</sup> fois <span class="cur gold">+${R.fGold}</span> <span class="cur cry">+${R.fCry}</span>`}`)(bossReward(i,true))}</span></span>`
        +`<span class="bst">${beat?`${svg(ICO.check,'mini')} Vaincu`:open?(i===fst?'À affronter':''):'Verrouillé'}</span></button>`;}).join('')
    +`</div><button class="go alt" id="shx">Fermer</button></div>`;
  $('#sheet').classList.remove('hide');}
$('#sheet').addEventListener('click',ev=>{const b=ev.target.closest('[data-bs]');if(!b||b.disabled)return;bossSel=+b.dataset.bs;$('#sheet').classList.add('hide');sfx('click');start('boss');});

/* ---------- mise en place de la partie (appelée par start) ---------- */
function bossSetup(pr,others){const B=BOSSES[bossSel];
  for(const [c,n,col] of [[others[0],'Lin',0x2e7d5b],[others[1],'Hana',0x8a6d2a]]){const as=pr.lvl>=SPEC_L?pick(SPECS[c]).id:null,e=makeEnt(c,n,false,col,'hero',null,null,{tier:tierOf(pr.lvl,as),spec:as,skinId:botSkin(c)});applyStats(e,pr.lvl,as);e.atkM*=.85;ents.push(e);}
  ents.forEach((e,i)=>place(e,new V3((i-1)*2.6,0,7)));
  const pl=save.prog[chosen].lvl,e=makeEnt('monstre',B.n,false,0,'mon',B.k);
  e.maxHp=Math.round(B.hp*(.7+.3*save.diff)*(1+(pl-1)*.015));   /* les héros gagnent déjà en force avec le niveau */
  e.hp=e.maxHp;e.atkM=save.diff*(1+(pl-1)*.012);e.lvl=(bossSel+1)*5;if(B.rad)e.rad=B.rad;place(e,new V3(0,0,-8));e.face=0;e.ghost=1.2;ents.push(e);
  bossFight={B,e,spT:3,spI:0,rage:false,t:0};
  bossBar(true);banner(`${B.n} vous attend !`,2.5);sfx('roar');}
function bossBar(on){let el=$('#bossbar');if(!el){el=document.createElement('div');el.id='bossbar';el.innerHTML='<b></b><div class="bb"><i></i></div>';document.body.appendChild(el);}
  el.classList.toggle('hide',!on);if(on&&bossFight){el.querySelector('b').textContent=bossFight.B.n;el.style.setProperty('--bc',hex(bossFight.B.aura));}}

/* ---------- déroulement (appelé à chaque image) ---------- */
function bossTick(dt){const f=bossFight;if(!f)return;f.t+=dt;
  const el=$('#bossbar');if(el)el.querySelector('i').style.width=Math.max(0,f.e.hp/f.e.maxHp*100)+'%';
  if(ents.filter(e=>e.team==='hero'&&!e.summon).every(e=>e.dead)){endGame(false);return;}
  if(f.e.dead){for(const m of ents)if(m.monster&&!m.summon&&!m.dead&&m!==f.e)die(m,null);endGame(true);return;}
  if(!f.rage&&f.e.hp<f.e.maxHp*.5){f.rage=true;banner(`${f.B.n} est enragé${f.B.f?'e':''} !`,2);sfx('roar');ringFx(f.e.pos,.5,6,f.B.aura,.5);if(player&&flat(f.e.pos,player.pos)<12)shake=.35;}}

/* IA des attaques spéciales ; renvoie true quand le boss est occupé (pas d'attaque normale cette image) */
function bossAI(e,M,t,d,dir,dt){const f=bossFight;if(!f||f.e!==e)return false;const B=f.B;
  if(e.chg){const c=e.chg;c.t-=dt;e.mv.copy(c.dir);e.face=Math.atan2(c.dir.x,c.dir.z);
    if(Math.random()<.6)spawnP(e.pos.clone().setY(.4),B.aura,new V3(rnd(1),1,rnd(1)),.5,.5);
    for(const o of ents)if(o.team!==e.team&&!o.dead&&!c.hit.has(o)&&flat(e.pos,o.pos)<e.rad+o.rad+.6){c.hit.add(o);hit(e,o,M.dmg*1.4,{kb:c.dir,kbF:2.6,stun:.4});}
    if(c.t<=0||CARTES.hitsObst(OBST,e.pos.x+c.dir.x*1.5,e.pos.z+c.dir.z*1.5)||Math.hypot(e.pos.x,e.pos.z)>R-2.5){e.chg=null;e.spdM=1;ringFx(e.pos,.3,2.6,B.aura,.3);}
    return true;}
  if(e.leap){dragonLeap(e,M,dt);return true;}
  if(e.breath>0){dragonBreath(e,M,t,dt);return true;}
  if(e.spWind>0){e.spWind-=dt;e.mv.set(0,0,0);if(e.spWind<=0)bossFire(e,M,e.spKind,e.spDir);return true;}
  f.spT-=dt;if(f.spT>0||!t)return false;
  const kind=B.sp[f.spI%B.sp.length];
  if((kind==='slam'&&d>6.5)||(kind==='breath'&&d>8))return false;   // l'onde de choc n'a de sens qu'au contact : on attend d'être proche
  f.spI++;f.spT=B.spCd*(f.rage?.65:1)*(.85+Math.random()*.3);e.spKind=kind;e.spDir=dir.clone();
  if(kind==='slam'){const S=B.slam||{r:4.8,col:0xff3a2a};e.spWind=.9;anim(e,'nova',.9);tele(e.pos,S.r,S.col,.9);}
  else if(kind==='charge'){e.spWind=.75;anim(e,'nova',.75);teleLine(e,dir,10,B.aura,.75);}
  else if(kind==='volley'){e.spWind=.55;anim(e,'nova',.55);ringFx(e.pos,.3,2.2,(B.volley||{}).col||B.aura,.55);}
  else if(kind==='summon'){e.spWind=.8;anim(e,'nova',.8);ringFx(e.pos,.5,3.2,B.aura,.8);}
  else if(kind==='breath'){e.spWind=.8;teleCone(e,dir,BREATH.r,BREATH.a,(B.breath||{}).tele||B.aura,.8);sfx('roar');}
  else if(kind==='leap'){e.spWind=.6;e.spDir=t.pos.clone();anim(e,'nova',.6);}
  e.face=Math.atan2(dir.x,dir.z);return true;}
function bossFire(e,M,kind,dir){const B=bossFight.B;
  if(kind==='slam'){const S=B.slam||{r:4.8,col:0xff3a2a};ringFx(e.pos,.5,S.r+.2,S.col,.4);burst(e.pos,S.col,LOWGFX?16:34,8,.6,.8,.6);sfx('boom',e);if(player&&flat(e.pos,player.pos)<10)shake=.3;
    for(const o of ents)if(o.team!==e.team&&!o.dead&&flat(e.pos,o.pos)<S.r+o.rad)hit(e,o,M.dmg*1.3,{kb:away(e,o),kbF:3,slow:S.slow});}
  else if(kind==='charge'){e.chg={t:.6,dir:dir.clone(),hit:new Set()};e.spdM=3.4;sfx('swing',e);}
  else if(kind==='breath'){e.breath=1.5;e.brT=0;e.brDir=dir.clone();e.brCol=(B.breath||{}).col||[B.aura,0xffffff];}
  else if(kind==='leap'){const to=dir.clone();const r=Math.hypot(to.x,to.z);if(r>R-4)to.multiplyScalar((R-4)/r);const L=B.leap||{};
    e.leap={t:0,dur:1.15,from:e.pos.clone(),to,h:L.h??3,r:L.r??LEAP_R,col:L.col??B.aura,slow:L.slow};tele(to,e.leap.r,e.leap.col,1.15);sfx('swing',e);}
  else if(kind==='volley'){const V=B.volley||{n:6,fan:1,col:B.aura,dmg:14,sp:13};sfx('swing',e);
    for(let i=0;i<V.n;i++){const a=V.ring?i/V.n*TAU:Math.atan2(dir.x,dir.z)+(V.n>1?(i/(V.n-1)-.5)*V.fan:0);bossBolt(e,new V3(Math.sin(a),0,Math.cos(a)),V);}}
  else if(kind==='summon'){const n=ents.filter(o=>o.monster&&!o.summon&&!o.dead&&o!==e).length;
    for(let i=0;i<Math.min(2,5-n);i++){const a=Math.random()*TAU,m=makeEnt('monstre','Serviteur',false,0,'mon','imp');
      m.maxHp=Math.round(MON.imp.hp*1.6*(1+bossSel*.15));m.atkM=e.atkM*(1+bossSel*.08);place(m,new V3(e.pos.x+Math.cos(a)*3,0,e.pos.z+Math.sin(a)*3));m.ghost=.6;ents.push(m);burst(m.pos,B.aura,18,5,1,.8,.6);}
    sfx('roar');}}
/* annonces au sol : cercle (onde de choc) et bande (charge) qui se remplissent jusqu'au coup */
function tele(p,r,col,dur){const m=add(new THREE.CircleGeometry(r,40),addMat(col),p.x,.05,p.z);m.rotation.x=-Math.PI/2;
  fx.push({m,t:0,dur,upd:k=>{m.scale.setScalar(.2+k*.8);m.material.opacity=.12+k*.3;}});}
function teleLine(e,dir,len,col,dur){const m=add(new THREE.PlaneGeometry(1.6,len),addMat(col),e.pos.x+dir.x*len/2,.05,e.pos.z+dir.z*len/2);m.rotation.order='YXZ';m.rotation.set(-Math.PI/2,Math.atan2(dir.x,dir.z),0);
  fx.push({m,t:0,dur,upd:k=>{m.material.opacity=.1+k*.35;}});}
const boltGeo=new THREE.SphereGeometry(.22,10,8),boltMats={};
function bossBolt(e,d,V){const mat=boltMats[V.col]||(boltMats[V.col]=new THREE.MeshBasicMaterial({color:V.col}));const m=add(boltGeo,mat,e.pos.x+d.x*1.2,1.2,e.pos.z+d.z*1.2);
  projs.push({m,d,sp:V.sp,left:18,owner:e,dmg:Math.round(V.dmg*(bossFight?bossFight.B.dmg/22:1)),slow:V.slow,poison:V.poison,hitS:new Set(),col:V.col,trail:.6});}

/* ---------- Dragon de lave (Cratère du volcan) ----------
   Dessiné en formes simples (pas de modèle 3D) : corps, cou, tête à mâchoire mobile, cornes, ailes, queue en 6 anneaux, 4 pattes.
   Attaques : souffle de feu en cône (brûle tant qu'on reste dedans), envol puis atterrissage fracassant, pluie de boules de feu. */
const BREATH={r:7.5,a:.5},LEAP_R=4.6;
function makeDragon(kind){const M=MON[kind],root=new THREE.Group(),rig=new THREE.Group();root.add(rig);const mats=[];
  const mk=(c,o)=>{const m=std(c,o);m.color.convertSRGBToLinear();mats.push(m);return m;};   // couleurs en sRGB, comme le reste de l'affichage
  const scale=mk(0x8a1a10,{roughness:.5}),dark=mk(0x4a0e0a,{roughness:.6}),belly=mk(0xe8a43a,{roughness:.6}),horn=mk(0x2a1a14,{roughness:.35}),
    wingM=mk(0xd2481e,{roughness:.8,side:THREE.DoubleSide}),eye=new THREE.MeshBasicMaterial({color:0xffd040}),fire=new THREE.MeshBasicMaterial({color:0xff9a2a});wingM.color.setHex(0xc03a18).convertSRGBToLinear();
  const sph=(r,m,x,y,z,sx,sy,sz,p=rig)=>{const o=add(G.sph(r,16,12),m,x,y,z,p);o.scale.set(sx,sy,sz);return o;};
  // corps, ventre et crête dorsale
  sph(.7,scale,0,1.15,0,.86,.74,1.45);sph(.6,belly,0,1.0,.14,.78,.6,1.22);
  for(let i=0;i<6;i++){const z=.75-i*.32,c=add(new THREE.ConeGeometry(.09,.32-i*.02,6),horn,0,1.72-Math.abs(i-1.5)*.05,z,rig);c.rotation.x=-.35;}
  // cou et tête
  const neck=new THREE.Group();neck.position.set(0,1.4,.8);neck.rotation.x=.7;rig.add(neck);
  add(G.cyl(.22,.32,1,10),scale,0,.45,0,neck);for(let i=0;i<3;i++){const c=add(new THREE.ConeGeometry(.06,.2,5),horn,0,.25+i*.28,-.22,neck);c.rotation.x=-.9;}
  const head=new THREE.Group();head.position.set(0,.98,0);head.rotation.x=-.7;neck.add(head);
  sph(.3,scale,0,0,0,1,.85,1.15,head);const snout=add(new THREE.BoxGeometry(.28,.17,.46),scale,0,-.05,.36,head);snout.rotation.x=.08;
  for(const s of[-1,1]){add(G.sph(.055,8,6),eye,.17*s,.1,.18,head);add(G.sph(.03,6,4),fire,.08*s,0,.65,head);   // yeux et naseaux incandescents
    const h1=add(new THREE.ConeGeometry(.07,.5,7),horn,.17*s,.22,-.12,head);h1.rotation.set(-1.1,0,-.35*s);
    const h2=add(new THREE.ConeGeometry(.04,.26,6),horn,.27*s,.05,-.05,head);h2.rotation.set(-1.3,0,-.9*s);}
  const jaw=new THREE.Group();jaw.position.set(0,-.12,.05);head.add(jaw);add(new THREE.BoxGeometry(.3,.09,.5),dark,0,-.03,.3,jaw);
  for(const s of[-1,1])for(let i=0;i<3;i++){const t=add(new THREE.ConeGeometry(.025,.08,4),belly,.11*s,.04,.18+i*.15,jaw);}
  const glow=add(G.sph(.12,8,6),fire,0,-.04,.4,head);glow.visible=false;   // braise dans la gueule pendant le souffle
  // pattes : arrière (legs, pour la marche) et avant (arms)
  const leg=(x,y,z,big)=>{const p=new THREE.Group();p.position.set(x,y,z);rig.add(p);sph(big?.26:.2,scale,0,-.2,0,1,1.5,1,p);
    add(G.cyl(.12,.09,.5,8),dark,0,-.6,.04,p);const f=sph(.15,dark,0,-.85,.12,1.1,.5,1.5,p);
    for(const c of[-1,0,1]){const cl=add(new THREE.ConeGeometry(.035,.14,5),horn,c*.07,-.88,.33,p);cl.rotation.x=Math.PI/2;}return p;};
  const legs=[leg(-.48,.95,-.55,1),leg(.48,.95,-.55,1)],arms=[leg(-.44,.95,.6),leg(.44,.95,.6)];
  // ailes : os du bras et 3 doigts, membrane tendue entre eux (même forme, retournée pour l'aile gauche)
  const wg=new THREE.BufferGeometry(),P=[[0,0,0],[1.9,.5,-.15],[1.55,-.25,-.75],[1.05,-.45,-1.05],[.45,-.3,-.9]],v=[];
  for(let i=1;i<P.length-1;i++)v.push(...P[0],...P[i],...P[i+1]);wg.setAttribute('position',new THREE.Float32BufferAttribute(v,3));wg.computeVertexNormals();
  const wings=[];for(const s of[-1,1]){const w=new THREE.Group();w.position.set(.42*s,1.62,.25);w.scale.x=s;rig.add(w);
    add(wg,wingM,0,0,0,w);for(let i=1;i<P.length-1;i++){const [x,y,z]=P[i],L=Math.hypot(x,y,z),b=add(G.cyl(.035,.05,L,5),dark,x/2,y/2,z/2,w);
      b.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(x,y,z).normalize());}
    add(new THREE.ConeGeometry(.05,.22,5),horn,P[1][0],P[1][1]+.08,P[1][2],w);wings.push(w);}
  // queue : 6 anneaux de plus en plus fins, chacun accroché au précédent, et une pointe en fer de lance
  const tail=[];let par=rig;for(let i=0;i<6;i++){const g=new THREE.Group();g.position.set(0,i?0:1.05,i?-.38:-.95);par.add(g);
    sph(.26-i*.035,scale,0,0,-.2,1,.85,1.4,g);if(i<5){const c=add(new THREE.ConeGeometry(.05,.18,5),horn,0,.2-i*.025,-.2,g);c.rotation.x=-.4;}tail.push(g);par=g;}
  const tip=add(new THREE.ConeGeometry(.16,.34,4),horn,0,0,-.35,par);tip.rotation.x=-Math.PI/2;tip.scale.set(1,1,.35);
  const blob=add(blobGeo,blobMat,0,.02,0,root);blob.rotation.x=-Math.PI/2;blob.scale.setScalar(2.4);
  const fr=add(footGeo,addMat(0xff5a4a),0,.04,0,root);fr.material.opacity=.7;fr.rotation.x=-Math.PI/2;fr.scale.setScalar(2.2);
  root.scale.setScalar(M.scale);
  return {root,rig,legs,arms,mats,orb:null,kind,mouth:head,drag:{neck,head,jaw,glow,wings,tail}};}
BEAST.dragon={make:makeDragon,pose:dragonPose};
/* pose propre à chaque créature, appelée par combat.js après la pose commune ; bond ou envol : hauteur selon la créature */
function beastPose(e,h,dt){const P=BEAST[h.bst];if(P&&P.pose)P.pose(e,h,dt);
  if(e.leap)h.rig.position.y=Math.sin(Math.min(1,e.leap.t/e.leap.dur)*Math.PI)*e.leap.h;}
function makeBeast(kind){const H=BEAST[MON[kind].beast].make(kind);H.bst=MON[kind].beast;return H;}
/* animation propre au dragon, après la pose commune (combat.js) : ailes, queue, cou, mâchoire, envol */
function dragonPose(e,h,dt){const D=h.drag,t=clock,fly=e.leap?Math.sin(Math.min(1,e.leap.t/e.leap.dur)*Math.PI):0,br=e.breath>0||(e.spWind>0&&e.spKind==='breath');
  const flap=fly?Math.sin(t*14)*.7:Math.sin(t*2.6)*.18+(e.spWind>0&&e.spKind==='leap'?-.6:0);
  D.wings.forEach((w,i)=>{w.rotation.z=(i?1:-1)*(.45+flap);w.rotation.y=(i?1:-1)*.3;});   // aile gauche retournée (scale.x=-1) : angles opposés
  D.tail.forEach((g,i)=>{g.rotation.y=Math.sin(t*2.2-i*.7)*.22;g.rotation.x=i?.06:-.15;});
  D.neck.rotation.x=.7+(br?.35:Math.sin(t*1.8)*.05);D.head.rotation.x=-.7+(br?.15:0);
  D.jaw.rotation.x=br?.55:(e.animT>0&&e.animType==='slash'?.4*Math.sin((1-e.animT/e.animD)*Math.PI):.05);D.glow.visible=br;
  h.arms[0].rotation.x*=.4;h.arms[1].rotation.x*=.4;   // pattes avant : pas de grands moulinets comme un héros
}
/* souffle de feu : le dragon tourne lentement vers sa cible, brûle tout ce qui est dans le cône */
function dragonBreath(e,M,t,dt){e.breath-=dt;e.brT-=dt;e.mv.set(0,0,0);
  if(t){const want=Math.atan2(t.pos.x-e.pos.x,t.pos.z-e.pos.z),cur=Math.atan2(e.brDir.x,e.brDir.z),a=lerpA(cur,want,1-Math.exp(-1.6*dt));e.brDir.set(Math.sin(a),0,Math.cos(a));}
  e.face=Math.atan2(e.brDir.x,e.brDir.z);const mo=new V3();if(e.h.mouth)e.h.mouth.getWorldPosition(mo);else mo.set(e.pos.x,2.5,e.pos.z);const bc=e.brCol||[0xff7a1a,0xffd04a];
  for(let i=0;i<(LOWGFX?2:5);i++){const s=7+Math.random()*5,sp=(Math.random()-.5)*BREATH.a*1.6,c=Math.cos(sp),n=Math.sin(sp),dx=e.brDir.x*c-e.brDir.z*n,dz=e.brDir.x*n+e.brDir.z*c;
    spawnP(mo,Math.random()<.5?bc[0]:bc[1],new V3(dx*s,-mo.y/1.1+Math.random(),dz*s),.9,.9+Math.random()*.6);}
  if(Math.random()<.3)sfx('swing',e);
  if(e.brT<=0){e.brT=.22;for(const o of ents){if(o.team===e.team||o.dead)continue;const dx=o.pos.x-e.pos.x,dz=o.pos.z-e.pos.z,d=Math.hypot(dx,dz);
      if(d<BREATH.r+o.rad&&d>.01&&Math.acos(Math.max(-1,Math.min(1,(dx*e.brDir.x+dz*e.brDir.z)/d)))<BREATH.a)hit(e,o,M.dmg*.32,{dot:true});}}}
/* envol : le dragon s'élève, plane jusqu'au cercle annoncé et retombe en onde de choc */
function dragonLeap(e,M,dt){const L=e.leap;L.t+=dt;e.mv.set(0,0,0);const k=Math.min(1,L.t/L.dur),q=k*k*(3-2*k);
  e.pos.set(L.from.x+(L.to.x-L.from.x)*q,0,L.from.z+(L.to.z-L.from.z)*q);e.face=Math.atan2(L.to.x-L.from.x,L.to.z-L.from.z);e.ghost=k<.9?.1:0;
  if(k>=1){e.leap=null;ringFx(e.pos,.5,L.r+.3,L.col,.45);burst(e.pos,L.col,LOWGFX?20:44,9,.6,.9,.7);sfx('boom',e);if(player&&flat(e.pos,player.pos)<12)shake=.45;
    for(const o of ents)if(o.team!==e.team&&!o.dead&&flat(e.pos,o.pos)<L.r+o.rad)hit(e,o,M.dmg*1.5,{kb:away(e,o),kbF:3.4,stun:.5,slow:L.slow});}}
function teleCone(e,dir,r,a,col,dur){const m=add(new THREE.CircleGeometry(r,32,Math.PI/2-a,a*2),addMat(col),e.pos.x,.06,e.pos.z);m.rotation.order='YXZ';m.rotation.set(-Math.PI/2,Math.atan2(dir.x,dir.z)+Math.PI,0);
  fx.push({m,t:0,dur,upd:k=>{m.material.opacity=.12+k*.33;}});}

/* ---------- fin de partie : récompenses (appelée par endGame) ---------- */
function bossEnd(win){const B=bossFight.B,first=win&&!save.boss.beat.includes(B.id);
  const W=bossReward(B.i,true);if(first){save.boss.beat.push(B.id);save.gold+=W.fGold;save.cry+=W.fCry;track('boss_first',{id:B.id});}
  if(win&&B.i+1<BOSSES.length)bossSel=B.i+1;bossBar(false);bossFight=null;
  return {first,gold:W.fGold,cry:W.fCry,next:win&&B.i+1<BOSSES.length?BOSSES[B.i+1]:null};}
