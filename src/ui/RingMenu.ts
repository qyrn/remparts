import type Phaser from "phaser";
import { PALETTE } from "../art/palette";
import { TEXTURE_KEYS } from "../art/textureKeys";
import { soundBoard } from "../audio/SoundBoard";
import type { Point } from "../types/definitions";
import { ParchmentTooltip } from "./ParchmentTooltip";
import { RangePreview } from "./RangePreview";
import { TEXT_STYLES } from "./textStyles";

export interface RingMenuAction {
  textureKey: string;
  iconScale: number;
  price: number | null;
  title: string;
  description: string;
  previewRange: number | null;
  isAvailable: () => boolean;
  onSelect: () => void;
}

const RING_RADIUS = 66;
const BUTTON_RADIUS = 26;
const MENU_DEPTH = 20000;

interface RingButton {
  container: Phaser.GameObjects.Container;
  action: RingMenuAction;
}

export class RingMenu {
  private readonly root: Phaser.GameObjects.Container;
  private readonly tooltip: ParchmentTooltip;
  private readonly rangePreview: RangePreview;
  private buttons: RingButton[] = [];
  private center: Point = { x: 0, y: 0 };
  private baseRange: number | null = null;

  constructor(private readonly scene: Phaser.Scene) {
    this.root = scene.add.container(0, 0).setDepth(MENU_DEPTH).setVisible(false);
    this.tooltip = new ParchmentTooltip(scene);
    this.tooltip.setDepth(MENU_DEPTH + 1);
    this.rangePreview = new RangePreview(scene);
  }

  get isOpen(): boolean {
    return this.root.visible;
  }

  open(center: Point, actions: readonly RingMenuAction[], baseRange: number | null) {
    this.close();
    this.center = center;
    this.baseRange = baseRange;
    this.root.setPosition(center.x, center.y - 30);
    const ring = this.scene.add.graphics();
    ring.lineStyle(4, PALETTE.outline, 0.55);
    ring.strokeCircle(0, 0, RING_RADIUS);
    this.root.add(ring);
    const startAngle = actions.length === 4 ? (-3 * Math.PI) / 4 : -Math.PI / 2;
    actions.forEach((action, index) => {
      const angle = startAngle + (2 * Math.PI * index) / actions.length;
      const button = this.createButton(
        action,
        Math.cos(angle) * RING_RADIUS,
        Math.sin(angle) * RING_RADIUS,
      );
      this.buttons.push({ container: button, action });
      this.root.add(button);
    });
    this.showBaseRange();
    this.refresh();
    this.root.setVisible(true).setScale(0.6).setAlpha(0);
    this.scene.tweens.add({
      targets: this.root,
      scale: 1,
      alpha: 1,
      duration: 140,
      ease: "Back.easeOut",
    });
  }

  refresh() {
    for (const { container, action } of this.buttons) {
      container.setAlpha(action.isAvailable() ? 1 : 0.45);
    }
  }

  close() {
    this.root.removeAll(true);
    this.root.setVisible(false);
    this.buttons = [];
    this.tooltip.hide();
    this.rangePreview.hide();
  }

  private createButton(action: RingMenuAction, x: number, y: number): Phaser.GameObjects.Container {
    const button = this.scene.add.container(x, y);
    const disc = this.scene.add
      .circle(0, 0, BUTTON_RADIUS, PALETTE.parchment)
      .setStrokeStyle(3, PALETTE.outline);
    const icon = this.scene.add.image(0, 2, action.textureKey).setScale(action.iconScale);
    button.add([disc, icon]);
    if (action.price !== null) {
      const coin = this.scene.add.image(-12, BUTTON_RADIUS + 4, TEXTURE_KEYS.coin).setScale(0.5);
      const price = this.scene.add
        .text(-4, BUTTON_RADIUS + 4, `${action.price}`, TEXT_STYLES.price)
        .setOrigin(0, 0.5);
      button.add([coin, price]);
    }
    disc.setInteractive({ useHandCursor: true });
    disc.on("pointerover", () => {
      disc.setFillStyle(PALETTE.cloth);
      this.tooltip.showAt(
        {
          x: this.root.x,
          aboveY: this.root.y - RING_RADIUS - BUTTON_RADIUS - 8,
          belowY: this.root.y + RING_RADIUS + BUTTON_RADIUS + 22,
        },
        action.title,
        action.description,
      );
      if (action.previewRange !== null) {
        this.rangePreview.showAround(this.center, action.previewRange);
      }
    });
    disc.on("pointerout", () => {
      disc.setFillStyle(PALETTE.parchment);
      this.tooltip.hide();
      this.showBaseRange();
    });
    disc.on("pointerdown", () => {
      if (action.isAvailable()) {
        action.onSelect();
      } else {
        soundBoard.play("denied");
        this.scene.tweens.add({ targets: button, x: x + 4, duration: 50, yoyo: true, repeat: 2 });
      }
    });
    return button;
  }

  private showBaseRange() {
    if (this.baseRange === null) {
      this.rangePreview.hide();
      return;
    }
    this.rangePreview.showAround(this.center, this.baseRange);
  }
}
