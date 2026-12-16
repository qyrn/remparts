import type Phaser from "phaser";
import type { EnemyKind } from "../types/definitions";
import { bakeTexture, ellipse, groundShadow, type Painter, polygon, rect } from "./drawHelpers";
import { PALETTE } from "./palette";
import { TEXTURE_KEYS } from "./textureKeys";

export const CHARACTER_CANVAS = 64;
const CENTER_X = 32;
const FOOT_Y = 58;
const WALK_FRAMES = [0, 1] as const;

function legs(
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

function eyes(painter: Painter, x: number, y: number, gap: number, color: number) {
  painter.fillStyle(color, 1);
  painter.fillCircle(x - gap / 2, y, 1.8);
  painter.fillCircle(x + gap / 2, y, 1.8);
}

function drawGoblin(painter: Painter, frame: number) {
  groundShadow(painter, CENTER_X, FOOT_Y, 26);
  legs(painter, frame, 4, 9, 5, PALETTE.goblinSkinDark);
  ellipse(painter, CENTER_X, FOOT_Y - 15, 18, 16, PALETTE.leather);
  polygon(
    painter,
    [
      { x: CENTER_X - 7, y: FOOT_Y - 27 },
      { x: CENTER_X - 15, y: FOOT_Y - 31 },
      { x: CENTER_X - 6, y: FOOT_Y - 22 },
    ],
    PALETTE.goblinSkin,
  );
  polygon(
    painter,
    [
      { x: CENTER_X + 7, y: FOOT_Y - 27 },
      { x: CENTER_X + 15, y: FOOT_Y - 31 },
      { x: CENTER_X + 6, y: FOOT_Y - 22 },
    ],
    PALETTE.goblinSkin,
  );
  ellipse(painter, CENTER_X, FOOT_Y - 26, 16, 15, PALETTE.goblinSkin);
  eyes(painter, CENTER_X + 2, FOOT_Y - 27, 6, PALETTE.gold);
  painter.lineStyle(3, PALETTE.outline, 1);
  painter.lineBetween(CENTER_X + 9, FOOT_Y - 14, CENTER_X + 17, FOOT_Y - 22);
  painter.lineStyle(2, PALETTE.ironLight, 1);
  painter.lineBetween(CENTER_X + 10, FOOT_Y - 15, CENTER_X + 16, FOOT_Y - 21);
}

function drawOrc(painter: Painter, frame: number) {
  groundShadow(painter, CENTER_X, FOOT_Y, 32);
  legs(painter, frame, 5, 11, 7, PALETTE.leather);
  rect(painter, CENTER_X - 11, FOOT_Y - 32, 22, 22, PALETTE.iron);
  painter.lineStyle(2, PALETTE.ironLight, 1);
  painter.lineBetween(CENTER_X - 9, FOOT_Y - 24, CENTER_X + 9, FOOT_Y - 24);
  ellipse(painter, CENTER_X - 13, FOOT_Y - 30, 10, 9, PALETTE.ironLight);
  ellipse(painter, CENTER_X + 13, FOOT_Y - 30, 10, 9, PALETTE.ironLight);
  ellipse(painter, CENTER_X, FOOT_Y - 39, 18, 17, PALETTE.orcSkin);
  polygon(
    painter,
    [
      { x: CENTER_X - 10, y: FOOT_Y - 40 },
      { x: CENTER_X - 9, y: FOOT_Y - 50 },
      { x: CENTER_X + 9, y: FOOT_Y - 50 },
      { x: CENTER_X + 10, y: FOOT_Y - 40 },
    ],
    PALETTE.iron,
  );
  polygon(
    painter,
    [
      { x: CENTER_X - 9, y: FOOT_Y - 48 },
      { x: CENTER_X - 16, y: FOOT_Y - 56 },
      { x: CENTER_X - 5, y: FOOT_Y - 50 },
    ],
    PALETTE.cloth,
  );
  polygon(
    painter,
    [
      { x: CENTER_X + 9, y: FOOT_Y - 48 },
      { x: CENTER_X + 16, y: FOOT_Y - 56 },
      { x: CENTER_X + 5, y: FOOT_Y - 50 },
    ],
    PALETTE.cloth,
  );
  eyes(painter, CENTER_X + 2, FOOT_Y - 40, 7, PALETTE.heart);
  painter.fillStyle(PALETTE.cloth, 1);
  painter.fillTriangle(
    CENTER_X - 3,
    FOOT_Y - 34,
    CENTER_X - 1,
    FOOT_Y - 34,
    CENTER_X - 2,
    FOOT_Y - 38,
  );
  painter.fillTriangle(
    CENTER_X + 5,
    FOOT_Y - 34,
    CENTER_X + 7,
    FOOT_Y - 34,
    CENTER_X + 6,
    FOOT_Y - 38,
  );
  painter.lineStyle(4, PALETTE.outline, 1);
  painter.lineBetween(CENTER_X + 14, FOOT_Y - 14, CENTER_X + 20, FOOT_Y - 38);
  polygon(
    painter,
    [
      { x: CENTER_X + 19, y: FOOT_Y - 36 },
      { x: CENTER_X + 29, y: FOOT_Y - 40 },
      { x: CENTER_X + 27, y: FOOT_Y - 28 },
    ],
    PALETTE.ironLight,
  );
}

function drawOgre(painter: Painter, frame: number) {
  groundShadow(painter, CENTER_X, FOOT_Y, 46);
  legs(painter, frame, 8, 10, 10, PALETTE.ogreSkinDark);
  ellipse(painter, CENTER_X, FOOT_Y - 24, 40, 34, PALETTE.ogreSkin);
  painter.fillStyle(PALETTE.ogreSkinDark, 1);
  painter.fillEllipse(CENTER_X + 9, FOOT_Y - 22, 14, 26);
  rect(painter, CENTER_X - 16, FOOT_Y - 16, 32, 8, PALETTE.leather);
  ellipse(painter, CENTER_X + 1, FOOT_Y - 44, 16, 14, PALETTE.ogreSkin);
  eyes(painter, CENTER_X + 3, FOOT_Y - 45, 6, PALETTE.outline);
  painter.lineStyle(7, PALETTE.outline, 1);
  painter.lineBetween(CENTER_X - 16, FOOT_Y - 30, CENTER_X - 26, FOOT_Y - 54);
  painter.lineStyle(4, PALETTE.wood, 1);
  painter.lineBetween(CENTER_X - 16, FOOT_Y - 30, CENTER_X - 26, FOOT_Y - 54);
  ellipse(painter, CENTER_X - 26, FOOT_Y - 55, 12, 14, PALETTE.wood);
}

function drawSoldier(painter: Painter, frame: number) {
  groundShadow(painter, CENTER_X, FOOT_Y, 26);
  legs(painter, frame, 4, 10, 5, PALETTE.iron);
  rect(painter, CENTER_X - 8, FOOT_Y - 28, 16, 19, PALETTE.royalBlue);
  painter.fillStyle(PALETTE.gold, 1);
  painter.fillRect(CENTER_X - 2, FOOT_Y - 27, 4, 17);
  ellipse(painter, CENTER_X, FOOT_Y - 35, 14, 14, PALETTE.ogreSkin);
  polygon(
    painter,
    [
      { x: CENTER_X - 8, y: FOOT_Y - 35 },
      { x: CENTER_X - 7, y: FOOT_Y - 43 },
      { x: CENTER_X, y: FOOT_Y - 47 },
      { x: CENTER_X + 7, y: FOOT_Y - 43 },
      { x: CENTER_X + 8, y: FOOT_Y - 35 },
    ],
    PALETTE.ironLight,
  );
  painter.lineStyle(3, PALETTE.outline, 1);
  painter.lineBetween(CENTER_X + 10, FOOT_Y - 16, CENTER_X + 14, FOOT_Y - 36);
  painter.lineStyle(2, PALETTE.white, 1);
  painter.lineBetween(CENTER_X + 11, FOOT_Y - 19, CENTER_X + 14, FOOT_Y - 34);
  ellipse(painter, CENTER_X - 10, FOOT_Y - 20, 12, 15, PALETTE.royalBlueDark);
  painter.fillStyle(PALETTE.gold, 1);
  painter.fillCircle(CENTER_X - 10, FOOT_Y - 20, 2.5);
}

const ENEMY_PAINTERS: Record<EnemyKind, (painter: Painter, frame: number) => void> = {
  goblin: drawGoblin,
  orc: drawOrc,
  ogre: drawOgre,
};

function registerWalkAnimation(scene: Phaser.Scene, animationKey: string, frameKeys: string[]) {
  if (scene.anims.exists(animationKey)) {
    return;
  }
  scene.anims.create({
    key: animationKey,
    frames: frameKeys.map((key) => ({ key })),
    frameRate: 6,
    repeat: -1,
  });
}

export function registerCharacterTextures(scene: Phaser.Scene) {
  for (const kind of Object.keys(ENEMY_PAINTERS) as EnemyKind[]) {
    const frameKeys = WALK_FRAMES.map((frame) => {
      const key = TEXTURE_KEYS.enemyFrame(kind, frame);
      bakeTexture(scene, key, CHARACTER_CANVAS, CHARACTER_CANVAS, (painter) =>
        ENEMY_PAINTERS[kind](painter, frame),
      );
      return key;
    });
    registerWalkAnimation(scene, TEXTURE_KEYS.enemyWalk(kind), frameKeys);
  }
  const soldierFrames = WALK_FRAMES.map((frame) => {
    const key = TEXTURE_KEYS.soldierFrame(frame);
    bakeTexture(scene, key, CHARACTER_CANVAS, CHARACTER_CANVAS, (painter) =>
      drawSoldier(painter, frame),
    );
    return key;
  });
  registerWalkAnimation(scene, TEXTURE_KEYS.soldierWalk, soldierFrames);
}
