import Phaser from "phaser";
import { registerCharacterTextures } from "../art/characterArt";
import { registerPropTextures } from "../art/propArt";
import { registerTerrainTexture } from "../art/terrainArt";
import { registerTowerTextures } from "../art/towerArt";
import { LEVELS } from "../config/levels";
import { SCENE_KEYS } from "./sceneKeys";

export class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.boot);
  }

  create() {
    registerTowerTextures(this);
    registerCharacterTextures(this);
    registerPropTextures(this);
    for (const level of LEVELS) {
      registerTerrainTexture(this, level);
    }
    this.scene.start(SCENE_KEYS.game, { levelIndex: 0 });
  }
}
