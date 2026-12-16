import type Phaser from "phaser";
import { soundBoard } from "../audio/SoundBoard";
import { ENEMIES } from "../config/enemies";
import { showFloatingGold } from "../effects/combatEffects";
import { Enemy } from "../entities/Enemy";
import type { Tower } from "../entities/towers/Tower";
import type { ActiveProjectile } from "../types/combat";
import type { DamageType, EnemyKind, Point } from "../types/definitions";
import { isWithinRange, randomInteger } from "../utils/geometry";
import type { GameState } from "./GameState";
import type { PathRoute } from "./PathRoute";

export class Battlefield {
  private livingEnemies: Enemy[] = [];
  private projectiles: ActiveProjectile[] = [];
  private towers: Tower[] = [];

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
    this.livingEnemies.push(new Enemy(this.scene, ENEMIES[kind], route));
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

  leadingEnemyInRange(origin: Point, range: number): Enemy | null {
    let leader: Enemy | null = null;
    for (const enemy of this.livingEnemies) {
      if (!enemy.isAlive || !isWithinRange(origin, enemy, range)) {
        continue;
      }
      if (!leader || enemy.progress > leader.progress) {
        leader = enemy;
      }
    }
    return leader;
  }

  damageArea(
    center: Point,
    radius: number,
    damageMin: number,
    damageMax: number,
    damageType: DamageType,
  ) {
    for (const enemy of this.livingEnemies) {
      if (enemy.isAlive && isWithinRange(center, enemy, radius)) {
        enemy.takeDamage(randomInteger(damageMin, damageMax), damageType);
      }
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
    for (const projectile of this.projectiles) {
      projectile.update(deltaMs);
    }
    this.projectiles = this.projectiles.filter((projectile) => !projectile.isFinished);
    for (const enemy of this.livingEnemies) {
      enemy.update(deltaMs);
    }
    this.settleFallenEnemies();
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
      }
    }
    this.livingEnemies = stillAlive;
  }
}
