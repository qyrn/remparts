import type Phaser from "phaser";
import type { SoldierLook } from "../types/definitions";
import { CENTER_X, CHARACTER_CANVAS, FOOT_Y, legs, WALK_FRAMES } from "./characterParts";
import { bakeTexture, ellipse, groundShadow, type Painter, polygon, rect } from "./drawHelpers";
import { PALETTE } from "./palette";
import { TEXTURE_KEYS } from "./textureKeys";
import { registerWalkAnimation } from "./walkAnimation";

interface SoldierOutfit {
  tunic: number;
  trim: number;
  helmet: number | null;
  shield: number | null;
  weapon: "sword" | "axe";
}

const OUTFITS: Record<SoldierLook, SoldierOutfit> = {
  footman: {
    tunic: PALETTE.royalBlue,
    trim: PALETTE.gold,
    helmet: PALETTE.ironLight,
    shield: PALETTE.royalBlueDark,
    weapon: "sword",
  },
  militia: {
    tunic: PALETTE.leather,
    trim: PALETTE.cloth,
    helmet: null,
    shield: PALETTE.wood,
    weapon: "sword",
  },
  paladin: {
    tunic: PALETTE.cloth,
    trim: PALETTE.gold,
    helmet: PALETTE.gold,
    shield: PALETTE.gold,
    weapon: "sword",
  },
  berserker: {
    tunic: PALETTE.roofRed,
    trim: PALETTE.outline,
    helmet: PALETTE.iron,
    shield: null,
    weapon: "axe",
  },
};

function drawWeapon(painter: Painter, weapon: SoldierOutfit["weapon"]) {
  painter.lineStyle(3, PALETTE.outline, 1);
  painter.lineBetween(CENTER_X + 10, FOOT_Y - 16, CENTER_X + 14, FOOT_Y - 36);
  if (weapon === "sword") {
    painter.lineStyle(2, PALETTE.white, 1);
    painter.lineBetween(CENTER_X + 11, FOOT_Y - 19, CENTER_X + 14, FOOT_Y - 34);
    return;
  }
  polygon(
    painter,
    [
      { x: CENTER_X + 13, y: FOOT_Y - 34 },
      { x: CENTER_X + 23, y: FOOT_Y - 38 },
      { x: CENTER_X + 21, y: FOOT_Y - 26 },
    ],
    PALETTE.ironLight,
  );
}

function drawSoldier(painter: Painter, look: SoldierLook, frame: number) {
  const outfit = OUTFITS[look];
  groundShadow(painter, CENTER_X, FOOT_Y, 26);
  legs(painter, frame, 4, 10, 5, PALETTE.iron);
  rect(painter, CENTER_X - 8, FOOT_Y - 28, 16, 19, outfit.tunic);
  painter.fillStyle(outfit.trim, 1);
  painter.fillRect(CENTER_X - 2, FOOT_Y - 27, 4, 17);
  ellipse(painter, CENTER_X, FOOT_Y - 35, 14, 14, PALETTE.ogreSkin);
  if (outfit.helmet !== null) {
    polygon(
      painter,
      [
        { x: CENTER_X - 8, y: FOOT_Y - 35 },
        { x: CENTER_X - 7, y: FOOT_Y - 43 },
        { x: CENTER_X, y: FOOT_Y - 47 },
        { x: CENTER_X + 7, y: FOOT_Y - 43 },
        { x: CENTER_X + 8, y: FOOT_Y - 35 },
      ],
      outfit.helmet,
    );
  } else {
    ellipse(painter, CENTER_X, FOOT_Y - 40, 14, 8, PALETTE.woodDark);
  }
  drawWeapon(painter, outfit.weapon);
  if (outfit.shield !== null) {
    ellipse(painter, CENTER_X - 10, FOOT_Y - 20, 12, 15, outfit.shield);
    painter.fillStyle(outfit.trim, 1);
    painter.fillCircle(CENTER_X - 10, FOOT_Y - 20, 2.5);
  }
}

export function registerSoldierTextures(scene: Phaser.Scene) {
  for (const look of Object.keys(OUTFITS) as SoldierLook[]) {
    const frameKeys = WALK_FRAMES.map((frame) => {
      const key = TEXTURE_KEYS.soldierFrame(look, frame);
      bakeTexture(scene, key, CHARACTER_CANVAS, CHARACTER_CANVAS, (painter) =>
        drawSoldier(painter, look, frame),
      );
      return key;
    });
    registerWalkAnimation(scene, TEXTURE_KEYS.soldierWalk(look), frameKeys);
  }
}
