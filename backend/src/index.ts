import express, { Request, Response } from 'express';
import cors from 'cors';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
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
      gender TEXT
    )
  `);

  try {
    // Basic auto-migration
    await db.exec('ALTER TABLE users ADD COLUMN goal TEXT');
    await db.exec('ALTER TABLE users ADD COLUMN productive_times TEXT');
    await db.exec('ALTER TABLE users ADD COLUMN habits TEXT');
    await db.exec('ALTER TABLE users ADD COLUMN gender TEXT');
  } catch (e) {
    // Columns already exist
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

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const user = await db.get('SELECT * FROM users WHERE email = ?', email);

    if (!user) {
      return res.status(401).json({ error: 'Account not found. Please sign up first.' });
    }

    if (user.password !== password) {
      return res.status(401).json({ error: 'Incorrect password.' });
    }

    // Success
    console.log(`[LOGIN SUCCESS] ${email}`);
    res.status(200).json({
      message: 'Login successful',
      user: { id: user.id, name: user.name, email: user.email, age: user.age, goal: user.goal, productive_times: user.productive_times, habits: user.habits, gender: user.gender },
      token: 'dummy_jwt_token_12345'
    });
  } catch (err) {
    console.error('Database error during login:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Signup endpoint
app.post('/api/auth/signup', async (req: Request, res: Response): Promise<any> => {
  const { name, email, password, age, gender } = req.body;
  console.log(`[SIGNUP] Attempt with email: ${email}`);

  if (!name || !email || !password || !gender) {
    return res.status(400).json({ error: 'Name, email, password, and gender are required' });
  }

  try {
    // Check if user already exists
    const existingUser = await db.get('SELECT * FROM users WHERE email = ?', email);
    if (existingUser) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const newId = 'usr_' + Math.floor(Math.random() * 1000000);
    
    await db.run(
      'INSERT INTO users (id, name, email, password, age, gender) VALUES (?, ?, ?, ?, ?, ?)',
      [newId, name, email, password, age || '0', gender]
    );

    console.log(`[SIGNUP SUCCESS] ${email}`);
    res.status(201).json({
      message: 'Signup successful',
      user: { id: newId, name, email, age, gender },
      token: 'dummy_jwt_token_67890'
    });
  } catch (err) {
    console.error('Database error during signup:', err);
    res.status(500).json({ error: 'Failed to create account.' });
  }
});

// Onboarding Questionnaire Endpoint
app.post('/api/auth/onboarding', async (req: Request, res: Response): Promise<any> => {
  const { id, goal, productive_times, habits } = req.body;
  console.log(`[ONBOARDING UPDATE] For User ID: ${id}`);

  if (!id) {
    return res.status(400).json({ error: 'User ID is required' });
  }

  try {
    await db.run(
      'UPDATE users SET goal = ?, productive_times = ?, habits = ? WHERE id = ?',
      [goal || '', JSON.stringify(productive_times || []), JSON.stringify(habits || []), id]
    );

    const user = await db.get('SELECT * FROM users WHERE id = ?', id);

    res.status(200).json({
      message: 'Onboarding complete',
      user: { id: user.id, name: user.name, email: user.email, age: user.age, goal: user.goal, productive_times: user.productive_times, habits: user.habits, gender: user.gender }
    });
  } catch (err) {
    console.error('Database error during onboarding update:', err);
    res.status(500).json({ error: 'Failed to update preferences.' });
  }
});

// Simulating an AI Agent State Machine
function generateCoachResponse(userMsg: string, history: any[]): { text: string; quickReplies: string[] } {
  const lowerMsg = userMsg.toLowerCase();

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
  }

  // Scenario 3: Planning tomorrow / rollover
  if (lowerMsg.includes('plan tomorrow') || lowerMsg.includes('next day')) {
    return {
      text: "Great! Looking at yesterday's data, you postponed 'Reading' and 'Meditation'. Should we add those as non-negotiables for tomorrow, or keep them as bonus tasks?",
      quickReplies: ["Make them non-negotiable", "Keep them as bonus", "Drop them"],
    };
  }

  // Scenario 4: Negotiables vs Non-Negotiables
  if (lowerMsg.includes('negotiable') || lowerMsg.includes('plan') || lowerMsg.includes('schedule')) {
    return {
      text: "To build a rock-solid schedule, we need to separate your 'Non-Negotiables' (must-do's) from your 'Negotiables' (nice-to-do's). Tell me, what are 2 things you absolutely cannot skip today?",
      quickReplies: ["Work out & Code", "Read & Meditate"],
    };
  }

  // Scenario 5: Just baseline habit
  if (lowerMsg.includes('baseline habit') || lowerMsg.includes('micro')) {
    return {
      text: "Perfect. 5 minutes of your core habit is all it takes to keep the streak alive and protect your Baseline identity. Go do it now—I'll be here to track your XP when you're done! 🚀",
      quickReplies: ["Done!", "I need a timer"],
    };
  }

  // Fallback Catch-all
  return {
    text: "That's an interesting approach! As your coach, my goal is to ensure you hit your non-negotiables while keeping your schedule balanced. Do you want to review your priorities for today, or do you have a specific task giving you friction?",
    quickReplies: ["Review priorities", "I'm tired", "Plan tomorrow"],
  };
}

// AI Coach Chat Endpoint
app.post('/api/coach/chat', async (req: Request, res: Response): Promise<any> => {
  const { message, history, userId } = req.body;
  console.log(`[COACH CHAT] Incoming message from user ${userId}: "${message}"`);

  if (!message) {
    return res.status(400).json({ error: 'Message text is required' });
  }

  try {
    // 1. In a production app with a real LLM, we would pass `history` and `message` to OpenAI/Gemini here.
    //    e.g. const aiResponse = await openai.chat.completions.create({ messages: [...] });

    // 2. Here, we use our Simulated Agent Logic
    // We add an artificial delay to simulate "typing" or "thinking" time for a realistic feel.
    await new Promise(resolve => setTimeout(resolve, 1500));

    const responseData = generateCoachResponse(message, history || []);

    const aiMessage = {
      id: 'ai_' + Date.now(),
      role: 'ai',
      text: responseData.text,
      timestamp: new Date().toISOString()
    };

    res.status(200).json({
      message: aiMessage,
      quickReplies: responseData.quickReplies
    });

  } catch (err) {
    console.error('Error handling AI chat:', err);
    res.status(500).json({ error: 'Failed to generate coaching response.' });
  }
});

app.listen(port, () => {
  console.log(`🚀 Backed up by SQLite DB running at http://localhost:${port}`);
});
