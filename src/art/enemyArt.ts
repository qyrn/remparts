import type Phaser from "phaser";
import type { EnemyKind } from "../types/definitions";
import { CENTER_X, CHARACTER_CANVAS, eyes, FOOT_Y, legs, WALK_FRAMES } from "./characterParts";
import { bakeTexture, ellipse, groundShadow, type Painter, polygon, rect } from "./drawHelpers";
import { PALETTE } from "./palette";
import { TEXTURE_KEYS } from "./textureKeys";
import { registerWalkAnimation } from "./walkAnimation";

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

function drawHarpy(painter: Painter, frame: number) {
  const wingTipY = frame === 0 ? FOOT_Y - 52 : FOOT_Y - 18;
  for (const side of [-1, 1]) {
    polygon(
      painter,
      [
        { x: CENTER_X + side * 5, y: FOOT_Y - 30 },
        { x: CENTER_X + side * 26, y: wingTipY },
        { x: CENTER_X + side * 18, y: FOOT_Y - 24 },
      ],
      PALETTE.arcaneDark,
    );
  }
  ellipse(painter, CENTER_X, FOOT_Y - 24, 16, 20, PALETTE.stone);
  painter.lineStyle(2, PALETTE.goldDark, 1);
  painter.lineBetween(CENTER_X - 4, FOOT_Y - 14, CENTER_X - 6, FOOT_Y - 8);
  painter.lineBetween(CENTER_X + 4, FOOT_Y - 14, CENTER_X + 6, FOOT_Y - 8);
  ellipse(painter, CENTER_X + 2, FOOT_Y - 38, 13, 12, PALETTE.ogreSkin);
  polygon(
    painter,
    [
      { x: CENTER_X - 6, y: FOOT_Y - 42 },
      { x: CENTER_X - 12, y: FOOT_Y - 30 },
      { x: CENTER_X - 2, y: FOOT_Y - 36 },
    ],
    PALETTE.arcaneDeep,
  );
  eyes(painter, CENTER_X + 4, FOOT_Y - 39, 5, PALETTE.heart);
}

function drawShaman(painter: Painter, frame: number) {
  groundShadow(painter, CENTER_X, FOOT_Y, 26);
  legs(painter, frame, 4, 8, 5, PALETTE.goblinSkinDark);
  polygon(
    painter,
    [
      { x: CENTER_X - 10, y: FOOT_Y - 7 },
      { x: CENTER_X + 10, y: FOOT_Y - 7 },
      { x: CENTER_X + 6, y: FOOT_Y - 26 },
      { x: CENTER_X - 6, y: FOOT_Y - 26 },
    ],
    PALETTE.leafDark,
  );
  ellipse(painter, CENTER_X, FOOT_Y - 31, 15, 14, PALETTE.goblinSkin);
  ellipse(painter, CENTER_X + 2, FOOT_Y - 31, 11, 12, PALETTE.cloth);
  eyes(painter, CENTER_X + 2, FOOT_Y - 32, 5, PALETTE.outline);
  polygon(
    painter,
    [
      { x: CENTER_X - 4, y: FOOT_Y - 37 },
      { x: CENTER_X - 2, y: FOOT_Y - 50 },
      { x: CENTER_X + 2, y: FOOT_Y - 37 },
    ],
    PALETTE.heart,
  );
  painter.lineStyle(4, PALETTE.outline, 1);
  painter.lineBetween(CENTER_X + 14, FOOT_Y - 2, CENTER_X + 14, FOOT_Y - 40);
  painter.lineStyle(2, PALETTE.wood, 1);
  painter.lineBetween(CENTER_X + 14, FOOT_Y - 3, CENTER_X + 14, FOOT_Y - 39);
  painter.fillStyle(PALETTE.leafLight, 0.35);
  painter.fillCircle(CENTER_X + 14, FOOT_Y - 44, 8);
  ellipse(painter, CENTER_X + 14, FOOT_Y - 44, 9, 9, PALETTE.leafLight);
}

function drawOoze(painter: Painter, frame: number, size: number) {
  const width = (frame === 0 ? 38 : 34) * size;
  const height = (frame === 0 ? 26 : 30) * size;
  groundShadow(painter, CENTER_X, FOOT_Y, width + 6);
  ellipse(painter, CENTER_X, FOOT_Y - height / 2, width, height, PALETTE.goblinSkin);
  painter.fillStyle(PALETTE.goblinSkinDark, 1);
  painter.fillEllipse(CENTER_X + width * 0.18, FOOT_Y - height * 0.4, width * 0.4, height * 0.6);
  painter.fillStyle(PALETTE.white, 0.55);
  painter.fillEllipse(CENTER_X - width * 0.2, FOOT_Y - height * 0.72, width * 0.25, height * 0.18);
  eyes(painter, CENTER_X + 2 * size, FOOT_Y - height * 0.55, 9 * size, PALETTE.outline);
}

const ENEMY_PAINTERS: Record<EnemyKind, (painter: Painter, frame: number) => void> = {
  goblin: drawGoblin,
  orc: drawOrc,
  ogre: drawOgre,
  harpy: drawHarpy,
  shaman: drawShaman,
  ooze: (painter, frame) => drawOoze(painter, frame, 1),
  oozeling: (painter, frame) => drawOoze(painter, frame, 0.55),
};

export function registerEnemyTextures(scene: Phaser.Scene) {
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
}
