/* Fantasy Arena.io · Démarrage de la version CrazyGames.
   1. prépare le SDK CrazyGames (obligatoire avant tout appel) ;
   2. récupère la langue et le type d'appareil donnés par le site ;
   3. récupère la sauvegarde en ligne du joueur (module Data) et la recopie là où le jeu la lit ;
   4. charge ensuite les fichiers du jeu, dans l'ordre (liste écrite par build.mjs). */
window.FA_CG=true;
/* Pubs : CrazyGames les désactive pendant le « Basic Launch » et refuse les boutons de pub sans effet.
   Passer à true une fois le jeu sélectionné pour le « Full Launch » (pubs activées par CrazyGames). */
window.FA_CG_ADS=false;
(async()=>{
  const KEY='fantasy-arena-save-v1',FILES=window.FA_FILES||[];let sdk=window.CrazyGames&&window.CrazyGames.SDK,on=false;
  try{if(sdk){await sdk.init();on=sdk.environment==='crazygames'||sdk.environment==='local';}}catch(err){on=false;}
  window.FA_CG_ON=on;
  if(on){
    try{const si=sdk.user&&sdk.user.systemInfo;if(si){if(si.locale)window.FA_LOCALE=si.locale;const t=si.device&&si.device.type;if(t)window.FA_TOUCH=t!=='desktop';}}catch(err){}
    try{sdk.game.loadingStart();}catch(err){}
    try{let v=sdk.data.getItem(KEY);if(v&&typeof v.then==='function')v=await v;   // sauvegarde en ligne → copie locale
      if(typeof v==='string'&&v){const loc=localStorage.getItem(KEY);let a=0,b=0;try{a=JSON.parse(v).ts||0;}catch(err){}try{b=loc?JSON.parse(loc).ts||0:0;}catch(err){}
        if(a>=b)localStorage.setItem(KEY,v);}}catch(err){}
    window.FA_SAVE_HOOK=(k,j)=>{try{sdk.data.setItem(k,j);}catch(err){}};   // chaque sauvegarde du jeu part aussi en ligne
  }
  window.FA_ON_READY=()=>{if(on)try{sdk.game.loadingStop();}catch(err){}};   // appelé par depart.js quand le jeu est vraiment jouable
  let got=0;   // téléchargés tous en même temps, exécutés dans l'ordre (async=false)
  await Promise.all(FILES.map(src=>new Promise(res=>{const s=document.createElement('script'),ok=()=>{if(window.FA_PROG)FA_PROG(.1+.5*++got/FILES.length);res();};s.async=false;s.src=src;s.onload=ok;s.onerror=()=>{console.error('Fichier introuvable : '+src);ok();};document.body.appendChild(s);})));
  if(on){try{const loc=localStorage.getItem(KEY);if(loc)window.FA_SAVE_HOOK(KEY,loc);}catch(err){}}   // premier envoi (joueur qui jouait déjà en local)
})();
