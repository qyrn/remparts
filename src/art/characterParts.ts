import type { Painter } from "./drawHelpers";
import { rect } from "./drawHelpers";

export const CHARACTER_CANVAS = 64;
export const CENTER_X = 32;
export const FOOT_Y = 58;
export const WALK_FRAMES = [0, 1] as const;

export function legs(
  painter: Painter,
  frame: number,
  spread: number,
  length: number,
  width: number,
  color: number,
) {
  const stride = frame === 0 ? 3 : -3;
  rect(painter, CENTER_X - spread - width / 2 + stride, FOOT_Y - length, width, length, color);
  rect(painter, CENTER_X + spread - width / 2 - stride, FOOT_Y - length, width, length, color);
}

export function eyes(painter: Painter, x: number, y: number, gap: number, color: number) {
  painter.fillStyle(color, 1);
  painter.fillCircle(x - gap / 2, y, 1.8);
  painter.fillCircle(x + gap / 2, y, 1.8);
}
