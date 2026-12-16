import type Phaser from "phaser";
import { CSS_COLORS, FONTS, PALETTE } from "../art/palette";
import { PERSPECTIVE_Y_SCALE } from "../config/balance";
import type { Point } from "../types/definitions";

const EFFECT_DEPTH = 15000;

export function showFloatingGold(scene: Phaser.Scene, position: Point, amount: number) {
  showFloatingText(scene, position, `+${amount}`, PALETTE.gold);
}

export function showFloatingText(
  scene: Phaser.Scene,
  position: Point,
  text: string,
  color: number,
) {
  const label = scene.add
    .text(position.x, position.y - 40, text, {
      fontFamily: FONTS.body,
      fontStyle: "800",
      fontSize: "20px",
      color: `#${color.toString(16).padStart(6, "0")}`,
      stroke: CSS_COLORS.ink,
      strokeThickness: 5,
    })
    .setOrigin(0.5)
    .setDepth(EFFECT_DEPTH);
  scene.tweens.add({
    targets: label,
    y: label.y - 26,
    alpha: 0,
    duration: 1000,
    ease: "Cubic.easeOut",
    onComplete: () => label.destroy(),
  });
}

export function showExplosion(scene: Phaser.Scene, position: Point, radius: number) {
  const scorch = scene.add
    .ellipse(
      position.x,
      position.y,
      radius * 2,
      radius * 2 * PERSPECTIVE_Y_SCALE,
      PALETTE.shadow,
      0.3,
    )
    .setDepth(1);
  const blast = scene.add
    .circle(position.x, position.y - 8, radius * 0.5, PALETTE.gold, 0.95)
    .setDepth(EFFECT_DEPTH);
  const smoke = scene.add
    .circle(position.x, position.y - 14, radius * 0.4, PALETTE.stoneLight, 0.8)
    .setDepth(EFFECT_DEPTH);
  scene.tweens.add({
    targets: blast,
    scale: 2,
    alpha: 0,
    duration: 280,
    ease: "Quad.easeOut",
    onComplete: () => blast.destroy(),
  });
  scene.tweens.add({
    targets: smoke,
    scale: 2.6,
    y: smoke.y - 24,
    alpha: 0,
    duration: 700,
    ease: "Sine.easeOut",
    onComplete: () => smoke.destroy(),
  });
  scene.tweens.add({
    targets: scorch,
    alpha: 0,
    duration: 2200,
    onComplete: () => scorch.destroy(),
  });
}

export function showMuzzleFlash(
  scene: Phaser.Scene,
  position: Point,
  color: number,
  radius: number,
) {
  const flash = scene.add.circle(position.x, position.y, radius, color, 0.9).setDepth(EFFECT_DEPTH);
  scene.tweens.add({
    targets: flash,
    scale: 2.4,
    alpha: 0,
    y: position.y - radius,
    duration: 260,
    ease: "Quad.easeOut",
    onComplete: () => flash.destroy(),
  });
}

export function showHitSpark(scene: Phaser.Scene, position: Point, color: number) {
  const spark = scene.add.circle(position.x, position.y, 5, color, 1).setDepth(EFFECT_DEPTH);
  scene.tweens.add({
    targets: spark,
    scale: 2.2,
    alpha: 0,
    duration: 200,
    onComplete: () => spark.destroy(),
  });
}
