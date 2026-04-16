import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { useNotifications } from './NotificationContext';
import { calculateDayProgressPercent, CompletionHistory, getLocalDateKey } from '@/utils/daily-progress';
import { computeStreak, getCurrentLevelIndex, getTaskXp, LEVELS, getLevelUpTitle, getLevelUpMessage } from '@/utils/progress';

export type Priority = 'P1' | 'P2' | 'P3';
export type TaskType = 'non-negotiable' | 'bonus';

export interface Task {
  id: string;
  text: string;
  priority: Priority;
  type: TaskType;
  completed: boolean;
  xp: number;
  timeSlot?: string;
  notificationId?: string;
  category?: 'habit' | 'task';
}

interface ScheduleContextType {
  tasks: Task[];
  habitCompletion: Record<string, boolean>;
  dailyCompletionHistory: CompletionHistory;
  addNonNegotiable: (text: string, priority: Priority, timeSlot?: string) => void;
  addBonus: (text: string, priority: Priority, timeSlot?: string) => void;
  toggleHabit: (id: string) => void;
  toggleTask: (id: string) => void;
  setTasks: (tasks: Task[]) => void;
  mergeTasks: (newTasks: Task[]) => void;
  optimizePlan: () => Promise<string>;
}

const ScheduleContext = createContext<ScheduleContextType | undefined>(undefined);
const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:3000';

export const ScheduleProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [tasks, setTasksState] = useState<Task[]>([]);
  const [habitCompletion, setHabitCompletion] = useState<Record<string, boolean>>({});
  const [dailyCompletionHistory, setDailyCompletionHistory] = useState<CompletionHistory>({});
  const { user, updateProgress } = useAuth();
  const { schedulePreTaskReminder, sendImmediateNotification, triggerInAppAlert } = useNotifications();
  const activeHabits = user?.habits ?? [];

  const persistDailyProgress = async (nextTasks: Task[], nextHabitCompletion: Record<string, boolean>) => {
    if (!user?.id) {
      return;
    }

    const dateKey = getLocalDateKey();
    const percent = calculateDayProgressPercent(activeHabits, nextHabitCompletion, nextTasks);
    const completedItems =
      activeHabits.filter((id) => nextHabitCompletion[id]).length +
      nextTasks.filter((task) => task.completed).length;
    const totalItems = activeHabits.length + nextTasks.length;

    setDailyCompletionHistory((prev) => ({
      ...prev,
      [dateKey]: percent,
    }));

    try {
      await fetch(`${API_BASE_URL}/api/auth/daily-progress`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: user.id,
          date: dateKey,
          percent,
          completedItems,
          totalItems,
        }),
      });
    } catch (error) {
      console.error('Failed to save daily progress:', error);
    }
  };

  useEffect(() => {
    if (!user?.id) {
      setTasksState([]);
      setHabitCompletion({});
      setDailyCompletionHistory({});
      return;
    }

    const loadMonthProgress = async () => {
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth() + 1;

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/auth/daily-progress/${user.id}?year=${year}&month=${month}`,
        );
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to load daily progress');
        }

        setDailyCompletionHistory(data.history || {});
      } catch (error) {
        console.error('Failed to load daily progress:', error);
        setDailyCompletionHistory({});
      }
    };

    setHabitCompletion({});
    void loadMonthProgress();
  }, [user?.id]);

  /** Unified sync helper */
  const syncWithBackend = useCallback(async (currentTasks: Task[]) => {
    if (!user) return;
    try {
      await fetch(`${API_BASE_URL}/api/plans/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, tasks: currentTasks }),
      });
    } catch (err) {
      console.warn('[ScheduleContext] Sync failed:', err);
    }
  }, [user]);

  /** Auto-restore on login/mount */
  useEffect(() => {
    if (user) {
      const today = new Date().toISOString().split('T')[0];
      fetch(`${API_BASE_URL}/api/plans/today?userId=${user.id}&date=${today}`)
        .then(res => res.json())
        .then(data => {
          if (data.exists && data.tasks) {
            setTasksState(data.tasks);
          }
        })
        .catch(err => console.warn('[ScheduleContext] Restore failed:', err));
    } else {
      setTasksState([]); // Clear on logout
    }
  }, [user]);

  const addNonNegotiable = async (text: string, priority: Priority, timeSlot?: string) => {
    let reminderId = null;
    if (timeSlot) {
      reminderId = await schedulePreTaskReminder(text, timeSlot);
      triggerInAppAlert(
        "You're building something remarkable", 
        `${text} — Scheduled for ${timeSlot}`, 
        'info',
        {
          isInteractive: true,
          primaryAction: { label: 'Done', onPress: () => console.log('Done pressed') },
          secondaryAction: { label: 'Remind Later', onPress: () => console.log('Remind Later pressed') }
        }
      );
    } else {
      triggerInAppAlert(
        "You're building something remarkable", 
        `${text} — 1 hour of creation.`, 
        'info',
        {
          isInteractive: true,
          primaryAction: { label: 'Done', onPress: () => console.log('Done pressed') },
          secondaryAction: { label: 'Remind Later', onPress: () => console.log('Remind Later pressed') }
        }
      );
    }

    const newTask: Task = {
      id: 'nn_' + Date.now(),
      text,
      priority,
      type: 'non-negotiable',
      completed: false,
      xp: getTaskXp('non-negotiable', priority),
      timeSlot,
      notificationId: reminderId || undefined,
      category: 'task',
    };
    setTasksState((prev) => {
      const nextTasks = [...prev, newTask];
      void persistDailyProgress(nextTasks, habitCompletion);
      return nextTasks;
    setTasksState(prev => {
      const next = [...prev, newTask];
      syncWithBackend(next);
      return next;
    });
  };

  const addBonus = async (text: string, priority: Priority, timeSlot?: string) => {
    let reminderId = null;
    if (timeSlot) {
      reminderId = await schedulePreTaskReminder(text, timeSlot);
      triggerInAppAlert('Bonus Scheduled ⏰', `Start doing this task around ${timeSlot}`, 'info');
    } else {
      triggerInAppAlert('Bonus Added ✅', `Don't forget to complete: ${text}`, 'info');
    }

    const newTask: Task = {
      id: 'b_' + Date.now(),
      text,
      priority,
      type: 'bonus',
      completed: false,
      xp: getTaskXp('bonus', priority),
      timeSlot,
      notificationId: reminderId || undefined,
      category: 'task',
    };
    setTasksState((prev) => {
      const nextTasks = [...prev, newTask];
      void persistDailyProgress(nextTasks, habitCompletion);
      return nextTasks;
    });
  };

  const toggleHabit = (id: string) => {
    setHabitCompletion((prev) => {
      const nextCompletion = {
        ...prev,
        [id]: !prev[id],
      };

      void persistDailyProgress(tasks, nextCompletion);
      return nextCompletion;
    setTasksState(prev => {
      const next = [...prev, newTask];
      syncWithBackend(next);
      return next;
    });
  };

  const toggleTask = (id: string) => {
    setTasksState(prev => {
      let toggledText = '';
      let isNowCompleted = false;
      let xpDelta = 0;

      const newTasks = prev.map(task => {
        if (task.id === id) {
          toggledText = task.text;
          const updatedCompleted = !task.completed;
          isNowCompleted = updatedCompleted;
          xpDelta = updatedCompleted ? task.xp : -task.xp;
          return { ...task, completed: updatedCompleted };
        }
        return task;
      });

      // Persist change
      syncWithBackend(newTasks);

      if (xpDelta !== 0 && user) {
        const oldLevelIndex = getCurrentLevelIndex(user.xp ?? 0);
        const newXp = Math.max(0, (user.xp ?? 0) + xpDelta);
        const newStreak = computeStreak(newXp);
        const newLevelIndex = getCurrentLevelIndex(newXp);
        const leveledUp = newLevelIndex > oldLevelIndex;

        updateProgress(newXp, newStreak);

        if (leveledUp) {
          const newLevel = LEVELS[newLevelIndex];
          const title = getLevelUpTitle(newLevel);
          const message = getLevelUpMessage(newLevel);

          triggerInAppAlert(title, message, 'success');
          sendImmediateNotification(title, message);
        }

        fetch(`${API_BASE_URL}/api/auth/progress`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: user.id, xp: newXp, streak: newStreak }),
        }).catch((error) => console.error('Failed to save progress:', error));
      }

      void persistDailyProgress(newTasks, habitCompletion);

      if (isNowCompleted) {
        triggerInAppAlert('Hurray you completed this task...', `proceed to next one: ${toggledText}`, 'success');
        sendImmediateNotification(
          "Hurray! 🚀", 
          `You completed this task: ${toggledText}... proceed to next one...`
        );
      }

      return newTasks;
    });
  };

  const setTasks = (newTasks: Task[]) => {
    setTasksState(newTasks);
    void persistDailyProgress(newTasks, habitCompletion);
    syncWithBackend(newTasks);
  };

  const mergeTasks = (incomingTasks: Task[]) => {
    setTasksState(prev => {
      // 1. Map existing manual tasks by text for easy lookup
      const existingManual = prev.filter(t => !t.id?.startsWith('ai_'));
      const existingMap = new Map(existingManual.map(t => [t.text.toLowerCase().trim(), t]));

      // 2. Identify the AI's proposed versions of tasks
      // The backend now forces manual tasks into incomingTasks, so we trust it
      const finalTasks: Task[] = [];
      const handledTexts = new Set<string>();

      incomingTasks.forEach(incoming => {
        const lowerText = incoming.text.toLowerCase().trim();
        const existingDefault = existingMap.get(lowerText);

        if (existingDefault) {
          // If the AI echoed an existing task, merge them:
          // Keep the AI's timing/metadata but preserve the user's completion status & id
          finalTasks.push({
            ...incoming,
            id: existingDefault.id, // Keep original nn_ or b_ id
            completed: existingDefault.completed, // Keep completion status
          });
        } else {
          // It's a brand new AI suggestion
          finalTasks.push(incoming);
        }
        handledTexts.add(lowerText);
      });

      // 3. IMPORTANT: Re-inject any manual tasks that the AI RARELY might have missed
      // (Safety net for the backend safety net)
      existingManual.forEach(em => {
        if (!handledTexts.has(em.text.toLowerCase().trim())) {
          finalTasks.push(em);
        }
      });

      syncWithBackend(finalTasks);
      return finalTasks;
    });
  };

  const optimizePlan = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/scheduler/optimize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          tasks,
          userId: 'test_user_123' // In a real app, get this from AuthContext
        }),
      });
      const data = await response.json();
      return data.advice || "Plan optimized! Keep going.";
    } catch (error) {
      console.error('Optimization error:', error);
      return "I'm having trouble connecting to my strategic brain right now. Your current plan looks solid though!";
    }
  };

  return (
    <ScheduleContext.Provider
      value={{
        tasks,
        habitCompletion,
        dailyCompletionHistory,
        addNonNegotiable,
        addBonus,
        toggleHabit,
        toggleTask,
        setTasks,
        optimizePlan,
      }}
    >
    <ScheduleContext.Provider value={{ tasks, addNonNegotiable, addBonus, toggleTask, setTasks, mergeTasks, optimizePlan }}>
      {children}
    </ScheduleContext.Provider>
  );
};

export const useSchedule = () => {
  const context = useContext(ScheduleContext);
  if (context === undefined) {
    throw new Error('useSchedule must be used within a ScheduleProvider');
  }
  return context;
};
