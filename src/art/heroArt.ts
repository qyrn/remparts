import type Phaser from "phaser";
import { HERO_ORDER } from "../config/heroes";
import type { HeroId } from "../types/definitions";
import { CENTER_X, CHARACTER_CANVAS, eyes, FOOT_Y, legs, WALK_FRAMES } from "./characterParts";
import {
  bakeTexture,
  ellipse,
  fillShape,
  groundShadow,
  type Painter,
  polygon,
  rect,
} from "./drawHelpers";
import { PALETTE } from "./palette";
import { TEXTURE_KEYS } from "./textureKeys";
import { registerWalkAnimation } from "./walkAnimation";

export const PORTRAIT_SIZE = 64;

function drawAldric(painter: Painter, frame: number) {
  fillShape(
    painter,
    [
      { x: CENTER_X - 10, y: FOOT_Y - 30 },
      { x: CENTER_X + 10, y: FOOT_Y - 30 },
      { x: CENTER_X + 14, y: FOOT_Y - 6 },
      { x: CENTER_X - 16, y: FOOT_Y - 6 },
    ],
    PALETTE.white,
  );
  legs(painter, frame, 5, 11, 6, PALETTE.ironLight);
  rect(painter, CENTER_X - 9, FOOT_Y - 31, 18, 21, PALETTE.stoneLight);
  painter.fillStyle(PALETTE.royalBlue, 1);
  painter.fillRect(CENTER_X - 4, FOOT_Y - 30, 8, 19);
  painter.fillStyle(PALETTE.gold, 1);
  painter.fillRect(CENTER_X - 9, FOOT_Y - 13, 18, 3);
  ellipse(painter, CENTER_X - 10, FOOT_Y - 29, 10, 8, PALETTE.gold);
  ellipse(painter, CENTER_X + 10, FOOT_Y - 29, 10, 8, PALETTE.gold);
  ellipse(painter, CENTER_X, FOOT_Y - 38, 14, 14, PALETTE.ogreSkin);
  eyes(painter, CENTER_X + 2, FOOT_Y - 38, 5, PALETTE.outline);
  polygon(
    painter,
    [
      { x: CENTER_X - 8, y: FOOT_Y - 39 },
      { x: CENTER_X - 7, y: FOOT_Y - 46 },
      { x: CENTER_X, y: FOOT_Y - 50 },
      { x: CENTER_X + 7, y: FOOT_Y - 46 },
      { x: CENTER_X + 8, y: FOOT_Y - 39 },
    ],
    PALETTE.gold,
  );
  for (const side of [-1, 1]) {
    polygon(
      painter,
      [
        { x: CENTER_X + side * 7, y: FOOT_Y - 45 },
        { x: CENTER_X + side * 16, y: FOOT_Y - 53 },
        { x: CENTER_X + side * 9, y: FOOT_Y - 41 },
      ],
      PALETTE.white,
    );
  }
  painter.lineStyle(4, PALETTE.outline, 1);
  painter.lineBetween(CENTER_X + 12, FOOT_Y - 12, CENTER_X + 16, FOOT_Y - 40);
  painter.lineStyle(2, PALETTE.wood, 1);
  painter.lineBetween(CENTER_X + 12, FOOT_Y - 13, CENTER_X + 16, FOOT_Y - 39);
  rect(painter, CENTER_X + 9, FOOT_Y - 48, 14, 9, PALETTE.ironLight);
}

function drawKorga(painter: Painter, frame: number) {
  legs(painter, frame, 5, 11, 7, PALETTE.leather);
  rect(painter, CENTER_X - 10, FOOT_Y - 32, 20, 22, PALETTE.orcSkin);
  painter.lineStyle(4, PALETTE.leather, 1);
  painter.lineBetween(CENTER_X - 9, FOOT_Y - 31, CENTER_X + 9, FOOT_Y - 13);
  rect(painter, CENTER_X - 11, FOOT_Y - 14, 22, 6, PALETTE.leather);
  ellipse(painter, CENTER_X - 12, FOOT_Y - 30, 13, 10, PALETTE.woodLight);
  ellipse(painter, CENTER_X + 12, FOOT_Y - 30, 13, 10, PALETTE.woodLight);
  ellipse(painter, CENTER_X, FOOT_Y - 40, 17, 16, PALETTE.orcSkin);
  painter.fillStyle(PALETTE.roofRed, 1);
  painter.fillRect(CENTER_X - 3, FOOT_Y - 44, 3, 8);
  painter.fillRect(CENTER_X + 4, FOOT_Y - 44, 3, 8);
  eyes(painter, CENTER_X + 2, FOOT_Y - 42, 7, PALETTE.gold);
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
  ellipse(painter, CENTER_X - 2, FOOT_Y - 52, 9, 9, PALETTE.outline);
  painter.lineStyle(5, PALETTE.outline, 1);
  painter.lineBetween(CENTER_X + 14, FOOT_Y - 6, CENTER_X + 18, FOOT_Y - 46);
  painter.lineStyle(3, PALETTE.wood, 1);
  painter.lineBetween(CENTER_X + 14, FOOT_Y - 7, CENTER_X + 18, FOOT_Y - 45);
  for (const side of [-1, 1]) {
    polygon(
      painter,
      [
        { x: CENTER_X + 18, y: FOOT_Y - 46 },
        { x: CENTER_X + 18 + side * 13, y: FOOT_Y - 52 },
        { x: CENTER_X + 18 + side * 13, y: FOOT_Y - 34 },
        { x: CENTER_X + 18, y: FOOT_Y - 38 },
      ],
      PALETTE.ironLight,
    );
  }
}

function drawSylene(painter: Painter, frame: number) {
  const hemShift = frame === 0 ? 2 : -2;
  polygon(
    painter,
    [
      { x: CENTER_X - 7, y: FOOT_Y - 30 },
      { x: CENTER_X + 7, y: FOOT_Y - 30 },
      { x: CENTER_X + 13 + hemShift, y: FOOT_Y - 2 },
      { x: CENTER_X - 13 + hemShift, y: FOOT_Y - 2 },
    ],
    PALETTE.royalBlue,
  );
  fillShape(
    painter,
    [
      { x: CENTER_X + 2, y: FOOT_Y - 29 },
      { x: CENTER_X + 7, y: FOOT_Y - 29 },
      { x: CENTER_X + 12 + hemShift, y: FOOT_Y - 4 },
      { x: CENTER_X + 4 + hemShift, y: FOOT_Y - 4 },
    ],
    PALETTE.royalBlueDark,
  );
  painter.fillStyle(PALETTE.arcane, 1);
  painter.fillRect(CENTER_X - 7, FOOT_Y - 20, 14, 3);
  polygon(
    painter,
    [
      { x: CENTER_X - 9, y: FOOT_Y - 40 },
      { x: CENTER_X + 9, y: FOOT_Y - 40 },
      { x: CENTER_X + 10, y: FOOT_Y - 22 },
      { x: CENTER_X - 10, y: FOOT_Y - 22 },
    ],
    PALETTE.arcane,
  );
  for (const side of [-1, 1]) {
    polygon(
      painter,
      [
        { x: CENTER_X + side * 6, y: FOOT_Y - 38 },
        { x: CENTER_X + side * 14, y: FOOT_Y - 44 },
        { x: CENTER_X + side * 7, y: FOOT_Y - 34 },
      ],
      PALETTE.ogreSkin,
    );
  }
  polygon(
    painter,
    [
      { x: CENTER_X - 8, y: FOOT_Y - 44 },
      { x: CENTER_X + 6, y: FOOT_Y - 44 },
      { x: CENTER_X - 4, y: FOOT_Y - 20 },
      { x: CENTER_X - 13, y: FOOT_Y - 24 },
    ],
    PALETTE.white,
  );
  ellipse(painter, CENTER_X, FOOT_Y - 37, 13, 14, PALETTE.ogreSkin);
  polygon(
    painter,
    [
      { x: CENTER_X - 8, y: FOOT_Y - 38 },
      { x: CENTER_X - 6, y: FOOT_Y - 45 },
      { x: CENTER_X + 3, y: FOOT_Y - 46 },
      { x: CENTER_X + 8, y: FOOT_Y - 41 },
      { x: CENTER_X - 1, y: FOOT_Y - 42 },
    ],
    PALETTE.white,
  );
  eyes(painter, CENTER_X + 2, FOOT_Y - 37, 5, PALETTE.royalBlue);
  painter.lineStyle(4, PALETTE.outline, 1);
  painter.lineBetween(CENTER_X + 14, FOOT_Y - 2, CENTER_X + 14, FOOT_Y - 44);
  painter.lineStyle(2, PALETTE.woodLight, 1);
  painter.lineBetween(CENTER_X + 14, FOOT_Y - 3, CENTER_X + 14, FOOT_Y - 43);
  painter.fillStyle(PALETTE.arcane, 0.35);
  painter.fillCircle(CENTER_X + 14, FOOT_Y - 49, 9);
  polygon(
    painter,
    [
      { x: CENTER_X + 14, y: FOOT_Y - 58 },
      { x: CENTER_X + 19, y: FOOT_Y - 49 },
      { x: CENTER_X + 14, y: FOOT_Y - 42 },
      { x: CENTER_X + 9, y: FOOT_Y - 49 },
    ],
    PALETTE.white,
  );
}

const HERO_PAINTERS: Record<HeroId, (painter: Painter, frame: number) => void> = {
  aldric: drawAldric,
  korga: drawKorga,
  sylene: drawSylene,
};

const PORTRAIT_ZOOM = 1.6;
const PORTRAIT_HEAD_Y = FOOT_Y - 40;

function drawPortrait(painter: Painter, hero: HeroId) {
  const center = PORTRAIT_SIZE / 2;
  painter.fillStyle(PALETTE.parchmentDark, 1);
  painter.fillRect(0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE);
  painter.save();
  painter.translateCanvas(
    center - PORTRAIT_ZOOM * CENTER_X,
    center + 4 - PORTRAIT_ZOOM * PORTRAIT_HEAD_Y,
  );
  painter.scaleCanvas(PORTRAIT_ZOOM, PORTRAIT_ZOOM);
  HERO_PAINTERS[hero](painter, 0);
  painter.restore();
}

function clipToCircle(scene: Phaser.Scene, sourceKey: string, targetKey: string) {
  const source = scene.textures.get(sourceKey).getSourceImage();
  const target = scene.textures.createCanvas(targetKey, PORTRAIT_SIZE, PORTRAIT_SIZE);
  if (!target || source instanceof SVGImageElement) {
    throw new Error(`Cannot clip portrait ${sourceKey}`);
  }
  const context = target.getContext();
  context.beginPath();
  context.arc(PORTRAIT_SIZE / 2, PORTRAIT_SIZE / 2, PORTRAIT_SIZE / 2, 0, Math.PI * 2);
  context.clip();
  context.drawImage(source as CanvasImageSource, 0, 0);
  target.refresh();
  scene.textures.remove(sourceKey);
}

export function registerHeroTextures(scene: Phaser.Scene) {
  for (const hero of HERO_ORDER) {
    const frameKeys = WALK_FRAMES.map((frame) => {
      const key = TEXTURE_KEYS.heroFrame(hero, frame);
      bakeTexture(scene, key, CHARACTER_CANVAS, CHARACTER_CANVAS, (painter) => {
        groundShadow(painter, CENTER_X, FOOT_Y, 30);
        HERO_PAINTERS[hero](painter, frame);
      });
      return key;
    });
    registerWalkAnimation(scene, TEXTURE_KEYS.heroWalk(hero), frameKeys);
    const squareKey = `${TEXTURE_KEYS.heroPortrait(hero)}-square`;
    bakeTexture(scene, squareKey, PORTRAIT_SIZE, PORTRAIT_SIZE, (painter) =>
      drawPortrait(painter, hero),
    );
    clipToCircle(scene, squareKey, TEXTURE_KEYS.heroPortrait(hero));
  }
}
