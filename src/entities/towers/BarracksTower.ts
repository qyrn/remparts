import type Phaser from "phaser";
import { TEXTURE_KEYS } from "../../art/textureKeys";
import type { Battlefield } from "../../systems/Battlefield";
import type { BarracksTowerDefinition, BarracksTowerLevel, Point } from "../../types/definitions";
import { Soldier } from "../Soldier";
import { Tower } from "./Tower";

const FORMATION: readonly Point[] = [
  { x: 0, y: -12 },
  { x: -18, y: 8 },
  { x: 18, y: 8 },
];

function formationSpot(rallyPoint: Point, index: number): Point {
  const offset = FORMATION[index % FORMATION.length] ?? { x: 0, y: 0 };
  return { x: rallyPoint.x + offset.x, y: rallyPoint.y + offset.y };
}

export class BarracksTower extends Tower {
  private readonly soldiers: Soldier[] = [];
  private readonly rallyFlag: Phaser.GameObjects.Image;

  constructor(
    scene: Phaser.Scene,
    private readonly barracksDefinition: BarracksTowerDefinition,
    position: Point,
    battlefield: Battlefield,
  ) {
    super(scene, barracksDefinition, position, battlefield);
    const rallyPoint = battlefield.rallyPointNear(position);
    this.rallyFlag = scene.add
      .image(rallyPoint.x, rallyPoint.y, TEXTURE_KEYS.rallyFlag)
      .setOrigin(0.25, 0.95);
    this.rallyFlag.setDepth(rallyPoint.y - 20).setAlpha(0.85);
    const door = { x: position.x, y: position.y - 4 };
    for (let index = 0; index < this.stats.soldierCount; index += 1) {
      this.soldiers.push(new Soldier(scene, door, formationSpot(rallyPoint, index), this.stats));
    }
  }

  moveRally(rallyPoint: Point) {
    this.rallyFlag.setPosition(rallyPoint.x, rallyPoint.y).setDepth(rallyPoint.y - 20);
    this.soldiers.forEach((soldier, index) => {
      soldier.setHome(formationSpot(rallyPoint, index));
    });
  }

  private get stats(): BarracksTowerLevel {
    const specialized = this.barracksDefinition.specializations.find(
      (candidate) => candidate.id === this.specialization?.id,
    );
    if (specialized) {
      return specialized.level;
    }
    const level = this.barracksDefinition.levels[this.levelIndex];
    if (!level) {
      throw new Error(`Level ${this.levelIndex} missing for barracks`);
    }
    return level;
  }

  update(deltaMs: number) {
    for (const soldier of this.soldiers) {
      soldier.update(deltaMs, this.battlefield.enemies);
    }
  }

  protected onUpgraded() {
    for (const soldier of this.soldiers) {
      soldier.applyStats(this.stats);
    }
  }

  override destroy() {
    for (const soldier of this.soldiers) {
      soldier.destroy();
    }
    this.rallyFlag.destroy();
    super.destroy();
  }
}
