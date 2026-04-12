import * as dotenv from 'dotenv';
dotenv.config();

import express, { Request, Response } from 'express';
import cors from 'cors';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { generateDayPlan, chatWithCoach } from './gemini';

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Global request logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  if (req.method === 'POST') {
    console.log('Body:', JSON.stringify({ ...req.body, password: req.body.password ? '****' : undefined }));
  }
  next();
});

// Initialize SQLite database
let db: any;
(async () => {
  db = await open({
    filename: path.join(__dirname, '../database.sqlite'),
    driver: sqlite3.Database
  });

  // Users table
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

  // Daily plans table (new)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS daily_plans (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      date TEXT NOT NULL,
      mood INTEGER DEFAULT 2,
      morning_message TEXT,
      reasoning TEXT,
      tasks TEXT,
      chat_history TEXT,
      created_at TEXT,
      updated_at TEXT,
      UNIQUE(user_id, date)
    )
  `);

  // Migrate users table columns
  try {
    const columns = await db.all('PRAGMA table_info(users)');
    const existing = columns.map((col: any) => col.name);

    const migrations: Record<string, string> = {
      goal: 'TEXT',
      productive_times: 'TEXT',
      habits: 'TEXT',
      gender: 'TEXT',
      xp: 'INTEGER DEFAULT 0',
      streak: 'INTEGER DEFAULT 0',
    };

    for (const [col, type] of Object.entries(migrations)) {
      if (!existing.includes(col)) {
        await db.exec(`ALTER TABLE users ADD COLUMN ${col} ${type}`);
      }
    }
  } catch (e) {
    console.error('SQLite migration error:', e);
  }

  console.log('✅ SQLite database initialized (users + daily_plans).');
})();

// ─── Helpers ──────────────────────────────────────────────────────────────

function formatUserResponse(user: any) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    age: user.age,
    goal: user.goal,
    productive_times: user.productive_times,
    habits: user.habits,
    gender: user.gender,
    xp: user.xp ?? 0,
    streak: user.streak ?? 0,
  };
}

function todayDate() {
  return new Date().toISOString().split('T')[0]; // YYYY-MM-DD
}

// ─── Health check ─────────────────────────────────────────────────────────

app.get('/', (_req: Request, res: Response) => {
  res.send('Baseline Backend API with SQLite + Gemini AI is running!');
});

// ─── Auth endpoints ────────────────────────────────────────────────────────

app.post('/api/auth/login', async (req: Request, res: Response): Promise<any> => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

  try {
    const user = await db.get('SELECT * FROM users WHERE email = ?', email);
    if (!user) return res.status(401).json({ error: 'Account not found. Please sign up first.' });
    if (user.password !== password) return res.status(401).json({ error: 'Incorrect password.' });

    res.status(200).json({ message: 'Login successful', user: formatUserResponse(user), token: 'dummy_jwt_token_12345' });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/debug/users', async (req: Request, res: Response) => {
  try {
    const users = await db.all('SELECT id, name, email FROM users');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

app.post('/api/auth/signup', async (req: Request, res: Response): Promise<any> => {
  const { name, email, password, age, gender } = req.body;
  if (!name || !email || !password || !gender) return res.status(400).json({ error: 'Name, email, password, and gender are required' });

  try {
    const existingUser = await db.get('SELECT * FROM users WHERE email = ?', email);
    if (existingUser) return res.status(409).json({ error: 'An account with this email already exists.' });

    const newId = 'usr_' + Math.floor(Math.random() * 1000000);
    await db.run(
      'INSERT INTO users (id, name, email, password, age, gender, xp, streak) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [newId, name, email, password, age || '0', gender, 0, 0]
    );

    res.status(201).json({ message: 'Signup successful', user: { id: newId, name, email, age, gender }, token: 'dummy_jwt_token_67890' });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ error: 'Failed to create account.' });
  }
});

app.post('/api/auth/onboarding', async (req: Request, res: Response): Promise<any> => {
  const { id, goal, productive_times, habits } = req.body;
  if (!id) return res.status(400).json({ error: 'User ID is required' });

  try {
    await db.run(
      'UPDATE users SET goal = ?, productive_times = ?, habits = ? WHERE id = ?',
      [goal || '', JSON.stringify(productive_times || []), JSON.stringify(habits || []), id]
    );
    const user = await db.get('SELECT * FROM users WHERE id = ?', id);
    res.status(200).json({ message: 'Onboarding complete', user: formatUserResponse(user) });
  } catch (err) {
    console.error('Onboarding error:', err);
    res.status(500).json({ error: 'Failed to update preferences.' });
  }
});

app.post('/api/auth/progress', async (req: Request, res: Response): Promise<any> => {
  const { id, xp, streak } = req.body;
  if (!id || xp == null || streak == null) return res.status(400).json({ error: 'User id, xp, and streak are required.' });

  try {
    await db.run('UPDATE users SET xp = ?, streak = ? WHERE id = ?', [xp, streak, id]);
    const user = await db.get('SELECT * FROM users WHERE id = ?', id);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.status(200).json({ message: 'Progress updated', user: formatUserResponse(user) });
  } catch (err) {
    console.error('Progress error:', err);
    res.status(500).json({ error: 'Failed to update progress.' });
  }
});

// ─── Daily Plan endpoints ──────────────────────────────────────────────────

/**
 * GET /api/plans/today?userId=xxx&date=YYYY-MM-DD
 * Returns today's plan if it already exists (so the modal won't re-show)
 */
app.get('/api/plans/today', async (req: Request, res: Response): Promise<any> => {
  const { userId, date } = req.query;
  if (!userId) return res.status(400).json({ error: 'userId is required' });

  const planDate = (date as string) || todayDate();

  try {
    const plan = await db.get('SELECT * FROM daily_plans WHERE user_id = ? AND date = ?', [userId, planDate]);
    if (!plan) return res.status(200).json({ exists: false });

    res.status(200).json({
      exists: true,
      mood: plan.mood,
      morningMessage: plan.morning_message,
      reasoning: plan.reasoning,
      tasks: JSON.parse(plan.tasks || '[]'),
    });
  } catch (err) {
    console.error('Fetch today plan error:', err);
    res.status(500).json({ error: 'Failed to fetch plan.' });
  }
});

/**
 * POST /api/ai/plan
 * Body: { userId, moodScore (1-3), date? }
 * Calls Gemini to generate a personalized day plan. Saves to DB.
 */
app.post('/api/ai/plan', async (req: Request, res: Response): Promise<any> => {
  const { userId, moodScore, date, existingTasks } = req.body;
  if (!userId || moodScore == null) return res.status(400).json({ error: 'userId and moodScore are required' });

  const planDate = date || todayDate();

  try {
    const user = await db.get('SELECT * FROM users WHERE id = ?', userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    console.log(`[AI PLAN] Generating for user ${userId} | mood: ${moodScore} | date: ${planDate} | existingTasks: ${existingTasks?.length ?? 0}`);

    const planData = await generateDayPlan(user, moodScore, planDate, existingTasks || []);

    const planId = 'plan_' + Date.now();
    const now = new Date().toISOString();

    await db.run(
      `INSERT INTO daily_plans (id, user_id, date, mood, morning_message, reasoning, tasks, chat_history, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id, date) DO UPDATE SET
         mood = excluded.mood,
         morning_message = excluded.morning_message,
         reasoning = excluded.reasoning,
         tasks = excluded.tasks,
         updated_at = excluded.updated_at`,
      [
        planId,
        userId,
        planDate,
        moodScore,
        planData.morningMessage || '',
        planData.reasoning || '',
        JSON.stringify(planData.tasks || []),
        JSON.stringify([]),
        now,
        now,
      ]
    );

    console.log(`[AI PLAN] ✅ Plan generated with ${planData.tasks?.length || 0} tasks`);

    res.status(200).json({
      morningMessage: planData.morningMessage,
      reasoning: planData.reasoning,
      tasks: planData.tasks || [],
    });
  } catch (err) {
    console.error('[AI PLAN] Error:', err);
    res.status(500).json({ error: 'Failed to generate plan.' });
  }
});

/**
 * POST /api/plans/save
 * Body: { userId, date?, tasks[] }
 * Saves/updates the task list for today (e.g., after user edits).
 */
app.post('/api/plans/save', async (req: Request, res: Response): Promise<any> => {
  const { userId, tasks, date } = req.body;
  if (!userId) return res.status(400).json({ error: 'userId is required' });

  const planDate = date || todayDate();

  try {
    await db.run(
      `UPDATE daily_plans SET tasks = ?, updated_at = ? WHERE user_id = ? AND date = ?`,
      [JSON.stringify(tasks || []), new Date().toISOString(), userId, planDate]
    );
    res.status(200).json({ message: 'Plan saved.' });
  } catch (err) {
    console.error('Save plan error:', err);
    res.status(500).json({ error: 'Failed to save plan.' });
  }
});

// ─── AI Coach Chat (upgraded with Gemini) ─────────────────────────────────

app.post('/api/coach/chat', async (req: Request, res: Response): Promise<any> => {
  const { message, history, userId, todaysPlan, moodScore } = req.body;
  if (!message) return res.status(400).json({ error: 'Message text is required' });

  try {
    let userContext: any = { name: 'User', goal: '', habits: [], productive_times: [], xp: 0 };
    if (userId) {
      const user = await db.get('SELECT * FROM users WHERE id = ?', userId);
      if (user) userContext = user;
    }

    console.log(`[COACH CHAT] User ${userId}: "${message.substring(0, 80)}..."`);

    const responseData = await chatWithCoach(
      message,
      history || [],
      userContext,
      todaysPlan || [],
      moodScore
    );

    const aiMessage = {
      id: 'ai_' + Date.now(),
      role: 'ai',
      text: responseData.text,
      timestamp: new Date().toISOString(),
      metadata: responseData.suggestedTasks && responseData.suggestedTasks.length > 0
        ? { suggestedTasks: responseData.suggestedTasks }
        : undefined,
    };

    res.status(200).json({ message: aiMessage, quickReplies: responseData.quickReplies });
  } catch (err) {
    console.error('[COACH CHAT] Error:', err);
    res.status(500).json({ error: 'Failed to generate coaching response.' });
  }
});

// ─── Scheduler Optimize endpoint (kept for compatibility) ─────────────────

app.post('/api/scheduler/optimize', async (req: Request, res: Response): Promise<any> => {
  const { tasks, userId } = req.body;
  console.log(`[SCHEDULER OPTIMIZE] For User ID: ${userId}`);

  try {
    await new Promise(resolve => setTimeout(resolve, 500));
    const nonNegotiables = tasks.filter((t: any) => t.type === 'non-negotiable');
    let advice = "I've reviewed your plan. ";

    if (nonNegotiables.length > 3) {
      advice += "You have a lot of non-negotiables today — consider demoting one to keep things manageable.";
    } else if (nonNegotiables.length === 0) {
      advice += "You haven't set any non-negotiables yet! Pick one core task to anchor your focus.";
    } else {
      const p1 = nonNegotiables.find((t: any) => t.priority === 'P1');
      advice += p1 ? `Your P1 task "${p1.text}" is the perfect anchor for your day. ` : "Good start! Try setting a P1 priority for clarity. ";
    }

    res.status(200).json({ advice });
  } catch (err) {
    console.error('Optimizer error:', err);
    res.status(500).json({ error: 'Failed to optimize plan.' });
  }
});

// ─── Start server ──────────────────────────────────────────────────────────

app.listen(port, () => {
  const hasKey = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here';
  console.log(`🚀 Baseline backend running at http://localhost:${port}`);
  console.log(`🤖 Gemini AI: ${hasKey ? '✅ Connected' : '⚠️  No API key — using fallback responses'}`);
});
