import type Phaser from "phaser";
import { PALETTE } from "../art/palette";
import { TEXTURE_KEYS } from "../art/textureKeys";
import { WORLD_HEIGHT } from "../config/balance";
import type { Hero } from "../entities/Hero";
import { ParchmentTooltip } from "./ParchmentTooltip";
import { TEXT_STYLES } from "./textStyles";

const CENTER_X = 58;
const CENTER_Y = WORLD_HEIGHT - 74;
const RADIUS = 40;
const BAR_WIDTH = 84;

export class HeroPortrait {
  private readonly bars: Phaser.GameObjects.Graphics;
  private readonly shade: Phaser.GameObjects.Graphics;
  private readonly levelLabel: Phaser.GameObjects.Text;

  constructor(
    scene: Phaser.Scene,
    private readonly hero: Hero,
    onClick: () => void,
  ) {
    const frame = scene.add
      .circle(CENTER_X, CENTER_Y, RADIUS + 4, PALETTE.woodDark)
      .setStrokeStyle(4, PALETTE.outline);
    const portrait = scene.add.image(
      CENTER_X,
      CENTER_Y,
      TEXTURE_KEYS.heroPortrait(hero.definition.id),
    );
    portrait.setDisplaySize(RADIUS * 2, RADIUS * 2);
    this.shade = scene.add.graphics();
    this.bars = scene.add.graphics();
    scene.add
      .circle(CENTER_X + 30, CENTER_Y - 30, 13, PALETTE.gold)
      .setStrokeStyle(3, PALETTE.outline);
    this.levelLabel = scene.add
      .text(CENTER_X + 30, CENTER_Y - 30, "1", TEXT_STYLES.tooltipBody)
      .setOrigin(0.5);
    const tooltip = new ParchmentTooltip(scene);
    frame.setInteractive({ useHandCursor: true });
    frame.on("pointerdown", onClick);
    frame.on("pointerover", () =>
      tooltip.showAt(
        { x: CENTER_X + 90, aboveY: CENTER_Y - RADIUS - 10, belowY: CENTER_Y },
        `${hero.definition.name}, ${hero.definition.title}`,
        `${hero.definition.description}\nCompétence : ${hero.definition.abilityName}\nClique ici ou sur le héros, puis sur la carte pour le déplacer`,
      ),
    );
    frame.on("pointerout", () => tooltip.hide());
  }

  refresh() {
    this.levelLabel.setText(`${this.hero.levelNumber}`);
    this.shade.clear();
    const respawn = this.hero.respawnRatio;
    if (respawn > 0) {
      this.shade.fillStyle(PALETTE.outline, 0.7);
      this.shade.slice(
        CENTER_X,
        CENTER_Y,
        RADIUS,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * respawn,
        false,
      );
      this.shade.fillPath();
    }
    const left = CENTER_X - BAR_WIDTH / 2;
    const top = CENTER_Y + RADIUS + 8;
    this.bars.clear();
    this.bars.fillStyle(PALETTE.outline, 1);
    this.bars.fillRect(left - 2, top - 2, BAR_WIDTH + 4, 16);
    this.bars.fillStyle(PALETTE.heart, 1);
    this.bars.fillRect(left, top, BAR_WIDTH * Math.max(0, this.hero.hpRatio), 7);
    this.bars.fillStyle(PALETTE.arcane, 1);
    this.bars.fillRect(left, top + 8, BAR_WIDTH * this.hero.xpRatio, 4);
    const ability = this.hero.abilityCooldownRatio;
    this.bars.lineStyle(4, PALETTE.gold, ability > 0 ? 0.35 : 1);
    this.bars.beginPath();
    this.bars.arc(
      CENTER_X,
      CENTER_Y,
      RADIUS + 4,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * (1 - ability),
      false,
    );
    this.bars.strokePath();
  }
}
