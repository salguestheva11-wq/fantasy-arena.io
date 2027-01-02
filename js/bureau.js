/* Bonk Heroes · Version ordinateur (souris + clavier). Rien ici ne s'applique aux écrans tactiles.
   - barre de vie et d'actions au centre en bas, avec la touche de chaque action ;
   - caméra un peu plus proche, qui regarde vers la souris ; molette = zoom ;
   - vraies ombres, coupées toutes seules si l'ordinateur ralentit ;
   - Échap = pause (ou fermer un menu), Entrée = bouton principal de l'écran de fin. */
if(!touch){
document.body.classList.add('desk');
const DESK={zoom:.9,lx:0,lz:0,paused:false,shadow:false};
/* ---------- barre du bas ---------- */
{const p=$('#pad'),b=document.createElement('div');b.id='php';b.innerHTML='<u></u><i></i><b></b>';p.prepend(b);
 const K={atk:'Clic gauche',s1:'Clic droit',s2:'E',dodge:'Espace',lock:'Tab'};
 for(const k of['atk','s1','s2','dodge','lock']){const e=$('#b-'+k),l=e.querySelector('.k');l.textContent=K[k];p.appendChild(e);}}
const phI=$('#php i'),phU=$('#php u'),phB=$('#php b');let phS='';
window.deskHud=()=>{const e=player,hp=Math.max(0,Math.ceil(e.hp)),s=hp+'/'+Math.round(e.maxHp);if(s===phS)return;phS=s;const w=Math.max(0,Math.min(100,e.hp/e.maxHp*100))+'%';
  phI.style.width=phU.style.width=w;phB.textContent=hp+' / '+Math.round(e.maxHp);$('#php').classList.toggle('low',e.hp<e.maxHp*.3);};
/* ---------- caméra ---------- */
window.deskCam=dt=>{const on=mouse.has&&player&&!player.dead&&!DESK.paused,k=1-Math.exp(-4*dt);DESK.lx+=((on?mouse.x*2.6:0)-DESK.lx)*k;DESK.lz+=((on?-mouse.y*1.8:0)-DESK.lz)*k;
  if(W>=H)camDist+=(DESK.zoom-camDist)*(1-Math.exp(-10*dt));return DESK;};
addEventListener('wheel',ev=>{if(state==='play'&&!DESK.paused)DESK.zoom=Math.max(.72,Math.min(1.15,DESK.zoom+Math.sign(ev.deltaY)*.06));},{passive:true});
/* ---------- ombres ---------- */
const SHKEY='fa-ombres';let shOff=false,shBad=0;try{shOff=localStorage.getItem(SHKEY)==='0';}catch(err){}
function shSet(on){DESK.shadow=on;sun.castShadow=on;renderer.shadowMap.enabled=on;scene.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of ms)m.needsUpdate=true;});}
const shLit=o=>o.isMesh&&o.material&&!o.material.transparent&&(o.material.isMeshStandardMaterial||o.material.isMeshLambertMaterial||o.material.isMeshPhongMaterial);
function shMark(root,cast){root.traverse(o=>{if(shLit(o)){o.castShadow=cast;o.receiveShadow=true;}});}
if(!shOff){renderer.shadowMap.type=THREE.PCFSoftShadowMap;sun.shadow.mapSize.set(2048,2048);const c=sun.shadow.camera;c.left=-30;c.right=30;c.top=26;c.bottom=-26;c.near=5;c.far=80;sun.shadow.bias=-.0008;sun.shadow.normalBias=.04;scene.add(sun.target);shSet(true);}
let shKit='';
window.deskShadow=()=>{if(!DESK.shadow)return;
  const k0=kitG.children[0]||mapG.children[0],key=mapId+KIT.ready+(k0?k0.uuid:'')+kitG.children.length;if(key!==shKit){shKit=key;shMark(kitG,true);shMark(mapG,true);floorMesh.receiveShadow=true;}
  for(const e of ents){const m=e.h.model||e.h.root;if(e.h._sh!==m){e.h._sh=m;shMark(e.h.root,true);}}
  const q=.5,x=Math.round(camT.x/q)*q,z=Math.round(camT.z/q)*q;sun.target.position.set(x,0,z);sun.position.set(x-10,30,z+14);};
/* l'ordinateur ralentit (moins de 40 images/s, 3 mesures de suite) : on coupe les ombres et on s'en souvient */
window.deskSlow=avg=>{if(!DESK.shadow)return;shBad=avg>25?shBad+1:0;if(shBad>=3){shSet(false);try{localStorage.setItem(SHKEY,'0');}catch(err){}}};
/* ---------- pause ---------- */
const pz=document.createElement('section');pz.id='pause';pz.className='ov hide';pz.setAttribute('role','dialog');
pz.innerHTML='<div class="dbox"><h2>Pause</h2><p class="sum pzon hide">Le combat en ligne continue.</p><button class="go" data-pz="go">Continuer</button><button class="go sm alt" data-pz="snd"></button><button class="go sm alt" data-pz="quit">Quitter le combat</button><p class="sum pzk"><b>WASD / ZQSD</b> ou flèches : bouger<br><b>Clic gauche</b> : attaque · <b>Clic droit</b> et <b>E</b> : compétences<br><b>Espace</b> : esquive · <b>Molette</b> : zoom</p></div>';
document.body.appendChild(pz);const pzS=()=>{pz.querySelector('[data-pz=snd]').textContent=muted?'Remettre le son':'Couper le son';};
function pauseSet(on){if(on&&(state!=='play'||window.FA_HOLD))return;if(on===!pz.classList.contains('hide'))return;pz.classList.toggle('hide',!on);DESK.paused=on;window.FA_PAUSE=on&&mode!=='online';window.FA_PMENU=on;
  pz.querySelector('.pzon').classList.toggle('hide',mode!=='online');atkHeld=false;for(const k in keys)keys[k]=false;pzS();if(on){Portal.stop();pz.querySelector('[data-pz=go]').focus();}else if(state==='play')Portal.start();}
pz.addEventListener('click',ev=>{const b=ev.target.closest('[data-pz]');if(!b)return;sfx('click');
  if(b.dataset.pz==='snd'){$('#snd').click();pzS();return;}
  if(b.dataset.pz==='go'){pauseSet(false);return;}
  pauseSet(false);Portal.stop();if(mode==='train'){exitTrial();return;}if(intro){introHide();intro=null;}$('#tuto').classList.add('hide');goMenu();});
addEventListener('blur',()=>{if(state==='play'&&mode!=='online'&&!window.FA_NOBLUR)pauseSet(true);});
/* un ancien message ne reste pas affiché par-dessus un menu qu'on vient d'ouvrir */
{const o=openPanel;window.openPanel=t=>{if($('#panel').classList.contains('hide'))document.querySelectorAll('#toast').forEach(x=>x.remove());return o(t);};}
/* ---------- clavier dans les menus ---------- */
const shown=s=>{const e=$(s);return !!e&&!e.classList.contains('hide');};let endT=0;new MutationObserver(()=>{if(shown('#end')){endT=performance.now();pauseSet(false);}}).observe($('#end'),{attributes:true,attributeFilter:['class']});
addEventListener('keydown',ev=>{if(ev.target.closest&&ev.target.closest('input,textarea'))return;
  if(ev.key==='Escape'||(ev.code==='KeyP'&&state==='play')){
    if(shown('#pause')){pauseSet(false);return;}
    if(state==='play'){pauseSet(true);return;}
    if(shown('#sheet')){if($('#sheet [data-rx]'))$('#sheet [data-rx]').click();$('#sheet').classList.add('hide');sfx('click');return;}
    if(shown('#panel')){$('#pclose').click();sfx('click');return;}
    if($('#menu').classList.contains('mopen'))rmenuSet(false);}
  else if((ev.key==='Enter'||ev.key===' ')&&state==='end'&&shown('#end')&&!ev.repeat&&performance.now()-endT>900&&!['#lvlup','#sheet','#panel','#cmod','#daily'].some(shown)){ev.preventDefault();
    const c=$('#chest');if(c&&!c.dataset.o)openChest();else $('#again').click();}});
}
