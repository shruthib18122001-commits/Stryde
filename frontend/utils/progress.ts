export type Level = {
  id: number;
  name: string;
  xpRequired: number;
  xpToNext: number | null;
};

export const LEVELS: Level[] = [
  { id: 1, name: 'Foundation',        xpRequired: 0,    xpToNext: 800  },
  { id: 2, name: 'Focus Warrior',     xpRequired: 800,  xpToNext: 1600 },
  { id: 3, name: 'Focus Master',      xpRequired: 2400, xpToNext: 2400 },
  { id: 4, name: 'Elite Performer',   xpRequired: 4800, xpToNext: 3200 },
  { id: 5, name: 'Consistency Legend', xpRequired: 8000, xpToNext: null },
];

export function getCurrentLevelIndex(xp: number) {
  let idx = 0;

  for (let i = 0; i < LEVELS.length; i += 1) {
    if (xp >= LEVELS[i].xpRequired) {
      idx = i;
    } else {
      break;
    }
  }

  return idx;
}

export function getCurrentLevel(xp: number) {
  return LEVELS[getCurrentLevelIndex(xp)];
}

export function getLevelProgress(xp: number) {
  const current = getCurrentLevel(xp);
  if (current.xpToNext == null) {
    return 100;
  }
  const progress = ((xp - current.xpRequired) / current.xpToNext) * 100;
  return Math.min(100, Math.max(0, progress));
}

export function computeStreak(xp: number) {
  return Math.max(0, Math.floor(xp / 500));
}

export function getLevelUpTitle(level: Level) {
  return `Level ${level.id} Unlocked!`;
}

export function getLevelUpMessage(level: Level) {
  switch (level.id) {
    case 2:
      return `Focus Warrior unlocked — your daily momentum is building fast.`;
    case 3:
      return `Focus Master achieved! You just moved into the mastery zone.`;
    case 4:
      return `Elite Performer unlocked. Your habits are now powering real progress.`;
    case 5:
      return `Consistency Legend achieved. You're shaping a lasting streak.`;
    default:
      return `${level.name} unlocked — keep the energy rolling!`;
  }
}
