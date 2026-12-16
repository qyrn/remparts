import type { SpellDefinition, SpellId } from "../types/definitions";

export const SPELL_ORDER: readonly SpellId[] = ["fireRain", "callToArms"];

export const SPELLS: Record<SpellId, SpellDefinition> = {
  fireRain: {
    id: "fireRain",
    name: "Pluie de feu",
    description: "Trois boules de feu s'écrasent là où tu cliques",
    cooldownMs: 50000,
    needsPath: false,
  },
  callToArms: {
    id: "callToArms",
    name: "Appel aux armes",
    description: "Deux miliciens viennent tenir le chemin un moment",
    cooldownMs: 15000,
    needsPath: true,
  },
};

export const FIRE_RAIN = {
  meteorCount: 3,
  scatterRadius: 45,
  impactRadius: 55,
  damageMin: 40,
  damageMax: 70,
  fallMs: 650,
  staggerMs: 180,
} as const;

export const CALL_TO_ARMS = {
  soldierCount: 2,
  lifetimeMs: 18000,
  stats: {
    cost: 0,
    range: 0,
    soldierCount: 2,
    soldierHp: 70,
    soldierDamageMin: 3,
    soldierDamageMax: 6,
    soldierAttackIntervalMs: 1000,
    soldierArmor: 0,
    soldierRegenPerSecond: 0,
    soldierLifesteal: 0,
    soldierLook: "militia",
    respawnMs: 0,
  },
} as const;
