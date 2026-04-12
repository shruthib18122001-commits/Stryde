export type Level = {
  id: number;
  name: string;
  xpRequired: number;
  xpToNext: number | null;
};

export type RewardPriority = 'P1' | 'P2' | 'P3';
export type RewardTaskType = 'non-negotiable' | 'bonus';

export const BASELINE_HABIT_XP = 60;
export const CONTINUOUS_HABIT_XP = 20;

const TASK_XP_BY_TYPE: Record<RewardTaskType, Record<RewardPriority, number>> = {
  'non-negotiable': {
    P1: 140,
    P2: 90,
    P3: 50,
  },
  bonus: {
    P1: 70,
    P2: 45,
    P3: 25,
  },
};

export const LEVELS: Level[] = [
  { id: 1, name: 'Foundation',         xpRequired: 0,     xpToNext: 1200 },
  { id: 2, name: 'Focus Warrior',      xpRequired: 1200,  xpToNext: 2400 },
  { id: 3, name: 'Focus Master',       xpRequired: 3600,  xpToNext: 4000 },
  { id: 4, name: 'Elite Performer',    xpRequired: 7600,  xpToNext: 6400 },
  { id: 5, name: 'Consistency Legend', xpRequired: 14000, xpToNext: null },
];

export function getTaskXp(type: RewardTaskType, priority: RewardPriority) {
  return TASK_XP_BY_TYPE[type][priority];
}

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
