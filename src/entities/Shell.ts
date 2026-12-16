import Phaser from "phaser";
import { TEXTURE_KEYS } from "../art/textureKeys";
import { SHELL_FLIGHT_MS } from "../config/balance";
import type { ActiveProjectile } from "../types/combat";
import type { Point } from "../types/definitions";

const ARC_HEIGHT = 120;
const PROJECTILE_DEPTH = 12000;

export class Shell extends Phaser.GameObjects.Image implements ActiveProjectile {
  private elapsedMs = 0;
  private finished = false;

  constructor(
    scene: Phaser.Scene,
    private readonly from: Point,
    private readonly landing: Point,
    private readonly onLanding: (landing: Point) => void,
  ) {
    super(scene, from.x, from.y, TEXTURE_KEYS.projectile("shell"));
    this.setDepth(PROJECTILE_DEPTH);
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
    const ratio = Math.min(this.elapsedMs / SHELL_FLIGHT_MS, 1);
    const arc = Math.sin(Math.PI * ratio) * ARC_HEIGHT;
    this.setPosition(
      this.from.x + (this.landing.x - this.from.x) * ratio,
      this.from.y + (this.landing.y - this.from.y) * ratio - arc,
    );
    if (ratio >= 1) {
      this.finished = true;
      this.onLanding(this.landing);
      this.destroy();
    }
  }
}
