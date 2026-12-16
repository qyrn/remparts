import type Phaser from "phaser";
import type { DecorKind } from "../types/definitions";
import {
  bakeTexture,
  cylinder,
  ellipse,
  groundShadow,
  type Painter,
  polygon,
  rect,
} from "./drawHelpers";
import { PALETTE } from "./palette";
import { TEXTURE_KEYS } from "./textureKeys";

const DECOR_WIDTH = 80;
const DECOR_HEIGHT = 100;
const DECOR_BASE_X = 40;
const DECOR_BASE_Y = 92;

function drawPine(painter: Painter) {
  groundShadow(painter, DECOR_BASE_X, DECOR_BASE_Y, 50);
  rect(painter, DECOR_BASE_X - 4, DECOR_BASE_Y - 16, 8, 14, PALETTE.woodDark);
  const tiers = [
    { bottom: DECOR_BASE_Y - 12, halfWidth: 26, height: 30, color: PALETTE.leafDark },
    { bottom: DECOR_BASE_Y - 32, halfWidth: 21, height: 28, color: PALETTE.leaf },
    { bottom: DECOR_BASE_Y - 52, halfWidth: 15, height: 26, color: PALETTE.leafLight },
  ];
  for (const tier of tiers) {
    polygon(
      painter,
      [
        { x: DECOR_BASE_X - tier.halfWidth, y: tier.bottom },
        { x: DECOR_BASE_X + tier.halfWidth, y: tier.bottom },
        { x: DECOR_BASE_X, y: tier.bottom - tier.height },
      ],
      tier.color,
    );
  }
}

function drawOak(painter: Painter) {
  groundShadow(painter, DECOR_BASE_X, DECOR_BASE_Y, 58);
  rect(painter, DECOR_BASE_X - 5, DECOR_BASE_Y - 26, 10, 24, PALETTE.wood);
  ellipse(painter, DECOR_BASE_X - 14, DECOR_BASE_Y - 38, 30, 28, PALETTE.leafDark);
  ellipse(painter, DECOR_BASE_X + 14, DECOR_BASE_Y - 38, 30, 28, PALETTE.leafDark);
  ellipse(painter, DECOR_BASE_X, DECOR_BASE_Y - 56, 38, 34, PALETTE.leaf);
  painter.fillStyle(PALETTE.leafLight, 1);
  painter.fillEllipse(DECOR_BASE_X - 7, DECOR_BASE_Y - 62, 16, 12);
}

function drawRock(painter: Painter) {
  groundShadow(painter, DECOR_BASE_X, DECOR_BASE_Y, 46);
  polygon(
    painter,
    [
      { x: DECOR_BASE_X - 20, y: DECOR_BASE_Y - 2 },
      { x: DECOR_BASE_X - 16, y: DECOR_BASE_Y - 20 },
      { x: DECOR_BASE_X - 2, y: DECOR_BASE_Y - 28 },
      { x: DECOR_BASE_X + 16, y: DECOR_BASE_Y - 18 },
      { x: DECOR_BASE_X + 20, y: DECOR_BASE_Y - 2 },
    ],
    PALETTE.stone,
  );
  polygon(
    painter,
    [
      { x: DECOR_BASE_X - 14, y: DECOR_BASE_Y - 18 },
      { x: DECOR_BASE_X - 2, y: DECOR_BASE_Y - 26 },
      { x: DECOR_BASE_X + 2, y: DECOR_BASE_Y - 14 },
    ],
    PALETTE.stoneLight,
    false,
  );
}

function drawBush(painter: Painter) {
  groundShadow(painter, DECOR_BASE_X, DECOR_BASE_Y, 44);
  ellipse(painter, DECOR_BASE_X - 10, DECOR_BASE_Y - 10, 22, 18, PALETTE.leaf);
  ellipse(painter, DECOR_BASE_X + 10, DECOR_BASE_Y - 10, 22, 18, PALETTE.leaf);
  ellipse(painter, DECOR_BASE_X, DECOR_BASE_Y - 18, 24, 20, PALETTE.leafLight);
}

function drawStump(painter: Painter) {
  groundShadow(painter, DECOR_BASE_X, DECOR_BASE_Y, 36);
  cylinder(painter, DECOR_BASE_X, DECOR_BASE_Y - 2, 24, 12, PALETTE.wood, PALETTE.woodDark);
  painter.lineStyle(1.5, PALETTE.woodDark, 1);
  painter.strokeEllipse(DECOR_BASE_X, DECOR_BASE_Y - 14, 12, 4);
}

const DECOR_PAINTERS: Record<DecorKind, (painter: Painter) => void> = {
  pine: drawPine,
  oak: drawOak,
  rock: drawRock,
  bush: drawBush,
  stump: drawStump,
};

function drawBuildSlot(painter: Painter) {
  ellipse(painter, 38, 22, 70, 32, PALETTE.dirtEdge);
  painter.fillStyle(PALETTE.dirt, 1);
  painter.fillEllipse(38, 21, 56, 22);
  for (let index = 0; index < 10; index += 1) {
    const angle = (Math.PI * 2 * index) / 10;
    ellipse(
      painter,
      38 + Math.cos(angle) * 31,
      22 + Math.sin(angle) * 13,
      10,
      7,
      PALETTE.stoneLight,
    );
  }
}

function drawRallyFlag(painter: Painter) {
  painter.lineStyle(3, PALETTE.outline, 1);
  painter.lineBetween(6, 4, 6, 38);
  polygon(
    painter,
    [
      { x: 7, y: 4 },
      { x: 22, y: 9 },
      { x: 7, y: 15 },
    ],
    PALETTE.royalBlue,
  );
}

function drawWaveBanner(painter: Painter) {
  painter.lineStyle(4, PALETTE.outline, 1);
  painter.lineBetween(10, 6, 10, 62);
  polygon(
    painter,
    [
      { x: 11, y: 6 },
      { x: 52, y: 6 },
      { x: 44, y: 22 },
      { x: 52, y: 38 },
      { x: 11, y: 38 },
    ],
    PALETTE.roofRed,
  );
  ellipse(painter, 28, 20, 18, 16, PALETTE.cloth);
  painter.fillStyle(PALETTE.outline, 1);
  painter.fillCircle(24, 19, 2.5);
  painter.fillCircle(32, 19, 2.5);
  painter.fillRect(25, 25, 6, 3);
}

function drawArrow(painter: Painter) {
  painter.lineStyle(2, PALETTE.woodDark, 1);
  painter.lineBetween(2, 3, 16, 3);
  painter.fillStyle(PALETTE.ironLight, 1);
  painter.fillTriangle(15, 0, 20, 3, 15, 6);
  painter.fillStyle(PALETTE.cloth, 1);
  painter.fillTriangle(0, 0, 5, 3, 0, 6);
}

function drawBolt(painter: Painter) {
  painter.fillStyle(PALETTE.arcane, 0.35);
  painter.fillCircle(10, 10, 10);
  painter.fillStyle(PALETTE.arcane, 1);
  painter.fillCircle(10, 10, 6);
  painter.fillStyle(PALETTE.white, 1);
  painter.fillCircle(9, 9, 3);
}

function drawShell(painter: Painter) {
  ellipse(painter, 7, 7, 11, 11, PALETTE.iron);
  painter.fillStyle(PALETTE.ironLight, 1);
  painter.fillCircle(5, 5, 2);
}

function drawCoin(painter: Painter) {
  ellipse(painter, 14, 14, 22, 22, PALETTE.gold);
  painter.lineStyle(2, PALETTE.goldDark, 1);
  painter.strokeCircle(14, 14, 6);
}

function drawHeart(painter: Painter) {
  painter.fillStyle(PALETTE.heart, 1);
  painter.fillCircle(9, 10, 7);
  painter.fillCircle(19, 10, 7);
  painter.fillTriangle(3, 13, 25, 13, 14, 25);
  painter.fillStyle(PALETTE.white, 0.6);
  painter.fillCircle(8, 8, 2.5);
}

function drawSkull(painter: Painter) {
  ellipse(painter, 14, 12, 20, 18, PALETTE.cloth);
  rect(painter, 9, 18, 10, 7, PALETTE.cloth);
  painter.fillStyle(PALETTE.outline, 1);
  painter.fillCircle(10, 12, 3);
  painter.fillCircle(18, 12, 3);
}

function drawUpgrade(painter: Painter) {
  polygon(
    painter,
    [
      { x: 14, y: 3 },
      { x: 25, y: 14 },
      { x: 18, y: 14 },
      { x: 18, y: 25 },
      { x: 10, y: 25 },
      { x: 10, y: 14 },
      { x: 3, y: 14 },
    ],
    PALETTE.gold,
  );
}

function drawSell(painter: Painter) {
  drawCoin(painter);
  painter.lineStyle(3, PALETTE.outline, 1);
  painter.lineBetween(14, 9, 14, 19);
  painter.lineBetween(10, 15, 14, 19);
  painter.lineBetween(18, 15, 14, 19);
}

function drawSpeaker(painter: Painter) {
  polygon(
    painter,
    [
      { x: 4, y: 10 },
      { x: 10, y: 10 },
      { x: 17, y: 4 },
      { x: 17, y: 24 },
      { x: 10, y: 18 },
      { x: 4, y: 18 },
    ],
    PALETTE.cloth,
  );
}

function drawSoundOn(painter: Painter) {
  drawSpeaker(painter);
  painter.lineStyle(3, PALETTE.cloth, 1);
  painter.beginPath();
  painter.arc(18, 14, 6, -0.9, 0.9, false);
  painter.strokePath();
  painter.beginPath();
  painter.arc(18, 14, 10, -0.9, 0.9, false);
  painter.strokePath();
}

function drawSoundOff(painter: Painter) {
  drawSpeaker(painter);
  painter.lineStyle(3, PALETTE.heart, 1);
  painter.lineBetween(20, 9, 27, 19);
  painter.lineBetween(27, 9, 20, 19);
}

function drawMeteor(painter: Painter) {
  painter.fillStyle(PALETTE.gold, 0.35);
  painter.fillCircle(16, 16, 15);
  ellipse(painter, 16, 16, 20, 20, PALETTE.roofRed);
  painter.fillStyle(PALETTE.gold, 1);
  painter.fillCircle(13, 13, 5);
}

function drawFireRainIcon(painter: Painter) {
  for (const [x, y] of [
    [12, 26],
    [26, 16],
    [32, 30],
  ] as const) {
    painter.lineStyle(4, PALETTE.gold, 0.7);
    painter.lineBetween(x - 8, y - 12, x, y);
    ellipse(painter, x, y, 11, 11, PALETTE.roofRed);
  }
}

function drawCallToArmsIcon(painter: Painter) {
  painter.lineStyle(5, PALETTE.outline, 1);
  painter.lineBetween(8, 32, 32, 8);
  painter.lineBetween(8, 8, 32, 32);
  painter.lineStyle(3, PALETTE.white, 1);
  painter.lineBetween(9, 31, 31, 9);
  painter.lineBetween(9, 9, 31, 31);
  ellipse(painter, 20, 26, 16, 18, PALETTE.royalBlue);
  painter.fillStyle(PALETTE.gold, 1);
  painter.fillCircle(20, 26, 3);
}

export function registerPropTextures(scene: Phaser.Scene) {
  for (const kind of Object.keys(DECOR_PAINTERS) as DecorKind[]) {
    bakeTexture(scene, TEXTURE_KEYS.decor(kind), DECOR_WIDTH, DECOR_HEIGHT, DECOR_PAINTERS[kind]);
  }
  bakeTexture(scene, TEXTURE_KEYS.buildSlot, 76, 44, drawBuildSlot);
  bakeTexture(scene, TEXTURE_KEYS.rallyFlag, 24, 40, drawRallyFlag);
  bakeTexture(scene, TEXTURE_KEYS.waveBanner, 56, 64, drawWaveBanner);
  bakeTexture(scene, TEXTURE_KEYS.projectile("arrow"), 20, 6, drawArrow);
  bakeTexture(scene, TEXTURE_KEYS.projectile("bolt"), 20, 20, drawBolt);
  bakeTexture(scene, TEXTURE_KEYS.projectile("shell"), 14, 14, drawShell);
  bakeTexture(scene, TEXTURE_KEYS.coin, 28, 28, drawCoin);
  bakeTexture(scene, TEXTURE_KEYS.heart, 28, 28, drawHeart);
  bakeTexture(scene, TEXTURE_KEYS.skull, 28, 28, drawSkull);
  bakeTexture(scene, TEXTURE_KEYS.upgrade, 28, 28, drawUpgrade);
  bakeTexture(scene, TEXTURE_KEYS.sell, 28, 28, drawSell);
  bakeTexture(scene, TEXTURE_KEYS.soundOn, 30, 28, drawSoundOn);
  bakeTexture(scene, TEXTURE_KEYS.meteor, 32, 32, drawMeteor);
  bakeTexture(scene, TEXTURE_KEYS.spellIcon("fireRain"), 40, 40, drawFireRainIcon);
  bakeTexture(scene, TEXTURE_KEYS.spellIcon("callToArms"), 40, 40, drawCallToArmsIcon);
  bakeTexture(scene, TEXTURE_KEYS.soundOff, 30, 28, drawSoundOff);
}
