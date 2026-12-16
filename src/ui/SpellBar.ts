import type Phaser from "phaser";
import { PALETTE } from "../art/palette";
import { TEXTURE_KEYS } from "../art/textureKeys";
import { WORLD_HEIGHT, WORLD_WIDTH } from "../config/balance";
import { SPELL_ORDER, SPELLS } from "../config/spells";
import { SPELL_EVENTS, type SpellCaster } from "../systems/SpellCaster";
import type { SpellId } from "../types/definitions";
import { ParchmentTooltip } from "./ParchmentTooltip";
import { TEXT_STYLES } from "./textStyles";

const BUTTON_RADIUS = 32;
const FIRST_BUTTON_X = 160;
const BUTTON_GAP = 84;
const BUTTON_Y = WORLD_HEIGHT - 50;

interface SpellButton {
  spell: SpellId;
  container: Phaser.GameObjects.Container;
  cooldownShade: Phaser.GameObjects.Graphics;
  selectionRing: Phaser.GameObjects.Graphics;
}

export class SpellBar {
  private readonly buttons: SpellButton[];
  private readonly tooltip: ParchmentTooltip;
  private readonly hint: Phaser.GameObjects.Text;

  constructor(
    scene: Phaser.Scene,
    private readonly spellCaster: SpellCaster,
  ) {
    this.tooltip = new ParchmentTooltip(scene);
    this.hint = scene.add
      .text(WORLD_WIDTH / 2, 92, "", TEXT_STYLES.bannerSubtitle)
      .setOrigin(0.5)
      .setVisible(false);
    this.buttons = SPELL_ORDER.map((spell, index) =>
      this.createButton(scene, spell, FIRST_BUTTON_X + index * BUTTON_GAP),
    );
    spellCaster.on(SPELL_EVENTS.selectionChanged, (selected: SpellId | null) => {
      this.hint.setVisible(selected !== null);
      if (selected !== null) {
        this.hint.setText(`Clique sur la carte pour lancer ${SPELLS[selected].name}`);
      }
    });
  }

  refresh() {
    for (const button of this.buttons) {
      const ratio = this.spellCaster.cooldownRatio(button.spell);
      button.cooldownShade.clear();
      if (ratio > 0) {
        button.cooldownShade.fillStyle(PALETTE.outline, 0.65);
        button.cooldownShade.slice(
          0,
          0,
          BUTTON_RADIUS - 3,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * ratio,
          false,
        );
        button.cooldownShade.fillPath();
      }
      button.selectionRing.setVisible(this.spellCaster.selectedSpell === button.spell);
    }
  }

  private createButton(scene: Phaser.Scene, spell: SpellId, x: number): SpellButton {
    const container = scene.add.container(x, BUTTON_Y);
    const disc = scene.add
      .circle(0, 0, BUTTON_RADIUS, PALETTE.stoneDark)
      .setStrokeStyle(4, PALETTE.outline);
    const inner = scene.add.circle(0, 0, BUTTON_RADIUS - 6, PALETTE.stone);
    const icon = scene.add.image(0, 0, TEXTURE_KEYS.spellIcon(spell));
    const cooldownShade = scene.add.graphics();
    const selectionRing = scene.add.graphics().setVisible(false);
    selectionRing.lineStyle(4, PALETTE.gold, 1);
    selectionRing.strokeCircle(0, 0, BUTTON_RADIUS + 4);
    container.add([disc, inner, icon, cooldownShade, selectionRing]);
    disc.setInteractive({ useHandCursor: true });
    disc.on("pointerover", () => {
      const definition = SPELLS[spell];
      this.tooltip.showAt(
        { x: x + 60, aboveY: BUTTON_Y - BUTTON_RADIUS - 8, belowY: BUTTON_Y },
        definition.name,
        `${definition.description}\nRecharge : ${definition.cooldownMs / 1000} s`,
      );
    });
    disc.on("pointerout", () => this.tooltip.hide());
    disc.on("pointerdown", () => this.spellCaster.select(spell));
    return { spell, container, cooldownShade, selectionRing };
  }
}
