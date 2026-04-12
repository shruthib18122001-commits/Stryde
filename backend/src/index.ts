import express, { Request, Response } from 'express';
import cors from 'cors';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { CONTINUOUS_TASK_XP, getSuggestedTaskXp, Priority, TaskType } from './progression';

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
      },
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
      'INSERT INTO users (id, name, email, password, age, gender, xp, streak) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [newId, name, email, password, age || '0', gender, 0, 0]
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
      user: { id: user.id, name: user.name, email: user.email, age: user.age, goal: user.goal, productive_times: user.productive_times, habits: user.habits, gender: user.gender, xp: user.xp ?? 0, streak: user.streak ?? 0 }
    });
  } catch (err) {
    console.error('Database error during onboarding update:', err);
    res.status(500).json({ error: 'Failed to update preferences.' });
  }
});

app.post('/api/auth/progress', async (req: Request, res: Response): Promise<any> => {
  const { id, xp, streak } = req.body;
  if (!id || xp == null || streak == null) {
    return res.status(400).json({ error: 'User id, xp, and streak are required.' });
  }

  try {
    await db.run('UPDATE users SET xp = ?, streak = ? WHERE id = ?', [xp, streak, id]);
    const user = await db.get('SELECT * FROM users WHERE id = ?', id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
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
      timestamp: new Date().toISOString(),
      metadata: responseData.suggestedTasks ? { suggestedTasks: responseData.suggestedTasks } : undefined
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

// Scheduler Optimization Endpoint
app.post('/api/scheduler/optimize', async (req: Request, res: Response): Promise<any> => {
  const { tasks, userId } = req.body;
  console.log(`[SCHEDULER OPTIMIZE] For User ID: ${userId}`);

  try {
    // Artificial delay for realism
    await new Promise(resolve => setTimeout(resolve, 2000));

    const nonNegotiables = tasks.filter((t: any) => t.type === 'non-negotiable');
    const bonus = tasks.filter((t: any) => t.type === 'bonus');

    let advice = "I've reviewed your plan. ";
    
    if (nonNegotiables.length > 3) {
      advice += "You have a lot of non-negotiables today. Consider demoting one to a bonus task to ensure you hit your P1 priority.";
    } else if (nonNegotiables.length === 0) {
      advice += "You haven't set any non-negotiables yet! Pick one core task to ground your focus.";
    } else {
      const p1 = nonNegotiables.find((t: any) => t.priority === 'P1');
      if (p1) {
        advice += `Your P1 task "${p1.text}" is the perfect anchor for your day. `;
      } else {
        advice += "Good start! Try setting a P1 priority for clarity. ";
      }
    }

    if (bonus.length > 0) {
      advice += `I suggest tackling your bonus tasks only after your non-negotiables are completed to protect your energy.`;
    }

    res.status(200).json({ advice });
  } catch (err) {
    console.error('Error during scheduler optimization:', err);
    res.status(500).json({ error: 'Failed to optimize plan.' });
  }
});

app.listen(port, () => {
  console.log(`🚀 Backed up by SQLite DB running at http://localhost:${port}`);
});
