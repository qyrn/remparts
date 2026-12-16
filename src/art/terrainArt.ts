import type Phaser from "phaser";
import { PATH_WIDTH, WORLD_HEIGHT, WORLD_WIDTH } from "../config/balance";
import type { LevelDefinition, Point } from "../types/definitions";
import { createSeededRandom, type RandomSource, randomBetween } from "../utils/seededRandom";
import { bakeTexture, type Painter, strokeShape } from "./drawHelpers";
import { PALETTE } from "./palette";
import { TEXTURE_KEYS } from "./textureKeys";

function strokeRoundedPath(
  painter: Painter,
  points: readonly Point[],
  width: number,
  color: number,
  alpha = 1,
) {
  painter.lineStyle(width, color, alpha);
  strokeShape(painter, points, false);
  painter.fillStyle(color, alpha);
  for (const point of points) {
    painter.fillCircle(point.x, point.y, width / 2);
  }
}

function paintGrass(painter: Painter, random: RandomSource) {
  painter.fillStyle(PALETTE.grass, 1);
  painter.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  for (let index = 0; index < 90; index += 1) {
    const color = random() < 0.5 ? PALETTE.grassLight : PALETTE.grassDark;
    painter.fillStyle(color, 0.35);
    const width = randomBetween(random, 50, 170);
    painter.fillEllipse(
      randomBetween(random, 0, WORLD_WIDTH),
      randomBetween(random, 0, WORLD_HEIGHT),
      width,
      width * 0.55,
    );
  }
  painter.lineStyle(2, PALETTE.grassDark, 0.8);
  for (let index = 0; index < 260; index += 1) {
    const x = randomBetween(random, 0, WORLD_WIDTH);
    const y = randomBetween(random, 0, WORLD_HEIGHT);
    painter.lineBetween(x, y, x - 3, y - 6);
    painter.lineBetween(x, y, x + 3, y - 7);
  }
}

function paintPebbles(painter: Painter, path: readonly Point[], random: RandomSource) {
  for (let index = 0; index < path.length - 1; index += 1) {
    const from = path[index];
    const to = path[index + 1];
    if (!from || !to) {
      continue;
    }
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    for (let distance = 0; distance < length; distance += 22) {
      const ratio = distance / length;
      const offsetX = randomBetween(random, -PATH_WIDTH / 2.6, PATH_WIDTH / 2.6);
      const offsetY = randomBetween(random, -PATH_WIDTH / 2.6, PATH_WIDTH / 2.6);
      painter.fillStyle(random() < 0.5 ? PALETTE.dirtEdge : PALETTE.stone, 0.7);
      painter.fillEllipse(
        from.x + (to.x - from.x) * ratio + offsetX,
        from.y + (to.y - from.y) * ratio + offsetY,
        randomBetween(random, 3, 7),
        randomBetween(random, 2, 4),
      );
    }
  }
}

export function registerTerrainTexture(scene: Phaser.Scene, level: LevelDefinition) {
  const random = createSeededRandom(level.id);
  bakeTexture(scene, TEXTURE_KEYS.terrain(level.id), WORLD_WIDTH, WORLD_HEIGHT, (painter) => {
    paintGrass(painter, random);
    for (const path of level.paths) {
      strokeRoundedPath(painter, path, PATH_WIDTH + 14, PALETTE.grassDark, 0.6);
      strokeRoundedPath(painter, path, PATH_WIDTH + 6, PALETTE.dirtEdge);
    }
    for (const path of level.paths) {
      strokeRoundedPath(painter, path, PATH_WIDTH, PALETTE.dirt);
      strokeRoundedPath(painter, path, PATH_WIDTH * 0.4, PALETTE.dirtLight, 0.55);
      paintPebbles(painter, path, random);
    }
  });
}
