/* Fantasy Arena.io · Économie : équipement, cosmétiques, passe, statistiques, pubs, niveaux
   Fichier chargé dans l'ordre par index.html : les fichiers partagent les mêmes variables globales. */

/* ---------- économie et équipement ---------- */
const RAR=[{n:'Commun',c:'#b9c2d0',m:1},{n:'Rare',c:'#4fa3ff',m:1.4},{n:'Épique',c:'#b979ff',m:1.9},{n:'Légendaire',c:'#ff9a2e',m:2.6},{n:'Mythique',c:'#ff4d6a',m:3.4}];
const SLOTS={arme:{n:'Arme',names:['Lame','Croc','Éclat','Serre'],st:{atk:6}},casque:{n:'Casque',names:['Heaume','Masque','Diadème'],st:{hp:16}},
  armure:{n:'Armure',names:['Cuirasse','Plastron','Robe de combat'],st:{hp:22,def:3}},bottes:{n:'Bottes',names:['Bottes','Sandales','Jambières'],st:{spd:3}}};
const SUF=[['de fer','de bronze','de cuir'],['de jade',"d'acier bleu",'du guetteur'],['du dragon','des brumes','du lotus noir'],['du phénix',"de l'empereur",'du tigre blanc'],['des neuf cieux',"du dragon d'or","de l'aube éternelle"]];
const PRICE=[60,150,380],PREM=300,PACKS=[{c:100,p:'0,99 €'},{c:550,p:'4,99 €'},{c:1200,p:'9,99 €'},{c:2500,p:'19,99 €'}];
const pick=a=>a[Math.floor(Math.random()*a.length)],uid=()=>Math.random().toString(36).slice(2,10);
/* ---------- pouvoirs des objets ----------
   À partir de Rare, un objet peut porter un pouvoir lié à une classe (toujours à partir d'Épique).
   Le pouvoir ne marche que si l'on joue cette classe ; les statistiques de base marchent pour toutes.
   Types : pct = s'ajoute (en %), mul = multiplie (+x %), cd = baisse la recharge, sec = secondes en plus, n = nombre en plus. */
const POW_SC=[0,1,1.5,2.2,3],POW_N=[0,2,2,4,4],POW_N1=[0,1,1,2,2];
const POW={
  guerrier:[{k:'life',y:'pct',b:.04,t:'Vol de vie {v}'},{k:'whirlHeal',y:'pct',b:.04,t:'Tourbillon : soin de {v} de ta vie'},{k:'s1Dmg',y:'mul',b:.12,t:'Tourbillon : {v} de dégâts'},{k:'s2',y:'cd',b:.08,t:'Charge du bouclier : {v} de recharge'}],
  mage:[{k:'s1R',y:'mul',b:.1,t:'Météore : {v} de zone'},{k:'freeze',y:'sec',b:.3,t:'Nova de givre : gèle {v}'},{k:'atkDmg',y:'mul',b:.1,t:'Orbes : {v} de dégâts'},{k:'s1',y:'cd',b:.08,t:'Météore : {v} de recharge'}],
  archer:[{k:'range',y:'mul',b:.08,t:'Flèches : {v} de portée'},{k:'volley',y:'n',t:'Volée : {v} flèches'},{k:'atkDmg',y:'mul',b:.1,t:'Flèches : {v} de dégâts'},{k:'dodge',y:'cd',b:.1,t:'Esquive : {v} de recharge'}],
  assassin:[{k:'poisonM',y:'mul',b:.15,t:'Poison : {v} de dégâts'},{k:'invisT',y:'sec',b:.3,t:'Invisibilité : {v}'},{k:'life',y:'pct',b:.03,t:'Vol de vie {v}'},{k:'daggers',y:'n',t:'Dagues empoisonnées : {v} dagues'}],
  ronin:[{k:'parryT',y:'sec',b:.25,t:'Garde parfaite : {v}'},{k:'s1Dmg',y:'mul',b:.12,t:'Iaijutsu : {v} de dégâts'},{k:'atkDmg',y:'mul',b:.08,t:'Katana : {v} de dégâts'},{k:'life',y:'pct',b:.03,t:'Vol de vie {v}'}],
  necro:[{k:'drain',y:'pct',b:.05,t:'Drain de vie {v}'},{k:'souls',y:'n1',t:'Âmes errantes : {v} âme'},{k:'s2R',y:'mul',b:.1,t:'Marque de mort : {v} de zone'},{k:'s2Dmg',y:'mul',b:.12,t:'Marque de mort : {v} de dégâts'}]};
const powVal=(P,r)=>P.y==='n'?POW_N[r]:P.y==='n1'?POW_N1[r]:+(P.b*POW_SC[r]).toFixed(3);
function powText(pw){const P=(POW[pw.c]||[]).find(x=>x.k===pw.k&&x.y===pw.y);if(!P)return '';const v=pw.v;
  const f=P.y==='sec'?`+${String(v).replace('.',',')} s`:P.y==='cd'?`−${Math.round(v*100)} %`:P.y==='n'||P.y==='n1'?`+${v}`:`+${Math.round(v*100)} %`;
  return P.t.replace('{v}',f).replace(' âme',v>1?' âmes':' âme');}
function genPow(r){if(r<1||(r===1&&Math.random()<.5))return null;const cs=Object.keys(POW),c=Math.random()<.6&&POW[chosen]?chosen:pick(cs),P=pick(POW[c]);
  return {c,k:P.k,y:P.y,v:powVal(P,r)};}
function applyPow(e){const m=e.mod;for(const k in save.eq){const pw=save.eq[k]&&save.eq[k].pw;if(!pw||pw.c!==e.cls)continue;   // pouvoirs des objets équipés pour cette classe
  if(pw.y==='cd')m.cd[pw.k]*=Math.max(.3,1-pw.v);else if(pw.y==='mul')m[pw.k]*=1+pw.v;else m[pw.k]+=pw.v;}
  m.life=Math.min(m.life,.3);m.whirlHeal=Math.min(m.whirlHeal,.35);m.drain=Math.min(m.drain,.8);for(const k in m.cd)m.cd[k]=Math.max(.45,m.cd[k]);}   // plafonds pour garder l'équilibre
/* ---------- coffres, garantie et forge ----------
   Coffre de fin de partie : commun, d'argent ou d'or selon la chance du combat (victoire, éliminations).
   Garantie : au bout de PITY coffres sans objet légendaire ou mythique, le coffre suivant en contient un.
   Forge : 3 objets de même rareté → 1 objet de la rareté au-dessus ; amélioration d'un objet avec de l'or (+1 à +5). */
// qualité du coffre selon le meilleur objet : commun (bronze), rare (argent), épique (or), légendaire (temple), mythique (temple rouge)
const CHQ=[{n:'Coffre commun',c:'#d8935a'},{n:'Coffre rare',c:'#dfe7f2'},{n:'Coffre épique',c:'#ffc23a'},{n:'Coffre légendaire',c:'#ff9a4a'},{n:'Coffre mythique',c:'#ff5a7a'}];
const CHEST=[{n:'Coffre du temple',c:'#e06a4a'},{n:"Coffre d'argent",c:'#d6e0ee'},{n:"Coffre d'or",c:'#ffc23a'}],PITY=25,UP_MAX=5,FUSE_G=[60,150,400,900];
const chestTier=l=>l>=1.8?2:l>=1.3?1:0;
const pityLeft=()=>Math.max(1,PITY-(save.pity||0));
function rollChest(n,l,lvl){const items=Array.from({length:n},()=>genItem(rollR(l,lvl)));save.pity=(save.pity||0)+1;let forced=false;
  if(!items.some(x=>x.r>=3)&&save.pity>=PITY){items[0]=genItem(3,items[0].slot);forced=true;}
  if(items.some(x=>x.r>=3))save.pity=0;return {items,forced};}
const upCost=it=>Math.round([40,90,200,420,800][it.r]*(1+(it.up||0)*.8));
function upgradeItem(it){if(!it||(it.up||0)>=UP_MAX||save.gold<upCost(it))return false;save.gold-=upCost(it);it.b=it.b||Object.assign({},it.st);it.up=(it.up||0)+1;
  for(const k in it.b)it.st[k]=Math.max(1,Math.round(it.b[k]*(1+.12*it.up)));return true;}
const itPow=it=>Object.values(it.st).reduce((a,b)=>a+b,0);
function fuseCands(r){return save.bag.filter(x=>x.r===r&&!x.up).sort((a,b)=>itPow(a)-itPow(b));}
// objets choisis pour la fusion : sans choix du joueur, les 3 plus faibles ; dès qu'il touche un objet, on suit son choix
const fSel={};
function fusePick(r){const c=fuseCands(r),S=fSel[r];if(!S)return c.slice(0,3);return S.filter(id=>c.some(x=>x.id===id)).map(id=>c.find(x=>x.id===id)).slice(0,3);}
function fuseToggle(r,id){const s=fSel[r]||(fSel[r]=fusePick(r).map(x=>x.id)),i=s.indexOf(id);if(i>=0)s.splice(i,1);else{if(s.length>=3)s.shift();s.push(id);}}
function fuseItems(r){const c=fusePick(r);if(r>=4||c.length<3||save.gold<FUSE_G[r])return null;save.gold-=FUSE_G[r];delete fSel[r];
  for(const x of c)save.bag.splice(save.bag.indexOf(x),1);const it=genItem(r+1);save.bag.push(it);if(r+1>=3)save.pity=0;return it;}
/* fenêtre de révélation d'un objet (forge) : lueur et étincelles de la couleur de sa rareté */
function revealItem(it,title){const r=it.r,col=RAR[r].c;
  $('#sheet').innerHTML=`<div class="dbox fpop r${r}" style="--rc:${col}"><div class="fglow"></div><h2>${title}</h2><p class="frar" style="color:${col}">${RAR[r].n} !</p>
    <div class="fcard">${card(it,'')}</div><button class="go" data-feq="${it.id}">${svg(ICO.up,'mini')} Équiper</button><button class="go alt" id="shx">Garder dans le sac</button></div>`;
  $('#sheet').classList.remove('hide');sfx(['click','coin','kill','lvl','boom'][r]);if(r>=3){sfx('lvl');vib(50);}
  if(typeof sparks==='function'&&!lootFxOff){const c=$('#sheet .fcard');if(c){const [x,y]=ctr(c);sparks(x,y,col,[8,14,24,40,56][r],[60,80,110,150,190][r]);if(r>=2)lflash(x,y,col,[0,0,.35,.6,.9][r]);}}}
function genItem(r,slot){slot=slot||pick(Object.keys(SLOTS));const S=SLOTS[slot],q=.9+Math.random()*.2,st={};
  for(const k in S.st)st[k]=Math.max(1,Math.round(S.st[k]*RAR[r].m*q));
  const it={id:uid(),slot,r,st,name:pick(S.names)+' '+pick(SUF[r]),price:Math.round((PRICE[r]||0)*q)},pw=genPow(r);if(pw)it.pw=pw;return it;}
/* chances de butin : la chance du combat (l) et le niveau de la classe (lvl) augmentent surtout Légendaire et Mythique */
function lootW(l,lvl=1){const f=Math.max(0,Math.min(1,(lvl-1)/49));return [60*(1-.25*f),26*l,6*l*l*(1+.5*f),1*l**2.2*(1+1.2*f),.18*l**2.2*(1+2*f)];}   // version 8 : Légendaire et Mythique bien plus rares
function lootOdds(l,lvl){const w=lootW(l,lvl),t=w.reduce((a,b)=>a+b);return w.map(x=>x/t*100);}
const pctTxt=v=>v<10?v.toFixed(1).replace('.',','):Math.round(v)+'';
function oddsRow(l,lvl){return `<div class="odds">${lootOdds(l,lvl).map((v,i)=>`<span style="color:${RAR[i].c}">${RAR[i].n} ${pctTxt(v)} %</span>`).join('')}</div>`;}
function rollR(l,lvl=1){const w=lootW(l,lvl),t=w.reduce((a,b)=>a+b);let x=Math.random()*t;for(let i=0;i<5;i++){x-=w[i];if(x<0)return i;}return 0;}
const KEY='fantasy-arena-save-v1',DEV=/[?&]dev\b/.test(location.search);
let save={gold:200,cry:0,bag:[],eq:{},cls:'guerrier',stock:[],prem:[]};
try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&typeof v==='object')save=Object.assign(save,v);}catch(err){}
/* Équipement par classe : save.eqs = {classe:{emplacement:objet}}. save.eq désigne toujours celui de la classe jouée (chosen),
   il n'est pas écrit dans la sauvegarde. Ancienne sauvegarde : l'équipement unique va à la classe qui était choisie. */
if(!save.eqs||typeof save.eqs!=='object')save.eqs={[CLASSES[save.cls]?save.cls:'guerrier']:save.eq&&typeof save.eq==='object'?save.eq:{}};
delete save.eq;
const eqOf=c=>save.eqs[c]||(save.eqs[c]={});
Object.defineProperty(save,'eq',{enumerable:false,configurable:true,get(){return eqOf(chosen);},
  set(v){if(v&&typeof v==='object'&&!Array.isArray(v)&&!Object.keys(eqOf(chosen)).length)save.eqs[chosen]=v;}});   // une vieille copie du serveur ne remplace pas un équipement existant
const persist=()=>{try{save.ts=Date.now();const j=JSON.stringify(save);localStorage.setItem(KEY,j);if(window.FA_SAVE_HOOK)FA_SAVE_HOOK(KEY,j);}catch(err){}   // FA_SAVE_HOOK : sauvegarde en ligne CrazyGames
  if(typeof syncSoon==='function')syncSoon();};
function refillMarket(){save.stock=Array.from({length:6},()=>genItem(rollR(.8)>2?2:Math.min(2,rollR(1.3))));}
function refillPrem(){const ks=Object.keys(SLOTS);while(save.prem.length<3)save.prem.push(genItem(3,ks[save.prem.length%4]));}
if(!save.stock.length)refillMarket();refillPrem();
if(!save.bag.length&&!Object.values(save.eqs).some(e=>Object.keys(e).length))save.bag.push(genItem(0,'arme'),genItem(0,'bottes'));
if(!CLASSES[save.cls])save.cls='guerrier';
chosen=save.cls;persist();
function bonus(){const b={atk:0,hp:0,def:0,spd:0};for(const k in save.eq){const it=save.eq[k];if(it)for(const s in it.st)b[s]+=it.st[s];}b.def=Math.min(b.def,40);b.spd=Math.min(b.spd,35);return b;}
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function statTxt(st){const o=[];if(st.atk)o.push(`+${st.atk} % dégâts`);if(st.hp)o.push(`+${st.hp} vie`);if(st.def)o.push(`−${st.def} % dégâts subis`);if(st.spd)o.push(`+${st.spd} % vitesse`);return o;}
const SLOTI={arme:ICO.sword,casque:ICO.helm,armure:ICO.armor,bottes:ICO.boot};
/* ---------- images 3D des objets ----------
   Chaque objet est dessiné avec un vrai modèle du pack des héros (épée, hache, bâton, casque, armure, jambières),
   teinté selon sa rareté. L'image est calculée une seule fois puis gardée. Tant que les modèles chargent : pictogramme. */
const ITEM_3D={arme:{Lame:['knight','1H_Sword'],Croc:['W','Skeleton_Axe'],'Éclat':['mage','2H_Staff'],Serre:['rogue','Knife'],_:['knight','1H_Sword']},
  casque:{Heaume:['knight','Knight_Helmet'],Masque:['skel_warrior','Skeleton_Warrior_Helmet'],'Diadème':['mage','Mage_Hat'],_:['knight','Knight_Helmet']},
  armure:{Cuirasse:['knight','Knight_Body'],Plastron:['rogue','Rogue_Body'],Robe:['mage','Mage_Body'],_:['knight','Knight_Body']},
  bottes:{'Jambières':['knight','Knight_LegLeft','Knight_LegRight'],Bottes:['rogue','Rogue_LegLeft','Rogue_LegRight'],Sandales:['mage','Mage_LegLeft','Mage_LegRight'],_:['knight','Knight_LegLeft','Knight_LegRight']}};
const IMGC={};let IMG=null;
function itemImg(it){const T=ITEM_3D[it.slot];if(!T)return null;const spec=T[it.name.split(' ')[0]]||T._,key=spec.join('|')+'|'+it.r;
  if(IMGC[key]!==undefined)return IMGC[key];
  const ready=spec[0]==='W'?!!(WEAP.g&&WEAP.g[spec[1]]):!!(MODELS[spec[0]]&&MODELS[spec[0]].gltf);if(!ready)return null;
  try{return IMGC[key]=renderItem(spec,it.r);}catch(err){console.warn('image objet',err);return IMGC[key]=null;}}
function renderItem(spec,r){const N=256,O=128;
  if(!IMG){const rt=new THREE.WebGLRenderTarget(N,N);rt.texture.encoding=THREE.sRGBEncoding;const sc=new THREE.Scene(),d=new THREE.DirectionalLight(0xffffff,1.25);d.position.set(2,4,5);
    sc.add(new THREE.HemisphereLight(0xffffff,0x3a3a66,1),d);IMG={rt,sc,cam:new THREE.PerspectiveCamera(28,1,.01,100),buf:new Uint8Array(N*N*4)};}
  let obj;const keep=new Set(spec.slice(1)),rc=new THREE.Color(RAR[r].c);
  if(spec[0]==='W'){const w=WEAP.g[spec[1]];obj=new THREE.Mesh(w.geometry,w.material.clone());}
  else{obj=THREE.SkeletonUtils.clone(MODELS[spec[0]].gltf.scene);obj.traverse(o=>{if(o.isMesh){o.visible=keep.has(o.name);if(o.visible)o.material=o.material.clone();}});}
  obj.traverse(o=>{if(o.isMesh&&o.visible){const m=o.material;m.color=new THREE.Color(0xffffff).lerp(rc,[0,.2,.26,.3,.32][r]);
    if(r>=3){m.emissive=rc.clone();m.emissiveIntensity=r===4?.2:.1;}}});
  const piv=new THREE.Group(),inner=new THREE.Group();inner.add(obj);piv.add(inner);IMG.sc.add(piv);
  const bbox=()=>{piv.updateMatrixWorld(true);const b=new THREE.Box3();obj.traverse(o=>{if(o.isMesh&&o.visible){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();b.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));}});return b;};
  if(/Sword|Staff|Knife|Axe|Wand/.test(spec[1])){const z=bbox().getSize(new THREE.Vector3());          // arme : posée en diagonale, la pointe en haut à droite
    if(z.x>=z.y&&z.x>=z.z)inner.rotation.z=Math.PI/2;else if(z.z>=z.y)inner.rotation.x=Math.PI/2;piv.rotation.set(0,-.35,-.72);}
  else piv.rotation.set(.2,-.5,0);                                                                     // casque, armure, jambières : vue de trois quarts
  const box=bbox(),c=box.getCenter(new THREE.Vector3()),sz=box.getSize(new THREE.Vector3()),R=Math.max(sz.x,sz.y)*.56/Math.tan(14*Math.PI/180)+sz.z/2;
  IMG.cam.position.set(c.x,c.y,c.z+R);IMG.cam.lookAt(c);
  const old=renderer.getRenderTarget(),oc=renderer.getClearColor(new THREE.Color()),oa=renderer.getClearAlpha();
  renderer.setRenderTarget(IMG.rt);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(IMG.sc,IMG.cam);renderer.readRenderTargetPixels(IMG.rt,0,0,N,N,IMG.buf);
  renderer.setRenderTarget(old);renderer.setClearColor(oc,oa);IMG.sc.remove(piv);obj.traverse(o=>{if(o.isMesh&&o.visible)o.material.dispose();});
  const big=document.createElement('canvas');big.width=big.height=N;const bx=big.getContext('2d'),id=bx.createImageData(N,N);
  for(let y=0;y<N;y++)id.data.set(IMG.buf.subarray((N-1-y)*N*4,(N-y)*N*4),y*N*4);bx.putImageData(id,0,0);
  const cv=document.createElement('canvas');cv.width=cv.height=O;const x=cv.getContext('2d');
  if(r>=2){const g=x.createRadialGradient(O/2,O/2,4,O/2,O/2,O/2);g.addColorStop(0,RAR[r].c+(r===4?'aa':'66'));g.addColorStop(1,RAR[r].c+'00');x.fillStyle=g;x.fillRect(0,0,O,O);}   // lueur de rareté derrière l'objet
  x.drawImage(big,0,0,O,O);return cv.toDataURL('image/png');}
function statChips(st,all){const o=[];const f=(k,ic,t)=>{if(st[k]||all)o.push(`<span>${svg(ic)}${t}</span>`);};
  f('hp',ICO.heart,`+${st.hp||0}`);f('atk',ICO.sword,`+${st.atk||0} %`);f('def',ICO.shield,`−${st.def||0} %`);f('spd',ICO.boot,`+${st.spd||0} %`);return o.join('');}
/* « Recommandé » : l'objet rend le héros joué plus fort que ce qu'il porte à cet emplacement.
   Valeur d'un équipement = vie (rapportée à la vie de la classe) + dégâts + réduction des dégâts + un peu de vitesse
   (avec les plafonds du jeu : 40 % de défense, 35 % de vitesse), plus un bonus si le pouvoir est celui de la classe jouée. */
function gearVal(eq,c){const b={atk:0,hp:0,def:0,spd:0};let pw=0;for(const k in eq){const it=eq[k];if(!it)continue;for(const x in it.st)b[x]+=it.st[x];if(it.pw&&it.pw.c===c)pw+=8+it.r*2;}
  return b.hp/CLASSES[c].hp*100+b.atk+Math.min(b.def,40)*1.2+Math.min(b.spd,35)*.5+pw;}
// recommandé seulement s'il bat l'objet porté ET qu'aucun objet du sac pour le même emplacement n'est meilleur (un seul conseil par emplacement)
function isRec(it,c=chosen){const E=eqOf(c);if(!it||Object.values(E).includes(it))return false;const v=x=>gearVal(Object.assign({},E,{[it.slot]:x}),c),mine=v(it);
  if(mine<=gearVal(E,c)+.5)return false;
  for(const o of save.bag)if(o!==it&&o.slot===it.slot){const ov=v(o);if(ov>mine||(ov===mine&&save.bag.indexOf(o)<save.bag.indexOf(it)))return false;}return true;}
function card(it,btns){const r=RAR[it.r],u=itemImg(it),rec=isRec(it);return `<div class="it${it.r===4?' myth':''}${rec?' rec':''}" style="--rc:${r.c}">${rec?`<span class="recb">${svg(ICO.up,'mini')} Recommandé</span>`:''}<div class="ih"><span class="si${u?' img':''}">${u?`<img src="${u}" alt="">`:svg(SLOTI[it.slot])}</span><div><div class="in">${esc(it.name)}${it.up?` <b class="iup">+${it.up}</b>`:''}</div><div class="ir">${r.n}</div></div></div><div class="ist">${statChips(it.st)}</div>${it.pw?`<div class="pw${it.pw.c===chosen?' on':''}"><b>${esc(CLASSES[it.pw.c].name)}</b>${powText(it.pw)}</div>`:''}<div class="ib">${btns}</div></div>`;}
/* Vente : on demande toujours confirmation, la vente est définitive */
function askSell(id){const it=save.bag.find(x=>x.id===id);if(!it)return;
  $('#sheet').innerHTML=`<div class="dbox sellpop"><h2>Vendre cet objet ?</h2><div class="fcard">${card(it,'')}</div><p>${svg(ICO.coin,'mini')} <b>Tu recevras ${sellP(it)} or.</b></p><p class="sum">La vente est définitive.</p><button class="go" data-sellok="${it.id}">${svg(ICO.check,'mini')} Vendre</button><button class="go alt" id="shx">Annuler</button></div>`;
  $('#sheet').classList.remove('hide');sfx('click');}
function doSell(id){const i=save.bag.findIndex(x=>x.id===id);$('#sheet').classList.add('hide');if(i<0)return;const g=sellP(save.bag[i]);save.gold+=g;save.bag.splice(i,1);sfx('coin');persist();
  if($('#panel').classList.contains('hide'))wallet();else renderPanel();toast(`Objet vendu : +${g} or`);}
const sellP=it=>Math.max(10,Math.round((it.price||PRICE[Math.min(it.r,2)]*(1+it.r*.6))*.3));
/* ---------- rappel des récompenses de la route des trophées ---------- */
function roadReady(){const b=save.troBest||0;return CARTES.ROAD.filter(r=>!r.map&&b>=r.t&&!(save.troad||[]).includes(r.t));}
function roadBadge(){const n=roadReady().length;for(const el of[$('#mtro'),document.querySelector('.tabs [data-t="tro"]')])if(el){if(n)el.dataset.badge=n;else delete el.dataset.badge;}}
function claimRoad(){const L=roadReady();if(!L.length)return 0;for(const r of L){grant(r);save.troad.push(r.t);}sfx('chest');persist();wallet();if(typeof renderCards==='function')renderCards();
  if(!$('#panel').classList.contains('hide'))renderPanel();toast(L.length>1?`${L.length} récompenses récupérées !`:'Récompense récupérée !');return L.length;}
let roadAskedRun=false;
// fenêtre « récompenses à récupérer » : au lancement s'il en reste, et au retour au menu dès qu'un nouveau palier est atteint
function roadRemind(start){const L=roadReady();if(!L.length||state!=='menu'||!$('#sheet').classList.contains('hide'))return;
  const top=Math.max(...L.map(r=>r.t));if(start?roadAskedRun:top<=(save.troadAsk||0))return;roadAskedRun=true;save.troadAsk=Math.max(top,save.troadAsk||0);persist();
  $('#sheet').innerHTML=`<div class="dbox roadpop"><div class="rpic">${svg(ICO.gift)}</div><h2>Récompenses d'arène</h2><p>Tu as atteint ${L.length>1?'de nouveaux paliers':'un nouveau palier'} de la route des trophées : récupère ${L.length>1?'tes récompenses':'ta récompense'} !</p>
    <div class="rpl">${L.map(r=>`<span class="rpi"><small>${svg(ICO.trophy,'mini')} ${r.t}</small>${rwCell(r)}</span>`).join('')}</div>
    <button class="go" data-rall>${svg(ICO.gift,'mini')} Tout récupérer</button><button class="go alt" data-rgo>Voir la route des trophées</button><button class="go alt" id="shx">Plus tard</button></div>`;
  $('#sheet').classList.remove('hide');sfx('coin');}
function wallet(){roadBadge();passBadge();for(const k of['m','p']){const t=$('#'+k+'tro');if(t)t.textContent=(save.tro||0).toLocaleString('fr-FR');$('#'+k+'gold').textContent=save.gold.toLocaleString('fr-FR');$('#'+k+'cry').textContent=save.cry.toLocaleString('fr-FR');}}
let tab='eq';
function renderPanel(){wallet();document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));let h='';
  const coin=n=>`${svg(ICO.coin,'mini')} ${n}`;
  if(tab==='cls')h=renderClassTab();
  else if(tab==='tro'){const best=save.troBest||0;
    h+=`<div class="troh"><b>${svg(ICO.trophy,'mini')} ${(save.tro||0).toLocaleString('fr-FR')}</b><span class="sum">Record : ${best.toLocaleString('fr-FR')}</span></div><p class="sum">Gagne des trophées en arène, seul contre les bots ou en ligne : 1re place +10, 2e +5, 3e −2, 4e −5 (en ligne : +12, +6, −3, −6). Pas de perte tant que tu as moins de 60 trophées.</p>`;
    h+=`<h3>${svg(ICO.crown,'mini')} Arènes</h3><div class="road">`+CARTES.ORDER.map(id=>{const M=CARTES.MAPS[id],open=best>=M.tro,on=arenaNow()===id;
      return `<div class="acard${open?'':' lk'}${on?' on':''}" style="--ac:${hex(M.theme.glow)};--ab:${hex(M.theme.bg)}"><span class="aimg pic" style="background-image:url(assets/arenes/${id}.jpg)">${open?'':svg(ICO.lock)}</span><span class="grow"><b>${M.n}</b><small>${open?(M.bushes.length+' buissons · '+(M.walls.length+M.pillars.length)+' obstacles'):`${svg(ICO.trophy,'mini')} ${M.tro} · encore ${M.tro-best}`}</small></span>${open?`<button data-a="arena" data-id="${id}">${on?svg(ICO.check,'mini')+' Choisie':'Choisir'}</button>`:''}</div>`;}).join('')+`</div>`;
    h+=`<h3>${svg(ICO.gift,'mini')} Route des trophées</h3><div class="road">`+CARTES.ROAD.map(r=>{const got=(save.troad||[]).includes(r.t),reach=best>=r.t;
      const what=r.map?`${svg(ICO.crown)}<span>${CARTES.MAPS[r.map].n}</span>`:rwCell(r);
      const act=r.map?(reach?`<span class="sum">${svg(ICO.check,'mini')} Débloquée</span>`:''):got?`<span class="sum">${svg(ICO.check,'mini')} Reçu</span>`:`<button data-a="troad" data-id="${r.t}" ${reach?'':'disabled'}>${reach?'Récupérer':'Bloqué'}</button>`;
      return `<div class="rstep${reach?' reach':''}${got?' got':''}"><b>${svg(ICO.trophy,'mini')} ${r.t}</b><span class="rw">${what}</span>${act}</div>`;}).join('')+`</div>`;}
  if(tab==='eq'||tab==='forge')h+=`<div class="sksub two">${[['eq',ICO.sword,'Équipement'],['forge',ICO.up,'Forge']].map(([k,ic,n])=>`<button class="${tab===k?'on':''}" data-a="tab" data-id="${k}">${svg(ic)}<span>${n}</span></button>`).join('')}</div>`;
  if(tab==='eq'){const b=bonus();h+=`<p class="eqcls">${svg(ICO.sword,'mini')} Équipement de : <b>${esc(CLASSES[chosen].name)}</b><small>Chaque classe garde son propre équipement.</small></p><div class="ist big">${statChips(b,true)}</div>`;{const ps=Object.values(save.eq).filter(it=>it&&it.pw&&it.pw.c===chosen);
      h+=`<div class="pwl"><b>Pouvoirs actifs · ${esc(CLASSES[chosen].name)}</b>${ps.length?ps.map(it=>`<span>${powText(it.pw)}</span>`).join(''):'<small>Aucun : équipe des objets avec un pouvoir de ta classe (Rare et plus).</small>'}</div><div class="grid">`;}
    for(const k in SLOTS){const it=save.eq[k];h+=it?card(it,`<button data-a="uneq" data-id="${k}">Retirer</button>`):`<div class="empty">${svg(SLOTI[k])}<span>${SLOTS[k].n}</span></div>`;}
    h+=`</div><h3>${svg(ICO.bag,'mini')} Sac · ${save.bag.length}</h3>`;const bag=[...save.bag].sort((x,y)=>y.r-x.r);
    h+=bag.length?`<div class="grid">${bag.map(it=>card(it,`<button data-a="equip" data-id="${it.id}">${svg(ICO.up,'mini')} Équiper</button><button class="bsell" data-a="sell" data-id="${it.id}">Vendre · ${coin(sellP(it))}</button>`)).join('')}</div>`:`<div class="empty">${svg(ICO.bag)}</div>`;
    const lv=save.prog[chosen].lvl;
    h+=`<h3>${svg(ICO.gift,'mini')} Chances de butin · ${CLASSES[chosen].name} niv. ${lv}</h3><p class="sum">Plus ta classe monte en niveau, plus les objets légendaires et mythiques tombent souvent. Gagner et éliminer des adversaires les augmente aussi.</p>
      <div class="otab"><b>Défaite</b>${oddsRow(1,lv)}<b>Victoire avec 3 éliminations</b>${oddsRow(1.95,lv)}<b>Au niveau 50, victoire avec 3 éliminations</b>${oddsRow(1.95,50)}</div>`;}
  else if(tab==='forge'){const left=pityLeft();
    h+=`<div class="pity"><b>${svg(ICO.star,'mini')} Garantie légendaire</b><div class="pbar"><i style="width:${Math.round((save.pity||0)/PITY*100)}%"></i></div><small>Objet légendaire garanti dans ${left} coffre${left>1?'s':''} au plus tard</small></div>`;
    h+=`<h3>${svg(ICO.up,'mini')} Fusion</h3><p class="sum">Rassemble 3 objets de même rareté dans ton sac pour les transformer en 1 objet plus rare. Touche les objets pour choisir ceux à fusionner. Les objets améliorés et les objets portés ne sont jamais utilisés.</p><div class="fuse">`;
    for(let r=0;r<4;r++){const C=fuseCands(r),P=fusePick(r),n=P.length,ok=n>=3&&save.gold>=FUSE_G[r];
      const why=C.length<3?`Il manque ${3-C.length} objet${3-C.length>1?'s':''} ${RAR[r].n.toLowerCase()}${3-C.length>1?'s':''}`:n<3?`Choisis encore ${3-n} objet${3-n>1?'s':''}`:save.gold<FUSE_G[r]?`Il manque ${FUSE_G[r]-save.gold} or`:'';
      h+=`<div class="frow${ok?' ok':''}"><span class="fr" style="--rc:${RAR[r].c}"><b>3 × ${RAR[r].n}</b><span class="fdots">${[0,1,2].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</span></span><span class="farrow">→</span><span class="fr" style="--rc:${RAR[r+1].c}"><b>1 × ${RAR[r+1].n}</b></span>
        <span class="fgo"><button class="fbtn" data-a="fuse" data-id="${r}" ${ok?'':'disabled'}>${svg(ICO.up,'mini')} Fusionner · ${coin(FUSE_G[r])}</button>${why?`<small>${why}</small>`:''}</span>${C.length?`<div class="fpicks">${C.map(it=>{const u=itemImg(it),on=P.includes(it);return `<button class="fpick${on?' on':''}" style="--rc:${RAR[r].c}" data-a="fpick" data-id="${r}:${it.id}" aria-pressed="${on}"><span class="si${u?' img':''}">${u?`<img src="${u}" alt="">`:svg(SLOTI[it.slot])}</span><b>${esc(it.name)}</b><span class="ist">${statChips(it.st)}</span>${it.pw?`<small>${esc(CLASSES[it.pw.c].name)}</small>`:''}</button>`;}).join('')}</div>`:''}</div>`;}
    h+=`</div><h3>${svg(ICO.star,'mini')} Amélioration</h3><p class="sum">Renforce un objet équipé avec de l'or : chaque niveau donne +12 % à ses statistiques, jusqu'à +${UP_MAX}.</p><div class="grid">`;
    let any=false;for(const k in SLOTS){const it=save.eq[k];if(!it)continue;any=true;const mx=(it.up||0)>=UP_MAX;
      const u=it.up||0,pips=`<span class="upips">${Array.from({length:UP_MAX},(_,i)=>`<i class="${i<u?'on':''}"></i>`).join('')}<b>+${u}/${UP_MAX}</b></span>`;let act;
      if(mx)act=`${pips}<span class="umax">${svg(ICO.check,'mini')} Niveau max</span>`;
      else{const b=it.b||it.st,nx={};for(const q in b)nx[q]=Math.max(1,Math.round(b[q]*(1+.12*(u+1))));const cost=upCost(it),poor=save.gold<cost;
        act=`${pips}<div class="unext">${statTxt(it.st).map((t,i)=>`<span>${esc(t)} <em>→ ${esc(statTxt(nx)[i]||'')}</em></span>`).join('')}</div>
          <button class="ubtn" data-a="upg" data-id="${k}" ${poor?'disabled':''}>${svg(ICO.up,'mini')} Améliorer en +${u+1} · ${coin(cost)}</button>${poor?`<small class="uwhy">Il manque ${cost-save.gold} or</small>`:''}`;}
      h+=card(it,act);}
    h+=any?'</div>':`</div><div class="empty">${svg(ICO.bag)}<span>Équipe d'abord des objets pour pouvoir les améliorer</span><button class="go sm" data-a="tab" data-id="eq">${svg(ICO.sword,'mini')} Aller à l'équipement</button></div>`;}
  else if(tab==='market'){h+=`<div class="grid">`+save.stock.map(it=>card(it,`<button class="buy" data-a="buy" data-id="${it.id}" ${save.gold<it.price?'disabled':''}>${coin(it.price)}</button>`)).join('')+'</div>';
    h+=`<div class="row"><button class="go sm" data-a="renew" ${save.gold<30?'disabled':''}>${svg(ICO.renew,'mini')} Nouveau stock · ${coin(30)}</button></div><p class="sum">${svg(ICO.lock,'mini')} Mythique : uniquement dans les coffres de combat et à la forge.</p>`;}
  else if(tab==='prem'){const APP=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()),PAYW=PAY&&!APP,canPay=PAYW&&save.acc;
    h+=`<div class="notice">Skins : uniquement des apparences. ${APP?'Gagne des cristaux avec la série de connexion et le passe de saison. Les cristaux achetés sur le site sont aussi valables ici avec ton compte.':PAY?(save.acc?'Paiement sécurisé par Stripe.':'<b>Connecte-toi à ton compte</b> (onglet Compte) pour acheter des cristaux.'):'Gagne des cristaux avec la série de connexion et le passe de saison.'}</div>`;
    {const A=adCry(),done=A.n>=AD_CRY.n;
      h+=`<div class="adcry${done?' done':''}"><span class="adi">${svg(ICO.cam)}</span><div class="grow"><b>Vidéos du jour : ${svg(ICO.gem,'mini')} ${AD_CRY.cry} cristaux</b><span class="sum">${done?'Récompense reçue ! Reviens demain pour en regagner.':`Regarde ${AD_CRY.n} vidéos aujourd'hui pour gagner ${AD_CRY.cry} cristaux.`}</span>
        <div class="xpb"><i style="width:${Math.round(Math.min(A.n,AD_CRY.n)/AD_CRY.n*100)}%"></i></div></div>${done?`<span class="rchip" style="--rc:#2f7d4f">${svg(ICO.check,'mini')} ${AD_CRY.n}/${AD_CRY.n}</span>`:`<button class="go sm" data-a="adcry">${svg(ICO.cam,'mini')} Regarder · ${A.n}/${AD_CRY.n}</button>`}</div>`;}
    h+=`<h3>${svg(ICO.crown,'mini')} Personnages</h3><p class="sum">Guerrier, Mage et Archer sont gratuits, et l'Assassin est offert après ${CARTES.GIFT.matches} combats. Débloque les autres avec des cristaux ou avec de l'or gagné en jouant.</p><div class="grid">`
      +Object.keys(CLASSES).filter(c=>CLASSES[c].paid).map(c=>{const P=CLASSES[c].paid,own=owns(c),img=portraits[c];
        return `<div class="skcard" style="--rc:#b070ff"><button class="skimg" data-buyc="${c}" aria-label="${CLASSES[c].name}">${img?`<img src="${img}" alt="">`:''}</button><b>${CLASSES[c].name}</b><span class="sum">${own?'Débloqué':`${svg(ICO.gem,'mini')} ${P.cry} ou ${svg(ICO.coin,'mini')} ${P.gold.toLocaleString('fr-FR')}`}</span><button data-buyc="${c}">${own?'Voir':'Découvrir'}</button></div>`;}).join('')+`</div>`;
    h+=hgShop();
    h+=`<h3>${svg(ICO.vkey,'mini')} Clés de voie</h3><p class="sum">Une clé débloque pour toujours la 2e voie d'un héros niveau ${SPEC_L} ou plus : tu passes ensuite de l'une à l'autre gratuitement.</p><div class="grid"><div class="pk">${svg(ICO.vkey)}<b>Lot de ${KEYPACK.n} clés</b><span class="sum">Tu en as ${save.vkeys}</span><button data-a="vkeys" ${save.cry<KEYPACK.cry?'disabled':''}>${svg(ICO.gem,'mini')} ${KEYPACK.cry}</button></div></div>`;
    if(PAYW)h+=`<h3 id="crysec">${svg(ICO.gem,'mini')} Cristaux</h3>${canPay?'':'<p class="sum"><b>Connecte-toi à ton compte</b> (onglet Compte) pour acheter des cristaux.</p>'}<div class="grid">${PACKS.map((k,i)=>`<div class="pk">${svg(ICO.gem)}<b>${k.c}</b><span class="sum">${k.p}</span><button data-a="pack" data-id="${i}" ${canPay?'':'disabled'}>${'Acheter'}</button></div>`).join('')}</div>`;
    h+=`<button class="tolink" data-a="goskins"><span>${svg(ICO.shirt)}</span><b>Skins, couleurs, effets et auras</b>${svg(ICO.play,'mini')}</button>`;}
  /* Skins : un onglet à part (ouvert par l'armoire de la chambre), en 4 rubriques au lieu d'une longue page */
  else if(tab==='skins'){const S=skSub,SUB=[['cls',ICO.crown,'Skins de héros','Change tout le look d\'un héros. Touche l\'image pour le voir en 3D.'],['skin',COSI.skin,'Couleurs','Couleur de la tenue, pour tous tes héros.'],['fx',COSI.fx,'Effets de sorts','Couleur de tes attaques et de tes sorts.'],['aura',COSI.aura,'Auras','Lueur autour de ton héros.'],['wing',COSI.wing,'Ailes','Gratuites : chaque nouvelle arène débloque une paire d\'ailes.']];
    h+=`<div class="sksub">${SUB.map(([k,i,n])=>`<button data-a="sksub" data-id="${k}" class="${S===k?'on':''}">${svg(i)}<span>${n}</span></button>`).join('')}</div><p class="sum skhint">${SUB.find(x=>x[0]===S)[3]} Apparence uniquement : aucun avantage en combat.</p>`;
    if(S==='cls'){const sc=skinTab||chosen;h+=`<div class="chips">${Object.keys(CLASSES).map(c=>`<button data-a="skcls" data-id="${c}" class="${c===sc?'on':''}">${CLASSES[c].name}</button>`).join('')}</div><div class="grid">`
      +Object.entries(SKINS).filter(([,k])=>k.cls===sc).map(([id,k])=>{const own=save.cos.owned.includes(id),on=save.cos.cls[sc]===id,img=portraitOf(sc,{tier:0,skinId:id}),rc=RAR[k.r].c;
        const btn=own?`<button class="${on?'on':''}" data-a="skeq" data-id="${id}">${on?svg(ICO.check,'mini')+' Équipé':'Équiper'}</button>`:`<button data-a="skbuy" data-id="${id}" ${save.cry<k.price?'disabled':''}>${svg(ICO.gem,'mini')} ${k.price}</button>`;
        return `<div class="skcard" style="--rc:${rc}"><button class="skimg" data-a="skview" data-id="${id}" aria-label="Aperçu ${k.n}">${img?`<img src="${img}" alt="">`:`<span class="sw" style="--sc:${hex(k.cloth)}">${svg(ICO.shirt)}</span>`}</button><b>${k.n}</b><span class="rchip" style="--rc:${rc}">${RAR[k.r].n}</span>${btn}</div>`;}).join('')+'</div>';
    }else{const ty=S;h+=`<div class="grid">`+COS.filter(c=>c.type===ty).map(c=>{const own=cosOwn(c.id),on=save.cos[ty]===c.id,M=c.arena&&CARTES.MAPS[c.arena];
      const btn=!own&&M?`<button disabled>${svg(ICO.lock,'mini')} ${esc(M.n)} · ${svg(ICO.trophy,'mini')} ${M.tro}</button>`:own?`<button class="${on?'on':''}" data-a="cequip" data-id="${c.id}">${on?svg(ICO.check,'mini')+' Équipé':'Équiper'}</button>`:c.pass?`<button disabled>${svg(ICO.crown,'mini')} Passe</button>`:`<button data-a="cbuy" data-id="${c.id}" ${save.cry<c.price?'disabled':''}>${svg(ICO.gem,'mini')} ${c.price}</button>`;
      const pv=portraitOf(chosen,ty==='skin'?{tier:0,cosC:{c:c.c,t:c.t}}:ty==='aura'?{tier:0,aura:c.c}:ty==='wing'?{tier:0,wing:c.id}:{tier:0,fxc:c.c});
      const live=ty!=='skin',im=pv?`<img src="${pv}" alt="Aperçu ${esc(c.n)}">`:`<span class="sw" style="--sc:${hex(c.c)}">${svg(COSI[ty])}</span>`;
      return `<div class="cos" style="--rc:${c.leg?'#ff9a2e':c.pass?'#f2c14e':'#3a4670'};--sc:${hex(c.c)}">${live?`<button class="cosimg live" data-a="cview" data-id="${c.id}" aria-label="Aperçu ${esc(c.n)}">${im}<i class="tw"></i><i class="tw t2"></i><i class="tw t3"></i><span class="cosplay">${svg(ICO.spark,'mini')} Voir</span></button>`:pv?`<span class="cosimg">${im}</span>`:im}<b>${c.n}</b>${c.d?`<small class="cdesc">${c.d}</small>`:''}${btn}</div>`;}).join('')+'</div>';}}
  else if(tab==='pass'){const tr=passTier(),into=save.pass.xp-tr*PASS.per;
    h+=`<div class="phero">${svg(ICO.crown)}<div class="grow"><h3>${PASS.n}</h3><div class="xpb"><i style="width:${tr>=PASS.tiers?100:Math.round(into/PASS.per*100)}%"></i></div><span class="sum">Palier ${tr} / ${PASS.tiers}${tr<PASS.tiers?` · ${into} / ${PASS.per} XP`:''}</span></div>`
      +(save.pass.prem?`<span class="rchip" style="--rc:#f2c14e">${svg(ICO.check,'mini')} Premium</span>`:`<button class="go sm" data-a="passbuy" ${save.cry<PASS.price?'disabled':''}>${svg(ICO.crown,'mini')} Premium · ${svg(ICO.gem,'mini')} ${PASS.price}</button>`)+(passReady().length?`<button class="go sm" data-a="pall">${svg(ICO.gift,'mini')} Tout récupérer (${passReady().length})</button>`:'')+`</div>`;
    h+=`<div class="rowlbl"><span>Ligne du haut : gratuite</span><span>Ligne du bas : premium</span><span>Touche une récompense pour la voir</span></div><div class="pass">`;
    for(let i=1;i<=PASS.tiers;i++){const reach=tr>=i,f=passRw('f',i),pr=passRw('p',i),gf=save.pass.cf.includes(i),gp=save.pass.cp.includes(i);
      h+=`<div class="tier${reach?' reach':''}"><b>${i}</b><button class="cell${gf?' got':reach?' can':' lockd'}" data-a="pclaim" data-id="f${i}">${rwCell(f)}</button>`
        +`<button class="cell p${gp?' got':reach&&save.pass.prem?' can':' lockd'}" data-a="pclaim" data-id="p${i}">${rwCell(pr)}</button></div>`;}
    h+=`</div><p class="sum">Chaque combat fait avancer le passe. Les apparences des paliers 10, 20 et 30 sont exclusives à la ligne premium.</p>`;}
  else if(tab==='acc'){$('#pbody').innerHTML='';renderAcc();return;}
  else if(tab==='guild'){$('#pbody').innerHTML='';renderGuild();return;}
  else if(tab==='stats'){const a=save.an,m=Object.values(a.cls).reduce((x,c)=>x+c.m,0);
    h+=`<p class="sum">Statistiques de cet appareil, pour régler le jeu. Avec un serveur branché, les statistiques de tous les joueurs s'affichent en dessous.</p><div class="kpis">`
      +[['Jours joués',a.days.length],['Parties',m],['Pubs regardées',a.ads],['Achats',a.buys.length],['Tutoriels finis',a.n.tuto_done||0],['Tutoriels passés',a.n.tuto_skip||0]].map(([l,v])=>`<div class="kpi"><b>${v}</b><span>${l}</span></div>`).join('')+'</div>';
    h+=`<h3>Victoires par classe</h3>`+Object.keys(CLASSES).map(c=>{const x=a.cls[c]||{m:0,w:0,t:0},wr=x.m?Math.round(x.w/x.m*100):0;return `<div class="hbar"><span>${CLASSES[c].name} (${x.m})</span><i style="width:${wr}%"></i><b>${wr} %</b></div>`;}).join('');
    const ts=TSTEPS.map((st,i)=>a.tuto[st.k]||0),tmax=Math.max(1,...ts);
    h+=`<h3>Tutoriel : étapes réussies</h3>`+TSTEPS.map((st,i)=>`<div class="hbar"><span>Étape ${i+1}</span><i style="width:${Math.round(ts[i]/tmax*100)}%"></i><b>${ts[i]}</b></div>`).join('');
    h+=`<div id="srvstats">${API?`<div class="row"><input id="adk" placeholder="Clé admin du serveur" style="font-size:16px;padding:10px;border-radius:8px;border:0;min-height:44px"><button class="go sm" data-a="srvstats">${svg(ICO.chart,'mini')} Stats de tous les joueurs</button></div>`:'<p class="sum">Aucun serveur branché : voir Infos.</p>'}</div>`;}
  const oldP=$('#pbody .pass'),px=oldP?oldP.scrollLeft:null,fx=[...document.querySelectorAll('#pbody .fpicks')].map(e=>e.scrollLeft);$('#pbody').innerHTML=h;document.querySelectorAll('#pbody .fpicks').forEach((e,i)=>{if(fx[i])e.scrollLeft=fx[i];});if(tab==='pass')passScroll(px);}   // le passe garde sa position après chaque récompense (avant : retour au palier 1)
async function loadSrvStats(){const el=$('#srvstats');try{const r=await fetch(API.replace(/\/$/,'')+'/api/stats?key='+encodeURIComponent($('#adk').value));if(!r.ok)throw 0;const d=await r.json();
  el.innerHTML=`<h3>Tous les joueurs</h3><div class="kpis">${[['Joueurs',d.users],['Retour J+1',d.d1+' %'],['Retour J+7',d.d7+' %'],['Parties',d.matches],['Tutoriel fini',d.tutoDone+' %'],['Pubs',d.ads],['Achats',d.purchases],['Comptes',d.accounts??'-'],['Comptes signalés',d.flagged??'-']].map(([l,v])=>`<div class="kpi"><b>${esc(v)}</b><span>${l}</span></div>`).join('')}</div>`
    +Object.entries(d.classWin||{}).map(([c,w])=>`<div class="hbar"><span>${esc(c)}</span><i style="width:${+w||0}%"></i><b>${+w||0} %</b></div>`).join('');}
  catch(err){el.insertAdjacentHTML('beforeend','<p class="sum">Impossible de charger : vérifie l\'adresse du serveur et la clé admin.</p>');}}
function openPanel(t){tab=t;viewCls=chosen;renderPanel();$('#panel').classList.remove('hide');$('#panel').scrollTop=0;if(tab==='pass')passScroll(null);
  const on=document.querySelector('.tabs button.on'),T=document.querySelector('.phead .tabs');if(on&&T)T.scrollLeft=on.offsetLeft-T.clientWidth/2+on.offsetWidth/2;}   // l'onglet ouvert est visible (onglets qui défilent sur téléphone)
/* Toucher le compteur de diamants : boutique ouverte directement sur les cristaux (sans achat possible, on reste en haut : c'est là qu'on en gagne) */
function openCry(){openPanel('prem');const s=$('#crysec'),P=$('#panel'),H=P.querySelector('.phead');
  if(s)for(let i=0;i<2;i++)P.scrollTop+=s.getBoundingClientRect().top-(H?H.getBoundingClientRect().bottom:0)-10;}   // 2 passes : la barre du haut se colle pendant le défilement
document.querySelectorAll('[data-cry]').forEach(b=>b.addEventListener('click',openCry));
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>openPanel(b.dataset.open)));
document.querySelectorAll('.tabs button').forEach(b=>b.addEventListener('click',()=>{tab=b.dataset.t;renderPanel();}));
$('#pclose').addEventListener('click',()=>{$('#panel').classList.add('hide');wallet();renderCards();});
function equipItem(id){const i=save.bag.findIndex(x=>x.id===id);if(i<0)return;const it=save.bag.splice(i,1)[0];if(save.eq[it.slot])save.bag.push(save.eq[it.slot]);save.eq[it.slot]=it;}
$('#pbody').addEventListener('click',ev=>{const b=ev.target.closest('button[data-a]');if(!b||b.disabled||tab==='acc')return;const id=b.dataset.id;
  switch(b.dataset.a){
    case 'equip':equipItem(id);renderPortraits();break;
    case 'arena':if((save.troBest||0)>=CARTES.MAPS[id].tro){save.arena=id;sfx('click');}break;
    case 'troad':{const r=CARTES.ROAD.find(x=>x.t===+id);if(r&&!r.map&&(save.troBest||0)>=r.t&&!save.troad.includes(r.t)){grant(r);save.troad.push(r.t);sfx('chest');toast('Récompense récupérée !');}break;}
    case 'uneq':if(save.eq[id]){save.bag.push(save.eq[id]);delete save.eq[id];}renderPortraits();break;
    case 'sell':askSell(id);return;
    case 'buy':{const i=save.stock.findIndex(x=>x.id===id);if(i>=0&&save.gold>=save.stock[i].price){save.gold-=save.stock[i].price;save.bag.push(save.stock.splice(i,1)[0]);}break;}
    case 'renew':if(save.gold>=30){save.gold-=30;refillMarket();}break;
    case 'fpick':{const [r,iid]=id.split(':');fuseToggle(+r,iid);sfx('click');break;}
    case 'fuse':{const it=fuseItems(+id);if(it){persist();renderPanel();revealItem(it,'Fusion réussie !');}return;}
    case 'upg':{const it=save.eq[id];if(upgradeItem(it)){sfx('coin');toast(`${it.name} +${it.up} !`);}break;}
    case 'pack':buyPack(+id);return;
    case 'hgbuy':buyHG(id);break;
    case 'vkeys':if(save.cry>=KEYPACK.cry){save.cry-=KEYPACK.cry;save.vkeys+=KEYPACK.n;track('purchase',{type:'vkeys',id:'pack3',cur:'cry',amount:KEYPACK.cry});sfx('chest');toast(`${KEYPACK.n} clés de voie ajoutées !`);}break;
    case 'skcls':skinTab=id;break;
    case 'sksub':skSub=id;break;
    case 'tab':tab=id;break;
    case 'goskins':skinTab=chosen;tab='skins';break;
    case 'skview':openSkin(id);return;
    case 'cview':openCos(id);return;
    case 'adcry':{const A=adCry(),b=ev.target.closest('[data-a]');if(A.n>=AD_CRY.n||(b&&b.disabled))return;if(b)b.disabled=true;
      Portal.rewarded().then(ok=>{track('ad',{placement:'daily_cry',ok});const A=adCry();
        if(ok&&A.n<AD_CRY.n){A.n++;if(A.n>=AD_CRY.n){save.cry+=AD_CRY.cry;sfx('chest');toast(`+${AD_CRY.cry} cristaux ! Merci, à demain.`);}else{sfx('coin');toast(`Vidéo ${A.n}/${AD_CRY.n} : encore une pour ${AD_CRY.cry} cristaux !`);}persist();}
        else if(!ok&&Portal.kind)toast('Publicité indisponible pour le moment');
        wallet();if(!$('#panel').classList.contains('hide'))renderPanel();});return;}
    case 'skbuy':{const k=SKINS[id];if(k&&save.cry>=k.price&&!save.cos.owned.includes(id)){save.cry-=k.price;save.cos.owned.push(id);save.cos.cls[k.cls]=id;track('purchase',{type:'skin',id,cur:'cry',amount:k.price});sfx('chest');renderPortraits();renderCards();toast(`Skin ${k.n} débloqué et équipé !`);}break;}
    case 'skeq':{const k=SKINS[id];if(k&&save.cos.owned.includes(id)){save.cos.cls[k.cls]=save.cos.cls[k.cls]===id?null:id;sfx('click');renderPortraits();renderCards();}break;}
    case 'cbuy':{const c=cosOf(id);if(c&&!c.pass&&save.cry>=c.price&&!save.cos.owned.includes(id)){save.cry-=c.price;save.cos.owned.push(id);save.cos[c.type]=id;track('purchase',{type:'cos',id,cur:'cry',amount:c.price});sfx('chest');}break;}
    case 'cequip':{const c=cosOf(id);if(c&&cosOwn(id)){save.cos[c.type]=save.cos[c.type]===id?null:id;sfx('click');}break;}
    case 'passbuy':if(!save.pass.prem&&save.cry>=PASS.price){save.cry-=PASS.price;save.pass.prem=true;track('purchase',{type:'pass',cur:'cry',amount:PASS.price});sfx('lvl');}break;
    case 'pclaim':{if(!passReady().some(x=>x.id===id)){passView(id);return;}const got=passTake([id]);persist();renderPanel();passGain(got);return;}
    case 'pall':passAll();return;
    case 'srvstats':loadSrvStats();return;
    case 'vcls':viewCls=id;break;
    case 'spec':{const pr=save.prog[viewCls||chosen];if(pr.lvl<SPEC_L)break;if(pr.spec){if(save.gold<RESPEC)break;save.gold-=RESPEC;}pr.spec=id;break;}
    case 'cheat':{if(!DEV)break;const pr=save.prog[viewCls||chosen];pr.lvl=Math.min(MAXL,pr.lvl+5);pr.xp=0;renderPortraits();break;}
  }
  persist();renderPanel();});
$('#loot').addEventListener('click',ev=>{const o=ev.target.closest('[data-open2]');if(o){openPanel(o.dataset.open2);return;}const b=ev.target.closest('button[data-a=equip]');if(!b)return;equipItem(b.dataset.id);persist();b.textContent='Équipé';b.disabled=true;});

/* ---------- cosmétiques et passe de saison ---------- */
const COS=[{id:'skin_jade',type:'skin',n:'Tenue de jade',c:0x2fa37a,t:0xe0c47a,price:300},{id:'skin_sakura',type:'skin',n:'Tenue sakura',c:0xe68aa8,t:0xfaf3e8,price:300},
  {id:'skin_nuit',type:'skin',n:'Tenue de minuit',c:0x23285a,t:0x8a7cff,price:450},{id:'skin_or',type:'skin',n:'Tenue impériale',c:0xb8862b,t:0xfff1b0,price:800,leg:1},
  {id:'fx_flamme',type:'fx',n:'Sorts de flamme',c:0xff7a2a,price:350},{id:'fx_jade',type:'fx',n:'Sorts de jade',c:0x46e0a0,price:350},{id:'fx_ombre',type:'fx',n:"Sorts d'ombre",c:0x9a5aff,price:500},
  {id:'aura_lotus',type:'aura',n:'Aura lotus',c:0xff6ec7,d:'Aura rose, comme une fleur de lotus',price:400},{id:'aura_dragon',type:'aura',n:'Aura du dragon',c:0xffc23a,d:'Aura dorée, comme les écailles du dragon',price:700,leg:1},
  {id:'skin_lanterne',type:'skin',n:'Tenue des lanternes',c:0xc0392b,t:0xffd27a,pass:1},{id:'fx_lanterne',type:'fx',n:'Sorts des lanternes',c:0xff4a3a,pass:1},{id:'aura_lanterne',type:'aura',n:'Aura des lanternes',c:0xff5a1a,d:'Aura orange, comme la flamme des lanternes',pass:1},
  // ailes : gratuites, débloquées en atteignant chaque arène (trophées)
  {id:'wing_temple',type:'wing',n:'Ailes des lanternes',c:0xc0392b,arena:'temple',d:'Plumes rouges à pointes dorées'},{id:'wing_bambou',type:'wing',n:'Ailes de bambou',c:0x2f9a5a,arena:'bambou',d:'Plumes vert jade'},
  {id:'wing_volcan',type:'wing',n:'Ailes de flammes',c:0xff5a1a,arena:'volcan',d:'Ailes de feu du phénix'},{id:'wing_neige',type:'wing',n:'Ailes de givre',c:0x8fdcff,arena:'neige',d:'Plumes blanches et lumineuses'},
  {id:'wing_desert',type:'wing',n:'Ailes des sables',c:0xd9a04a,arena:'desert',d:'Ailes de dragon couleur de sable'},{id:'wing_tombes',type:'wing',n:'Ailes des âmes',c:0x5dffa0,arena:'tombes',d:'Ailes d\'os et âmes vertes'},
  {id:'wing_celeste',type:'wing',n:'Ailes célestes',c:0xffd76a,arena:'celeste',d:'Plumes de lumière à pointes dorées'}];
const COSI={skin:ICO.shirt,fx:ICO.spark,aura:ICO.ring,wing:ICO.dodge},COST={skin:'Couleurs de tenue',fx:'Effets de sorts',aura:'Aura',wing:'Ailes'};
const cosOwn=id=>{const c=COS.find(x=>x.id===id);return c&&c.arena?(save.troBest||0)>=CARTES.MAPS[c.arena].tro:save.cos.owned.includes(id);};let skinTab=null,skSub='cls';
const cosOf=id=>COS.find(x=>x.id===id)||null,hex=c=>'#'+c.toString(16).padStart(6,'0');
const PASS={n:'Saison 1 · Lanternes de jade',tiers:30,per:350,price:950};
function passRw(tr,i){if(tr==='f'){if(i%10===0)return {cry:30};if(i%5===0)return {item:i>=15?2:1};return {gold:i%2?80:120};}
  if(i===10)return {cos:'skin_lanterne'};if(i===20)return {cos:'fx_lanterne'};if(i===30)return {cos:'aura_lanterne'};if(i%3===0)return {cry:50};if(i===15||i===25)return {item:i===25?3:2};return {gold:200};}
const passTier=()=>Math.min(PASS.tiers,Math.floor(save.pass.xp/PASS.per));
function rwCell(r){if(r.gold)return `${svg(ICO.coin)}<span>${r.gold}</span>`;if(r.cry)return `${svg(ICO.gem)}<span>${r.cry}</span>`;
  if(r.item!=null)return `<span style="--rc:${RAR[r.item].c};display:contents">${svg(ICO.gift)}</span><span style="color:${RAR[r.item].c}">${RAR[r.item].n}</span>`;
  const c=cosOf(r.cos);return `<span style="--rc:${hex(c.c)};display:contents">${svg(COSI[c.type])}</span><span>${COST[c.type].split(' ')[0]}</span>`;}
function grant(r){let it=null;if(r.gold)save.gold+=r.gold;if(r.cry)save.cry+=r.cry;if(r.item!=null){it=genItem(r.item);save.bag.push(it);}if(r.cos&&!save.cos.owned.includes(r.cos))save.cos.owned.push(r.cos);return it;}
/* ---------- passe : récompenses prêtes, fenêtre « ce que tu gagnes », rappel et pastilles ---------- */
function passReady(){const L=[],t=passTier();for(let i=1;i<=t;i++){if(!save.pass.cf.includes(i))L.push({id:'f'+i,i,r:passRw('f',i)});if(save.pass.prem&&!save.pass.cp.includes(i))L.push({id:'p'+i,i,r:passRw('p',i)});}return L;}
function passBadge(){if(!save.pass)return;const n=passReady().length;for(const el of[document.querySelector('.tile[data-open="pass"]'),document.querySelector('.tabs [data-t="pass"]'),$('#rmenu')])if(el){if(n)el.dataset.badge=n;else delete el.dataset.badge;}}
// position de la frise : on la garde après un clic ; à l'ouverture, on va à la 1re récompense à prendre (sinon au palier en cours)
function passScroll(px){const P=$('#pbody .pass');if(!P)return;if(px!=null){P.scrollLeft=px;return;}
  const L=passReady(),i=L.length?L[0].i:Math.min(PASS.tiers,passTier()+1),c=P.children[i-1];if(c)P.scrollLeft+=c.getBoundingClientRect().left-P.getBoundingClientRect().left-P.clientWidth/2+c.offsetWidth/2;}
function passTake(ids){const got=[];for(const x of passReady())if(ids.includes(x.id)){(x.id[0]==='f'?save.pass.cf:save.pass.cp).push(x.i);got.push({r:x.r,it:grant(x.r)});}return got;}
function passCard(r,it){let ic,n,d='',col='#f2c14e';
  if(r.gold){ic=svg(ICO.coin);n=`${r.gold} or`;d='Pour acheter et améliorer ton équipement';}
  else if(r.cry){ic=svg(ICO.gem);n=`${r.cry} cristaux`;d='Pour la boutique : skins, héros et passe premium';col='#4fc8ff';}
  else if(r.item!=null){const R=RAR[r.item],u=it&&itemImg(it);col=R.c;ic=u?`<img src="${u}" alt="">`:svg(ICO.gift);n=it?esc(it.name):'Objet surprise';d=`<span style="color:${R.c}">${R.n}</span>`+(it?`<span class="ist">${statChips(it.st)}</span>`:'<span>Arme ou armure tirée au hasard</span>');}
  else{const c=cosOf(r.cos),im=portraitOf(chosen,c.type==='skin'?{tier:0,cosC:{c:c.c,t:c.t}}:c.type==='aura'?{tier:0,aura:c.c}:{tier:0,fxc:c.c});col=hex(c.c);ic=im?`<img src="${im}" alt="">`:svg(COSI[c.type]);n=c.n;d=c.d||(c.type==='skin'?'Couleur de la tenue, pour tous tes héros.':'Couleur de tes attaques et de tes sorts.');}
  return `<div class="prw" style="--rc:${col}"><div class="pic">${ic}</div><b>${n}</b><small>${d}</small></div>`;}
function passGain(got){if(!got.length)return;let g=0,c=0;const L=[];for(const x of got){if(x.r.gold)g+=x.r.gold;else if(x.r.cry)c+=x.r.cry;else L.push(x);}
  if(c)L.unshift({r:{cry:c}});if(g)L.unshift({r:{gold:g}});const cos=L.length===1&&L[0].r.cos,it=L.length===1&&L[0].it;
  $('#sheet').innerHTML=`<div class="dbox passpop"><h2>${L.length>1?'Récompenses obtenues !':'Récompense obtenue !'}</h2><div class="prws">${L.map(x=>passCard(x.r,x.it)).join('')}</div>${it?`<button class="go" data-feq="${it.id}">${svg(ICO.up,'mini')} Équiper</button>`:cos?`<button class="go" data-pceq="${cos}">${svg(ICO.check,'mini')} Équiper</button>`:''}<button class="go${it||cos?' alt':''}" id="shx">${it?'Garder dans le sac':'Continuer'}</button></div>`;
  $('#sheet').classList.remove('hide');sfx('chest');if(typeof sparks==='function'&&!lootFxOff){const e=$('#sheet .pic');if(e){const [x,y]=ctr(e);sparks(x,y,'#f2c14e',22,110);}}}
function passView(id){const t=id[0],i=+id.slice(1),own=(t==='f'?save.pass.cf:save.pass.cp).includes(i),low=passTier()<i;
  $('#sheet').innerHTML=`<div class="dbox passpop"><h2>${t==='f'?`Palier ${i} · gratuit`:`Palier ${i} · premium`}</h2><div class="prws">${passCard(passRw(t,i))}</div>${own?'<p class="sum">Déjà récupérée</p>':(low?`<p class="sum">Atteins le palier ${i} pour débloquer cette récompense.</p>`:'')+(t==='p'&&!save.pass.prem?'<p class="sum">Réservée au passe premium.</p>':'')}<button class="go" id="shx">Fermer</button></div>`;
  $('#sheet').classList.remove('hide');sfx('click');}
function passAll(){const got=passTake(passReady().map(x=>x.id));persist();wallet();$('#sheet').classList.add('hide');if(!$('#panel').classList.contains('hide'))renderPanel();passGain(got);}
/* ---------- fenêtre « nouvelle arène débloquée » ----------
   save.arSeen = nombre d'arènes déjà annoncées. S'ouvre sur l'écran de fin (après « Niveau supérieur ») ou au menu. */
if(!(save.arSeen>0))save.arSeen=[0,150,400,800].filter(t=>(save.troBest||0)>=t).length;   // ancienne sauvegarde : on n'annonce que les arènes ajoutées depuis
let arTry=0;
function arenaPop(n=0){clearTimeout(arTry);const have=CARTES.ORDER.indexOf(CARTES.mapFor(save.troBest||0))+1;if((state!=='menu'&&state!=='end')||have<=save.arSeen)return;
  if(['#sheet','#panel','#daily','#lvlup'].some(s=>!$(s).classList.contains('hide'))){if(n<400)arTry=setTimeout(()=>arenaPop(n+1),600);return;}
  const id=CARTES.ORDER[save.arSeen],M=CARTES.MAPS[id],w=COS.find(x=>x.arena===id);save.arSeen++;persist();
  $('#sheet').innerHTML=`<div class="dbox arpop" style="--ac:${hex(M.theme.glow)}"><div class="arimg" style="background-image:url(assets/arenes/${id}.jpg)"><span class="artag">${svg(ICO.trophy,'mini')} ${M.tro}</span></div>
    <p class="arnew">Nouvelle arène débloquée !</p><h2>${M.n}</h2>${w?`<div class="arwing"><img src="${portraitOf(chosen,{tier:0,wing:w.id})}" alt=""><span><small>Ailes gagnées</small><b>${w.n}</b></span><button class="go sm" data-arw="${w.id}">Équiper</button></div>`:''}
    <button class="go" data-arp="${id}">${svg(ICO.check,'mini')} Choisir cette arène</button><button class="go alt" data-arc>Continuer</button></div>`;
  $('#sheet').classList.remove('hide');sfx('lvl');vib(60);if(typeof sparks==='function'&&!lootFxOff){const [x,y]=ctr($('#sheet .arimg'));sparks(x,y,hex(M.theme.glow),44,190);lflash(x,y,hex(M.theme.glow),.6);}}
/* ---------- héros offert après quelques combats (CARTES.GIFT) ----------
   giftCheck l'ajoute dès que le compte y est ; giftPop l'annonce quand aucune autre fenêtre n'est ouverte. */
const giftLeft=()=>owns(CARTES.GIFT.cls)?0:Math.max(0,CARTES.GIFT.matches-(save.matches||0));
function giftCheck(){const c=CARTES.GIFT.cls;if(owns(c)||(save.matches||0)<CARTES.GIFT.matches)return;save.chars.push(c);if(!save.giftSeen)save.giftNew=1;track('gift_char',{id:c});}
let giTry=0;
function giftPop(n=0){clearTimeout(giTry);if((state!=='menu'&&state!=='end')||!save.giftNew)return;
  if(['#sheet','#panel','#daily','#lvlup'].some(s=>!$(s).classList.contains('hide'))){if(n<400)giTry=setTimeout(()=>giftPop(n+1),700);return;}
  const c=CARTES.GIFT.cls,C=CLASSES[c];save.giftNew=0;save.giftSeen=1;persist();
  $('#sheet').innerHTML=`<div class="dbox arpop giftpop" style="--ac:#b070ff"><div class="gimg"><img src="${portraitOf(c,{tier:2})}" alt=""></div><p class="arnew">Nouveau héros offert !</p><h2>${C.name}</h2><p class="sum">${C.desc}</p>
    <button class="go" data-cbuy="${c}" data-cur="play">${svg(ICO.check,'mini')} Jouer ce héros</button><button class="go alt" id="shx">Plus tard</button></div>`;
  $('#sheet').classList.remove('hide');sfx('lvl');vib(60);if(!lootFxOff){const [x,y]=ctr($('#sheet .gimg'));sparks(x,y,'#b070ff',44,180);lflash(x,y,'#b070ff',.6);}}
/* prochains objectifs, affichés au-dessus de « Revanche » à la fin d'un combat */
function goalsHTML(){const b=save.troBest||0,t=save.tro||0,L=[],bar=(ic,n,txt,p)=>`<div class="goal"><span class="gi">${svg(ic)}</span><span class="gt"><b>${n}</b><small>${txt}</small></span><span class="gb"><i style="width:${Math.max(4,Math.min(100,Math.round(p*100)))}%"></i></span></div>`;
  const id=CARTES.ORDER.find(k=>CARTES.MAPS[k].tro>b);if(id){const M=CARTES.MAPS[id],i=CARTES.ORDER.indexOf(id),t0=CARTES.MAPS[CARTES.ORDER[i-1]].tro,d=M.tro-t;L.push(bar(ICO.trophy,M.n,d>1?`Plus que ${d} trophées`:`Plus que ${d} trophée`,(t-t0)/(M.tro-t0)));}
  else{const r=CARTES.ROAD.find(x=>!x.map&&x.t>b);if(r)L.push(bar(ICO.gift,'Prochaine récompense',`Plus que ${r.t-t} trophées`,t/r.t));}
  const g=giftLeft();if(g)L.push(bar(ICO.user,`${CLASSES[CARTES.GIFT.cls].name} offert`,g>1?`Encore ${g} combats`:`Encore ${g} combat`,1-g/CARTES.GIFT.matches));return L.join('');}
// fenêtre « palier débloqué » au retour au menu : une seule fois par nouveau palier, et après les autres fenêtres
let passTry=0;
function passRemind(n=0){clearTimeout(passTry);const t=passTier(),L=passReady();if(state!=='menu'||!L.length||t<=(save.passAsk||0))return;
  if(['#sheet','#panel','#daily'].some(s=>!$(s).classList.contains('hide'))){if(n<200)passTry=setTimeout(()=>passRemind(n+1),900);return;}
  save.passAsk=t;persist();const S=L.slice(-5);
  $('#sheet').innerHTML=`<div class="dbox roadpop"><div class="rpic">${svg(ICO.crown)}</div><h2>Passe de saison</h2><p>${L.length>1?`Palier ${t} atteint : ${L.length} récompenses t'attendent !`:`Palier ${t} atteint : une récompense t'attend !`}</p>
    <div class="rpl">${S.map(x=>`<span class="rpi"><small>Palier ${x.i}</small>${rwCell(x.r)}</span>`).join('')}</div>
    <button class="go" data-pall>${svg(ICO.gift,'mini')} Tout récupérer</button><button class="go alt" data-pgo>Voir le passe</button><button class="go alt" id="shx">Plus tard</button></div>`;
  $('#sheet').classList.remove('hide');sfx('coin');}
/* Clés de voie : une clé débloque pour toujours une 2e voie d'un héros (niveau 15 requis) ; on passe ensuite de l'une à l'autre gratuitement.
   La 1re clé s'obtient une seule fois en regardant 2 pubs ; ensuite par lot de 3 en boutique. Changer avec l'or (500) ne garde pas l'ancienne voie. */
save.vkeys=save.vkeys||0;save.specOwn=save.specOwn||{};save.adKey=save.adKey||0;
const KEYPACK={n:3,cry:150},AD_KEY=2;
// vidéos du jour : 2 vidéos regardées = 50 cristaux, une fois par jour (le compteur repart à zéro chaque jour)
const AD_CRY={n:2,cry:50};
function dayKey(){const d=new Date();return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;}
function adCry(){const k=dayKey();if(!save.adCry||save.adCry.d!==k)save.adCry={d:k,n:0};return save.adCry;}
const specHas=(c,id)=>save.prog[c].spec===id||(save.specOwn[c]||[]).includes(id);
save.cos=save.cos||{owned:[],skin:null,fx:null,aura:null};save.cos.cls=save.cos.cls||{};for(const c in CLASSES)if(!(c in save.cos.cls))save.cos.cls[c]=null;save.pass=save.pass||{xp:0,prem:false,cf:[],cp:[]};
save.tro=Math.max(0,save.tro|0);save.troBest=Math.max(save.tro,save.troBest|0);save.troad=Array.isArray(save.troad)?save.troad:[];
const arenaNow=()=>save.arena&&CARTES.MAPS[save.arena]&&(save.troBest||0)>=CARTES.MAPS[save.arena].tro?save.arena:CARTES.mapFor(save.troBest);
save.uid=save.uid||('u'+uid()+uid());save.an=save.an||{n:{},cls:{},tuto:{},days:[],ads:0,buys:[]};
function applyCos(e){const f=cosOf(save.cos.fx),a=cosOf(save.cos.aura);e.fxCol=f?f.c:null;e.auraCol=a?a.c:null;
  // aura au sol : disque lumineux + deux anneaux qui tournent en sens inverse (animés dans la boucle du jeu)
  if(a&&e.h&&!e.h.aura)e.h.aura=auraMesh(e.h.root,a.c);}
function auraMesh(root,c){const add=(geo,op,y)=>{const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.y=y;root.add(m);return m;};
  const disc=add(new THREE.PlaneGeometry(2.6,2.6),.5,.03);disc.material.map=glowTex;disc.material.needsUpdate=true;
  const r1=add(new THREE.RingGeometry(.78,.88,48,1,0,TAU*.8),.7,.05),r2=add(new THREE.RingGeometry(1,1.05,48,1,0,TAU*.6),.6,.06);return {disc,r1,r2};}
function auraTick(a,dt,t){const p=.5+.5*Math.sin(t*3);a.r1.rotation.z+=dt*.8;a.r2.rotation.z-=dt*1.3;a.r1.material.opacity=.45+.35*p;a.disc.material.opacity=.35+.3*p;a.r2.scale.setScalar(1+.08*p);}
/* ---------- statistiques ---------- */
const NETQ=[];let flushT=0;
function track(ev,d={}){try{const a=save.an,dd=new Date(),today=`${dd.getFullYear()}-${dd.getMonth()+1}-${dd.getDate()}`;a.n[ev]=(a.n[ev]||0)+1;
  if(ev==='match_end'){const k=d.cls;a.cls[k]=a.cls[k]||{m:0,w:0,t:0};a.cls[k].m++;if(d.win)a.cls[k].w++;a.cls[k].t+=d.dur||0;}
  if(ev==='tuto_step')a.tuto[d.k]=(a.tuto[d.k]||0)+1;if(ev==='ad'&&d.ok)a.ads++;if(ev==='purchase'){a.buys.push(d);if(a.buys.length>50)a.buys.shift();}
  if(!a.days.includes(today)){a.days.push(today);if(a.days.length>90)a.days.shift();}
  if(API){NETQ.push({uid:save.uid,ev,d,t:Date.now()});clearTimeout(flushT);flushT=setTimeout(flushEv,1500);}}catch(err){}}
function flushEv(){if(!API||!NETQ.length)return;const batch=NETQ.splice(0,NETQ.length);try{fetch(API.replace(/\/$/,'')+'/api/events',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(batch),keepalive:true}).catch(()=>{});}catch(err){}}
/* ---------- portails web (CrazyGames, Poki) et pubs récompensées ---------- */
const Portal={kind:(window.FA_CG_ON&&window.CrazyGames&&window.CrazyGames.SDK)?'cg':window.PokiSDK?'poki':null,   // FA_CG_ON : vrai seulement sur le site CrazyGames (SDK déjà prêt)
  init(){try{if(this.kind==='poki')PokiSDK.init().catch(()=>{});
    if(this.kind==='cg'){const G=CrazyGames.SDK.game,mu=s=>{if(s&&typeof s.muteAudio==='boolean'){muted=s.muteAudio;if(typeof sndTxt==='function')sndTxt();}};   // réglage « son coupé » du site
      mu(G.settings);if(G.addSettingsChangeListener)G.addSettingsChangeListener(mu);}}catch(err){}},
  start(){try{if(this.kind==='poki')PokiSDK.gameplayStart();if(this.kind==='cg')CrazyGames.SDK.game.gameplayStart();}catch(err){}},
  stop(){try{if(this.kind==='poki')PokiSDK.gameplayStop();if(this.kind==='cg')CrazyGames.SDK.game.gameplayStop();}catch(err){}},
  rewarded(){return new Promise(res=>{const was=muted;if(this.kind!=='cg')muted=true;const done=ok=>{muted=was;res(!!ok);};try{
    if(this.kind==='poki'){PokiSDK.rewardedBreak().then(done).catch(()=>done(false));return;}
    if(this.kind==='cg'){CrazyGames.SDK.ad.requestAd('rewarded',{adFinished:()=>done(true),adError:()=>done(false),adStarted:()=>{muted=true;}});return;}}catch(err){}
    demoAd().then(done);});}};
Portal.init();
function demoAd(){return new Promise(res=>{const o=$('#adov');let t=0;const T=5;
  o.innerHTML=`<div class="adbox"><h2>Publicité (démo)</h2><p class="sum">Ici s'affichera une vraie publicité récompensée sur CrazyGames, Poki ou dans l'application mobile.</p><div class="bar"><i style="width:0%"></i></div><p class="sum" id="adt">${T} s</p></div>`;
  o.classList.remove('hide');const iv=setInterval(()=>{t+=.2;o.querySelector('.bar i').style.width=Math.min(100,t/T*100)+'%';$('#adt').textContent=Math.max(0,Math.ceil(T-t))+' s';
    if(t>=T){clearInterval(iv);o.classList.add('hide');res(true);}},200);});}

/* ---------- niveaux et spécialisations ---------- */
const MAXL=50,SPEC_L=15,RESPEC=500,need=l=>Math.round(100+l*l*2.5);
const MILE={5:{g:200,r:1},10:{g:300,r:1},15:{g:400,r:2},20:{g:600,r:2},25:{g:800,r:3}};
const nextMile=l=>Object.keys(MILE).map(Number).find(L=>L>l)||null;
/* Voies : choix entre 2 voies au niveau 15, puis bonus automatiques aux niveaux 30 et 45.
   Chaque palier remplace les valeurs du précédent pour les mêmes clés (les valeurs sont donc les totaux). */
const SPECS={
  guerrier:[
    {id:'paladin',ic:ICO.pala,n:'Gardien sacré',t:[{l:15,d:'+20 % de vie',m:{hpM:1.2}},{l:30,d:'−10 % de dégâts subis, Tourbillon te soigne de 10 %',m:{defM:.9,whirlHeal:.1}},{l:45,d:'+35 % de vie, Tourbillon soigne 18 %',m:{hpM:1.35,whirlHeal:.18}}]},
    {id:'berserker',ic:ICO.axe,n:'Berserker',t:[{l:15,d:'+15 % de dégâts',m:{atkM:1.15}},{l:30,d:'Vol de vie 10 %, attaque 15 % plus rapide',m:{life:.1,cd:{atk:.85}}},{l:45,d:'+30 % de dégâts, Tourbillon +40 %',m:{atkM:1.3,s1Dmg:1.4}}]}],
  mage:[
    {id:'pyro',ic:ICO.flame,n:'Pyromancien',t:[{l:15,d:'Météore : +25 % de dégâts',m:{s1Dmg:1.25}},{l:30,d:'Météore : recharge en 5 s, +25 % de zone',m:{cd:{s1:5/7},s1R:1.25}},{l:45,d:'+15 % de dégâts, Météore +50 %',m:{atkM:1.15,s1Dmg:1.5}}]},
    {id:'cryo',ic:ICO.snow,n:'Cryomancien',t:[{l:15,d:'+15 % de vie',m:{hpM:1.15}},{l:30,d:'Nova de givre gèle 0,8 s, +20 % de zone',m:{freeze:.8,s2R:1.2}},{l:45,d:'+25 % de vie, gel 1,2 s, Nova −25 % de recharge',m:{hpM:1.25,freeze:1.2,cd:{s2:.75}}}]}],
  archer:[
    {id:'elite',ic:ICO.target,n:"Tireur d'élite",t:[{l:15,d:'Flèches : +20 % de dégâts',m:{atkDmg:1.2}},{l:30,d:'+25 % de portée, flèches plus rapides',m:{range:1.25,prjSp:1.2}},{l:45,d:'Flèches +35 %, flèche entravante +50 %',m:{atkDmg:1.35,s2Dmg:1.5}}]},
    {id:'rodeur',ic:ICO.leaf,n:'Rôdeur',t:[{l:15,d:'+10 % de vitesse',m:{spdM:1.1}},{l:30,d:'Esquive −40 % de recharge, ralentissements doublés',m:{cd:{dodge:.6},slowM:2}},{l:45,d:'+15 % de vitesse, volée de 7 flèches',m:{spdM:1.15,volley:7}}]}],
  assassin:[
    {id:'ombre',ic:ICO.blades,n:"Lame de l'ombre",t:[{l:15,d:'+15 % de dégâts',m:{atkM:1.15}},{l:30,d:"Pas de l'ombre : −30 % de recharge",m:{cd:{s1:.7}}},{l:45,d:'+30 % de dégâts, invisibilité +1 s',m:{atkM:1.3,invisT:1}}]},
    {id:'venin',ic:ICO.leaf,n:'Maître des poisons',t:[{l:15,d:'Poison +30 %',m:{poisonM:1.3}},{l:30,d:'5 dagues au lieu de 3',m:{daggers:5}},{l:45,d:'Poison +60 %, vol de vie 8 %',m:{poisonM:1.6,life:.08}}]}],
  ronin:[
    {id:'kensei',ic:ICO.blades,n:'Kensei',t:[{l:15,d:'Katana : +15 % de dégâts',m:{atkDmg:1.15}},{l:30,d:'Iaijutsu : −30 % de recharge',m:{cd:{s1:.7}}},{l:45,d:'Katana +30 %, Iaijutsu +50 %',m:{atkDmg:1.3,s1Dmg:1.5}}]},
    {id:'bushido',ic:ICO.pala,n:'Bushido',t:[{l:15,d:'+15 % de vie',m:{hpM:1.15}},{l:30,d:'Garde parfaite : 1,5 s',m:{parryT:1.5}},{l:45,d:'+30 % de vie, contre-attaque +60 %',m:{hpM:1.3,s2Dmg:1.6}}]}],
  necro:[
    {id:'liche',ic:ICO.star,n:'Liche',t:[{l:15,d:'Drain de vie 40 % (au lieu de 25 %)',m:{drain:.4}},{l:30,d:'4 âmes errantes au lieu de 3',m:{souls:4}},{l:45,d:'+20 % de dégâts, drain 55 %',m:{atkM:1.2,drain:.55}}]},
    {id:'fleau',ic:ICO.flame,n:'Fléau',t:[{l:15,d:'Marque de mort : +25 % de zone',m:{s2R:1.25}},{l:30,d:'Marque : −25 % de recharge, ralentit plus',m:{cd:{s2:.75},slowM:1.6}},{l:45,d:'Marque +60 % de dégâts, +15 % de vie',m:{s2Dmg:1.6,hpM:1.15}}]}]};
for(const c in SPECS)for(const x of SPECS[c])x.d=x.t.map(t=>`Niv. ${t.l} : ${t.d}`);
// Anciennes spécialisations (choix au niveau 30) → nouvelle voie.
const SPEC_MIGR={lame:'berserker',arcane:'pyro',volee:'elite'};
const specOf=(c,id)=>(SPECS[c]||[]).find(x=>x.id===id)||null;
function makeMod(cls,spec,lvl=99){const m={hpM:1,defM:1,atkM:1,spdM:1,life:0,whirlHeal:0,s1Dmg:1,s2Dmg:1,atkDmg:1,s1R:1,s2R:1,freeze:0,range:1,prjSp:1,slowM:1,volley:5,enRegM:1,invisT:0,poisonM:1,daggers:3,parryT:1,drain:.25,souls:3,cd:{atk:1,s1:1,s2:1,dodge:1}};
  const sp=specOf(cls,spec);if(sp)for(const t of sp.t)if(lvl>=t.l)for(const k in t.m){if(k==='cd')Object.assign(m.cd,t.m.cd);else m[k]=t.m[k];}return m;}
function applyStats(e,lvl,spec,gear){e.lvl=lvl;e.spec=spec;const m=e.mod=makeMod(e.cls,spec,lvl),lv=lvl-1,g=gear||{hp:0,atk:0,def:0,spd:0};
  if(gear)applyPow(e);e.maxHp=Math.round(e.C.hp*(1+lv*.02)*m.hpM)+g.hp;e.atkM=(1+lv*.01)*m.atkM*(1+g.atk/100);e.defM=m.defM*(1-g.def/100);e.spdM=m.spdM*(1+g.spd/100);
  if(spec&&!e.aura){e.aura=add(footGeo,addMat(0xf2c14e),0,.05,0,e.h.root);e.aura.scale.setScalar(1.3);e.aura.rotation.x=-Math.PI/2;e.aura.material.opacity=.75;}}
save.prog=save.prog||{};for(const c in CLASSES){const p=save.prog[c];if(!p||typeof p.lvl!=='number')save.prog[c]={lvl:1,xp:0,spec:null};else if(SPEC_MIGR[p.spec])p.spec=SPEC_MIGR[p.spec];}
save.chars=Array.isArray(save.chars)?save.chars.filter(c=>CLASSES[c]):[];if(!owns(save.cls)){save.cls='guerrier';chosen='guerrier';}persist();
function addXp(pr,x){if(pr.lvl>=MAXL)return;pr.xp+=x;while(pr.lvl<MAXL&&pr.xp>=need(pr.lvl)){pr.xp-=need(pr.lvl);pr.lvl++;}if(pr.lvl>=MAXL)pr.xp=0;}
const xpPct=pr=>pr.lvl>=MAXL?100:Math.round(pr.xp/need(pr.lvl)*100);
const xpBar=pr=>`<div class="xpb"><i style="width:${xpPct(pr)}%"></i></div><div class="bl"><span>${pr.lvl>=MAXL?'Niveau maximum':`${pr.xp} / ${need(pr.lvl)} XP vers le niveau ${pr.lvl+1}`}</span></div>`;
const PIPS={guerrier:[5,1,3],mage:[3,4,3],archer:[3,5,5],assassin:[3,1,5],ronin:[5,2,4],necro:[4,4,3]};let portraits={};
let PR=null;const PCACHE={};
function portraitOf(c,look){const key=c+'|'+(look.tier||0)+'|'+(look.spec||'')+'|'+(look.skinId||'')+'|'+(look.myth||[]).join(',')+'|'+(look.cosC?look.cosC.c+':'+look.cosC.t:'')+'|'+(look.aura||'')+'|'+(look.fxc||'')+'|'+(look.wing||'');if(PCACHE[key]!=null)return PCACHE[key];
  try{if(!PR){const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(240,240);r.outputEncoding=THREE.sRGBEncoding;
      // mêmes lumières que l'arène et l'aperçu 360° : les couleurs (armes, tenues) sont les mêmes qu'en jeu
      const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0x7f98ff,0x22142a,1));const dl=new THREE.DirectionalLight(0xffe0c0,1);dl.position.set(-10,30,14);sc.add(dl);
      const pl=new THREE.PointLight(0x3aa8ff,1.2,14);pl.position.set(0,4,2);sc.add(pl);const cam2=new THREE.PerspectiveCamera(30,1,.1,50);cam2.position.set(0,1.8,4.8);cam2.lookAt(0,1.35,0);PR={r,sc,c:cam2};}
    const col={guerrier:0x2f6fd0,mage:0x7a3d9a,archer:0x2e7d5b,assassin:0x2a2240,ronin:0x8a1c1c,necro:0x1f3a24}[c],h=makeHero(c,col,0x4fd1ff,null,look);
    for(const ch of h.root.children)if(ch.geometry===blobGeo||ch.geometry===footGeo)ch.visible=false;
    h.root.rotation.y=look.wing?2.5:.5;if(c==='ronin'){h.arms[0].rotation.x=-1.3;h.arms[1].rotation.x=-.6;}else if(c==='assassin'){h.arms[0].rotation.x=-1.2;h.arms[1].rotation.x=-1.4;}else if(c==='necro'){h.arms[0].rotation.x=-.5;h.arms[1].rotation.set(-1.3,0,.3);}else if(c==='guerrier'){h.arms[0].rotation.x=-1.1;h.arms[1].rotation.x=look.spec==='lame'&&look.tier>=3?-1.1:-.9;}else if(c==='mage'){h.arms[0].rotation.x=-.5;h.arms[1].rotation.set(-1.3,0,.3);}else{h.arms[1].rotation.x=-1.5;h.arms[0].rotation.x=-1.3;}
    if(h.spin)h.spin.rotation.y=.6;
    // aperçus boutique : aura (cercle + lueurs qui montent) et effets de sorts (boule d'énergie dans la main + étincelles), dans la couleur achetée
    const extra=[],spr=(col,s,x,y,z,soft)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:col,blending:soft?THREE.NormalBlending:THREE.AdditiveBlending,opacity:soft?.7:1,depthWrite:false,transparent:true}));m.scale.setScalar(s);m.position.set(x,y,z);PR.sc.add(m);extra.push(m);return m;};
    if(look.aura){const r=new THREE.Mesh(new THREE.RingGeometry(.55,.85,40),new THREE.MeshBasicMaterial({color:look.aura,transparent:true,opacity:.9,side:THREE.DoubleSide}));r.rotation.x=-Math.PI/2;r.position.y=.03;PR.sc.add(r);extra.push(r);
      spr(look.aura,4.2,0,1.2,-.9,1);spr(look.aura,2.4,0,.5,0,1);for(let k=0;k<12;k++){const a=k*2.4;spr(look.aura,.28+(k%3)*.14,Math.cos(a)*.75,.25+k*.18,Math.sin(a)*.4+.2);}}
    if(look.fxc){h.root.updateMatrixWorld(true);const hb=h.model&&h.model.getObjectByName('handslotr'),p=new THREE.Vector3(.45,1.2,.35);if(hb)hb.getWorldPosition(p);
      spr(look.fxc,1.2,p.x,p.y,p.z+.2);spr(0xffffff,.6,p.x,p.y,p.z+.25);for(let k=0;k<10;k++){const a=k*.63,d=.45+(k%3)*.18;spr(k%4?look.fxc:0xffffff,.2+(k%3)*.1,p.x+Math.cos(a)*d,p.y+Math.sin(a)*d*.9,p.z+.25);}}
    PR.sc.add(h.root);PR.r.render(PR.sc,PR.c);PCACHE[key]=PR.r.domElement.toDataURL('image/png');PR.sc.remove(h.root);
    for(const m of extra){PR.sc.remove(m);if(m.geometry&&!m.isSprite)m.geometry.dispose();m.material.dispose();}if(typeof freeObj==='function')freeObj(h.root);}
  catch(err){PCACHE[key]='';}return PCACHE[key];}
function botSkin(c){if(Math.random()>.4)return null;const l=Object.keys(SKINS).filter(id=>SKINS[id].cls===c);return pick(l);}
function myLook(c){const pr=save.prog[c],sk=cosOf(save.cos.skin);return {tier:tierOf(pr.lvl,pr.spec),spec:pr.spec,skin:!!sk,cosC:sk?{c:sk.c,t:sk.t}:null,skinId:save.cos.cls[c]||null,wing:save.cos.wing&&cosOwn(save.cos.wing)?save.cos.wing:null,myth:(E=>Object.keys(E).filter(k=>E[k]&&E[k].r===4).sort())(eqOf(c))};}
function renderPortraits(){for(const c of Object.keys(CLASSES))portraits[c]=portraitOf(c,myLook(c));}
function treeHTML(){return Object.keys(CLASSES).map(c=>{const pr=save.prog[c],open=pr.lvl>=SPEC_L,sp=specOf(c,pr.spec);
  const own=owns(c),P=CLASSES[c].paid;
  if(!own)return `<div class="branch locked"><button class="cnode buyc" data-buyc="${c}" aria-label="${CLASSES[c].name}, à débloquer">${portraits[c]?`<img src="${portraits[c]}" alt="">`:''}<span class="lkc">${svg(ICO.lock)}</span></button>
    <b class="cname">${CLASSES[c].name}</b><span class="rank">${c===CARTES.GIFT.cls?`Offert dans ${giftLeft()} ${giftLeft()>1?'combats':'combat'}`:'À débloquer'}</span><span class="cprice">${svg(ICO.gem,'mini')} ${P.cry} · ${svg(ICO.coin,'mini')} ${P.gold.toLocaleString('fr-FR')}</span></div>`;
  return `<div class="branch${c===chosen?' on':''}"><button class="cnode" data-c="${c}" style="--p:${xpPct(pr)}" aria-label="${CLASSES[c].name}, niveau ${pr.lvl}">${portraits[c]?`<img src="${portraits[c]}" alt="">`:`<span class="ph">${svg(ICON[CLASSES[c].atk.icon])}</span>`}<span class="lvb">${pr.lvl}</span></button>
    <b class="cname">${CLASSES[c].name}</b><span class="rank">${RANKS[tierOf(pr.lvl,pr.spec)]}</span><div class="pips">${[ICO.heart,ICO.target,ICO.boot].map((ic,i)=>`<span class="pip">${svg(ic)}${[0,1,2,3,4].map(k=>`<i class="${k<PIPS[c][i]?'f':''}"></i>`).join('')}</span>`).join('')}</div>
    <svg class="links${open?' open':''}" viewBox="0 0 100 24" preserveAspectRatio="none"><path d="M50 0V9M25 9H75M25 9V24M75 9V24"/></svg>
    <div class="specs">${SPECS[c].map(x=>`<button class="snode ${pr.spec===x.id?'chosen':open?(pr.spec?'alt':'ready'):'locked'}" data-c="${c}" data-s="${x.id}" aria-label="${x.n}">${svg(x.ic)}${open?'':`<span class="lk">${svg(ICO.lock)}</span>`}</button>`).join('')}</div>
    <span class="req${open?' ok':''}">${open?(sp?sp.n:'À choisir !'):`${svg(ICO.lock,'mini')} Niv. ${SPEC_L}`}</span></div>`;}).join('');}
function renderCards(){$('#tree').innerHTML=treeHTML();}
let viewCls=null;
function renderClassTab(){const c=chosen,pr=save.prog[c],nm=nextMile(pr.lvl);
  const evo=[0,1,2,3,4].map(t=>{const lk=pr.lvl<TIER_L[t],need=t>=2&&!pr.spec,img=need?'':portraitOf(c,{tier:t,spec:t>=2?pr.spec:null});
    return `<div class="evo${lk?' lk':''}${tierOf(pr.lvl,pr.spec)===t?' cur':''}">${img?`<img src="${img}" alt="">`:`<span class="q">${need?'?':svg(ICON[CLASSES[c].atk.icon])}</span>`}<b>${RANKS[t]}</b><span>Niv. ${TIER_L[t]}</span><small>${need&&!lk?'Choisis ta voie':UNLOCK[t]}</small></div>`;}).join('');
  return `<div class="tree">${treeHTML()}</div><div class="xpline"><b>${CLASSES[c].name} · niv. ${pr.lvl}</b>${xpBar(pr)}</div><h3>Évolution de l'apparence</h3><div class="evos">${evo}</div>`
    +(nm?`<div class="mile">${svg(ICO.gift)}<span>Niv. ${nm}</span><span>${svg(ICO.coin,'mini')} ${MILE[nm].g}</span><span class="rchip" style="--rc:${RAR[MILE[nm].r].c}">+ ${RAR[MILE[nm].r].n}</span></div>`:'')
    +(DEV?`<div class="row"><button class="go sm alt2" data-a="cheat">+5 niv. (test)</button></div>`:'');}
