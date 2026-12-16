import type { LevelDefinition } from "../../types/definitions";

export const MEADOW_PASS: LevelDefinition = {
  id: "meadow-pass",
  name: "Le col des Prés",
  startGold: 420,
  lives: 20,
  paths: [
    [
      { x: -40, y: 170 },
      { x: 220, y: 170 },
      { x: 300, y: 230 },
      { x: 330, y: 360 },
      { x: 420, y: 450 },
      { x: 600, y: 470 },
      { x: 700, y: 400 },
      { x: 720, y: 260 },
      { x: 800, y: 170 },
      { x: 960, y: 170 },
      { x: 1040, y: 240 },
      { x: 1060, y: 420 },
      { x: 1000, y: 540 },
      { x: 1060, y: 630 },
      { x: 1320, y: 630 },
    ],
  ],
  waveCallPosition: { x: 40, y: 262 },
  buildSlots: [
    { x: 160, y: 250 },
    { x: 240, y: 90 },
    { x: 410, y: 300 },
    { x: 240, y: 380 },
    { x: 510, y: 375 },
    { x: 500, y: 560 },
    { x: 620, y: 300 },
    { x: 800, y: 290 },
    { x: 880, y: 90 },
    { x: 930, y: 270 },
    { x: 1150, y: 330 },
    { x: 930, y: 450 },
    { x: 1160, y: 540 },
  ],
  decor: [
    { kind: "oak", x: 450, y: 125, scale: 1.1 },
    { kind: "bush", x: 320, y: 120, scale: 1 },
    { kind: "pine", x: 560, y: 90, scale: 1.2 },
    { kind: "pine", x: 610, y: 130, scale: 0.9 },
    { kind: "rock", x: 670, y: 90, scale: 1 },
    { kind: "oak", x: 1120, y: 80, scale: 1.1 },
    { kind: "pine", x: 1210, y: 120, scale: 1 },
    { kind: "pine", x: 1240, y: 220, scale: 1.2 },
    { kind: "stump", x: 1210, y: 430, scale: 1 },
    { kind: "bush", x: 1230, y: 470, scale: 0.9 },
    { kind: "pine", x: 60, y: 420, scale: 1.2 },
    { kind: "oak", x: 110, y: 560, scale: 1.3 },
    { kind: "pine", x: 60, y: 660, scale: 1 },
    { kind: "rock", x: 260, y: 620, scale: 1.2 },
    { kind: "bush", x: 330, y: 660, scale: 1 },
    { kind: "pine", x: 700, y: 640, scale: 1.1 },
    { kind: "oak", x: 790, y: 590, scale: 1 },
    { kind: "rock", x: 820, y: 470, scale: 0.8 },
    { kind: "bush", x: 560, y: 220, scale: 0.8 },
    { kind: "stump", x: 450, y: 190, scale: 0.9 },
    { kind: "rock", x: 1000, y: 360, scale: 0.7 },
  ],
  waves: [
    {
      groups: [{ enemy: "goblin", count: 5, intervalMs: 1800, delayMs: 0, pathIndex: 0 }],
    },
    {
      groups: [{ enemy: "goblin", count: 8, intervalMs: 1400, delayMs: 0, pathIndex: 0 }],
    },
    {
      groups: [
        { enemy: "goblin", count: 8, intervalMs: 1215, delayMs: 0, pathIndex: 0 },
        { enemy: "orc", count: 3, intervalMs: 2700, delayMs: 5000, pathIndex: 0 },
      ],
    },
    {
      groups: [
        { enemy: "harpy", count: 6, intervalMs: 1890, delayMs: 0, pathIndex: 0 },
        { enemy: "goblin", count: 10, intervalMs: 945, delayMs: 3000, pathIndex: 0 },
      ],
    },
    {
      groups: [
        { enemy: "orc", count: 6, intervalMs: 2160, delayMs: 0, pathIndex: 0 },
        { enemy: "shaman", count: 2, intervalMs: 4050, delayMs: 2000, pathIndex: 0 },
        { enemy: "goblin", count: 12, intervalMs: 810, delayMs: 4000, pathIndex: 0 },
      ],
    },
    {
      groups: [
        { enemy: "ooze", count: 4, intervalMs: 3375, delayMs: 0, pathIndex: 0 },
        { enemy: "harpy", count: 6, intervalMs: 1620, delayMs: 3000, pathIndex: 0 },
        { enemy: "goblin", count: 10, intervalMs: 810, delayMs: 6000, pathIndex: 0 },
      ],
    },
    {
      groups: [
        { enemy: "orc", count: 8, intervalMs: 1755, delayMs: 0, pathIndex: 0 },
        { enemy: "shaman", count: 3, intervalMs: 4050, delayMs: 2000, pathIndex: 0 },
        { enemy: "ooze", count: 4, intervalMs: 3375, delayMs: 5000, pathIndex: 0 },
        { enemy: "harpy", count: 8, intervalMs: 1350, delayMs: 8000, pathIndex: 0 },
      ],
    },
    {
      groups: [
        { enemy: "orc", count: 6, intervalMs: 1620, delayMs: 0, pathIndex: 0 },
        { enemy: "ogre", count: 1, intervalMs: 0, delayMs: 6000, pathIndex: 0 },
        { enemy: "goblin", count: 20, intervalMs: 607, delayMs: 8000, pathIndex: 0 },
        { enemy: "harpy", count: 10, intervalMs: 1215, delayMs: 10000, pathIndex: 0 },
        { enemy: "shaman", count: 3, intervalMs: 3375, delayMs: 12000, pathIndex: 0 },
        { enemy: "ooze", count: 6, intervalMs: 2700, delayMs: 14000, pathIndex: 0 },
        { enemy: "ogre", count: 1, intervalMs: 0, delayMs: 18000, pathIndex: 0 },
      ],
    },
  ],
};
