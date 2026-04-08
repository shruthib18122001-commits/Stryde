import React, { createContext, useContext, useState, ReactNode } from 'react';
import { useNotifications } from './NotificationContext';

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
}

interface ScheduleContextType {
  tasks: Task[];
  addNonNegotiable: (text: string, priority: Priority, timeSlot?: string) => void;
  addBonus: (text: string, priority: Priority, timeSlot?: string) => void;
  toggleTask: (id: string) => void;
  setTasks: (tasks: Task[]) => void;
  optimizePlan: () => Promise<string>;
}

const ScheduleContext = createContext<ScheduleContextType | undefined>(undefined);
const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:3000';

export const ScheduleProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [tasks, setTasksState] = useState<Task[]>([]);
  const { schedulePreTaskReminder, sendImmediateNotification, triggerInAppAlert } = useNotifications();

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
      xp: priority === 'P1' ? 300 : priority === 'P2' ? 200 : 100,
      timeSlot,
      notificationId: reminderId || undefined,
    };
    setTasksState(prev => [...prev, newTask]);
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
      xp: priority === 'P1' ? 150 : priority === 'P2' ? 100 : 50,
      timeSlot,
      notificationId: reminderId || undefined,
    };
    setTasksState(prev => [...prev, newTask]);
  };

  const toggleTask = (id: string) => {
    setTasksState(prev => {
      let toggledText = '';
      let isNowCompleted = false;
      
      const newTasks = prev.map(task => {
        if (task.id === id) {
          toggledText = task.text;
          isNowCompleted = !task.completed;
          return { ...task, completed: !task.completed };
        }
        return task;
      });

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
    <ScheduleContext.Provider value={{ tasks, addNonNegotiable, addBonus, toggleTask, setTasks, optimizePlan }}>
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
