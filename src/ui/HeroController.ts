import Phaser from "phaser";
import { PALETTE } from "../art/palette";
import { soundBoard } from "../audio/SoundBoard";
import type { Hero } from "../entities/Hero";

const ORDER_MARK_DEPTH = 3;

export class HeroController {
  private selected = false;
  private selectionPointerDownTime = -1;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly hero: Hero,
  ) {
    hero.onPicked(() => this.toggleSelection());
    scene.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) =>
      this.handlePointer(pointer),
    );
    scene.input.keyboard?.on("keydown-ESC", () => this.deselect());
  }

  get isSelected(): boolean {
    return this.selected;
  }

  toggleSelection() {
    if (this.selected) {
      this.deselect();
      return;
    }
    if (!this.hero.isAlive) {
      soundBoard.play("denied");
      return;
    }
    this.selected = true;
    this.selectionPointerDownTime = this.scene.input.activePointer.downTime;
    this.hero.setSelected(true);
  }

  deselect() {
    this.selected = false;
    this.hero.setSelected(false);
  }

  private handlePointer(pointer: Phaser.Input.Pointer) {
    if (!this.selected || pointer.downTime === this.selectionPointerDownTime) {
      return;
    }
    if (pointer.rightButtonDown()) {
      this.deselect();
      return;
    }
    const destination = { x: pointer.worldX, y: pointer.worldY };
    this.hero.orderMoveTo(destination);
    this.showOrderMark(destination.x, destination.y);
    soundBoard.play("rally");
    this.deselect();
  }

  private showOrderMark(x: number, y: number) {
    const mark = this.scene.add
      .ellipse(x, y, 34, 14)
      .setStrokeStyle(3, PALETTE.gold, 1)
      .setDepth(ORDER_MARK_DEPTH);
    this.scene.tweens.add({
      targets: mark,
      scale: 0.3,
      alpha: 0,
      duration: 450,
      onComplete: () => mark.destroy(),
    });
  }
}
