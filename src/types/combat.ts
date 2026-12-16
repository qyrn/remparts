import type { DamageType, Point } from "./definitions";

export interface MeleeOpponent extends Point {
  readonly isAlive: boolean;
  takeDamage(amount: number, damageType: DamageType): number;
}

export interface ActiveProjectile {
  readonly isFinished: boolean;
  update(deltaMs: number): void;
  destroy(): void;
}
