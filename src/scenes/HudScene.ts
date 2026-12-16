import Phaser from "phaser";
import { PALETTE } from "../art/palette";
import { TEXTURE_KEYS } from "../art/textureKeys";
import { soundBoard } from "../audio/SoundBoard";
import { WORLD_HEIGHT, WORLD_WIDTH } from "../config/balance";
import type { Hero } from "../entities/Hero";
import { GAME_EVENTS, type GameOutcome, type GameState } from "../systems/GameState";
import type { SpellCaster } from "../systems/SpellCaster";
import { HeroPortrait } from "../ui/HeroPortrait";
import { SpellBar } from "../ui/SpellBar";
import { TEXT_STYLES } from "../ui/textStyles";
import { SCENE_KEYS } from "./sceneKeys";

export interface HudSceneData {
  gameState: GameState;
  totalWaves: number;
  onToggleSpeed: () => number;
  onRestart: () => void;
  onChangeHero: () => void;
  spellCaster: SpellCaster;
  hero: Hero;
  onHeroPortraitClick: () => void;
}

const PLAQUE_HEIGHT = 46;

export class HudScene extends Phaser.Scene {
  private spellBar: SpellBar | null = null;
  private heroPortrait: HeroPortrait | null = null;

  constructor() {
    super(SCENE_KEYS.hud);
  }

  create(data: HudSceneData) {
    const { gameState } = data;
    this.drawPlaque(12, 12, 410);
    this.add.image(38, 35, TEXTURE_KEYS.heart);
    const livesText = this.add
      .text(58, 35, `${gameState.lives}`, TEXT_STYLES.hudValue)
      .setOrigin(0, 0.5);
    this.add.image(130, 35, TEXTURE_KEYS.coin);
    const goldText = this.add
      .text(150, 35, `${gameState.gold}`, TEXT_STYLES.hudValue)
      .setOrigin(0, 0.5);
    this.add.image(250, 35, TEXTURE_KEYS.skull);
    const waveText = this.add
      .text(270, 35, `Vague 0/${data.totalWaves}`, TEXT_STYLES.hudValue)
      .setOrigin(0, 0.5);

    gameState.on(GAME_EVENTS.livesChanged, (lives: number) => {
      livesText.setText(`${lives}`);
      this.tweens.add({ targets: livesText, scale: 1.3, duration: 90, yoyo: true });
    });
    gameState.on(GAME_EVENTS.goldChanged, (gold: number) => goldText.setText(`${gold}`));
    gameState.on(GAME_EVENTS.waveChanged, (waveNumber: number, totalWaves: number) =>
      waveText.setText(`Vague ${waveNumber}/${totalWaves}`),
    );
    gameState.once(GAME_EVENTS.gameOver, (outcome: GameOutcome) =>
      this.showOutcome(outcome, gameState.starRating(), data.onRestart, data.onChangeHero),
    );
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => gameState.removeAllListeners());

    this.createSpeedButton(data.onToggleSpeed);
    this.createSoundButton();
    this.spellBar = new SpellBar(this, data.spellCaster);
    this.heroPortrait = new HeroPortrait(this, data.hero, data.onHeroPortraitClick);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => data.spellCaster.removeAllListeners());
  }

  update() {
    this.spellBar?.refresh();
    this.heroPortrait?.refresh();
  }

  private drawPlaque(x: number, y: number, width: number) {
    const plaque = this.add.graphics();
    plaque.fillStyle(PALETTE.woodDark, 1);
    plaque.fillRoundedRect(x, y + 4, width, PLAQUE_HEIGHT, 10);
    plaque.fillStyle(PALETTE.wood, 1);
    plaque.fillRoundedRect(x, y, width, PLAQUE_HEIGHT, 10);
    plaque.lineStyle(3, PALETTE.outline, 1);
    plaque.strokeRoundedRect(x, y, width, PLAQUE_HEIGHT, 10);
  }

  private createSpeedButton(onToggleSpeed: () => number) {
    const x = WORLD_WIDTH - 70;
    this.drawPlaque(x - 46, 12, 92);
    const label = this.add.text(x, 35, "x1", TEXT_STYLES.hudValue).setOrigin(0.5);
    const hitArea = this.add.zone(x, 37, 92, PLAQUE_HEIGHT).setInteractive({ useHandCursor: true });
    hitArea.on("pointerdown", () => label.setText(`x${onToggleSpeed()}`));
  }

  private createSoundButton() {
    const x = WORLD_WIDTH - 156;
    this.drawPlaque(x - 30, 12, 60);
    const iconKey = () => (soundBoard.muted ? TEXTURE_KEYS.soundOff : TEXTURE_KEYS.soundOn);
    const icon = this.add.image(x, 35, iconKey());
    const hitArea = this.add.zone(x, 37, 60, PLAQUE_HEIGHT).setInteractive({ useHandCursor: true });
    hitArea.on("pointerdown", () => {
      soundBoard.toggleMuted();
      icon.setTexture(iconKey());
    });
  }

  private showOutcome(
    outcome: GameOutcome,
    stars: number,
    onRestart: () => void,
    onChangeHero: () => void,
  ) {
    const centerX = WORLD_WIDTH / 2;
    const centerY = WORLD_HEIGHT / 2;
    const veil = this.add.rectangle(
      centerX,
      centerY,
      WORLD_WIDTH,
      WORLD_HEIGHT,
      PALETTE.outline,
      0,
    );
    veil.setInteractive();
    this.tweens.add({ targets: veil, fillAlpha: 0.6, duration: 400 });

    const isVictory = outcome === "victory";
    soundBoard.play(isVictory ? "victory" : "defeat");
    const title = this.add
      .text(centerX, centerY - 110, isVictory ? "Victoire" : "Défaite", TEXT_STYLES.banner)
      .setOrigin(0.5);
    const subtitle = this.add
      .text(
        centerX,
        centerY - 50,
        isVictory
          ? "Bien joué, le col tient bon !"
          : "Les gobelins ont pris le col… Revois tes défenses et retente !",
        TEXT_STYLES.bannerSubtitle,
      )
      .setOrigin(0.5);
    const popIns: Phaser.GameObjects.GameObject[] = [title, subtitle];
    if (isVictory) {
      for (let index = 0; index < 3; index += 1) {
        const star = this.add.star(
          centerX + (index - 1) * 64,
          centerY + 20,
          5,
          12,
          26,
          PALETTE.gold,
        );
        star.setStrokeStyle(3, PALETTE.outline);
        if (index >= stars) {
          star.setFillStyle(PALETTE.stoneDark);
        }
        popIns.push(star);
      }
    }
    popIns.push(
      this.createButton(centerX - 120, centerY + 100, 200, "Rejouer", onRestart),
      this.createButton(centerX + 130, centerY + 100, 240, "Changer de héros", onChangeHero),
    );
    this.tweens.add({
      targets: popIns,
      scale: { from: 0.4, to: 1 },
      alpha: { from: 0, to: 1 },
      duration: 380,
      delay: this.tweens.stagger(70, {}),
      ease: "Back.easeOut",
    });
  }

  private createButton(x: number, y: number, width: number, text: string, onClick: () => void) {
    const button = this.add.container(x, y);
    const background = this.add.graphics();
    background.fillStyle(PALETTE.parchment, 1);
    background.fillRoundedRect(-width / 2, -26, width, 52, 10);
    background.lineStyle(4, PALETTE.outline, 1);
    background.strokeRoundedRect(-width / 2, -26, width, 52, 10);
    const label = this.add.text(0, 0, text, TEXT_STYLES.button).setOrigin(0.5);
    const hitArea = this.add.zone(0, 0, width, 52).setInteractive({ useHandCursor: true });
    hitArea.on("pointerdown", onClick);
    button.add([background, label, hitArea]);
    return button;
  }
}
