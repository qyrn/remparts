import type Phaser from "phaser";
import { TOWER_ORDER, TOWERS } from "../config/towers";
import type { TowerKind } from "../types/definitions";
import {
  bakeTexture,
  cylinder,
  ellipse,
  fillShape,
  groundShadow,
  type Painter,
  polygon,
  rect,
  stoneCourses,
  strokeShape,
} from "./drawHelpers";
import { PALETTE } from "./palette";
import { TEXTURE_KEYS } from "./textureKeys";

const CANVAS_WIDTH = 96;
const HEADROOM = 28;
const CANVAS_HEIGHT = 112 + HEADROOM;
const CENTER_X = 48;
const BASE_Y = 100;

function foundation(painter: Painter) {
  groundShadow(painter, CENTER_X, BASE_Y, 88);
  cylinder(painter, CENTER_X, BASE_Y - 2, 74, 8, PALETTE.stoneLight, PALETTE.stoneDark);
}

function pennant(painter: Painter, poleX: number, poleTopY: number, color: number) {
  painter.lineStyle(3, PALETTE.outline, 1);
  painter.lineBetween(poleX, poleTopY, poleX, poleTopY + 28);
  polygon(
    painter,
    [
      { x: poleX + 1, y: poleTopY },
      { x: poleX + 20, y: poleTopY + 6 },
      { x: poleX + 1, y: poleTopY + 13 },
    ],
    color,
  );
}

function archerHead(painter: Painter, x: number, y: number) {
  ellipse(painter, x, y, 11, 11, PALETTE.ogreSkin);
  polygon(
    painter,
    [
      { x: x - 7, y: y + 1 },
      { x, y: y - 11 },
      { x: x + 7, y: y + 1 },
    ],
    PALETTE.leaf,
  );
}

function drawArcherTower(painter: Painter, levelIndex: number) {
  foundation(painter);
  const height = 42 + levelIndex * 8;
  const bottom = BASE_Y - 8;
  const top = bottom - height;
  if (levelIndex >= 1) {
    cylinder(painter, CENTER_X, bottom, 54, 18, PALETTE.stoneLight, PALETTE.stoneDark);
  }
  const bodyBottom = levelIndex >= 1 ? bottom - 18 : bottom;
  polygon(
    painter,
    [
      { x: 24, y: bodyBottom },
      { x: 72, y: bodyBottom },
      { x: 64, y: top },
      { x: 32, y: top },
    ],
    PALETTE.wood,
  );
  fillShape(
    painter,
    [
      { x: 56, y: bodyBottom - 2 },
      { x: 70, y: bodyBottom - 2 },
      { x: 63, y: top + 2 },
      { x: 54, y: top + 2 },
    ],
    PALETTE.woodDark,
  );
  painter.lineStyle(1.5, PALETTE.outline, 0.45);
  painter.lineBetween(40, bodyBottom - 2, 42, top + 2);
  painter.lineBetween(48, bodyBottom - 2, 48, top + 2);
  painter.lineStyle(3, PALETTE.outline, 1);
  painter.lineBetween(26, bodyBottom - 6, 66, top + 10);
  painter.lineBetween(70, bodyBottom - 6, 30, top + 10);
  ellipse(painter, CENTER_X, top, 64, 22, PALETTE.woodLight);
  archerHead(painter, 38, top - 6);
  archerHead(painter, 58, top - 6);
  const stakeColor = levelIndex === 2 ? PALETTE.woodLight : PALETTE.wood;
  rect(painter, 16, top - 2, 64, 12, stakeColor);
  for (let x = 16; x < 80; x += 8) {
    polygon(
      painter,
      [
        { x, y: top - 2 },
        { x: x + 4, y: top - 9 },
        { x: x + 8, y: top - 2 },
      ],
      stakeColor,
    );
  }
  pennant(painter, 20, top - 36, levelIndex === 2 ? PALETTE.gold : PALETTE.leafLight);
}

function drawMageTower(painter: Painter, levelIndex: number) {
  foundation(painter);
  const bottom = BASE_Y - 8;
  const height = 44 + levelIndex * 8;
  const top = bottom - height;
  cylinder(painter, CENTER_X, bottom, 44, height, PALETTE.stoneLight, PALETTE.stoneDark);
  stoneCourses(painter, CENTER_X, bottom, 44, height, 9);
  painter.fillStyle(PALETTE.arcane, 1);
  painter.fillRoundedRect(42, top + 14, 10, 16, { tl: 5, tr: 5, bl: 0, br: 0 });
  painter.lineStyle(2, PALETTE.outline, 1);
  painter.strokeRoundedRect(42, top + 14, 10, 16, { tl: 5, tr: 5, bl: 0, br: 0 });
  const roofTip = top - 34 - levelIndex * 5;
  polygon(
    painter,
    [
      { x: 20, y: top + 2 },
      { x: 76, y: top + 2 },
      { x: CENTER_X, y: roofTip },
    ],
    PALETTE.arcaneDeep,
  );
  fillShape(
    painter,
    [
      { x: CENTER_X + 2, y: roofTip + 6 },
      { x: 73, y: top },
      { x: 56, y: top },
    ],
    PALETTE.arcaneDark,
  );
  painter.lineStyle(3, PALETTE.outline, 1);
  strokeShape(
    painter,
    [
      { x: 20, y: top + 2 },
      { x: CENTER_X, y: roofTip },
      { x: 76, y: top + 2 },
    ],
    false,
  );
  if (levelIndex >= 1) {
    rect(painter, 20, top, 56, 5, PALETTE.gold);
  }
  painter.fillStyle(PALETTE.arcane, 0.35);
  painter.fillCircle(CENTER_X, roofTip - 7, 9 + levelIndex * 2);
  polygon(
    painter,
    [
      { x: CENTER_X, y: roofTip - 16 - levelIndex * 2 },
      { x: CENTER_X + 5, y: roofTip - 7 },
      { x: CENTER_X, y: roofTip + 1 },
      { x: CENTER_X - 5, y: roofTip - 7 },
    ],
    PALETTE.arcane,
  );
}

function drawCannonTower(painter: Painter, levelIndex: number) {
  foundation(painter);
  const bottom = BASE_Y - 8;
  const height = 30 + levelIndex * 4;
  const top = bottom - height;
  cylinder(painter, CENTER_X, bottom, 68, height, PALETTE.stoneLight, PALETTE.stoneDark);
  stoneCourses(painter, CENTER_X, bottom, 68, height, 10);
  if (levelIndex >= 1) {
    rect(painter, 14, top + 8, 68, 5, PALETTE.goldDark);
  }
  for (const merlonX of [14, 30, 56, 72]) {
    rect(painter, merlonX, top - 6, 10, 9, PALETTE.stoneLight);
  }
  const barrelLength = 30 + levelIndex * 4;
  const barrelWidth = 12 + levelIndex * 2;
  rect(painter, 36, top - 10, 24, 12, PALETTE.wood);
  polygon(
    painter,
    [
      { x: 40, y: top - 8 - barrelWidth / 2 },
      { x: 40 + barrelLength, y: top - 22 - barrelWidth / 2 },
      { x: 40 + barrelLength, y: top - 22 + barrelWidth / 2 },
      { x: 40, y: top - 8 + barrelWidth / 2 },
    ],
    PALETTE.iron,
  );
  painter.lineStyle(2, PALETTE.ironLight, 1);
  painter.lineBetween(42, top - 8 - barrelWidth / 4, 38 + barrelLength, top - 21 - barrelWidth / 4);
  ellipse(painter, 40 + barrelLength, top - 22, 7, barrelWidth, PALETTE.outline, false);
  ellipse(painter, 38, top - 4, 14, 14, PALETTE.woodLight);
}

function drawBarracks(painter: Painter, levelIndex: number) {
  foundation(painter);
  const bottom = BASE_Y - 8;
  const wallColor = levelIndex === 2 ? PALETTE.stoneLight : PALETTE.cloth;
  rect(painter, 20, 58, 56, bottom - 58, wallColor);
  painter.fillStyle(PALETTE.parchmentDark, 1);
  painter.fillRect(62, 60, 12, bottom - 60);
  painter.lineStyle(3, PALETTE.woodDark, 1);
  painter.lineBetween(20, 70, 76, 70);
  painter.lineBetween(34, 58, 34, bottom);
  painter.lineBetween(62, 58, 62, bottom);
  painter.fillStyle(PALETTE.woodDark, 1);
  painter.fillRoundedRect(41, 72, 14, bottom - 72, { tl: 7, tr: 7, bl: 0, br: 0 });
  painter.lineStyle(2, PALETTE.outline, 1);
  painter.strokeRoundedRect(41, 72, 14, bottom - 72, { tl: 7, tr: 7, bl: 0, br: 0 });
  polygon(
    painter,
    [
      { x: 12, y: 62 },
      { x: 84, y: 62 },
      { x: 72, y: 28 },
      { x: 24, y: 28 },
    ],
    PALETTE.roofRed,
  );
  painter.lineStyle(1.5, PALETTE.roofRedDark, 1);
  for (let y = 36; y < 62; y += 8) {
    const inset = ((62 - y) / 34) * 12;
    painter.lineBetween(12 + inset + 2, y, 84 - inset - 2, y);
  }
  painter.lineStyle(3, PALETTE.outline, 1);
  painter.lineBetween(24, 28, 72, 28);
  if (levelIndex >= 1) {
    pennant(painter, 78, 8, PALETTE.royalBlue);
  }
  if (levelIndex >= 2) {
    pennant(painter, 18, 8, PALETTE.royalBlue);
  }
}

const TOWER_PAINTERS: Record<TowerKind, (painter: Painter, levelIndex: number) => void> = {
  archer: drawArcherTower,
  mage: drawMageTower,
  cannon: drawCannonTower,
  barracks: drawBarracks,
};

function archerTop(levelIndex: number): number {
  return BASE_Y - 8 - (42 + levelIndex * 8);
}

function mageTop(levelIndex: number): number {
  return BASE_Y - 8 - (44 + levelIndex * 8);
}

function cannonTop(levelIndex: number): number {
  return BASE_Y - 8 - (30 + levelIndex * 4);
}

function drawSylvanRangers(painter: Painter) {
  drawArcherTower(painter, 2);
  const top = archerTop(2);
  polygon(
    painter,
    [
      { x: 10, y: top - 4 },
      { x: 86, y: top - 4 },
      { x: CENTER_X, y: top - 34 },
    ],
    PALETTE.leafDark,
  );
  fillShape(
    painter,
    [
      { x: CENTER_X + 2, y: top - 30 },
      { x: 84, y: top - 6 },
      { x: 60, y: top - 6 },
    ],
    PALETTE.leaf,
  );
  pennant(painter, CENTER_X, top - 58, PALETTE.leafLight);
}

function drawCrossbowmen(painter: Painter) {
  drawArcherTower(painter, 2);
  const top = archerTop(2);
  rect(painter, 26, top - 16, 44, 6, PALETTE.woodDark);
  painter.lineStyle(4, PALETTE.outline, 1);
  painter.beginPath();
  painter.arc(70, top - 13, 16, -Math.PI / 2, Math.PI / 2, false);
  painter.strokePath();
  painter.lineStyle(2, PALETTE.ironLight, 1);
  painter.beginPath();
  painter.arc(70, top - 13, 16, -Math.PI / 2, Math.PI / 2, false);
  painter.strokePath();
  painter.lineStyle(1.5, PALETTE.cloth, 1);
  painter.lineBetween(70, top - 29, 70, top + 3);
}

function drawMageRoof(painter: Painter, top: number, light: number, dark: number) {
  const roofTip = top - 44;
  polygon(
    painter,
    [
      { x: 20, y: top + 2 },
      { x: 76, y: top + 2 },
      { x: CENTER_X, y: roofTip },
    ],
    light,
  );
  fillShape(
    painter,
    [
      { x: CENTER_X + 2, y: roofTip + 6 },
      { x: 73, y: top },
      { x: 56, y: top },
    ],
    dark,
  );
  return roofTip;
}

function drawFrostMage(painter: Painter) {
  drawMageTower(painter, 2);
  const top = mageTop(2);
  const roofTip = drawMageRoof(painter, top, PALETTE.arcane, PALETTE.royalBlue);
  for (const icicleX of [26, 36, 46, 56, 66]) {
    polygon(
      painter,
      [
        { x: icicleX - 3, y: top + 2 },
        { x: icicleX + 3, y: top + 2 },
        { x: icicleX, y: top + 12 },
      ],
      PALETTE.white,
    );
  }
  painter.fillStyle(PALETTE.white, 0.4);
  painter.fillCircle(CENTER_X, roofTip - 8, 12);
  polygon(
    painter,
    [
      { x: CENTER_X, y: roofTip - 22 },
      { x: CENTER_X + 6, y: roofTip - 8 },
      { x: CENTER_X, y: roofTip + 2 },
      { x: CENTER_X - 6, y: roofTip - 8 },
    ],
    PALETTE.white,
  );
}

function drawStormCaller(painter: Painter) {
  drawMageTower(painter, 2);
  const top = mageTop(2);
  const roofTip = drawMageRoof(painter, top, PALETTE.arcaneDeep, PALETTE.arcaneDark);
  polygon(
    painter,
    [
      { x: 44, y: top - 30 },
      { x: 54, y: top - 30 },
      { x: 48, y: top - 18 },
      { x: 56, y: top - 18 },
      { x: 42, y: top },
      { x: 46, y: top - 13 },
      { x: 40, y: top - 13 },
    ],
    PALETTE.gold,
  );
  painter.fillStyle(PALETTE.gold, 0.35);
  painter.fillCircle(CENTER_X, roofTip - 8, 13);
  ellipse(painter, CENTER_X, roofTip - 8, 14, 14, PALETTE.gold);
}

function drawRunicMortar(painter: Painter) {
  foundation(painter);
  const bottom = BASE_Y - 8;
  const top = cannonTop(2);
  cylinder(painter, CENTER_X, bottom, 72, bottom - top, PALETTE.stoneLight, PALETTE.stoneDark);
  stoneCourses(painter, CENTER_X, bottom, 72, bottom - top, 10);
  painter.fillStyle(PALETTE.arcane, 0.4);
  painter.fillCircle(CENTER_X - 6, top + 20, 9);
  polygon(
    painter,
    [
      { x: CENTER_X - 6, y: top + 13 },
      { x: CENTER_X - 1, y: top + 20 },
      { x: CENTER_X - 6, y: top + 27 },
      { x: CENTER_X - 11, y: top + 20 },
    ],
    PALETTE.arcane,
  );
  cylinder(painter, CENTER_X, top + 2, 46, 16, PALETTE.iron, PALETTE.outline);
  ellipse(painter, CENTER_X, top - 14, 46, 16, PALETTE.ironLight);
  painter.fillStyle(PALETTE.outline, 1);
  painter.fillEllipse(CENTER_X, top - 14, 32, 10);
}

function drawGrapeshotBattery(painter: Painter) {
  drawCannonTower(painter, 2);
  const top = cannonTop(2);
  for (const offsetY of [-14, 6]) {
    polygon(
      painter,
      [
        { x: 30, y: top + offsetY - 4 },
        { x: 64, y: top + offsetY - 16 },
        { x: 64, y: top + offsetY - 8 },
        { x: 30, y: top + offsetY + 4 },
      ],
      PALETTE.iron,
    );
  }
  rect(painter, 14, top + 8, 68, 5, PALETTE.gold);
}

function drawBarracksRoof(painter: Painter, color: number, lineColor: number) {
  polygon(
    painter,
    [
      { x: 12, y: 62 },
      { x: 84, y: 62 },
      { x: 72, y: 28 },
      { x: 24, y: 28 },
    ],
    color,
  );
  painter.lineStyle(1.5, lineColor, 1);
  for (let y = 36; y < 62; y += 8) {
    const inset = ((62 - y) / 34) * 12;
    painter.lineBetween(12 + inset + 2, y, 84 - inset - 2, y);
  }
}

function drawPaladinGuard(painter: Painter) {
  drawBarracks(painter, 2);
  drawBarracksRoof(painter, PALETTE.royalBlue, PALETTE.royalBlueDark);
  rect(painter, 12, 58, 72, 5, PALETTE.gold);
  pennant(painter, 78, 8, PALETTE.gold);
  pennant(painter, 18, 8, PALETTE.gold);
  ellipse(painter, CENTER_X, 46, 14, 14, PALETTE.gold);
}

function drawBerserkers(painter: Painter) {
  drawBarracks(painter, 2);
  drawBarracksRoof(painter, PALETTE.woodDark, PALETTE.outline);
  for (const shieldX of [26, 70]) {
    ellipse(painter, shieldX, 80, 12, 14, PALETTE.roofRed);
  }
  pennant(painter, 78, 8, PALETTE.roofRed);
  pennant(painter, 18, 8, PALETTE.roofRed);
}

const SPECIALIZATION_PAINTERS: Record<string, (painter: Painter) => void> = {
  "sylvan-rangers": drawSylvanRangers,
  crossbowmen: drawCrossbowmen,
  "frost-mage": drawFrostMage,
  "storm-caller": drawStormCaller,
  "runic-mortar": drawRunicMortar,
  "grapeshot-battery": drawGrapeshotBattery,
  "paladin-guard": drawPaladinGuard,
  berserkers: drawBerserkers,
};

function bakeTowerTexture(scene: Phaser.Scene, key: string, draw: (painter: Painter) => void) {
  bakeTexture(scene, key, CANVAS_WIDTH, CANVAS_HEIGHT, (painter) => {
    painter.translateCanvas(0, HEADROOM);
    draw(painter);
  });
}

export function registerTowerTextures(scene: Phaser.Scene) {
  for (const kind of TOWER_ORDER) {
    const definition = TOWERS[kind];
    definition.levels.forEach((_level, levelIndex) => {
      bakeTowerTexture(scene, TEXTURE_KEYS.tower(kind, levelIndex), (painter) =>
        TOWER_PAINTERS[kind](painter, levelIndex),
      );
    });
    for (const specialization of definition.specializations) {
      const paint = SPECIALIZATION_PAINTERS[specialization.id];
      if (!paint) {
        throw new Error(`No artwork for specialization ${specialization.id}`);
      }
      bakeTowerTexture(scene, TEXTURE_KEYS.towerSpecialization(specialization.id), paint);
    }
  }
}
