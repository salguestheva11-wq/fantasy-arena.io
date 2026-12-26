'use strict';
/*
 * Anti-triche : contrôle des sauvegardes envoyées par le jeu.
 *
 * Le jeu en solo et en coopération tourne dans le navigateur : le serveur ne peut pas rejouer
 * chaque partie. Il compare donc chaque nouvelle sauvegarde à la précédente et refuse ce qui est
 * impossible à obtenir en jouant normalement :
 *   - valeurs absurdes (négatives, non numériques, niveaux au-delà du maximum) ;
 *   - objets aux statistiques impossibles ou d'un emplacement inconnu ;
 *   - or, expérience et objets gagnés plus vite que le jeu ne le permet ;
 *   - skins, cosmétiques et passe premium débloqués sans avoir payé les cristaux ;
 *   - cristaux apparus sans source légitime (achats démo autorisés seulement si DEMO_PURCHASES=1).
 * Les cristaux achetés (Stripe) sont ajoutés par le serveur avant ce contrôle.
 * Ce qui est refusé est remis à la valeur précédente, et la sauvegarde corrigée est renvoyée au jeu.
 *
 * Les valeurs ci-dessous recopient celles de index.html : à garder synchronisées si l'équilibrage change.
 */

const MAXL = 50;
const need = (l) => Math.round(100 + l * l * 2.5);
const RAR_M = [1, 1.4, 1.9, 2.6, 3.4];
const SLOTS = { arme: { atk: 6 }, casque: { hp: 16 }, armure: { hp: 22, def: 3 }, bottes: { spd: 3 } };
const CLASSES = ['guerrier', 'mage', 'archer', 'assassin', 'ronin', 'necro'];
const CARTES = require('./cartes');
const TRO_PER_MIN = 8;            // une partie rapporte au plus 12 trophées
const SKINS = {
  samourai: 500, jade: 900, dragon: 1500,
  onmyoji: 500, lune: 900, phenix: 1500,
  kitsune: 500, ombre: 900, tengu: 1500,
};
const COS = {
  skin_jade: 300, skin_sakura: 300, skin_nuit: 450, skin_or: 800,
  fx_flamme: 350, fx_jade: 350, fx_ombre: 500, aura_lotus: 400, aura_dragon: 700,
};
const PASS_COS = { skin_lanterne: 10, fx_lanterne: 20, aura_lanterne: 30 };
const PASS = { tiers: 30, per: 350, price: 950 };

/* Plafonds de gain, volontairement larges pour ne jamais pénaliser un joueur honnête. */
const GOLD_PER_MIN = 400;       // une partie de 3 min rapporte au plus environ 850 or (pub comprise)
const XP_PER_MIN = 400;         // une partie de 3 min rapporte au plus environ 1 000 XP
const CRY_PER_DAY = 120;
const BOSS_IDS = ['temple', 'bambou', 'volcan', 'neige', 'desert', 'tombes', 'celeste'];   // ordre des boss du mode Boss (js/boss.js)        // série de 7 jours et paliers du passe (hors achats)
const ITEMS_PER_MIN = 2;
const RARE_ITEM_EVERY_MIN = 10;  // légendaires et mythiques : rares par nature
const BURST_MIN = 2;            // marge accordée à chaque envoi
const WINDOW_MAX_MIN = 20;      // le jeu envoie la sauvegarde après chaque partie : au-delà, le temps ne compte plus
const FIRST_UPLOAD_MIN = 120;   // première sauvegarde : progression faite sur l'appareil avant le compte

const DEFAULT = { gold: 200, cry: 0, bag: [], eq: {}, prog: {}, cos: { owned: [] }, pass: { xp: 0, prem: false, cf: [], cp: [] } };

const isInt = (v) => Number.isFinite(v) && Math.floor(v) === v;
const nonNeg = (v, d = 0) => (isInt(v) && v >= 0 ? v : d);

function itemOk(it) {
  if (!it || typeof it !== 'object' || typeof it.id !== 'string' || it.id.length > 40) return false;
  const base = SLOTS[it.slot];
  if (!base || !isInt(it.r) || it.r < 0 || it.r > 4 || !it.st || typeof it.st !== 'object') return false;
  const keys = Object.keys(it.st);
  if (keys.length !== Object.keys(base).length) return false;
  for (const k of keys) {
    if (!(k in base)) return false;
    const max = Math.max(1, Math.round(base[k] * RAR_M[it.r] * 1.1));
    if (!isInt(it.st[k]) || it.st[k] < 1 || it.st[k] > max) return false;
  }
  if (it.price != null && (!Number.isFinite(it.price) || it.price < 0 || it.price > 1000)) return false;
  if (it.name != null && (typeof it.name !== 'string' || it.name.length > 80)) return false;
  return true;
}
const stockOk = (it) => itemOk(it) && it.r <= 2 && it.price >= Math.floor([60, 150, 380][it.r] * 0.9);

function allItems(s) {
  const out = [];
  if (Array.isArray(s.bag)) out.push(...s.bag);
  if (s.eq && typeof s.eq === 'object') out.push(...Object.values(s.eq));
  if (s.eqs && typeof s.eqs === 'object') for (const e of Object.values(s.eqs)) if (e && typeof e === 'object') out.push(...Object.values(e));   // équipement de chaque classe
  return out.filter(Boolean);
}
function totalXp(prog) {
  let t = 0;
  for (const c of CLASSES) {
    const p = prog && prog[c];
    if (!p) continue;
    for (let l = 1; l < Math.min(p.lvl, MAXL); l++) t += need(l);
    t += p.xp || 0;
  }
  return t;
}

/**
 * Contrôle `next` par rapport à `prev` (dernière sauvegarde acceptée, ou null).
 * `minutes` : temps réel écoulé depuis la dernière sauvegarde acceptée (mesuré par le serveur).
 * Renvoie { save, fixes } : la sauvegarde acceptée (éventuellement corrigée) et la liste des corrections.
 */
function checkSave(next, prev, minutes, opts = {}) {
  const fixes = [];
  const first = !prev;
  const p = prev || DEFAULT;
  const s = JSON.parse(JSON.stringify(next));
  const m = (first ? FIRST_UPLOAD_MIN : Math.max(0, Math.min(minutes, WINDOW_MAX_MIN))) + BURST_MIN;

  /* 1. Valeurs de base */
  s.gold = nonNeg(s.gold, p.gold || 0);
  s.cry = nonNeg(s.cry, p.cry || 0);

  /* 1 bis. Trophées et route des trophées (les récompenses réclamées s'ajoutent aux plafonds) */
  const troMax = (p.tro || 0) + Math.ceil(m * TRO_PER_MIN) + (first ? 300 : 0);
  s.tro = nonNeg(s.tro, p.tro || 0); if (s.tro > troMax) { s.tro = troMax; fixes.push('trophées corrigés'); }
  s.troBest = Math.max(s.tro, Math.min(nonNeg(s.troBest, 0), Math.max(p.troBest || 0, troMax)));
  const roadBefore = new Set(Array.isArray(p.troad) ? p.troad : []);
  s.troad = [...new Set(Array.isArray(s.troad) ? s.troad : [])].filter((t) => CARTES.ROAD.some((r) => r.t === t && !r.map && t <= s.troBest));
  let roadGold = 0, roadCry = 0, roadItems = 0;
  for (const t of s.troad) if (!roadBefore.has(t)) { const r = CARTES.ROAD.find((x) => x.t === t); roadGold += r.gold || 0; roadCry += r.cry || 0; if (r.item != null) roadItems++; }
  /* Mode Boss : première victoire contre chaque boss = 150×(1 + i/2) or et 10×(1 + i/2) cristaux (i = rang du boss, voir js/boss.js).
     Une victoire demande au moins une minute de combat : pas plus de nouveaux boss vaincus que de minutes écoulées. */
  const beatBefore = new Set(p.boss && Array.isArray(p.boss.beat) ? p.boss.beat : []);
  const beatNext = [...new Set(s.boss && Array.isArray(s.boss.beat) ? s.boss.beat : [])].filter((id) => BOSS_IDS.includes(id));
  let newBeats = beatNext.filter((id) => !beatBefore.has(id));
  if (newBeats.length > Math.max(1, Math.floor(m))) { newBeats = newBeats.slice(0, Math.max(1, Math.floor(m))); fixes.push('boss corrigés'); }
  s.boss = { beat: [...beatBefore].filter((id) => BOSS_IDS.includes(id)).concat(newBeats) };
  for (const id of newBeats) { const i = BOSS_IDS.indexOf(id); roadGold += Math.round(150 * (1 + i * .5)); roadCry += Math.round(10 * (1 + i * .5)); }

  /* 2. Objets : structure et statistiques possibles */
  if (!Array.isArray(s.bag)) s.bag = [];
  const bagBefore = s.bag.length;
  s.bag = s.bag.filter(itemOk).slice(-40);
  if (s.bag.length !== bagBefore) fixes.push('objets impossibles retirés du sac');
  if (!s.eq || typeof s.eq !== 'object' || Array.isArray(s.eq)) s.eq = {};
  for (const k of Object.keys(s.eq)) {
    if (!(k in SLOTS) || !itemOk(s.eq[k]) || s.eq[k].slot !== k) { delete s.eq[k]; fixes.push('objet équipé impossible retiré'); }
  }
  // équipement séparé par classe (version 8.1 du jeu)
  if (s.eqs != null) {
    if (typeof s.eqs !== 'object' || Array.isArray(s.eqs)) s.eqs = {};
    for (const c of Object.keys(s.eqs)) {
      const e = s.eqs[c];
      if (!CLASSES.includes(c) || !e || typeof e !== 'object' || Array.isArray(e)) { delete s.eqs[c]; continue; }
      for (const k of Object.keys(e)) if (!(k in SLOTS) || !itemOk(e[k]) || e[k].slot !== k) { delete e[k]; fixes.push('objet équipé impossible retiré'); }
    }
  }
  if (Array.isArray(s.stock)) { const n = s.stock.length; s.stock = s.stock.filter(stockOk); if (s.stock.length !== n) fixes.push('marché corrigé'); }

  /* 3. Nouveaux objets : pas plus que ce qu'on peut gagner en jouant */
  const known = new Set(allItems(p).map((it) => it.id));
  const fresh = allItems(s).filter((it) => !known.has(it.id));
  const maxNew = Math.ceil(m * ITEMS_PER_MIN) + 4 + roadItems;
  const maxRare = 2 + Math.floor(m / RARE_ITEM_EVERY_MIN) + roadItems;
  const freshRare = fresh.filter((it) => it.r >= 3);
  if (fresh.length > maxNew || freshRare.length > maxRare) {
    const drop = new Set(fresh.length > maxNew ? fresh.map((it) => it.id) : freshRare.slice(maxRare).map((it) => it.id));
    s.bag = s.bag.filter((it) => !drop.has(it.id));
    for (const k of Object.keys(s.eq)) if (drop.has(s.eq[k].id)) delete s.eq[k];
    if (s.eqs) for (const e of Object.values(s.eqs)) for (const k of Object.keys(e)) if (drop.has(e[k].id)) delete e[k];
    fixes.push('trop d\'objets obtenus en trop peu de temps');
  }

  /* 4. Niveaux et expérience */
  if (!s.prog || typeof s.prog !== 'object') s.prog = {};
  let progBad = false;
  for (const c of CLASSES) {
    const q = s.prog[c];
    if (!q) continue;
    if (!isInt(q.lvl) || q.lvl < 1 || q.lvl > MAXL || !Number.isFinite(q.xp) || q.xp < 0 || (q.lvl < MAXL && q.xp >= need(q.lvl))) progBad = true;
    if (q.spec != null && (typeof q.spec !== 'string' || q.lvl < 15)) progBad = true;
  }
  const xpGain = totalXp(s.prog) - totalXp(p.prog);
  if (progBad || xpGain > m * XP_PER_MIN) {
    s.prog = JSON.parse(JSON.stringify(p.prog || {}));
    fixes.push('niveaux remis à la valeur précédente');
  }

  /* 5. Passe de saison */
  if (!s.pass || typeof s.pass !== 'object') s.pass = { xp: 0, prem: false, cf: [], cp: [] };
  const pp = p.pass || DEFAULT.pass;
  if (!Number.isFinite(s.pass.xp) || s.pass.xp < 0 || s.pass.xp - (pp.xp || 0) > m * XP_PER_MIN) {
    s.pass.xp = pp.xp || 0; fixes.push('progression du passe corrigée');
  }
  const tier = Math.min(PASS.tiers, Math.floor(s.pass.xp / PASS.per));
  for (const key of ['cf', 'cp']) {
    const list = Array.isArray(s.pass[key]) ? s.pass[key] : [];
    s.pass[key] = [...new Set(list.filter((i) => isInt(i) && i >= 1 && i <= tier))];
  }

  /* 6. Cristaux : ce qui est débloqué doit être payé */
  if (!s.cos || typeof s.cos !== 'object') s.cos = { owned: [] };
  if (!Array.isArray(s.cos.owned)) s.cos.owned = [];
  const before = new Set((p.cos && p.cos.owned) || []);
  let spent = 0;
  const kept = [];
  for (const id of new Set(s.cos.owned)) {
    if (typeof id !== 'string') continue;
    if (before.has(id)) { kept.push(id); continue; }
    if (id in PASS_COS) {
      if (s.pass.prem && tier >= PASS_COS[id]) kept.push(id); else fixes.push('récompense du passe non débloquée');
      continue;
    }
    const price = SKINS[id] ?? COS[id];
    if (price == null) { fixes.push('cosmétique inconnu retiré'); continue; }
    kept.push(id); spent += price;
  }
  s.cos.owned = kept;
  if (s.pass.prem && !pp.prem) spent += PASS.price;

  // Cristaux gagnés sans achat : plafond quotidien suivi par le serveur (opts.cryLeft).
  const extra = Math.max(0, opts.extraCry || 0); // cristaux achetés pas encore présents dans prev
  const cryLeft = opts.demoPurchases ? Infinity : Math.max(0, opts.cryLeft ?? CRY_PER_DAY) + (first ? 150 : 0) + extra + roadCry;
  const prevCry = p.cry || 0;
  if (spent > prevCry + cryLeft) {
    s.pass.prem = !!pp.prem;
    if (!s.pass.prem) s.pass.cp = [];
    s.cos.owned = s.cos.owned.filter((id) => before.has(id) || (id in PASS_COS && s.pass.prem && tier >= PASS_COS[id]));
    spent = 0;
    s.cry = Math.min(s.cry, prevCry + extra);
    fixes.push('achats sans cristaux suffisants annulés');
  }
  if (s.cry > prevCry + cryLeft - spent) {
    s.cry = Math.max(0, Math.floor(prevCry + cryLeft - spent));
    fixes.push('cristaux corrigés');
  }
  /* 6 bis. Personnages achetés : payés en cristaux (si les cristaux ont assez baissé) ou en or. */
  const charsBefore = new Set(Array.isArray(p.chars) ? p.chars : []);
  s.chars = [...new Set(Array.isArray(s.chars) ? s.chars : [])].filter((c) => CARTES.PAID[c]);
  let goldSpent = 0;
  const gifted = (c) => c === CARTES.GIFT.cls && nonNeg(s.matches, 0) >= CARTES.GIFT.matches;   // héros offert après 5 combats
  for (const c of s.chars) if (!charsBefore.has(c) && !gifted(c)) {
    const P = CARTES.PAID[c], room = prevCry + cryLeft - spent - s.cry;
    if (room >= P.cry) spent += P.cry; else goldSpent += P.gold;
  }
  const cryGained = Math.max(0, s.cry + spent - prevCry - extra - roadCry);
  for (const k of ['skin', 'fx', 'aura']) if (s.cos[k] != null && !s.cos.owned.includes(s.cos[k])) s.cos[k] = null;
  if (s.cos.cls && typeof s.cos.cls === 'object')
    for (const c of Object.keys(s.cos.cls)) if (s.cos.cls[c] != null && !s.cos.owned.includes(s.cos.cls[c])) s.cos.cls[c] = null;

  /* 7. Or : vente d'objets comprise dans le plafond */
  const goldMax = (p.gold || 0) + m * GOLD_PER_MIN + (first ? 1000 : 0) + Math.max(0, opts.extraGold || 0) + roadGold; // extraGold : récompenses du serveur
  if (goldSpent && s.gold > goldMax - goldSpent) {                 // personnage « acheté » sans assez d'or
    s.chars = s.chars.filter((c) => charsBefore.has(c) || gifted(c));
    fixes.push('personnage non payé retiré');
    if (s.cls && CARTES.PAID[s.cls] && !s.chars.includes(s.cls)) s.cls = 'guerrier';
  }
  if (s.gold > goldMax) { s.gold = Math.floor(goldMax); fixes.push('or corrigé'); }

  /* Coffres à ouverture différée et sabliers : formes et bornes plausibles (le contenu est tiré à l'ouverture,
     les objets obtenus restent soumis aux plafonds ci-dessus). */
  const chests = Array.isArray(s.chests) ? s.chests.slice(0, 4) : [];
  s.chests = chests.map((c) => (c && typeof c === 'object' && isInt(c.ct) && c.ct >= 0 && c.ct <= 2 && isInt(c.n) && c.n >= 1 && c.n <= 3
    && Number.isFinite(c.luck) && c.luck > 0 && c.luck <= 4 && isInt(c.lvl) && c.lvl >= 1 && c.lvl <= MAXL
    && (c.ends === null || Number.isFinite(c.ends)) ? { id: String(c.id || '').slice(0, 20), ct: c.ct, n: c.n, luck: c.luck, lvl: c.lvl, ends: c.ends } : null));
  if (chests.some((c, i) => c && !s.chests[i])) fixes.push('coffres corrigés');
  const hg = s.hg && typeof s.hg === 'object' ? s.hg : {};
  s.hg = { p: Math.min(99, nonNeg(hg.p, 0)), g: Math.min(99, nonNeg(hg.g, 0)) };

  return { save: s, fixes, cryGained };
}

module.exports = { checkSave, CRY_PER_DAY };
