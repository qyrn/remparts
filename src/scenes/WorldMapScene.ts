import Phaser from "phaser";
import { CSS_COLORS, PALETTE } from "../art/palette";
import { TEXTURE_KEYS } from "../art/textureKeys";
import { WORLD_WIDTH } from "../config/balance";
import { LEVELS } from "../config/levels";
import { progressStore } from "../systems/ProgressStore";
import type { LevelDefinition, Point } from "../types/definitions";
import { ParchmentTooltip } from "../ui/ParchmentTooltip";
import { TEXT_STYLES } from "../ui/textStyles";
import type { HeroSelectSceneData } from "./HeroSelectScene";
import { SCENE_KEYS } from "./sceneKeys";

const NODE_RADIUS = 24;
const DASH_LENGTH = 12;
const DASH_GAP = 9;
const MAX_STARS = 3;

export class WorldMapScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.worldMap);
  }

  create() {
    this.add.image(0, 0, TEXTURE_KEYS.worldMap).setOrigin(0, 0);
    this.add.text(WORLD_WIDTH / 2, 62, "La vallée d'Ardemont", TEXT_STYLES.banner).setOrigin(0.5);
    this.drawRoutes();
    const tooltip = new ParchmentTooltip(this);
    LEVELS.forEach((level, index) => {
      this.createNode(level, index, tooltip);
    });
    this.createStarCounter();
  }

  private drawRoutes() {
    const route = this.add.graphics();
    LEVELS.forEach((level, index) => {
      const next = LEVELS[index + 1];
      if (!next) {
        return;
      }
      const reached = progressStore.isUnlocked(index + 1);
      route.lineStyle(6, reached ? PALETTE.roofRedDark : PALETTE.woodDark, reached ? 0.9 : 0.35);
      this.strokeDashed(route, level.mapPosition, next.mapPosition);
    });
  }

  private strokeDashed(route: Phaser.GameObjects.Graphics, from: Point, to: Point) {
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    const directionX = (to.x - from.x) / length;
    const directionY = (to.y - from.y) / length;
    for (
      let travelled = NODE_RADIUS;
      travelled < length - NODE_RADIUS;
      travelled += DASH_LENGTH + DASH_GAP
    ) {
      const end = Math.min(travelled + DASH_LENGTH, length - NODE_RADIUS);
      route.lineBetween(
        from.x + directionX * travelled,
        from.y + directionY * travelled,
        from.x + directionX * end,
        from.y + directionY * end,
      );
    }
  }

  private createNode(level: LevelDefinition, index: number, tooltip: ParchmentTooltip) {
    const unlocked = progressStore.isUnlocked(index);
    const stars = progressStore.starsFor(level.id);
    const { x, y } = level.mapPosition;
    const node = this.add.container(x, y);
    const fill = !unlocked ? PALETTE.stone : stars > 0 ? PALETTE.royalBlue : PALETTE.roofRed;
    const disc = this.add.circle(0, 0, NODE_RADIUS, fill).setStrokeStyle(4, PALETTE.outline);
    const label = this.add
      .text(0, 0, `${index + 1}`, {
        ...TEXT_STYLES.button,
        color: unlocked ? CSS_COLORS.white : CSS_COLORS.parchment,
      })
      .setOrigin(0.5);
    node.add([disc, label]);
    for (let starIndex = 0; starIndex < MAX_STARS; starIndex += 1) {
      const earned = starIndex < stars;
      node.add(
        this.add
          .star(
            (starIndex - 1) * 22,
            NODE_RADIUS + 14,
            5,
            5,
            10,
            earned ? PALETTE.gold : PALETTE.parchmentDark,
          )
          .setStrokeStyle(2, PALETTE.outline),
      );
    }
    if (unlocked && stars === 0) {
      this.tweens.add({
        targets: node,
        scale: 1.12,
        duration: 700,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    }
    disc.setInteractive({ useHandCursor: unlocked });
    disc.on("pointerover", () =>
      tooltip.showAt(
        { x, aboveY: y - NODE_RADIUS - 10, belowY: y + NODE_RADIUS + 30 },
        level.name,
        unlocked
          ? `${level.description}\n${level.waves.length} vagues, ${level.startGold} pièces au départ`
          : "Gagne le niveau d'avant pour débloquer celui-ci",
      ),
    );
    disc.on("pointerout", () => tooltip.hide());
    disc.on("pointerdown", () => {
      if (!unlocked) {
        return;
      }
      const data: HeroSelectSceneData = { levelIndex: index };
      this.scene.start(SCENE_KEYS.heroSelect, data);
    });
  }

  private createStarCounter() {
    const total = LEVELS.length * MAX_STARS;
    const x = WORLD_WIDTH - 150;
    const y = 662;
    this.add.circle(x, y, 26, PALETTE.woodDark).setStrokeStyle(3, PALETTE.outline);
    this.add.star(x, y, 5, 8, 17, PALETTE.gold).setStrokeStyle(2, PALETTE.outline);
    this.add
      .text(x + 36, y, `${progressStore.totalStars} / ${total}`, TEXT_STYLES.hudValue)
      .setOrigin(0, 0.5);
  }
}
