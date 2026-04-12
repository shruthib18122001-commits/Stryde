export type CompletionHistory = Record<string, number>;

type CompletionTask = {
  completed: boolean;
};

export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function calculateCompletionPercent(completedItems: number, totalItems: number) {
  if (totalItems <= 0) {
    return 0;
  }

  return Math.round((completedItems / totalItems) * 100);
}

export function calculateDayProgressPercent(
  habitIds: string[],
  habitCompletion: Record<string, boolean>,
  tasks: CompletionTask[],
) {
  const completedHabits = habitIds.filter((id) => habitCompletion[id]).length;
  const completedTasks = tasks.filter((task) => task.completed).length;

  return calculateCompletionPercent(
    completedHabits + completedTasks,
    habitIds.length + tasks.length,
  );
}

export function getMonthCompletionPercents(
  year: number,
  month: number,
  history: CompletionHistory,
) {
  const daysInMonth = new Date(year, month, 0).getDate();

  return Array.from({ length: daysInMonth }, (_, index) => {
    const dateKey = `${year}-${`${month}`.padStart(2, '0')}-${`${index + 1}`.padStart(2, '0')}`;
    return history[dateKey] ?? 0;
  });
}

export function getRecentCompletionTrail(
  history: CompletionHistory,
  days: number,
  fromDate = new Date(),
) {
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(fromDate);
    date.setDate(fromDate.getDate() - (days - index - 1));

    const dateKey = getLocalDateKey(date);
    return {
      dateKey,
      dayLabel: date.toLocaleDateString('en-US', { weekday: 'short' }),
      percent: history[dateKey] ?? 0,
    };
  });
}
