# Recettes

Chaque recette liste les fichiers à toucher, dans l'ordre. Après chaque recette : `pnpm format && pnpm typecheck && pnpm lint`, puis vérifier en jouant (`pnpm dev`).

## Ajouter un ennemi

1. `src/types/definitions.ts` : ajouter le nom à `EnemyKind` (ex. `"wolf"`)
2. `src/config/enemies.ts` : ajouter l'entrée dans `ENEMIES` en partant de `...GROUND_WALKER` (pv, vitesse en px/s, armure 0 à 1, résistance magique 0 à 1, or gagné, vies retirées, dégâts de mêlée, `bodyRadius` qui place la barre de vie et le point d'impact). Capacités optionnelles : `isFlying: true` (ignoré par les soldats et les canons de base), `healAura` (soigne les alliés autour), `splitsInto` (se divise en mourant)
3. `src/art/enemyArt.ts` : écrire `drawWolf(painter, frame)` (canevas 64x64, pieds en `FOOT_Y`, regard vers la droite, `frame` 0 ou 1 pour la marche) et l'ajouter à `ENEMY_PAINTERS`
4. L'utiliser dans une vague d'un niveau (`enemy: "wolf"`)

TypeScript signale tout oubli : `ENEMIES` et `ENEMY_PAINTERS` sont des `Record<EnemyKind, ...>`.

## Ajouter une tour d'attaque

1. `src/types/definitions.ts` : ajouter le nom à `TowerKind`. Si elle tire un nouveau projectile, l'ajouter à `ProjectileKind`
2. `src/config/towers.ts` : entrée `role: "attack"` dans `TOWERS` avec 3 niveaux (`levels`), et l'ajouter à `TOWER_ORDER` (ordre dans le menu circulaire, qui gère n'importe quel nombre de boutons)
3. `src/art/towerArt.ts` : écrire `drawXxxTower(painter, levelIndex)` sur le canevas 96x140 (le dessin est décalé de `HEADROOM` vers le bas pour laisser de la place aux toits), base au sol en `BASE_Y`, commencer par `foundation(painter)`, et l'ajouter à `TOWER_PAINTERS`
4. Ajouter ses deux `specializations` (niveau 4) dans la config et leur dessin dans `SPECIALIZATION_PAINTERS` (`towerArt.ts`, clé = `id` de la spécialisation). Une spécialisation d'attaque peut avoir un effet à l'impact (`onHit` : `slow`, `chain`) et une compétence à recharge (`ability` : `volley`, `heavyShot`). Un nouvel effet = un nouveau cas dans `AttackTower.strike`, une nouvelle compétence = un nouveau cas dans `AttackTower.useAbility`
5. Nouveau projectile : vitesse dans `PROJECTILE_SPEED` (`balance.ts`), hauteur de tir dans `MUZZLE_HEIGHT` (`AttackTower.ts`), texture dans `propArt.ts` (`registerPropTextures`). S'il est guidé, ajouter le type à `HomingKind` dans `HomingProjectile.ts`

## Changer le look des soldats

Chaque niveau de caserne a un `soldierLook` (`footman`, `militia`, `paladin`, `berserker`). Les tenues sont dans `OUTFITS` de `src/art/soldierArt.ts`. Ajouter un look : le nom dans `SoldierLook` (`definitions.ts`) puis une entrée dans `OUTFITS`.

## Ajouter un sort

1. `SpellId` dans `definitions.ts`, puis `SPELLS` et `SPELL_ORDER` dans `src/config/spells.ts` (les chiffres du sort vont dans une constante à côté, comme `FIRE_RAIN`)
2. Icône 40x40 dans `propArt.ts` (`TEXTURE_KEYS.spellIcon`)
3. L'effet dans `SpellCaster.cast` (`src/systems/SpellCaster.ts`). Le bouton apparaît tout seul dans la barre de sorts

## Ajouter un héros

1. `HeroId` dans `definitions.ts`, puis `HEROES` et `HERO_ORDER` dans `src/config/heroes.ts` (stats, gain par niveau, compétence)
2. Son dessin dans `src/art/heroArt.ts` : une fonction `drawX(painter, frame)` ajoutée à `HERO_PAINTERS`. Le portrait rond et l'animation de marche sont générés tout seuls
3. La carte du choix des héros apparaît toute seule. Une compétence d'un nouveau genre : un cas dans `HeroAbility` et dans `Hero.applyAbility`, plus une couleur dans `ABILITY_COLORS`
4. Paliers d'XP communs à tous : `HERO_XP_THRESHOLDS`. L'XP gagnée = les dégâts infligés

Le héros se pilote avec `HeroController` (clic sur lui ou son portrait, puis sur la carte). Les compétences partent toutes seules : au corps à corps autour du héros, à distance autour de sa cible.

## Ajouter une tour au comportement spécial

Exemple : une tour qui ralentit.
1. Créer `src/entities/towers/FrostTower.ts` qui étend `Tower` (implémenter `update` et `onUpgraded`)
2. Ajouter un nouveau `role` dans `TowerDefinition` (`definitions.ts`) avec son type de niveau
3. Brancher la création dans `createTower.ts` (un `if` par `role`)
4. Si l'effet touche les ennemis (ralentissement, poison), ajouter la méthode dans `Enemy.ts` (ex. `applySlow(ratio, durationMs)`) et la consommer dans `Enemy.walk`

## Ajouter un niveau

1. Copier `src/config/levels/meadowPass.ts` vers un nouveau fichier, changer `id` (sert de graine pour l'herbe et de clé de sauvegarde, ne plus y toucher une fois publié), `name` et `description` (affichée sur la carte)
2. `paths` : points en pixels monde (1280x720), premier et dernier point hors écran (ex. x = -40 ou 1320)
3. `buildSlots` : à environ 70 px du centre du chemin, jamais dessus. Le HUD occupe le coin haut gauche (x < 430, y < 65) et le bouton de vitesse le coin haut droit
4. `waveCallPosition` : près de l'entrée du chemin, dans l'écran. `heroSpawn` : à côté du chemin, loin du bas gauche (portrait et sorts)
5. `decor` : arbres et rochers hors chemin et hors emplacements
6. `mapPosition` : où il apparaît sur la carte du monde (pixels de la carte, 1280x720). La route pointillée relie les niveaux dans l'ordre de `LEVELS`, les forêts et montagnes s'écartent toutes seules de la route
7. L'ajouter à `LEVELS` dans `src/config/levels/index.ts`. Il se débloque quand le niveau d'avant est gagné
8. Pour le tester sans gagner les autres : dans la console, `remparts.scene.start('hero-select', { levelIndex: 2 })`

Astuce placement : lancer `pnpm dev`, puis dans la console `remparts.scene.getScene('game').input.on('pointerdown', p => console.log(Math.round(p.worldX), Math.round(p.worldY)))` et cliquer sur la carte pour relever des coordonnées.

## Modifier les vagues

Dans le fichier du niveau, `waves` est une liste. Chaque vague a des `groups` qui tournent en parallèle :
- `delayMs` : départ du groupe après le début de la vague
- `count` ennemis espacés de `intervalMs`
- `pathIndex` : quel chemin (0 s'il n'y en a qu'un)

Quand tout est apparu, le compte à rebours `WAVE_COUNTDOWN_MS` démarre. Le joueur peut lancer la suivante avant et gagne `EARLY_CALL_GOLD_PER_SECOND` par seconde restante.

## Équilibrage

Tout est dans `src/config/` : coûts et stats des tours, stats des ennemis, or et vies de départ par niveau, constantes globales dans `balance.ts` (revente à 60 %, seuils des étoiles, vitesses x1/x2). Ne jamais mettre un chiffre de gameplay dans une entité.

## Changer un visuel

1. Les couleurs viennent de `PALETTE` (`src/art/palette.ts`). Changer une couleur là la change partout
2. Primitives dispo dans `drawHelpers.ts` : `polygon`, `ellipse`, `rect`, `cylinder` (volume rond en 3/4), `groundShadow`, `stoneCourses` (joints de pierre), `fillShape`, `strokeShape`
3. Dessiner le contour avec les primitives (paramètre `outline` à `true` par défaut), ombrer le côté droit avec la teinte `*Dark`
4. Remplacer par de vraies images plus tard : charger le PNG dans un `preload()` de `BootScene` avec la même clé que `TEXTURE_KEYS` et retirer l'appel `bakeTexture` correspondant. Le reste du code ne change pas

## Ajouter un texte d'interface

Style dans `TEXT_STYLES` (`src/ui/textStyles.ts`), police titre `FONTS.display`, police texte `FONTS.body`. Français, tutoiement, ton détendu, pas d'emoji.

## Ajouter un bruitage

1. `src/audio/SoundBoard.ts` : ajouter le nom à `SoundName` et sa recette dans `RECIPES` (des `tones` = oscillateurs avec fréquence de départ et d'arrivée, des `noises` = bruit filtré, chacun avec durée, volume et délai)
2. L'appeler là où l'action se passe : `soundBoard.play("nom")`
3. Le son ne démarre qu'après un premier clic du joueur (règle des navigateurs), c'est géré dans `main.ts`
