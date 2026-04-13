import React, { createContext, useContext, useEffect, useState } from "react";

interface User {
  id: number;
  name: string;
  email: string;
  age?: number;
  goal?: string;
  productive_times?: string[];
  habits?: string[];
  gender?: "male" | "female" | "prefer_not_to_say" | string;
  xp?: number;
  streak?: number;
}

interface UserSettings {
  twoFactor: boolean;
  pushNotifications: boolean;
  streakReminders: boolean;
  xpRewardsAlerts: boolean;
  aiCoachMessages: boolean;
  focusGoalHours: number | null;
  sleepGoalHours: number | null;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  settings: UserSettings | null;
  login: (email: string, password?: string) => Promise<void>;
  signup: (userData: Partial<User> & { password?: string }) => Promise<void>;
  saveOnboarding: (data: {
    goal: string;
    productive_times: string[];
    habits: string[];
  }) => Promise<void>;
  updateProgress: (xp: number, streak: number) => void;
  loadSettings: () => Promise<void>;
  saveSettings: (settings: UserSettings) => Promise<void>;
  updateProfile: (data: {
    name: string;
    age: number;
    gender?: string;
  }) => Promise<void>;
  changePassword: (data: {
    currentPassword: string;
    newPassword: string;
  }) => Promise<void>;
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
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const API_BASE_URL =
    process.env.EXPO_PUBLIC_API_BASE_URL || "http://localhost:3000";
  const API_URL = `${API_BASE_URL}/api/auth`;

  useEffect(() => {
    const checkSession = async () => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      setUser(null);
      setSettings(null);
      setIsLoading(false);
    };

    checkSession();
  }, []);

  useEffect(() => {
    if (!user) {
      setSettings(null);
      return;
    }

    loadSettings().catch((err) => {
      console.error("Failed to auto-load settings:", err);
    });
  }, [user]);

  const loadSettings = async () => {
    if (!user) return;

    const response = await fetch(
      `${API_BASE_URL}/api/settings?userId=${user.id}`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      },
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to load settings");
    }

    setSettings({
      twoFactor: Boolean(data.settings?.twoFactor ?? false),
      pushNotifications: Boolean(data.settings?.pushNotifications ?? true),
      streakReminders: Boolean(data.settings?.streakReminders ?? true),
      xpRewardsAlerts: Boolean(data.settings?.xpRewardsAlerts ?? true),
      aiCoachMessages: Boolean(data.settings?.aiCoachMessages ?? true),
      focusGoalHours:
        data.settings?.focusGoalHours !== undefined
          ? data.settings.focusGoalHours
          : null,
      sleepGoalHours:
        data.settings?.sleepGoalHours !== undefined
          ? data.settings.sleepGoalHours
          : null,
    });
  };

  const saveSettings = async (newSettings: UserSettings) => {
    if (!user) return;

    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/settings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          ...newSettings,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save settings");
      }

      setSettings({
        twoFactor: Boolean(data.settings?.twoFactor ?? false),
        pushNotifications: Boolean(data.settings?.pushNotifications ?? true),
        streakReminders: Boolean(data.settings?.streakReminders ?? true),
        xpRewardsAlerts: Boolean(data.settings?.xpRewardsAlerts ?? true),
        aiCoachMessages: Boolean(data.settings?.aiCoachMessages ?? true),
        focusGoalHours:
          data.settings?.focusGoalHours !== undefined
            ? data.settings.focusGoalHours
            : null,
        sleepGoalHours:
          data.settings?.sleepGoalHours !== undefined
            ? data.settings.sleepGoalHours
            : null,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (profileData: {
    name: string;
    age: number;
    gender?: string;
  }) => {
    if (!user) return;

    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/profile/update`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          ...profileData,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update profile");
      }

      setUser({
        ...user,
        name: data.user.name,
        age: data.user.age,
        gender: data.user.gender,
        goal: data.user.goal,
        productive_times: normalizeStringArray(data.user.productive_times),
        habits: normalizeStringArray(data.user.habits),
        xp: data.user.xp ?? user.xp ?? 0,
        streak: data.user.streak ?? user.streak ?? 0,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const changePassword = async (dataToSend: {
    currentPassword: string;
    newPassword: string;
  }) => {
    if (!user) return;

    setIsLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/profile/change-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: user.id,
            ...dataToSend,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to change password");
      }
    } finally {
      setIsLoading(false);
    }
  };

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

      const nextUser: User = {
        id: Number(data.user.id),
        name: data.user.name,
        email: data.user.email,
        age: data.user.age,
        goal: data.user.goal,
        gender: data.user.gender,
        productive_times: normalizeStringArray(data.user.productive_times),
        habits: normalizeStringArray(data.user.habits),
        xp: data.user.xp ?? 0,
        streak: data.user.streak ?? 0,
      };

      await new Promise((resolve) => setTimeout(resolve, 500));
      setUser(nextUser);

      if (data.user.settings) {
        setSettings({
          twoFactor: Boolean(
            data.user.settings?.notificationRules?.twoFactor ?? false,
          ),
          pushNotifications: Boolean(
            data.user.settings?.notificationRules?.pushNotifications ?? true,
          ),
          streakReminders: Boolean(
            data.user.settings?.notificationRules?.streakReminders ?? true,
          ),
          xpRewardsAlerts: Boolean(
            data.user.settings?.notificationRules?.xpRewardsAlerts ?? true,
          ),
          aiCoachMessages: Boolean(
            data.user.settings?.notificationRules?.aiCoachMessages ?? true,
          ),
          focusGoalHours:
            data.user.settings?.focusGoalHours !== undefined
              ? data.user.settings.focusGoalHours
              : null,
          sleepGoalHours:
            data.user.settings?.sleepGoalHours !== undefined
              ? data.user.settings.sleepGoalHours
              : null,
        });
      } else {
        setSettings(null);
      }
    } catch (err) {
      throw err;
    } finally {
      setIsLoading(false);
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
          age: userData.age ?? 25,
          gender: userData.gender || "prefer_not_to_say",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Signup failed");
      }

      const nextUser: User = {
        id: Number(data.user.id),
        name: data.user.name,
        email: data.user.email,
        age: data.user.age,
        goal: data.user.goal,
        gender: data.user.gender,
        productive_times: normalizeStringArray(data.user.productive_times),
        habits: normalizeStringArray(data.user.habits),
        xp: data.user.xp ?? 0,
        streak: data.user.streak ?? 0,
      };

      await new Promise((resolve) => setTimeout(resolve, 500));
      setUser(nextUser);

      if (data.user.settings) {
        setSettings({
          twoFactor: Boolean(
            data.user.settings?.notificationRules?.twoFactor ?? false,
          ),
          pushNotifications: Boolean(
            data.user.settings?.notificationRules?.pushNotifications ?? true,
          ),
          streakReminders: Boolean(
            data.user.settings?.notificationRules?.streakReminders ?? true,
          ),
          xpRewardsAlerts: Boolean(
            data.user.settings?.notificationRules?.xpRewardsAlerts ?? true,
          ),
          aiCoachMessages: Boolean(
            data.user.settings?.notificationRules?.aiCoachMessages ?? true,
          ),
          focusGoalHours:
            data.user.settings?.focusGoalHours !== undefined
              ? data.user.settings.focusGoalHours
              : null,
          sleepGoalHours:
            data.user.settings?.sleepGoalHours !== undefined
              ? data.user.settings.sleepGoalHours
              : null,
        });
      } else {
        setSettings(null);
      }
    } catch (err) {
      throw err;
    } finally {
      setIsLoading(false);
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
    setSettings(null);
    setIsLoading(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        settings,
        login,
        signup,
        saveOnboarding,
        updateProgress,
        loadSettings,
        saveSettings,
        updateProfile,
        changePassword,
        logout,
      }}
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