export type Priority = 'P1' | 'P2' | 'P3';
export type TaskType = 'non-negotiable' | 'bonus';

const TASK_XP_BY_TYPE: Record<TaskType, Record<Priority, number>> = {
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

export const CONTINUOUS_TASK_XP = 20;

export function getSuggestedTaskXp(type: TaskType, priority: Priority) {
  return TASK_XP_BY_TYPE[type][priority];
}
