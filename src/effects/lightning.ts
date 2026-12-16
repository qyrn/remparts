import type Phaser from "phaser";
import { PALETTE } from "../art/palette";
import type { Point } from "../types/definitions";

const SEGMENTS = 6;
const JITTER = 9;
const LIGHTNING_DEPTH = 15000;

function zigzag(from: Point, to: Point): Point[] {
  const points: Point[] = [from];
  for (let index = 1; index < SEGMENTS; index += 1) {
    const ratio = index / SEGMENTS;
    points.push({
      x: from.x + (to.x - from.x) * ratio + (Math.random() - 0.5) * JITTER * 2,
      y: from.y + (to.y - from.y) * ratio + (Math.random() - 0.5) * JITTER * 2,
    });
  }
  points.push(to);
  return points;
}

export function showLightning(scene: Phaser.Scene, from: Point, to: Point) {
  const bolt = scene.add.graphics().setDepth(LIGHTNING_DEPTH);
  const path = zigzag(from, to);
  for (const [width, color] of [
    [6, PALETTE.gold],
    [2, PALETTE.white],
  ] as const) {
    bolt.lineStyle(width, color, 1);
    bolt.beginPath();
    bolt.moveTo(from.x, from.y);
    for (const point of path) {
      bolt.lineTo(point.x, point.y);
    }
    bolt.strokePath();
  }
  scene.tweens.add({ targets: bolt, alpha: 0, duration: 220, onComplete: () => bolt.destroy() });
}

export function showHealPulse(scene: Phaser.Scene, center: Point, radius: number) {
  const ring = scene.add
    .ellipse(center.x, center.y, radius * 0.5, radius * 0.36, PALETTE.leafLight, 0.35)
    .setStrokeStyle(2, PALETTE.leafLight, 0.9)
    .setDepth(3);
  scene.tweens.add({
    targets: ring,
    scale: 4,
    alpha: 0,
    duration: 600,
    onComplete: () => ring.destroy(),
  });
}
