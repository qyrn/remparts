import type Phaser from "phaser";

export function registerWalkAnimation(
  scene: Phaser.Scene,
  animationKey: string,
  frameKeys: string[],
) {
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
