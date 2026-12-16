import Phaser from "phaser";
import { SPRITE_ORIGIN, TEXTURE_KEYS } from "../art/textureKeys";
import { GAME_SPEEDS } from "../config/balance";
import { HEROES } from "../config/heroes";
import { LEVELS } from "../config/levels";
import { BuildSlot } from "../entities/BuildSlot";
import { Hero } from "../entities/Hero";
import { Battlefield } from "../systems/Battlefield";
import { GAME_EVENTS, type GameOutcome, GameState } from "../systems/GameState";
import { PathRoute } from "../systems/PathRoute";
import { progressStore } from "../systems/ProgressStore";
import { SpellCaster } from "../systems/SpellCaster";
import { WaveManager } from "../systems/WaveManager";
import type { HeroId, LevelDefinition } from "../types/definitions";
import { HeroController } from "../ui/HeroController";
import { RallyPicker } from "../ui/RallyPicker";
import { RingMenu } from "../ui/RingMenu";
import { SlotMenuController } from "../ui/SlotMenuController";
import { WaveCallButton } from "../ui/WaveCallButton";
import type { HudSceneData } from "./HudScene";
import { SCENE_KEYS } from "./sceneKeys";

export interface GameSceneData {
  levelIndex: number;
  heroId: HeroId;
}

export class GameScene extends Phaser.Scene {
  private battlefield!: Battlefield;
  private waveManager!: WaveManager;
  private waveCallButton!: WaveCallButton;
  private spellCaster!: SpellCaster;
  private hero!: Hero;
  private speedIndex = 0;

  constructor() {
    super(SCENE_KEYS.game);
  }

  create(data: GameSceneData) {
    const level = LEVELS[data.levelIndex];
    if (!level) {
      throw new Error(`Unknown level index ${data.levelIndex}`);
    }
    this.speedIndex = 0;
    const gameState = new GameState(level.startGold, level.lives);
    gameState.once(GAME_EVENTS.gameOver, (outcome: GameOutcome) => {
      if (outcome === "victory") {
        progressStore.recordVictory(level.id, gameState.starRating());
      }
    });
    const routes = level.paths.map((points) => new PathRoute(points));
    this.battlefield = new Battlefield(this, routes, gameState);
    this.waveManager = new WaveManager(level.waves, this.battlefield, gameState);

    this.add.image(0, 0, TEXTURE_KEYS.terrain(level.id)).setOrigin(0, 0).setDepth(0);
    this.placeDecor(level);

    this.input.mouse?.disableContextMenu();
    this.spellCaster = new SpellCaster(this, this.battlefield, gameState);
    this.hero = new Hero(this, HEROES[data.heroId], level.heroSpawn, this.battlefield);
    const heroController = new HeroController(this, this.hero);
    const rallyPicker = new RallyPicker(this, this.battlefield);
    const slotMenu = new SlotMenuController(
      this,
      this.battlefield,
      gameState,
      new RingMenu(this),
      rallyPicker,
      () => this.spellCaster.isTargeting || heroController.isSelected,
    );
    for (const position of level.buildSlots) {
      new BuildSlot(this, position, (slot) => slotMenu.openFor(slot));
    }
    this.input.on(
      Phaser.Input.Events.POINTER_DOWN,
      (_pointer: Phaser.Input.Pointer, hitObjects: Phaser.GameObjects.GameObject[]) => {
        if (hitObjects.length === 0) {
          slotMenu.close();
        }
      },
    );
    this.waveCallButton = new WaveCallButton(this, level.waveCallPosition, this.waveManager);

    const hudData: HudSceneData = {
      gameState,
      totalWaves: this.waveManager.totalWaves,
      onToggleSpeed: () => this.toggleSpeed(),
      onRestart: () => this.restartLevel(data),
      onBackToMap: () => this.leaveTo(SCENE_KEYS.worldMap, {}),
      spellCaster: this.spellCaster,
      hero: this.hero,
      onHeroPortraitClick: () => heroController.toggleSelection(),
    };
    this.scene.launch(SCENE_KEYS.hud, hudData);
  }

  update(_time: number, deltaMs: number) {
    const scaledDelta = deltaMs * this.currentSpeed;
    this.waveManager.update(scaledDelta);
    this.battlefield.update(scaledDelta);
    this.spellCaster.update(scaledDelta);
    this.hero.update(scaledDelta);
    this.waveCallButton.refresh();
  }

  private get currentSpeed(): number {
    return GAME_SPEEDS[this.speedIndex] ?? 1;
  }

  private toggleSpeed(): number {
    this.speedIndex = (this.speedIndex + 1) % GAME_SPEEDS.length;
    this.tweens.timeScale = this.currentSpeed;
    this.anims.globalTimeScale = this.currentSpeed;
    return this.currentSpeed;
  }

  private restartLevel(data: GameSceneData) {
    this.leaveTo(SCENE_KEYS.game, data);
  }

  private leaveTo(sceneKey: string, data: object) {
    this.tweens.timeScale = 1;
    this.anims.globalTimeScale = 1;
    this.scene.stop(SCENE_KEYS.hud);
    this.scene.start(sceneKey, data);
  }

  private placeDecor(level: LevelDefinition) {
    for (const item of level.decor) {
      this.add
        .image(item.x, item.y, TEXTURE_KEYS.decor(item.kind))
        .setOrigin(SPRITE_ORIGIN.decor.x, SPRITE_ORIGIN.decor.y)
        .setScale(item.scale)
        .setDepth(item.y);
    }
  }
}
