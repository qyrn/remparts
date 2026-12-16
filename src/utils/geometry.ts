import { PERSPECTIVE_Y_SCALE } from "../config/balance";
import type { Point } from "../types/definitions";

export function perspectiveDistance(from: Point, to: Point): number {
  const deltaX = to.x - from.x;
  const deltaY = (to.y - from.y) / PERSPECTIVE_Y_SCALE;
  return Math.hypot(deltaX, deltaY);
}

export function isWithinRange(from: Point, to: Point, range: number): boolean {
  return perspectiveDistance(from, to) <= range;
}

export function moveTowards(current: Point, target: Point, maxStep: number): Point {
  const deltaX = target.x - current.x;
  const deltaY = target.y - current.y;
  const length = Math.hypot(deltaX, deltaY);
  if (length <= maxStep || length === 0) {
    return { x: target.x, y: target.y };
  }
  return { x: current.x + (deltaX / length) * maxStep, y: current.y + (deltaY / length) * maxStep };
}

export function randomInteger(min: number, max: number): number {
  return Math.floor(min + Math.random() * (max - min + 1));
}
