import type { TowerDefinition } from "../types/definitions";

export function describeTowerLevel(definition: TowerDefinition, levelIndex: number): string {
  if (definition.role === "barracks") {
    const level = definition.levels[levelIndex];
    if (!level) {
      return "";
    }
    return `${level.soldierCount} soldats, ${level.soldierHp} PV chacun`;
  }
  const level = definition.levels[levelIndex];
  if (!level) {
    return "";
  }
  const splash = level.splashRadius > 0 ? ", en zone" : "";
  return `Dégâts ${level.damageMin}-${level.damageMax}${splash}, portée ${level.range}`;
}
