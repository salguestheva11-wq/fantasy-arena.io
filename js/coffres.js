/* Fantasy Arena.io · Coffres à ouverture différée
   Chaque partie rapporte un coffre rangé dans l'un des 4 emplacements du menu. Un seul coffre se déverrouille à la fois ;
   on peut l'accélérer avec des sabliers (or ou cristaux, en boutique) ou l'ouvrir tout de suite avec des cristaux.
   Fichier chargé dans l'ordre par index.html : les fichiers partagent les mêmes variables globales. */

const CHESTS={
  bois:  {n:'Coffre de bois',s:'Bois',  dur:2*60e3,   items:1,gold:[40,60],   luck:.9},
  argent:{n:"Coffre d'argent",s:'Argent', dur:6*60e3,   items:2,gold:[90,130],  luck:1.2},
  or:    {n:"Coffre d'or",s:'Or',     dur:30*60e3,  items:3,gold:[250,350], luck:1.6},
  jade:  {n:'Coffre de jade',s:'Jade',  dur:2*3600e3, items:4,gold:[600,800], luck:2.2,minR:2}};
const CSLOTS=4;
const HG={p:{n:'Petit sablier',ms:5*60e3,gold:60,cry:3},g:{n:'Grand sablier',ms:30*60e3,gold:300,cry:15}};
if(!Array.isArray(save.chests))save.chests=[];while(save.chests.length<CSLOTS)save.chests.push(null);save.chests.length=CSLOTS;
if(!save.hg||typeof save.hg!=='object')save.hg={p:0,g:0};

/* ---------- dessin des coffres (SVG partagé : dégradés communs, un style par type) ---------- */
const CPAL={bois:{b:['#9a6532','#5c3317'],m:['#e3c27a','#9a7330'],g:['#b8ffcf','#2f9e5e']},
  argent:{b:['#46557a','#222b45'],m:['#ffffff','#8d9ab3'],g:['#cfe6ff','#3d8bff']},
  or:{b:['#a32323','#560d12'],m:['#fff0a8','#c58a17'],g:['#ffd0da','#ff3d63']},
  jade:{b:['#1a7d66','#073a2f'],m:['#fff4c9','#d4a12f'],g:['#e0fff4','#2fe0b0']}};
(function chestDefs(){let d='';
  for(const t in CPAL){const P=CPAL[t];
    d+=`<linearGradient id="cb-${t}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.b[0]}"/><stop offset="1" stop-color="${P.b[1]}"/></linearGradient>`
      +`<linearGradient id="cm-${t}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.m[0]}"/><stop offset=".55" stop-color="${P.m[1]}"/><stop offset="1" stop-color="${P.m[0]}"/></linearGradient>`
      +`<radialGradient id="cg-${t}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${P.g[0]}"/><stop offset="1" stop-color="${P.g[1]}"/></radialGradient>`;}
  d+=`<clipPath id="c-lid"><path d="M14 50V36Q14 14 60 14Q106 14 106 36V50Z"/></clipPath><clipPath id="c-body"><rect x="14" y="48" width="92" height="46" rx="6"/></clipPath>`;
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('width','0');s.setAttribute('height','0');s.setAttribute('aria-hidden','true');
  s.style.position='absolute';s.innerHTML=`<defs>${d}</defs>`;document.body.appendChild(s);})();
function chestSvg(t){const b=`url(#cb-${t})`,m=`url(#cm-${t})`,g=`url(#cg-${t})`,deco={
    bois:'<path d="M14 62h92M14 76h92" stroke="#3b1f0c" stroke-width="1.5" opacity=".55"/>',
    argent:'<path d="M46 72q14-10 28 0" fill="none" stroke="#9fb4e0" stroke-width="2" opacity=".5"/>',
    or:'<path d="M44 80q4-6 8 0t8 0 8 0 8 0" fill="none" stroke="#ffd66b" stroke-width="2" opacity=".7"/>',
    jade:'<path d="M42 80q6-8 12-2 6 6 12-2 6-6 12 2" fill="none" stroke="#9fffe0" stroke-width="2" opacity=".6"/>'}[t];
  const lidDeco=t==='bois'?'<path d="M14 32H106" stroke="#3b1f0c" stroke-width="1.5" opacity=".5"/>':
    `<path d="M40 30q8-8 20-8t20 8" fill="none" stroke="${CPAL[t].m[0]}" stroke-width="2" opacity=".55"/>`;
  const sparks=(t==='or'||t==='jade')?`<g class="spk"><path d="M100 10l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M18 20l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z"/></g>`:'';
  return `<svg class="cx cx-${t}" viewBox="0 0 120 104" aria-hidden="true"><ellipse cx="60" cy="98" rx="46" ry="5.5" fill="rgba(0,0,0,.4)"/>`
    +`<ellipse class="cin" cx="60" cy="50" rx="42" ry="7" fill="#fff3b0"/><g class="cbody"><rect x="14" y="48" width="92" height="46" rx="6" fill="${b}"/><g clip-path="url(#c-body)">${deco}<rect x="14" y="48" width="92" height="12" fill="#000" opacity=".22"/></g>`
    +`<rect x="28" y="48" width="9" height="46" fill="${m}"/><rect x="83" y="48" width="9" height="46" fill="${m}"/><rect x="12" y="86" width="96" height="9" rx="3" fill="${m}"/>`
    +`<path d="M14 72v16q0 6 6 6h10v-6h-10v-16z M106 72v16q0 6-6 6h-10v-6h10v-16z" fill="${m}"/>`
    +`<circle cx="32.5" cy="70" r="1.8" fill="#fff" opacity=".7"/><circle cx="87.5" cy="70" r="1.8" fill="#fff" opacity=".7"/></g>`
    +`<g class="lid"><path d="M14 50V36Q14 14 60 14Q106 14 106 36V50Z" fill="${b}"/><g clip-path="url(#c-lid)">${lidDeco}<rect x="28" y="10" width="9" height="42" fill="${m}"/><rect x="83" y="10" width="9" height="42" fill="${m}"/>`
    +`<path d="M22 24Q40 16 70 17" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".28"/></g>`
    +`<path d="M14 50V36Q14 14 60 14Q106 14 106 36V50" fill="none" stroke="${m}" stroke-width="2.5"/><rect x="11" y="44" width="98" height="9" rx="3" fill="${m}"/></g>`
    +`<g class="lock"><path d="M60 67v9" stroke="#c4241b" stroke-width="2"/><circle cx="60" cy="77.5" r="2.4" fill="#e8b23a"/><path d="M57.5 79h5l1.5 11h-8z" fill="#d9341e"/>`
    +`<circle cx="60" cy="56" r="11.5" fill="${m}"/><circle cx="60" cy="56" r="7.5" fill="${g}"/><ellipse cx="57.5" cy="53" rx="2.6" ry="1.6" fill="#fff" opacity=".75"/></g>${sparks}</svg>`;}

/* ---------- logique ---------- */
const fmtT=ms=>{const s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),r=s%60;return h?`${h} h ${String(m).padStart(2,'0')}`:m?`${m} min ${String(r).padStart(2,'0')}`:`${r} s`;};
const cRem=c=>c.ends?Math.max(0,c.ends-Date.now()):CHESTS[c.t].dur;
const cReady=c=>!!c&&!!c.ends&&c.ends<=Date.now();
const cBusy=()=>save.chests.some(c=>c&&c.ends&&c.ends>Date.now());
const cGemCost=c=>Math.max(1,Math.ceil(cRem(c)/60e3));
/* Type de coffre gagné en fin de partie : l'argent est la récompense normale d'une victoire. */
function chestKind(m,win,cleared){const r=Math.random();
  if(m==='coop')return win?(r<.25?'or':'argent'):cleared>=3?'argent':'bois';
  return win?(r<.03?'jade':r<.15?'or':'argent'):(r<.25?'argent':'bois');}
/* Range le coffre ; si les 4 emplacements sont pleins, il est converti en or. */
function awardChest(t,luck,lvl){const i=save.chests.findIndex(c=>!c),T=CHESTS[t];
  if(i<0){const g=Math.round((T.gold[0]+T.gold[1])/2);save.gold+=g;return {t,full:true,gold:g};}
  save.chests[i]={id:uid(),t,lvl,luck:T.luck+Math.max(0,luck-1)*.3,ends:null};return {t,slot:i};}
function openRewards(c){const T=CHESTS[c.t],gold=T.gold[0]+Math.floor(Math.random()*(T.gold[1]-T.gold[0]+1));
  const items=Array.from({length:T.items},(_,i)=>{let r=rollR(c.luck,c.lvl);if(i===0&&T.minR)r=Math.max(r,T.minR);return genItem(r);});
  save.gold+=gold;save.bag.push(...items);while(save.bag.length>40){const it=save.bag.shift();save.gold+=sellP(it);}
  track('chest_open',{t:c.t});return {gold,items};}

/* ---------- emplacements du menu ---------- */
function renderChests(){const el=$('#chests');if(!el)return;
  el.innerHTML=save.chests.map((c,i)=>{if(!c)return `<div class="cslot empty"><span>Emplacement libre</span></div>`;
    const st=cReady(c)?'ready':c.ends?'run':'lock';
    const sub=st==='ready'?'<b>Ouvrir !</b>':st==='run'?`<span class="ctime" data-i="${i}">${fmtT(cRem(c))}</span>`:`<span>${fmtT(CHESTS[c.t].dur)}</span>`;
    return `<button class="cslot ${st} t-${c.t}" data-ci="${i}" aria-label="${CHESTS[c.t].n}">${chestSvg(c.t)}<small>${CHESTS[c.t].s}</small>${sub}</button>`;}).join('');
  chestSig=sigOf();}
let chestSig='';const sigOf=()=>save.chests.map(c=>c?c.t+(cReady(c)?'r':c.ends?'u':'l'):'-').join();
setInterval(()=>{if(sigOf()!==chestSig){renderChests();if(cmodI!=null)renderCMod();return;}
  document.querySelectorAll('.ctime').forEach(s=>{const c=save.chests[+s.dataset.i];if(c)s.textContent=fmtT(cRem(c));});
  if(cmodI!=null){const c=save.chests[cmodI],t=$('#cmtime');if(c&&t)t.textContent=fmtT(cRem(c));const g=$('#cmgem');if(c&&g)g.textContent=cGemCost(c);}},1000);

/* ---------- fenêtre d'un coffre ---------- */
let cmodI=null;
const cmod=document.createElement('div');cmod.id='cmod';cmod.className='hide';cmod.setAttribute('role','dialog');document.body.appendChild(cmod);
function openCMod(i){cmodI=i;cmod.classList.remove('hide');renderCMod();}
function closeCMod(){cmodI=null;cmod.classList.add('hide');cmod.innerHTML='';renderChests();wallet();}
function renderCMod(){const c=save.chests[cmodI];if(!c){closeCMod();return;}const T=CHESTS[c.t],gem=svg(ICO.gem,'mini'),coin=svg(ICO.coin,'mini');
  let h=`<div class="cmbox t-${c.t}"><button class="cmx" data-cm="close" aria-label="Fermer">✕</button><h2>${T.n}</h2>`;
  if(cReady(c)){h+=`<div class="cbig ready" data-cm="open" role="button" tabindex="0">${chestSvg(c.t)}<div class="rays"></div></div><p class="sum ctr">Touche le coffre pour l'ouvrir !</p>`;}
  else{h+=`<div class="cbig">${chestSvg(c.t)}</div>`
      +`<p class="sum ctr">${coin} ${T.gold[0]}–${T.gold[1]} or · ${T.items} objet${T.items>1?'s':''}${T.minR?' dont 1 épique ou mieux':''}</p>${oddsRow(c.luck,c.lvl)}`;
    if(c.ends){h+=`<div class="cmtimer">${svg(ICO.renew,'mini')} S'ouvre dans <b id="cmtime">${fmtT(cRem(c))}</b></div><div class="cmrow">`;
      for(const k in HG)h+=`<button data-cm="hg" data-k="${k}" ${save.hg[k]>0?'':'disabled'}>⏳ ${HG[k].n} −${HG[k].ms/60e3} min <i>×${save.hg[k]}</i></button>`;
      h+=`</div>`+((save.hg.p||save.hg.g)?'':`<p class="sum ctr">Pas de sablier : <button class="lnk" data-cm="shop">achète-en à la boutique</button></p>`);}
    else h+=`<div class="cmrow"><button class="go" data-cm="start" ${cBusy()?'disabled':''}>Déverrouiller · ${fmtT(T.dur)}</button></div>${cBusy()?'<p class="sum ctr">Un autre coffre est déjà en cours d\'ouverture.</p>':''}`;
    h+=`<div class="cmrow"><button class="go gem" data-cm="now" ${save.cry>=cGemCost(c)?'':'disabled'}>Ouvrir maintenant · ${gem} <span id="cmgem">${cGemCost(c)}</span></button></div>`;}
  cmod.innerHTML=h+'</div>';}
function revealChest(){const c=save.chests[cmodI],big=cmod.querySelector('.cbig');if(!c||!big||big.dataset.o)return;big.dataset.o=1;audioOn();
  big.classList.add('shake');sfx('click');
  setTimeout(()=>{const r=openRewards(c);save.chests[cmodI]=null;cmodI=null;persist();wallet();
    big.classList.remove('shake');big.classList.add('open');sfx('chest');vib(30);
    const p=cmod.querySelector('.cmbox>p');if(p)p.remove();
    const out=document.createElement('div');out.className='cmloot';
    out.innerHTML=`<h3>Butin : <span class="cur gold">+${r.gold}</span></h3><div class="grid">${r.items.map((it,i)=>card(it,`<button data-a="equip" data-id="${it.id}">Équiper</button>`).replace('class="it" style="',`class="it pop" style="animation-delay:${.15+i*.25}s;`)).join('')}</div><div class="cmrow"><button class="go" data-cm="close">Super !</button></div>`;
    cmod.querySelector('.cmbox').appendChild(out);renderChests();},560);}
cmod.addEventListener('click',ev=>{if(ev.target===cmod){if(!cmod.querySelector('.cbig.shake'))closeCMod();return;}
  const eq=ev.target.closest('button[data-a=equip]');if(eq){equipItem(eq.dataset.id);persist();eq.textContent='Équipé';eq.disabled=true;return;}
  const b=ev.target.closest('[data-cm]');if(!b||b.disabled)return;const c=save.chests[cmodI];
  switch(b.dataset.cm){
    case 'close':closeCMod();return;
    case 'open':revealChest();return;
    case 'shop':closeCMod();openPanel('prem');return;
    case 'start':if(c&&!c.ends&&!cBusy()){c.ends=Date.now()+CHESTS[c.t].dur;sfx('click');}break;
    case 'hg':{const k=b.dataset.k;if(c&&c.ends&&save.hg[k]>0){save.hg[k]--;c.ends-=HG[k].ms;sfx('coin');track('hourglass_use',{k});}break;}
    case 'now':{if(!c)break;const n=cGemCost(c);if(save.cry>=n){save.cry-=n;c.ends=Date.now()-1;track('purchase',{type:'chest_now',cur:'cry',amount:n});sfx('coin');}break;}
  }
  persist();wallet();renderChests();renderCMod();});
cmod.addEventListener('keydown',ev=>{if(ev.key==='Escape')closeCMod();else if((ev.key==='Enter'||ev.key===' ')&&ev.target.dataset&&ev.target.dataset.cm==='open'){ev.preventDefault();revealChest();}});
document.addEventListener('click',ev=>{const s=ev.target.closest('#chests [data-ci]');if(s)openCMod(+s.dataset.ci);});

/* ---------- boutique : sabliers ---------- */
function hgShop(){const coin=svg(ICO.coin,'mini'),gem=svg(ICO.gem,'mini');
  return `<h3>⏳ Sabliers de coffre</h3><p class="sum">Ils réduisent le temps d'ouverture du coffre en cours. Tu en as : ${HG.p.n.toLowerCase()} ×${save.hg.p}, ${HG.g.n.toLowerCase()} ×${save.hg.g}.</p><div class="grid">`
    +Object.entries(HG).map(([k,H])=>`<div class="pk hg">⏳<b>${H.n}</b><span class="sum">−${H.ms/60e3} min</span><div class="cmrow"><button data-a="hgbuy" data-id="${k}:gold" ${save.gold<H.gold?'disabled':''}>${coin} ${H.gold}</button><button data-a="hgbuy" data-id="${k}:cry" ${save.cry<H.cry?'disabled':''}>${gem} ${H.cry}</button></div></div>`).join('')+'</div>';}
function buyHG(id){const [k,cur]=id.split(':'),H=HG[k];if(!H)return;const cost=cur==='cry'?H.cry:H.gold,key=cur==='cry'?'cry':'gold';
  if(save[key]<cost)return;save[key]-=cost;save.hg[k]++;track('purchase',{type:'hourglass',id:k,cur,amount:cost});sfx('coin');toast(`${H.n} acheté !`);}
renderChests();
