import { soundBoard } from "../audio/SoundBoard";
import { EARLY_CALL_GOLD_PER_SECOND, WAVE_COUNTDOWN_MS } from "../config/balance";
import type { EnemyKind, WaveDefinition } from "../types/definitions";
import type { Battlefield } from "./Battlefield";
import type { GameState } from "./GameState";

interface PendingSpawn {
  atMs: number;
  enemy: EnemyKind;
  pathIndex: number;
}

export class WaveManager {
  private launchedWaves = 0;
  private waveElapsedMs = 0;
  private pendingSpawns: PendingSpawn[] = [];
  private countdownRemainingMs: number | null = null;

  constructor(
    private readonly waves: readonly WaveDefinition[],
    private readonly battlefield: Battlefield,
    private readonly gameState: GameState,
  ) {}

  get totalWaves(): number {
    return this.waves.length;
  }

  get currentWaveNumber(): number {
    return this.launchedWaves;
  }

  get canCallNextWave(): boolean {
    const hasNextWave = this.launchedWaves < this.waves.length;
    const isWaiting = this.launchedWaves === 0 || this.countdownRemainingMs !== null;
    return hasNextWave && isWaiting && !this.gameState.isOver;
  }

  get countdownRatio(): number {
    if (this.countdownRemainingMs === null) {
      return 0;
    }
    return this.countdownRemainingMs / WAVE_COUNTDOWN_MS;
  }

  get earlyCallBonus(): number {
    if (this.countdownRemainingMs === null) {
      return 0;
    }
    return Math.ceil(this.countdownRemainingMs / 1000) * EARLY_CALL_GOLD_PER_SECOND;
  }

  nextWaveComposition(): ReadonlyMap<EnemyKind, number> {
    const composition = new Map<EnemyKind, number>();
    for (const group of this.waves[this.launchedWaves]?.groups ?? []) {
      composition.set(group.enemy, (composition.get(group.enemy) ?? 0) + group.count);
    }
    return composition;
  }

  callNextWave() {
    if (!this.canCallNextWave) {
      return;
    }
    const bonus = this.earlyCallBonus;
    if (bonus > 0) {
      this.gameState.earn(bonus);
    }
    this.launchNextWave();
  }

  update(deltaMs: number) {
    if (this.gameState.isOver) {
      return;
    }
    this.waveElapsedMs += deltaMs;
    this.releaseDueSpawns();
    this.tickCountdown(deltaMs);
    if (this.isLevelCleared()) {
      this.gameState.finish("victory");
    }
  }

  private launchNextWave() {
    const wave = this.waves[this.launchedWaves];
    if (!wave) {
      return;
    }
    this.launchedWaves += 1;
    this.countdownRemainingMs = null;
    this.waveElapsedMs = 0;
    for (const group of wave.groups) {
      for (let index = 0; index < group.count; index += 1) {
        this.pendingSpawns.push({
          atMs: group.delayMs + index * group.intervalMs,
          enemy: group.enemy,
          pathIndex: group.pathIndex,
        });
      }
    }
    this.pendingSpawns.sort((first, second) => first.atMs - second.atMs);
    this.gameState.announceWave(this.launchedWaves, this.waves.length);
    soundBoard.play("waveHorn");
  }

  private releaseDueSpawns() {
    while (this.pendingSpawns[0] && this.pendingSpawns[0].atMs <= this.waveElapsedMs) {
      const spawn = this.pendingSpawns.shift();
      if (spawn) {
        this.battlefield.spawnEnemy(spawn.enemy, spawn.pathIndex);
      }
    }
  }

  private tickCountdown(deltaMs: number) {
    const allSpawned = this.pendingSpawns.length === 0;
    const hasNextWave = this.launchedWaves > 0 && this.launchedWaves < this.waves.length;
    if (!allSpawned || !hasNextWave) {
      return;
    }
    if (this.countdownRemainingMs === null) {
      this.countdownRemainingMs = WAVE_COUNTDOWN_MS;
      return;
    }
    this.countdownRemainingMs -= deltaMs;
    if (this.countdownRemainingMs <= 0) {
      this.launchNextWave();
    }
  }

  private isLevelCleared(): boolean {
    return (
      this.launchedWaves === this.waves.length &&
      this.pendingSpawns.length === 0 &&
      !this.battlefield.hasLivingEnemies
    );
  }
}
