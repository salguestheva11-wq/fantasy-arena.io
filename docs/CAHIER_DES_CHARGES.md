# Fantasy Arena.io

Action RPG multijoueur en 3D développé sous **Unreal Engine 5**, inspiré des MMORPG asiatiques modernes et des jeux .io compétitifs.

---

## 1. Présentation générale

Créer un jeu vidéo multijoueur intitulé **Fantasy Arena.io**, développé sous Unreal Engine 5.

Le jeu est un Action RPG multijoueur en 3D, inspiré des MMORPG asiatiques modernes et des jeux .io compétitifs.

L'objectif est de proposer une expérience accessible, dynamique et addictive, dans laquelle les joueurs développent leur personnage, récupèrent des équipements, affrontent d'autres joueurs et rejoignent des guildes.

Le jeu doit être conçu pour évoluer progressivement et accueillir une communauté multijoueur durable.

## 2. Direction artistique

Créer un univers fantasy asiatique stylisé en 3D.

**Caractéristiques visuelles :**

- Personnages avec proportions naturelles.
- Visages détaillés et expressifs.
- Armures travaillées et personnalisables.
- Animations fluides et naturelles.
- Effets visuels spectaculaires pour les compétences.
- Environnements colorés et immersifs.
- Architecture inspirée des univers fantastiques asiatiques.

**Éviter absolument :**

- Les personnages cubiques.
- Le style Minecraft.
- Le Low Poly excessif.
- Les modèles simplistes.
- Les animations rigides.

Le jeu doit conserver une bonne qualité graphique tout en restant optimisé pour les téléphones.

## 2bis. Référence visuelle

![Référence : caméra, lisibilité et arène](../reference_arene.png)

Une capture d'écran d'un jeu d'arène PvP vu de dessus est fournie comme référence.

**S'en inspirer UNIQUEMENT pour :**

- **L'angle de caméra** : plongée d'environ 55°, distance permettant de voir l'arène entière, personnage légèrement décentré vers le bas de l'écran.
- **La lisibilité** : sol et décor sombres et peu contrastés, effets de compétences très saturés et colorés par classe, indicateurs au sol (cercles de ciblage, zones d'effet, cônes de visée) clairement visibles.
- **La structure de l'arène** : salle circulaire fermée, sol en pierre gravé de runes lumineuses, quelques obstacles pour se couvrir, éclairage d'ambiance sur les bords.

**Ne PAS reprendre :**

- L'univers occidental et sombre : le transposer dans un style fantasy asiatique (pierre sculptée, lanternes, motifs de dragons, toits courbés en arrière-plan).
- Les personnages, le logo ou tout élément identifiable du jeu de référence.

**Proportions des personnages** : réalistes et stylisées, légèrement accentuées (armes et épaulières un peu plus grandes) pour rester lisibles en vue de dessus sur mobile.

## 3. Caméra et déplacements

- Caméra fixe en hauteur légèrement inclinée.
- Caméra suivant le personnage.
- Monde 3D explorable.
- Déplacements fluides dans toutes les directions.
- Contrôle tactile sur mobile.
- Contrôle clavier et souris sur PC.
- Possibilité de verrouiller une cible.
- Rotation naturelle du personnage pendant les combats.

## 4. Classes de personnages

Créer initialement quatre classes.

| Classe | Caractéristiques |
|---|---|
| **Guerrier** | Combat rapproché · Épée et bouclier · Résistance élevée · Compétences de zone |
| **Assassin** | Grande mobilité · Deux dagues · Dégâts importants · Compétences d'invisibilité temporaires |
| **Mage** | Attaques magiques à distance · Dégâts de zone · Contrôle des adversaires · Faible résistance |
| **Archer** | Attaques à distance · Grande précision · Compétences de ralentissement · Bonne mobilité |

**Chaque classe doit posséder :**

- Des caractéristiques propres.
- Des animations spécifiques.
- Des compétences uniques.
- Des équipements adaptés.
- Une progression indépendante.

## 5. Système de combat

Créer un système de combat dynamique en temps réel.

**Chaque personnage possède :**

- Une attaque normale.
- Quatre compétences actives.
- Une compétence ultime.
- Une esquive.
- Une barre de vie.
- Une barre de mana ou d'énergie.

Les compétences doivent disposer de temps de recharge.

Les combats doivent être lisibles, fluides et équilibrés.

Le système multijoueur doit être **autoritaire côté serveur** pour limiter la triche.

## 6. Modes de jeu

### Arène PvP
- Combats entre joueurs.
- Matchs rapides.
- Classements.
- Récompenses saisonnières.

### Donjons PvE
- Exploration de donjons.
- Monstres avec différents niveaux.
- Boss.
- Récompenses rares.
- Possibilité de jouer en groupe.

### Guildes
- Création de guildes.
- Invitations.
- Grades et permissions.
- Chat de guilde.
- Classement des guildes.

### Guerres de guildes
- Affrontements entre guildes.
- Objectifs à capturer.
- Récompenses collectives.
- Classement hebdomadaire.

## 7. Progression

Créer un système de progression persistant.

**Chaque joueur possède :**

- Un niveau.
- Une expérience.
- Des statistiques.
- Un inventaire.
- Des équipements.
- Des compétences à améliorer.
- Une monnaie virtuelle.

**Raretés des équipements :** Commun · Rare · Épique · Légendaire · Mythique

Les équipements doivent influencer les statistiques du personnage.

La progression doit donner envie de revenir régulièrement.

## 8. Économie du jeu

**Deux monnaies :**

- **Or** : obtenu en jouant.
- **Cristaux** : monnaie premium.

**Boutique :**

- Apparences de personnages.
- Skins d'armes.
- Effets visuels.
- Montures.
- Pass saisonnier.
- Packs cosmétiques.

Éviter le Pay-to-Win et préserver l'équilibre compétitif.

## 9. Interface utilisateur

Créer une interface moderne et lisible.

**Écrans nécessaires :**

- Connexion
- Création de personnage
- Sélection de classe
- Menu principal
- Inventaire
- Équipements
- Compétences
- Boutique
- Guilde
- Classements
- Arène
- Paramètres

L'interface mobile doit être pensée en priorité.

## 10. Architecture technique

Utiliser Unreal Engine 5.

**Organiser le projet avec :**

- Blueprints pour le prototype.
- C++ pour les systèmes nécessitant des performances ou une architecture plus robuste.
- Système multijoueur répliqué.
- Serveur dédié pour les combats compétitifs.
- Sauvegarde des données sur un serveur.
- Système de comptes joueurs.
- Architecture évolutive.

**Séparer les systèmes :**

Personnages · Combats · Compétences · Inventaire · Équipements · Progression · Économie · Guilde · Matchmaking · Sauvegarde

## 11. Optimisation

Le jeu doit être optimisé pour les smartphones Android et iOS.

**Objectifs :**

- 60 FPS sur les appareils compatibles.
- Graphismes adaptatifs.
- Textures optimisées.
- Modèles 3D optimisés.
- Chargement rapide.
- Réseau stable.
- Interface adaptée aux petits écrans.

## 12. Méthode de développement

Ne pas développer immédiatement toutes les fonctionnalités.

**Commencer par un prototype comprenant :**

- [ ] Un personnage jouable.
- [ ] Une arène 3D.
- [ ] Une caméra fonctionnelle.
- [ ] Des déplacements.
- [ ] Un système d'attaque.
- [ ] Deux compétences.
- [ ] Deux classes.
- [ ] Un mode PvP simple.
- [ ] Une interface minimale.

Une fois le prototype validé, développer progressivement les autres systèmes.

## 13. Objectif final

Créer un jeu multijoueur compétitif, accessible et évolutif, avec une identité graphique forte.

Le jeu doit combiner le plaisir immédiat des jeux .io avec la profondeur d'un MMORPG.

La priorité est de produire un jeu réellement fonctionnel, stable, agréable à jouer et économiquement viable.
