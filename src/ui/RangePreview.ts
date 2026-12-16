import Phaser from "phaser";
import { PALETTE } from "../art/palette";
import { PERSPECTIVE_Y_SCALE } from "../config/balance";
import type { Point } from "../types/definitions";

const PREVIEW_DEPTH = 2;

export class RangePreview extends Phaser.GameObjects.Graphics {
  constructor(scene: Phaser.Scene) {
    super(scene);
    this.setDepth(PREVIEW_DEPTH);
    scene.add.existing(this);
  }

  showAround(center: Point, range: number) {
    this.clear();
    this.fillStyle(PALETTE.cloth, 0.16);
    this.fillEllipse(center.x, center.y, range * 2, range * 2 * PERSPECTIVE_Y_SCALE);
    this.lineStyle(2, PALETTE.cloth, 0.7);
    this.strokeEllipse(center.x, center.y, range * 2, range * 2 * PERSPECTIVE_Y_SCALE);
  }

  hide() {
    this.clear();
  }
}
