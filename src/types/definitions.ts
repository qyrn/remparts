export type DamageType = "physical" | "magic";

export type TowerKind = "archer" | "mage" | "cannon" | "barracks";

export type ProjectileKind = "arrow" | "bolt" | "shell";

export type EnemyKind = "goblin" | "orc" | "ogre";

export interface Point {
  x: number;
  y: number;
}

export interface AttackTowerLevel {
  cost: number;
  range: number;
  damageMin: number;
  damageMax: number;
  fireIntervalMs: number;
  splashRadius: number;
}

export interface BarracksTowerLevel {
  cost: number;
  range: number;
  soldierCount: number;
  soldierHp: number;
  soldierDamageMin: number;
  soldierDamageMax: number;
  soldierAttackIntervalMs: number;
  soldierArmor: number;
  respawnMs: number;
}

interface TowerDefinitionBase {
  kind: TowerKind;
  name: string;
  description: string;
}

export interface AttackTowerDefinition extends TowerDefinitionBase {
  role: "attack";
  damageType: DamageType;
  projectile: ProjectileKind;
  levels: readonly AttackTowerLevel[];
}

export interface BarracksTowerDefinition extends TowerDefinitionBase {
  role: "barracks";
  levels: readonly BarracksTowerLevel[];
}

export type TowerDefinition = AttackTowerDefinition | BarracksTowerDefinition;

export interface EnemyDefinition {
  kind: EnemyKind;
  name: string;
  hp: number;
  speed: number;
  armor: number;
  magicResist: number;
  bounty: number;
  livesCost: number;
  meleeDamageMin: number;
  meleeDamageMax: number;
  meleeIntervalMs: number;
  bodyRadius: number;
}

export interface SpawnGroup {
  enemy: EnemyKind;
  count: number;
  intervalMs: number;
  delayMs: number;
  pathIndex: number;
}

export interface WaveDefinition {
  groups: readonly SpawnGroup[];
}

export type DecorKind = "pine" | "oak" | "rock" | "bush" | "stump";

export interface DecorItem {
  kind: DecorKind;
  x: number;
  y: number;
  scale: number;
}

export interface LevelDefinition {
  id: string;
  name: string;
  startGold: number;
  lives: number;
  paths: readonly (readonly Point[])[];
  waveCallPosition: Point;
  buildSlots: readonly Point[];
  decor: readonly DecorItem[];
  waves: readonly WaveDefinition[];
}
