import Phaser from "phaser";
import { PALETTE } from "../art/palette";
import { TEXTURE_KEYS } from "../art/textureKeys";
import { ENEMIES } from "../config/enemies";
import type { WaveManager } from "../systems/WaveManager";
import type { Point } from "../types/definitions";
import { ParchmentTooltip } from "./ParchmentTooltip";

const BUTTON_DEPTH = 18000;
const RING_CENTER_Y = -42;
const RING_RADIUS = 30;

export class WaveCallButton extends Phaser.GameObjects.Container {
  private readonly ring: Phaser.GameObjects.Graphics;
  private readonly tooltip: ParchmentTooltip;
  private readonly pulse: Phaser.Tweens.Tween;

  constructor(
    scene: Phaser.Scene,
    position: Point,
    private readonly waveManager: WaveManager,
  ) {
    super(scene, position.x, position.y);
    this.ring = scene.add.graphics();
    const banner = scene.add.image(0, 0, TEXTURE_KEYS.waveBanner).setOrigin(0.18, 0.97);
    const hitArea = scene.add.circle(10, RING_CENTER_Y, RING_RADIUS, PALETTE.white, 0.001);
    hitArea.setInteractive({ useHandCursor: true });
    this.add([this.ring, banner, hitArea]);
    this.setDepth(BUTTON_DEPTH);
    scene.add.existing(this);
    this.tooltip = new ParchmentTooltip(scene);
    this.tooltip.setDepth(BUTTON_DEPTH + 1);
    this.pulse = scene.tweens.add({
      targets: banner,
      scale: 1.08,
      duration: 520,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
    hitArea.on("pointerover", () => this.showTooltip());
    hitArea.on("pointerout", () => this.tooltip.hide());
    hitArea.on("pointerdown", () => {
      this.tooltip.hide();
      this.waveManager.callNextWave();
    });
  }

  refresh() {
    const callable = this.waveManager.canCallNextWave;
    this.setVisible(callable);
    if (!callable) {
      this.tooltip.hide();
      return;
    }
    this.pulse.setTimeScale(this.waveManager.currentWaveNumber === 0 ? 1 : 0.5);
    this.ring.clear();
    this.ring.fillStyle(PALETTE.outline, 0.45);
    this.ring.fillCircle(10, RING_CENTER_Y, RING_RADIUS);
    const ratio = this.waveManager.countdownRatio;
    if (ratio > 0) {
      this.ring.lineStyle(5, PALETTE.gold, 1);
      this.ring.beginPath();
      this.ring.arc(
        10,
        RING_CENTER_Y,
        RING_RADIUS - 3,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * ratio,
        false,
      );
      this.ring.strokePath();
    }
  }

  private showTooltip() {
    const isFirstWave = this.waveManager.currentWaveNumber === 0;
    const title = isFirstWave ? "Ils arrivent par ici" : "Vague suivante";
    const lineup = [...this.waveManager.nextWaveComposition()]
      .map(([kind, count]) => `${ENEMIES[kind].name} x${count}`)
      .join(", ");
    const callHint = isFirstWave
      ? "Clique pour lancer la première vague"
      : `Appelle-la maintenant et gagne ${this.waveManager.earlyCallBonus} pièces`;
    const body = `${callHint}\nEn approche : ${lineup}`;
    this.tooltip.showAt({ x: this.x + 110, aboveY: this.y - 80, belowY: this.y + 10 }, title, body);
  }
}
