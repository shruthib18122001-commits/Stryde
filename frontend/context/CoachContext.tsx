import React, { createContext, useContext, useState, ReactNode } from 'react';

interface CoachContextType {
  isChatOpen: boolean;
  setIsChatOpen: (open: boolean) => void;
  optimizationContext: any | null;
  triggerOptimization: (tasks: any[]) => void;
  clearOptimizationContext: () => void;
}

const CoachContext = createContext<CoachContextType | undefined>(undefined);

export const CoachProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [optimizationContext, setOptimizationContext] = useState<any | null>(null);

  const triggerOptimization = (tasks: any[]) => {
    setOptimizationContext(tasks);
    setIsChatOpen(true);
  };

  const clearOptimizationContext = () => {
    setOptimizationContext(null);
  };

  return (
    <CoachContext.Provider value={{ 
      isChatOpen, 
      setIsChatOpen, 
      optimizationContext, 
      triggerOptimization,
      clearOptimizationContext
    }}>
      {children}
    </CoachContext.Provider>
  );
};

export const useCoach = () => {
  const context = useContext(CoachContext);
  if (context === undefined) {
    throw new Error('useCoach must be used within a CoachProvider');
  }
  return context;
};
