import * as dotenv from "dotenv";
dotenv.config();

import express from "express";
import type { Request, Response } from "express";
import cors from "cors";
import { generateDayPlan, chatWithCoach } from "./gemini";

import {
  ChangePasswordBody,
  GetSettingsQuery,
  SaveSettingsBody,
  UpdateProfileBody,
} from "./types";
import {
  LoginBody,
  OnboardingBody,
  SignupBody,
  TaskBody,
  UpdateTaskStatusBody,
} from "./types";

import {
  changeUserPassword,
  checktaskPrevioiusCompleted,
  checkUserExist,
  checkUserExistWithId,
  createSignupUser,
  createTask,
  getLevelData,
  getTask,
  getUserByEmail,
  getUserSettings,
  getUsersTask,
  levelsData,
  updateTaskStatusWithReward,
  updateUserOnboarding,
  updateUserProfile,
  upsertUserSettings,
} from "./database/prisma";

import { TaskStatus } from "@prisma/client";

export const app = express();
const PORT = 3000;

app.use(express.json());

app.use(
  cors({
    origin: "http://localhost:8081",
  }),
);

app.get("/", (req: Request, res: Response) => {
  res.send("TypeScript API running 🚀");
});

function todayDate() {
  return new Date().toISOString().split("T")[0];
}

app.post(
  "/api/auth/signup",
  async (req: Request<{}, {}, SignupBody>, res: Response) => {
    console.log("signup called");

    try {
      const { name, email, password, age, gender, timezone } = req.body;

      if (!name || !email || !password || !gender) {
        return res.status(400).json({
          error: "Name, email, password, and gender are required",
        });
      }

      const existingUser = await checkUserExist(email);

      if (existingUser) {
        return res.status(409).json({
          error: "User already exists",
        });
      }

      const numericAge = Number(age) || 0;

      if (isNaN(numericAge)) {
        return res.status(400).json({
          error: "Age must be a number",
        });
      }

      const newUser = await createSignupUser(
        name,
        email,
        password,
        numericAge,
        gender,
        timezone,
      );

      return res.status(201).json({
        message: "Signup successful",
        user: {
          id: Number(newUser.id),
          name: newUser.name,
          email: newUser.email,
          age: newUser.age,
          gender: newUser.gender,
          goal: newUser.goal,
          productive_times: newUser.productive_times,
          habits: newUser.habits,
          timezone: newUser.timezone,
          xp: newUser.xp,
          streak: newUser.streak,
          settings: newUser.core_user_settings
            ? {
                preferredStartTime:
                  newUser.core_user_settings.preferredStartTime,
                preferredEndTime: newUser.core_user_settings.preferredEndTime,
                notificationRules: newUser.core_user_settings.notificationRules,
                focusGoalHours: newUser.core_user_settings.focusGoalHours,
                sleepGoalHours: newUser.core_user_settings.sleepGoalHours,
              }
            : null,
        },
        token: "dummy_jwt_token_67890",
      });
    } catch (err) {
      console.error("Error during signup:", err);
      return res.status(500).json({
        error: "Failed to create account",
      });
    }
  },
);

app.post(
  "/api/auth/login",
  async (req: Request<{}, {}, LoginBody>, res: Response) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          error: "Email and password are required",
        });
      }

      const user = await getUserByEmail(email);

      if (!user) {
        return res.status(401).json({
          error: "Account not found. Please sign up first.",
        });
      }

      if (user.passwordHash !== password) {
        return res.status(401).json({
          error: "Incorrect password.",
        });
      }

      const level = await getLevelData(user.xp);

      return res.status(200).json({
        message: "Login successful",
        user: {
          id: Number(user.id),
          name: user.name,
          email: user.email,
          age: user.age,
          gender: user.gender,
          goal: user.goal,
          productive_times: user.productive_times,
          habits: user.habits,
          timezone: user.timezone,
          xp: user.xp,
          streak: user.streak,
          levelNo: level ? level.levelNo : 1,
          settings: user.core_user_settings
            ? {
                preferredStartTime: user.core_user_settings.preferredStartTime,
                preferredEndTime: user.core_user_settings.preferredEndTime,
                notificationRules: user.core_user_settings.notificationRules,
                focusGoalHours: user.core_user_settings.focusGoalHours,
                sleepGoalHours: user.core_user_settings.sleepGoalHours,
              }
            : null,
        },
        token: "dummy_jwt_token_12345",
      });
    } catch (err) {
      console.error("Database error during login:", err);
      return res.status(500).json({
        error: "Internal server error",
      });
    }
  },
);

app.post(
  "/api/auth/onboarding",
  async (req: Request<{}, {}, OnboardingBody>, res: Response) => {
    console.log("onboarding called");

    try {
      const { id, goal, productive_times, habits } = req.body;

      if (!id) {
        return res.status(400).json({
          error: "User ID is required",
        });
      }

      const user = await checkUserExistWithId(id);

      if (!user) {
        return res.status(404).json({
          error: "User not found",
        });
      }

      const updatedUser = await updateUserOnboarding(
        id,
        goal,
        productive_times,
        habits,
      );

      return res.status(200).json({
        message: "Onboarding complete",
        user: {
          id: Number(updatedUser.id),
          name: updatedUser.name,
          email: updatedUser.email,
          age: updatedUser.age,
          gender: updatedUser.gender,
          goal: updatedUser.goal,
          productive_times: updatedUser.productive_times,
          habits: updatedUser.habits,
          timezone: updatedUser.timezone,
          xp: updatedUser.xp,
          streak: updatedUser.streak,
        },
      });
    } catch (err) {
      console.error("Onboarding error:", err);
      return res.status(500).json({
        error: "Failed to update onboarding",
      });
    }
  },
);

app.post(
  "/addLevelsData",
  async (req: Request<{}, {}, TaskBody>, res: Response) => {
    await levelsData();
    return res.sendStatus(200);
  },
);

app.post(
  "/api/task/createTask",
  async (req: Request<{}, {}, TaskBody>, res: Response) => {
    try {
      const { userId, title, taskStatus, description, priority } = req.body;

      if (!userId) {
        return res.status(400).json({
          message: "userId is required",
        });
      }

      if (!title || !title.trim()) {
        return res.status(400).json({
          message: "title is required",
        });
      }

      if (
        priority !== undefined &&
        priority !== 0 &&
        priority !== 1 &&
        priority !== 2
      ) {
        return res.status(400).json({
          message: "priority must be 0, 1, or 2",
        });
      }

      if (
        taskStatus !== undefined &&
        taskStatus !== TaskStatus.TODO &&
        taskStatus !== TaskStatus.IN_PROGRESS &&
        taskStatus !== TaskStatus.DONE
      ) {
        return res.status(400).json({
          message: "Invalid task status",
        });
      }

      const user = await checkUserExistWithId(userId);

      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      const newTask = await createTask(
        userId,
        title,
        taskStatus,
        description,
        priority,
      );

      return res.status(201).json({
        message: "Task created successfully",
        task: {
          taskId: Number(newTask.id),
          userId: Number(newTask.userId),
          title: newTask.title,
          taskStatus: newTask.status,
          description: newTask.description,
          defaultPriority: newTask.defaultPriority,
        },
      });
    } catch (error) {
      console.error("Error creating task:", error);

      return res.status(500).json({
        message: "Internal server error",
      });
    }
  },
);

app.post(
  "/api/task/updateTaskStatus",
  async (req: Request<{}, {}, UpdateTaskStatusBody>, res: Response) => {
    try {
      const { userId, taskId, status, useBonus } = req.body;

      if (!userId) {
        return res.status(400).json({
          message: "userId is required",
        });
      }

      if (!taskId) {
        return res.status(400).json({
          message: "taskId is required",
        });
      }

      if (useBonus !== undefined && typeof useBonus !== "boolean") {
        return res.status(400).json({
          message: "useBonus must be boolean",
        });
      }

      if (
        status !== TaskStatus.TODO &&
        status !== TaskStatus.IN_PROGRESS &&
        status !== TaskStatus.DONE &&
        status !== TaskStatus.SKIPPED
      ) {
        return res.status(400).json({
          message: "Invalid task status",
        });
      }

      const user = await checkUserExistWithId(userId);

      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      const task = await getTask(taskId, userId);

      if (!task) {
        return res.status(404).json({
          message: "Task not found for this user",
        });
      }

      let xpAdded = 0;
      let completedHistory = null;
      let timeSpent: number | null = null;

      if (status === TaskStatus.DONE) {
        completedHistory = await checktaskPrevioiusCompleted(taskId);

        if (!completedHistory) {
          const currentLevel = await getLevelData(user.xp);
          const reward = currentLevel?.reward ?? 0;
          const bonus = currentLevel?.bonus ?? 0;

          xpAdded = useBonus ? bonus : reward;

          const currentTime = new Date();
          const createdTime = new Date(task.createdAt);
          const diffMs = currentTime.getTime() - createdTime.getTime();
          timeSpent = Number((diffMs / (1000 * 60 * 60)).toFixed(2));
        }
      }

      const result = await updateTaskStatusWithReward(
        completedHistory,
        taskId,
        status,
        user,
        xpAdded,
        userId,
        timeSpent,
      );

      const newLevel = await getLevelData(result.updatedUser.xp);

      return res.status(200).json({
        message: "Task status updated successfully",
        task: {
          taskId: Number(result.updatedTask.id),
          userId: Number(result.updatedTask.userId),
          title: result.updatedTask.title,
          description: result.updatedTask.description,
          createdAt: result.updatedTask.createdAt,
          updatedAt: result.updatedTask.updatedAt,
          status: result.updatedTask.status,
          defaultPriority: result.updatedTask.defaultPriority,
          category: result.updatedTask.category,
        },
        completedTask: result.newTaskStatusHistory
          ? {
              taskId: Number(result.newTaskStatusHistory.taskId),
              date: result.newTaskStatusHistory.date,
              status: result.newTaskStatusHistory.status,
              timeSpent: result.newTaskStatusHistory.timeSpent,
            }
          : null,
        xpAdded,
        user: {
          userId: Number(result.updatedUser.id),
          xp: result.updatedUser.xp,
          levelNo: newLevel?.levelNo ?? null,
          streak: result.updatedUser.streak,
        },
      });
    } catch (error) {
      console.error("Error updating task status:", error);

      return res.status(500).json({
        message: "Internal server error",
      });
    }
  },
);

app.get("/api/plans/today", async (req: Request, res: Response) => {
  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }

  return res.status(200).json({ exists: false });
});

app.post("/api/ai/plan", async (req: Request, res: Response) => {
  const { userId, moodScore, date, existingTasks } = req.body;

  if (!userId || moodScore == null) {
    return res.status(400).json({ error: "userId and moodScore are required" });
  }

  try {
    const user = await checkUserExistWithId(Number(userId));

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    const planData = await generateDayPlan(
      {
        ...user,
        id: Number(user.id),
      },
      moodScore,
      date || todayDate(),
      existingTasks || [],
    );

    return res.status(200).json({
      morningMessage: planData.morningMessage,
      reasoning: planData.reasoning,
      tasks: planData.tasks || [],
    });
  } catch (err) {
    console.error("[AI PLAN] Error:", err);
    return res.status(500).json({ error: "Failed to generate plan." });
  }
});

app.post("/api/plans/save", async (req: Request, res: Response) => {
  return res.status(200).json({ message: "Plan saved." });
});

app.post("/api/coach/chat", async (req: Request, res: Response) => {
  const { message, history, userId, todaysPlan, moodScore } = req.body;

  if (!message) {
    return res.status(400).json({
      error: "Message text is required",
    });
  }

  try {
    let userContext: any = {
      name: "User",
      goal: "",
      habits: [],
      productive_times: [],
      xp: 0,
    };

    if (userId) {
      const user = await checkUserExistWithId(Number(userId));
      if (user) {
        userContext = {
          ...user,
          id: Number(user.id),
        };
      }
    }

    const responseData = await chatWithCoach(
      message,
      history || [],
      userContext,
      todaysPlan || [],
      moodScore,
    );

    const aiMessage = {
      id: `ai_${Date.now()}`,
      role: "ai",
      text: responseData.text,
      timestamp: new Date().toISOString(),
      metadata:
        responseData.suggestedTasks && responseData.suggestedTasks.length > 0
          ? { suggestedTasks: responseData.suggestedTasks }
          : undefined,
    };

    return res.status(200).json({
      message: aiMessage,
      quickReplies: responseData.quickReplies,
    });
  } catch (err) {
    console.error("[COACH CHAT] Error:", err);
    return res.status(500).json({
      error: "Failed to generate coaching response.",
    });
  }
});

app.post("/api/scheduler/optimize", async (req: Request, res: Response) => {
  const { tasks, userId } = req.body;

  console.log(`[SCHEDULER OPTIMIZE] For User ID: ${userId}`);

  try {
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const safeTasks = Array.isArray(tasks) ? tasks : [];

    const nonNegotiables = safeTasks.filter(
      (t: any) => t.type === "non-negotiable",
    );
    const bonus = safeTasks.filter((t: any) => t.type === "bonus");

    let advice = "I've reviewed your plan. ";

    if (nonNegotiables.length > 3) {
      advice +=
        "You have a lot of non-negotiables today. Consider demoting one to a bonus task to ensure you hit your P1 priority.";
    } else if (nonNegotiables.length === 0) {
      advice +=
        "You haven't set any non-negotiables yet! Pick one core task to ground your focus.";
    } else {
      const p1 = nonNegotiables.find((t: any) => t.priority === "P1");

      if (p1) {
        advice += `Your P1 task "${p1.text || p1.title || "Untitled task"}" is the perfect anchor for your day. `;
      } else {
        advice += "Good start! Try setting a P1 priority for clarity. ";
      }
    }

    if (bonus.length > 0) {
      advice +=
        "I suggest tackling your bonus tasks only after your non-negotiables are completed to protect your energy.";
    }

    return res.status(200).json({ advice });
  } catch (err) {
    console.error("Error during scheduler optimization:", err);
    return res.status(500).json({
      error: "Failed to optimize plan.",
    });
  }
});

app.post(
  "/api/settings",
  async (req: Request<{}, {}, SaveSettingsBody>, res: Response) => {
    try {
      const {
        userId,
        twoFactor,
        pushNotifications,
        streakReminders,
        xpRewardsAlerts,
        aiCoachMessages,
        focusGoalHours,
        sleepGoalHours,
      } = req.body;

      if (!userId) {
        return res.status(400).json({
          error: "userId is required",
        });
      }

      const user = await checkUserExistWithId(userId);

      if (!user) {
        return res.status(404).json({
          error: "User not found",
        });
      }

      const saved = await upsertUserSettings(userId, {
        twoFactor,
        pushNotifications,
        streakReminders,
        xpRewardsAlerts,
        aiCoachMessages,
        focusGoalHours,
        sleepGoalHours,
      });

      return res.status(200).json({
        message: "Settings saved successfully",
        settings: {
          ...(saved.notificationRules as Record<string, any>),
          focusGoalHours: saved.focusGoalHours,
          sleepGoalHours: saved.sleepGoalHours,
        },
      });
    } catch (err) {
      console.error("Error saving settings:", err);
      return res.status(500).json({
        error: "Failed to save settings",
      });
    }
  },
);

app.get(
  "/api/settings",
  async (req: Request<{}, {}, {}, GetSettingsQuery>, res: Response) => {
    try {
      const { userId } = req.query;

      if (!userId) {
        return res.status(400).json({
          error: "userId is required",
        });
      }

      const numericUserId = Number(userId);

      if (isNaN(numericUserId)) {
        return res.status(400).json({
          error: "userId must be a number",
        });
      }

      const user = await checkUserExistWithId(numericUserId);

      if (!user) {
        return res.status(404).json({
          error: "User not found",
        });
      }

      const settingsRow = await getUserSettings(numericUserId);
      const rules =
        settingsRow?.notificationRules &&
        typeof settingsRow.notificationRules === "object"
          ? (settingsRow.notificationRules as Record<string, any>)
          : {};

      return res.status(200).json({
        message: "Settings fetched successfully",
        settings: {
          twoFactor: Boolean(rules.twoFactor ?? false),
          pushNotifications: Boolean(rules.pushNotifications ?? true),
          streakReminders: Boolean(rules.streakReminders ?? true),
          xpRewardsAlerts: Boolean(rules.xpRewardsAlerts ?? true),
          aiCoachMessages: Boolean(rules.aiCoachMessages ?? true),
          focusGoalHours: settingsRow?.focusGoalHours ?? null,
          sleepGoalHours: settingsRow?.sleepGoalHours ?? null,
        },
      });
    } catch (err) {
      console.error("Error fetching settings:", err);
      return res.status(500).json({
        error: "Failed to fetch settings",
      });
    }
  },
);

app.post(
  "/api/profile/update",
  async (req: Request<{}, {}, UpdateProfileBody>, res: Response) => {
    try {
      const { userId, name, age, gender } = req.body;

      if (!userId) {
        return res.status(400).json({
          error: "userId is required",
        });
      }

      if (!name || !name.trim()) {
        return res.status(400).json({
          error: "Name is required",
        });
      }

      if (age === undefined || age === null || isNaN(Number(age))) {
        return res.status(400).json({
          error: "Valid age is required",
        });
      }

      const user = await checkUserExistWithId(userId);

      if (!user) {
        return res.status(404).json({
          error: "User not found",
        });
      }

      const updatedUser = await updateUserProfile(
        userId,
        name.trim(),
        Number(age),
        gender,
      );

      return res.status(200).json({
        message: "Profile updated successfully",
        user: {
          id: Number(updatedUser.id),
          name: updatedUser.name,
          email: updatedUser.email,
          age: updatedUser.age,
          gender: updatedUser.gender,
          goal: updatedUser.goal,
          productive_times: updatedUser.productive_times,
          habits: updatedUser.habits,
          timezone: updatedUser.timezone,
          xp: updatedUser.xp,
          streak: updatedUser.streak,
        },
      });
    } catch (err) {
      console.error("Error updating profile:", err);
      return res.status(500).json({
        error: "Failed to update profile",
      });
    }
  },
);

app.post(
  "/api/profile/change-password",
  async (req: Request<{}, {}, ChangePasswordBody>, res: Response) => {
    try {
      const { userId, currentPassword, newPassword } = req.body;

      if (!userId) {
        return res.status(400).json({
          error: "userId is required",
        });
      }

      if (!currentPassword || !newPassword) {
        return res.status(400).json({
          error: "Current password and new password are required",
        });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({
          error: "New password must be at least 6 characters",
        });
      }

      await changeUserPassword(userId, currentPassword, newPassword);

      return res.status(200).json({
        message: "Password updated successfully",
      });
    } catch (err: any) {
      console.error("Error changing password:", err);

      if (err.message === "User not found") {
        return res.status(404).json({
          error: "User not found",
        });
      }

      if (err.message === "Current password is incorrect") {
        return res.status(400).json({
          error: "Current password is incorrect",
        });
      }

      return res.status(500).json({
        error: "Failed to change password",
      });
    }
  },
);

app.get(
  "/api/task/getUsersTasks",
  async (req: Request<{}, {}, {}, { userId: string }>, res: Response) => {
    try {
      const { userId } = req.query;

      if (!userId) {
        return res.status(400).json({
          message: "userId is required",
        });
      }

      const numericUserId = Number(userId);

      if (isNaN(numericUserId)) {
        return res.status(400).json({
          message: "userId must be a number",
        });
      }

      const usersTasks = await getUsersTask(numericUserId);

      const formattedTasks = usersTasks.map((task) => ({
        taskId: Number(task.id),
        userId: Number(task.userId),
        title: task.title,
        description: task.description,
        status: task.status,
        defaultPriority: task.defaultPriority,
      }));

      return res.status(200).json({
        message: "Tasks fetched successfully",
        tasks: formattedTasks,
      });
    } catch (err) {
      console.error("Error fetching tasks:", err);

      return res.status(500).json({
        message: "Internal server error",
      });
    }
  },
);

app.get(
  "/api/getUserData",
  async (req: Request<{}, {}, {}, { userId: string }>, res: Response) => {
    try {
      const { userId } = req.query;

      if (!userId) {
        return res.status(400).json({
          message: "userId is required",
        });
      }

      const numericUserId = Number(userId);

      if (isNaN(numericUserId)) {
        return res.status(400).json({
          message: "userId must be a number",
        });
      }

      const user = await checkUserExistWithId(numericUserId);

      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      const level = await getLevelData(user.xp);

      return res.status(200).json({
        message: "User data fetched successfully",
        user: {
          id: Number(user.id),
          email: user.email,
          name: user.name,
          xp: user.xp,
          levelNo: level ? level.levelNo : -1,
          streak: user.streak,
        },
      });
    } catch (err) {
      console.error("Error fetching user data:", err);

      return res.status(500).json({
        message: "Internal server error",
      });
    }
  },
);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
