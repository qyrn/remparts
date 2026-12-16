import type { Point } from "../types/definitions";

export interface RoutePosition extends Point {
  directionX: number;
}

export class PathRoute {
  readonly totalLength: number;
  private readonly cumulativeLengths: number[];

  constructor(private readonly points: readonly Point[]) {
    this.cumulativeLengths = [0];
    let total = 0;
    for (let index = 1; index < points.length; index += 1) {
      const from = this.pointAt(index - 1);
      const to = this.pointAt(index);
      total += Math.hypot(to.x - from.x, to.y - from.y);
      this.cumulativeLengths.push(total);
    }
    this.totalLength = total;
  }

  positionAt(distance: number): RoutePosition {
    const clamped = Math.min(Math.max(distance, 0), this.totalLength);
    for (let index = 1; index < this.points.length; index += 1) {
      const segmentEnd = this.cumulativeLengths[index] ?? this.totalLength;
      if (clamped <= segmentEnd) {
        const segmentStart = this.cumulativeLengths[index - 1] ?? 0;
        const from = this.pointAt(index - 1);
        const to = this.pointAt(index);
        const ratio =
          segmentEnd === segmentStart ? 0 : (clamped - segmentStart) / (segmentEnd - segmentStart);
        return {
          x: from.x + (to.x - from.x) * ratio,
          y: from.y + (to.y - from.y) * ratio,
          directionX: Math.sign(to.x - from.x),
        };
      }
    }
    const last = this.pointAt(this.points.length - 1);
    return { x: last.x, y: last.y, directionX: 1 };
  }

  closestDistanceTo(target: Point): number {
    let bestDistance = 0;
    let bestGap = Number.POSITIVE_INFINITY;
    for (let distance = 0; distance <= this.totalLength; distance += 4) {
      const position = this.positionAt(distance);
      const gap = Math.hypot(position.x - target.x, position.y - target.y);
      if (gap < bestGap) {
        bestGap = gap;
        bestDistance = distance;
      }
    }
    return bestDistance;
  }

  private pointAt(index: number): Point {
    const point = this.points[index];
    if (!point) {
      throw new Error(`Point ${index} missing from route`);
    }
    return point;
  }
}
