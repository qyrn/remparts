<div align="center">

<img src="resources/icon.svg" width="110" height="110" alt="Icône Remparts" />

# Remparts

Un tower defense médiéval-fantastique en vue 3/4, qui se joue dans le navigateur.

[![Navigateur](https://img.shields.io/badge/navigateur-web-76ad45?style=for-the-badge)](#-installation)
![Phaser](https://img.shields.io/badge/Phaser-4-5f3b1d?style=for-the-badge)

<br />

<img src="docs/hero.png" width="600" alt="Une partie en cours : des gobelins sur le chemin de terre, bloqués par des soldats devant une tour d'archers, une caserne, un sanctum arcanique et un canon nain" />

</div>

<br />

J'en avais marre de voir mon pote galérer à monter un tower defense avec son IA. Alors j'ai fait Remparts : les bases du jeu qui tournent déjà, et une doc assez carrée pour que son IA reprenne le projet sans tout relire.

## 🏰 Construis tes défenses

Les ennemis suivent un chemin de terre, et le long du chemin y'a des emplacements en pierre. Clique sur un emplacement, un petit menu en cercle s'ouvre avec les quatre tours et leur prix. Passe la souris sur une tour pour voir sa portée au sol et ses stats.

- Archers : ça tire vite, parfait contre les gobelins
- Caserne : trois soldats sortent et bloquent les ennemis sur le chemin
- Sanctum arcanique : de la magie qui passe à travers les armures
- Canon nain : lent, mais l'obus explose en zone

Clique sur une tour déjà posée pour la monter de niveau (trois niveaux par tour, elle change de look à chaque fois) ou pour la revendre.

## 👹 Tiens les vagues

Le drapeau rouge avec la tête de mort, à l'entrée du chemin, lance la première vague. Ensuite un anneau doré se vide autour du drapeau avant la vague suivante, et si tu la lances avant la fin, tu gagnes une pièce par seconde restante.

En face, y'a des gobelins rapides, des orcs cuirassés qui encaissent les flèches, et des ogres qui te coûtent trois vies s'ils passent. Le bouton `x1` en haut à droite passe le jeu en `x2` quand ça traîne un peu.

Tiens les six vagues et tu gagnes jusqu'à trois étoiles selon les vies qu'il te reste. Si tu tombes à zéro, "Rejouer" relance le niveau direct.

## 📥 Installation

Le plus simple, c'est de jouer direct en ligne sur https://remparts-nine.vercel.app, rien à installer. Le site se met à jour tout seul à chaque push sur `main`.

Pour le lancer chez toi, il te faut Node.js et pnpm, puis dans le dossier du projet :

```bash
pnpm install
pnpm dev
```

Ouvre http://127.0.0.1:5180 et c'est parti !

## 🔒 Et tes données ?

Rien ne sort de ton PC et rien n'est enregistré : le jeu tourne en local, sans compte, et une partie repart de zéro à chaque rechargement. Même les polices sont livrées avec le jeu.

---

<details>
<summary><h2>🛠️ Pour bidouiller le code</h2></summary>

Phaser 4, TypeScript strict, Vite, Biome. Testé avec Node 26 et pnpm 12. Tous les visuels sont dessinés en code au lancement, y'a aucune image à gérer.

```bash
pnpm install     # dépendances
pnpm dev         # serveur de dev sur http://127.0.0.1:5180
pnpm format      # formatage et corrections Biome
pnpm typecheck   # vérification TypeScript
pnpm lint        # lint Biome
pnpm build       # build de prod dans dist/
```

En dev, `window.remparts` donne accès au jeu depuis la console du navigateur.

Pour une IA (ou un humain) qui reprend le projet, tout part de [`AGENTS.md`](AGENTS.md), que lisent Codex, Cursor et les autres (`CLAUDE.md` l'importe pour Claude Code) :

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) : comment le jeu est découpé et comment une frame se déroule
- [`docs/RECETTES.md`](docs/RECETTES.md) : ajouter un ennemi, une tour, un niveau, une vague
- [`docs/ROADMAP.md`](docs/ROADMAP.md) : la suite conseillée (héros, sorts, carte du monde) et où la brancher

| Dossier | Rôle |
|---|---|
| `src/config/` | Stats, coûts, niveaux et vagues : tout l'équilibrage |
| `src/art/` | Dessin des textures en code, palette de couleurs |
| `src/scenes/` | Chargement, niveau, HUD |
| `src/systems/` | Champ de bataille, vagues, or et vies, chemins |
| `src/entities/` | Ennemis, soldats, tours, projectiles, emplacements |
| `src/ui/` | Menu circulaire, info-bulles, portée, drapeau de vague |
| `docs/` | Doc du projet et capture du README |

</details>
