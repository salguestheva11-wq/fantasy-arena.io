// Prépare le dossier www/ de l'application à partir du jeu web (dossier parent).
// - copie index.html, les dossiers css/, js/ et assets/ (modèles 3D), manifest.json et les icônes ;
// - remplace three.js chargé depuis Internet par une copie locale (l'application démarre sans réseau
//   et les magasins d'applications préfèrent le code embarqué).
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const www = join(here, '..', 'www');

rmSync(www, { recursive: true, force: true });
mkdirSync(join(www, 'vendor'), { recursive: true });

for (const f of ['manifest.json', 'icon-192.png', 'icon-512.png']) cpSync(join(root, f), join(www, f));
for (const d of ['css', 'js', 'assets']) cpSync(join(root, d), join(www, d), { recursive: true });

const three = join(here, '..', 'node_modules', 'three', 'build', 'three.min.js');
if (!existsSync(three)) {
  console.error('three.js introuvable : lance d\'abord « npm install » dans le dossier mobile.');
  process.exit(1);
}
cpSync(three, join(www, 'vendor', 'three.min.js'));

let html = readFileSync(join(root, 'index.html'), 'utf8');
const cdn = /<script src="https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js"><\/script>/;
if (!cdn.test(html)) {
  console.error('Balise three.js introuvable dans index.html : vérifie la version utilisée.');
  process.exit(1);
}
html = html.replace(cdn, '<script src="vendor/three.min.js"></script>');
writeFileSync(join(www, 'index.html'), html);

console.log('www/ prêt : index.html, css/, js/, manifest, icônes et three.js local.');
