import type { LevelDefinition } from "../../types/definitions";

export const RAVEN_WOOD: LevelDefinition = {
  id: "raven-wood",
  name: "Le bois aux Corbeaux",
  description: "Une forêt épaisse où les harpies nichent. Le chemin fait des détours, profites-en",
  mapPosition: { x: 640, y: 300 },
  startGold: 500,
  lives: 20,
  paths: [
    [
      { x: 200, y: -40 },
      { x: 200, y: 150 },
      { x: 320, y: 240 },
      { x: 520, y: 240 },
      { x: 600, y: 160 },
      { x: 780, y: 160 },
      { x: 860, y: 260 },
      { x: 860, y: 420 },
      { x: 740, y: 500 },
      { x: 520, y: 500 },
      { x: 460, y: 600 },
      { x: 620, y: 660 },
      { x: 1000, y: 660 },
      { x: 1100, y: 560 },
      { x: 1320, y: 560 },
    ],
  ],
  waveCallPosition: { x: 100, y: 170 },
  heroSpawn: { x: 400, y: 330 },
  buildSlots: [
    { x: 230, y: 250 },
    { x: 290, y: 140 },
    { x: 420, y: 530 },
    { x: 490, y: 180 },
    { x: 510, y: 680 },
    { x: 560, y: 570 },
    { x: 610, y: 240 },
    { x: 720, y: 440 },
    { x: 750, y: 230 },
    { x: 850, y: 500 },
    { x: 890, y: 190 },
    { x: 940, y: 370 },
    { x: 990, y: 580 },
    { x: 1080, y: 670 },
  ],
  decor: [
    { kind: "bush", x: 1130, y: 90, scale: 1.2 },
    { kind: "pine", x: 600, y: 90, scale: 0.8 },
    { kind: "oak", x: 820, y: 110, scale: 1.1 },
    { kind: "stump", x: 1040, y: 140, scale: 0.9 },
    { kind: "stump", x: 1190, y: 170, scale: 1.2 },
    { kind: "pine", x: 360, y: 200, scale: 1 },
    { kind: "pine", x: 970, y: 240, scale: 1.1 },
    { kind: "oak", x: 1230, y: 290, scale: 1.1 },
    { kind: "bush", x: 800, y: 330, scale: 1.1 },
    { kind: "oak", x: 80, y: 350, scale: 1.2 },
    { kind: "bush", x: 1190, y: 370, scale: 1.1 },
    { kind: "pine", x: 1090, y: 390, scale: 1 },
    { kind: "pine", x: 290, y: 430, scale: 0.8 },
    { kind: "oak", x: 480, y: 460, scale: 1.2 },
    { kind: "stump", x: 120, y: 460, scale: 1.1 },
    { kind: "oak", x: 1100, y: 510, scale: 0.9 },
    { kind: "rock", x: 200, y: 520, scale: 1.2 },
    { kind: "pine", x: 1220, y: 520, scale: 1.1 },
    { kind: "pine", x: 650, y: 570, scale: 1 },
    { kind: "pine", x: 740, y: 570, scale: 1.1 },
    { kind: "oak", x: 830, y: 580, scale: 1.1 },
    { kind: "bush", x: 1150, y: 610, scale: 1.1 },
    { kind: "pine", x: 390, y: 620, scale: 0.8 },
    { kind: "bush", x: 1230, y: 660, scale: 1.2 },
  ],
  waves: [
    {
      groups: [{ enemy: "goblin", count: 8, intervalMs: 1400, delayMs: 0, pathIndex: 0 }],
    },
    {
      groups: [
        { enemy: "goblin", count: 8, intervalMs: 1200, delayMs: 0, pathIndex: 0 },
        { enemy: "harpy", count: 4, intervalMs: 2000, delayMs: 4000, pathIndex: 0 },
      ],
    },
    {
      groups: [
        { enemy: "orc", count: 4, intervalMs: 2400, delayMs: 0, pathIndex: 0 },
        { enemy: "goblin", count: 10, intervalMs: 1000, delayMs: 3000, pathIndex: 0 },
      ],
    },
    {
      groups: [
        { enemy: "harpy", count: 8, intervalMs: 1500, delayMs: 0, pathIndex: 0 },
        { enemy: "shaman", count: 2, intervalMs: 4000, delayMs: 3000, pathIndex: 0 },
      ],
    },
    {
      groups: [
        { enemy: "ooze", count: 4, intervalMs: 3000, delayMs: 0, pathIndex: 0 },
        { enemy: "goblin", count: 12, intervalMs: 800, delayMs: 4000, pathIndex: 0 },
      ],
    },
    {
      groups: [
        { enemy: "orc", count: 8, intervalMs: 1800, delayMs: 0, pathIndex: 0 },
        { enemy: "shaman", count: 3, intervalMs: 3600, delayMs: 2000, pathIndex: 0 },
        { enemy: "harpy", count: 6, intervalMs: 1500, delayMs: 6000, pathIndex: 0 },
      ],
    },
    {
      groups: [
        { enemy: "ogre", count: 1, intervalMs: 0, delayMs: 0, pathIndex: 0 },
        { enemy: "goblin", count: 16, intervalMs: 700, delayMs: 3000, pathIndex: 0 },
        { enemy: "orc", count: 4, intervalMs: 2000, delayMs: 8000, pathIndex: 0 },
      ],
    },
    {
      groups: [
        { enemy: "harpy", count: 12, intervalMs: 1100, delayMs: 0, pathIndex: 0 },
        { enemy: "ooze", count: 5, intervalMs: 2800, delayMs: 4000, pathIndex: 0 },
      ],
    },
    {
      groups: [
        { enemy: "orc", count: 10, intervalMs: 1500, delayMs: 0, pathIndex: 0 },
        { enemy: "shaman", count: 4, intervalMs: 3000, delayMs: 3000, pathIndex: 0 },
        { enemy: "ogre", count: 1, intervalMs: 0, delayMs: 12000, pathIndex: 0 },
      ],
    },
    {
      groups: [
        { enemy: "ogre", count: 2, intervalMs: 6000, delayMs: 0, pathIndex: 0 },
        { enemy: "goblin", count: 20, intervalMs: 550, delayMs: 4000, pathIndex: 0 },
        { enemy: "harpy", count: 10, intervalMs: 1100, delayMs: 8000, pathIndex: 0 },
        { enemy: "ooze", count: 6, intervalMs: 2400, delayMs: 12000, pathIndex: 0 },
      ],
    },
  ],
};
