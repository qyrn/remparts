import Phaser from "phaser";
import { PALETTE } from "../art/palette";
import { TEXTURE_KEYS } from "../art/textureKeys";
import { PROJECTILE_SPEED } from "../config/balance";
import { showHitSpark } from "../effects/combatEffects";
import type { ActiveProjectile } from "../types/combat";
import type { DamageType, Point } from "../types/definitions";
import { moveTowards } from "../utils/geometry";
import type { Enemy } from "./Enemy";

type HomingKind = "arrow" | "bolt";

const PROJECTILE_DEPTH = 12000;

export class HomingProjectile extends Phaser.GameObjects.Image implements ActiveProjectile {
  private finished = false;
  private lastKnownTarget: Point;

  constructor(
    scene: Phaser.Scene,
    private readonly kind: HomingKind,
    from: Point,
    private readonly target: Enemy,
    private readonly damage: number,
    private readonly damageType: DamageType,
  ) {
    super(scene, from.x, from.y, TEXTURE_KEYS.projectile(kind));
    this.lastKnownTarget = target.hitPoint;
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
    if (this.target.isAlive) {
      this.lastKnownTarget = this.target.hitPoint;
    }
    const next = moveTowards(
      this,
      this.lastKnownTarget,
      (PROJECTILE_SPEED[this.kind] * deltaMs) / 1000,
    );
    this.setRotation(Math.atan2(next.y - this.y, next.x - this.x));
    this.setPosition(next.x, next.y);
    if (next.x === this.lastKnownTarget.x && next.y === this.lastKnownTarget.y) {
      this.impact();
    }
  }

  private impact() {
    this.finished = true;
    if (this.target.isAlive) {
      this.target.takeDamage(this.damage, this.damageType);
      showHitSpark(
        this.scene,
        this.lastKnownTarget,
        this.kind === "bolt" ? PALETTE.arcane : PALETTE.cloth,
      );
    }
    this.destroy();
  }
}
