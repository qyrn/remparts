import type Phaser from "phaser";
import { TEXTURE_KEYS } from "../art/textureKeys";
import { soundBoard } from "../audio/SoundBoard";
import { TOWER_ORDER, TOWERS } from "../config/towers";
import type { BuildSlot } from "../entities/BuildSlot";
import { BarracksTower } from "../entities/towers/BarracksTower";
import { createTower } from "../entities/towers/createTower";
import type { Tower } from "../entities/towers/Tower";
import type { Battlefield } from "../systems/Battlefield";
import { GAME_EVENTS, type GameState } from "../systems/GameState";
import type { TowerKind, TowerSpecialization } from "../types/definitions";
import type { RallyPicker } from "./RallyPicker";
import type { RingMenu, RingMenuAction } from "./RingMenu";
import { describeSpecialization, describeTowerLevel } from "./towerDescriptions";

const TOWER_ICON_SCALE = 0.42;

export class SlotMenuController {
  private activeSlot: BuildSlot | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly battlefield: Battlefield,
    private readonly gameState: GameState,
    private readonly menu: RingMenu,
    private readonly rallyPicker: RallyPicker,
    private readonly isTargetingSpell: () => boolean,
  ) {
    gameState.on(GAME_EVENTS.goldChanged, () => this.menu.refresh());
    gameState.on(GAME_EVENTS.gameOver, () => this.close());
  }

  openFor(slot: BuildSlot) {
    if (this.gameState.isOver || this.rallyPicker.isActive || this.isTargetingSpell()) {
      return;
    }
    if (this.activeSlot === slot && this.menu.isOpen) {
      this.close();
      return;
    }
    this.activeSlot = slot;
    const tower = slot.tower;
    if (tower) {
      this.menu.open(slot.position, this.towerActions(slot, tower), tower.range);
    } else {
      this.menu.open(slot.position, this.buildActions(slot), null);
    }
  }

  close() {
    this.activeSlot = null;
    this.menu.close();
  }

  private buildActions(slot: BuildSlot): RingMenuAction[] {
    return TOWER_ORDER.map((kind) => {
      const definition = TOWERS[kind];
      const firstLevel = definition.levels[0];
      const cost = firstLevel?.cost ?? 0;
      return {
        textureKey: TEXTURE_KEYS.tower(kind, 0),
        iconScale: TOWER_ICON_SCALE,
        price: cost,
        title: definition.name,
        description: `${definition.description}\n${describeTowerLevel(definition, 0)}`,
        previewRange: firstLevel?.range ?? null,
        isAvailable: () => this.gameState.canAfford(cost),
        onSelect: () => this.build(slot, kind, cost),
      };
    });
  }

  private towerActions(slot: BuildSlot, tower: Tower): RingMenuAction[] {
    const actions: RingMenuAction[] = [];
    const upgradeCost = tower.nextLevelCost;
    if (upgradeCost !== null) {
      const nextLevelIndex = tower.levelNumber;
      actions.push({
        textureKey: TEXTURE_KEYS.upgrade,
        iconScale: 1.1,
        price: upgradeCost,
        title: `Niveau ${nextLevelIndex + 1}`,
        description: describeTowerLevel(tower.definition, nextLevelIndex),
        previewRange: tower.definition.levels[nextLevelIndex]?.range ?? null,
        isAvailable: () => this.gameState.canAfford(upgradeCost),
        onSelect: () => this.upgrade(tower, upgradeCost),
      });
    }
    for (const specialization of tower.pendingSpecializations) {
      const cost = specialization.level.cost;
      actions.push({
        textureKey: TEXTURE_KEYS.towerSpecialization(specialization.id),
        iconScale: TOWER_ICON_SCALE,
        price: cost,
        title: specialization.name,
        description: describeSpecialization(specialization),
        previewRange: specialization.level.range,
        isAvailable: () => this.gameState.canAfford(cost),
        onSelect: () => this.specialize(tower, specialization),
      });
    }
    if (tower instanceof BarracksTower) {
      actions.push({
        textureKey: TEXTURE_KEYS.rallyFlag,
        iconScale: 0.9,
        price: null,
        title: "Déplacer le drapeau",
        description: "Tes soldats iront se poster là où tu cliques",
        previewRange: tower.range,
        isAvailable: () => true,
        onSelect: () => {
          this.close();
          this.rallyPicker.start(tower);
        },
      });
    }
    actions.push({
      textureKey: TEXTURE_KEYS.sell,
      iconScale: 1.1,
      price: tower.sellValue,
      title: "Vendre",
      description: `Tu récupères ${tower.sellValue} pièces`,
      previewRange: null,
      isAvailable: () => true,
      onSelect: () => this.sell(slot, tower),
    });
    return actions;
  }

  private build(slot: BuildSlot, kind: TowerKind, cost: number) {
    if (!this.gameState.spend(cost)) {
      return;
    }
    const tower = createTower(this.scene, kind, slot.position, this.battlefield);
    slot.placeTower(tower);
    soundBoard.play("build");
    this.battlefield.addTower(tower);
    this.close();
  }

  private upgrade(tower: Tower, cost: number) {
    if (!this.gameState.spend(cost)) {
      return;
    }
    tower.upgrade();
    soundBoard.play("build");
    this.close();
  }

  private specialize(tower: Tower, specialization: TowerSpecialization) {
    if (!this.gameState.spend(specialization.level.cost)) {
      return;
    }
    tower.specialize(specialization);
    soundBoard.play("build");
    this.close();
  }

  private sell(slot: BuildSlot, tower: Tower) {
    this.gameState.earn(tower.sellValue);
    soundBoard.play("sell");
    this.battlefield.removeTower(tower);
    slot.clearTower();
    this.close();
  }
}
