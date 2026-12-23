/* Fantasy Arena.io · Mode Boss : un boss par arène
   Toi et deux alliés affrontez le boss de chaque arène, dans l'ordre des arènes : vaincre un boss débloque le suivant.
   Chaque boss a son apparence (squelette, armes, couleur, yeux, aura) et ses attaques spéciales :
     slam   : onde de choc autour de lui (annoncée par un cercle au sol)
     charge : fonce en ligne droite sur sa cible (annoncée par une flèche au sol)
     volley : salve de projectiles en éventail ou en cercle
     summon : invoque des serviteurs squelettes
   Sous la moitié de sa vie, le boss est enragé : attaques spéciales plus fréquentes.
   Fichier chargé dans l'ordre par index.html : les fichiers partagent les mêmes variables globales. */

const BOSSES=[
  {id:'temple', n:'Gardien des lanternes',m:'skel_warrior',r:'Skeleton_Axe',l:'Skeleton_Shield_Small_A',tint:0xffc890,eyes:0xffb040,aura:0xff8a3a,
   hp:2200,dmg:20,speed:4.2,scale:2,cd:1.5,range:2.4,sp:['slam','charge'],spCd:5.5},
  {id:'bambou', n:'Spectre des bambous',m:'skel_minion',r:'Skeleton_Blade',l:'Skeleton_Blade',tint:0xa8ffb0,eyes:0x7dffa0,aura:0x3dff7a,
   hp:2500,dmg:18,speed:5.4,scale:2,cd:1.1,range:2.2,sp:['charge','volley'],spCd:5,volley:{n:5,fan:.9,col:0x7dffa0,dmg:14,sp:15}},
  {id:'volcan', n:'Roi de lave',m:'skel_warrior',r:'Skeleton_Axe',tint:0xff8a6a,eyes:0xffd040,aura:0xff4a1a,
   hp:3100,dmg:26,speed:3.9,scale:2.3,cd:1.6,range:2.6,sp:['slam','volley'],spCd:5,slam:{r:5.4,col:0xff5a1a},volley:{n:10,ring:1,col:0xff7a2a,dmg:16,sp:11}},
  {id:'neige',  n:'Reine du givre',f:1,m:'skel_mage',r:'Skeleton_Staff',tint:0xbfe8ff,eyes:0x9fe8ff,aura:0x7fd8ff,
   hp:3500,dmg:20,speed:4.3,scale:2.1,cd:1.4,range:2.5,sp:['volley','slam'],spCd:4.6,slam:{r:5,col:0x9fe8ff,slow:2.2},volley:{n:7,fan:1.1,col:0xaef0ff,dmg:15,sp:14,slow:1.6}},
  {id:'desert', n:'Pharaon des sables',m:'skel_mage',r:'Skeleton_Staff',tint:0xffe0a0,eyes:0xffc040,aura:0xffb040,
   hp:4000,dmg:22,speed:4,scale:2.2,cd:1.5,range:2.5,sp:['summon','volley'],spCd:5,volley:{n:8,fan:1.4,col:0xffd04a,dmg:16,sp:13}},
  {id:'tombes', n:'Seigneur des âmes',m:'skel_mage',r:'Skeleton_Staff',tint:0xd0b0ff,eyes:0x5dffa0,aura:0x9a4aff,
   hp:4600,dmg:24,speed:4.1,scale:2.3,cd:1.5,range:2.6,sp:['summon','slam','volley'],spCd:4.6,slam:{r:5,col:0x5dffa0},volley:{n:12,ring:1,col:0x5dffa0,dmg:16,sp:10}},
  {id:'celeste',n:'Empereur céleste',m:'skel_warrior',r:'Skeleton_Blade',l:'Skeleton_Shield_Small_A',tint:0xfff4d0,eyes:0xffffff,aura:0xffd76a,
   hp:5400,dmg:26,speed:4.6,scale:2.4,cd:1.3,range:2.7,sp:['charge','slam','volley'],spCd:4.2,slam:{r:5.6,col:0xffd76a},volley:{n:9,fan:1.6,col:0xfff0a0,dmg:18,sp:15}}];
/* chaque boss devient un type de monstre (stats dans MON, apparence dans MON_MODEL) */
BOSSES.forEach((B,i)=>{const k='B_'+B.id;B.k=k;B.i=i;
  MON[k]={n:B.n,hp:B.hp,speed:B.speed,dmg:B.dmg,range:B.range,cd:B.cd,scale:B.scale,col:B.aura,boss:true};
  MON_MODEL[k]={m:B.m,r:B.r,l:B.l,tint:B.tint,eyes:B.eyes,aura:B.aura,clips:B.m==='skel_mage'?{slash:'2H_Melee_Attack_Chop',nova:'Spellcast_Summon'}:{slash:'1H_Melee_Attack_Chop',nova:'1H_Melee_Attack_Slice_Horizontal'}};});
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
        +`<span class="bico">${svg(open?ICO.skull:ICO.lock)}</span><span class="grow"><b>${B.n}</b><small>${M?M.n:''}</small></span>`
        +`<span class="bst">${beat?`${svg(ICO.check,'mini')} Vaincu`:open?(i===fst?'À affronter':''):'Verrouillé'}</span></button>`;}).join('')
    +`</div><button class="go alt" id="shx">Fermer</button></div>`;
  $('#sheet').classList.remove('hide');}
$('#sheet').addEventListener('click',ev=>{const b=ev.target.closest('[data-bs]');if(!b||b.disabled)return;bossSel=+b.dataset.bs;$('#sheet').classList.add('hide');sfx('click');start('boss');});

/* ---------- mise en place de la partie (appelée par start) ---------- */
function bossSetup(pr,others){const B=BOSSES[bossSel];
  for(const [c,n,col] of [[others[0],'Lin',0x2e7d5b],[others[1],'Hana',0x8a6d2a]]){const as=pr.lvl>=SPEC_L?pick(SPECS[c]).id:null,e=makeEnt(c,n,false,col,'hero',null,null,{tier:tierOf(pr.lvl,as),spec:as,skinId:botSkin(c)});applyStats(e,pr.lvl,as);e.atkM*=.85;ents.push(e);}
  ents.forEach((e,i)=>place(e,new V3((i-1)*2.6,0,7)));
  const pl=save.prog[chosen].lvl,e=makeEnt('monstre',B.n,false,0,'mon',B.k);
  e.maxHp=Math.round(B.hp*(.7+.3*save.diff)*(1+(pl-1)*.03));e.atkM=save.diff*(1+(pl-1)*.012);e.lvl=(bossSel+1)*5;place(e,new V3(0,0,-8));e.face=0;e.ghost=1.2;ents.push(e);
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
  if(e.spWind>0){e.spWind-=dt;e.mv.set(0,0,0);if(e.spWind<=0)bossFire(e,M,e.spKind,e.spDir);return true;}
  f.spT-=dt;if(f.spT>0||!t)return false;
  const kind=B.sp[f.spI%B.sp.length];
  if(kind==='slam'&&d>6.5)return false;   // l'onde de choc n'a de sens qu'au contact : on attend d'être proche
  f.spI++;f.spT=B.spCd*(f.rage?.65:1)*(.85+Math.random()*.3);e.spKind=kind;e.spDir=dir.clone();
  if(kind==='slam'){const S=B.slam||{r:4.8,col:0xff3a2a};e.spWind=.9;anim(e,'nova',.9);tele(e.pos,S.r,S.col,.9);}
  else if(kind==='charge'){e.spWind=.75;anim(e,'nova',.75);teleLine(e,dir,10,B.aura,.75);}
  else if(kind==='volley'){e.spWind=.55;anim(e,'nova',.55);ringFx(e.pos,.3,2.2,(B.volley||{}).col||B.aura,.55);}
  else if(kind==='summon'){e.spWind=.8;anim(e,'nova',.8);ringFx(e.pos,.5,3.2,B.aura,.8);}
  e.face=Math.atan2(dir.x,dir.z);return true;}
function bossFire(e,M,kind,dir){const B=bossFight.B;
  if(kind==='slam'){const S=B.slam||{r:4.8,col:0xff3a2a};ringFx(e.pos,.5,S.r+.2,S.col,.4);burst(e.pos,S.col,LOWGFX?16:34,8,.6,.8,.6);sfx('boom',e);if(player&&flat(e.pos,player.pos)<10)shake=.3;
    for(const o of ents)if(o.team!==e.team&&!o.dead&&flat(e.pos,o.pos)<S.r+o.rad)hit(e,o,M.dmg*1.3,{kb:away(e,o),kbF:3,slow:S.slow});}
  else if(kind==='charge'){e.chg={t:.6,dir:dir.clone(),hit:new Set()};e.spdM=3.4;sfx('swing',e);}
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
  projs.push({m,d,sp:V.sp,left:18,owner:e,dmg:V.dmg,slow:V.slow,hitS:new Set(),col:V.col,trail:.6});}

/* ---------- fin de partie : récompenses (appelée par endGame) ---------- */
function bossEnd(win){const B=bossFight.B,first=win&&!save.boss.beat.includes(B.id);
  if(first){save.boss.beat.push(B.id);save.gold+=150+B.i*100;save.cry+=10+B.i*5;track('boss_first',{id:B.id});}
  if(win&&B.i+1<BOSSES.length)bossSel=B.i+1;bossBar(false);bossFight=null;
  return {first,gold:150+B.i*100,cry:10+B.i*5,next:win&&B.i+1<BOSSES.length?BOSSES[B.i+1]:null};}
