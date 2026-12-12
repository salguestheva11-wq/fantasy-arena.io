# Application mobile (Android et iOS)

Ce dossier emballe le jeu web dans une vraie application avec **Capacitor**. Le jeu reste le même fichier `index.html` : chaque mise à jour du jeu se reporte dans l'application avec une seule commande.

L'application se connecte au même serveur que le site (`fantasy-arena-server-fcgs.onrender.com`) : mêmes comptes, guildes, classement et sauvegardes.

## Ce qu'il faut installer (une seule fois)

| Outil | Pour quoi | Où |
|---|---|---|
| **Node.js** (version 20 ou plus) | Préparer l'application | nodejs.org |
| **Android Studio** | Application Android | developer.android.com/studio |
| **Xcode** (sur un **Mac** uniquement) | Application iPhone | Mac App Store |

## Créer les projets (une seule fois)

Dans un terminal, depuis ce dossier `mobile` :

```bash
npm install
npm run web
npx cap add android
npx cap add ios          # seulement sur Mac
npx capacitor-assets generate --iconBackgroundColor "#070b18" --splashBackgroundColor "#070b18"
```

La dernière commande fabrique les icônes et écrans de démarrage à partir de `assets/icon.png` (1024 × 1024 px) : place d'abord ton icône dans un dossier `mobile/assets`.

## Lancer l'application

- **Android** : `npm run android` ouvre Android Studio. Branche un téléphone (mode développeur activé) ou choisis un émulateur, puis ▶.
- **iPhone** : `npm run ios` ouvre Xcode. Choisis ton équipe (compte Apple) dans *Signing & Capabilities*, branche l'iPhone, puis ▶.

Après chaque mise à jour du jeu : `npm run sync`, puis relancer depuis Android Studio ou Xcode.

## Réglages à faire dans les projets natifs

- **Orientation paysage** : le jeu est prévu en paysage.
  - Android : dans `android/app/src/main/AndroidManifest.xml`, sur la balise `<activity>`, ajouter `android:screenOrientation="sensorLandscape"`.
  - iOS : dans Xcode, cible *App* → *General* → *Device Orientation* : cocher seulement *Landscape Left* et *Landscape Right*.
- **Nom et identifiant** : `com.fantasyarena.app` dans `capacitor.config.json`. Il doit être unique sur les magasins : le changer **avant** la première publication (ex. `fr.tonnom.fantasyarena`), il ne pourra plus changer ensuite.

## Paiements dans l'application : important

Apple et Google **imposent leur propre système de paiement** pour les biens virtuels (cristaux, skins, passe) vendus dans une application. Le paiement Stripe est donc **désactivé automatiquement dans l'application** : la boutique y affiche « Achats dans l'application bientôt disponibles ». Les cristaux achetés sur le site restent utilisables dans l'application avec le même compte.

Pour vendre dans l'application, il faudra brancher les achats intégrés (par exemple avec **RevenueCat**) et la vérification des reçus sur `/api/purchase/verify` côté serveur.

## Publier

1. **Google Play Console** (environ 25 $, une fois) : Android Studio → *Build* → *Generate Signed App Bundle* → envoyer le fichier `.aab`. Remplir la fiche, la politique de confidentialité (URL publique de `docs/CONFIDENTIALITE.md`), le questionnaire de classification **IARC** et la section *Sécurité des données*.
2. **Apple Developer Program** (environ 99 $ par an) : Xcode → *Product* → *Archive* → *Distribute App*. Remplir la fiche sur App Store Connect, la classification par âge et les *App Privacy details*. Tester d'abord avec **TestFlight**.

Les deux magasins exigent que le joueur puisse **supprimer son compte depuis l'application** : c'est déjà le cas (Compte → Supprimer mon compte).
