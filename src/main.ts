import "@fontsource/grenze-gotisch/700.css";
import "@fontsource/alegreya-sans/700.css";
import "@fontsource/alegreya-sans/800.css";
import Phaser from "phaser";
import { soundBoard } from "./audio/SoundBoard";
import { WORLD_HEIGHT, WORLD_WIDTH } from "./config/balance";
import { BootScene } from "./scenes/BootScene";
import { GameScene } from "./scenes/GameScene";
import { HeroSelectScene } from "./scenes/HeroSelectScene";
import { HudScene } from "./scenes/HudScene";
import { WorldMapScene } from "./scenes/WorldMapScene";

declare global {
  interface Window {
    remparts?: Phaser.Game;
  }
}

async function startGame() {
  await Promise.all([
    document.fonts.load("700 20px 'Grenze Gotisch'"),
    document.fonts.load("700 20px 'Alegreya Sans'"),
    document.fonts.load("800 20px 'Alegreya Sans'"),
  ]);
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: "game",
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    backgroundColor: "#1d140d",
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [BootScene, WorldMapScene, HeroSelectScene, GameScene, HudScene],
  });
  window.addEventListener("pointerdown", () => soundBoard.unlock());
  if (import.meta.env.DEV) {
    window.remparts = game;
  }
}

startGame();
