import type Phaser from "phaser";
import { SPRITE_ORIGIN, TEXTURE_KEYS } from "../../art/textureKeys";
import { SELL_REFUND_RATIO } from "../../config/balance";
import type { Battlefield } from "../../systems/Battlefield";
import type { Point, TowerDefinition, TowerSpecialization } from "../../types/definitions";

export const SPECIALIZED_LEVEL_NUMBER = 4;

export abstract class Tower {
  protected levelIndex = 0;
  protected specialization: TowerSpecialization | null = null;
  protected readonly sprite: Phaser.GameObjects.Image;
  private totalSpent: number;

  constructor(
    protected readonly scene: Phaser.Scene,
    readonly definition: TowerDefinition,
    readonly position: Point,
    protected readonly battlefield: Battlefield,
  ) {
    this.totalSpent = this.currentLevel.cost;
    this.sprite = scene.add
      .image(position.x, position.y, TEXTURE_KEYS.tower(definition.kind, 0))
      .setOrigin(SPRITE_ORIGIN.tower.x, SPRITE_ORIGIN.tower.y)
      .setDepth(position.y);
    this.playBuildBounce();
  }

  get currentLevel(): TowerSpecialization["level"] {
    if (this.specialization) {
      return this.specialization.level;
    }
    const level = this.definition.levels[this.levelIndex];
    if (!level) {
      throw new Error(`Level ${this.levelIndex} missing for ${this.definition.kind}`);
    }
    return level;
  }

  get displayName(): string {
    return this.specialization?.name ?? this.definition.name;
  }

  get levelNumber(): number {
    return this.specialization ? SPECIALIZED_LEVEL_NUMBER : this.levelIndex + 1;
  }

  get range(): number {
    return this.currentLevel.range;
  }

  get nextLevelCost(): number | null {
    if (this.specialization) {
      return null;
    }
    return this.definition.levels[this.levelIndex + 1]?.cost ?? null;
  }

  get pendingSpecializations(): readonly TowerSpecialization[] {
    if (this.specialization || this.nextLevelCost !== null) {
      return [];
    }
    return this.definition.specializations;
  }

  get sellValue(): number {
    return Math.floor(this.totalSpent * SELL_REFUND_RATIO);
  }

  upgrade() {
    const cost = this.nextLevelCost;
    if (cost === null) {
      return;
    }
    this.levelIndex += 1;
    this.totalSpent += cost;
    this.sprite.setTexture(TEXTURE_KEYS.tower(this.definition.kind, this.levelIndex));
    this.playBuildBounce();
    this.onUpgraded();
  }

  specialize(specialization: TowerSpecialization) {
    if (!this.pendingSpecializations.includes(specialization)) {
      return;
    }
    this.specialization = specialization;
    this.totalSpent += specialization.level.cost;
    this.sprite.setTexture(TEXTURE_KEYS.towerSpecialization(specialization.id));
    this.playBuildBounce();
    this.onUpgraded();
  }

  destroy() {
    this.sprite.destroy();
  }

  abstract update(deltaMs: number): void;

  protected abstract onUpgraded(): void;

  private playBuildBounce() {
    this.sprite.setScale(1, 0.6);
    this.scene.tweens.add({ targets: this.sprite, scaleY: 1, duration: 320, ease: "Back.easeOut" });
  }
}
