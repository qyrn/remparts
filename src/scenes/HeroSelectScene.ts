import Phaser from "phaser";
import { PALETTE } from "../art/palette";
import { TEXTURE_KEYS } from "../art/textureKeys";
import { WORLD_HEIGHT, WORLD_WIDTH } from "../config/balance";
import { HERO_ORDER, HEROES } from "../config/heroes";
import { LEVELS } from "../config/levels";
import type { HeroId } from "../types/definitions";
import { TEXT_STYLES } from "../ui/textStyles";
import type { GameSceneData } from "./GameScene";
import { SCENE_KEYS } from "./sceneKeys";

const CARD_WIDTH = 300;
const CARD_HEIGHT = 400;
const CARD_GAP = 40;

export interface HeroSelectSceneData {
  levelIndex: number;
}

export class HeroSelectScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.heroSelect);
  }

  create(data: HeroSelectSceneData) {
    const level = LEVELS[data.levelIndex];
    if (level) {
      this.add.image(0, 0, TEXTURE_KEYS.terrain(level.id)).setOrigin(0, 0);
    }
    this.add.rectangle(0, 0, WORLD_WIDTH, WORLD_HEIGHT, PALETTE.outline, 0.55).setOrigin(0, 0);
    this.add.text(WORLD_WIDTH / 2, 70, "Choisis ton héros", TEXT_STYLES.banner).setOrigin(0.5);
    const totalWidth = HERO_ORDER.length * CARD_WIDTH + (HERO_ORDER.length - 1) * CARD_GAP;
    HERO_ORDER.forEach((heroId, index) => {
      const x = (WORLD_WIDTH - totalWidth) / 2 + index * (CARD_WIDTH + CARD_GAP) + CARD_WIDTH / 2;
      this.createCard(heroId, x, WORLD_HEIGHT / 2 + 40, data.levelIndex);
    });
  }

  private createCard(heroId: HeroId, x: number, y: number, levelIndex: number) {
    const hero = HEROES[heroId];
    const card = this.add.container(x, y);
    const background = this.add.graphics();
    background.fillStyle(PALETTE.parchment, 1);
    background.fillRoundedRect(-CARD_WIDTH / 2, -CARD_HEIGHT / 2, CARD_WIDTH, CARD_HEIGHT, 12);
    background.lineStyle(4, PALETTE.outline, 1);
    background.strokeRoundedRect(-CARD_WIDTH / 2, -CARD_HEIGHT / 2, CARD_WIDTH, CARD_HEIGHT, 12);
    const figure = this.add
      .sprite(0, -48, TEXTURE_KEYS.heroFrame(heroId, 0))
      .setOrigin(0.5, 0.9)
      .setScale(2.2);
    const name = this.add.text(0, -40, hero.name, TEXT_STYLES.tooltipTitle).setOrigin(0.5, 0);
    const title = this.add.text(0, -12, hero.title, TEXT_STYLES.tooltipBody).setOrigin(0.5, 0);
    const role = hero.attackStyle === "melee" ? "Corps à corps" : "Distance";
    const details = this.add
      .text(
        0,
        20,
        `${hero.description}\n\n${role}, ${hero.hp} PV\nCompétence : ${hero.abilityName}`,
        { ...TEXT_STYLES.tooltipBody, align: "center", wordWrap: { width: CARD_WIDTH - 40 } },
      )
      .setOrigin(0.5, 0);
    const hitArea = this.add
      .zone(0, 0, CARD_WIDTH, CARD_HEIGHT)
      .setInteractive({ useHandCursor: true });
    card.add([background, figure, name, title, details, hitArea]);
    hitArea.on("pointerover", () => {
      this.tweens.add({ targets: card, y: y - 8, duration: 120 });
      figure.play(TEXTURE_KEYS.heroWalk(heroId));
    });
    hitArea.on("pointerout", () => {
      this.tweens.add({ targets: card, y, duration: 120 });
      figure.stop().setTexture(TEXTURE_KEYS.heroFrame(heroId, 0));
    });
    hitArea.on("pointerdown", () => {
      const gameData: GameSceneData = { levelIndex, heroId };
      this.scene.start(SCENE_KEYS.game, gameData);
    });
  }
}
