import Phaser from "phaser";
import { PALETTE } from "../art/palette";
import { SPRITE_ORIGIN, TEXTURE_KEYS } from "../art/textureKeys";
import type { PathRoute } from "../systems/PathRoute";
import type { MeleeOpponent } from "../types/combat";
import type { DamageType, EnemyDefinition, Point } from "../types/definitions";
import { randomInteger } from "../utils/geometry";
import { HealthBar } from "./HealthBar";

type EnemyStatus = "walking" | "dead" | "escaped";

const HIT_FLASH_MS = 90;
const MELEE_REACH = 36;
const FLIGHT_HEIGHT = 34;
const FLYER_DEPTH_BONUS = 60;
const HIT_TINT = 0xffb0a0;
const SLOW_TINT = 0x9fd8ff;

export class Enemy extends Phaser.GameObjects.Container {
  private hp: number;
  private traveled: number;
  private status: EnemyStatus = "walking";
  private blocker: MeleeOpponent | null = null;
  private meleeCooldownMs = 0;
  private healCooldownMs = 0;
  private slowRatio = 0;
  private slowRemainingMs = 0;
  private stunRemainingMs = 0;
  private isFlashing = false;
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly healthBar: HealthBar;

  constructor(
    scene: Phaser.Scene,
    readonly definition: EnemyDefinition,
    readonly route: PathRoute,
    startDistance = 0,
  ) {
    const start = route.positionAt(startDistance);
    super(scene, start.x, start.y);
    this.traveled = startDistance;
    this.hp = definition.hp;
    const lift = definition.isFlying ? FLIGHT_HEIGHT : 0;
    this.sprite = scene.add
      .sprite(0, -lift, TEXTURE_KEYS.enemyFrame(definition.kind, 0))
      .setOrigin(SPRITE_ORIGIN.enemy.x, SPRITE_ORIGIN.enemy.y);
    this.sprite.play(TEXTURE_KEYS.enemyWalk(definition.kind));
    this.healthBar = new HealthBar(scene, -definition.bodyRadius * 3 - 8 - lift);
    if (definition.isFlying) {
      const shadow = scene.add.ellipse(0, 0, 26, 9, PALETTE.shadow, 0.25);
      this.add(shadow);
      scene.tweens.add({
        targets: this.sprite,
        y: -lift - 5,
        duration: 420,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    }
    this.add([this.sprite, this.healthBar]);
    scene.add.existing(this);
  }

  get isAlive(): boolean {
    return this.status === "walking";
  }

  get hasEscaped(): boolean {
    return this.status === "escaped";
  }

  get isFlying(): boolean {
    return this.definition.isFlying;
  }

  get progress(): number {
    return this.traveled;
  }

  get currentHp(): number {
    return this.hp;
  }

  get hitPoint(): Point {
    const lift = this.isFlying ? FLIGHT_HEIGHT : 0;
    return { x: this.x, y: this.y - lift - this.definition.bodyRadius * 1.6 };
  }

  get isBlocked(): boolean {
    return this.blocker?.isAlive === true;
  }

  private get currentSpeed(): number {
    return this.definition.speed * (1 - this.slowRatio);
  }

  predictPosition(afterMs: number): Point {
    if (this.isBlocked) {
      return { x: this.x, y: this.y };
    }
    return this.route.positionAt(this.traveled + (this.currentSpeed * afterMs) / 1000);
  }

  claimBlock(opponent: MeleeOpponent): boolean {
    if (this.isFlying || (this.isBlocked && this.blocker !== opponent)) {
      return false;
    }
    this.blocker = opponent;
    return true;
  }

  releaseBlock(opponent: MeleeOpponent) {
    if (this.blocker === opponent) {
      this.blocker = null;
    }
  }

  takeDamage(amount: number, damageType: DamageType): number {
    if (!this.isAlive) {
      return 0;
    }
    const reduction =
      damageType === "physical" ? this.definition.armor : this.definition.magicResist;
    const dealt = Math.min(this.hp, amount * (1 - reduction));
    this.hp -= dealt;
    this.healthBar.showRatio(this.hp / this.definition.hp);
    this.isFlashing = true;
    this.refreshTint();
    this.scene.time.delayedCall(HIT_FLASH_MS, () => {
      this.isFlashing = false;
      this.refreshTint();
    });
    if (this.hp <= 0) {
      this.die();
    }
    return dealt;
  }

  heal(amount: number) {
    if (!this.isAlive) {
      return;
    }
    this.hp = Math.min(this.definition.hp, this.hp + amount);
    this.healthBar.showRatio(this.hp / this.definition.hp);
  }

  applySlow(ratio: number, durationMs: number) {
    this.slowRatio = Math.max(this.slowRatio, ratio);
    this.slowRemainingMs = Math.max(this.slowRemainingMs, durationMs);
    this.refreshTint();
  }

  applyStun(durationMs: number) {
    if (this.isFlying) {
      return;
    }
    this.stunRemainingMs = Math.max(this.stunRemainingMs, durationMs);
  }

  consumeHealPulse(deltaMs: number): boolean {
    if (!this.definition.healAura || !this.isAlive) {
      return false;
    }
    this.healCooldownMs -= deltaMs;
    if (this.healCooldownMs > 0) {
      return false;
    }
    this.healCooldownMs = this.definition.healAura.intervalMs;
    return true;
  }

  update(deltaMs: number) {
    if (!this.isAlive) {
      return;
    }
    this.tickSlow(deltaMs);
    if (this.stunRemainingMs > 0) {
      this.stunRemainingMs -= deltaMs;
      this.sprite.anims.pause();
      return;
    }
    if (this.isBlocked && this.blocker) {
      this.sprite.anims.pause();
      this.fightBlocker(this.blocker, deltaMs);
    } else {
      this.blocker = null;
      this.sprite.anims.resume();
      this.walk(deltaMs);
    }
    this.setDepth(this.isFlying ? this.y + FLYER_DEPTH_BONUS : this.y);
  }

  private tickSlow(deltaMs: number) {
    if (this.slowRemainingMs <= 0) {
      return;
    }
    this.slowRemainingMs -= deltaMs;
    if (this.slowRemainingMs <= 0) {
      this.slowRatio = 0;
      this.refreshTint();
    }
  }

  private refreshTint() {
    if (this.isFlashing) {
      this.sprite.setTint(HIT_TINT);
    } else if (this.slowRatio > 0) {
      this.sprite.setTint(SLOW_TINT);
    } else {
      this.sprite.clearTint();
    }
  }

  private walk(deltaMs: number) {
    this.traveled += (this.currentSpeed * deltaMs) / 1000;
    const position = this.route.positionAt(this.traveled);
    this.setPosition(position.x, position.y);
    if (position.directionX !== 0) {
      this.sprite.setFlipX(position.directionX < 0);
    }
    if (this.traveled >= this.route.totalLength) {
      this.status = "escaped";
      this.destroy();
    }
  }

  private fightBlocker(opponent: MeleeOpponent, deltaMs: number) {
    this.sprite.setFlipX(opponent.x < this.x);
    this.meleeCooldownMs -= deltaMs;
    const reach = Math.hypot(opponent.x - this.x, opponent.y - this.y);
    if (this.meleeCooldownMs > 0 || reach > MELEE_REACH) {
      return;
    }
    this.meleeCooldownMs = this.definition.meleeIntervalMs;
    opponent.takeDamage(
      randomInteger(this.definition.meleeDamageMin, this.definition.meleeDamageMax),
      "physical",
    );
    this.scene.tweens.add({
      targets: this.sprite,
      x: opponent.x < this.x ? -5 : 5,
      duration: 80,
      yoyo: true,
    });
  }

  private die() {
    this.status = "dead";
    this.blocker = null;
    this.healthBar.clear();
    this.sprite.anims.stop();
    this.scene.tweens.killTweensOf(this.sprite);
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      y: this.y + 4,
      duration: 380,
      onComplete: () => this.destroy(),
    });
  }
}
