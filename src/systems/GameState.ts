import Phaser from "phaser";
import { STAR_THRESHOLDS } from "../config/balance";

export type GameOutcome = "victory" | "defeat";

export const GAME_EVENTS = {
  goldChanged: "gold-changed",
  livesChanged: "lives-changed",
  waveChanged: "wave-changed",
  gameOver: "game-over",
} as const;

export class GameState extends Phaser.Events.EventEmitter {
  private goldAmount: number;
  private livesLeft: number;
  private outcome: GameOutcome | null = null;

  constructor(
    startGold: number,
    readonly startLives: number,
  ) {
    super();
    this.goldAmount = startGold;
    this.livesLeft = startLives;
  }

  get gold(): number {
    return this.goldAmount;
  }

  get lives(): number {
    return this.livesLeft;
  }

  get isOver(): boolean {
    return this.outcome !== null;
  }

  starRating(): number {
    const ratio = this.livesLeft / this.startLives;
    if (ratio >= STAR_THRESHOLDS.threeStars) {
      return 3;
    }
    return ratio >= STAR_THRESHOLDS.twoStars ? 2 : 1;
  }

  canAfford(cost: number): boolean {
    return this.goldAmount >= cost;
  }

  earn(amount: number) {
    this.goldAmount += amount;
    this.emit(GAME_EVENTS.goldChanged, this.goldAmount);
  }

  spend(cost: number): boolean {
    if (!this.canAfford(cost)) {
      return false;
    }
    this.goldAmount -= cost;
    this.emit(GAME_EVENTS.goldChanged, this.goldAmount);
    return true;
  }

  loseLives(amount: number) {
    if (this.isOver) {
      return;
    }
    this.livesLeft = Math.max(0, this.livesLeft - amount);
    this.emit(GAME_EVENTS.livesChanged, this.livesLeft);
    if (this.livesLeft === 0) {
      this.finish("defeat");
    }
  }

  announceWave(waveNumber: number, totalWaves: number) {
    this.emit(GAME_EVENTS.waveChanged, waveNumber, totalWaves);
  }

  finish(outcome: GameOutcome) {
    if (this.isOver) {
      return;
    }
    this.outcome = outcome;
    this.emit(GAME_EVENTS.gameOver, outcome);
  }
}
