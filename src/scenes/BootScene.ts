import Phaser from "phaser";
import { registerEnemyTextures } from "../art/enemyArt";
import { registerHeroTextures } from "../art/heroArt";
import { registerPropTextures } from "../art/propArt";
import { registerSoldierTextures } from "../art/soldierArt";
import { registerTerrainTexture } from "../art/terrainArt";
import { registerTowerTextures } from "../art/towerArt";
import { registerWorldMapTexture } from "../art/worldMapArt";
import { LEVELS } from "../config/levels";
import { SCENE_KEYS } from "./sceneKeys";

export class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.boot);
  }

  create() {
    registerTowerTextures(this);
    registerEnemyTextures(this);
    registerSoldierTextures(this);
    registerHeroTextures(this);
    registerWorldMapTexture(this);
    registerPropTextures(this);
    for (const level of LEVELS) {
      registerTerrainTexture(this, level);
    }
    this.scene.start(SCENE_KEYS.worldMap);
  }
}
