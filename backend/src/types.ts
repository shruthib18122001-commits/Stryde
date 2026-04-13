import { TaskStatus } from "@prisma/client";

export type UserBody = {
  email: string;
  password: string;
  name?: string;
  timezone?: string;
};

export type TaskBody = {
  userId: number;
  title: string;

  taskStatus?: TaskStatus;
  description?: string;
  priority?: 0 | 1 | 2;
};

export type UpdateTaskStatusBody = {
  userId: number;
  taskId: number;
  status: TaskStatus;
  useBonus?: boolean; // 👈 new field
};

export type LoginBody = {
  email: string;
  password: string;
};

export type SignupBody = {
  name: string;
  email: string;
  password: string;
  age?: number;
  gender?: string;
  timezone?: string;
};

export type OnboardingBody = {
  id: number;
  goal?: string;
  productive_times?: string[];
  habits?: string[];
};

export type GetSettingsQuery = {
  userId: string;
};

export type SaveSettingsBody = {
  userId: number;
  twoFactor: boolean;
  pushNotifications: boolean;
  streakReminders: boolean;
  xpRewardsAlerts: boolean;
  aiCoachMessages: boolean;
  focusGoalHours?: number;
  sleepGoalHours?: number;
};

export type UpdateProfileBody = {
  userId: number;
  name: string;
  age: number;
  gender?: string;
};

export type ChangePasswordBody = {
  userId: number;
  currentPassword: string;
  newPassword: string;
};
