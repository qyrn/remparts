import type Phaser from "phaser";
import { PALETTE } from "../../art/palette";
import { soundBoard } from "../../audio/SoundBoard";
import { SHELL_FLIGHT_MS } from "../../config/balance";
import { showExplosion, showMuzzleFlash } from "../../effects/combatEffects";
import type { Battlefield } from "../../systems/Battlefield";
import type {
  AttackSpecialization,
  AttackTowerDefinition,
  AttackTowerLevel,
  Point,
  ProjectileKind,
  TowerAbility,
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

const HEAVY_SHOT_SCALE = 1.8;

export class AttackTower extends Tower {
  private cooldownMs = 0;
  private abilityCooldownMs = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly attackDefinition: AttackTowerDefinition,
    position: Point,
    battlefield: Battlefield,
  ) {
    super(scene, attackDefinition, position, battlefield);
  }

  private get attackSpecialization(): AttackSpecialization | null {
    return (
      this.attackDefinition.specializations.find(
        (candidate) => candidate.id === this.specialization?.id,
      ) ?? null
    );
  }

  private get stats(): AttackTowerLevel {
    const specialized = this.attackSpecialization;
    if (specialized) {
      return specialized.level;
    }
    const level = this.attackDefinition.levels[this.levelIndex];
    if (!level) {
      throw new Error(`Level ${this.levelIndex} missing for ${this.attackDefinition.kind}`);
    }
    return level;
  }

  private get canHitFlying(): boolean {
    return this.attackSpecialization?.canHitFlying ?? this.attackDefinition.canHitFlying;
  }

  private get muzzle(): Point {
    return {
      x: this.position.x,
      y: this.position.y - MUZZLE_HEIGHT[this.attackDefinition.projectile],
    };
  }

  update(deltaMs: number) {
    this.cooldownMs -= deltaMs;
    this.abilityCooldownMs -= deltaMs;
    const ability = this.attackSpecialization?.ability ?? null;
    if (ability && this.abilityCooldownMs <= 0 && this.useAbility(ability)) {
      this.abilityCooldownMs = ability.cooldownMs;
    }
    if (this.cooldownMs > 0) {
      return;
    }
    const target = this.battlefield.leadingEnemyInRange(
      this.position,
      this.stats.range,
      this.canHitFlying,
    );
    if (!target) {
      return;
    }
    this.cooldownMs = this.stats.fireIntervalMs;
    this.fireAt(target);
  }

  protected onUpgraded() {
    this.abilityCooldownMs = 0;
  }

  private fireAt(target: Enemy) {
    const { projectile } = this.attackDefinition;
    soundBoard.play(FIRE_SOUND[projectile]);
    showMuzzleFlash(
      this.scene,
      this.muzzle,
      MUZZLE_FLASH_COLOR[projectile],
      projectile === "arrow" ? 4 : 10,
    );
    if (projectile === "shell") {
      this.fireShell(target);
      return;
    }
    const damage = randomInteger(this.stats.damageMin, this.stats.damageMax);
    this.battlefield.addProjectile(
      new HomingProjectile(this.scene, projectile, this.muzzle, target, (hit) =>
        this.strike(hit, damage),
      ),
    );
  }

  private fireShell(target: Enemy) {
    const { splashRadius, damageMin, damageMax } = this.stats;
    const { damageType } = this.attackDefinition;
    const includeFlying = this.canHitFlying;
    const landing = target.predictPosition(SHELL_FLIGHT_MS);
    this.battlefield.addProjectile(
      new Shell(this.scene, this.muzzle, landing, (impact) => {
        showExplosion(this.scene, impact, splashRadius);
        soundBoard.play("explosion");
        this.battlefield.damageArea(
          impact,
          splashRadius,
          damageMin,
          damageMax,
          damageType,
          includeFlying,
        );
      }),
    );
    this.scene.tweens.add({ targets: this.sprite, scaleY: 0.92, duration: 90, yoyo: true });
  }

  private strike(target: Enemy, damage: number) {
    const { damageType } = this.attackDefinition;
    target.takeDamage(damage, damageType);
    const effect = this.attackSpecialization?.onHit ?? null;
    if (!effect) {
      return;
    }
    if (effect.kind === "slow") {
      target.applySlow(effect.ratio, effect.durationMs);
      return;
    }
    this.battlefield.chainFrom(
      target,
      effect.jumps,
      effect.jumpRange,
      damage * effect.damageRatio,
      damageType,
    );
  }

  private useAbility(ability: TowerAbility): boolean {
    if (ability.kind === "volley") {
      return this.fireVolley(ability.arrowCount);
    }
    return this.fireHeavyShot(ability.damageMin, ability.damageMax);
  }

  private fireVolley(arrowCount: number): boolean {
    const targets = this.battlefield.enemiesInRange(
      this.position,
      this.stats.range,
      this.canHitFlying,
    );
    if (targets.length === 0) {
      return false;
    }
    for (let index = 0; index < arrowCount; index += 1) {
      const target = targets[index % targets.length];
      if (!target) {
        continue;
      }
      const damage = randomInteger(this.stats.damageMin, this.stats.damageMax);
      const start = { x: this.muzzle.x + (index - arrowCount / 2) * 4, y: this.muzzle.y };
      this.battlefield.addProjectile(
        new HomingProjectile(this.scene, "arrow", start, target, (hit) => this.strike(hit, damage)),
      );
    }
    soundBoard.play("arrow");
    return true;
  }

  private fireHeavyShot(damageMin: number, damageMax: number): boolean {
    const target = this.battlefield.strongestEnemyInRange(
      this.position,
      this.stats.range,
      this.canHitFlying,
    );
    if (!target) {
      return false;
    }
    const damage = randomInteger(damageMin, damageMax);
    this.battlefield.addProjectile(
      new HomingProjectile(
        this.scene,
        "arrow",
        this.muzzle,
        target,
        (hit) => this.strike(hit, damage),
        HEAVY_SHOT_SCALE,
      ),
    );
    showMuzzleFlash(this.scene, this.muzzle, PALETTE.gold, 10);
    soundBoard.play("cannon");
    return true;
  }
}
