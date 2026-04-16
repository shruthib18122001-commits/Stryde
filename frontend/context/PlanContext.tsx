import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { Task } from './ScheduleContext';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:3000';

interface PlanData {
  morningMessage: string;
  reasoning: string;
  tasks: Task[];
}

interface PlanContextType {
  todaysPlan: Task[];
  moodScore: number | null;
  morningMessage: string;
  planReasoning: string;
  isGenerating: boolean;
  planExistsToday: boolean;        // true if backend already has a plan for today
  isModalDismissed: boolean;
  setModalDismissed: (v: boolean) => void;
  checkTodaysPlan: (userId: string) => Promise<{ exists: boolean; tasks?: Task[] }>;
  generatePlan: (userId: string, moodScore: number, existingTasks?: Task[]) => Promise<PlanData>;
  isCheckingPlan: boolean;
  setTodaysPlan: (tasks: Task[]) => void;
  setMoodScore: (score: number) => void;
}

const PlanContext = createContext<PlanContextType | undefined>(undefined);

export const PlanProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [todaysPlan, setTodaysPlan] = useState<Task[]>([]);
  const [moodScore, setMoodScore] = useState<number | null>(null);
  const [morningMessage, setMorningMessage] = useState('');
  const [planReasoning, setPlanReasoning] = useState('');
  const [planExistsToday, setPlanExistsToday] = useState(false);
  const [isModalDismissed, setModalDismissed] = useState(false);
  const [isCheckingPlan, setIsCheckingPlan] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const { user } = useAuth();

  /** Check if a plan already exists in the DB for today */
  const checkTodaysPlan = useCallback(async (userId: string) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const res = await fetch(`${API_BASE_URL}/api/plans/today?userId=${userId}&date=${today}`);
      const data = await res.json();

      if (data.exists && data.tasks?.length > 0) {
        setPlanExistsToday(true);
        setTodaysPlan(data.tasks);
        setMoodScore(data.mood ?? null);
        setMorningMessage(data.morningMessage ?? '');
        setPlanReasoning(data.reasoning ?? '');
        setIsCheckingPlan(false);
        return { exists: true, tasks: data.tasks };
      }

      setIsCheckingPlan(false);
      return { exists: false };
    } catch (err) {
      console.warn('[PlanContext] checkTodaysPlan error:', err);
      setIsCheckingPlan(false);
      return { exists: false };
    }
  }, []);

  /** Initial check on mount */
  useEffect(() => {
    if (user) {
      checkTodaysPlan(user.id);
    }
  }, [user, checkTodaysPlan]);

  /** Call the AI to generate a day plan */
  const generatePlan = useCallback(async (userId: string, mood: number, existingTasks: Task[] = []): Promise<PlanData> => {
    setIsGenerating(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const res = await fetch(`${API_BASE_URL}/api/ai/plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, moodScore: mood, date: today, existingTasks }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate plan');

      setMorningMessage(data.morningMessage || '');
      setPlanReasoning(data.reasoning || '');
      setTodaysPlan(data.tasks || []);
      setMoodScore(mood);
      setPlanExistsToday(true);

      return {
        morningMessage: data.morningMessage || '',
        reasoning: data.reasoning || '',
        tasks: data.tasks || [],
      };
    } finally {
      setIsGenerating(false);
    }
  }, []);

  return (
    <PlanContext.Provider value={{
      todaysPlan,
      moodScore,
      morningMessage,
      planReasoning,
      isGenerating,
      planExistsToday,
      isModalDismissed,
      isCheckingPlan,
      setModalDismissed,
      checkTodaysPlan,
      generatePlan,
      setTodaysPlan,
      setMoodScore,
    }}>
      {children}
    </PlanContext.Provider>
  );
};

export const usePlan = () => {
  const context = useContext(PlanContext);
  if (!context) throw new Error('usePlan must be used within a PlanProvider');
  return context;
};
