import Phaser from "phaser";
import { TEXTURE_KEYS } from "../art/textureKeys";
import type { ActiveProjectile } from "../types/combat";
import type { Point } from "../types/definitions";

const FALL_HEIGHT = 420;
const FALL_DRIFT_X = -120;
const PROJECTILE_DEPTH = 12000;

export class Meteor extends Phaser.GameObjects.Image implements ActiveProjectile {
  private elapsedMs: number;
  private finished = false;

  constructor(
    scene: Phaser.Scene,
    private readonly landing: Point,
    private readonly fallMs: number,
    delayMs: number,
    private readonly onLanding: (landing: Point) => void,
  ) {
    super(scene, landing.x - FALL_DRIFT_X, landing.y - FALL_HEIGHT, TEXTURE_KEYS.meteor);
    this.elapsedMs = -delayMs;
    this.setDepth(PROJECTILE_DEPTH).setVisible(false);
    scene.add.existing(this);
  }

  get isFinished(): boolean {
    return this.finished;
  }

  update(deltaMs: number) {
    if (this.finished) {
      return;
    }
    this.elapsedMs += deltaMs;
    if (this.elapsedMs < 0) {
      return;
    }
    const ratio = Math.min(this.elapsedMs / this.fallMs, 1);
    const eased = ratio * ratio;
    this.setVisible(true);
    this.setPosition(
      this.landing.x - FALL_DRIFT_X * (1 - eased),
      this.landing.y - FALL_HEIGHT * (1 - eased),
    );
    if (ratio >= 1) {
      this.finished = true;
      this.onLanding(this.landing);
      this.destroy();
    }
  }
}
