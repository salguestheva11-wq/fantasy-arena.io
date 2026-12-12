'use strict';
/*
 * Guildes : création, invitations, grades et permissions, chat, classements,
 * et guerre de guildes hebdomadaire (points gagnés en ligne, récompenses collectives).
 *
 * Grades : chef (tout), officier (inviter, exclure les membres, modifier la guilde), membre.
 * Les récompenses (or, cristaux) sont mises en attente sur le compte : le jeu les reçoit
 * à sa prochaine sauvegarde, comme les cristaux achetés.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const MAX_MEMBERS = 30;
const CHAT_KEEP = 100;
const RANKS = ['membre', 'officier', 'chef'];
const NAME_RE = /^[A-Za-z0-9À-ÿ' \-]{3,24}$/;
const TAG_RE = /^[A-Za-z0-9]{2,4}$/;
// Récompenses de fin de semaine pour chaque membre des 3 meilleures guildes.
const WEEK_REWARDS = [{ gold: 1500, cry: 50 }, { gold: 1000, cry: 30 }, { gold: 600, cry: 15 }];
// Insultes courantes masquées dans le chat et les noms (liste à compléter).
const BAD = ['connard', 'connasse', 'salope', 'pute', 'encule', 'enculé', 'nique', 'fdp', 'pd', 'batard', 'bâtard', 'nazi'];
const BAD_RE = new RegExp('\\b(' + BAD.join('|') + ')\\b', 'gi');
const clean = (t) => t.replace(BAD_RE, (w) => '*'.repeat(w.length));
const hasBad = (t) => { BAD_RE.lastIndex = 0; return BAD_RE.test(t); };

const weekOf = (t = Date.now()) => Math.floor((t / 864e5 + 3) / 7); // semaines du lundi au dimanche

module.exports = function createGuilds({ DATA, users, saveUsers, send, readBody, authUser, limited }) {
  const FILE = path.join(DATA, 'guilds.json');
  let db = { guilds: {}, week: weekOf(), history: [] };
  try { db = Object.assign(db, JSON.parse(fs.readFileSync(FILE, 'utf8'))); } catch {}
  let timer = null;
  function save() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const tmp = FILE + '.tmp';
      fs.writeFile(tmp, JSON.stringify(db), (err) => { if (!err) fs.rename(tmp, FILE, () => {}); });
    }, 400);
  }

  const keyOf = (u) => u.name.toLowerCase();
  const guildOf = (u) => (u && u.guild && db.guilds[u.guild]) || null;
  const rankOf = (g, k) => (g && g.members[k]) || null;
  const can = (g, k, need) => RANKS.indexOf(rankOf(g, k)) >= RANKS.indexOf(need);
  const power = (g) => Object.keys(g.members).reduce((s, k) => s + ((users[k] && users[k].rating) || 0), 0);
  const weekPts = (g) => (g.week === db.week ? g.pts || 0 : 0);
  const summary = (g) => ({ id: g.id, name: g.name, tag: g.tag, desc: g.desc, open: g.open, members: Object.keys(g.members).length, power: power(g), week: weekPts(g) });
  function note(u, text) { u.notes = (u.notes || []).concat(text).slice(-5); }
  function sys(g, m) { g.chat.push({ t: Date.now(), sys: true, m }); if (g.chat.length > CHAT_KEEP) g.chat.splice(0, g.chat.length - CHAT_KEEP); }

  /* Fin de semaine : récompenses des 3 meilleures guildes, puis remise à zéro des points. */
  function rollWeek() {
    const now = weekOf();
    if (now === db.week) return;
    const top = Object.values(db.guilds).filter((g) => g.week === db.week && g.pts > 0).sort((a, b) => b.pts - a.pts).slice(0, 3);
    top.forEach((g, i) => {
      const R = WEEK_REWARDS[i];
      for (const k of Object.keys(g.members)) {
        const u = users[k];
        if (!u) continue;
        u.pendingGold = (u.pendingGold || 0) + R.gold;
        u.pendingCry = (u.pendingCry || 0) + R.cry;
        note(u, `Guerre de guildes : ${g.name} termine ${i + 1}${i ? 'e' : 're'} de la semaine. +${R.gold} or et +${R.cry} cristaux !`);
      }
      sys(g, `🏆 Votre guilde termine ${i + 1}${i ? 'e' : 're'} de la semaine : chaque membre reçoit ${R.gold} or et ${R.cry} cristaux.`);
    });
    db.history = [{ week: db.week, top: top.map((g) => ({ name: g.name, tag: g.tag, pts: g.pts })) }, ...db.history].slice(0, 12);
    db.week = now;
    saveUsers(); save();
  }
  setInterval(rollWeek, 60 * 1000).unref();

  function removeMember(g, k) {
    delete g.members[k];
    if (users[k]) delete users[k].guild;
    if (!Object.keys(g.members).length) { delete db.guilds[g.id]; return; }
    if (!Object.values(g.members).includes('chef')) {
      // Le chef part : l'officier (ou le membre) le plus ancien prend la tête.
      const next = Object.keys(g.members).sort((a, b) => RANKS.indexOf(g.members[b]) - RANKS.indexOf(g.members[a]) || (g.joined[a] || 0) - (g.joined[b] || 0))[0];
      g.members[next] = 'chef';
      sys(g, `${users[next] ? users[next].name : next} devient chef de la guilde.`);
    }
  }
  function addMember(g, u, rank = 'membre') {
    const k = keyOf(u);
    g.members[k] = rank; g.joined[k] = Date.now(); u.guild = g.id;
    g.invites = g.invites.filter((x) => x !== k);
  }

  /* Points de guerre : appelé à la fin de chaque partie en ligne. */
  function matchPoints(userKey, kills, place) {
    rollWeek();
    const u = users[userKey], g = guildOf(u);
    if (!g) return;
    if (g.week !== db.week) { g.week = db.week; g.pts = 0; }
    const pts = 1 + Math.min(+kills || 0, 20) + ([5, 3, 1, 0][place] || 0);
    g.pts += pts; g.total = (g.total || 0) + pts;
    save();
  }

  /* Suppression de compte : quitter sa guilde et les invitations. */
  function forget(u) {
    const k = keyOf(u), g = guildOf(u);
    if (g) { sys(g, `${u.name} a quitté la guilde.`); removeMember(g, k); }
    for (const x of Object.values(db.guilds)) x.invites = x.invites.filter((i) => i !== k);
    save();
  }

  async function handle(url, req, res, ip) {
    const p = url.pathname;
    if (!p.startsWith('/api/guild')) return false;
    rollWeek();

    if (p === '/api/guilds/top' && req.method === 'GET') {
      const all = Object.values(db.guilds).map(summary);
      return send(res, 200, {
        week: [...all].filter((g) => g.week > 0).sort((a, b) => b.week - a.week).slice(0, 20),
        power: [...all].sort((a, b) => b.power - a.power).slice(0, 20),
        last: db.history[0] || null,
        rewards: WEEK_REWARDS,
        endsAt: (db.week + 1) * 7 * 864e5 - 3 * 864e5,
      }), true;
    }

    const u = authUser(req);
    if (!u) return send(res, 401, { error: 'Connecte-toi à ton compte pour utiliser les guildes' }), true;
    const k = keyOf(u);
    let g = guildOf(u);

    if (p === '/api/guilds' && req.method === 'GET') {
      const q = (url.searchParams.get('q') || '').toLowerCase().slice(0, 24);
      const list = Object.values(db.guilds).filter((x) => !q || x.name.toLowerCase().includes(q) || x.tag.toLowerCase() === q)
        .map(summary).sort((a, b) => b.power - a.power).slice(0, 30);
      return send(res, 200, { guilds: list }), true;
    }

    if (p === '/api/guild' && req.method === 'GET') {
      const invites = Object.values(db.guilds).filter((x) => x.invites.includes(k)).map(summary);
      const notes = u.notes || []; if (notes.length) { delete u.notes; saveUsers(); }
      if (!g) return send(res, 200, { guild: null, invites, notes }), true;
      const members = Object.keys(g.members).map((m) => ({ name: users[m] ? users[m].name : m, rank: g.members[m], rating: users[m] ? users[m].rating : 0 }))
        .sort((a, b) => RANKS.indexOf(b.rank) - RANKS.indexOf(a.rank) || b.rating - a.rating);
      const pending = g.invites.map((i) => (users[i] ? users[i].name : i));
      return send(res, 200, { guild: { ...summary(g), members, pending, me: g.members[k] }, invites, notes }), true;
    }

    if (req.method !== 'POST' && !(p === '/api/guild/chat' && req.method === 'GET')) return send(res, 405, { error: 'Méthode non permise' }), true;
    if (limited('g:' + ip, 90)) return send(res, 429, { error: 'Trop de requêtes, réessaie dans une minute' }), true;

    if (p === '/api/guild/chat') {
      if (!g) return send(res, 403, { error: 'Tu n\'es dans aucune guilde' }), true;
      if (req.method === 'GET') {
        const since = +url.searchParams.get('since') || 0;
        return send(res, 200, { msgs: g.chat.filter((m) => m.t > since) }), true;
      }
      const { m } = await readBody(req, 2000);
      const text = typeof m === 'string' ? m.replace(/\s+/g, ' ').trim().slice(0, 200) : '';
      if (!text) return send(res, 400, { error: 'Message vide' }), true;
      if (limited('chat:' + k, 15)) return send(res, 429, { error: 'Tu écris trop vite' }), true;
      const msg = { t: Date.now(), u: u.name, r: g.members[k], m: clean(text) };
      g.chat.push(msg); if (g.chat.length > CHAT_KEEP) g.chat.splice(0, g.chat.length - CHAT_KEEP);
      save();
      return send(res, 200, { ok: true, msg }), true;
    }

    const body = await readBody(req, 5000);

    if (p === '/api/guild/create') {
      if (g) return send(res, 409, { error: 'Quitte d\'abord ta guilde actuelle' }), true;
      const name = String(body.name || '').trim().replace(/\s+/g, ' '), tag = String(body.tag || '').trim().toUpperCase();
      if (!NAME_RE.test(name) || hasBad(name)) return send(res, 400, { error: 'Nom de 3 à 24 caractères (lettres, chiffres, espaces)' }), true;
      if (!TAG_RE.test(tag) || hasBad(tag)) return send(res, 400, { error: 'Tag de 2 à 4 lettres ou chiffres' }), true;
      if (Object.values(db.guilds).some((x) => x.name.toLowerCase() === name.toLowerCase() || x.tag === tag)) return send(res, 409, { error: 'Ce nom ou ce tag est déjà pris' }), true;
      const id = crypto.randomBytes(6).toString('hex');
      g = db.guilds[id] = { id, name, tag, desc: clean(String(body.desc || '').slice(0, 160)), open: body.open !== false, members: {}, joined: {}, invites: [], chat: [], created: Date.now(), week: db.week, pts: 0, total: 0 };
      for (const x of Object.values(db.guilds)) x.invites = x.invites.filter((i) => i !== k);
      addMember(g, u, 'chef');
      sys(g, `${u.name} a fondé la guilde ${name} [${tag}].`);
      saveUsers(); save();
      return send(res, 200, { ok: true }), true;
    }

    if (p === '/api/guild/join') {
      if (g) return send(res, 409, { error: 'Quitte d\'abord ta guilde actuelle' }), true;
      const t = db.guilds[body.id];
      if (!t) return send(res, 404, { error: 'Guilde introuvable' }), true;
      if (!t.open && !t.invites.includes(k)) return send(res, 403, { error: 'Cette guilde est sur invitation' }), true;
      if (Object.keys(t.members).length >= MAX_MEMBERS) return send(res, 409, { error: `Guilde complète (${MAX_MEMBERS} membres)` }), true;
      addMember(t, u);
      for (const x of Object.values(db.guilds)) x.invites = x.invites.filter((i) => i !== k);
      sys(t, `${u.name} a rejoint la guilde.`);
      saveUsers(); save();
      return send(res, 200, { ok: true }), true;
    }

    if (p === '/api/guild/decline') {
      const t = db.guilds[body.id];
      if (t) { t.invites = t.invites.filter((i) => i !== k); save(); }
      return send(res, 200, { ok: true }), true;
    }

    if (!g) return send(res, 403, { error: 'Tu n\'es dans aucune guilde' }), true;

    if (p === '/api/guild/leave') {
      sys(g, `${u.name} a quitté la guilde.`);
      removeMember(g, k); saveUsers(); save();
      return send(res, 200, { ok: true }), true;
    }

    if (p === '/api/guild/invite') {
      if (!can(g, k, 'officier')) return send(res, 403, { error: 'Réservé aux officiers et au chef' }), true;
      const tk = String(body.name || '').trim().toLowerCase(), t = users[tk];
      if (!t) return send(res, 404, { error: 'Aucun joueur avec ce pseudo' }), true;
      if (t.guild) return send(res, 409, { error: 'Ce joueur est déjà dans une guilde' }), true;
      if (!g.invites.includes(tk)) g.invites.push(tk);
      g.invites = g.invites.slice(-50);
      note(t, `${u.name} t'invite dans la guilde ${g.name} [${g.tag}]. Ouvre l'onglet Guilde pour répondre.`);
      sys(g, `${u.name} a invité ${t.name}.`);
      saveUsers(); save();
      return send(res, 200, { ok: true }), true;
    }

    if (p === '/api/guild/kick' || p === '/api/guild/rank') {
      const tk = String(body.name || '').trim().toLowerCase();
      if (!g.members[tk] || tk === k) return send(res, 404, { error: 'Membre introuvable' }), true;
      if (p === '/api/guild/kick') {
        const ok = g.members[k] === 'chef' || (g.members[k] === 'officier' && g.members[tk] === 'membre');
        if (!ok) return send(res, 403, { error: 'Tu ne peux pas exclure ce joueur' }), true;
        const nm = users[tk] ? users[tk].name : tk;
        removeMember(g, tk);
        if (users[tk]) note(users[tk], `Tu as été exclu de la guilde ${g.name}.`);
        sys(g, `${nm} a été exclu par ${u.name}.`);
        saveUsers(); save();
        return send(res, 200, { ok: true }), true;
      }
      if (g.members[k] !== 'chef') return send(res, 403, { error: 'Réservé au chef' }), true;
      const r = body.rank;
      if (!RANKS.includes(r)) return send(res, 400, { error: 'Grade inconnu' }), true;
      const nm = users[tk] ? users[tk].name : tk;
      if (r === 'chef') { g.members[k] = 'officier'; g.members[tk] = 'chef'; sys(g, `${u.name} confie la guilde à ${nm}.`); }
      else { g.members[tk] = r; sys(g, `${nm} est maintenant ${r}.`); }
      save();
      return send(res, 200, { ok: true }), true;
    }

    if (p === '/api/guild/edit') {
      if (!can(g, k, 'officier')) return send(res, 403, { error: 'Réservé aux officiers et au chef' }), true;
      if (typeof body.desc === 'string') g.desc = clean(body.desc.slice(0, 160));
      if (typeof body.open === 'boolean') g.open = body.open;
      save();
      return send(res, 200, { ok: true }), true;
    }

    if (p === '/api/guild/disband') {
      if (g.members[k] !== 'chef') return send(res, 403, { error: 'Réservé au chef' }), true;
      for (const m of Object.keys(g.members)) if (users[m]) { delete users[m].guild; if (m !== k) note(users[m], `La guilde ${g.name} a été dissoute.`); }
      delete db.guilds[g.id];
      saveUsers(); save();
      return send(res, 200, { ok: true }), true;
    }

    return send(res, 404, { error: 'Introuvable' }), true;
  }

  return { handle, matchPoints, forget, tagOf: (key) => { const g = guildOf(users[key]); return g ? g.tag : null; } };
};
