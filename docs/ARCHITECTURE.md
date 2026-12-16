# Architecture

## Démarrage

1. `main.ts` attend le chargement des polices (Grenze Gotisch pour les titres, Alegreya Sans pour le reste), sinon Phaser mesure les textes avec la mauvaise police
2. `BootScene` dessine toutes les textures une fois (`register*Textures`) puis lance `WorldMapScene`. Un clic sur un niveau lance `HeroSelectScene` avec `{ levelIndex }`, qui lance `GameScene` avec `{ levelIndex, heroId }`. L'écran de fin propose de rejouer ou de revenir à la carte. À la victoire, `GameScene` enregistre les étoiles dans `progressStore` (`systems/ProgressStore.ts`, `localStorage` relu et validé au démarrage)
3. `GameScene.create` construit le niveau et lance `HudScene` par-dessus avec un objet `HudSceneData`

## Qui possède quoi

```
GameScene
├── GameState        or, vies, fin de partie (EventEmitter)
├── Battlefield      liste des ennemis, tours et projectiles + règles d'interaction
│   ├── Enemy[]
│   ├── Tower[]      AttackTower ou BarracksTower (qui possède ses Soldier[])
│   └── ActiveProjectile[]  HomingProjectile (flèche, éclair) ou Shell (obus)
├── WaveManager      planning des apparitions, compte à rebours, victoire
├── BuildSlot[]      emplacements cliquables, chacun garde sa tour
├── SlotMenuController + RingMenu   menu circulaire construire / améliorer / vendre
└── WaveCallButton   drapeau pour lancer la vague suivante (bonus d'or si en avance)

HudScene (scène parallèle) : vies, or, vague, bouton de vitesse, écran Victoire/Défaite
```

## Boucle d'une frame

`GameScene.update(time, delta)` :
1. `scaledDelta = delta * vitesse` (x1 ou x2)
2. `waveManager.update` : fait apparaître les ennemis dus, gère le compte à rebours, déclare la victoire
3. `battlefield.update` : tours (tir) puis projectiles (impact) puis ennemis (marche ou combat), puis `settleFallenEnemies` qui donne l'or des morts et retire les vies des fuyards
4. `spellCaster.update` puis `hero.update` : recharges des sorts, déplacement, combat et compétence du héros
5. `waveCallButton.refresh` : affichage du drapeau et de l'anneau de compte à rebours

Tout est piloté par `deltaMs`. Les tweens servent seulement au visuel (rebond, fondu), jamais à la logique, sauf la vitesse des tweens qui suit `tweens.timeScale`.

## Flux d'événements

`GameState` émet `GAME_EVENTS` (`gold-changed`, `lives-changed`, `wave-changed`, `game-over`). Le HUD et le menu circulaire s'y abonnent. `HudScene` retire tous les écouteurs à son arrêt. Pour rejouer, `HudScene` appelle `onRestart`, qui stoppe le HUD et relance `GameScene` (tout est recréé, rien ne survit).

## Chemins et déplacement

- Un niveau a une ou plusieurs `paths` (listes de points). `PathRoute` précalcule les longueurs et donne `positionAt(distance)`
- Un ennemi stocke seulement la distance parcourue (`progress`). Les tours visent l'ennemi en tête (plus grand `progress`) dans leur portée
- Le premier et le dernier point d'un chemin sont hors écran pour que les ennemis entrent et sortent proprement
- `Battlefield.rallyPointNear` trouve le point de chemin le plus proche d'une caserne : c'est là que vont ses soldats

## Combat

- Dégâts `physical` réduits par `armor` (0 à 1), dégâts `magic` réduits par `magicResist`
- Blocage : un soldat "réclame" un ennemi libre avec `enemy.claimBlock(soldier)`. Un ennemi bloqué s'arrête et tape son bloqueur. D'autres soldats peuvent l'attaquer sans le bloquer
- Quand un soldat meurt, il libère sa cible, attend `respawnMs`, puis réapparaît à la porte de la caserne
- L'obus vise la position prédite de la cible à l'arrivée (`predictPosition`) et fait des dégâts de zone à l'impact

## Vue 3/4 (perspective)

- Le sol est vu de biais : les cercles deviennent des ellipses aplaties par `PERSPECTIVE_Y_SCALE` (0.72)
- `perspectiveDistance` divise l'écart vertical par ce facteur : la portée affichée (ellipse) et la portée réelle coïncident
- Les sprites ont leur origine aux pieds (`SPRITE_ORIGIN`) et une profondeur égale à leur y : ce qui est plus bas à l'écran passe devant
- Les volumes sont dessinés avec une face avant + un dessus en ellipse (`cylinder` dans `drawHelpers.ts`), lumière venant de la gauche (côté droit plus sombre)

## Rendu procédural

- Chaque `*Art.ts` dessine dans un `Graphics` hors scène puis `generateTexture(clé, largeur, hauteur)`
- Les clés sont centralisées dans `TEXTURE_KEYS` (`art/textureKeys.ts`)
- Style : contour brun foncé épais (`OUTLINE_WIDTH` 3px), aplats saturés, une ombre portée ellipse sous chaque objet
- Animation de marche = 2 textures alternées (`enemy-<kind>-walk`, `soldier-walk`)
- Le terrain est une seule texture 1280x720 par niveau, générée avec un aléatoire déterministe (même niveau = même herbe)

## Profondeurs utilisées

| Valeur | Contenu |
|---|---|
| 0 | terrain |
| 1 à 2 | emplacements, aperçu de portée, traces d'explosion |
| y | décor, tours, ennemis, soldats |
| 12000 | projectiles |
| 15000 | effets (explosions, or gagné) |
| 18000 | drapeau de vague |
| 20000 | menu circulaire et info-bulles |
