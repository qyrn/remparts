import type Phaser from "phaser";
import { PALETTE } from "../art/palette";
import { soundBoard } from "../audio/SoundBoard";
import { ENEMIES } from "../config/enemies";
import { showFloatingGold } from "../effects/combatEffects";
import { showLightning, showPulse } from "../effects/lightning";
import { Enemy } from "../entities/Enemy";
import type { Soldier } from "../entities/Soldier";
import type { Tower } from "../entities/towers/Tower";
import type { ActiveProjectile } from "../types/combat";
import type { DamageType, EnemyKind, Point } from "../types/definitions";
import { isWithinRange, perspectiveDistance, randomInteger } from "../utils/geometry";
import type { GameState } from "./GameState";
import type { PathRoute } from "./PathRoute";

const SPLIT_SPREAD = 14;

export class Battlefield {
  private livingEnemies: Enemy[] = [];
  private projectiles: ActiveProjectile[] = [];
  private towers: Tower[] = [];
  private reinforcements: Soldier[] = [];

  constructor(
    readonly scene: Phaser.Scene,
    private readonly routes: readonly PathRoute[],
    private readonly gameState: GameState,
  ) {}

  get enemies(): readonly Enemy[] {
    return this.livingEnemies;
  }

  get hasLivingEnemies(): boolean {
    return this.livingEnemies.length > 0;
  }

  spawnEnemy(kind: EnemyKind, pathIndex: number) {
    const route = this.routes[pathIndex] ?? this.routes[0];
    if (!route) {
      throw new Error("Level has no path");
    }
    this.spawnOnRoute(kind, route, 0);
  }

  addProjectile(projectile: ActiveProjectile) {
    this.projectiles.push(projectile);
  }

  addTower(tower: Tower) {
    this.towers.push(tower);
  }

  removeTower(tower: Tower) {
    this.towers = this.towers.filter((candidate) => candidate !== tower);
  }

  addReinforcement(soldier: Soldier) {
    this.reinforcements.push(soldier);
  }

  enemiesInRange(origin: Point, range: number, canHitFlying: boolean): Enemy[] {
    return this.livingEnemies.filter(
      (enemy) =>
        enemy.isAlive && (canHitFlying || !enemy.isFlying) && isWithinRange(origin, enemy, range),
    );
  }

  leadingEnemyInRange(origin: Point, range: number, canHitFlying: boolean): Enemy | null {
    return this.pickBest(
      this.enemiesInRange(origin, range, canHitFlying),
      (enemy) => enemy.progress,
    );
  }

  strongestEnemyInRange(origin: Point, range: number, canHitFlying: boolean): Enemy | null {
    return this.pickBest(
      this.enemiesInRange(origin, range, canHitFlying),
      (enemy) => enemy.currentHp,
    );
  }

  damageArea(
    center: Point,
    radius: number,
    damageMin: number,
    damageMax: number,
    damageType: DamageType,
    includeFlying: boolean,
  ) {
    for (const enemy of this.enemiesInRange(center, radius, includeFlying)) {
      enemy.takeDamage(randomInteger(damageMin, damageMax), damageType);
    }
  }

  chainFrom(
    first: Enemy,
    jumps: number,
    jumpRange: number,
    damage: number,
    damageType: DamageType,
  ) {
    const struck = new Set<Enemy>([first]);
    let current = first;
    let from = first.hitPoint;
    for (let jump = 0; jump < jumps; jump += 1) {
      const candidates = this.enemiesInRange(current, jumpRange, true).filter(
        (enemy) => !struck.has(enemy),
      );
      const next = this.pickBest(candidates, (enemy) => -perspectiveDistance(current, enemy));
      if (!next) {
        return;
      }
      showLightning(this.scene, from, next.hitPoint);
      next.takeDamage(damage, damageType);
      struck.add(next);
      current = next;
      from = next.hitPoint;
    }
  }

  rallyPointNear(point: Point): Point {
    let best: Point = point;
    let bestGap = Number.POSITIVE_INFINITY;
    for (const route of this.routes) {
      const candidate = route.positionAt(route.closestDistanceTo(point));
      const gap = Math.hypot(candidate.x - point.x, candidate.y - point.y);
      if (gap < bestGap) {
        bestGap = gap;
        best = { x: candidate.x, y: candidate.y };
      }
    }
    return best;
  }

  update(deltaMs: number) {
    for (const tower of this.towers) {
      tower.update(deltaMs);
    }
    for (const soldier of this.reinforcements) {
      soldier.update(deltaMs, this.livingEnemies);
    }
    this.reinforcements = this.reinforcements.filter((soldier) => !soldier.isExpired);
    for (const projectile of this.projectiles) {
      projectile.update(deltaMs);
    }
    this.projectiles = this.projectiles.filter((projectile) => !projectile.isFinished);
    for (const enemy of this.livingEnemies) {
      enemy.update(deltaMs);
      this.pulseHealAura(enemy, deltaMs);
    }
    this.settleFallenEnemies();
  }

  private pickBest(enemies: readonly Enemy[], score: (enemy: Enemy) => number): Enemy | null {
    let best: Enemy | null = null;
    for (const enemy of enemies) {
      if (!best || score(enemy) > score(best)) {
        best = enemy;
      }
    }
    return best;
  }

  private pulseHealAura(healer: Enemy, deltaMs: number) {
    const aura = healer.definition.healAura;
    if (!aura || !healer.consumeHealPulse(deltaMs)) {
      return;
    }
    showPulse(this.scene, healer, aura.radius, PALETTE.leafLight);
    for (const ally of this.enemiesInRange(healer, aura.radius, true)) {
      ally.heal(aura.amount);
    }
  }

  private spawnOnRoute(kind: EnemyKind, route: PathRoute, distance: number) {
    this.livingEnemies.push(new Enemy(this.scene, ENEMIES[kind], route, distance));
  }

  private splitApart(parent: Enemy) {
    const split = parent.definition.splitsInto;
    if (!split) {
      return [];
    }
    return Array.from({ length: split.count }, (_unused, index) => {
      const offset = (index - (split.count - 1) / 2) * SPLIT_SPREAD;
      return new Enemy(
        this.scene,
        ENEMIES[split.enemy],
        parent.route,
        Math.max(0, parent.progress + offset),
      );
    });
  }

  private settleFallenEnemies() {
    const stillAlive: Enemy[] = [];
    for (const enemy of this.livingEnemies) {
      if (enemy.isAlive) {
        stillAlive.push(enemy);
      } else if (enemy.hasEscaped) {
        this.gameState.loseLives(enemy.definition.livesCost);
        soundBoard.play("lifeLost");
      } else {
        this.gameState.earn(enemy.definition.bounty);
        soundBoard.play("enemyDeath");
        showFloatingGold(this.scene, enemy, enemy.definition.bounty);
        stillAlive.push(...this.splitApart(enemy));
      }
    }
    this.livingEnemies = stillAlive;
  }
}
