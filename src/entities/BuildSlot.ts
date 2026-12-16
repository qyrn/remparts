import type Phaser from "phaser";
import { TEXTURE_KEYS } from "../art/textureKeys";
import type { Point } from "../types/definitions";
import type { Tower } from "./towers/Tower";

const SLOT_DEPTH = 1;
const HOVER_TINT = 0xfff2c8;
const HIT_ZONE_WIDTH = 76;
const HIT_ZONE_HEIGHT = 110;

export class BuildSlot {
  private builtTower: Tower | null = null;
  private readonly marker: Phaser.GameObjects.Image;

  constructor(
    scene: Phaser.Scene,
    readonly position: Point,
    onPick: (slot: BuildSlot) => void,
  ) {
    this.marker = scene.add
      .image(position.x, position.y, TEXTURE_KEYS.buildSlot)
      .setOrigin(0.5, 0.55)
      .setDepth(SLOT_DEPTH);
    const hitZone = scene.add
      .zone(position.x, position.y - HIT_ZONE_HEIGHT / 2 + 18, HIT_ZONE_WIDTH, HIT_ZONE_HEIGHT)
      .setDepth(position.y + 1)
      .setInteractive({ useHandCursor: true });
    hitZone.on("pointerover", () => this.marker.setTint(HOVER_TINT));
    hitZone.on("pointerout", () => this.marker.clearTint());
    hitZone.on("pointerdown", () => onPick(this));
  }

  get tower(): Tower | null {
    return this.builtTower;
  }

  placeTower(tower: Tower) {
    this.builtTower = tower;
  }

  clearTower() {
    this.builtTower?.destroy();
    this.builtTower = null;
  }
}
