import type Phaser from "phaser";
import { PALETTE } from "../../art/palette";
import { soundBoard } from "../../audio/SoundBoard";
import { SHELL_FLIGHT_MS } from "../../config/balance";
import { showExplosion, showMuzzleFlash } from "../../effects/combatEffects";
import type { Battlefield } from "../../systems/Battlefield";
import type {
  AttackTowerDefinition,
  AttackTowerLevel,
  Point,
  ProjectileKind,
} from "../../types/definitions";
import { randomInteger } from "../../utils/geometry";
import type { Enemy } from "../Enemy";
import { HomingProjectile } from "../HomingProjectile";
import { Shell } from "../Shell";
import { Tower } from "./Tower";

const FIRE_SOUND = { arrow: "arrow", bolt: "bolt", shell: "cannon" } as const;

const MUZZLE_FLASH_COLOR: Record<ProjectileKind, number> = {
  arrow: PALETTE.cloth,
  bolt: PALETTE.arcane,
  shell: PALETTE.stoneLight,
};

const MUZZLE_HEIGHT: Record<ProjectileKind, number> = {
  arrow: 66,
  bolt: 104,
  shell: 52,
};

export class AttackTower extends Tower {
  private cooldownMs = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly attackDefinition: AttackTowerDefinition,
    position: Point,
    battlefield: Battlefield,
  ) {
    super(scene, attackDefinition, position, battlefield);
  }

  private get stats(): AttackTowerLevel {
    const level = this.attackDefinition.levels[this.levelIndex];
    if (!level) {
      throw new Error(`Level ${this.levelIndex} missing for ${this.attackDefinition.kind}`);
    }
    return level;
  }

  update(deltaMs: number) {
    this.cooldownMs -= deltaMs;
    if (this.cooldownMs > 0) {
      return;
    }
    const target = this.battlefield.leadingEnemyInRange(this.position, this.stats.range);
    if (!target) {
      return;
    }
    this.cooldownMs = this.stats.fireIntervalMs;
    this.fireAt(target);
  }

  protected onUpgraded() {}

  private fireAt(target: Enemy) {
    const { projectile, damageType } = this.attackDefinition;
    const muzzle = { x: this.position.x, y: this.position.y - MUZZLE_HEIGHT[projectile] };
    soundBoard.play(FIRE_SOUND[projectile]);
    showMuzzleFlash(
      this.scene,
      muzzle,
      MUZZLE_FLASH_COLOR[projectile],
      projectile === "arrow" ? 4 : 10,
    );
    if (projectile === "shell") {
      const { splashRadius, damageMin, damageMax } = this.stats;
      const landing = target.predictPosition(SHELL_FLIGHT_MS);
      this.battlefield.addProjectile(
        new Shell(this.scene, muzzle, landing, (impact) => {
          showExplosion(this.scene, impact, splashRadius);
          soundBoard.play("explosion");
          this.battlefield.damageArea(impact, splashRadius, damageMin, damageMax, damageType);
        }),
      );
      this.scene.tweens.add({ targets: this.sprite, scaleY: 0.92, duration: 90, yoyo: true });
      return;
    }
    this.battlefield.addProjectile(
      new HomingProjectile(
        this.scene,
        projectile,
        muzzle,
        target,
        randomInteger(this.stats.damageMin, this.stats.damageMax),
        damageType,
      ),
    );
  }
}
