# Fantasy Arena.io

Action RPG d'arène en 3D, jouable dans le navigateur, sur ordinateur et sur mobile.
Combats en temps réel, 3 classes et 9 spécialisations, mode coopération contre des vagues de monstres et mode en ligne contre de vrais joueurs.

**Jouer :** https://salguestheva11-wq.github.io/fantasy-arena.io/

## Contenu du dépôt

| Fichier ou dossier | Rôle |
|---|---|
| `index.html` | Le jeu complet (Three.js), en un seul fichier |
| `manifest.json`, `icon-192.png`, `icon-512.png` | Installation du jeu comme une application (« Ajouter à l'écran d'accueil ») |
| `server/` | Serveur de jeu Node.js : comptes, sauvegarde en ligne, classement, statistiques, parties en ligne autoritaires |
| `docs/CAHIER_DES_CHARGES.md` | Cahier des charges d'origine du projet |
| `docs/DEPLOIEMENT.md` | Mettre le serveur en ligne, publier sur CrazyGames ou Poki, sortir une application mobile |
| `docs/CGU.md`, `docs/CONFIDENTIALITE.md` | Modèles de documents juridiques à faire valider |
| `docs/RECAP.md` | Ce qui est fait et ce qui reste à faire avant la commercialisation |
| `reference_arene.png` | Image de référence visuelle |

## Fonctionnalités

- 3 classes (Guerrier, Mage, Archer), niveaux 1 à 50, spécialisations au niveau 30, arbre des classes
- Arène PvP de 2 minutes, coopération en 10 vagues avec boss, tutoriel interactif
- Équipement en 5 raretés, coffres de fin de combat, marché en or
- Boutique cosmétique (tenues, effets de sorts, auras), passe de saison gratuit et premium
- Récompense quotidienne, quêtes du jour, récompenses de palier
- Pubs récompensées (prêtes pour CrazyGames et Poki), statistiques de jeu
- Mode en ligne : comptes, sauvegarde dans le nuage, classement, parties à 4 avec bots de complément

## Lancer le serveur en local

```bash
cd server
ADMIN_KEY=change-moi node server.js
```

Dans le jeu : **Compte → Serveur de jeu** → `http://localhost:8787`.
