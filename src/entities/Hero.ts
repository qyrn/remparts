import Phaser from "phaser";
import { PALETTE } from "../art/palette";
import { SPRITE_ORIGIN, TEXTURE_KEYS } from "../art/textureKeys";
import { soundBoard } from "../audio/SoundBoard";
import { WORLD_HEIGHT, WORLD_WIDTH } from "../config/balance";
import { HERO_ENGAGE_RADIUS, HERO_XP_THRESHOLDS } from "../config/heroes";
import { showFloatingText } from "../effects/combatEffects";
import { showPulse } from "../effects/lightning";
import type { Battlefield } from "../systems/Battlefield";
import type { MeleeOpponent } from "../types/combat";
import type { DamageType, HeroAbility, HeroDefinition, Point } from "../types/definitions";
import { isWithinRange, moveTowards, randomInteger } from "../utils/geometry";
import type { Enemy } from "./Enemy";
import { HealthBar } from "./HealthBar";
import { HomingProjectile } from "./HomingProjectile";

const HERO_SCALE = 1.3;
const FIGHT_OFFSET_X = 24;
const ARRIVAL_TOLERANCE = 2;
const OUT_OF_COMBAT_REGEN_DELAY_MS = 2500;
const MOVE_MARGIN = 24;
const ABILITY_LOW_HP_RATIO = 0.5;

const ABILITY_COLORS: Record<HeroAbility["kind"], number> = {
  holyLight: PALETTE.gold,
  warStomp: PALETTE.dirtEdge,
  frostNova: PALETTE.arcane,
};

export class Hero extends Phaser.GameObjects.Container implements MeleeOpponent {
  private level = 1;
  private xp = 0;
  private hp: number;
  private home: Point;
  private destination: Point | null = null;
  private target: Enemy | null = null;
  private attackCooldownMs = 0;
  private abilityCooldownMs = 0;
  private respawnRemainingMs = 0;
  private sinceLastFightMs = OUT_OF_COMBAT_REGEN_DELAY_MS;
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly healthBar: HealthBar;
  private readonly selectionRing: Phaser.GameObjects.Ellipse;

  constructor(
    scene: Phaser.Scene,
    readonly definition: HeroDefinition,
    private readonly spawnPoint: Point,
    private readonly battlefield: Battlefield,
  ) {
    super(scene, spawnPoint.x, spawnPoint.y);
    this.hp = definition.hp;
    this.home = spawnPoint;
    this.selectionRing = scene.add
      .ellipse(0, 0, 44, 18)
      .setStrokeStyle(3, PALETTE.gold, 1)
      .setVisible(false);
    this.sprite = scene.add
      .sprite(0, 0, TEXTURE_KEYS.heroFrame(definition.id, 0))
      .setOrigin(SPRITE_ORIGIN.enemy.x, SPRITE_ORIGIN.enemy.y)
      .setScale(HERO_SCALE);
    this.healthBar = new HealthBar(scene, -68);
    this.add([this.selectionRing, this.sprite, this.healthBar]);
    this.sprite.setInteractive({ useHandCursor: true });
    scene.add.existing(this);
  }

  get isAlive(): boolean {
    return this.hp > 0;
  }

  get levelNumber(): number {
    return this.level;
  }

  get maxHp(): number {
    return this.definition.hp + (this.level - 1) * this.definition.hpPerLevel;
  }

  get hpRatio(): number {
    return this.hp / this.maxHp;
  }

  get xpRatio(): number {
    const current = HERO_XP_THRESHOLDS[this.level - 1] ?? 0;
    const next = HERO_XP_THRESHOLDS[this.level];
    if (next === undefined) {
      return 1;
    }
    return (this.xp - current) / (next - current);
  }

  get abilityCooldownRatio(): number {
    return Math.max(0, this.abilityCooldownMs) / this.definition.ability.cooldownMs;
  }

  get respawnRatio(): number {
    return this.isAlive ? 0 : this.respawnRemainingMs / this.definition.respawnMs;
  }

  onPicked(handler: () => void) {
    this.sprite.on("pointerdown", handler);
  }

  setSelected(selected: boolean) {
    this.selectionRing.setVisible(selected && this.isAlive);
  }

  orderMoveTo(point: Point) {
    if (!this.isAlive) {
      return;
    }
    const clamped = {
      x: Phaser.Math.Clamp(point.x, MOVE_MARGIN, WORLD_WIDTH - MOVE_MARGIN),
      y: Phaser.Math.Clamp(point.y, MOVE_MARGIN * 3, WORLD_HEIGHT - MOVE_MARGIN),
    };
    this.releaseTarget();
    this.destination = clamped;
    this.home = clamped;
  }

  takeDamage(amount: number, damageType: DamageType): number {
    if (!this.isAlive) {
      return 0;
    }
    const reduction = damageType === "physical" ? this.definition.armor : 0;
    const dealt = Math.min(this.hp, amount * (1 - reduction));
    this.hp -= dealt;
    this.sinceLastFightMs = 0;
    this.healthBar.showRatio(this.hpRatio);
    if (this.hp <= 0) {
      this.fall();
    }
    return dealt;
  }

  update(deltaMs: number) {
    if (!this.isAlive) {
      this.waitForRespawn(deltaMs);
      return;
    }
    this.attackCooldownMs -= deltaMs;
    this.abilityCooldownMs -= deltaMs;
    this.sinceLastFightMs += deltaMs;
    this.regenerate(deltaMs);
    this.tryAbility();
    if (this.destination) {
      if (this.walkTo(this.destination, deltaMs)) {
        this.destination = null;
      }
    } else {
      this.fight(deltaMs);
    }
    this.setDepth(this.y);
  }

  private fight(deltaMs: number) {
    if (this.target && (!this.target.isAlive || !this.isReachable(this.target, 1.5))) {
      this.releaseTarget();
    }
    if (!this.target) {
      this.target = this.findTarget();
    }
    if (!this.target) {
      this.walkTo(this.home, deltaMs);
      return;
    }
    this.sinceLastFightMs = 0;
    if (this.definition.attackStyle === "ranged") {
      this.shootAt(this.target);
      return;
    }
    this.meleeAttack(this.target, deltaMs);
  }

  private isReachable(enemy: Enemy, slack: number): boolean {
    const reach =
      this.definition.attackStyle === "ranged" ? this.definition.attackRange : HERO_ENGAGE_RADIUS;
    const origin = this.definition.attackStyle === "ranged" ? this : this.home;
    const canHit = this.definition.attackStyle === "ranged" || !enemy.isFlying;
    return canHit && isWithinRange(origin, enemy, reach * slack);
  }

  private findTarget(): Enemy | null {
    const reachable = this.battlefield.enemies.filter(
      (enemy) => enemy.isAlive && this.isReachable(enemy, 1),
    );
    if (this.definition.attackStyle === "ranged") {
      return reachable[0] ?? null;
    }
    const free = reachable.find((enemy) => !enemy.isBlocked);
    if (free?.claimBlock(this)) {
      return free;
    }
    return reachable[0] ?? null;
  }

  private meleeAttack(enemy: Enemy, deltaMs: number) {
    const side = this.x <= enemy.x ? -1 : 1;
    if (!this.walkTo({ x: enemy.x + side * FIGHT_OFFSET_X, y: enemy.y }, deltaMs)) {
      return;
    }
    this.sprite.setFlipX(side > 0);
    if (this.attackCooldownMs > 0) {
      return;
    }
    this.attackCooldownMs = this.definition.attackIntervalMs;
    this.gainXp(enemy.takeDamage(this.rollDamage(), this.definition.damageType));
    soundBoard.play("sword");
    this.scene.tweens.add({ targets: this.sprite, x: -side * 6, duration: 90, yoyo: true });
  }

  private shootAt(enemy: Enemy) {
    this.sprite.setFlipX(enemy.x < this.x);
    if (this.attackCooldownMs > 0) {
      return;
    }
    this.attackCooldownMs = this.definition.attackIntervalMs;
    const damage = this.rollDamage();
    this.battlefield.addProjectile(
      new HomingProjectile(this.scene, "bolt", { x: this.x + 14, y: this.y - 62 }, enemy, (hit) =>
        this.gainXp(hit.takeDamage(damage, this.definition.damageType)),
      ),
    );
    soundBoard.play("bolt");
  }

  private rollDamage(): number {
    const bonus = (this.level - 1) * this.definition.damagePerLevel;
    return randomInteger(this.definition.damageMin + bonus, this.definition.damageMax + bonus);
  }

  private tryAbility() {
    if (this.abilityCooldownMs > 0) {
      return;
    }
    const ability = this.definition.ability;
    const center: Point =
      this.definition.attackStyle === "ranged" && this.target?.isAlive ? this.target : this;
    const nearby = this.battlefield.enemiesInRange(
      center,
      ability.radius,
      ability.kind !== "warStomp",
    );
    const wantsHeal = ability.kind === "holyLight" && this.hpRatio < ABILITY_LOW_HP_RATIO;
    if (nearby.length === 0 && !wantsHeal) {
      return;
    }
    this.abilityCooldownMs = ability.cooldownMs;
    showPulse(this.scene, center, ability.radius, ABILITY_COLORS[ability.kind]);
    showFloatingText(this.scene, this, this.definition.abilityName, PALETTE.white);
    soundBoard.play(ability.kind === "warStomp" ? "explosion" : "bolt");
    for (const enemy of nearby) {
      this.applyAbility(ability, enemy);
    }
    if (ability.kind === "holyLight") {
      this.hp = Math.min(this.maxHp, this.hp + ability.heal);
      this.healthBar.showRatio(this.hpRatio);
    }
  }

  private applyAbility(ability: HeroAbility, enemy: Enemy) {
    const damageType: DamageType = ability.kind === "warStomp" ? "physical" : "magic";
    this.gainXp(enemy.takeDamage(ability.damage, damageType));
    if (ability.kind === "warStomp") {
      enemy.applyStun(ability.stunMs);
    } else if (ability.kind === "frostNova") {
      enemy.applySlow(ability.slowRatio, ability.slowMs);
    }
  }

  private gainXp(amount: number) {
    this.xp += amount;
    while (this.level < HERO_XP_THRESHOLDS.length) {
      const next = HERO_XP_THRESHOLDS[this.level];
      if (next === undefined || this.xp < next) {
        return;
      }
      this.level += 1;
      this.hp = this.maxHp;
      this.healthBar.showRatio(1);
      showFloatingText(this.scene, this, `Niveau ${this.level} !`, PALETTE.gold);
      soundBoard.play("rally");
    }
  }

  private regenerate(deltaMs: number) {
    if (this.sinceLastFightMs < OUT_OF_COMBAT_REGEN_DELAY_MS || this.hp >= this.maxHp) {
      return;
    }
    this.hp = Math.min(this.maxHp, this.hp + (this.definition.regenPerSecond * deltaMs) / 1000);
    this.healthBar.showRatio(this.hpRatio);
  }

  private walkTo(destination: Point, deltaMs: number): boolean {
    const distance = Math.hypot(destination.x - this.x, destination.y - this.y);
    if (distance <= ARRIVAL_TOLERANCE) {
      this.sprite.anims.stop();
      this.sprite.setTexture(TEXTURE_KEYS.heroFrame(this.definition.id, 0));
      return true;
    }
    if (!this.sprite.anims.isPlaying) {
      this.sprite.play(TEXTURE_KEYS.heroWalk(this.definition.id));
    }
    this.sprite.setFlipX(destination.x < this.x);
    const next = moveTowards(this, destination, (this.definition.speed * deltaMs) / 1000);
    this.setPosition(next.x, next.y);
    return false;
  }

  private releaseTarget() {
    this.target?.releaseBlock(this);
    this.target = null;
  }

  private fall() {
    this.releaseTarget();
    this.destination = null;
    this.healthBar.clear();
    this.selectionRing.setVisible(false);
    this.respawnRemainingMs = this.definition.respawnMs;
    this.scene.tweens.add({ targets: this, alpha: 0, duration: 300 });
  }

  private waitForRespawn(deltaMs: number) {
    this.respawnRemainingMs -= deltaMs;
    if (this.respawnRemainingMs > 0) {
      return;
    }
    this.hp = this.maxHp;
    this.home = this.spawnPoint;
    this.setPosition(this.spawnPoint.x, this.spawnPoint.y);
    this.setAlpha(1);
  }
}
