import type { LevelDefinition } from "../../types/definitions";

export const HIGHWATCH_RUINS: LevelDefinition = {
  id: "highwatch-ruins",
  name: "Les ruines de Haute-Garde",
  description:
    "Le dernier rempart avant la vallée. Tout le monde arrive en même temps, garde de l'or pour la fin",
  mapPosition: { x: 1010, y: 190 },
  startGold: 600,
  lives: 20,
  paths: [
    [
      { x: -40, y: 400 },
      { x: 160, y: 400 },
      { x: 240, y: 300 },
      { x: 240, y: 180 },
      { x: 380, y: 120 },
      { x: 540, y: 160 },
      { x: 580, y: 300 },
      { x: 520, y: 440 },
      { x: 560, y: 580 },
      { x: 720, y: 620 },
      { x: 860, y: 540 },
      { x: 880, y: 380 },
      { x: 960, y: 260 },
      { x: 1100, y: 220 },
      { x: 1180, y: 300 },
      { x: 1180, y: 460 },
      { x: 1320, y: 480 },
    ],
  ],
  waveCallPosition: { x: 50, y: 320 },
  heroSpawn: { x: 400, y: 260 },
  buildSlots: [
    { x: 130, y: 330 },
    { x: 270, y: 370 },
    { x: 450, y: 470 },
    { x: 470, y: 370 },
    { x: 490, y: 260 },
    { x: 610, y: 480 },
    { x: 630, y: 200 },
    { x: 630, y: 370 },
    { x: 740, y: 540 },
    { x: 800, y: 400 },
    { x: 840, y: 620 },
    { x: 870, y: 270 },
    { x: 940, y: 520 },
    { x: 990, y: 340 },
    { x: 1200, y: 520 },
  ],
  decor: [
    { kind: "pine", x: 700, y: 90, scale: 1 },
    { kind: "oak", x: 930, y: 120, scale: 1.2 },
    { kind: "stump", x: 80, y: 140, scale: 1 },
    { kind: "pine", x: 850, y: 150, scale: 1 },
    { kind: "oak", x: 1010, y: 170, scale: 0.8 },
    { kind: "rock", x: 390, y: 190, scale: 0.9 },
    { kind: "rock", x: 760, y: 240, scale: 1.1 },
    { kind: "stump", x: 330, y: 300, scale: 1.1 },
    { kind: "pine", x: 760, y: 330, scale: 1.2 },
    { kind: "pine", x: 1090, y: 360, scale: 0.8 },
    { kind: "pine", x: 370, y: 430, scale: 1.1 },
    { kind: "stump", x: 1030, y: 440, scale: 0.8 },
    { kind: "rock", x: 70, y: 470, scale: 1 },
    { kind: "pine", x: 350, y: 520, scale: 1.1 },
    { kind: "oak", x: 1060, y: 520, scale: 0.9 },
    { kind: "rock", x: 80, y: 590, scale: 1 },
    { kind: "rock", x: 930, y: 610, scale: 0.9 },
    { kind: "pine", x: 410, y: 630, scale: 1 },
    { kind: "rock", x: 1220, y: 650, scale: 0.9 },
    { kind: "pine", x: 590, y: 660, scale: 1.1 },
    { kind: "pine", x: 990, y: 680, scale: 1.2 },
    { kind: "oak", x: 330, y: 690, scale: 0.9 },
  ],
  waves: [
    {
      groups: [{ enemy: "goblin", count: 10, intervalMs: 1200, delayMs: 0, pathIndex: 0 }],
    },
    {
      groups: [
        { enemy: "orc", count: 5, intervalMs: 2200, delayMs: 0, pathIndex: 0 },
        { enemy: "goblin", count: 8, intervalMs: 1000, delayMs: 3000, pathIndex: 0 },
      ],
    },
    {
      groups: [
        { enemy: "harpy", count: 8, intervalMs: 1400, delayMs: 0, pathIndex: 0 },
        { enemy: "goblin", count: 10, intervalMs: 900, delayMs: 3000, pathIndex: 0 },
      ],
    },
    {
      groups: [
        { enemy: "shaman", count: 3, intervalMs: 3000, delayMs: 0, pathIndex: 0 },
        { enemy: "orc", count: 6, intervalMs: 2000, delayMs: 2000, pathIndex: 0 },
      ],
    },
    {
      groups: [
        { enemy: "ooze", count: 6, intervalMs: 2600, delayMs: 0, pathIndex: 0 },
        { enemy: "harpy", count: 6, intervalMs: 1400, delayMs: 5000, pathIndex: 0 },
      ],
    },
    {
      groups: [
        { enemy: "ogre", count: 1, intervalMs: 0, delayMs: 0, pathIndex: 0 },
        { enemy: "orc", count: 8, intervalMs: 1600, delayMs: 3000, pathIndex: 0 },
        { enemy: "shaman", count: 3, intervalMs: 3000, delayMs: 6000, pathIndex: 0 },
      ],
    },
    {
      groups: [
        { enemy: "goblin", count: 24, intervalMs: 500, delayMs: 0, pathIndex: 0 },
        { enemy: "harpy", count: 10, intervalMs: 1200, delayMs: 5000, pathIndex: 0 },
      ],
    },
    {
      groups: [
        { enemy: "ooze", count: 8, intervalMs: 2200, delayMs: 0, pathIndex: 0 },
        { enemy: "orc", count: 10, intervalMs: 1400, delayMs: 4000, pathIndex: 0 },
        { enemy: "shaman", count: 4, intervalMs: 2800, delayMs: 8000, pathIndex: 0 },
      ],
    },
    {
      groups: [
        { enemy: "ogre", count: 2, intervalMs: 5000, delayMs: 0, pathIndex: 0 },
        { enemy: "harpy", count: 14, intervalMs: 1000, delayMs: 3000, pathIndex: 0 },
      ],
    },
    {
      groups: [
        { enemy: "orc", count: 14, intervalMs: 1200, delayMs: 0, pathIndex: 0 },
        { enemy: "ooze", count: 6, intervalMs: 2200, delayMs: 6000, pathIndex: 0 },
        { enemy: "shaman", count: 5, intervalMs: 2600, delayMs: 9000, pathIndex: 0 },
      ],
    },
    {
      groups: [
        { enemy: "ogre", count: 3, intervalMs: 4000, delayMs: 0, pathIndex: 0 },
        { enemy: "goblin", count: 24, intervalMs: 450, delayMs: 3000, pathIndex: 0 },
        { enemy: "harpy", count: 12, intervalMs: 1000, delayMs: 9000, pathIndex: 0 },
      ],
    },
    {
      groups: [
        { enemy: "ogre", count: 4, intervalMs: 3500, delayMs: 0, pathIndex: 0 },
        { enemy: "orc", count: 16, intervalMs: 1000, delayMs: 2000, pathIndex: 0 },
        { enemy: "shaman", count: 6, intervalMs: 2400, delayMs: 6000, pathIndex: 0 },
        { enemy: "ooze", count: 8, intervalMs: 2000, delayMs: 10000, pathIndex: 0 },
        { enemy: "harpy", count: 16, intervalMs: 800, delayMs: 14000, pathIndex: 0 },
      ],
    },
  ],
};
