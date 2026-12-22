# Publier Fantasy Arena.io sur itch.io

itch.io héberge gratuitement les jeux web et attire des joueurs qui aiment tester des jeux indépendants.

## 1. Préparer l'archive

L'archive doit contenir à sa racine : `index.html`, les dossiers `css/` et `js/`, `manifest.json` et les deux icônes.
Depuis le dossier du dépôt :

```bash
zip -r fantasy-arena-itch.zip index.html css js manifest.json icon-192.png icon-512.png
```

## 2. Créer la page

Sur itch.io : **Upload new project**, puis :

| Champ | Valeur |
|---|---|
| Title | Fantasy Arena.io |
| Kind of project | **HTML** |
| Uploads | l'archive `fantasy-arena-itch.zip`, avec la case **This file will be played in the browser** cochée |
| Embed options | **Click to launch in fullscreen** (recommandé sur mobile), taille 1280 × 720, cases **Mobile friendly** et **Fullscreen button** cochées, orientation **Landscape** |
| Pricing | No payments ou Donations |
| Genre | Action |
| Tags | arena, action-rpg, multiplayer, pvp, co-op, 3d, fantasy, browser, mobile |

Le serveur de jeu autorise déjà les adresses d'itch.io (`html-classic.itch.zone` et `html.itch.zone`) : comptes, sauvegarde en ligne, classement et mode en ligne fonctionnent aussi depuis itch.io.

## 3. Texte de présentation

**Phrase d'accroche (Short description)**

> Action RPG d'arène en 3D dans le navigateur : PvP de 2 minutes, coopération contre des vagues de monstres, 3 classes et 9 spécialisations.

**Description**

> Entre dans l'arène de jade et affronte d'autres combattants dans un univers fantasy asiatique.
>
> **3 classes, 9 spécialisations.** Guerrier, Mage ou Archer : chaque classe progresse jusqu'au niveau 50, change d'apparence en montant de rang et choisit au niveau 30 une spécialisation qui transforme ses compétences.
>
> **3 modes de jeu.**
> - Arène : combats de 2 minutes, le premier à 5 éliminations gagne.
> - Coopération : toi et deux alliés contre 5 vagues de monstres de plus en plus forts et leur Seigneur démon.
> - En ligne : affronte de vrais joueurs, grimpe dans le classement, rejoins une guilde.
>
> **Progression.** Coffres de fin de combat, 5 raretés d'équipement, quêtes du jour, passe de saison.
>
> **Équitable.** La boutique ne vend que des apparences : aucun avantage payant en combat.
>
> Jouable sur ordinateur (clavier et souris) et sur téléphone (commandes tactiles), sans rien installer.
>
> *Prototype en développement : graphismes provisoires. Tous les retours sont les bienvenus dans les commentaires !*

**Commandes**

> - Ordinateur : ZQSD ou WASD pour bouger, souris pour viser, clic gauche pour attaquer, clic droit ou 1 et 2 pour les compétences, Espace pour esquiver, Tab pour cibler.
> - Téléphone : joystick à gauche, boutons d'action à droite, visée automatique.

## 4. Captures d'écran

itch.io affiche des captures sur la page : en prendre 3 à 5 directement dans le jeu (combat de boss, arbre des classes, coffre légendaire, skin de classe), au format paysage. Une image de couverture de 630 × 500 pixels est aussi demandée.

## 5. Mettre à jour le jeu

À chaque nouvelle version : refaire l'archive et la téléverser à la place de l'ancienne dans **Edit game → Uploads**.
