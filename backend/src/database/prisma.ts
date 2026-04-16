import {
  task_status_history,
  TaskCategory,
  TaskStatus,
  users,
} from "@prisma/client";
import { prisma } from "./prismaClient";

export async function testDB() {
  const users = await prisma.users.findMany();
  console.log("Users:", users);
}

export async function checkUserExist(email: string) {
  const existingUser = await prisma.users.findUnique({
    where: { email },
  });
  return existingUser;
}

export async function checkUserExistWithId(userId: number) {
  const user = await prisma.users.findUnique({
    where: {
      id: BigInt(userId),
    },
  });
  return user;
}

export async function createUser(
  email: string,
  password: string,
  name?: string,
  timezone?: string,
) {
  const newUser = await prisma.users.create({
    data: {
      email,
      passwordHash: password,
      name: name || email.split("@")[0],
      timezone: timezone || "America/Los_Angeles",
      updatedAt: new Date(),
    },
  });
  return newUser;
}

export async function createTask(
  userId: number,
  title: string,
  taskStatus?: TaskStatus,
  description?: string,
  priority?: 0 | 1 | 2,
) {
  const newTask = await prisma.tasks.create({
    data: {
      userId: BigInt(userId),
      title: title.trim(),
      description: description?.trim() || "",
      defaultPriority: priority ?? 2,
      updatedAt: new Date(),
      status: taskStatus ?? TaskStatus.TODO,
    },
  });
  return newTask;
}

export async function createTaskStatus(
  taskData: {
    id: bigint;
    userId: bigint;
    createdAt: Date;
    updatedAt: Date;
    title: string;
    description: string | null;
    defaultPriority: number;
    category: TaskCategory;
  },
  status?: TaskStatus,
) {
  const newStatus = await prisma.task_status_history.create({
    data: {
      taskId: taskData.id,
      status: status ?? TaskStatus.TODO,
      date: taskData.createdAt,
    },
  });

  return newStatus;
}

export async function getUsersTask(userId: number) {
  const tasks = await prisma.tasks.findMany({
    where: {
      userId: BigInt(userId),
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return tasks;
}

export async function getLevelData(xp: number) {
  const level = await prisma.levels.findFirst({
    where: {
      low: {
        lte: xp,
      },
      high: {
        gte: xp,
      },
    },
    select: {
      levelNo: true,
      reward: true,
      bonus: true,
    },
  });
  return level;
}

export async function getTask(taskId: number, userId: number) {
  const task = await prisma.tasks.findFirst({
    where: {
      id: BigInt(taskId),
      userId: BigInt(userId),
    },
  });
  return task;
}

export async function getUserByEmail(email: string) {
  return prisma.users.findUnique({
    where: {
      email,
    },
    include: {
      core_user_settings: true,
    },
  });
}

export const createSignupUser = async (
  name: string,
  email: string,
  password: string,
  age?: number,
  gender?: string,
  timezone?: string,
) => {
  return prisma.users.create({
    data: {
      name,
      email,
      passwordHash: password,
      age: age || 0,
      gender: gender || null,
      timezone: timezone || "UTC",
      xp: 0,
      core_user_settings: {
        create: {
          preferredStartTime: new Date("1970-01-01T09:00:00.000Z"),
          preferredEndTime: new Date("1970-01-01T18:00:00.000Z"),
          notificationRules: {
            twoFactor: false,
            pushNotifications: true,
            streakReminders: true,
            xpRewardsAlerts: true,
            aiCoachMessages: true,
          },
          focusGoalHours: 4,
          sleepGoalHours: 8,
        },
      },
    },
    include: {
      core_user_settings: true,
    },
  });
};

export async function checktaskPrevioiusCompleted(taskId: number) {
  let task = await prisma.task_status_history.findFirst({
    where: {
      taskId: BigInt(taskId),
      status: TaskStatus.DONE,
    },
  });
  return task;
}

export async function updateTaskStatusWithReward(
  completedHistory: task_status_history | null,
  taskId: number,
  status: TaskStatus,
  user: users,
  xpAdded: number,
  userId: number,
  timeSpent: number | null,
) {
  const result = await prisma.$transaction(async (tx) => {
    const updatedTask = await tx.tasks.update({
      where: {
        id: BigInt(taskId),
      },
      data: {
        status,
        updatedAt: new Date(),
      },
    });

    let newTaskStatusHistory = null;

    if (status === TaskStatus.DONE && !completedHistory) {
      newTaskStatusHistory = await tx.task_status_history.create({
        data: {
          taskId: BigInt(taskId),
          status: TaskStatus.DONE,
          date: new Date(),
          timeSpent,
        },
      });
    }

    let updatedUser = user;

    if (xpAdded > 0) {
      updatedUser = await tx.users.update({
        where: {
          id: BigInt(userId),
        },
        data: {
          xp: {
            increment: xpAdded,
          },
          updatedAt: new Date(),
        },
      });
    }

    return {
      updatedTask,
      newTaskStatusHistory,
      updatedUser,
    };
  });
  return result;
}

export async function updateUserOnboarding(
  id: number,
  goal?: string,
  productive_times?: string[],
  habits?: string[],
) {
  return prisma.users.update({
    where: {
      id: BigInt(id),
    },
    data: {
      goal: goal || null,
      productive_times: productive_times ?? [],
      habits: habits ?? [],
    },
  });
}

export async function getUserSettings(userId: number | bigint) {
  return prisma.core_user_settings.findUnique({
    where: {
      userId: BigInt(userId),
    },
  });
}

export async function upsertUserSettings(
  userId: number | bigint,
  settings: {
    twoFactor: boolean;
    pushNotifications: boolean;
    streakReminders: boolean;
    xpRewardsAlerts: boolean;
    aiCoachMessages: boolean;
    focusGoalHours?: number | null;
    sleepGoalHours?: number | null;
  },
) {
  return prisma.core_user_settings.upsert({
    where: {
      userId: BigInt(userId),
    },
    update: {
      notificationRules: {
        twoFactor: settings.twoFactor,
        pushNotifications: settings.pushNotifications,
        streakReminders: settings.streakReminders,
        xpRewardsAlerts: settings.xpRewardsAlerts,
        aiCoachMessages: settings.aiCoachMessages,
      },
      focusGoalHours: settings.focusGoalHours ?? null,
      sleepGoalHours: settings.sleepGoalHours ?? null,
    },
    create: {
      userId: BigInt(userId),
      notificationRules: {
        twoFactor: settings.twoFactor,
        pushNotifications: settings.pushNotifications,
        streakReminders: settings.streakReminders,
        xpRewardsAlerts: settings.xpRewardsAlerts,
        aiCoachMessages: settings.aiCoachMessages,
      },
      focusGoalHours: settings.focusGoalHours ?? null,
      sleepGoalHours: settings.sleepGoalHours ?? null,
    },
  });
}

export async function updateUserProfile(
  userId: number,
  name: string,
  age: number,
  gender?: string,
) {
  return prisma.users.update({
    where: {
      id: BigInt(userId),
    },
    data: {
      name,
      age,
      gender: gender || null,
      updatedAt: new Date(),
    },
  });
}

export async function changeUserPassword(
  userId: number,
  currentPassword: string,
  newPassword: string,
) {
  const user = await prisma.users.findUnique({
    where: {
      id: BigInt(userId),
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  if (user.passwordHash !== currentPassword) {
    throw new Error("Current password is incorrect");
  }

  return prisma.users.update({
    where: {
      id: BigInt(userId),
    },
    data: {
      passwordHash: newPassword,
      updatedAt: new Date(),
    },
  });
}

export async function levelsData() {
  const levels = [
    {
      levelNo: 1,
      levelName: "Rookie",
      low: 0,
      high: 1000,
      reward: 50,
      bonus: 100,
    },
    {
      levelNo: 2,
      levelName: "Apprentice",
      low: 1001,
      high: 2100,
      reward: 70,
      bonus: 130,
    },
    {
      levelNo: 3,
      levelName: "Explorer",
      low: 2101,
      high: 3300,
      reward: 90,
      bonus: 170,
    },
    {
      levelNo: 4,
      levelName: "Challenger",
      low: 3301,
      high: 4600,
      reward: 110,
      bonus: 210,
    },
    {
      levelNo: 5,
      levelName: "Warrior",
      low: 4601,
      high: 6000,
      reward: 130,
      bonus: 260,
    },
    {
      levelNo: 6,
      levelName: "Elite",
      low: 6001,
      high: 7500,
      reward: 150,
      bonus: 320,
    },
    {
      levelNo: 7,
      levelName: "Gladiator",
      low: 7501,
      high: 9100,
      reward: 180,
      bonus: 390,
    },
    {
      levelNo: 8,
      levelName: "Conqueror",
      low: 9101,
      high: 10800,
      reward: 210,
      bonus: 470,
    },
    {
      levelNo: 9,
      levelName: "Champion",
      low: 10801,
      high: 12600,
      reward: 240,
      bonus: 560,
    },
    {
      levelNo: 10,
      levelName: "Hero",
      low: 12601,
      high: 14500,
      reward: 280,
      bonus: 660,
    },

    {
      levelNo: 11,
      levelName: "Legend",
      low: 14501,
      high: 16500,
      reward: 320,
      bonus: 770,
    },
    {
      levelNo: 12,
      levelName: "Mythic",
      low: 16501,
      high: 18600,
      reward: 360,
      bonus: 890,
    },
    {
      levelNo: 13,
      levelName: "Immortal",
      low: 18601,
      high: 20800,
      reward: 400,
      bonus: 1020,
    },
    {
      levelNo: 14,
      levelName: "Overlord",
      low: 20801,
      high: 23100,
      reward: 450,
      bonus: 1160,
    },
    {
      levelNo: 15,
      levelName: "Titan",
      low: 23101,
      high: 25500,
      reward: 500,
      bonus: 1310,
    },
    {
      levelNo: 16,
      levelName: "Supreme",
      low: 25501,
      high: 28000,
      reward: 560,
      bonus: 1470,
    },
    {
      levelNo: 17,
      levelName: "Warlord",
      low: 28001,
      high: 30600,
      reward: 620,
      bonus: 1650,
    },
    {
      levelNo: 18,
      levelName: "Phantom",
      low: 30601,
      high: 33300,
      reward: 700,
      bonus: 1850,
    },
    {
      levelNo: 19,
      levelName: "Eternal",
      low: 33301,
      high: 36100,
      reward: 780,
      bonus: 2070,
    },
    {
      levelNo: 20,
      levelName: "Godlike",
      low: 36101,
      high: 39000,
      reward: 900,
      bonus: 2300,
    },
  ];

  for (const level of levels) {
    await prisma.levels.upsert({
      where: { levelNo: level.levelNo },
      update: {
        levelName: level.levelName,
        low: level.low,
        high: level.high,
        reward: level.reward,
        bonus: level.bonus,
      },
      create: level,
    });
  }
}
