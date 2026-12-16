import Phaser from "phaser";
import { SPRITE_ORIGIN, TEXTURE_KEYS } from "../art/textureKeys";
import type { PathRoute } from "../systems/PathRoute";
import type { MeleeOpponent } from "../types/combat";
import type { DamageType, EnemyDefinition, Point } from "../types/definitions";
import { randomInteger } from "../utils/geometry";
import { HealthBar } from "./HealthBar";

type EnemyStatus = "walking" | "dead" | "escaped";

const HIT_FLASH_MS = 90;
const MELEE_REACH = 36;

export class Enemy extends Phaser.GameObjects.Container {
  private hp: number;
  private traveled = 0;
  private status: EnemyStatus = "walking";
  private blocker: MeleeOpponent | null = null;
  private meleeCooldownMs = 0;
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly healthBar: HealthBar;

  constructor(
    scene: Phaser.Scene,
    readonly definition: EnemyDefinition,
    private readonly route: PathRoute,
  ) {
    const start = route.positionAt(0);
    super(scene, start.x, start.y);
    this.hp = definition.hp;
    this.sprite = scene.add
      .sprite(0, 0, TEXTURE_KEYS.enemyFrame(definition.kind, 0))
      .setOrigin(SPRITE_ORIGIN.enemy.x, SPRITE_ORIGIN.enemy.y);
    this.sprite.play(TEXTURE_KEYS.enemyWalk(definition.kind));
    this.healthBar = new HealthBar(scene, -definition.bodyRadius * 3 - 8);
    this.add([this.sprite, this.healthBar]);
    scene.add.existing(this);
  }

  get isAlive(): boolean {
    return this.status === "walking";
  }

  get hasEscaped(): boolean {
    return this.status === "escaped";
  }

  get progress(): number {
    return this.traveled;
  }

  get hitPoint(): Point {
    return { x: this.x, y: this.y - this.definition.bodyRadius * 1.6 };
  }

  get isBlocked(): boolean {
    return this.blocker?.isAlive === true;
  }

  predictPosition(afterMs: number): Point {
    if (this.isBlocked) {
      return { x: this.x, y: this.y };
    }
    return this.route.positionAt(this.traveled + (this.definition.speed * afterMs) / 1000);
  }

  claimBlock(opponent: MeleeOpponent): boolean {
    if (this.isBlocked && this.blocker !== opponent) {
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

  takeDamage(amount: number, damageType: DamageType) {
    if (!this.isAlive) {
      return;
    }
    const reduction =
      damageType === "physical" ? this.definition.armor : this.definition.magicResist;
    this.hp -= amount * (1 - reduction);
    this.healthBar.showRatio(this.hp / this.definition.hp);
    this.sprite.setTint(0xffb0a0);
    this.scene.time.delayedCall(HIT_FLASH_MS, () => this.sprite.clearTint());
    if (this.hp <= 0) {
      this.die();
    }
  }

  update(deltaMs: number) {
    if (!this.isAlive) {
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
    this.setDepth(this.y);
  }

  private walk(deltaMs: number) {
    this.traveled += (this.definition.speed * deltaMs) / 1000;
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
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      y: this.y + 4,
      duration: 380,
      onComplete: () => this.destroy(),
    });
  }
}
