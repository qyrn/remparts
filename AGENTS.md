# Remparts

Tower defense médiéval-fantastique en vue 3/4, jouable dans le navigateur. Phaser 4 + TypeScript strict + Vite. Tous les visuels sont dessinés en code au démarrage (aucune image dans le repo).

Lis ensuite, selon la tâche :
- `docs/ARCHITECTURE.md` : boucle de jeu, flux de données, perspective, profondeur
- `docs/RECETTES.md` : ajouter un ennemi, une tour, un niveau, une vague, un visuel
- `docs/ROADMAP.md` : prochaines fonctionnalités et où les brancher

## Commandes

- `pnpm install` puis `pnpm dev` : http://127.0.0.1:5180
- En ligne : https://remparts-nine.vercel.app (Vercel, redéployé à chaque push sur `main`, ne jamais lancer `vercel deploy` en plus)
- `pnpm typecheck` / `pnpm lint` / `pnpm format` (Biome) / `pnpm build`
- Avant de rendre une tâche : `pnpm format && pnpm typecheck && pnpm lint && pnpm build`
- Pas de tests auto : on vérifie en jouant. En dev, `window.remparts` donne le `Phaser.Game` (console : `remparts.scene.getScene('game')`)

## Carte des fichiers

- `src/main.ts` : charge les polices puis démarre Phaser (scènes Boot, Game, Hud)
- `src/config/` : toutes les données de jeu (stats, coûts, niveaux, vagues). Équilibrage = ici uniquement
- `src/config/balance.ts` : constantes globales (taille du monde, perspective, revente, vitesses)
- `src/config/levels/` : un fichier par niveau + `index.ts` qui les liste
- `src/types/definitions.ts` : types de toutes les données de config. `types/combat.ts` : interfaces de combat
- `src/art/` : dessin procédural des textures : `towerArt` (tours + spécialisations), `enemyArt`, `soldierArt`, `heroArt` (héros + portraits), `worldMapArt` (carte du monde), `terrainArt`, `propArt` (décor, icônes, projectiles), `characterParts` (jambes, yeux), palette, clés de textures
- `src/scenes/` : `BootScene` (génère les textures), `WorldMapScene` (choix du niveau), `HeroSelectScene` (choix du héros), `GameScene` (le niveau), `HudScene` (HUD + écran de fin)
- `src/systems/` : logique sans visuel propre : `Battlefield` (ennemis, tours, renforts, volants, soins, divisions), `WaveManager`, `GameState`, `PathRoute`, `SpellCaster` (sorts, recharges, ciblage), `ProgressStore` (étoiles et dernier héros, `localStorage`)
- `src/entities/` : objets du monde : `Enemy`, `Soldier`, `Hero` (déplacement, XP, compétence, réapparition), projectiles, `BuildSlot`, `towers/`
- `src/ui/` : menu circulaire (construire, améliorer, spécialiser, vendre), info-bulles, portée, bouton de vague, barre de sorts, portrait et contrôle du héros, choix du drapeau de caserne, textes
- `src/audio/SoundBoard.ts` : bruitages synthétisés en Web Audio (aucun fichier son), `soundBoard.play("nom")`, sourdine gardée dans `localStorage`
- `src/effects/` : effets visuels éphémères (explosion, or gagné, étincelle)
- `src/utils/` : géométrie (portée en perspective), aléatoire déterministe

## Règles du projet

- TypeScript strict, `any` interdit, aucun commentaire dans le code, noms explicites
- Un fichier = une responsabilité. Pas de code mort
- `pnpm` uniquement
- Les chiffres de gameplay vont dans `src/config/`, jamais en dur dans une entité
- Les couleurs passent par `PALETTE` (`src/art/palette.ts`), les textes d'UI par `TEXT_STYLES`
- Textes affichés en français, tutoiement, ton détendu
- Univers 100 % original : aucun nom, perso ou visuel repris d'un jeu existant

## Pièges connus

- Monde fixe 1280x720, mis à l'échelle par `Scale.FIT`. Les coordonnées des niveaux sont en pixels monde
- Portées et rayons en ellipse : toujours utiliser `isWithinRange` / `perspectiveDistance` (`utils/geometry.ts`), jamais `Math.hypot` pour une portée
- Profondeur d'affichage = coordonnée y (`setDepth(this.y)`). UI au-dessus de 10000
- Phaser 4 type les points en `Vector2` : passer par `fillShape` / `strokeShape` de `art/drawHelpers.ts`
- Les ennemis morts ne sont retirés que par `Battlefield.settleFallenEnemies` (c'est là que l'or et les vies bougent)
- `HudScene` tourne en parallèle de `GameScene` et lui parle par callbacks + événements de `GameState`
- Le temps de jeu est accéléré en multipliant `delta` dans `GameScene.update`. Tout ce qui compte le temps doit utiliser ce `deltaMs`, pas `scene.time`
- L'`id` d'un niveau est la clé de sauvegarde des étoiles : le renommer fait perdre la progression des joueurs
