# Roadmap

Ce qui existe : 1 niveau, 4 tours à 3 niveaux (archers, caserne, sanctum arcanique, canon nain), 3 ennemis (gobelin, orc cuirassé, ogre), 6 vagues, appel de vague en avance avec bonus, vente, vitesse x1/x2, victoire avec étoiles, défaite, rejouer.

Ordre conseillé pour la suite, du plus simple au plus gros. Chaque point dit où brancher.

## 1. Ralliement de la caserne

Clic sur une caserne puis sur le chemin pour déplacer le drapeau.
- Ajouter une action "Déplacer le drapeau" dans `SlotMenuController.towerActions` quand `tower` est une `BarracksTower`
- Passer `GameScene` dans un mode "choisir un point" (le prochain clic sur le chemin, dans la portée de la caserne)
- `BarracksTower` : méthode `moveRally(point)` qui déplace `rallyFlag` et appelle `soldier.setHome` avec la formation

## 2. Sons

- Fichiers dans `public/audio/`, chargés dans un `preload()` de `BootScene`
- Un module `src/systems/SoundBoard.ts` avec des méthodes nommées (`playArrow`, `playExplosion`) appelées depuis les entités
- Respecter la vitesse x2 avec `sound.setRate`

## 3. Ennemis volants

- `EnemyDefinition.isFlying` : ignoré par les soldats (`Soldier.findTarget`) et par l'obus (`Battlefield.damageArea` avec un filtre)
- Dessin avec des ailes et une ombre détachée du corps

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
