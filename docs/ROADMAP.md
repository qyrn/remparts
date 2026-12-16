# Roadmap

Ce qui existe : 1 niveau, 4 tours à 3 niveaux (archers, caserne, sanctum arcanique, canon nain) + 2 spécialisations au niveau 4 chacune, 7 ennemis (gobelin, orc cuirassé, ogre, harpie volante, chaman soigneur, gelée qui se divise, petite gelée), 8 vagues, 2 sorts (Pluie de feu, Appel aux armes), appel de vague en avance avec bonus et aperçu des ennemis, vente, drapeau de caserne déplaçable, bruitages avec sourdine, vitesse x1/x2, victoire avec étoiles, défaite, rejouer.

Principe : on reprend tous les systèmes du genre (héros, sorts, spécialisations, carte du monde, améliorations, encyclopédie, défis), mais chaque contenu (tours, ennemis, persos, niveaux, noms, look) est original. On ne recopie aucun jeu existant.

Ordre conseillé pour la suite, du plus simple au plus gros. Chaque point dit où brancher.

## 1. Musique

Boucle d'ambiance par région. Soit des fichiers dans `public/audio/` chargés dans un `preload()` de `BootScene`, soit un séquenceur Web Audio dans `src/audio/`, à côté de `SoundBoard`. Respecter la sourdine de `soundBoard.muted`.

## 2. Héros

Une unité unique contrôlable : clic sur le héros puis clic sur la carte pour le déplacer. Se bat comme un soldat, regagne ses PV, réapparaît après sa mort, gagne de l'expérience.
- `src/entities/Hero.ts`, sur la base de `Soldier` (même logique de blocage via `MeleeOpponent`)
- Stats dans `src/config/heroes.ts`, à créer avec des personnages 100 % originaux
- Le héros n'est pas lié à une caserne : `GameScene` le crée et `Battlefield` l'update, comme les renforts de `addReinforcement`

## 3. Carte du monde et progression

- `src/scenes/WorldMapScene.ts` qui liste `LEVELS`, affiche les étoiles et lance `GameScene` avec le bon `levelIndex`
- Sauvegarde des étoiles dans `localStorage` via un `src/systems/ProgressStore.ts` (valider ce qu'on relit, ça peut être modifié à la main)
- `BootScene` démarre la carte au lieu du niveau 1, `HudScene` ajoute un bouton "Retour à la carte"

## 4. Plusieurs chemins par niveau

Déjà supporté par les données (`paths` est une liste, `pathIndex` par groupe). Il manque un drapeau de vague par entrée : transformer `waveCallPosition` en liste et créer un `WaveCallButton` par entrée.

## 5. Améliorations permanentes et encyclopédie

- Arbre d'améliorations payé avec les étoiles : bonus par famille de tour et par sort, appliqués au chargement d'un niveau (multiplier les stats lues dans `src/config/` plutôt que de les modifier)
- Encyclopédie : une scène qui liste `TOWERS` et `ENEMIES` avec leur dessin et leurs stats, débloquée au premier croisement en jeu

## 6. Régions et boss

3 ou 4 régions (marais, montagne enneigée, forteresse), chacune avec sa palette de terrain (`terrainArt.ts`), ses ennemis et un boss en fin de région. Un boss = un `EnemyDefinition` avec beaucoup de PV et une capacité à lui, branchée comme `healAura` dans `Battlefield`.

## 7. Modes défi

Par niveau, après la victoire : vagues sans fin, budget limité, tours interdites. Une liste de règles dans le fichier du niveau, lue par `GameScene` au lancement.
