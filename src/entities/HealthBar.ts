import Phaser from "phaser";
import { PALETTE } from "../art/palette";

const BAR_WIDTH = 26;
const BAR_HEIGHT = 4;

export class HealthBar extends Phaser.GameObjects.Graphics {
  constructor(
    scene: Phaser.Scene,
    private readonly offsetY: number,
  ) {
    super(scene);
  }

  showRatio(ratio: number) {
    this.clear();
    if (ratio >= 1 || ratio <= 0) {
      return;
    }
    const left = -BAR_WIDTH / 2;
    this.fillStyle(PALETTE.outline, 1);
    this.fillRect(left - 1, this.offsetY - 1, BAR_WIDTH + 2, BAR_HEIGHT + 2);
    this.fillStyle(PALETTE.heart, 1);
    this.fillRect(left, this.offsetY, BAR_WIDTH, BAR_HEIGHT);
    this.fillStyle(PALETTE.leafLight, 1);
    this.fillRect(left, this.offsetY, BAR_WIDTH * ratio, BAR_HEIGHT);
  }
}
