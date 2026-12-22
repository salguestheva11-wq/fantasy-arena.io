# Récapitulatif : de prototype à jeu commercialisable

État au 12 décembre 2026 (version 6).

## Ce qui est fait

| Domaine | Réalisé | Où |
|---|---|---|
| Jeu | 3 classes, 9 spécialisations, niveaux 1 à 50, arène PvP de 2 min, coopération en 5 vagues de niveau croissant avec boss et tableau des dégâts, tutoriel interactif | `index.html` |
| Rétention | Récompense quotidienne sur 7 jours, 3 quêtes du jour, coffres, récompenses aux niveaux 5 à 25, passe de saison 30 paliers | `index.html` |
| Monétisation | Boutique 100 % cosmétique (tenues, effets de sorts, auras), passe premium, packs de cristaux (démo), pub récompensée « doubler l'or » | `index.html` |
| Portails web | Détection automatique des SDK CrazyGames et Poki (pubs récompensées, début et fin de partie) | `index.html` |
| Application | Icônes et manifeste : le jeu s'installe sur l'écran d'accueil | `manifest.json` |
| Serveur | Comptes (mots de passe chiffrés), sauvegarde en ligne, classement, parties en ligne autoritaires à 4 avec bots, statistiques de rétention | `server/server.js` |
| Mesure | Suivi des événements (tutoriel, parties, achats, pubs) et tableau de bord (retour à J+1 et J+7, victoires par classe) | Jeu : onglet Stats · Serveur : `/api/stats` |
| Documents | Guide de déploiement, modèles de CGU et de politique de confidentialité | `docs/` |

Tout a été testé en simulation, sans erreur : tutoriel, arène, coopération et boss, coffre, quêtes, boutique, passe, pub de démo, comptes, sauvegarde en ligne, partie en ligne entre deux navigateurs, classement.

## Ce qui reste à faire de ton côté

Classé par ordre de priorité. Ces étapes demandent un compte à ton nom, un paiement, une décision ou une validation humaine : je ne peux pas les faire à ta place.

### 1. Mettre le serveur en ligne · priorité haute

- Choisir un hébergeur et y déployer le dossier `server` (pas à pas dans `DEPLOIEMENT.md`).
- Prévoir un **disque persistant** et une clé `ADMIN_KEY` secrète.
- Coût : un petit abonnement mensuel au départ, qui augmente avec le nombre de joueurs.
- Ensuite, je peux brancher l'adresse du serveur directement dans le jeu.

### 2. Tester avec de vrais joueurs · priorité haute

- Faire jouer 20 à 50 personnes qui ne connaissent pas le jeu, sans les aider.
- Regarder le tableau de bord : où abandonnent-ils dans le tutoriel ? Reviennent-ils le lendemain ? Quelle classe gagne trop ?
- Repères souvent cités pour un jeu mobile : environ 40 % de retour le lendemain, environ 15 % au bout d'une semaine. En dessous, il faut améliorer le jeu avant de dépenser en publicité.

### 3. Statut juridique et documents · avant tout revenu

- Créer une structure (micro-entreprise ou société) pour encaisser les revenus : à voir avec un expert-comptable ou la CCI.
- Faire relire `CGU.md` et `CONFIDENTIALITE.md` par un juriste, compléter les éléments entre crochets, désigner un médiateur de la consommation.
- Vérifier que le nom « Fantasy Arena » est disponible (recherche de marque à l'INPI et à l'EUIPO) et le déposer si besoin.

### 4. Paiements réels · avant de vendre

- Ouvrir les comptes **Google Play Console** (environ 25 $, paiement unique) et **Apple Developer** (environ 99 $ par an), ou **Stripe** pour le web.
- Brancher la vérification des reçus sur `/api/purchase/verify`. Je peux écrire ce code une fois les comptes créés.
- **Anti-triche** : fait. Le serveur contrôle chaque sauvegarde (`server/anticheat.js`). Les cristaux gratuits de démonstration sont supprimés.
- **Paiements Stripe (web)** : le code est prêt. Il reste à créer le compte Stripe et à coller les deux clés sur Render (voir `DEPLOIEMENT.md`).

### 5. Publicités · revenus rapides

- Créer un compte développeur **CrazyGames** ou **Poki** et soumettre la version web : le code est prêt (`DEPLOIEMENT.md`, section 2).
- Pour mobile : compte **AdMob** ou équivalent, et bandeau de consentement aux cookies pour les pubs personnalisées.

### 6. Classement par âge · avant la sortie en magasin

- Google Play : remplir le questionnaire **IARC**, qui attribue gratuitement le classement PEGI et ses équivalents.
- App Store : remplir le questionnaire de classification par âge d'Apple dans App Store Connect.

### 7. Direction artistique · ce qui fera la différence

- Les personnages et décors sont faits de formes simples. Il faut un **artiste 3D** (freelance ou assets du commerce) pour les modèles, animations et effets, ainsi qu'un **sound designer** ou une banque de sons sous licence, et une musique.
- C'est le poste qui donnera au jeu son identité, et souvent le plus coûteux.

### 8. Décision Unreal Engine 5 · après validation

- Recommandation : sortir d'abord la version web, mesurer, puis passer sur UE5 seulement si les chiffres sont bons. UE5 demandera une équipe ou beaucoup de temps.
- UE5 est gratuit jusqu'à 1 million de dollars de revenus bruts, puis Epic prélève 5 %.

### 9. Lancement et communauté

- Lancement discret dans un ou deux pays, puis lancement large.
- Serveur Discord, réseaux sociaux (TikTok et YouTube Shorts fonctionnent bien pour les jeux d'action), modération du chat et des pseudos.
- Prévoir un budget d'acquisition de joueurs uniquement quand les chiffres de rétention sont bons.

## Fait récemment

- Version 7.0 : 3 personnages à débloquer (Assassin, Samouraï, Nécromancien) avec des cristaux ou de l'or ; trophées et route des trophées ; 4 arènes (Temple, Bambous, Volcan, Neige) avec buissons et murs ; zone finale qui se resserre ; voies au niveau 15 puis bonus aux niveaux 30 et 45. Données partagées jeu/serveur dans `server/cartes.js` (copie identique dans `js/cartes.js`).

- Guildes : création, invitations, grades (chef, officier, membre), chat, classements, guerre de guildes hebdomadaire avec récompenses.
- Application mobile prête à construire : dossier `mobile` (voir `mobile/README.md`). Paiement Stripe désactivé dans l'application, comme l'exigent Apple et Google.

## Ce que je peux faire ensuite, à ta demande

- Brancher l'adresse de ton serveur une fois hébergé.
- Brancher les achats intégrés Android et iOS une fois les comptes créés.
- Brancher les achats intégrés Android et iOS (RevenueCat) dans l'application.
