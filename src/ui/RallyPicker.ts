import Phaser from "phaser";
import { PALETTE } from "../art/palette";
import { soundBoard } from "../audio/SoundBoard";
import { PATH_WIDTH, WORLD_WIDTH } from "../config/balance";
import { showHitSpark } from "../effects/combatEffects";
import type { BarracksTower } from "../entities/towers/BarracksTower";
import type { Battlefield } from "../systems/Battlefield";
import type { Point } from "../types/definitions";
import { isWithinRange } from "../utils/geometry";
import { RangePreview } from "./RangePreview";
import { TEXT_STYLES } from "./textStyles";

const HINT_DEPTH = 20000;
const MAX_GAP_FROM_PATH = PATH_WIDTH * 0.8;

export class RallyPicker {
  private activeTower: BarracksTower | null = null;
  private startPointerDownTime = 0;
  private readonly preview: RangePreview;
  private readonly hint: Phaser.GameObjects.Text;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly battlefield: Battlefield,
  ) {
    this.preview = new RangePreview(scene);
    this.hint = scene.add
      .text(
        WORLD_WIDTH / 2,
        92,
        "Clique sur le chemin pour planter le drapeau",
        TEXT_STYLES.bannerSubtitle,
      )
      .setOrigin(0.5)
      .setDepth(HINT_DEPTH)
      .setVisible(false);
    scene.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) =>
      this.handlePointer(pointer),
    );
    scene.input.keyboard?.on("keydown-ESC", () => this.cancel());
  }

  get isActive(): boolean {
    return this.activeTower !== null;
  }

  start(tower: BarracksTower) {
    this.activeTower = tower;
    this.startPointerDownTime = this.scene.input.activePointer.downTime;
    this.preview.showAround(tower.position, tower.range);
    this.hint.setVisible(true);
  }

  cancel() {
    this.activeTower = null;
    this.preview.hide();
    this.hint.setVisible(false);
  }

  private handlePointer(pointer: Phaser.Input.Pointer) {
    const tower = this.activeTower;
    if (!tower || pointer.downTime === this.startPointerDownTime) {
      return;
    }
    if (pointer.rightButtonDown()) {
      this.cancel();
      return;
    }
    const clicked = { x: pointer.worldX, y: pointer.worldY };
    const onPath = this.battlefield.rallyPointNear(clicked);
    if (!this.isValidRally(tower, clicked, onPath)) {
      soundBoard.play("denied");
      showHitSpark(this.scene, clicked, PALETTE.heart);
      return;
    }
    tower.moveRally(onPath);
    soundBoard.play("rally");
    this.cancel();
  }

  private isValidRally(tower: BarracksTower, clicked: Point, onPath: Point): boolean {
    const gapFromPath = Math.hypot(onPath.x - clicked.x, onPath.y - clicked.y);
    return gapFromPath <= MAX_GAP_FROM_PATH && isWithinRange(tower.position, onPath, tower.range);
  }
}
