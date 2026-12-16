import type {
  DecorKind,
  EnemyKind,
  ProjectileKind,
  SoldierLook,
  SpellId,
  TowerKind,
} from "../types/definitions";

export const TEXTURE_KEYS = {
  terrain: (levelId: string) => `terrain-${levelId}`,
  tower: (kind: TowerKind, levelIndex: number) => `tower-${kind}-${levelIndex}`,
  enemyFrame: (kind: EnemyKind, frame: number) => `enemy-${kind}-${frame}`,
  enemyWalk: (kind: EnemyKind) => `enemy-${kind}-walk`,
  soldierFrame: (look: SoldierLook, frame: number) => `soldier-${look}-${frame}`,
  soldierWalk: (look: SoldierLook) => `soldier-${look}-walk`,
  towerSpecialization: (specializationId: string) => `tower-spec-${specializationId}`,
  meteor: "meteor",
  spellIcon: (spell: SpellId) => `spell-${spell}`,
  projectile: (kind: ProjectileKind) => `projectile-${kind}`,
  decor: (kind: DecorKind) => `decor-${kind}`,
  buildSlot: "build-slot",
  rallyFlag: "rally-flag",
  coin: "icon-coin",
  heart: "icon-heart",
  skull: "icon-skull",
  upgrade: "icon-upgrade",
  sell: "icon-sell",
  waveBanner: "wave-banner",
  soundOn: "icon-sound-on",
  soundOff: "icon-sound-off",
} as const;

export const SPRITE_ORIGIN = {
  tower: { x: 0.5, y: 128 / 140 },
  enemy: { x: 0.5, y: 0.9 },
  decor: { x: 0.5, y: 0.92 },
} as const;
