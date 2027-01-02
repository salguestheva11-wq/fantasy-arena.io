/* Bonk Heroes · Cartes des arènes (fichier partagé)
   Ce fichier est utilisé tel quel par le jeu (js/cartes.js) et par le serveur (server/cartes.js).
   Après une modification, recopier le fichier à l'autre endroit : les deux doivent rester identiques.

   Repères : l'arène est un disque de rayon 22. Les joueurs apparaissent en début de partie sur les axes,
   à 15 du centre ; les 4 soins sont sur les axes, à 7 du centre. Garder ces endroits dégagés.
   - piliers : { a: angle en degrés, d: distance au centre, r: rayon }
   - murs    : { a, d, l: longueur, r: demi-épaisseur, t: orientation ('tan' perpendiculaire au rayon, 'rad' le long du rayon) }
   - buissons: { a, d, r } : on y est caché des ennemis qui sont à plus de 3,2 de distance. */
(function (root) {
  const MAPS = {
    temple: {
      n: 'Temple des lanternes', tro: 0,
      theme: { bg: 0x2f8ff0, floor: 0x8a90d0, ground: 0x2f8a3a, hill: 0x2a5fc0, hemi: 0xbfd4ff, glow: 0x4fd1ff, mote: 0x7fd8ff, bush: 0x2f6b3a, wall: 0x3a4154, pillar: 'lacquer' },
      pillars: [45, 135, 225, 315].map((a) => ({ a, d: 10.5, r: 1.2 })),
      walls: [22.5, 112.5, 202.5, 292.5].map((a) => ({ a, d: 17.5, l: 4.2, r: 0.45, t: 'tan' })),
      bushes: [67.5, 157.5, 247.5, 337.5].map((a) => ({ a, d: 13.5, r: 2.1 })),
    },
    bambou: {
      n: 'Forêt de bambous', tro: 40,
      theme: { bg: 0x35b8a0, floor: 0x86bc62, ground: 0x2f9a34, hill: 0x1f8a5a, hemi: 0xd0ffc0, glow: 0x7dffa0, mote: 0xd8ffb0, bush: 0x2f8a3a, wall: 0x6a8a3a, pillar: 'bamboo' },
      pillars: [30, 150, 270].map((a) => ({ a, d: 11, r: 1.1 })),
      walls: [0, 60, 120, 180, 240, 300].map((a) => ({ a: a + 45, d: 16.5, l: 3.6, r: 0.5, t: 'rad' })),
      bushes: [{ a: 0, d: 0, r: 2.4 }, ...[15, 75, 135, 195, 255, 315].map((a) => ({ a, d: 18.5, r: 2.2 }))],
    },
    volcan: {
      n: 'Cratère du volcan', tro: 120,
      theme: { bg: 0xc8381a, floor: 0x5e5a84, ground: 0x6a1c14, hill: 0x8a2418, hemi: 0xffc0a0, glow: 0xff6a2a, mote: 0xffa050, bush: 0x5a3a2a, wall: 0x3a2a26, pillar: 'rock' },
      pillars: [30, 90 + 30, 210, 300].map((a) => ({ a, d: 13, r: 1.4 })),
      walls: [45, 135, 225, 315].map((a) => ({ a, d: 7.5, l: 3.4, r: 0.55, t: 'tan' })),
      bushes: [0, 180].map((a) => ({ a: a + 90, d: 19, r: 2 })),
    },
    neige: {
      n: 'Sommet enneigé', tro: 300,
      theme: { bg: 0x58c0ff, floor: 0x6cb0ee, ground: 0xb8dcff, hill: 0x6ab4f0, hemi: 0xe0f4ff, glow: 0x9fe8ff, mote: 0xffffff, bush: 0x6a8aa0, wall: 0xa8d8f0, pillar: 'ice' },
      pillars: [],
      walls: [0, 90, 180, 270].map((a) => ({ a: a + 45, d: 11, l: 5.5, r: 0.5, t: 'tan' })),
      bushes: [45, 135, 225, 315].map((a) => ({ a, d: 17.5, r: 2.2 })),
    },
    desert: {
      n: 'Ruines du désert', tro: 600,
      theme: { bg: 0xff9a30, floor: 0xe0bc80, noHills: 1, ground: 0xe08a30, hemi: 0xffe4b8, glow: 0xffc04a, mote: 0xffe0a0, bush: 0x8a8a3a, wall: 0xb98a52, pillar: 'rock' },
      pillars: [...[45, 135, 225, 315].map((a) => ({ a, d: 6.2, r: 1 })), ...[45, 135, 225, 315].map((a) => ({ a, d: 16.5, r: 1.3 }))],
      walls: [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((a) => ({ a, d: 12, l: 2.8, r: 0.5, t: 'rad' })),
      bushes: [22.5, 112.5, 202.5, 292.5].map((a) => ({ a, d: 18.5, r: 2.1 })),
    },
    tombes: {
      n: 'Cimetière des âmes', tro: 1000,
      theme: { bg: 0x5a2fb8, floor: 0x6e60c8, ground: 0x3a2a7a, hill: 0x4a2a9a, hemi: 0xc0b4ff, glow: 0x5dffa0, mote: 0x9affc8, bush: 0x3a4a5a, wall: 0x6a7488, pillar: 'grave' },
      pillars: [45, 135, 225, 315].map((a) => ({ a, d: 16.5, r: 1.2 })),
      walls: [20, 45, 70, 110, 135, 160, 200, 225, 250, 290, 315, 340].map((a) => ({ a, d: 10.5, l: 1.4, r: 0.4, t: 'tan' })),
      bushes: [...[45, 135, 225, 315].map((a) => ({ a, d: 5, r: 1.8 })), ...[22.5, 112.5, 202.5, 292.5].map((a) => ({ a, d: 19, r: 1.9 }))],
    },
    celeste: {
      n: 'Palais céleste', tro: 1500,
      theme: { bg: 0x3a9cff, floor: 0x9488f4, noHills: 1, ground: 0x4aa4ff, hemi: 0xe4f0ff, glow: 0xffd76a, mote: 0xfff3c0, bush: 0xe8f0ff, wall: 0xf4ead2, pillar: 'marble' },
      pillars: [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((a) => ({ a, d: 12.5, r: 0.9 })),
      walls: [45, 135, 225, 315].map((a) => ({ a, d: 6.8, l: 3.6, r: 0.45, t: 'tan' })),
      bushes: [45, 135, 225, 315].map((a) => ({ a, d: 18, r: 2.3 })),
    },
  };
  const ORDER = ['temple', 'bambou', 'volcan', 'neige', 'desert', 'tombes', 'celeste'];

  /* Obstacles en « capsules » (segment épaissi) : un pilier est une capsule de longueur nulle. */
  function obstaclesOf(id) {
    const M = MAPS[id] || MAPS.temple, out = [], rad = (a) => (a * Math.PI) / 180;
    for (const p of M.pillars) { const x = Math.cos(rad(p.a)) * p.d, z = Math.sin(rad(p.a)) * p.d; out.push({ ax: x, az: z, bx: x, bz: z, r: p.r, kind: 'pillar' }); }
    for (const w of M.walls) {
      const cx = Math.cos(rad(w.a)) * w.d, cz = Math.sin(rad(w.a)) * w.d;
      const dir = w.t === 'rad' ? rad(w.a) : rad(w.a) + Math.PI / 2, hx = (Math.cos(dir) * w.l) / 2, hz = (Math.sin(dir) * w.l) / 2;
      out.push({ ax: cx - hx, az: cz - hz, bx: cx + hx, bz: cz + hz, r: w.r, kind: 'wall' });
    }
    return out;
  }
  function bushesOf(id) {
    const M = MAPS[id] || MAPS.temple, rad = (a) => (a * Math.PI) / 180;
    return M.bushes.map((b) => ({ x: Math.cos(rad(b.a)) * b.d, z: Math.sin(rad(b.a)) * b.d, r: b.r }));
  }
  /* Point le plus proche sur le segment de l'obstacle. */
  function closest(o, x, z) {
    const vx = o.bx - o.ax, vz = o.bz - o.az, L = vx * vx + vz * vz;
    const t = L ? Math.max(0, Math.min(1, ((x - o.ax) * vx + (z - o.az) * vz) / L)) : 0;
    return { x: o.ax + vx * t, z: o.az + vz * t };
  }
  /* Repousse un cercle (x, z, rayon) hors des obstacles. Renvoie la position corrigée. */
  function pushOut(obst, x, z, rad) {
    for (const o of obst) {
      const c = closest(o, x, z), dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), m = o.r + rad;
      if (d < m) { if (d > 1e-4) { x = c.x + (dx / d) * m; z = c.z + (dz / d) * m; } else { x += m; } }
    }
    return { x, z };
  }
  const hitsObst = (obst, x, z, pad = 0) => obst.some((o) => { const c = closest(o, x, z); return Math.hypot(x - c.x, z - c.z) < o.r + pad; });
  const inBush = (bushes, x, z) => bushes.some((b) => Math.hypot(x - b.x, z - b.z) < b.r);
  /* Carte selon les trophées : la plus haute débloquée. */
  const mapFor = (tro) => ORDER.filter((id) => (tro || 0) >= MAPS[id].tro).pop() || 'temple';

  /* Trophées : gain selon la place (1re à 4e). Pas de perte tant qu'on a moins de 60 trophées. */
  const TRO_GAIN = { pvp: [10, 5, -2, -5], online: [12, 6, -3, -6] };
  const troDelta = (mode, place, tro) => { const g = (TRO_GAIN[mode] || TRO_GAIN.pvp)[place] || 0; return g < 0 && (tro || 0) < 60 ? 0 : g; };
  /* Route des trophées : récompenses à réclamer une fois le palier atteint (meilleur score). */
  const ROAD = [
    { t: 20, gold: 150 }, { t: 40, map: 'bambou' }, { t: 50, cry: 10 }, { t: 100, gold: 300 }, { t: 120, map: 'volcan' },
    { t: 200, item: 2 }, { t: 250, cry: 20 }, { t: 300, map: 'neige' }, { t: 325, gold: 600 }, { t: 500, item: 3 },
    { t: 600, map: 'desert' }, { t: 600, cry: 40 }, { t: 700, gold: 1200 }, { t: 1000, map: 'tombes' }, { t: 1000, cry: 80 },
    { t: 1250, item: 4 }, { t: 1450, gold: 2000 }, { t: 1500, map: 'celeste' }, { t: 1600, cry: 60 }, { t: 1750, item: 3 },
    { t: 2100, gold: 3000 }, { t: 2300, cry: 80 }, { t: 2450, item: 3 }, { t: 2800, cry: 100 }, { t: 3000, item: 4 },
  ];
  /* Personnages à acheter : prix en cristaux ou en or. */
  const PAID = { assassin: { cry: 900, gold: 12000 }, ronin: { cry: 1200, gold: 16000 }, necro: { cry: 1500, gold: 20000 } };

  /* Héros offert à tous après quelques combats (on peut toujours l'acheter avant). */
  const GIFT = { cls: 'assassin', matches: 5 };

  const api = { GIFT, MAPS, ORDER, obstaclesOf, bushesOf, closest, pushOut, hitsObst, inBush, mapFor, TRO_GAIN, troDelta, ROAD, PAID };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CARTES = api;
})(this);
