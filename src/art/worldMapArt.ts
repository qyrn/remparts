import type Phaser from "phaser";
import { WORLD_HEIGHT, WORLD_WIDTH } from "../config/balance";
import { LEVELS } from "../config/levels";
import type { Point } from "../types/definitions";
import { createSeededRandom, type RandomSource, randomBetween } from "../utils/seededRandom";
import { bakeTexture, fillShape, type Painter, polygon, strokeShape } from "./drawHelpers";
import { PALETTE } from "./palette";
import { TEXTURE_KEYS } from "./textureKeys";

const CLEARANCE_AROUND_ROUTE = 55;
const MAP_MARGIN = 30;

function distanceToSegment(point: Point, start: Point, end: Point): number {
  const deltaX = end.x - start.x;
  const deltaY = end.y - start.y;
  const lengthSquared = deltaX * deltaX + deltaY * deltaY;
  const ratio =
    lengthSquared === 0
      ? 0
      : Math.max(
          0,
          Math.min(
            1,
            ((point.x - start.x) * deltaX + (point.y - start.y) * deltaY) / lengthSquared,
          ),
        );
  return Math.hypot(point.x - (start.x + ratio * deltaX), point.y - (start.y + ratio * deltaY));
}

function isNearRoute(point: Point): boolean {
  return LEVELS.some((level, index) => {
    const next = LEVELS[index + 1];
    const near = Math.hypot(point.x - level.mapPosition.x, point.y - level.mapPosition.y) < 80;
    return (
      near ||
      (next !== undefined &&
        distanceToSegment(point, level.mapPosition, next.mapPosition) < CLEARANCE_AROUND_ROUTE)
    );
  });
}

function paintParchment(painter: Painter, random: RandomSource) {
  painter.fillStyle(PALETTE.parchment, 1);
  painter.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  for (let index = 0; index < 60; index += 1) {
    painter.fillStyle(PALETTE.parchmentDark, 0.18);
    painter.fillEllipse(
      randomBetween(random, 0, WORLD_WIDTH),
      randomBetween(random, 0, WORLD_HEIGHT),
      randomBetween(random, 60, 220),
      randomBetween(random, 30, 120),
    );
  }
}

function paintLand(painter: Painter, random: RandomSource) {
  const coast: Point[] = [];
  const steps = 48;
  for (let index = 0; index < steps; index += 1) {
    const angle = (index / steps) * Math.PI * 2;
    const radiusX = 600 + randomBetween(random, -30, 30);
    const radiusY = 320 + randomBetween(random, -25, 25);
    coast.push({
      x: Math.max(MAP_MARGIN, Math.min(WORLD_WIDTH - MAP_MARGIN, 610 + Math.cos(angle) * radiusX)),
      y: Math.max(MAP_MARGIN, Math.min(WORLD_HEIGHT - MAP_MARGIN, 350 + Math.sin(angle) * radiusY)),
    });
  }
  painter.fillStyle(PALETTE.arcane, 0.45);
  painter.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  painter.lineStyle(2, PALETTE.royalBlue, 0.35);
  for (let index = 0; index < 40; index += 1) {
    const waveX = randomBetween(random, 0, WORLD_WIDTH);
    const waveY = randomBetween(random, 0, WORLD_HEIGHT);
    painter.beginPath();
    painter.arc(waveX, waveY, 9, Math.PI * 1.15, Math.PI * 1.85, false);
    painter.strokePath();
  }
  fillShape(painter, coast, PALETTE.parchment, 1);
  fillShape(painter, coast, PALETTE.grassLight, 0.35);
  painter.lineStyle(4, PALETTE.woodDark, 0.8);
  strokeShape(painter, coast, true);
}

function paintRiver(painter: Painter) {
  const river: Point[] = [
    { x: 330, y: 120 },
    { x: 440, y: 160 },
    { x: 500, y: 230 },
    { x: 470, y: 330 },
    { x: 540, y: 440 },
    { x: 720, y: 500 },
    { x: 900, y: 560 },
    { x: 1060, y: 680 },
  ];
  painter.lineStyle(14, PALETTE.royalBlue, 0.45);
  strokeShape(painter, river, false);
  painter.lineStyle(5, PALETTE.arcane, 0.6);
  strokeShape(painter, river, false);
}

function paintMountain(painter: Painter, x: number, y: number, size: number) {
  polygon(
    painter,
    [
      { x: x - size, y },
      { x, y: y - size * 1.2 },
      { x: x + size, y },
    ],
    PALETTE.stone,
  );
  fillShape(
    painter,
    [
      { x, y: y - size * 1.2 },
      { x: x + size, y },
      { x: x + size * 0.2, y },
    ],
    PALETTE.stoneDark,
  );
  fillShape(
    painter,
    [
      { x: x - size * 0.35, y: y - size * 0.78 },
      { x, y: y - size * 1.2 },
      { x: x + size * 0.35, y: y - size * 0.78 },
      { x, y: y - size * 0.68 },
    ],
    PALETTE.white,
  );
}

function paintTree(painter: Painter, x: number, y: number, size: number) {
  painter.fillStyle(PALETTE.woodDark, 1);
  painter.fillRect(x - 1.5, y - 2, 3, 5);
  polygon(
    painter,
    [
      { x: x - size * 0.55, y: y - 1 },
      { x, y: y - size * 1.3 },
      { x: x + size * 0.55, y: y - 1 },
    ],
    PALETTE.leaf,
  );
}

function scatter(
  random: RandomSource,
  count: number,
  area: { x: number; y: number; width: number; height: number },
  draw: (x: number, y: number) => void,
) {
  const spots: Point[] = [];
  for (let index = 0; index < count; index += 1) {
    spots.push({
      x: randomBetween(random, area.x, area.x + area.width),
      y: randomBetween(random, area.y, area.y + area.height),
    });
  }
  const visibleSpots = spots
    .filter((spot) => !isNearRoute(spot))
    .sort((first, second) => first.y - second.y);
  for (const spot of visibleSpots) {
    draw(spot.x, spot.y);
  }
}

function paintHouse(painter: Painter, x: number, y: number) {
  painter.fillStyle(PALETTE.cloth, 1);
  painter.fillRect(x - 9, y - 10, 18, 12);
  painter.lineStyle(2, PALETTE.outline, 1);
  painter.strokeRect(x - 9, y - 10, 18, 12);
  polygon(
    painter,
    [
      { x: x - 12, y: y - 9 },
      { x, y: y - 22 },
      { x: x + 12, y: y - 9 },
    ],
    PALETTE.roofRed,
  );
}

function paintRuin(painter: Painter, x: number, y: number) {
  for (const offset of [-22, 0, 22]) {
    const height = offset === 0 ? 34 : 22;
    painter.fillStyle(PALETTE.stone, 1);
    painter.fillRect(x + offset - 8, y - height, 16, height);
    painter.lineStyle(2, PALETTE.outline, 1);
    painter.strokeRect(x + offset - 8, y - height, 16, height);
    painter.fillStyle(PALETTE.stone, 1);
    painter.fillRect(x + offset - 8, y - height - 5, 5, 5);
    painter.fillRect(x + offset + 3, y - height - 5, 5, 5);
  }
}

function paintCompass(painter: Painter, x: number, y: number) {
  painter.lineStyle(3, PALETTE.woodDark, 0.9);
  painter.strokeCircle(x, y, 34);
  for (let index = 0; index < 4; index += 1) {
    const angle = (index * Math.PI) / 2 - Math.PI / 2;
    const tip = { x: x + Math.cos(angle) * 44, y: y + Math.sin(angle) * 44 };
    const left = {
      x: x + Math.cos(angle - Math.PI / 2) * 9,
      y: y + Math.sin(angle - Math.PI / 2) * 9,
    };
    const right = {
      x: x + Math.cos(angle + Math.PI / 2) * 9,
      y: y + Math.sin(angle + Math.PI / 2) * 9,
    };
    polygon(painter, [left, tip, right], index === 0 ? PALETTE.roofRed : PALETTE.parchmentDark);
  }
}

function paintBorder(painter: Painter) {
  painter.lineStyle(18, PALETTE.woodDark, 1);
  painter.strokeRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  painter.lineStyle(3, PALETTE.gold, 0.8);
  painter.strokeRect(14, 14, WORLD_WIDTH - 28, WORLD_HEIGHT - 28);
}

export function registerWorldMapTexture(scene: Phaser.Scene) {
  const random = createSeededRandom("world-map");
  bakeTexture(scene, TEXTURE_KEYS.worldMap, WORLD_WIDTH, WORLD_HEIGHT, (painter) => {
    paintParchment(painter, random);
    paintLand(painter, random);
    paintRiver(painter);
    scatter(random, 70, { x: 480, y: 220, width: 360, height: 200 }, (x, y) =>
      paintTree(painter, x, y, randomBetween(random, 11, 17)),
    );
    scatter(random, 30, { x: 120, y: 300, width: 280, height: 140 }, (x, y) =>
      paintTree(painter, x, y, randomBetween(random, 9, 13)),
    );
    scatter(random, 18, { x: 840, y: 80, width: 340, height: 220 }, (x, y) =>
      paintMountain(painter, x, y, randomBetween(random, 24, 40)),
    );
    for (const spot of [
      { x: 200, y: 520 },
      { x: 228, y: 545 },
      { x: 180, y: 560 },
      { x: 250, y: 585 },
    ]) {
      paintHouse(painter, spot.x, spot.y);
    }
    paintRuin(painter, 1090, 300);
    paintCompass(painter, 110, 640);
    paintBorder(painter);
  });
}
