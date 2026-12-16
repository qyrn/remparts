# Roadmap

Ce qui existe : 1 niveau, 4 tours à 3 niveaux (archers, caserne, sanctum arcanique, canon nain), 3 ennemis (gobelin, orc cuirassé, ogre), 6 vagues, appel de vague en avance avec bonus et aperçu des ennemis, vente, drapeau de caserne déplaçable, bruitages avec sourdine, vitesse x1/x2, victoire avec étoiles, défaite, rejouer.

Principe : on reprend tous les systèmes du genre (héros, sorts, spécialisations, carte du monde, améliorations, encyclopédie, défis), mais chaque contenu (tours, ennemis, persos, niveaux, noms, look) est original. On ne recopie aucun jeu existant.

Ordre conseillé pour la suite, du plus simple au plus gros. Chaque point dit où brancher.

## 1. Musique

Boucle d'ambiance par région. Soit des fichiers dans `public/audio/` chargés dans un `preload()` de `BootScene`, soit un séquenceur Web Audio dans `src/audio/`, à côté de `SoundBoard`. Respecter la sourdine de `soundBoard.muted`.

## 2. Spécialisations au niveau 4

Chaque tour choisit entre deux versions au niveau 4, chacune avec une compétence achetable.
- `TowerDefinition` gagne `specializations` (deux entrées avec leurs niveaux et compétences)
- `SlotMenuController.towerActions` propose les deux choix quand la tour est au niveau 3
- Les compétences vivent dans `src/entities/towers/abilities/`, une classe par compétence

## 3. Ennemis à capacités

Volants, soigneurs, boucliers, qui se divisent en mourant.
- `EnemyDefinition` gagne des champs optionnels (`isFlying`, `healAura`, ...)
- Les volants sont ignorés par les soldats (`Soldier.findTarget`) et par l'obus (`Battlefield.damageArea`)
- Dessin des volants avec des ailes et une ombre détachée du corps

## 4. Sorts du joueur

Deux boutons en bas à gauche dans `HudScene` : pluie de feu (dégâts de zone) et renforts (2 soldats temporaires). Recharge en secondes de jeu.
- `src/systems/SpellCaster.ts` qui reçoit `Battlefield`, gère les recharges avec `deltaMs`
- Le HUD envoie "sort choisi", `GameScene` attend le clic de cible sur la carte

## 5. Héros

Une unité unique contrôlable : clic sur le héros puis clic sur la carte pour le déplacer. Se bat comme un soldat, regagne ses PV, réapparaît après sa mort, gagne de l'expérience.
- `src/entities/Hero.ts`, sur la base de `Soldier` (même logique de blocage via `MeleeOpponent`)
- Stats dans `src/config/heroes.ts`, à créer avec des personnages 100 % originaux
- Le héros n'est pas lié à une caserne : `GameScene` le crée et `Battlefield` l'update

## 6. Carte du monde et progression

- `src/scenes/WorldMapScene.ts` qui liste `LEVELS`, affiche les étoiles et lance `GameScene` avec le bon `levelIndex`
- Sauvegarde des étoiles dans `localStorage` via un `src/systems/ProgressStore.ts` (valider ce qu'on relit, ça peut être modifié à la main)
- `BootScene` démarre la carte au lieu du niveau 1, `HudScene` ajoute un bouton "Retour à la carte"

## 7. Plusieurs chemins par niveau

Déjà supporté par les données (`paths` est une liste, `pathIndex` par groupe). Il manque un drapeau de vague par entrée : transformer `waveCallPosition` en liste et créer un `WaveCallButton` par entrée.
