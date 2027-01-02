// Compresse les modèles 3D : assets/models/X.glb → assets/models/X.bin (3 fois plus léger, c'est ce fichier que le jeu télécharge).
// À relancer après tout changement d'un .glb :  node outils/compresser-modeles.mjs
// Le .glb reste la source, et le fichier de secours pour les navigateurs trop anciens (voir glbLoad dans js/moteur.js).
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'models');
for (const f of readdirSync(dir).filter((n) => n.endsWith('.glb'))) {
  const a = readFileSync(join(dir, f)), b = gzipSync(a, { level: 9 });
  writeFileSync(join(dir, f.replace(/\.glb$/, '.bin')), b);
  console.log(f, Math.round(a.length / 1024) + ' Ko →', Math.round(b.length / 1024) + ' Ko');
}
