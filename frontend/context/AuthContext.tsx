import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
  id: string;
  name: string;
  email: string;
  goal?: string;
  productive_times?: string[];
  habits?: string[];
  gender?: 'male' | 'female' | 'prefer_not_to_say';
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<void>;
  signup: (userData: Partial<User> & { password?: string }) => Promise<void>;
  saveOnboarding: (data: { goal: string, productive_times: string[], habits: string[] }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Mock checking for existing session
  useEffect(() => {
    const checkSession = async () => {
      // Simulate network delay
      await new Promise((resolve) => setTimeout(resolve, 500));
      // Start unauthenticated
      setUser(null); 
      setIsLoading(false);
    };
    checkSession();
  }, []);

  // Note: If you test on a physical device with Expo Go, 
  // you must change 'localhost' to your computer's local IP address (e.g. 192.168.X.X)
  const API_URL = 'https://d2c5952178c347.lhr.life/api/auth';

  const login = async (email: string, password?: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const data = await response.json();
      if (response.ok) {
        // Delay navigation so success toast can render in UI
        setTimeout(() => {
          setUser({ 
            id: data.user.id, 
            name: data.user.name, 
            email: data.user.email,
            goal: data.user.goal,
            gender: data.user.gender,
            productive_times: data.user.productive_times ? JSON.parse(data.user.productive_times) : [],
            habits: data.user.habits ? JSON.parse(data.user.habits) : []
          });
        }, 1500);
      } else {
        throw new Error(data.error || 'Login failed');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (userData: Partial<User> & { password?: string }) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: userData.name || 'User', 
          email: userData.email, 
          password: userData.password || 'password123',
          age: 25,
          gender: userData.gender || 'prefer_not_to_say'
        })
      });
      
      const data = await response.json();
      if (response.ok) {
        setTimeout(() => {
          setUser({ 
            id: data.user.id, 
            name: data.user.name, 
            email: data.user.email,
            goal: data.user.goal,
            gender: data.user.gender,
            productive_times: data.user.productive_times ? JSON.parse(data.user.productive_times) : [],
            habits: data.user.habits ? JSON.parse(data.user.habits) : []
          });
        }, 1500);
      } else {
        throw new Error(data.error || 'Signup failed');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const saveOnboarding = async (onboardingData: { goal: string, productive_times: string[], habits: string[] }) => {
    if (!user) return;
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/onboarding`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: user.id, ...onboardingData })
      });
      
      const data = await response.json();
      if (response.ok) {
        // Update local session
        setUser({ 
          ...user, 
          goal: data.user.goal,
          gender: data.user.gender,
          productive_times: data.user.productive_times ? JSON.parse(data.user.productive_times) : [],
          habits: data.user.habits ? JSON.parse(data.user.habits) : []
        });
      } else {
        throw new Error(data.error || 'Failed to save preferences');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 300));
    setUser(null);
    setIsLoading(false);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, saveOnboarding, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
