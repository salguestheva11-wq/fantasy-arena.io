// Fabrique la version CrazyGames du jeu : dossier dist/crazygames/ et fichier dist/fantasy-arena-crazygames.zip (à envoyer sur le portail).
// Lancer depuis le dossier du jeu :  node crazygames/build.mjs
// - ajoute le SDK CrazyGames et crazygames/boot.js (sauvegarde en ligne, langue, type d'appareil) ;
// - les fichiers du jeu sont chargés par boot.js une fois le SDK prêt ;
// - three.js est embarqué (copie locale) au lieu d'être chargé depuis Internet.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist'), out = join(dist, 'crazygames'), zip = join(dist, 'fantasy-arena-crazygames.zip');
const fail = m => { console.error(m); process.exit(1); };

rmSync(out, { recursive: true, force: true }); rmSync(zip, { force: true });
mkdirSync(join(out, 'vendor'), { recursive: true });
for (const d of ['css', 'js', 'assets']) cpSync(join(root, d), join(out, d), { recursive: true });
cpSync(join(root, 'crazygames', 'boot.js'), join(out, 'boot.js'));
const three = join(root, 'mobile', 'node_modules', 'three', 'build', 'three.min.js');
if (!existsSync(three)) fail('three.js introuvable : lance « npm install » dans le dossier mobile.');
cpSync(three, join(out, 'vendor', 'three.min.js'));

let html = readFileSync(join(root, 'index.html'), 'utf8');
const files = [];
html = html.replace(/<script src="([^"]+)"><\/script>\n?/g, (m, src) => {
  files.push(/three\.min\.js$/.test(src) ? 'vendor/three.min.js' : src); return ''; });
const bare = files.map(f => f.split('?')[0]);   // les scripts portent un numéro de version (?v=…)
if (!bare.includes('js/partie.js') || !bare.includes('js/langue.js')) fail('Scripts du jeu introuvables dans index.html.');
html = html.replace(/<meta name="claude:search"[^>]*>\n?/, '');
html = html.replace('</head>', files.map(f => `<link rel="preload" as="script" href="${f}">`).join('\n') + '\n</head>');   // le navigateur les télécharge sans attendre le SDK
html = html.replace('</head>', '<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>\n</head>');
html = html.replace('</body>', `<script>window.FA_FILES=${JSON.stringify(files)};</script>\n<script src="boot.js"></script>\n</body>`);
writeFileSync(join(out, 'index.html'), html);

const winTar = join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe');   // tar de Windows (sait faire des .zip)
const z = spawnSync(existsSync(winTar) ? winTar : 'tar', ['-a', '-c', '-f', zip, '-C', out, ...readdirSync(out)], { stdio: 'inherit' });   // noms sans « ./ » devant : index.html doit être à la racine du zip
if (z.status !== 0) fail('Création du zip impossible (commande tar).');
// Version « autres sites » (itch.io, Poki, GameDistribution…) : la même, sans le SDK CrazyGames.
// boot.js voit qu'il n'y a pas de SDK et lance le jeu directement (sauvegarde dans le navigateur, pas de comptes ni de mode en ligne).
const out2 = join(dist, 'portail'), zip2 = join(dist, 'fantasy-arena-portail.zip');
rmSync(out2, { recursive: true, force: true }); rmSync(zip2, { force: true });
cpSync(out, out2, { recursive: true });
writeFileSync(join(out2, 'index.html'), html.replace('<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>\n', ''));
const z2 = spawnSync(existsSync(winTar) ? winTar : 'tar', ['-a', '-c', '-f', zip2, '-C', out2, ...readdirSync(out2)], { stdio: 'inherit' });
if (z2.status !== 0) fail('Création du zip « portail » impossible (commande tar).');
console.log('Version autres sites prête : dossier dist/portail et dist/fantasy-arena-portail.zip');
console.log(`Version CrazyGames prête : ${files.length} scripts, dossier dist/crazygames et dist/fantasy-arena-crazygames.zip`);
