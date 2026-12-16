import Phaser from "phaser";
import { SPRITE_ORIGIN, TEXTURE_KEYS } from "../art/textureKeys";
import { soundBoard } from "../audio/SoundBoard";
import { SOLDIER_ENGAGE_RADIUS, SOLDIER_SPEED } from "../config/balance";
import type { MeleeOpponent } from "../types/combat";
import type { BarracksTowerLevel, DamageType, Point } from "../types/definitions";
import { isWithinRange, moveTowards, randomInteger } from "../utils/geometry";
import type { Enemy } from "./Enemy";
import { HealthBar } from "./HealthBar";

const FIGHT_OFFSET_X = 20;
const ARRIVAL_TOLERANCE = 2;

export class Soldier extends Phaser.GameObjects.Container implements MeleeOpponent {
  private hp: number;
  private target: Enemy | null = null;
  private attackCooldownMs = 0;
  private respawnRemainingMs = 0;
  private expired = false;
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly healthBar: HealthBar;

  constructor(
    scene: Phaser.Scene,
    private readonly spawnPoint: Point,
    private home: Point,
    private stats: BarracksTowerLevel,
    private lifetimeRemainingMs: number | null = null,
  ) {
    super(scene, spawnPoint.x, spawnPoint.y);
    this.hp = stats.soldierHp;
    this.sprite = scene.add
      .sprite(0, 0, TEXTURE_KEYS.soldierFrame(stats.soldierLook, 0))
      .setOrigin(SPRITE_ORIGIN.enemy.x, SPRITE_ORIGIN.enemy.y);
    this.healthBar = new HealthBar(scene, -48);
    this.add([this.sprite, this.healthBar]);
    scene.add.existing(this);
  }

  get isAlive(): boolean {
    return this.hp > 0 && !this.expired;
  }

  get isExpired(): boolean {
    return this.expired;
  }

  applyStats(stats: BarracksTowerLevel) {
    this.stats = stats;
    this.sprite.setTexture(TEXTURE_KEYS.soldierFrame(stats.soldierLook, 0));
    if (this.isAlive) {
      this.hp = stats.soldierHp;
      this.healthBar.showRatio(1);
    }
  }

  setHome(home: Point) {
    this.home = home;
    this.releaseTarget();
  }

  takeDamage(amount: number, damageType: DamageType): number {
    if (!this.isAlive) {
      return 0;
    }
    const reduction = damageType === "physical" ? this.stats.soldierArmor : 0;
    const dealt = Math.min(this.hp, amount * (1 - reduction));
    this.hp -= dealt;
    this.healthBar.showRatio(this.hp / this.stats.soldierHp);
    if (this.hp <= 0) {
      this.fall();
    }
    return dealt;
  }

  update(deltaMs: number, enemies: readonly Enemy[]) {
    if (this.expired) {
      return;
    }
    if (this.lifetimeRemainingMs !== null) {
      this.lifetimeRemainingMs -= deltaMs;
      if (this.lifetimeRemainingMs <= 0) {
        this.expire();
        return;
      }
    }
    if (!this.isAlive) {
      this.waitForRespawn(deltaMs);
      return;
    }
    this.regenerate(deltaMs);
    if (this.target && !this.target.isAlive) {
      this.releaseTarget();
    }
    if (!this.target) {
      this.target = this.findTarget(enemies);
    }
    if (this.target) {
      this.engage(this.target, deltaMs);
    } else {
      this.walkTo(this.home, deltaMs);
    }
    this.setDepth(this.y);
  }

  private regenerate(deltaMs: number) {
    if (this.stats.soldierRegenPerSecond <= 0 || this.hp >= this.stats.soldierHp) {
      return;
    }
    this.restoreHp((this.stats.soldierRegenPerSecond * deltaMs) / 1000);
  }

  private restoreHp(amount: number) {
    this.hp = Math.min(this.stats.soldierHp, this.hp + amount);
    this.healthBar.showRatio(this.hp / this.stats.soldierHp);
  }

  private findTarget(enemies: readonly Enemy[]): Enemy | null {
    const reachable = enemies.filter(
      (enemy) =>
        enemy.isAlive && !enemy.isFlying && isWithinRange(this.home, enemy, SOLDIER_ENGAGE_RADIUS),
    );
    const free = reachable.find((enemy) => !enemy.isBlocked);
    if (free?.claimBlock(this)) {
      return free;
    }
    return reachable[0] ?? null;
  }

  private engage(enemy: Enemy, deltaMs: number) {
    if (!isWithinRange(this.home, enemy, SOLDIER_ENGAGE_RADIUS * 1.5)) {
      this.releaseTarget();
      return;
    }
    const side = this.x <= enemy.x ? -1 : 1;
    const fightSpot = { x: enemy.x + side * FIGHT_OFFSET_X, y: enemy.y };
    if (!this.walkTo(fightSpot, deltaMs)) {
      return;
    }
    this.sprite.setFlipX(side > 0);
    this.attackCooldownMs -= deltaMs;
    if (this.attackCooldownMs > 0) {
      return;
    }
    this.attackCooldownMs = this.stats.soldierAttackIntervalMs;
    const dealt = enemy.takeDamage(
      randomInteger(this.stats.soldierDamageMin, this.stats.soldierDamageMax),
      "physical",
    );
    if (this.stats.soldierLifesteal > 0) {
      this.restoreHp(dealt * this.stats.soldierLifesteal);
    }
    soundBoard.play("sword");
    this.scene.tweens.add({ targets: this.sprite, x: -side * 5, duration: 80, yoyo: true });
  }

  private walkTo(destination: Point, deltaMs: number): boolean {
    const distance = Math.hypot(destination.x - this.x, destination.y - this.y);
    if (distance <= ARRIVAL_TOLERANCE) {
      this.sprite.anims.stop();
      this.sprite.setTexture(TEXTURE_KEYS.soldierFrame(this.stats.soldierLook, 0));
      return true;
    }
    if (!this.sprite.anims.isPlaying) {
      this.sprite.play(TEXTURE_KEYS.soldierWalk(this.stats.soldierLook));
    }
    this.sprite.setFlipX(destination.x < this.x);
    const next = moveTowards(this, destination, (SOLDIER_SPEED * deltaMs) / 1000);
    this.setPosition(next.x, next.y);
    return false;
  }

  private releaseTarget() {
    this.target?.releaseBlock(this);
    this.target = null;
  }

  private fall() {
    this.releaseTarget();
    this.healthBar.clear();
    if (this.lifetimeRemainingMs !== null) {
      this.expire();
      return;
    }
    this.respawnRemainingMs = this.stats.respawnMs;
    this.scene.tweens.add({ targets: this, alpha: 0, duration: 300 });
  }

  private expire() {
    this.expired = true;
    this.releaseTarget();
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      duration: 300,
      onComplete: () => this.destroy(),
    });
  }

  private waitForRespawn(deltaMs: number) {
    this.respawnRemainingMs -= deltaMs;
    if (this.respawnRemainingMs > 0) {
      return;
    }
    this.hp = this.stats.soldierHp;
    this.setPosition(this.spawnPoint.x, this.spawnPoint.y);
    this.setAlpha(1);
  }

  override destroy(fromScene?: boolean) {
    this.releaseTarget();
    super.destroy(fromScene);
  }
}
