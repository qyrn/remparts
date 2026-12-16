import Phaser from "phaser";
import { PALETTE } from "../art/palette";
import { soundBoard } from "../audio/SoundBoard";
import { PATH_WIDTH } from "../config/balance";
import { CALL_TO_ARMS, FIRE_RAIN, SPELL_ORDER, SPELLS } from "../config/spells";
import { showExplosion, showHitSpark } from "../effects/combatEffects";
import { Meteor } from "../entities/Meteor";
import { Soldier } from "../entities/Soldier";
import type { Point, SpellId } from "../types/definitions";
import type { Battlefield } from "./Battlefield";
import type { GameState } from "./GameState";

const MAX_GAP_FROM_PATH = PATH_WIDTH * 0.8;
const REINFORCEMENT_SPACING = 22;

export const SPELL_EVENTS = {
  selectionChanged: "spell-selection-changed",
} as const;

export class SpellCaster extends Phaser.Events.EventEmitter {
  private readonly cooldowns = new Map<SpellId, number>();
  private selected: SpellId | null = null;
  private selectionPointerDownTime = -1;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly battlefield: Battlefield,
    private readonly gameState: GameState,
  ) {
    super();
    for (const spell of SPELL_ORDER) {
      this.cooldowns.set(spell, 0);
    }
    scene.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) =>
      this.handlePointer(pointer),
    );
    scene.input.keyboard?.on("keydown-ESC", () => this.cancel());
  }

  get selectedSpell(): SpellId | null {
    return this.selected;
  }

  get isTargeting(): boolean {
    return this.selected !== null;
  }

  cooldownRatio(spell: SpellId): number {
    return (this.cooldowns.get(spell) ?? 0) / SPELLS[spell].cooldownMs;
  }

  isReady(spell: SpellId): boolean {
    return (this.cooldowns.get(spell) ?? 0) <= 0 && !this.gameState.isOver;
  }

  select(spell: SpellId) {
    if (!this.isReady(spell)) {
      soundBoard.play("denied");
      return;
    }
    this.selected = this.selected === spell ? null : spell;
    this.selectionPointerDownTime = this.scene.input.activePointer.downTime;
    this.emit(SPELL_EVENTS.selectionChanged, this.selected);
  }

  cancel() {
    if (this.selected === null) {
      return;
    }
    this.selected = null;
    this.emit(SPELL_EVENTS.selectionChanged, null);
  }

  update(deltaMs: number) {
    for (const [spell, remaining] of this.cooldowns) {
      if (remaining > 0) {
        this.cooldowns.set(spell, Math.max(0, remaining - deltaMs));
      }
    }
  }

  private handlePointer(pointer: Phaser.Input.Pointer) {
    const spell = this.selected;
    if (spell === null || pointer.downTime === this.selectionPointerDownTime) {
      return;
    }
    if (pointer.rightButtonDown()) {
      this.cancel();
      return;
    }
    const target = { x: pointer.worldX, y: pointer.worldY };
    if (!this.cast(spell, target)) {
      soundBoard.play("denied");
      showHitSpark(this.scene, target, PALETTE.heart);
      return;
    }
    this.cooldowns.set(spell, SPELLS[spell].cooldownMs);
    this.cancel();
  }

  private cast(spell: SpellId, target: Point): boolean {
    if (spell === "fireRain") {
      this.castFireRain(target);
      return true;
    }
    return this.castCallToArms(target);
  }

  private castFireRain(target: Point) {
    for (let index = 0; index < FIRE_RAIN.meteorCount; index += 1) {
      const angle = (Math.PI * 2 * index) / FIRE_RAIN.meteorCount;
      const landing = {
        x: target.x + Math.cos(angle) * FIRE_RAIN.scatterRadius * (index === 0 ? 0 : 1),
        y: target.y + Math.sin(angle) * FIRE_RAIN.scatterRadius * 0.6 * (index === 0 ? 0 : 1),
      };
      this.battlefield.addProjectile(
        new Meteor(this.scene, landing, FIRE_RAIN.fallMs, index * FIRE_RAIN.staggerMs, (impact) => {
          showExplosion(this.scene, impact, FIRE_RAIN.impactRadius);
          soundBoard.play("explosion");
          this.battlefield.damageArea(
            impact,
            FIRE_RAIN.impactRadius,
            FIRE_RAIN.damageMin,
            FIRE_RAIN.damageMax,
            "magic",
            false,
          );
        }),
      );
    }
  }

  private castCallToArms(target: Point): boolean {
    const onPath = this.battlefield.rallyPointNear(target);
    if (Math.hypot(onPath.x - target.x, onPath.y - target.y) > MAX_GAP_FROM_PATH) {
      return false;
    }
    for (let index = 0; index < CALL_TO_ARMS.soldierCount; index += 1) {
      const offsetX = (index - (CALL_TO_ARMS.soldierCount - 1) / 2) * REINFORCEMENT_SPACING;
      const home = { x: onPath.x + offsetX, y: onPath.y };
      this.battlefield.addReinforcement(
        new Soldier(this.scene, home, home, CALL_TO_ARMS.stats, CALL_TO_ARMS.lifetimeMs),
      );
    }
    soundBoard.play("rally");
    return true;
  }
}
