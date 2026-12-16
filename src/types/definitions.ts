export type DamageType = "physical" | "magic";

export type TowerKind = "archer" | "mage" | "cannon" | "barracks";

export type ProjectileKind = "arrow" | "bolt" | "shell";

export type EnemyKind = "goblin" | "orc" | "ogre" | "harpy" | "shaman" | "ooze" | "oozeling";

export type SoldierLook = "footman" | "militia" | "paladin" | "berserker";

export type SpellId = "fireRain" | "callToArms";

export type HeroId = "aldric" | "korga" | "sylene";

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
  soldierRegenPerSecond: number;
  soldierLifesteal: number;
  soldierLook: SoldierLook;
  respawnMs: number;
}

export type OnHitEffect =
  | { kind: "slow"; ratio: number; durationMs: number }
  | { kind: "chain"; jumps: number; jumpRange: number; damageRatio: number };

export type TowerAbility =
  | { kind: "volley"; cooldownMs: number; arrowCount: number }
  | { kind: "heavyShot"; cooldownMs: number; damageMin: number; damageMax: number };

export interface AttackSpecialization {
  id: string;
  name: string;
  description: string;
  level: AttackTowerLevel;
  canHitFlying: boolean;
  onHit: OnHitEffect | null;
  ability: TowerAbility | null;
}

export interface BarracksSpecialization {
  id: string;
  name: string;
  description: string;
  level: BarracksTowerLevel;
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
  canHitFlying: boolean;
  levels: readonly AttackTowerLevel[];
  specializations: readonly AttackSpecialization[];
}

export interface BarracksTowerDefinition extends TowerDefinitionBase {
  role: "barracks";
  levels: readonly BarracksTowerLevel[];
  specializations: readonly BarracksSpecialization[];
}

export type TowerSpecialization = AttackSpecialization | BarracksSpecialization;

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
  isFlying: boolean;
  healAura: { radius: number; amount: number; intervalMs: number } | null;
  splitsInto: { enemy: EnemyKind; count: number } | null;
}

export interface SpellDefinition {
  id: SpellId;
  name: string;
  description: string;
  cooldownMs: number;
  needsPath: boolean;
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
  description: string;
  mapPosition: Point;
  startGold: number;
  lives: number;
  paths: readonly (readonly Point[])[];
  waveCallPosition: Point;
  heroSpawn: Point;
  buildSlots: readonly Point[];
  decor: readonly DecorItem[];
  waves: readonly WaveDefinition[];
}

export type HeroAbility =
  | { kind: "holyLight"; cooldownMs: number; radius: number; heal: number; damage: number }
  | { kind: "warStomp"; cooldownMs: number; radius: number; damage: number; stunMs: number }
  | {
      kind: "frostNova";
      cooldownMs: number;
      radius: number;
      damage: number;
      slowRatio: number;
      slowMs: number;
    };

export interface HeroDefinition {
  id: HeroId;
  name: string;
  title: string;
  description: string;
  abilityName: string;
  attackStyle: "melee" | "ranged";
  hp: number;
  armor: number;
  damageMin: number;
  damageMax: number;
  damageType: DamageType;
  attackIntervalMs: number;
  attackRange: number;
  speed: number;
  regenPerSecond: number;
  respawnMs: number;
  hpPerLevel: number;
  damagePerLevel: number;
  ability: HeroAbility;
}
