import { HERO_ORDER } from "../config/heroes";
import { LEVELS } from "../config/levels";
import type { HeroId } from "../types/definitions";

const STORAGE_KEY = "remparts-progress";
const MAX_STARS = 3;

interface SavedProgress {
  starsByLevel: Record<string, number>;
  lastHeroId: HeroId;
}

function isHeroId(value: unknown): value is HeroId {
  return typeof value === "string" && HERO_ORDER.some((heroId) => heroId === value);
}

function sanitizeStars(raw: unknown): Record<string, number> {
  const stars: Record<string, number> = {};
  if (typeof raw !== "object" || raw === null) {
    return stars;
  }
  for (const level of LEVELS) {
    const value: unknown = Reflect.get(raw, level.id);
    if (typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= MAX_STARS) {
      stars[level.id] = value;
    }
  }
  return stars;
}

function readProgress(): SavedProgress {
  const fallback: SavedProgress = { starsByLevel: {}, lastHeroId: HERO_ORDER[0] ?? "aldric" };
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (typeof parsed !== "object" || parsed === null) {
      return fallback;
    }
    const lastHeroId: unknown = Reflect.get(parsed, "lastHeroId");
    return {
      starsByLevel: sanitizeStars(Reflect.get(parsed, "starsByLevel")),
      lastHeroId: isHeroId(lastHeroId) ? lastHeroId : fallback.lastHeroId,
    };
  } catch {
    return fallback;
  }
}

class ProgressStore {
  private progress = readProgress();

  starsFor(levelId: string): number {
    return this.progress.starsByLevel[levelId] ?? 0;
  }

  isUnlocked(levelIndex: number): boolean {
    const previous = LEVELS[levelIndex - 1];
    return levelIndex === 0 || (previous !== undefined && this.starsFor(previous.id) > 0);
  }

  get totalStars(): number {
    return LEVELS.reduce((total, level) => total + this.starsFor(level.id), 0);
  }

  get lastHeroId(): HeroId {
    return this.progress.lastHeroId;
  }

  recordVictory(levelId: string, stars: number) {
    this.progress.starsByLevel[levelId] = Math.max(this.starsFor(levelId), stars);
    this.save();
  }

  rememberHero(heroId: HeroId) {
    this.progress.lastHeroId = heroId;
    this.save();
  }

  private save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
    } catch {
      return;
    }
  }
}

export const progressStore = new ProgressStore();
