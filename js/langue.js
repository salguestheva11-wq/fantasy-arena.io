/* Bonk Heroes · Langue : le jeu est écrit en français ; en anglais, ce fichier traduit chaque texte au moment où il s'affiche.
   - Langue choisie : réglage du joueur (bouton dans Infos), sinon langue de l'appareil (français → français, sinon anglais).
   - Les nombres sont remplacés par # pour chercher la phrase dans le dictionnaire (js/langue-en.js), puis remis à leur place
     au format anglais (1 234,5 → 1,234.5).
   - Les noms d'objets (« Lame du phénix ») sont traduits morceau par morceau. */
const LANG=(()=>{let l=null;try{l=localStorage.getItem('fa_lang');}catch(err){}
  if(l!=='fr'&&l!=='en')l=window.FA_LOCALE?(/^fr/i.test(window.FA_LOCALE)?'fr':'en'):(/^fr/i.test(navigator.language||'fr')?'fr':'en');return l;})();
function setLang(l){try{localStorage.setItem('fa_lang',l);}catch(err){}location.reload();}
const I18N=(()=>{
  const REC=(()=>{try{return !!localStorage.getItem('fa_i18n_rec');}catch(err){return false;}})(),EN=window.FA_EN||{dict:{},pats:[],item:{base:{},suf:{}}},NUM=/\d+(?:[.,  ]\d+)*/g,LET=/[A-Za-zÀ-ÿœŒ]/,cache=new Map(),rec=new Set(),made=new Set();
  const dict=new Map();for(const k in EN.dict)dict.set(k,EN.dict[k]);
  const enNum=n=>n.replace(/[  ]/g,'\u0001').replace(/,/g,'.').replace(/\u0001/g,',');
  function core(s){   // s : texte sans espaces au début ni à la fin
    if(cache.has(s))return cache.get(s);let r=null;
    const nums=s.match(NUM)||[],key=s.replace(NUM,'#'),v=dict.get(key);
    if(v!=null){let i=0;r=v.replace(/#/g,()=>nums[i]!=null?enNum(nums[i++]):'#');}
    else{for(const [re,f] of EN.pats){const m=re.exec(s);if(m){r=typeof f==='function'?f(m,tr):s.replace(re,f);break;}}
      if(r==null)r=item(s);}
    if(r&&typeof touch!=='undefined'&&!touch)r=r.replace(/\bTap\b/g,'Click').replace(/\btap\b/g,'click');   // ordinateur : on clique
    if(cache.size>4000)cache.clear();cache.set(s,r);return r;}
  function item(s){const B=EN.item.base,S=EN.item.suf;for(const sf in S)if(s.endsWith(' '+sf)){const b=s.slice(0,-sf.length-1);if(B[b])return S[sf].replace('#',B[b]);}return null;}
  function tr(s){if(!s||!LET.test(s))return s;const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s),r=core(m[2]);
    if(r==null){if(REC&&!made.has(m[2]))rec.add(m[2].replace(NUM,'#'));return s;}if(REC)made.add(r);return m[1]+r+m[3];}
  const ATTR=['aria-label','title','placeholder','alt'];
  function node(n){if(n.nodeType===3){const p=n.parentNode;if(p&&(p.nodeName==='SCRIPT'||p.nodeName==='STYLE'))return;const t=tr(n.data);if(t!==n.data)n.data=t;return;}
    if(n.nodeType!==1||n.nodeName==='SCRIPT'||n.nodeName==='STYLE')return;
    for(const a of ATTR)if(n.hasAttribute(a)){const v=n.getAttribute(a),t=tr(v);if(t!==v)n.setAttribute(a,t);}
    if(n.nodeName==='INPUT'&&(n.type==='button'||n.type==='submit')&&n.value){const t=tr(n.value);if(t!==n.value)n.value=t;}
    for(let c=n.firstChild;c;c=c.nextSibling)node(c);}
  if(LANG==='en'){
    document.documentElement.lang='en';
    new MutationObserver(ms=>{for(const m of ms){if(m.type==='childList')m.addedNodes.forEach(node);else if(m.type==='characterData')node(m.target);else node(m.target);}})
      .observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR});
    const fixTitle=()=>{const t=tr(document.title);if(t!==document.title)document.title=t;};
    const first=()=>{node(document.body);fixTitle();};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',first);else first();}
  return {tr:s=>LANG==='en'?tr(s):s,rec,missing:()=>[...rec]};
})();
