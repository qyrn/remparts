import type Phaser from "phaser";
import { CSS_COLORS, FONTS } from "../art/palette";

type TextStyle = Phaser.Types.GameObjects.Text.TextStyle;

export const TEXT_STYLES = {
  hudValue: {
    fontFamily: FONTS.body,
    fontStyle: "800",
    fontSize: "24px",
    color: CSS_COLORS.white,
    stroke: CSS_COLORS.ink,
    strokeThickness: 5,
  },
  price: {
    fontFamily: FONTS.body,
    fontStyle: "800",
    fontSize: "15px",
    color: CSS_COLORS.gold,
    stroke: CSS_COLORS.ink,
    strokeThickness: 4,
  },
  tooltipTitle: {
    fontFamily: FONTS.display,
    fontStyle: "700",
    fontSize: "22px",
    color: CSS_COLORS.ink,
  },
  tooltipBody: {
    fontFamily: FONTS.body,
    fontStyle: "700",
    fontSize: "15px",
    color: CSS_COLORS.ink,
  },
  banner: {
    fontFamily: FONTS.display,
    fontStyle: "700",
    fontSize: "64px",
    color: CSS_COLORS.parchment,
    stroke: CSS_COLORS.ink,
    strokeThickness: 10,
  },
  bannerSubtitle: {
    fontFamily: FONTS.body,
    fontStyle: "700",
    fontSize: "22px",
    color: CSS_COLORS.white,
    stroke: CSS_COLORS.ink,
    strokeThickness: 5,
  },
  button: {
    fontFamily: FONTS.display,
    fontStyle: "700",
    fontSize: "28px",
    color: CSS_COLORS.ink,
  },
} as const satisfies Record<string, TextStyle>;
