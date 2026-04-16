import express, { Request, Response } from 'express';
import cors from 'cors';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { CONTINUOUS_TASK_XP, getSuggestedTaskXp, Priority, TaskType } from './progression';

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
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

// Initialize SQLite database
let db: any;
(async () => {
  db = await open({
    filename: path.join(__dirname, '../database.sqlite'),
    driver: sqlite3.Database
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      age TEXT NOT NULL,
      goal TEXT,
      productive_times TEXT,
      habits TEXT,
      gender TEXT,
      xp INTEGER DEFAULT 0,
      streak INTEGER DEFAULT 0
    )
  `);

  await db.exec(`
    CREATE TABLE IF NOT EXISTS daily_progress (
      user_id TEXT NOT NULL,
      date TEXT NOT NULL,
      percent INTEGER DEFAULT 0,
      completed_items INTEGER DEFAULT 0,
      total_items INTEGER DEFAULT 0,
      PRIMARY KEY (user_id, date)
    )
  `);

  try {
    const columns = await db.all('PRAGMA table_info(users)');
    const existing = columns.map((col: any) => col.name);

    if (!existing.includes('goal')) {
      await db.exec('ALTER TABLE users ADD COLUMN goal TEXT');
    }
    if (!existing.includes('productive_times')) {
      await db.exec('ALTER TABLE users ADD COLUMN productive_times TEXT');
    }
    if (!existing.includes('habits')) {
      await db.exec('ALTER TABLE users ADD COLUMN habits TEXT');
    }
    if (!existing.includes('gender')) {
      await db.exec('ALTER TABLE users ADD COLUMN gender TEXT');
    }
    if (!existing.includes('xp')) {
      await db.exec('ALTER TABLE users ADD COLUMN xp INTEGER DEFAULT 0');
    }
    if (!existing.includes('streak')) {
      await db.exec('ALTER TABLE users ADD COLUMN streak INTEGER DEFAULT 0');
    }
  } catch (e) {
    console.error('SQLite migration error:', e);
  }

  console.log('✅ SQLite database initialized.');
})();

app.get('/', (req: Request, res: Response) => {
  res.send('Baseline Backend API with SQLite is running!');
});

// Login endpoint
app.post('/api/auth/login', async (req: Request, res: Response): Promise<any> => {
  const { email, password } = req.body;
  console.log(`[LOGIN] Attempt with email: ${email}`);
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

    res.status(200).json({
      message: 'Progress updated',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        age: user.age,
        goal: user.goal,
        productive_times: user.productive_times,
        habits: user.habits,
        gender: user.gender,
        xp: user.xp ?? 0,
        streak: user.streak ?? 0
      }
    });
  } catch (err) {
    console.error('Database error updating progress:', err);
    res.status(500).json({ error: 'Failed to update progress.' });
  }
});

app.put('/api/auth/daily-progress', async (req: Request, res: Response): Promise<any> => {
  const { id, date, percent, completedItems, totalItems } = req.body;

  if (!id || !date || percent == null) {
    return res.status(400).json({ error: 'User id, date, and percent are required.' });
  }

  try {
    await db.run(
      `
        INSERT INTO daily_progress (user_id, date, percent, completed_items, total_items)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(user_id, date) DO UPDATE SET
          percent = excluded.percent,
          completed_items = excluded.completed_items,
          total_items = excluded.total_items
      `,
      [id, date, percent, completedItems ?? 0, totalItems ?? 0]
    );

    res.status(200).json({
      message: 'Daily progress saved',
      progress: {
        date,
        percent,
        completedItems: completedItems ?? 0,
        totalItems: totalItems ?? 0
      }
    });
  } catch (err) {
    console.error('Database error saving daily progress:', err);
    res.status(500).json({ error: 'Failed to save daily progress.' });
  }
});

app.get('/api/auth/daily-progress/:id', async (req: Request, res: Response): Promise<any> => {
  const { id } = req.params;
  const year = Number(req.query.year);
  const month = Number(req.query.month);

  if (!id || !Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    return res.status(400).json({ error: 'User id, year, and month are required.' });
  }

  const monthPrefix = `${year}-${`${month}`.padStart(2, '0')}`;

  try {
    const rows = await db.all(
      `
        SELECT date, percent
        FROM daily_progress
        WHERE user_id = ? AND date LIKE ?
        ORDER BY date ASC
      `,
      [id, `${monthPrefix}-%`]
    );

    const history = rows.reduce((acc: Record<string, number>, row: { date: string; percent: number }) => {
      acc[row.date] = row.percent;
      return acc;
    }, {});

    res.status(200).json({ history });
  } catch (err) {
    console.error('Database error fetching daily progress:', err);
    res.status(500).json({ error: 'Failed to fetch daily progress.' });
  }
});

// Simulating an AI Agent State Machine
function generateCoachResponse(userMsg: string, history: any[]): { text: string; quickReplies: string[]; suggestedTasks?: any[] } {
  const lowerMsg = userMsg.toLowerCase();

  // Optimization Request Detection
  if (lowerMsg.includes('optimize my plan')) {
    // Extract tasks from message (in a real app, use an LLM to parse)
    // For this simulation, we'll assume the message has the format: "- Task text (P1 @ Evening)"
    const lines = userMsg.split('\n').filter(l => l.startsWith('- '));
    
    // Simulate reasoning collection
    let reasoningBullets: string[] = [];
    let finalTasks: any[] = [];

    lines.forEach((l, i) => {
      const match = l.match(/- (.*?)\s*\((.*?)(?:\s*@\s*(.*))?\)/);
      const text = match ? match[1].trim() : l.replace('- ', '').trim();
      const priorityStr = match ? match[2].trim() : 'P3';
      const timePrefStr = match && match[3] ? match[3].trim().toLowerCase() : '';

      const priority: Priority = priorityStr.includes('P1') ? 'P1' : priorityStr.includes('P2') ? 'P2' : 'P3';
      const type: TaskType = i < 2 ? 'non-negotiable' : 'bonus'; // Simulated split
      
      const isContinuousTask = text.toLowerCase().includes('water') || text.toLowerCase().includes('hydrate') || text.toLowerCase().includes('posture');
      const isQuickTask = text.toLowerCase().includes('meditate') || text.toLowerCase().includes('read');

      if (isContinuousTask) {
        // Expand continuous tasks into multiple daily checkpoints
        const checkpoints = ['10:00', '13:00', '16:00', '19:00'];
        reasoningBullets.push(`Identified "${text}" as a continuous habit. Broken down into steady checkpoints across the day.`);
        
        checkpoints.forEach((time, index) => {
          finalTasks.push({
            id: `suggested_${Date.now()}_${i}_${index}`,
            text: `${text} (Checkpoint ${index + 1})`,
            priority,
            type,
            completed: false,
            xp: CONTINUOUS_TASK_XP,
            timeSlot: time
          });
        });
      } else {
        // Standard task mapping
        let timeSlot = '';
        let assignedRange = '';
        
        // Determine base range from explicit preference
        const hasExplicitTime = /\d/.test(timePrefStr);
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

        if (hasExplicitTime) {
          // Preserve their exact time!
          timeSlot = timePrefStr;
          
          if (timePrefStr.includes('am') || timePrefStr.includes('morning')) {
            assignedRange = 'Morning';
          } else if (timePrefStr.includes('pm') && (timePrefStr.match(/12|1|2|3|4|5/))) {
            assignedRange = 'Afternoon';
          } else {
            assignedRange = 'Evening';
          }
        } else {
          // Generic bucket mapping
          if (timePrefStr.includes('morning') || timePrefStr.includes('am')) {
            assignedRange = 'Morning';
          } else if (timePrefStr.includes('afternoon') || timePrefStr.includes('mid')) {
            assignedRange = 'Afternoon';
          } else if (timePrefStr.includes('evening') || timePrefStr.includes('night') || timePrefStr.includes('pm')) {
            assignedRange = 'Evening';
          } else {
            // Fallback to priority-based routing
            if (priority === 'P1') assignedRange = 'Morning';
            else if (priority === 'P2') assignedRange = 'Afternoon';
            else assignedRange = 'Evening';
          }

          // Assign generic block
          if (assignedRange === 'Morning') {
            timeSlot = isQuickTask ? '08:00 - 08:30' : '09:00 - 11:30';
          } else if (assignedRange === 'Afternoon') {
             timeSlot = isQuickTask ? '13:00 - 13:15' : '14:00 - 16:00';
          } else {
             timeSlot = isQuickTask ? '19:00 - 19:30' : '20:00 - 21:30';
          }
        }

        // Record reasoning
        if (timePrefStr) {
          reasoningBullets.push(`Assigned "${text}" to ${assignedRange} as requested (${timeSlot}).`);
        } else if (priority === 'P1') {
          reasoningBullets.push(`Prioritized "${text}" (P1) for your ${assignedRange} peak focus window (${timeSlot}).`);
        } else if (isQuickTask) {
           reasoningBullets.push(`Scheduled quick recovery task "${text}" for ${assignedRange} (${timeSlot}).`);
        } else {
          reasoningBullets.push(`Slotted bonus task "${text}" into ${assignedRange} (${timeSlot}).`);
        }

        finalTasks.push({
          id: 'suggested_' + Date.now() + i,
          text,
          priority,
          type,
          completed: false,
          xp: getSuggestedTaskXp(type, priority),
          timeSlot
        });
      }
    });

    const reasoningText = reasoningBullets.length > 0 
        ? "Here is the reasoning behind this schedule:\n" + reasoningBullets.map(b => "• " + b).join('\n')
        : "I've restructured it to front-load your deep work.";

    return {
      text: `I've analyzed your priorities and preferences.\n\n${reasoningText}\n\nHow does this optimized schedule look to you?`,
      quickReplies: ["Looks perfect!", "I need to change it"],
      suggestedTasks: finalTasks
    };
  }

  // Scenario 1: User says they are tired
  if (lowerMsg.includes('tired') || lowerMsg.includes('exhausted')) {
    return {
      text: "I hear you. Consistency is about showing up, even when it's hard, but we don't want you to burn out. Let's look at your non-negotiables for today. What's the ONE thing you absolutely must get done?",
      quickReplies: ["Just my baseline habit", "Reschedule the rest", "Give me a micro-task"],
    };
  }

  // Scenario 2: Rescheduling or moving tasks
  if (lowerMsg.includes('reschedule') || lowerMsg.includes('skip') || lowerMsg.includes('tomorrow')) {
    return {
      text: "No problem. Flexibility is key to long-term success. I'll automatically roll today's uncompleted optional tasks over to tomorrow's schedule. Do you want to review tomorrow's plan now?",
      quickReplies: ["Yes, let's plan tomorrow", "No, I'm done for today"],
    };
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
