'use strict';
/*
 * Fantasy Arena.io : serveur de jeu (prototype)
 * - Node.js 18 ou plus, aucune dépendance à installer.
 * - API HTTP : comptes, sauvegarde en ligne, classement, statistiques.
 * - WebSocket /ws : file d'attente, parties de 4 joueurs, simulation autoritaire à 20 images/s.
 * Lancer :  node server.js      (variables : PORT, DATA_DIR, ADMIN_KEY, ALLOWED_ORIGIN)
 */
const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const PORT = +process.env.PORT || 8787;
const DATA = process.env.DATA_DIR || path.join(__dirname, 'data');
const ADMIN_KEY = process.env.ADMIN_KEY || '';
const ORIGIN = process.env.ALLOWED_ORIGIN || '*';
// Le site web + l'application mobile (Capacitor : https://localhost sur Android, capacitor://localhost sur iOS).
const ORIGINS = ORIGIN === '*' ? null : [...new Set([...ORIGIN.split(',').map((o) => o.trim()).filter(Boolean), 'https://localhost', 'capacitor://localhost'])];
const WEB_ORIGIN = ORIGIN === '*' ? '*' : ORIGINS[0];
// Cristaux gratuits de démonstration : refusés sauf si DEMO_PURCHASES=1 (tests uniquement).
const DEMO_PURCHASES = process.env.DEMO_PURCHASES === '1';
// Paiements Stripe : actifs dès que les deux clés sont renseignées sur l'hébergeur.
const STRIPE_KEY = (process.env.STRIPE_SECRET_KEY || '').trim();
const STRIPE_WHSEC = (process.env.STRIPE_WEBHOOK_SECRET || '').trim();
if (STRIPE_KEY && !/^(sk|rk)_(test|live)_/.test(STRIPE_KEY)) console.error('[stripe] STRIPE_SECRET_KEY doit commencer par sk_test_ ou sk_live_ (pas pk_ : c\'est la clé publiable)');
if (STRIPE_WHSEC && !STRIPE_WHSEC.startsWith('whsec_')) console.error('[stripe] STRIPE_WEBHOOK_SECRET doit commencer par whsec_');
const PAY_ON = !!(STRIPE_KEY && STRIPE_WHSEC);
// Packs vendus : prix en centimes d'euro. À garder identiques à PACKS dans index.html.
const PACKS = [{ c: 100, eur: 99 }, { c: 550, eur: 499 }, { c: 1200, eur: 999 }, { c: 2500, eur: 1999 }];
const { checkSave, CRY_PER_DAY } = require('./anticheat');
fs.mkdirSync(DATA, { recursive: true });

/* ---------------- stockage (fichiers JSON : à remplacer par une base de données en production) ---------------- */
const USERS_F = path.join(DATA, 'users.json');
const EVENTS_F = path.join(DATA, 'events.jsonl');
let users = {};
try { users = JSON.parse(fs.readFileSync(USERS_F, 'utf8')); } catch { users = {}; }
const tokens = new Map();
for (const k in users) if (users[k].token) tokens.set(users[k].token, k);
let saveTimer = null;
function saveUsers() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const tmp = USERS_F + '.tmp';
    fs.writeFile(tmp, JSON.stringify(users), (err) => { if (!err) fs.rename(tmp, USERS_F, () => {}); });
  }, 400);
}
const hashPass = (p, salt) => crypto.scryptSync(p, salt, 32).toString('hex');

/* ---------------- HTTP ---------------- */
function send(res, code, obj) {
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': !ORIGINS ? '*' : (ORIGINS.includes(res.req && res.req.headers.origin) ? res.req.headers.origin : ORIGINS[0]),
    Vary: 'Origin',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  });
  res.end(code === 204 ? '' : JSON.stringify(obj));
}
function readBody(req, max = 300000) {
  return new Promise((ok, ko) => {
    let d = '';
    req.on('data', (c) => { d += c; if (d.length > max) { ko(new Error('trop gros')); req.destroy(); } });
    req.on('end', () => { try { ok(d ? JSON.parse(d) : {}); } catch (e) { ko(e); } });
    req.on('error', ko);
  });
}
function authUser(req) {
  const h = req.headers.authorization || '';
  const k = tokens.get(h.startsWith('Bearer ') ? h.slice(7) : '');
  return k ? users[k] : null;
}
const NAME_RE = /^[A-Za-z0-9_\-À-ÿ]{3,16}$/;
const hits = new Map();
function limited(ip, max) {
  const now = Date.now(), h = hits.get(ip) || { t: now, c: 0 };
  if (now - h.t > 60000) { h.t = now; h.c = 0; }
  h.c++; hits.set(ip, h); return h.c > max;
}

const guilds = require('./guilds')({ DATA, users, saveUsers: () => saveUsers(), send, readBody: (r, m) => readBody(r, m), authUser, limited });

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204, {});
  const url = new URL(req.url, 'http://local');
  const ip = req.socket.remoteAddress || '?';
  try {
    if (url.pathname === '/health') return send(res, 200, { ok: true, rooms: rooms.size, queue: queue.length, pay: PAY_ON });

    if (url.pathname === '/api/stripe/webhook' && req.method === 'POST') return stripeWebhook(req, res);

    if (url.pathname.startsWith('/api/guild') && await guilds.handle(url, req, res, ip)) return;

    if (url.pathname === '/api/checkout' && req.method === 'POST') {
      if (!PAY_ON) return send(res, 503, { error: 'Paiements pas encore ouverts' });
      if (limited(ip, 20)) return send(res, 429, { error: 'Trop de tentatives, réessaie dans une minute' });
      const u = authUser(req);
      if (!u) return send(res, 401, { error: 'Connecte-toi à ton compte pour acheter' });
      const { pack, back } = await readBody(req);
      const P = PACKS[pack];
      if (!P) return send(res, 400, { error: 'Pack inconnu' });
      const ret = typeof back === 'string' && (WEB_ORIGIN === '*' || back.startsWith(WEB_ORIGIN + '/')) ? back.split('?')[0].split('#')[0] : null;
      if (!ret) return send(res, 400, { error: 'Adresse de retour invalide' });
      const form = new URLSearchParams({
        mode: 'payment',
        'line_items[0][quantity]': '1',
        'line_items[0][price_data][currency]': 'eur',
        'line_items[0][price_data][unit_amount]': String(P.eur),
        'line_items[0][price_data][product_data][name]': `${P.c} cristaux · Fantasy Arena`,
        // Catégorie fiscale Stripe Tax : « Video Games - downloaded - non subscription - with permanent rights ».
        // À faire confirmer par ton comptable ; modifiable avec la variable STRIPE_TAX_CODE.
        'line_items[0][price_data][product_data][tax_code]': process.env.STRIPE_TAX_CODE || 'txcd_10201000',
        client_reference_id: u.name.toLowerCase(),
        'metadata[user]': u.name.toLowerCase(),
        'metadata[pack]': String(pack),
        success_url: ret + '?paid=1',
        cancel_url: ret + '?paid=0',
      });
      try {
        const r = await fetch('https://api.stripe.com/v1/checkout/sessions', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + STRIPE_KEY, 'Content-Type': 'application/x-www-form-urlencoded' },
          body: form,
        });
        const d = await r.json();
        if (!r.ok || !d.url) {
          const why = (d && d.error && d.error.message) || ('HTTP ' + r.status);
          console.error('[stripe] création du paiement refusée :', why);
          return send(res, 502, { error: 'Paiement indisponible (Stripe : ' + why.slice(0, 160) + ')' });
        }
        return send(res, 200, { url: d.url });
      } catch (e) {
        console.error('[stripe] Stripe injoignable :', e && e.message);
        return send(res, 502, { error: 'Paiement indisponible (Stripe injoignable)' });
      }
    }

    if (url.pathname === '/api/register' && req.method === 'POST') {
      if (limited(ip, 20)) return send(res, 429, { error: 'Trop de tentatives, réessaie dans une minute' });
      const { name, pass } = await readBody(req);
      if (!NAME_RE.test(name || '') || typeof pass !== 'string' || pass.length < 6)
        return send(res, 400, { error: 'Pseudo de 3 à 16 caractères, mot de passe de 6 caractères minimum' });
      const k = name.toLowerCase();
      if (users[k]) return send(res, 409, { error: 'Ce pseudo est déjà pris' });
      const salt = crypto.randomBytes(16).toString('hex'), token = crypto.randomBytes(24).toString('hex');
      users[k] = { name, salt, hash: hashPass(pass, salt), token, save: null, saveTs: 0, rating: 1000, created: Date.now() };
      tokens.set(token, k); saveUsers();
      return send(res, 200, { token, name, rating: 1000 });
    }

    if (url.pathname === '/api/login' && req.method === 'POST') {
      if (limited(ip, 20)) return send(res, 429, { error: 'Trop de tentatives, réessaie dans une minute' });
      const { name, pass } = await readBody(req);
      const k = String(name || '').toLowerCase(), u = users[k];
      const ok = u && typeof pass === 'string' &&
        crypto.timingSafeEqual(Buffer.from(hashPass(pass, u.salt), 'hex'), Buffer.from(u.hash, 'hex'));
      if (!ok) return send(res, 401, { error: 'Pseudo ou mot de passe incorrect' });
      if (u.token) tokens.delete(u.token);
      u.token = crypto.randomBytes(24).toString('hex'); tokens.set(u.token, k); saveUsers();
      return send(res, 200, { token: u.token, name: u.name, save: u.save, saveTs: u.saveTs, rating: u.rating });
    }

    if (url.pathname === '/api/save') {
      const u = authUser(req);
      if (!u) return send(res, 401, { error: 'Non connecté' });
      if (req.method === 'GET') return send(res, 200, { save: u.save, saveTs: u.saveTs, rating: u.rating });
      if (req.method === 'PUT') {
        const { save, ts } = await readBody(req);
        if (!save || typeof save !== 'object' || Array.isArray(save)) return send(res, 400, { error: 'Sauvegarde invalide' });
        if (limited('save:' + u.name, 60)) return send(res, 429, { error: 'Trop de sauvegardes, réessaie dans une minute' });
        const now = Date.now(), day = Math.floor(now / 864e5);
        if (!u.cryDay || u.cryDay.d !== day) u.cryDay = { d: day, n: 0 };
        const minutes = u.syncAt ? (now - u.syncAt) / 60000 : 0;
        // Cristaux achetés (Stripe) en attente : ajoutés une seule fois, avant le contrôle.
        // Récompenses de guilde en attente (or) : même principe.
        const extraCry = u.pendingCry || 0, extraGold = u.pendingGold || 0;
        if (extraCry) save.cry = (+save.cry || 0) + extraCry;
        if (extraGold) save.gold = (+save.gold || 0) + extraGold;
        const r = checkSave(save, u.save, minutes, { demoPurchases: DEMO_PURCHASES, cryLeft: CRY_PER_DAY - u.cryDay.n, extraCry, extraGold });
        u.pendingCry = 0; u.pendingGold = 0;
        const credited = extraCry > 0 || extraGold > 0;
        u.cryDay.n += DEMO_PURCHASES ? 0 : r.cryGained;
        if (credited && !r.fixes.length) { u.save = r.save; u.syncAt = now; u.saveTs = now; saveUsers(); return send(res, 200, { ok: true, corrected: true, fixes: [], gold: extraGold, cry: extraCry, save: r.save, saveTs: now }); }
        u.save = r.save; u.syncAt = now;
        if (r.fixes.length) {
          u.flags = (u.flags || 0) + 1;
          u.saveTs = now;
          fs.appendFile(path.join(DATA, 'anticheat.log'), JSON.stringify({ t: now, user: u.name, fixes: r.fixes }) + '\n', () => {});
          saveUsers();
          return send(res, 200, { ok: true, corrected: true, fixes: r.fixes, save: r.save, saveTs: now });
        }
        u.saveTs = +ts || now; saveUsers();
        return send(res, 200, { ok: true });
      }
    }

    if (url.pathname === '/api/account/delete' && req.method === 'POST') {
      if (limited(ip, 20)) return send(res, 429, { error: 'Trop de tentatives, réessaie dans une minute' });
      const u = authUser(req);
      if (!u) return send(res, 401, { error: 'Non connecté' });
      const { pass } = await readBody(req);
      const ok = typeof pass === 'string' &&
        crypto.timingSafeEqual(Buffer.from(hashPass(pass, u.salt), 'hex'), Buffer.from(u.hash, 'hex'));
      if (!ok) return send(res, 403, { error: 'Mot de passe incorrect' });
      deleteAccount(u);
      return send(res, 200, { ok: true });
    }

    if (url.pathname === '/api/leaderboard')
      return send(res, 200, { top: Object.values(users).sort((a, b) => b.rating - a.rating).slice(0, 20).map((u) => ({ name: u.name, rating: u.rating, tag: guilds.tagOf(u.name.toLowerCase()) })) });

    if (url.pathname === '/api/events' && req.method === 'POST') {
      if (limited(ip, 120)) return send(res, 429, { error: 'Trop de requêtes' });
      const arr = await readBody(req, 100000);
      if (Array.isArray(arr)) {
        const lines = arr.slice(0, 200).filter((e) => e && typeof e.ev === 'string')
          .map((e) => JSON.stringify({ uid: String(e.uid).slice(0, 40), ev: e.ev.slice(0, 40), d: e.d && typeof e.d === 'object' ? e.d : {}, t: +e.t || Date.now() }));
        if (lines.length) fs.appendFile(EVENTS_F, lines.join('\n') + '\n', () => {});
      }
      return send(res, 200, { ok: true });
    }

    if (url.pathname === '/api/stats') {
      if (!ADMIN_KEY || url.searchParams.get('key') !== ADMIN_KEY) return send(res, 403, { error: 'Clé admin requise' });
      return send(res, 200, computeStats());
    }

    if (url.pathname === '/api/purchase/verify')
      return send(res, 501, { error: 'À brancher pour les applications mobiles : vérification des reçus App Store et Google Play' });

    return send(res, 404, { error: 'Introuvable' });
  } catch (e) {
    return send(res, 400, { error: 'Requête invalide' });
  }
});

/* ---------------- Stripe ---------------- */
function readRaw(req, max = 200000) {
  return new Promise((ok, ko) => {
    const parts = []; let n = 0;
    req.on('data', (c) => { n += c.length; if (n > max) { ko(new Error('trop gros')); req.destroy(); } else parts.push(c); });
    req.on('end', () => ok(Buffer.concat(parts).toString('utf8')));
    req.on('error', ko);
  });
}
function stripeSigOk(raw, header) {
  const parts = Object.fromEntries(String(header || '').split(',').map((kv) => kv.split('=')).filter((a) => a.length === 2 && a[0] !== 'v1'));
  const sigs = String(header || '').split(',').filter((kv) => kv.startsWith('v1=')).map((kv) => kv.slice(3));
  const t = +parts.t;
  if (!t || !sigs.length || Math.abs(Date.now() / 1000 - t) > 300) return false;
  const expected = crypto.createHmac('sha256', STRIPE_WHSEC).update(`${t}.${raw}`).digest('hex');
  return sigs.some((s) => s.length === expected.length && crypto.timingSafeEqual(Buffer.from(s), Buffer.from(expected)));
}
async function stripeWebhook(req, res) {
  if (!PAY_ON) return send(res, 503, { error: 'Paiements pas encore ouverts' });
  let raw; try { raw = await readRaw(req); } catch { return send(res, 400, { error: 'Requête invalide' }); }
  if (!stripeSigOk(raw, req.headers['stripe-signature'])) {
    console.error('[stripe] webhook refusé : signature invalide (vérifie STRIPE_WEBHOOK_SECRET = le whsec_ de CE webhook)');
    return send(res, 400, { error: 'Signature invalide' });
  }
  let ev; try { ev = JSON.parse(raw); } catch { return send(res, 400, { error: 'Requête invalide' }); }
  if (ev.type === 'checkout.session.completed' || ev.type === 'checkout.session.async_payment_succeeded') {
    const s = ev.data && ev.data.object;
    if (s && s.payment_status === 'paid') {
      const u = users[(s.metadata && s.metadata.user) || s.client_reference_id];
      const P = PACKS[+(s.metadata && s.metadata.pack)];
      // Montant hors taxes : Stripe Tax peut ajouter la TVA au total payé.
      const paidOk = P && (s.amount_subtotal === P.eur || s.amount_total === P.eur || (s.amount_subtotal == null && s.amount_total >= P.eur));
      if (!u || !paidOk) console.error('[stripe] paiement non crédité :', JSON.stringify({ session: s.id, user: s.metadata && s.metadata.user, pack: s.metadata && s.metadata.pack, subtotal: s.amount_subtotal, total: s.amount_total, compte: !!u }));
      else if ((u.credits || []).some((c) => c.id === s.id)) console.log('[stripe] paiement déjà crédité :', s.id);
      if (u && paidOk && !(u.credits || []).some((c) => c.id === s.id)) {
        console.log('[stripe] crédit de', P.c, 'cristaux pour', u.name, '(' + s.id + ')');
        u.credits = u.credits || [];
        u.credits.push({ id: s.id, c: P.c, eur: P.eur, t: Date.now() });
        u.pendingCry = (u.pendingCry || 0) + P.c;
        saveUsers();
        const uid = u.save && u.save.uid;
        fs.appendFile(EVENTS_F, JSON.stringify({ uid: String(uid || u.name), ev: 'purchase', d: { type: 'stripe', pack: +s.metadata.pack, eur: P.eur }, t: Date.now() }) + '\n', () => {});
      }
    }
  }
  return send(res, 200, { received: true });
}

/* Suppression de compte (RGPD) : compte, sauvegarde, classement et statistiques liées à l'appareil. */
function deleteAccount(u) {
  const k = u.name.toLowerCase(), uid = u.save && u.save.uid;
  guilds.forget(u);
  if (u.token) tokens.delete(u.token);
  delete users[k];
  saveUsers();
  if (typeof uid === 'string' && uid) {
    fs.readFile(EVENTS_F, 'utf8', (err, txt) => {
      if (err) return;
      const keep = txt.split('\n').filter((l) => l && !l.includes('"uid":' + JSON.stringify(uid)));
      const tmp = EVENTS_F + '.tmp';
      fs.writeFile(tmp, keep.length ? keep.join('\n') + '\n' : '', (e) => { if (!e) fs.rename(tmp, EVENTS_F, () => {}); });
    });
  }
}

function computeStats() {
  let lines = [];
  try { lines = fs.readFileSync(EVENTS_F, 'utf8').split('\n').filter(Boolean); } catch { lines = []; }
  const days = new Map(), cls = {}, uids = new Set(), tStart = new Set(), tDone = new Set();
  let matches = 0, ads = 0, purchases = 0, revenue = 0;
  for (const l of lines) {
    let e; try { e = JSON.parse(l); } catch { continue; }
    uids.add(e.uid);
    const day = Math.floor(e.t / 864e5);
    if (!days.has(e.uid)) days.set(e.uid, new Set());
    days.get(e.uid).add(day);
    if (e.ev === 'match_end') { matches++; const c = e.d.cls || '?'; cls[c] = cls[c] || { m: 0, w: 0 }; cls[c].m++; if (e.d.win) cls[c].w++; }
    if (e.ev === 'ad' && e.d.ok) ads++;
    if (e.ev === 'purchase') { purchases++; if (e.d && e.d.type === 'stripe') revenue += +e.d.eur || 0; }
    if (e.ev === 'tuto_start') tStart.add(e.uid);
    if (e.ev === 'tuto_done') tDone.add(e.uid);
  }
  const today = Math.floor(Date.now() / 864e5);
  let e1 = 0, r1 = 0, e7 = 0, r7 = 0;
  for (const ds of days.values()) {
    const first = Math.min(...ds);
    if (first + 1 <= today) { e1++; if (ds.has(first + 1)) r1++; }
    if (first + 7 <= today) { e7++; if (ds.has(first + 7)) r7++; }
  }
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  return {
    users: uids.size, d1: pct(r1, e1), d7: pct(r7, e7), matches, ads, purchases,
    revenue: Math.round(revenue) / 100, accounts: Object.keys(users).length, flagged: Object.values(users).filter((u) => u.flags).length,
    tutoDone: pct(tDone.size, tStart.size),
    classWin: Object.fromEntries(Object.entries(cls).map(([c, v]) => [c, pct(v.w, v.m)])),
  };
}

/* ---------------- WebSocket (implémentation minimale, sans dépendance) ---------------- */
const clients = new Set();
class Client {
  constructor(sock) {
    this.sock = sock; this.buf = Buffer.alloc(0); this.alive = true; this.room = null; this.last = Date.now();
    clients.add(this);
    sock.on('data', (d) => this.onData(d));
    sock.on('close', () => this.gone());
    sock.on('error', () => this.gone());
  }
  send(obj) {
    if (!this.alive) return;
    const p = Buffer.from(JSON.stringify(obj));
    let h;
    if (p.length < 126) h = Buffer.from([0x81, p.length]);
    else if (p.length < 65536) { h = Buffer.alloc(4); h[0] = 0x81; h[1] = 126; h.writeUInt16BE(p.length, 2); }
    else { h = Buffer.alloc(10); h[0] = 0x81; h[1] = 127; h.writeBigUInt64BE(BigInt(p.length), 2); }
    try { this.sock.write(Buffer.concat([h, p])); } catch { this.gone(); }
  }
  onData(d) {
    this.buf = Buffer.concat([this.buf, d]);
    if (this.buf.length > 1e6) return this.close();
    while (this.buf.length >= 2) {
      const op = this.buf[0] & 15, masked = this.buf[1] & 128;
      let len = this.buf[1] & 127, off = 2;
      if (len === 126) { if (this.buf.length < 4) return; len = this.buf.readUInt16BE(2); off = 4; }
      else if (len === 127) { if (this.buf.length < 10) return; len = Number(this.buf.readBigUInt64BE(2)); off = 10; }
      if (len > 65536) return this.close();
      const mo = masked ? 4 : 0;
      if (this.buf.length < off + mo + len) return;
      let pl = Buffer.from(this.buf.subarray(off + mo, off + mo + len));
      if (masked) { const m = this.buf.subarray(off, off + 4); for (let i = 0; i < pl.length; i++) pl[i] ^= m[i & 3]; }
      this.buf = this.buf.subarray(off + mo + len);
      if (op === 8) return this.close();
      if (op === 9) { try { this.sock.write(Buffer.concat([Buffer.from([0x8a, pl.length]), pl])); } catch {} continue; }
      if (op === 1) {
        let msg; try { msg = JSON.parse(pl.toString('utf8')); } catch { continue; }
        this.last = Date.now(); onMessage(this, msg);
      }
    }
  }
  close() { if (!this.alive) return; try { this.sock.write(Buffer.from([0x88, 0])); this.sock.end(); } catch {} this.gone(); }
  gone() { if (!this.alive) return; this.alive = false; clients.delete(this); leave(this); }
}
server.on('upgrade', (req, sock) => {
  const url = new URL(req.url, 'http://local');
  const key = req.headers['sec-websocket-key'];
  if (url.pathname !== '/ws' || !key) return sock.destroy();
  const accept = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
  sock.setNoDelay(true);
  new Client(sock);
});

/* ---------------- file d'attente et parties ---------------- */
const queue = [], rooms = new Set();
let roomN = 0;
const CL = {
  guerrier: { hp: 260, en: 100, sp: 7.2, dodge: 3.5, atk: 0.55, s1: [6, 30], s2: [8, 35] },
  mage: { hp: 170, en: 120, sp: 6.6, dodge: 3.5, atk: 0.48, s1: [7, 40], s2: [9, 35] },
  archer: { hp: 185, en: 110, sp: 7.6, dodge: 2.6, atk: 0.5, s1: [6, 30], s2: [8, 30] },
  // Personnages à acheter (mêmes valeurs que js/combat.js) : réservés aux comptes qui les possèdent.
  assassin: { hp: 205, en: 100, sp: 8.6, dodge: 2.2, atk: 0.36, s1: [7, 30], s2: [7, 30] },
  ronin: { hp: 295, en: 100, sp: 7.4, dodge: 3.2, atk: 0.5, s1: [7, 35], s2: [9, 30] },
  necro: { hp: 220, en: 120, sp: 6.8, dodge: 3.5, atk: 0.52, s1: [9, 40], s2: [9, 35] },
};
const CARTES = require('./cartes');
const MELEE = ['guerrier', 'assassin', 'ronin'];
const BOTN = ['Ryu', 'Mei', 'Kaito', 'Lin', 'Hana', 'Sora', 'Jin', 'Yuki'];
const R = 22, KILLS = 5, MATCH = +process.env.MATCH_SECONDS || 120, TICK = 50, PLAYERS = 4, WAIT_MS = +process.env.WAIT_MS || 8000;
// Zone finale : se resserre entre 62 s et 18 s avant la fin, jusqu'à un rayon de 5 (mêmes valeurs que js/combat.js).
const ZONE_T0 = 62, ZONE_T1 = 18, ZONE_MIN = 5;
// 3 vies par joueur, 4 soins qui réapparaissent (mêmes valeurs que js/combat.js).
const LIVES = 3, HEAL_REGEN = 12, HEAL_PCT = 0.4, HEAL_R = 1.2;
const HEAL_POS = [0, 1, 2, 3].map((i) => ({ x: Math.cos((i * Math.PI) / 2) * 7, z: Math.sin((i * Math.PI) / 2) * 7 }));
const rankCmp = (a, b) => (a.out !== b.out ? (a.out ? 1 : -1) : a.out ? b.outAt - a.outAt : b.lives - a.lives || b.kills - a.kills || a.deaths - b.deaths);
const norm = (x, z) => { const l = Math.hypot(x, z) || 1; return { x: x / l, z: z / l }; };
const clean = (s) => String(s || '').replace(/[<>&"']/g, '').slice(0, 16) || 'Joueur';

function onMessage(c, m) {
  if (m.t === 'join') {
    if (c.room || queue.includes(c)) return;
    c.cls = CL[m.cls] ? m.cls : 'guerrier';
    c.tro = Math.max(0, Math.min(100000, Math.floor(+m.tro) || 0));
    c.maps = Math.max(1, Math.min(CARTES.ORDER.length, Math.floor(+m.maps) || 4));
    const L = m.look && typeof m.look === 'object' ? m.look : {};
    const word = (v) => (/^[a-z]{2,12}$/.test(String(v || '')) ? String(v) : null);
    c.look = { tier: Math.max(0, Math.min(4, Math.floor(+L.tier) || 0)), spec: word(L.spec), skinId: word(L.skinId), wing: /^wing_[a-z]{2,12}$/.test(String(L.wing || '')) ? String(L.wing) : null }; // apparence uniquement (ailes comprises)
    const k = tokens.get(String(m.token || ''));
    c.user = k || null;
    // Personnage payant : seulement si le compte l'a débloqué (sauvegarde contrôlée par l'anti-triche).
    if (CARTES.PAID[c.cls] && c.cls !== CARTES.GIFT.cls && !(k && users[k].save && Array.isArray(users[k].save.chars) && users[k].save.chars.includes(c.cls))) c.cls = 'guerrier';
    if (k && users[k].save && Number.isFinite(users[k].save.troBest)) c.tro = Math.min(c.tro, users[k].save.troBest);
    c.name = k ? users[k].name : clean(m.name);
    c.qt = Date.now();
    queue.push(c);
    while (queue.length >= PLAYERS) new Room(queue.splice(0, PLAYERS));
    for (const q of queue) q.send({ t: 'wait', n: queue.length });
  } else if (m.t === 'in') { if (c.room) c.room.input(c, m); }
  else if (m.t === 'leave') leave(c);
}
function leave(c) {
  const i = queue.indexOf(c);
  if (i >= 0) queue.splice(i, 1);
  if (c.room) c.room.drop(c);
}
setInterval(() => {
  if (queue.length && Date.now() - queue[0].qt > WAIT_MS) new Room(queue.splice(0, PLAYERS));
  for (const q of queue) q.send({ t: 'wait', n: queue.length, w: Math.round((Date.now() - q.qt) / 1000) });
  for (const c of clients) if (c.room && Date.now() - c.last > 15000) c.close();
}, 1000);

class Room {
  constructor(cs) {
    this.id = ++roomN; rooms.add(this);
    this.ents = []; this.proj = []; this.later = []; this.events = []; this.nid = 1; this.pid = 1;
    this.time = MATCH; this.over = false; this.clock = 0; this.zoneR = R; this.zoneT = 0;
    // une ancienne version du jeu ne connaît que les premières arènes : on prend une arène connue de tous
    this.map = CARTES.ORDER[Math.min(CARTES.ORDER.indexOf(CARTES.mapFor(Math.max(0, ...cs.map((c) => c.tro || 0)))), ...cs.map((c) => (c.maps || 4) - 1))];
    this.obst = CARTES.obstaclesOf(this.map); this.bushes = CARTES.bushesOf(this.map);
    this.heals = HEAL_POS.map((p) => ({ x: p.x, z: p.z, on: true, t: 0 }));
    for (const c of cs) { c.room = this; this.add(c.name, c.cls, c); }
    const names = BOTN.filter((n) => !this.ents.some((e) => e.name === n)).sort(() => Math.random() - 0.5);
    while (this.ents.length < PLAYERS) this.add(names.pop(), Object.keys(CL)[Math.floor(Math.random() * Object.keys(CL).length)], null);
    this.ents.forEach((e, i) => this.spawn(e, i));
    const info = this.ents.map((e) => ({ id: e.id, name: e.name, cls: e.cls, maxHp: e.maxHp, bot: !e.c, look: e.c ? e.c.look : null }));
    for (const e of this.ents) if (e.c) e.c.send({ t: 'start', you: e.id, ents: info, time: this.time, lives: LIVES, map: this.map });
    this.iv = setInterval(() => this.step(TICK / 1000), TICK);
  }
  add(name, cls, c) {
    const C = CL[cls];
    const e = { id: this.nid++, name, cls, C, c, x: 0, z: 0, face: 0, hp: C.hp, maxHp: C.hp, en: C.en,
      cd: { atk: 0, s1: 0, s2: 0, dodge: 0 }, mv: { x: 0, z: 0 }, aim: { x: 0, z: 0 }, atk: false, keys: [],
      dead: false, resp: 0, kills: 0, deaths: 0, lives: LIVES, out: false, outAt: 0, invis: 0, reveal: 0, parry: 0, poison: null, stun: 0, slow: 0, inv: 0, ghost: 0, whirl: 0, dash: null,
      kb: { x: 0, z: 0 }, ai: { t: 0, tg: null, react: 0, strafe: 1 } };
    this.ents.push(e); return e;
  }
  // Réapparition sûre : point de l'arène le plus éloigné des adversaires et de leurs projectiles, protection 2,5 s.
  spawn(e, i) {
    let best = null, bd = -1;
    if (i != null) { const a = (i / 4) * Math.PI * 2; best = { x: Math.cos(a) * 15, z: Math.sin(a) * 15 }; }
    else for (let k = 0; k < 28; k++) {
      const a = Math.random() * Math.PI * 2, r = 5 + Math.random() * 12, p = { x: Math.cos(a) * r, z: Math.sin(a) * r };
      if (CARTES.hitsObst(this.obst, p.x, p.z, 1.2) || Math.hypot(p.x, p.z) > this.zoneR - 1.5) continue;
      let d = 99;
      for (const o of this.ents) if (o !== e && !o.dead) d = Math.min(d, Math.hypot(o.x - p.x, o.z - p.z));
      for (const q of this.proj) if (q.owner !== e) d = Math.min(d, Math.hypot(q.x - p.x, q.z - p.z) + 2);
      if (d > bd) { bd = d; best = p; }
    }
    if (!best) best = { x: 0, z: 15 };
    Object.assign(e, { x: best.x, z: best.z, hp: e.maxHp, en: e.C.en, dead: false, stun: 0, slow: 0, dash: null, ghost: i != null ? 0 : 2.5, face: Math.atan2(-best.x, -best.z) });
    e.kb = { x: 0, z: 0 };
  }
  input(c, m) {
    const e = this.ents.find((x) => x.c === c); if (!e) return;
    let mx = +m.mx || 0, mz = +m.mz || 0; const l = Math.hypot(mx, mz);
    if (l > 1) { mx /= l; mz /= l; }
    e.mv = { x: mx, z: mz };
    if (Number.isFinite(+m.ax) && Number.isFinite(+m.az)) e.aim = { x: +m.ax, z: +m.az };
    e.atk = !!m.a;
    if (['s1', 's2', 'dodge'].includes(m.k) && e.keys.length < 3) e.keys.push(m.k);
  }
  drop(c) {
    const e = this.ents.find((x) => x.c === c);
    if (e) { e.c = null; e.left = true; }
    c.room = null;
    if (!this.ents.some((x) => x.c)) this.close();
  }
  hit(src, t, dmg, o = {}) {
    if (t.dead || t.inv > 0 || t.ghost > 0 || t === src || this.over) return;
    if (t.parry > 0 && !o.dot && !o.counter && !o.zone) {                       // Garde parfaite du Samouraï
      this.events.push({ t: 'fx', k: 'parry', id: t.id });
      if (src && !src.dead && Math.hypot(src.x - t.x, src.z - t.z) < 3.6) this.hit(t, src, 32, { stun: 0.8, kb: norm(src.x - t.x, src.z - t.z), kbF: 1.4, counter: true });
      return;
    }
    t.reveal = Math.max(t.reveal, 0.8);
    if (o.poison) t.poison = { dps: o.poison, t: 3, acc: 0, src };
    dmg = Math.round(dmg * (0.9 + Math.random() * 0.2));
    t.hp -= dmg;
    if (o.kb) { t.kb.x += o.kb.x * (o.kbF || 1) * 8; t.kb.z += o.kb.z * (o.kbF || 1) * 8; }
    if (o.stun) t.stun = Math.max(t.stun, o.stun);
    if (o.slow) t.slow = Math.max(t.slow, o.slow);
    if (o.drain && src && !src.dead) src.hp = Math.min(src.maxHp, src.hp + dmg * o.drain);
    this.events.push({ t: 'hit', id: t.id, src: src ? src.id : 0, dmg, dot: o.dot ? 1 : 0 });
    if (t.hp <= 0) {
      t.hp = 0; t.dead = true; t.resp = 2; t.deaths++; t.dash = null; t.poison = null; if (src && src !== t) src.kills++;
      this.events.push({ t: 'kill', src: src ? src.id : 0, id: t.id });
      t.lives = Math.max(0, t.lives - 1);
      if (!t.lives) { t.out = true; t.outAt = this.clock; this.events.push({ t: 'out', id: t.id }); }
      // Fin : un seul survivant, ou plus aucun joueur humain en jeu.
      const alive = this.ents.filter((x) => !x.out);
      if ((alive.length <= 1 || !this.ents.some((x) => x.c && !x.out)) && !this.ending) { this.ending = true; this.later.push({ t: 1.1, fn: () => this.end() }); }
    }
  }
  cast(e, slot) {
    if (e.dead || e.stun > 0 || e.dash || e.whirl > 0) return;
    const C = e.C; let cd, cost = 0;
    if (slot === 'dodge') cd = C.dodge; else if (slot === 'atk') cd = C.atk; else { cd = C[slot][0]; }   // plus d'énergie : seules les recharges comptent
    if (e.cd[slot] > 0 || e.en < cost) return;
    e.cd[slot] = cd; e.en -= cost;
    if (slot !== 'dodge') e.ghost = 0; // attaquer met fin à la protection de réapparition
    if (slot !== 'dodge' && !(e.cls === 'assassin' && slot === 's1')) { e.reveal = 1.2; if (!(e.cls === 'assassin' && slot === 'atk')) e.invis = 0; }
    if (slot === 'dodge') {
      const l = Math.hypot(e.mv.x, e.mv.z);
      e.dash = { d: l > 0.1 ? { x: e.mv.x / l, z: e.mv.z / l } : { x: Math.sin(e.face), z: Math.cos(e.face) }, t: 0.2, sp: 26, k: 'dodge' };
      e.inv = 0.26; this.events.push({ t: 'fx', k: 'dodge', id: e.id }); return;
    }
    const dx = e.aim.x - e.x, dz = e.aim.z - e.z, l = Math.hypot(dx, dz);
    const d = l > 0.1 ? { x: dx / l, z: dz / l } : { x: Math.sin(e.face), z: Math.cos(e.face) };
    e.face = Math.atan2(d.x, d.z);
    const key = e.cls + '_' + slot, fx = { t: 'fx', k: key, id: e.id, dx: +d.x.toFixed(3), dz: +d.z.toFixed(3) };
    const others = this.ents.filter((o) => o !== e && !o.dead);
    switch (key) {
      case 'guerrier_atk':
        for (const o of others) { const dd = Math.hypot(o.x - e.x, o.z - e.z);
          if (dd < 2.9) { const dot = ((o.x - e.x) * d.x + (o.z - e.z) * d.z) / (dd || 1); if (dot > 0.3 || dd < 1) this.hit(e, o, 20, { kb: d, kbF: 1.2 }); } }
        break;
      case 'guerrier_s1':
        e.whirl = 0.55;
        for (const o of others) if (Math.hypot(o.x - e.x, o.z - e.z) < 3.9) this.hit(e, o, 38, { kb: norm(o.x - e.x, o.z - e.z), kbF: 3.2 });
        break;
      case 'guerrier_s2': e.dash = { d, t: 0.36, sp: 24, k: 'charge', hit: new Set() }; break;
      case 'mage_atk': this.shoot(e, d, { sp: 24, left: 14, dmg: 16, k: 'orb' }); break;
      case 'mage_s1': {
        const dist = Math.min(12, l), p = { x: e.x + d.x * dist, z: e.z + d.z * dist };
        fx.px = +p.x.toFixed(2); fx.pz = +p.z.toFixed(2);
        this.later.push({ t: 0.8, fn: () => {
          this.events.push({ t: 'fx', k: 'boom', x: fx.px, z: fx.pz });
          for (const o of this.ents) if (o !== e && !o.dead && Math.hypot(o.x - p.x, o.z - p.z) < 3.2) this.hit(e, o, 48, { kb: norm(o.x - p.x, o.z - p.z), kbF: 1.5 });
        } });
        break;
      }
      case 'mage_s2':
        for (const o of others) if (Math.hypot(o.x - e.x, o.z - e.z) < 5.4) this.hit(e, o, 22, { slow: 2.4 });
        break;
      case 'assassin_atk': {
        const back = e.invis > 0; e.invis = 0;
        for (const o of others) { const dd = Math.hypot(o.x - e.x, o.z - e.z);
          if (dd < 2.5) { const dot = ((o.x - e.x) * d.x + (o.z - e.z) * d.z) / (dd || 1); if (dot > 0.35 || dd < 1) this.hit(e, o, back ? 24 : 15, { kb: d, kbF: 0.8 }); } }
        break;
      }
      case 'assassin_s1': {
        let x = e.x, z = e.z;
        for (let k = 0; k < 24; k++) { const nx = x + d.x * 0.25, nz = z + d.z * 0.25; if (CARTES.hitsObst(this.obst, nx, nz, 0.45) || Math.hypot(nx, nz) > R - 1) break; x = nx; z = nz; }
        e.x = x; e.z = z; e.invis = 1.5; e.reveal = 0; break;
      }
      case 'assassin_s2': { const f = Math.atan2(d.x, d.z); for (let i = -1; i <= 1; i++) { const a = f + i * 0.16; this.shoot(e, { x: Math.sin(a), z: Math.cos(a) }, { sp: 28, left: 11, dmg: 9, poison: 7, k: 'dagger' }); } break; }
      case 'ronin_atk':
        for (const o of others) { const dd = Math.hypot(o.x - e.x, o.z - e.z);
          if (dd < 3.1) { const dot = ((o.x - e.x) * d.x + (o.z - e.z) * d.z) / (dd || 1); if (dot > 0.15 || dd < 1) this.hit(e, o, 23, { kb: d, kbF: 1 }); } }
        break;
      case 'ronin_s1': e.dash = { d, t: 0.28, sp: 26, k: 'iai', hit: new Set() }; e.inv = 0.28; break;
      case 'ronin_s2': e.parry = 1; break;
      case 'necro_atk': this.shoot(e, d, { sp: 22, left: 13, dmg: 17, drain: 0.25, k: 'bolt' }); break;
      case 'necro_s1': for (let k = 0; k < 3; k++) { const a = Math.atan2(d.x, d.z) + (k - 1) * 0.5; this.shoot(e, { x: Math.sin(a), z: Math.cos(a) }, { sp: 11, left: 18, dmg: 13, homing: true, k: 'soul' }); } break;
      case 'necro_s2': {
        const dist = Math.min(11, l), p = { x: e.x + d.x * dist, z: e.z + d.z * dist };
        fx.px = +p.x.toFixed(2); fx.pz = +p.z.toFixed(2);
        this.later.push({ t: 0.7, fn: () => {
          this.events.push({ t: 'fx', k: 'mark', x: fx.px, z: fx.pz }); let got = 0;
          for (const o of this.ents) if (o !== e && !o.dead && Math.hypot(o.x - p.x, o.z - p.z) < 3) { const b = o.hp; this.hit(e, o, 28, { slow: 1.8 }); got += Math.max(0, b - Math.max(0, o.hp)); }
          if (got && !e.dead) e.hp = Math.min(e.maxHp, e.hp + got * 0.5);
        } });
        break;
      }
      case 'archer_atk': this.shoot(e, d, { sp: 34, left: 16, dmg: 15, k: 'arrow' }); break;
      case 'archer_s1': {
        const f = Math.atan2(d.x, d.z);
        for (let i = -2; i <= 2; i++) { const a = f + i * 0.15; this.shoot(e, { x: Math.sin(a), z: Math.cos(a) }, { sp: 30, left: 13, dmg: 12, k: 'arrow' }); }
        break;
      }
      case 'archer_s2': this.shoot(e, d, { sp: 36, left: 18, dmg: 24, slow: 2.2, pierce: true, k: 'frost' }); break;
    }
    this.events.push(fx);
  }
  shoot(e, d, o) { this.proj.push(Object.assign({ id: this.pid++, x: e.x + d.x * 0.7, z: e.z + d.z * 0.7, d, owner: e, hitS: new Set() }, o)); }
  bot(e, dt) {
    if (e.dead) return;
    const a = e.ai; a.t -= dt; a.react -= dt;
    if (a.t <= 0 || !a.tg || a.tg.dead) {
      a.t = 0.5 + Math.random() * 0.4; a.strafe = Math.random() < 0.5 ? 1 : -1; a.tg = null; let bd = 1e9;
      for (const o of this.ents) if (o !== e && !o.dead && !this.hidden(o, e)) { const d = Math.hypot(o.x - e.x, o.z - e.z); if (d < bd) { bd = d; a.tg = o; } }
    }
    const t = a.tg; e.mv = { x: 0, z: 0 }; e.atk = false;
    let hh = null, hd = t ? 18 : 30;
    if (e.hp < e.maxHp * (t ? 0.45 : 1)) for (const h of this.heals) if (h.on) { const d = Math.hypot(h.x - e.x, h.z - e.z); if (d < hd) { hd = d; hh = h; } }
    if (!t) { if (hh) e.mv = norm(hh.x - e.x, hh.z - e.z); return; }
    const dx = t.x - e.x, dz = t.z - e.z, d = Math.hypot(dx, dz) || 1, nx = dx / d, nz = dz / d, ranged = !MELEE.includes(e.cls);
    const want = ranged ? 9 : 1.5, f = d > want + 1 ? 1 : ranged && d < want - 2 ? -1 : 0, s = ranged ? 0.7 : 0;
    e.mv = norm(nx * f - nz * s * a.strafe, nz * f + nx * s * a.strafe);
    if (!f && !s) e.mv = { x: 0, z: 0 };
    if (hh && d > 2.5) e.mv = norm(hh.x - e.x, hh.z - e.z);
    this.steer(e);
    if (Math.hypot(e.x, e.z) > this.zoneR - 1.5) e.mv = norm(-e.x, -e.z);
    e.aim = { x: t.x + (Math.random() - 0.5) * 1.6, z: t.z + (Math.random() - 0.5) * 1.6 };
    if (a.react > 0) return;
    a.react = 0.35 + Math.random() * 0.4;
    if (d < (ranged ? 13 : e.cls === 'ronin' ? 2.9 : 2.5)) e.atk = true;
    if (e.cls === 'necro' && Math.random() < 0.12) e.aim = { x: t.x, z: t.z };
    if (Math.random() < 0.15) e.keys.push(Math.random() < 0.5 ? 's1' : 's2');
  }
  upd(e, dt) {
    if (e.dead) { e.resp -= dt; if (e.resp <= 0 && !this.over && !e.out) this.spawn(e); return; }
    for (const k in e.cd) e.cd[k] = Math.max(0, e.cd[k] - dt);
    e.stun -= dt; e.slow -= dt; e.inv -= dt; e.ghost -= dt; e.whirl -= dt; e.invis -= dt; e.reveal -= dt; e.parry -= dt;
    if (e.poison) { const P = e.poison; P.t -= dt; P.acc += dt; if (P.acc >= 0.5) { P.acc = 0; this.hit(P.src, e, Math.max(1, Math.round(P.dps * 0.5)), { dot: true }); } if (P.t <= 0) e.poison = null; if (e.dead) return; }
    e.en = Math.min(e.C.en, e.en + dt * 12);
    if (e.keys.length) this.cast(e, e.keys.shift());
    if (e.atk) this.cast(e, 'atk');
    if (e.dash) {
      const D = e.dash; e.x += D.d.x * D.sp * dt; e.z += D.d.z * D.sp * dt; D.t -= dt;
      if (D.k === 'iai') for (const o of this.ents) if (o !== e && !o.dead && !D.hit.has(o) && Math.hypot(o.x - e.x, o.z - e.z) < 1.7) { D.hit.add(o); this.hit(e, o, 40, { kb: D.d, kbF: 0.6 }); }
      if (D.k === 'charge') for (const o of this.ents) if (o !== e && !o.dead && !D.hit.has(o) && Math.hypot(o.x - e.x, o.z - e.z) < 1.3) { D.hit.add(o); this.hit(e, o, 28, { stun: 1.1, kb: D.d, kbF: 1.6 }); D.t = 0; }
      if (D.t <= 0) e.dash = null;
      e.face = Math.atan2(D.d.x, D.d.z);
    } else if (e.stun <= 0) {
      const sp = e.C.sp * (e.slow > 0 ? 0.5 : 1);
      e.x += e.mv.x * sp * dt; e.z += e.mv.z * sp * dt;
      const ax = e.aim.x - e.x, az = e.aim.z - e.z;
      if (Math.hypot(ax, az) > 0.3) e.face = Math.atan2(ax, az);
    }
    e.x += e.kb.x * dt; e.z += e.kb.z * dt; const decay = Math.exp(-9 * dt); e.kb.x *= decay; e.kb.z *= decay;
    { const q = CARTES.pushOut(this.obst, e.x, e.z, 0.45); e.x = q.x; e.z = q.z; }
    const dc = Math.hypot(e.x, e.z); if (dc > R - 0.8) { e.x *= (R - 0.8) / dc; e.z *= (R - 0.8) / dc; }
  }
  step(dt) {
    if (this.over) return;
    this.time -= dt; this.clock += dt;
    this.healStep(dt); this.zoneStep(dt);
    for (const e of this.ents) if (!e.c) this.bot(e, dt);
    for (const e of this.ents) this.upd(e, dt);
    for (let i = 0; i < this.ents.length; i++) for (let j = i + 1; j < this.ents.length; j++) {
      const a = this.ents[i], b = this.ents[j]; if (a.dead || b.dead) continue;
      const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
      if (d < 0.95 && d > 0) { const p = (0.95 - d) / 2 / d; a.x -= dx * p; a.z -= dz * p; b.x += dx * p; b.z += dz * p; }
    }
    for (let i = this.proj.length - 1; i >= 0; i--) {
      const p = this.proj[i];
      if (p.homing) { let best = null, bd = 9; for (const o of this.ents) if (o !== p.owner && !o.dead && !this.hidden(o, p.owner)) { const d = Math.hypot(o.x - p.x, o.z - p.z); if (d < bd) { bd = d; best = o; } }
        if (best) { const w = norm(best.x - p.x, best.z - p.z), k = 1 - Math.exp(-5 * dt); p.d = norm(p.d.x + (w.x - p.d.x) * k, p.d.z + (w.z - p.d.z) * k); } }
      p.x += p.d.x * p.sp * dt; p.z += p.d.z * p.sp * dt; p.left -= p.sp * dt;
      let dead = p.left <= 0 || Math.hypot(p.x, p.z) > R;
      if (CARTES.hitsObst(this.obst, p.x, p.z)) dead = true;
      if (!dead) for (const o of this.ents) if (o !== p.owner && !o.dead && !p.hitS.has(o) && Math.hypot(p.x - o.x, p.z - o.z) < 0.8) {
        p.hitS.add(o); this.hit(p.owner, o, p.dmg, { kb: p.d, kbF: 0.4, slow: p.slow, poison: p.poison, drain: p.drain }); if (!p.pierce) { dead = true; break; }
      }
      if (dead) this.proj.splice(i, 1);
    }
    for (let i = this.later.length - 1; i >= 0; i--) { const l = this.later[i]; l.t -= dt; if (l.t <= 0) { this.later.splice(i, 1); l.fn(); } }
    if (this.time <= 0) this.end();
    if (this.over) return;
    const snap = {
      t: 's', time: Math.max(0, Math.ceil(this.time)),
      e: this.ents.map((e) => [e.id, +e.x.toFixed(2), +e.z.toFixed(2), +e.face.toFixed(2), Math.ceil(e.hp), e.dead ? 1 : 0, Math.round(e.en), e.stun > 0 ? 1 : 0, e.slow > 0 ? 1 : 0, e.kills, e.deaths, e.lives, e.invis > 0 ? 1 : 0, e.parry > 0 ? 1 : 0, e.reveal > 0 ? 1 : 0]),
      h: this.heals.map((h) => (h.on ? 1 : 0)),
      p: this.proj.map((p) => [p.id, +p.x.toFixed(2), +p.z.toFixed(2), p.k]),
      ev: this.events,
    };
    this.events = [];
    for (const e of this.ents) if (e.c) { snap.me = [e.cd.atk, e.cd.s1, e.cd.s2, e.cd.dodge].map((v) => +v.toFixed(2)); e.c.send(snap); }
  }
  end() {
    if (this.over) return;
    this.over = true; clearInterval(this.iv);
    const rank = [...this.ents].sort(rankCmp);
    const delta = [20, 8, -5, -12];
    rank.forEach((e, i) => { if (e.c && e.c.user && users[e.c.user]) { users[e.c.user].rating = Math.max(0, users[e.c.user].rating + delta[i]); e.rd = delta[i]; guilds.matchPoints(e.c.user, e.kills, i); } });
    saveUsers();
    const res = rank.map((e) => ({ id: e.id, name: e.name, cls: e.cls, kills: e.kills, deaths: e.deaths, lives: e.lives, out: e.out, bot: !e.c && !e.left, rd: e.rd || 0 }));
    for (const e of this.ents) if (e.c) { e.c.send({ t: 'end', rank: res }); e.c.room = null; }
    rooms.delete(this);
  }
  steer(e) {
    if (!e.mv.x && !e.mv.z) return; const ax = e.x + e.mv.x * 1.4, az = e.z + e.mv.z * 1.4;
    for (const o of this.obst) { const c = CARTES.closest(o, ax, az); if (Math.hypot(ax - c.x, az - c.z) < o.r + 0.7) { e.mv = norm(e.mv.x * 0.3 - e.mv.z * e.ai.strafe, e.mv.z * 0.3 + e.mv.x * e.ai.strafe); return; } }
  }
  hidden(o, viewer) {                                    // dans un buisson ou invisible, loin et pas révélé
    if (!viewer || o === viewer || o.reveal > 0) return false;
    if (!(o.invis > 0 || CARTES.inBush(this.bushes, o.x, o.z))) return false;
    return Math.hypot(o.x - viewer.x, o.z - viewer.z) > 3.2;
  }
  zoneStep(dt) {
    const k = this.time >= ZONE_T0 ? 0 : this.time <= ZONE_T1 ? 1 : (ZONE_T0 - this.time) / (ZONE_T0 - ZONE_T1);
    this.zoneR = R - (R - ZONE_MIN) * k; if (k <= 0) return;
    this.zoneT += dt; if (this.zoneT < 0.5) return; this.zoneT = 0;
    for (const e of this.ents) if (!e.dead && Math.hypot(e.x, e.z) > this.zoneR) { e.ghost = 0; this.hit(null, e, Math.max(5, Math.round(e.maxHp * 0.035)), { zone: true }); }
  }
  healStep(dt) {
    this.heals.forEach((h, i) => {
      if (!h.on) { h.t -= dt; if (h.t <= 0) { h.on = true; this.events.push({ t: 'hon', i }); } return; }
      for (const e of this.ents) if (!e.dead && e.hp < e.maxHp && Math.hypot(e.x - h.x, e.z - h.z) < HEAL_R) {
        const n = Math.round(Math.min(e.maxHp - e.hp, e.maxHp * HEAL_PCT)); e.hp += n; h.on = false; h.t = HEAL_REGEN;
        this.events.push({ t: 'heal', id: e.id, n, i }); break;
      }
    });
  }
  close() { clearInterval(this.iv); this.over = true; rooms.delete(this); }
}

server.listen(PORT, () => console.log(`Fantasy Arena.io : serveur prêt sur le port ${PORT}`));
