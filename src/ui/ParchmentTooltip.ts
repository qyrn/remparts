import Phaser from "phaser";
import { PALETTE } from "../art/palette";
import { WORLD_WIDTH } from "../config/balance";
import { TEXT_STYLES } from "./textStyles";

const PADDING = 10;
const HUD_SAFE_TOP = 70;

export interface TooltipAnchor {
  x: number;
  aboveY: number;
  belowY: number;
}

export class ParchmentTooltip extends Phaser.GameObjects.Container {
  private readonly background: Phaser.GameObjects.Graphics;
  private readonly title: Phaser.GameObjects.Text;
  private readonly bodyText: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    this.background = scene.add.graphics();
    this.title = scene.add.text(0, 0, "", TEXT_STYLES.tooltipTitle).setOrigin(0.5, 0);
    this.bodyText = scene.add.text(0, 0, "", TEXT_STYLES.tooltipBody).setOrigin(0.5, 0);
    this.add([this.background, this.title, this.bodyText]);
    this.setVisible(false);
    scene.add.existing(this);
  }

  showAt(anchor: TooltipAnchor, title: string, body: string) {
    this.title.setText(title);
    this.bodyText.setText(body);
    const width = Math.max(this.title.width, this.bodyText.width) + PADDING * 2;
    const height = this.title.height + this.bodyText.height + PADDING * 2 - 4;
    this.title.setPosition(0, -height + PADDING - 2);
    this.bodyText.setPosition(0, -height + PADDING + this.title.height - 4);
    this.background.clear();
    this.background.fillStyle(PALETTE.parchment, 1);
    this.background.fillRoundedRect(-width / 2, -height, width, height, 6);
    this.background.lineStyle(3, PALETTE.outline, 1);
    this.background.strokeRoundedRect(-width / 2, -height, width, height, 6);
    const fitsAbove = anchor.aboveY - height >= HUD_SAFE_TOP;
    const bottomY = fitsAbove ? anchor.aboveY : anchor.belowY + height;
    const halfWidth = width / 2;
    const x = Math.min(Math.max(anchor.x, halfWidth + 4), WORLD_WIDTH - halfWidth - 4);
    this.setPosition(x, bottomY);
    this.setVisible(true);
  }

  hide() {
    this.setVisible(false);
  }
}
