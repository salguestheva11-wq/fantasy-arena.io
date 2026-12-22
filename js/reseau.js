/* Fantasy Arena.io · Réseau : mode en ligne, compte, sauvegarde en ligne et guildes
   Fichier chargé dans l'ordre par index.html : les fichiers partagent les mêmes variables globales. */

/* ---------- mode en ligne (serveur autoritaire) ---------- */
let net=null;const apiU=p=>API.replace(/\/$/,'')+p,wsU=()=>API.replace(/^http/,'ws').replace(/\/$/,'')+'/ws';
function netStop(){if(!net)return;clearInterval(net.iv);try{net.ws.onclose=null;net.ws.close();}catch(err){}for(const p of net.proj.values())scene.remove(p.m);net=null;}
function startOnline(){if(!API)return;audioOn();goLandscape();clearEnts();mode='online';['#panel','#daily'].forEach(x=>$(x).classList.add('hide'));
  let ws;try{ws=new WebSocket(wsU());}catch(err){toast('Adresse du serveur invalide');return;}
  net={ws,ents:new Map(),proj:new Map(),me:null,keys:[],iv:0,rank:null};$('#waitn').textContent='…';$('#wait').classList.remove('hide');
  ws.onopen=()=>{const L=myLook(chosen);ws.send(JSON.stringify({t:'join',name:save.acc?save.acc.name:'Invité',cls:chosen,tro:save.tro||0,maps:CARTES.ORDER.length,token:save.acc?save.acc.token:'',look:{tier:L.tier,spec:L.spec,skinId:L.skinId,wing:L.wing}}));};
  ws.onmessage=ev=>{let m;try{m=JSON.parse(ev.data);}catch(err){return;}netMsg(m);};
  ws.onclose=()=>{if(net&&state!=='end'){toast('Connexion au serveur perdue');netStop();goMenu();}};}
function goMenu(){clearEnts();player=null;state='menu';['#end','#wait','#hud','#pad','#joy'].forEach(x=>$(x).classList.add('hide'));$('#menu').classList.remove('hide');wallet();renderCards();renderQuests();setTimeout(()=>{arenaPop();giftPop();roadRemind();passRemind();},450);}
$('#wcancel').addEventListener('click',()=>{if(net)try{net.ws.send(JSON.stringify({t:'leave'}));}catch(err){}netStop();goMenu();});
$('#online').addEventListener('click',startOnline);
const NETCOL=[0xa8322a,0x2e7d5b,0x7a3d9a,0x8a6d2a];
function netMsg(m){if(!net)return;
  if(m.t==='wait'){$('#waitn').textContent=`${m.n} joueur${m.n>1?'s':''} en attente${m.w?` · ${m.w} s`:''}`;}
  else if(m.t==='start'){$('#wait').classList.add('hide');net.me=m.you;ents=[];let k=0;buildMap(m.map||'temple');
    for(const inf of m.ents){const me=inf.id===m.you,sk=me?cosOf(save.cos.skin):null;
      const lk=me?myLook(chosen):(inf.look||{}),e=makeEnt(inf.cls,inf.name,me,me?(sk?sk.c:0x2f6fd0):NETCOL[k++%4],me?'me':'o'+inf.id,null,sk?sk.t:null,{tier:+lk.tier||0,spec:SPECS[inf.cls]&&specOf(inf.cls,lk.spec)?lk.spec:null,skin:me&&!!sk,skinId:SKINS[lk.skinId]&&SKINS[lk.skinId].cls===inf.cls?lk.skinId:null,wing:(cosOf(lk.wing)||{}).type==='wing'?lk.wing:null});   // ailes visibles par tout le monde
      e.net=true;e.sid=inf.id;e.maxHp=inf.maxHp;e.hp=inf.maxHp;e.tx=0;e.tz=0;e.tface=0;e.lbl.querySelector('b').textContent=inf.name+(inf.bot?' (bot)':'');
      if(me){player=e;applyCos(e);}net.ents.set(inf.id,e);ents.push(e);}
    for(const e of ents){e.lives=m.lives||3;e.out=false;}healsReset(true);
    setupHud('online');matchT=m.time;state='play';score();Portal.start();matchStart=performance.now();track('match_start',{mode:'online',cls:chosen});
    net.iv=setInterval(()=>{if(!net||!player||net.ws.readyState!==1)return;net.ws.send(JSON.stringify({t:'in',mx:+player.mv.x.toFixed(3),mz:+player.mv.z.toFixed(3),ax:+player.aim.x.toFixed(2),az:+player.aim.z.toFixed(2),a:atkHeld,k:net.keys.shift()||null}));},50);}
  else if(m.t==='s'){matchT=m.time;
    if(m.h)m.h.forEach((v,i)=>{if(heals[i])healSet(heals[i],!!v);});
    for(const [id,x,z,f,hp,dead,en,st,sl,ki,de,li,iv,pa,rv] of m.e){const e=net.ents.get(id);if(!e)continue;
      if(!e.seen){e.pos.set(x,0,z);e.h.root.position.copy(e.pos);e.seen=1;}
      e.tx=x;e.tz=z;e.tface=f;e.hp=hp;e.en=en;e.stun=st?.2:0;e.slow=sl?.2:0;e.kills=ki;e.deaths=de;if(li!=null){e.lives=li;e.out=li<=0;}e.invis=iv?.2:0;e.parry=pa?.2:0;e.reveal=rv?.2:0;
      if(dead&&!e.dead){e.dead=true;e.respawn=2;burst(e.pos,e.isPlayer?0x4fd1ff:0xff5a4a,40,8,1.2,.8,.8);sfx('death',e);if(locked===e)setLock(null);}
      else if(!dead&&e.dead){e.dead=false;e.pos.set(x,0,z);e.h.rig.rotation.set(0,0,0);e.h.root.visible=true;}
      if(e.dead)e.respawn=Math.max(0,(e.respawn||2)-.05);}
    if(m.me&&player){const[a,b,c,d]=m.me;player.cd={atk:a,s1:b,s2:c,dodge:d};}
    netProj(m.p);for(const ev of m.ev)netEv(ev);}
  else if(m.t==='end'){net.rank=m.rank;endGame();}}
function netEnt(e,dt){e.animT-=dt;e.whirl-=dt;e.flash-=dt;
  if(e.dead){e.h.rig.rotation.x=Math.max(-Math.PI/2,e.h.rig.rotation.x-dt*6);e.lbl.style.display='none';return false;}
  const ox=e.pos.x,oz=e.pos.z,k=1-Math.exp(-14*dt);e.pos.x+=(e.tx-e.pos.x)*k;e.pos.z+=(e.tz-e.pos.z)*k;e.vel.set((e.pos.x-ox)/dt,0,(e.pos.z-oz)/dt);
  e.face=e.isPlayer&&!touch&&mouse.has?Math.atan2(e.aim.x-e.pos.x,e.aim.z-e.pos.z):e.tface;return true;}
function netProj(list){const seen=new Set();
  for(const [id,x,z,k] of list){seen.add(id);let p=net.proj.get(id);
    if(!p){const m=k==='orb'?add(orbGeo,orbMat,x,1.5,z):k==='bolt'?add(orbGeo,necroMat,x,1.5,z):k==='soul'?add(G.sph(.22,10,8),soulMat,x,1.4,z):add(k==='frost'?frostGeo:arrowGeo,k==='frost'?frostMat:k==='dagger'?daggerMat:arrowMat,x,1.45,z);m.rotation.order='YXZ';p={m,k,x,z};net.proj.set(id,p);}
    const dx=x-p.x,dz=z-p.z;if(p.k!=='orb'&&p.k!=='bolt'&&p.k!=='soul'&&(dx||dz))p.m.rotation.set(Math.PI/2,Math.atan2(dx,dz),0);p.x=x;p.z=z;}
  for(const [id,p] of net.proj)if(!seen.has(id)){burst(p.m.position,p.k==='orb'?0xc58bff:0xfff0c0,8,3,p.m.position.y,.5,.3);scene.remove(p.m);net.proj.delete(id);}}
function netFrame(dt){for(const p of net.proj.values()){const k=1-Math.exp(-20*dt);p.m.position.x+=(p.x-p.m.position.x)*k;p.m.position.z+=(p.z-p.m.position.z)*k;
  if(Math.random()<.5)spawnP(p.m.position,p.k==='orb'?0xb070ff:p.k==='frost'?0x9fe8ff:0xfff0c0,new V3(rnd(.4),rnd(.4),rnd(.4)),.3,.5);}}
function netEv(ev){const E=id=>net.ents.get(id);
  if(ev.t==='heal'){const t=E(ev.id);if(t)healFx(t,ev.n);return;}
  if(ev.t==='out'){const t=E(ev.id);if(t){t.out=true;feed(`${t.name} est éliminé !`);if(t.isPlayer)banner('Tu es éliminé : la partie continue sans toi',3);}return;}
  if(ev.t==='hon')return;
  if(ev.t==='hit'){const t=E(ev.id),src=E(ev.src);if(!t)return;t.flash=.12;burst(t.pos,0xffffff,5,4,1.4,.4,.3);
    floatText(t,ev.dmg,t.isPlayer?'#ff6b5e':src&&src.isPlayer?'#ffd966':'#d8def0');
    if(t.isPlayer){shake=Math.max(shake,.15);sfx('hurt');hitstop=Math.max(hitstop,.03);vib(25);}if(src&&src.isPlayer){sfx('hit');}}
  else if(ev.t==='kill'){const t=E(ev.id),src=E(ev.src);if(t&&src)feed(`${src.name} a éliminé ${t.name}`);if(src&&src.isPlayer){sfx('kill');hitstop=.06;vib(40);qEv('kill');}}
  else if(ev.t==='fx'){if(ev.k==='mark'){const p=new V3(ev.x,0,ev.z);ringFx(p,.4,3,0x5dff7a,.45);burst(p,0x4dff7a,30,6,.6,.7,.6);sfx('boom');return;}
    if(ev.k==='parry'){const t=E(ev.id);if(t){floatText(t,'Paré !','#ffe08a');ringFx(t.pos,.3,1.4,0xffe08a,.25,1.2);}return;}
    if(ev.k==='boom'){const p=new V3(ev.x,0,ev.z);ringFx(p,.5,3.6,0xff7a30,.5);burst(p,0xff6a20,44,9,.8,.9,.7);sfx('boom');return;}
    const e=E(ev.id);if(!e)return;const d=new V3(ev.dx||0,0,ev.dz||0);
    if(ev.k==='dodge'){burst(e.pos,0xbfe8ff,10,3,.6,.5,.35);sfx('dodge',e);if(e.isPlayer)qEv('dodge');return;}
    const [cls,slot]=ev.k.split('_');if(e.isPlayer&&slot!=='atk')qEv('skill');sfx(SND[cls]&&SND[cls][slot],e);const c=e.fxCol;
    if(ev.k==='guerrier_atk'){anim(e,'slash',.28);slashFx(e,d,c!=null?c:0xffc060);}
    else if(ev.k==='guerrier_s1'){anim(e,'whirl',.55);e.whirl=.55;ringFx(e.pos,.6,4,c!=null?c:0xffb340,.45);burst(e.pos,c!=null?c:0xffa030,26,7);}
    else if(ev.k==='guerrier_s2')anim(e,'charge',.36);
    else if(ev.k==='mage_s1'){anim(e,'cast',.4);const r=add(new THREE.CircleGeometry(3.2,40),addMat(0xff4a2a),ev.px,.05,ev.pz);r.rotation.x=-Math.PI/2;fx.push({m:r,t:0,dur:.8,upd:k=>{r.scale.setScalar(.25+k*.75);r.material.opacity=.15+k*.3;}});}
    else if(ev.k==='mage_s2'){anim(e,'nova',.4);ringFx(e.pos,.4,5.4,c!=null?c:0x7fe0ff,.5);burst(e.pos,0x9fe8ff,30,8,.6);}
    else if(ev.k==='assassin_atk'){anim(e,'slash',.2);slashFx(e,d,c!=null?c:0xb070ff);}
    else if(ev.k==='assassin_s1'){burst(e.pos,0x6a3aa8,20,4,1,.7,.5);ringFx(e.pos,.3,1.6,0x8a5ad8,.35);}
    else if(ev.k==='assassin_s2')anim(e,'shoot',.3);
    else if(ev.k==='ronin_atk'){anim(e,'slash',.26);slashFx(e,d,c!=null?c:0xff5a4a);}
    else if(ev.k==='ronin_s1')anim(e,'slash',.3);
    else if(ev.k==='ronin_s2'){anim(e,'charge',.4);ringFx(e.pos,.4,1.8,0xffd060,.4,1);}
    else if(ev.k==='necro_s2'){anim(e,'cast',.4);const r=add(new THREE.CircleGeometry(3,40),addMat(0x5dff7a),ev.px,.05,ev.pz);r.rotation.x=-Math.PI/2;fx.push({m:r,t:0,dur:.7,upd:k=>{r.scale.setScalar(.3+k*.7);r.material.opacity=.12+k*.35;}});}
    else if(ev.k==='necro_s1')anim(e,'nova',.4);
    else if(cls==='mage'||cls==='necro')anim(e,'cast',.22);else if(cls==='archer')anim(e,'shoot',.3);}}
/* ---------- compte, sauvegarde en ligne, classement ---------- */
var syncT=0,PAY=false; // var : utilisé par persist() dès le démarrage, avant cette ligne
function checkPay(){if(!API)return;fetch(apiU('/health')).then(r=>r.json()).then(d=>{PAY=!!d.pay;if(!$('#panel').classList.contains('hide')&&tab==='prem')renderPanel();}).catch(()=>{});}
async function buyPack(i){if(!PAY||!save.acc){toast('Connecte-toi à ton compte pour acheter');return;}
  track('checkout_start',{pack:i});
  try{const r=await fetch(apiU('/api/checkout'),{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+save.acc.token},body:JSON.stringify({pack:i,back:location.href})});const d=await r.json().catch(()=>({}));
    if(!r.ok||!d.url){toast(d.error||'Paiement indisponible');return;}persist();cloudPush();setTimeout(()=>{location.href=d.url;},300);}
  catch(err){toast('Serveur injoignable');}}
function afterPay(){const m=/[?&]paid=([01])/.exec(location.search);if(!m)return;history.replaceState(null,'',location.pathname+location.hash);
  if(m[1]==='0'){toast('Paiement annulé');return;}toast('Merci ! Tes cristaux arrivent…');track('checkout_done');
  [2500,7000,15000,30000,60000,120000].forEach(t=>setTimeout(cloudPush,t));}
// Retour sur l'onglet du jeu (après un paiement dans un autre onglet, par exemple) : récupérer les cristaux en attente.
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')cloudPush();});
function syncSoon(){if(!API||!save.acc)return;clearTimeout(syncT);syncT=setTimeout(cloudPush,2500);}
function cloudPush(){if(!API||!save.acc)return;const cp=Object.assign({},save);delete cp.acc;
  fetch(apiU('/api/save'),{method:'PUT',headers:{'Content-Type':'application/json',Authorization:'Bearer '+save.acc.token},body:JSON.stringify({save:cp,ts:save.ts})}).then(r=>r.json()).then(d=>{if(!d||!d.corrected||!d.save)return;
    const keep={uid:save.uid,acc:save.acc};save=Object.assign(save,d.save,keep);save.ts=d.saveTs||Date.now();
    try{localStorage.setItem(KEY,JSON.stringify(save));}catch(err){}if(!save.stock.length)refillMarket();
    wallet();renderCards();renderQuests();if(!$('#panel').classList.contains('hide')&&tab!=='acc')renderPanel();toast(d.fixes&&d.fixes.length?'Sauvegarde corrigée par le serveur':d.gold?`Récompense reçue : +${d.gold} or${d.cry?` et +${d.cry} cristaux`:''} !`:'Cristaux reçus, merci !');}).catch(()=>{});}
async function accAction(kind){const name=$('#accn').value.trim(),pass=$('#accp').value;const msg=$('#accmsg');msg.textContent='…';
  try{const r=await fetch(apiU('/api/'+kind),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,pass})});const d=await r.json();
    if(!r.ok){msg.textContent=d.error||'Erreur';return;}
    if(kind==='login'&&d.save&&(d.saveTs||0)>(save.ts||0)){const keep=save.uid;save=Object.assign(save,d.save);save.uid=keep;toast('Progression récupérée depuis le serveur');}
    save.acc={name:d.name,token:d.token,rating:d.rating||1000};persist();cloudPush();track('login',{kind});selCls(save.cls||chosen);renderCards();renderQuests();wallet();renderPanel();}
  catch(err){msg.textContent='Serveur injoignable';}}
async function renderAcc(){let h=`<div class="acc"><h3>${svg(ICO.globe,'mini')} Serveur de jeu</h3><form id="srvf"><input id="srvu" placeholder="https://ton-serveur.exemple.com" value="${esc(API)}"><div class="row"><button class="go sm" type="submit">Enregistrer</button><span class="sum" id="srvst"></span></div></form>`;
  h+=`<p class="sum">Le mode en ligne et les comptes fonctionnent depuis ton site GitHub ou ton propre site, pas dans l'aperçu Claude (connexions externes bloquées).</p>`;
  if(API){if(save.acc){h+=`<h3>${svg(ICO.user,'mini')} ${esc(save.acc.name)}</h3><p class="sum">Sauvegarde en ligne active.</p><div class="row"><button class="go sm" data-a="push">Envoyer ma progression</button><button class="go sm alt2" data-a="logout">Se déconnecter</button></div>`
      +`<details class="del"><summary class="sum">Supprimer mon compte</summary><p class="sum">Ton compte, ta sauvegarde en ligne, ta place au classement et tes statistiques seront effacés du serveur. C'est définitif. La progression reste sur cet appareil.</p><input id="delp" type="password" placeholder="Mot de passe pour confirmer" autocomplete="current-password"><div class="row"><button class="go sm alt2" data-a="delacc">Supprimer définitivement</button></div><p class="sum" id="delmsg"></p></details>`;}
    else h+=`<h3>${svg(ICO.user,'mini')} Compte</h3><form id="accf"><input id="accn" placeholder="Pseudo (3 à 16 caractères)" autocomplete="username"><input id="accp" type="password" placeholder="Mot de passe (6 caractères min.)" autocomplete="current-password"><div class="row"><button class="go sm" type="submit">Connexion</button><button class="go sm alt2" type="button" data-a="register">Créer un compte</button></div><p class="sum" id="accmsg"></p></form>`;
    h+=`<h3>${svg(ICO.trophy,'mini')} Classement en ligne</h3><ol class="lb" id="lb"><li>…</li></ol>`;}
  h+='</div>';$('#pbody').innerHTML=h;
  $('#srvf').addEventListener('submit',ev=>{ev.preventDefault();let u=$('#srvu').value.trim().replace(/\/$/,'');if(u&&!/^https?:\/\//.test(u))u='https://'+u;API=u;try{localStorage.setItem('fa-server',u);}catch(err){}modesUI();renderAcc();});
  const f=$('#accf');if(f)f.addEventListener('submit',ev=>{ev.preventDefault();accAction('login');});
  if(API){fetch(apiU('/health')).then(r=>r.json()).then(d=>{const el=$('#srvst');if(el)el.textContent=`En ligne · ${d.rooms} partie(s)`;}).catch(()=>{const el=$('#srvst');if(el)el.textContent='Injoignable';});
    fetch(apiU('/api/leaderboard')).then(r=>r.json()).then(d=>{const el=$('#lb');if(!el)return;el.innerHTML=(d.top||[]).map((u,i)=>`<li class="${save.acc&&u.name===save.acc.name?'me':''}"><span>${i+1}. ${u.tag?`[${esc(u.tag)}] `:''}${esc(u.name)}</span><b>${+u.rating}</b></li>`).join('')||'<li>Aucun joueur classé</li>';}).catch(()=>{});}}
$('#pbody').addEventListener('click',ev=>{const b=ev.target.closest('button[data-a]');if(!b||tab!=='acc')return;
  if(b.dataset.a==='register')accAction('register');else if(b.dataset.a==='logout'){delete save.acc;persist();renderAcc();}else if(b.dataset.a==='push'){cloudPush();toast('Progression envoyée');}else if(b.dataset.a==='delacc')deleteAcc();});
async function deleteAcc(){const msg=$('#delmsg'),pass=$('#delp').value;if(!pass){msg.textContent='Entre ton mot de passe.';return;}msg.textContent='…';
  try{const r=await fetch(apiU('/api/account/delete'),{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+save.acc.token},body:JSON.stringify({pass})});const d=await r.json().catch(()=>({}));
    if(!r.ok){msg.textContent=d.error||'Erreur';return;}
    delete save.acc;persist();renderAcc();toast('Compte supprimé');}
  catch(err){msg.textContent='Serveur injoignable';}}
/* ---------- guildes ---------- */
let gView='chat',gData=null,gChatT=0,gLast=0,gDisband=false;
const RANKN={chef:'Chef',officier:'Officier',membre:'Membre'};
async function gApi(path,body){const r=await fetch(apiU(path),{method:body?'POST':'GET',headers:Object.assign({Authorization:'Bearer '+save.acc.token},body?{'Content-Type':'application/json'}:{}),body:body?JSON.stringify(body):undefined});
  const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'Erreur');return d;}
function gNotes(n){(n||[]).forEach((t,i)=>setTimeout(()=>toast(t),i*3200));}
function guildCheck(){if(!API||!save.acc)return;gApi('/api/guild').then(d=>gNotes(d.notes)).catch(()=>{});}
const gOpen=()=>!$('#panel').classList.contains('hide')&&tab==='guild';
function gItem(g,btns){return `<div class="gitem"><span class="gtag">${esc(g.tag)}</span><span class="grow"><b>${esc(g.name)}</b><small>${g.members} membre${g.members>1?'s':''} · puissance ${g.power} · ${g.open?'ouverte':'sur invitation'}${g.week?` · ${g.week} pts cette semaine`:''}</small>${g.desc?`<small>${esc(g.desc)}</small>`:''}</span>${btns||''}</div>`;}
async function renderGuild(){clearTimeout(gChatT);const el=$('#pbody');
  if(!API){el.innerHTML='<p class="sum">Aucun serveur branché.</p>';return;}
  if(!save.acc){el.innerHTML=`<div class="gd"><h3>${svg(ICO.shield,'mini')} Guildes</h3><p class="sum">Rejoins une guilde pour discuter avec ton équipe, grimper au classement et gagner des récompenses chaque semaine.</p><p class="sum"><b>Connecte-toi d'abord</b> dans l'onglet Compte.</p><div class="row"><button class="go sm" data-g="toacc">Aller au compte</button></div></div>`;return;}
  if(!el.innerHTML)el.innerHTML='<p class="sum">Chargement…</p>';
  let d,top;try{[d,top]=await Promise.all([gApi('/api/guild'),fetch(apiU('/api/guilds/top')).then(r=>r.json())]);}catch(err){el.innerHTML=`<p class="sum">${esc(err.message||'Serveur injoignable')}</p>`;return;}
  if(!gOpen())return;gData=d;gNotes(d.notes);let h='<div class="gd">';
  const days=Math.max(0,Math.ceil((top.endsAt-Date.now())/864e5));
  const ranking=()=>`<h3>${svg(ICO.trophy,'mini')} Guerre de guildes · cette semaine</h3><p class="sum">Chaque partie <b>en ligne</b> rapporte des points à ta guilde (éliminations et place). Fin dans ${days} jour${days>1?'s':''}. Récompense pour chaque membre : 1re ${top.rewards[0].gold} or + ${top.rewards[0].cry} cristaux · 2e ${top.rewards[1].gold} or + ${top.rewards[1].cry} cristaux · 3e ${top.rewards[2].gold} or + ${top.rewards[2].cry} cristaux.</p>`
    +`<ol class="lb">${top.week.map((g,i)=>`<li class="${d.guild&&g.id===d.guild.id?'me':''}"><span>${i+1}. [${esc(g.tag)}] ${esc(g.name)}</span><b>${g.week} pts</b></li>`).join('')||'<li>Aucun point cette semaine : à vous de jouer !</li>'}</ol>`
    +(top.last&&top.last.top.length?`<p class="sum">Semaine dernière : ${top.last.top.map((g,i)=>`${i+1}. [${esc(g.tag)}] ${esc(g.name)}`).join(' · ')}</p>`:'')
    +`<h3>${svg(ICO.crown,'mini')} Classement par puissance</h3><p class="sum">Somme du classement en ligne des membres.</p><ol class="lb">${top.power.map((g,i)=>`<li class="${d.guild&&g.id===d.guild.id?'me':''}"><span>${i+1}. [${esc(g.tag)}] ${esc(g.name)}</span><b>${g.power}</b></li>`).join('')||'<li>Aucune guilde</li>'}</ol>`;
  if(!d.guild){
    if(d.invites.length)h+=`<h3>${svg(ICO.gift,'mini')} Invitations</h3><div class="glist">${d.invites.map(g=>gItem(g,`<button data-g="join" data-id="${g.id}">Rejoindre</button><button class="alt" data-g="decline" data-id="${g.id}">Refuser</button>`)).join('')}</div>`;
    h+=`<h3>${svg(ICO.shield,'mini')} Trouver une guilde</h3><div class="crow"><input id="gq" placeholder="Nom ou tag" maxlength="24"><button data-g="search">Chercher</button></div><div class="glist" id="glist"><p class="sum">…</p></div>`;
    h+=`<details><summary class="sum" style="cursor:pointer;min-height:44px;display:flex;align-items:center">Créer ma guilde</summary><input id="gn" placeholder="Nom (3 à 24 caractères)" maxlength="24"><input id="gt" placeholder="Tag (2 à 4 lettres, ex. LTN)" maxlength="4" style="text-transform:uppercase"><textarea id="gdsc" placeholder="Description (facultatif)" maxlength="160" rows="2"></textarea><label class="chk"><input type="checkbox" id="gop" checked> Ouverte à tous (sinon sur invitation)</label><div class="row"><button class="go sm" data-g="create">Créer la guilde</button></div><p class="sum" id="gmsg"></p></details>`;
    h+=ranking()+'</div>';el.innerHTML=h;gSearch('');return;}
  const g=d.guild,me=g.me,isOff=me==='chef'||me==='officier';
  h+=`<div class="ghead"><span class="gtag">${esc(g.tag)}</span><h3 style="margin:0">${esc(g.name)}</h3><span class="sum">${g.members.length} membre${g.members.length>1?'s':''} · ${g.week} pts cette semaine · tu es ${RANKN[me]}</span></div>${g.desc?`<p class="sum">${esc(g.desc)}</p>`:''}`;
  h+=`<div class="chips">${[['chat','Chat'],['members','Membres'],['rank','Classement'],['manage','Gérer']].map(([k,n])=>`<button data-g="view" data-id="${k}" class="${gView===k?'on':''}">${n}</button>`).join('')}</div>`;
  if(gView==='chat'){h+=`<div class="chat" id="gchat"></div><div class="crow"><input id="gm" placeholder="Message à ta guilde" maxlength="200" autocomplete="off"><button data-g="send">Envoyer</button></div><p class="sum">Reste respectueux : les insultes sont masquées.</p>`;}
  else if(gView==='members'){
    h+=`<div class="glist">${g.members.map(m=>{const self=m.name===save.acc.name;let b='';
      if(!self&&me==='chef')b=(m.rank==='membre'?`<button data-g="rank" data-id="${esc(m.name)}" data-r="officier">Officier</button>`:`<button class="alt" data-g="rank" data-id="${esc(m.name)}" data-r="membre">Membre</button>`)+`<button class="alt" data-g="rank" data-id="${esc(m.name)}" data-r="chef">Nommer chef</button>`;
      if(!self&&(me==='chef'||(me==='officier'&&m.rank==='membre')))b+=`<button class="alt" data-g="kick" data-id="${esc(m.name)}">Exclure</button>`;
      return `<div class="gitem"><span class="grow"><b>${esc(m.name)}${self?' (toi)':''}</b><small>${RANKN[m.rank]} · classement ${m.rating}</small></span>${b}</div>`;}).join('')}</div>`;
    if(isOff)h+=`<h3>Inviter un joueur</h3><div class="crow"><input id="gi" placeholder="Pseudo exact" maxlength="16"><button data-g="invite">Inviter</button></div>${g.pending.length?`<p class="sum">Invitations en attente : ${g.pending.map(esc).join(', ')}</p>`:''}`;}
  else if(gView==='rank')h+=ranking();
  else{if(isOff)h+=`<h3>Réglages</h3><textarea id="gdsc" maxlength="160" rows="2" placeholder="Description">${esc(g.desc||'')}</textarea><label class="chk"><input type="checkbox" id="gop" ${g.open?'checked':''}> Ouverte à tous (sinon sur invitation)</label><div class="row"><button class="go sm" data-g="edit">Enregistrer</button></div>`;
    h+=`<h3>Grades</h3><p class="sum"><b>Chef</b> : tout, y compris nommer les officiers et dissoudre la guilde. <b>Officier</b> : inviter, exclure les membres, modifier la guilde. <b>Membre</b> : discuter et rapporter des points.</p>`;
    h+=`<div class="row"><button class="go sm alt2" data-g="leave">Quitter la guilde</button>${me==='chef'?`<button class="go sm alt2" data-g="disband">${gDisband?'Confirmer la dissolution':'Dissoudre la guilde'}</button>`:''}</div>`;}
  h+='<p class="sum" id="gmsg"></p></div>';el.innerHTML=h;
  if(gView==='chat'){gLast=0;$('#gchat').innerHTML='';gPoll();const i=$('#gm');i.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();gSend();}});}}
async function gSearch(q){try{const d=await gApi('/api/guilds?q='+encodeURIComponent(q));const el=$('#glist');if(!el)return;
  el.innerHTML=d.guilds.map(g=>gItem(g,g.open?`<button data-g="join" data-id="${g.id}">Rejoindre</button>`:'')).join('')||'<p class="sum">Aucune guilde trouvée. Crée la tienne !</p>';}catch(err){}}
function gPoll(){clearTimeout(gChatT);if(!gOpen()||gView!=='chat'||!$('#gchat'))return;
  gApi('/api/guild/chat?since='+gLast).then(d=>{const box=$('#gchat');if(!box)return;const atEnd=box.scrollTop+box.clientHeight>=box.scrollHeight-30;
    for(const m of d.msgs){gLast=Math.max(gLast,m.t);const p=document.createElement('p');if(m.sys){p.className='sys';p.textContent=m.m;}else{const b=document.createElement('b');b.textContent=m.u;const r=document.createElement('span');r.className='rk';r.textContent=m.r&&m.r!=='membre'?RANKN[m.r]:'';p.append(b,r,document.createTextNode(' : '+m.m));}box.appendChild(p);}
    if(d.msgs.length&&atEnd)box.scrollTop=box.scrollHeight;}).catch(()=>{}).finally(()=>{gChatT=setTimeout(gPoll,4000);});}
async function gSend(){const i=$('#gm');const m=i.value.trim();if(!m)return;i.value='';try{await gApi('/api/guild/chat',{m});gPoll();}catch(err){toast(err.message);i.value=m;}}
$('#pbody').addEventListener('click',async ev=>{const b=ev.target.closest('[data-g]');if(!b||tab!=='guild')return;const a=b.dataset.g,id=b.dataset.id,msg=t=>{const e=$('#gmsg');if(e)e.textContent=t;else toast(t);};
  if(a==='toacc'){tab='acc';renderPanel();return;}if(a==='view'){gView=id;gDisband=false;renderGuild();return;}if(a==='search'){gSearch($('#gq').value.trim());return;}if(a==='send'){gSend();return;}
  if(a==='disband'&&!gDisband){gDisband=true;renderGuild();return;}
  const body={create:()=>({name:$('#gn').value,tag:$('#gt').value,desc:$('#gdsc').value,open:$('#gop').checked}),join:()=>({id}),decline:()=>({id}),leave:()=>({}),disband:()=>({}),
    invite:()=>({name:$('#gi').value}),kick:()=>({name:id}),rank:()=>({name:id,rank:b.dataset.r}),edit:()=>({desc:$('#gdsc').value,open:$('#gop').checked})}[a];
  if(!body)return;b.disabled=true;
  try{await gApi('/api/guild/'+a,body());sfx('click');
    const ok={create:'Guilde créée !',join:'Bienvenue dans la guilde !',leave:'Tu as quitté la guilde',disband:'Guilde dissoute',invite:'Invitation envoyée',kick:'Joueur exclu',rank:'Grade modifié',edit:'Guilde mise à jour'}[a];if(ok)toast(ok);
    if(a==='create'||a==='join')gView='chat';gDisband=false;renderGuild();}
  catch(err){b.disabled=false;msg(err.message);}});
$('#pbody').addEventListener('keydown',ev=>{if(ev.key==='Enter'&&ev.target.id==='gq'){ev.preventDefault();gSearch(ev.target.value.trim());}});
function modesUI(){$('#online').classList.toggle('hide',!API);$('.modes').classList.toggle('three',!!API);}
modesUI();checkPay();afterPay();setTimeout(guildCheck,4000);
