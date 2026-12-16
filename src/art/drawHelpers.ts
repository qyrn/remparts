import Phaser from "phaser";
import type { Point } from "../types/definitions";
import { PALETTE } from "./palette";

export type Painter = Phaser.GameObjects.Graphics;

export const OUTLINE_WIDTH = 3;

export function bakeTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (painter: Painter) => void,
): void {
  const painter = scene.make.graphics({ x: 0, y: 0 }, false);
  draw(painter);
  painter.generateTexture(key, width, height);
  painter.destroy();
}

function toVectors(points: readonly Point[]): Phaser.Math.Vector2[] {
  return points.map((point) => new Phaser.Math.Vector2(point.x, point.y));
}

export function fillShape(painter: Painter, points: readonly Point[], color: number, alpha = 1) {
  painter.fillStyle(color, alpha);
  painter.fillPoints(toVectors(points), true);
}

export function strokeShape(painter: Painter, points: readonly Point[], closed: boolean) {
  painter.strokePoints(toVectors(points), closed);
}

export function polygon(painter: Painter, points: readonly Point[], fill: number, outline = true) {
  fillShape(painter, points, fill);
  if (outline) {
    painter.lineStyle(OUTLINE_WIDTH, PALETTE.outline, 1);
    strokeShape(painter, points, true);
  }
}

export function ellipse(
  painter: Painter,
  x: number,
  y: number,
  width: number,
  height: number,
  fill: number,
  outline = true,
) {
  painter.fillStyle(fill, 1);
  painter.fillEllipse(x, y, width, height);
  if (outline) {
    painter.lineStyle(OUTLINE_WIDTH, PALETTE.outline, 1);
    painter.strokeEllipse(x, y, width, height);
  }
}

export function rect(
  painter: Painter,
  x: number,
  y: number,
  width: number,
  height: number,
  fill: number,
  outline = true,
) {
  painter.fillStyle(fill, 1);
  painter.fillRect(x, y, width, height);
  if (outline) {
    painter.lineStyle(OUTLINE_WIDTH, PALETTE.outline, 1);
    painter.strokeRect(x, y, width, height);
  }
}

export function groundShadow(painter: Painter, x: number, y: number, width: number) {
  painter.fillStyle(PALETTE.shadow, 0.28);
  painter.fillEllipse(x, y, width, width * 0.38);
}

export function cylinder(
  painter: Painter,
  centerX: number,
  bottomY: number,
  width: number,
  height: number,
  light: number,
  dark: number,
) {
  const capHeight = width * 0.36;
  const left = centerX - width / 2;
  const top = bottomY - height;
  painter.fillStyle(light, 1);
  painter.fillEllipse(centerX, bottomY, width, capHeight);
  painter.fillRect(left, top, width, height);
  painter.fillStyle(dark, 1);
  painter.fillRect(centerX + width * 0.18, top, width * 0.32, height);
  painter.fillEllipse(centerX + width * 0.34, bottomY - 1, width * 0.32, capHeight * 0.7);
  painter.lineStyle(OUTLINE_WIDTH, PALETTE.outline, 1);
  strokeShape(painter, lowerEllipseArc(centerX, bottomY, width, capHeight), false);
  painter.lineBetween(left, top, left, bottomY);
  painter.lineBetween(left + width, top, left + width, bottomY);
  ellipse(painter, centerX, top, width, capHeight, light);
}

export function stoneCourses(
  painter: Painter,
  centerX: number,
  bottomY: number,
  width: number,
  height: number,
  rowHeight: number,
) {
  painter.lineStyle(1.5, PALETTE.outline, 0.35);
  const left = centerX - width / 2;
  let row = 0;
  for (let y = bottomY - rowHeight; y > bottomY - height + 4; y -= rowHeight) {
    painter.lineBetween(left + 2, y, left + width - 2, y);
    const offset = row % 2 === 0 ? width / 4 : width / 2;
    for (let x = left + offset; x < left + width - 2; x += width / 2) {
      painter.lineBetween(x, y, x, y + rowHeight);
    }
    row += 1;
  }
}

export function lowerEllipseArc(
  centerX: number,
  centerY: number,
  width: number,
  height: number,
): Point[] {
  const points: Point[] = [];
  const steps = 16;
  for (let step = 0; step <= steps; step += 1) {
    const angle = (Math.PI * step) / steps;
    points.push({
      x: centerX + (Math.cos(angle) * width) / 2,
      y: centerY + (Math.sin(angle) * height) / 2,
    });
  }
  return points;
}
