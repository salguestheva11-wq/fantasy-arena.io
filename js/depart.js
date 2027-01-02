/* Fantasy Arena.io · Départ : dernier fichier chargé.
   L'écran de chargement (#load, posé dans index.html) reste jusqu'à ce que les personnages et le décor utiles soient prêts :
   on ne voit jamais un écran vide ni un héros qui apparaît en retard. Nouveau joueur : premier combat ; sinon : chambre. */
(()=>{window.FA_DEPART=true;const t0=performance.now(),MAX=12000;let n=0;
  const ok=c=>{const V=HERO_MODEL[c],M=V&&MODELS[V.m];return !M||!!M.gltf||M.failed||!THREE.GLTFLoader;};
  if(introWanted())start('pvp');else if(HERO_MODEL[chosen])loadModel(HERO_MODEL[chosen].m);
  (function wait(){const need=state==='play'?[...ents.map(e=>ok(e.cls)),KIT.ready]:[ok(chosen)],got=need.filter(Boolean).length,el=performance.now()-t0,late=el>30000||(el>MAX&&ok(chosen));   // jamais de combat avec un héros invisible
    FA_PROG(.6+.4*got/need.length);
    if(got<need.length&&!late)return setTimeout(wait,60);
    if(n++<3&&!late)return requestAnimationFrame(wait);   // quelques images cachées : la carte graphique se prépare
    window.FA_HOLD=false;const L=$('#load');L.classList.add('out');setTimeout(()=>L.remove(),400);
    for(const k in MODELS)if(MODELS[k].late){MODELS[k].late=false;loadModel(k);}   // la suite se charge pendant le premier combat
    if(window.FA_ON_READY)window.FA_ON_READY();
    if(state==='play'){matchStart=performance.now();Portal.start();}
    track('ready',{ms:Math.round(performance.now()),first:state==='play'});})();})();
