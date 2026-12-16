import type Phaser from "phaser";
import { TOWERS } from "../../config/towers";
import type { Battlefield } from "../../systems/Battlefield";
import type { Point, TowerKind } from "../../types/definitions";
import { AttackTower } from "./AttackTower";
import { BarracksTower } from "./BarracksTower";
import type { Tower } from "./Tower";

export function createTower(
  scene: Phaser.Scene,
  kind: TowerKind,
  position: Point,
  battlefield: Battlefield,
): Tower {
  const definition = TOWERS[kind];
  if (definition.role === "barracks") {
    return new BarracksTower(scene, definition, position, battlefield);
  }
  return new AttackTower(scene, definition, position, battlefield);
}
