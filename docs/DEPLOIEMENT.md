# Mettre Fantasy Arena.io en ligne

Ce guide couvre trois sorties possibles : le serveur de jeu, les portails de jeux web, et les magasins d'applications mobiles.

---

## 1. Héberger le serveur de jeu

Le serveur (`server/server.js`) n'a besoin d'aucune dépendance : seulement Node.js 18 ou plus.

### Choisir un hébergeur

Tout service capable de faire tourner Node.js en continu convient : Render, Railway, Fly.io, ou un petit serveur privé (VPS) chez OVH, Hetzner ou Scaleway.
Deux conditions :

- **Le service doit rester allumé en permanence.** Les offres gratuites qui « s'endorment » coupent les parties en cours.
- **Les données doivent survivre aux redémarrages.** Il faut un disque persistant monté sur le dossier `DATA_DIR`, sinon comptes et sauvegardes sont perdus à chaque mise à jour.

### Méthode la plus simple : Render en un clic

Le dépôt contient `render.yaml`, qui décrit tout le serveur (région Francfort, disque persistant, clé admin générée automatiquement).

1. Sur **render.com**, créer un compte avec **« Sign in with GitHub »**.
2. Ajouter un moyen de paiement (**Billing**) : l'offre Starter est payante, environ 7 $ par mois plus le disque.
3. **New + → Blueprint**, choisir le dépôt `fantasy-arena.io`, puis **Apply**.
4. Attendre la fin du déploiement (quelques minutes), puis copier l'adresse du service, du type `https://fantasy-arena-server.onrender.com`.
5. Vérifier en ouvrant `https://ADRESSE/health` : la page doit afficher `{"ok":true,...}`.
6. La clé admin se trouve dans l'onglet **Environment** du service (`ADMIN_KEY`). Ne jamais la partager.

### Exemple avec Render, réglage à la main

1. Créer un compte sur render.com et le relier au compte GitHub.
2. **New → Web Service**, choisir le dépôt `fantasy-arena.io`.
3. **Root Directory :** `server` · **Start Command :** `node server.js`.
4. Ajouter un **disque persistant** monté sur `/data`.
5. Variables d'environnement :

| Variable | Valeur |
|---|---|
| `DATA_DIR` | `/data` |
| `ADMIN_KEY` | un mot de passe long et secret (pour l'écran des statistiques) |
| `ALLOWED_ORIGIN` | `https://salguestheva11-wq.github.io` |

6. Une fois déployé, Render donne une adresse du type `https://fantasy-arena.onrender.com`.

### Brancher le jeu sur le serveur

Dans le jeu : **Compte → Serveur de jeu**, coller l'adresse, puis **Enregistrer**. Le bouton **En ligne** apparaît dans le menu.

Pour que tous les joueurs utilisent ce serveur sans rien régler, remplacer dans `index.html` la ligne :

```js
let API=(()=>{try{return localStorage.getItem('fa-server')||'';}catch(err){return '';}})();
```

par :

```js
let API=(()=>{try{return localStorage.getItem('fa-server')||'https://ADRESSE-DE-TON-SERVEUR';}catch(err){return 'https://ADRESSE-DE-TON-SERVEUR';}})();
```

### Activer les paiements Stripe

Le code est prêt. Les boutons de la boutique affichent « Bientôt » tant que les deux clés ne sont pas renseignées.

1. Créer un compte sur **stripe.com** et l'activer (identité, IBAN). Commencer en **mode test**.
2. **Développeurs → Clés API** : copier la **clé secrète** (`sk_test_...`, puis `sk_live_...` en production).
3. **Développeurs → Webhooks → Ajouter une destination** :
   - adresse : `https://fantasy-arena-server-fcgs.onrender.com/api/stripe/webhook` ;
   - événements : `checkout.session.completed` et `checkout.session.async_payment_succeeded` ;
   - copier le **secret de signature** (`whsec_...`).
4. Sur Render, service **fantasy-arena-server**, onglet **Environment** : ajouter `STRIPE_SECRET_KEY` et `STRIPE_WEBHOOK_SECRET`, puis **Save changes**. Le serveur redémarre.
5. Tester un achat avec la carte de test `4242 4242 4242 4242` (date future, n'importe quel code). Les cristaux arrivent en quelques secondes et le chiffre d'affaires s'affiche dans les statistiques.
6. Pour encaisser pour de vrai : refaire les étapes 2 à 4 avec les clés du **mode production** (`sk_live_...` et le `whsec_...` du webhook de production).

Le joueur doit être connecté à son compte pour acheter : les cristaux sont crédités sur le compte, pas sur l'appareil. Les prix sont dans `PACKS`, à la fois dans `server/server.js` (en centimes) et dans `index.html` (affichage) : les modifier aux deux endroits.

### Points d'accès du serveur

| Adresse | Rôle |
|---|---|
| `GET /health` | État du serveur |
| `POST /api/register`, `POST /api/login` | Comptes (mots de passe chiffrés avec scrypt) |
| `GET` et `PUT /api/save` | Sauvegarde en ligne |
| `GET /api/leaderboard` | Classement |
| `POST /api/events` | Statistiques de jeu |
| `GET /api/stats?key=ADMIN_KEY` | Tableau de bord : joueurs, retour à J+1 et J+7, tutoriel, victoires par classe |
| `POST /api/account/delete` | Suppression du compte et des données liées (RGPD), mot de passe requis |
| `POST /api/checkout` | Crée un paiement Stripe pour un pack de cristaux (compte requis) |
| `POST /api/stripe/webhook` | Reçoit la confirmation de paiement de Stripe et crédite les cristaux |
| `GET /api/guild` · `GET /api/guilds` · `GET /api/guilds/top` | Ma guilde et mes invitations · recherche · classements (semaine et puissance) |
| `POST /api/guild/create`, `join`, `decline`, `leave`, `invite`, `kick`, `rank`, `edit`, `disband` | Gestion des guildes (grades : chef, officier, membre) |
| `GET` et `POST /api/guild/chat` | Chat de guilde (100 derniers messages, insultes masquées) |
| `POST /api/purchase/verify` | **À brancher** : vérification des achats réels |
| `WS /ws` | Parties en ligne |

### Limites du prototype à corriger avant un grand lancement

- Les données sont dans des fichiers JSON : passer à une vraie base de données (PostgreSQL, par exemple) au-delà de quelques milliers de joueurs.
- **Anti-triche (`server/anticheat.js`)** : le serveur contrôle chaque sauvegarde envoyée. Il refuse les valeurs impossibles, les objets aux statistiques truquées, les gains d'or, d'expérience et d'objets trop rapides, et les skins ou le passe débloqués sans cristaux. La sauvegarde corrigée est renvoyée au jeu et l'incident est noté dans `anticheat.log` (nombre de « Comptes signalés » dans les statistiques). Les parties solo tournent toujours dans le navigateur : un tricheur peut encore gagner un peu plus vite que la normale, dans la limite des plafonds.
- **Cristaux** : les packs gratuits de démonstration sont supprimés. Les cristaux ne viennent que du jeu (plafond quotidien) ou d'un achat Stripe confirmé par le serveur. Pour un test interne seulement, `DEMO_PURCHASES=1` réautorise les cristaux sans paiement.
- Un seul serveur gère toutes les parties. Au-delà de quelques centaines de joueurs simultanés, il faudra plusieurs serveurs et un répartiteur.
- En ligne, tous les joueurs ont les mêmes statistiques (sans niveaux, équipement ni spécialisations), pour rester équitables et éviter la triche.

---

## 2. Publier sur CrazyGames ou Poki

Ces portails apportent des joueurs gratuitement et partagent les revenus publicitaires.

1. Créer un compte développeur sur **developer.crazygames.com** ou **developers.poki.com**.
2. Ajouter le script du SDK du portail dans `<head>` de `index.html`, comme l'indique leur documentation.
3. Le jeu détecte automatiquement le SDK :
   - début et fin de partie signalés au portail (`gameplayStart` et `gameplayStop`) ;
   - le bouton « Pub : doubler l'or » affiche une vraie publicité récompensée à la place de la démo.
4. Envoyer le jeu au portail en suivant leur procédure de validation : taille, temps de chargement, pas de liens externes, etc.

À noter : les portails demandent souvent que le jeu fonctionne **sans le mode en ligne** ou avec leur propre système de comptes. Vérifier leurs règles avant l'envoi.

---

## Guildes et guerre de guildes

- Données dans `guilds.json` (dossier `DATA_DIR`), code dans `server/guilds.js`.
- Chaque partie **en ligne** rapporte des points à la guilde du joueur : 1 point de participation, 1 par élimination (20 au maximum) et 5, 3 ou 1 selon la place.
- Chaque lundi à 0 h (heure UTC), les membres des 3 meilleures guildes de la semaine reçoivent de l'or et des cristaux (`WEEK_REWARDS` dans `guilds.js`). Le jeu les reçoit à sa prochaine sauvegarde, avec un message.
- La liste d'insultes masquées (`BAD` dans `guilds.js`) est volontairement courte : à compléter. Prévoir une vraie modération (signalement, bannissement) avant un grand lancement.

## 3. Sortir une application mobile

Le dossier `mobile` contient tout le nécessaire, avec son propre mode d'emploi : `mobile/README.md`.


Le jeu étant une page web, le moyen le plus simple est de l'emballer avec **Capacitor** :

1. Installer Node.js, puis `npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios`.
2. `npx cap init "Fantasy Arena" com.tonnom.fantasyarena`, copier `index.html`, `manifest.json` et les icônes dans le dossier web.
3. `npx cap add android` et `npx cap add ios`, puis ouvrir les projets dans Android Studio et Xcode (Xcode nécessite un Mac).
4. Ajouter un module de publicités (AdMob, par exemple) et d'achats intégrés (RevenueCat, par exemple), et brancher `/api/purchase/verify` sur la vérification des reçus.

Comptes nécessaires : **Google Play Console** (paiement unique) et **Apple Developer Program** (abonnement annuel).

---

## 4. Passer sur Unreal Engine 5

Ce prototype sert à valider le jeu à faible coût. Si les statistiques sont bonnes (voir `RECAP.md`), le passage sur Unreal Engine 5 reprendra :

- les valeurs de jeu (vie, dégâts, temps de recharge, vitesse), toutes regroupées dans `CLASSES`, `SPECS`, `MON` et `server/server.js` ;
- les règles du serveur autoritaire, à réécrire avec le serveur dédié d'Unreal ;
- l'économie, le passe et les quêtes, à déplacer côté serveur.
