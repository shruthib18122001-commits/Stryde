import React, { createContext, useContext, useState, ReactNode } from 'react';
import { useNotifications } from './NotificationContext';
import { triggerCelebration, triggerAlert } from '@/components/CelebrationOverlay';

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

export const ScheduleProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [tasks, setTasksState] = useState<Task[]>([]);
  const { schedulePreTaskReminder, sendImmediateNotification } = useNotifications();

  const addNonNegotiable = async (text: string, priority: Priority, timeSlot?: string) => {
    let reminderId = null;
    if (timeSlot) {
      reminderId = await schedulePreTaskReminder(text, timeSlot);
      triggerAlert('Quest Scheduled ⏰', `Start doing this task around ${timeSlot}`, 'info');
    } else {
      triggerAlert('Quest Added ✅', `Don't forget to complete: ${text}`, 'info');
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
      triggerAlert('Bonus Scheduled ⏰', `Start doing this task around ${timeSlot}`, 'info');
    } else {
      triggerAlert('Bonus Added ✅', `Don't forget to complete: ${text}`, 'info');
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
        triggerCelebration(toggledText);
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
      const response = await fetch('http://localhost:3000/api/scheduler/optimize', {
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
