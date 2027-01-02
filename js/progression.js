/* Fantasy Arena.io · Progression : quêtes, récompense du jour, tutoriel et coopération
   Fichier chargé dans l'ordre par index.html : les fichiers partagent les mêmes variables globales. */

/* ---------- quêtes et récompense du jour ---------- */
const QPOOL=[{ev:'win',t:'Gagne en arène',goal:1},{ev:'kill',t:'Éliminations en arène',goal:8},{ev:'dodge',t:'Esquives',goal:15},
  {ev:'skill',t:'Compétences',goal:25},{ev:'match',t:'Parties jouées',goal:3},{ev:'wave',t:'Vague 3 en coop',goal:3},
  {ev:'mkill',t:'Monstres vaincus',goal:30},{ev:'cls',t:'Partie en {cls}',goal:1}];
const QIC={win:ICO.trophy,kill:ICO.skull,dodge:ICO.dodge,skill:ICO.spark,match:ICO.swords,wave:ICO.wave,mkill:ICO.monster,cls:ICO.swords};
function toast(t,ms=3000){const d=document.createElement('div');d.id='toast';d.textContent=t;document.querySelectorAll('#toast').forEach(x=>x.remove());document.body.appendChild(d);setTimeout(()=>d.remove(),ms);}
function genQuests(){const pool=[...QPOOL].sort(()=>Math.random()-.5).slice(0,3);
  save.quests=pool.map((q,i)=>{const c=q.ev==='cls'?pick(Object.keys(CLASSES)):null;return {ev:q.ev,goal:q.goal,c,t:q.t.replace('{cls}',c?CLASSES[c].name:''),p:0,g:[100,120,150][i],claimed:false};});save.qbonus=false;}
function qEv(ev,n=1,c){if(!save.quests||mode==='tuto'||mode==='train')return;for(const q of save.quests){if(q.ev!==ev||q.p>=q.goal)continue;if(ev==='cls'&&c!==q.c)continue;
  q.p=ev==='wave'?Math.max(q.p,n):q.p+n;if(q.p>=q.goal){toast(`Quête terminée : ${q.t}`);sfx('coin');}}}
function renderQuests(){let el=$('#quests');
  if(!el){el=document.createElement('div');el.id='quests';const t=$('#tree');if(t)t.after(el);else return;}   // la liste a pu être effacée avec une fenêtre de la chambre : on la recrée
  if(!save.quests){el.innerHTML='';return;}const done=save.quests.filter(q=>q.claimed).length;
  el.innerHTML=`<div class="qhead"><b>Quêtes du jour</b><span>${svg(ICO.gift,'mini')} ${save.qbonus?'Bonus reçu':`${done}/3 → objet épique`}</span></div><div class="qgrid">`
    +save.quests.map((q,i)=>`<div class="qt${q.claimed?' ok':''}"><span class="qi" style="--p:${Math.min(100,Math.round(q.p/q.goal*100))}">${svg(QIC[q.ev]||ICO.spark)}</span><span class="qn">${esc(q.t)}</span><span class="qp">${Math.min(q.p,q.goal)} / ${q.goal}</span>${q.claimed?`<span class="done">${svg(ICO.check)}</span>`:`<button data-q="${i}" ${q.p>=q.goal?'':'disabled'}>${svg(ICO.coin,'mini')}${q.g}</button>`}</div>`).join('')+'</div>';}
$('#quests').addEventListener('click',ev=>{const b=ev.target.closest('button[data-q]');if(!b||b.disabled)return;const q=save.quests[+b.dataset.q];if(!q||q.claimed||q.p<q.goal)return;
  audioOn();q.claimed=true;save.gold+=q.g;sfx('coin');
  if(!save.qbonus&&save.quests.every(x=>x.claimed)){save.qbonus=true;const it=genItem(2);save.bag.push(it);toast(`Bonus des quêtes : ${it.name} (épique) ajouté à ton sac !`);}
  persist();wallet();renderQuests();});
const dstr=d=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
function checkDaily(){const now=new Date(),today=dstr(now),y=new Date(now);y.setDate(y.getDate()-1);if(save.day===today)return;
  save.streak=save.day===dstr(y)?(save.streak||0)+1:1;save.day=today;genQuests();
  const d=((save.streak-1)%7)+1,g=50+d*25,cr=d===7?20:0;save.gold+=g;save.cry+=cr;persist();
  $('#daily').innerHTML=`<div class="dbox"><h2>Récompense du jour</h2><p class="sum">Jour ${d} / 7</p><div class="days">${[1,2,3,4,5,6,7].map(i=>`<div class="${i<d?'past':i===d?'now':''}"><span>J${i}</span><b>${50+i*25}</b>${i===7?'<em>+20 cristaux</em>':''}</div>`).join('')}</div><p class="bigtxt">+${g} or${cr?` et +${cr} cristaux`:''}</p><button class="go" id="dok">Récupérer</button></div>`;
  if(introWanted())dailyLater=true;else $('#daily').classList.remove('hide');   // premier lancement : montrée au retour du premier combat
  $('#dok').addEventListener('click',()=>{audioOn();sfx('coin');$('#daily').classList.add('hide');wallet();renderQuests();});}

/* ---------- tutoriel ---------- */
const TSTEPS=[
  {k:'move',t:()=>touch?"Pose ton pouce sur la moitié gauche de l'écran et glisse pour te déplacer":'Déplace-toi avec ZQSD, WASD ou les flèches'},
  {k:'hit',n:3,t:()=>touch?'Appuie sur le gros bouton pour frapper le mannequin':'Vise le mannequin avec la souris et clique pour le frapper',b:'#b-atk'},
  {k:'lock',t:()=>touch?'Touche le bouton cible : tes attaques visent le mannequin toutes seules':'Appuie sur Tab : tes attaques visent le mannequin toutes seules',b:'#b-lock'},
  {k:'s1',t:()=>`Utilise ta compétence 1 : ${player.C.s1.name}${touch?'':' (clic droit ou touche 1)'}`,b:'#b-s1'},
  {k:'s2',t:()=>`Utilise ta compétence 2 : ${player.C.s2.name}${touch?'':' (touche 2)'}`,b:'#b-s2'},
  {k:'dodge',t:()=>`Esquive en te déplaçant${touch?' (bouton flèche)':' (Espace)'}`,b:'#b-dodge'}];
function showTuto(msg){const el=$('#tuto');document.querySelectorAll('.pulse').forEach(b=>b.classList.remove('pulse'));
  if(msg){el.innerHTML=`<b>${esc(msg)}</b>`;return;}const st=TSTEPS[tuto.i];
  el.innerHTML=`<span>Étape ${tuto.i+1} sur ${TSTEPS.length}</span><b>${esc(st.t())}${st.n?` (${tuto.c}/${st.n})`:''}</b>`;if(st.b&&touch)$(st.b).classList.add('pulse');}
/* ---------- tout premier combat ----------
   Un nouveau joueur n'arrive ni dans la chambre ni sur une fenêtre : il entre directement dans un combat facile
   (3 rivaux faibles, une seule vie chacun) avec trois consignes courtes affichées pendant qu'il joue. */
let intro=null,dailyLater=false;
const INTRO=[{k:'move',t:()=>touch?'Glisse ton pouce à gauche pour bouger':'Bouge avec ZQSD, WASD ou les flèches'},
  {k:'hit',t:()=>touch?'Touche le gros bouton pour attaquer':'Clique pour attaquer',b:'#b-atk'},
  {k:'s1',t:()=>touch?'Essaie ta compétence !':'Clic droit : essaie ta compétence !',b:'#b-s1'}];
function introShow(){const el=$('#tuto'),st=INTRO[intro.i];document.querySelectorAll('.pulse').forEach(b=>b.classList.remove('pulse'));
  el.classList.remove('hide');el.classList.add('intro');el.innerHTML=`<b>${st?esc(st.t()):'Bats tes 3 rivaux !'}</b>`;if(st&&st.b)$(st.b).classList.add('pulse');
  if(!st)setTimeout(()=>{if(intro)introHide();},2500);}
function introHide(){const el=$('#tuto');el.classList.add('hide');el.classList.remove('intro');document.querySelectorAll('.pulse').forEach(b=>b.classList.remove('pulse'));}
function introEv(k){const st=INTRO[intro.i];if(!st)return;const at=INTRO.findIndex(s=>s.k===k);if(at<intro.i)return;track('tuto_step',{k});intro.i=at+1;sfx('coin');introShow();}   // qui attaque déjà n'a pas besoin qu'on lui dise de bouger
function tutoEv(k){if(intro){introEv(k);return;}if(mode!=='tuto'||!tuto||tuto.done)return;const st=TSTEPS[tuto.i];if(st.k!==k)return;tuto.c++;
  if(tuto.c>=(st.n||1)){track('tuto_step',{k:st.k});tuto.i++;tuto.c=0;sfx('coin');
    if(tuto.i>=TSTEPS.length){tuto.done=true;save.tuto=true;track('tuto_done');persist();showTuto('Bravo ! Ton premier vrai combat commence…');sfx('lvl');setTimeout(()=>{if(mode==='tuto'&&state==='play')start('pvp');},2300);}
    else showTuto();}else showTuto();}

/* ---------- réserve de monstres ----------
   Fabriquer un squelette 3D (copie du modèle, matériaux, animations) prend du temps : le faire au moment où il sort de terre
   figeait le jeu une fraction de seconde. On les prépare donc à l'avance, un par image, pendant les pauses entre les vagues,
   et la toute première fois on fait préparer au moteur graphique leurs « shaders » (sinon la 1re apparition gelait ~0,25 s). */
const MPOOL={imp:[],brute:[],boss:[]};let mWarm=false;
const monModelReady=k=>{const V=MON_MODEL[k],M=V&&MODELS[V.m];return !M||!!M.gltf||M.failed;};
function monFromPool(kind){const h=(MPOOL[kind]&&MPOOL[kind].pop())||makeMonster(kind),A=h.anim;
  if(A&&A.acts.spawn){A.mixer.stopAllAction();A.cur=null;A.k=null;A.dead=false;playClip(A,'spawn',0,true,1.1);A.hold=1.1;A.mixer.update(0);}   // il ressort de terre
  return h;}
function monPoolTick(){if(!coop)return;
  const next=coop.pause>0?waveDef(coop.wave+1):coop.queue,need={imp:0,brute:0,boss:0};for(const k of next)need[k]++;
  for(const k in need)if(MPOOL[k].length<need[k]&&monModelReady(k)){MPOOL[k].push(makeMonster(k));return;}}   // un seul par image
function monWarm(){if(mWarm||!['imp','brute','boss'].every(monModelReady))return;mWarm=true;
  const tmp=['imp','brute','boss'].map(k=>{const h=makeMonster(k);h.root.position.set(0,-40,0);scene.add(h.root);return [k,h];});
  try{renderer.compile(scene,cam);}catch(err){}
  for(const [k,h] of tmp){scene.remove(h.root);h.root.position.set(0,0,0);MPOOL[k].push(h);}}
/* ---------- coopération ---------- */
/* 5 vagues, chacune d'un niveau de monstres plus élevé (PV et dégâts), la dernière avec le Roi squelette. */
const WAVE_DEF=[{imp:5,brute:0},{imp:6,brute:2},{imp:6,brute:3},{imp:7,brute:4},{imp:4,brute:2,boss:1}];
const WAVE_HP=[1,1.35,1.75,2.2,2.7],WAVE_ATK=[1,1.12,1.25,1.4,1.55];
function waveDef(n){const d=WAVE_DEF[n-1]||WAVE_DEF[WAVE_DEF.length-1],l=[];if(d.boss)l.push('boss');
  for(const k of ['brute','imp'])for(let i=0;i<(d[k]||0);i++)l.push(k);return l;}
function spawnMon(kind){const M=MON[kind],w=coop.wave,i=Math.min(w,WAVES)-1,pl=save.prog[chosen].lvl,e=makeEnt('monstre',`${M.n} niv. ${w}`,false,0,'mon',kind);
  e.maxHp=Math.round(M.hp*WAVE_HP[i]*(.7+.3*save.diff)*(1+(pl-1)*.02));e.atkM=WAVE_ATK[i]*save.diff*(1+(pl-1)*.01);
  const a=Math.random()*TAU;place(e,new V3(Math.cos(a)*19,0,Math.sin(a)*19));e.ghost=.6;ents.push(e);
  burst(e.pos,0x9a4aff,LOWGFX?10:24,6,1,.8,.6);ringFx(e.pos,.3,2*M.scale,0x9a4aff,.4);}   // téléphone : apparition plus légère (sans éclair de lumière)
function coopTick(dt){const c=coop;if(c.wave>0||c.pause<2.1)monWarm();monPoolTick();   // préparation faite pendant « Prépare-toi », avant le 1er monstre
  if(ents.filter(e=>e.team==='hero'&&!e.summon).every(e=>e.dead)){endGame(false);return;}
  if(c.pause>0){c.pause-=dt;if(c.pause<=0){c.wave++;c.queue=waveDef(c.wave);banner(`Vague ${c.wave} / ${WAVES} : monstres niveau ${c.wave}`,2.2);if(c.queue.includes('boss')){sfx('roar');banner('Vague finale : le Roi squelette arrive !',2.5);}}return;}
  if(c.queue.length){c.spawnT-=dt;if(c.spawnT<=0){c.spawnT=.45;spawnMon(c.queue.shift());}}
  else if(!ents.some(e=>e.monster&&!e.summon)){c.cleared=c.wave;qEv('wave',c.cleared);if(c.wave>=WAVES){endGame(true);return;}
    c.pause=3;banner(`Vague ${c.wave} repoussée !`,2);sfx('kill');for(const e of ents)if(!e.dead)e.hp=Math.min(e.maxHp,e.hp+e.maxHp*.3);}}
