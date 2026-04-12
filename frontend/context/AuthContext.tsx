import React, { createContext, useContext, useState, useEffect } from "react";

interface User {
  id: string;
  name: string;
  email: string;
  goal?: string;
  productive_times?: string[];
  habits?: string[];
  gender?: "male" | "female" | "prefer_not_to_say" | string;
  xp?: number;
  streak?: number;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<void>;
  signup: (userData: Partial<User> & { password?: string }) => Promise<void>;
  saveOnboarding: (data: {
    goal: string;
    productive_times: string[];
    habits: string[];
  }) => Promise<void>;
  updateProgress: (xp: number, streak: number) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const normalizeStringArray = (value: unknown): string[] => {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);

      if (Array.isArray(parsed)) {
        return parsed.filter(
          (item): item is string => typeof item === "string",
        );
      }

      if (typeof parsed === "string") {
        return [parsed];
      }

      return [];
    } catch {
      return [value];
    }
  }

  return [];
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      setUser(null);
      setIsLoading(false);
    };

    checkSession();
  }, []);

  const API_BASE_URL =
    process.env.EXPO_PUBLIC_API_BASE_URL || "http://localhost:3000";
  const API_URL = `${API_BASE_URL}/api/auth`;

  const login = async (email: string, password?: string) => {
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Login failed");
      }

      setTimeout(() => {
        setUser({
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          goal: data.user.goal,
          gender: data.user.gender,
          productive_times: normalizeStringArray(data.user.productive_times),
          habits: normalizeStringArray(data.user.habits),
          xp: data.user.xp ?? 0,
          streak: data.user.streak ?? 0,
        });
        setIsLoading(false);
      }, 500);
    } catch (err: any) {
      setIsLoading(false);
      throw err;
    }
  };

  const signup = async (userData: Partial<User> & { password?: string }) => {
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: userData.name || "User",
          email: userData.email,
          password: userData.password || "password123",
          age: 25,
          gender: userData.gender || "prefer_not_to_say",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Signup failed");
      }

      setTimeout(() => {
        setUser({
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          goal: data.user.goal,
          gender: data.user.gender,
          productive_times: normalizeStringArray(data.user.productive_times),
          habits: normalizeStringArray(data.user.habits),
          xp: data.user.xp ?? 0,
          streak: data.user.streak ?? 0,
        });
        setIsLoading(false);
      }, 500);
    } catch (err: any) {
      setIsLoading(false);
      throw err;
    }
  };

  const saveOnboarding = async (onboardingData: {
    goal: string;
    productive_times: string[];
    habits: string[];
  }) => {
    if (!user) return;

    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/onboarding`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: user.id,
          ...onboardingData,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save preferences");
      }

      setUser({
        ...user,
        goal: data.user.goal,
        gender: data.user.gender,
        productive_times: normalizeStringArray(data.user.productive_times),
        habits: normalizeStringArray(data.user.habits),
        xp: data.user.xp ?? user.xp ?? 0,
        streak: data.user.streak ?? user.streak ?? 0,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const updateProgress = (xp: number, streak: number) => {
    setUser((currentUser) => {
      if (!currentUser) return currentUser;
      return { ...currentUser, xp, streak };
    });
  };

  const logout = async () => {
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 300));
    setUser(null);
    setIsLoading(false);
  };

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login, signup, saveOnboarding, updateProgress, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};
