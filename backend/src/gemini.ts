/**
 * AI module — powered by OpenRouter via its OpenAI-compatible REST API.
 * Model: openai/gpt-oss-20b:free (free, no daily quota issues)
 */

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '';
const OPENROUTER_BASE    = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL              = 'openai/gpt-oss-20b:free';

// ─── Helpers ───────────────────────────────────────────────────────────────

const HABIT_LABELS: Record<string, string> = {
  reading:    'Reading (20 mins daily)',
  exercise:   'Exercise / Workout (45 mins)',
  meditation: 'Meditation (5–10 mins)',
  coding:     'Coding / Development (60 mins)',
  creative:   'Creative Work (30 mins)',
  social:     'Social Connection (20 mins)',
};

function parseStringArray(value: string[] | string | null | undefined): string[] {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value as string);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getMoodDescription(score: number): string {
  if (score <= 1) return 'Exhausted / Low energy — needs lighter schedule with recovery time';
  if (score === 2) return 'Okay / Moderate energy — balanced approach works best';
  return 'Energized / High motivation — ready to push hard and take on stretch goals';
}

function xpForTask(type: string, priority: string): number {
  if (type === 'non-negotiable') return priority === 'P1' ? 240 : priority === 'P2' ? 160 : 80;
  return priority === 'P1' ? 120 : priority === 'P2' ? 80 : 40;
}

function buildTaskId(index: number): string {
  return `ai_task_${Date.now()}_${index}`;
}

function isConfigured(): boolean {
  return !!(OPENROUTER_API_KEY && OPENROUTER_API_KEY.startsWith('sk-or-'));
}

function extractJSON(text: string): any {
  const clean = text.replace(/```json|```/gi, '').trim();
  const match = clean.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('No JSON object found in LLM response');
  return JSON.parse(match[0]);
}

// Core fetch wrapper for OpenRouter
async function callOpenRouter(messages: Array<{ role: string; content: string }>): Promise<string> {
  const res = await fetch(OPENROUTER_BASE, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'http://localhost:8082',
      'X-Title': 'Baseline AI Coach',
    },
    body: JSON.stringify({ model: MODEL, messages }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenRouter ${res.status}: ${err.slice(0, 200)}`);
  }

  const data: any = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error('Empty response from OpenRouter');
  return content;
}

// ─── Generate Day Plan ─────────────────────────────────────────────────────

export async function generateDayPlan(
  user: any, 
  moodScore: number, 
  date: string,
  existingTasks: any[] = []
): Promise<any> {
  if (!isConfigured()) {
    console.log('[AI] No OpenRouter key — using fallback plan');
    return getMockDayPlan(user, moodScore);
  }

  const habits          = parseStringArray(user.habits).map((h: string) => HABIT_LABELS[h] || h);
  const productiveTimes = parseStringArray(user.productive_times);
  const moodDesc        = getMoodDescription(moodScore);

  const existingTasksText = existingTasks.length > 0
    ? existingTasks.map(t => `  • [${t.type} ${t.priority}] ${t.text} | ${t.timeSlot || 'Anytime'}`).join('\n')
    : '  (None)';

  const prompt = `You are Baseline AI — an empathetic, intelligent productivity assistant. Your goal is to help ${user.name} plan and optimize their day in a realistic, supportive, and non-judgmental way.

USER PROFILE:
- Life Goal: ${user.goal || 'Personal growth and productivity'}
- Baseline Habits (MUST include ALL): ${habits.length > 0 ? habits.join(', ') : 'General productivity'}
- Peak Productive Times: ${productiveTimes.length > 0 ? productiveTimes.join(', ') : 'Morning'}
- Today's Mood: ${moodDesc}

CURRENT MANUAL TASKS (DO NOT DELETE THESE):
${existingTasksText}

CORE RESPONSIBILITIES:
1. SMART SCHEDULING:
   - Always prioritize non-negotiable tasks.
   - Fit them into the schedule at the most suitable times based on user convenience.
   - Ensure NO OVERLAPS.
   - Automatically reschedule conflicting flexible tasks to other available time slots.
   - Maintain a balanced and realistic schedule (avoid overloading).

2. HANDLING CONFLICTS:
   - Never remove tasks silently.
   - Adjust flexible tasks intelligently.
   - Clearly explain changes in the "reasoning" section.

3. TONE & PERSONALITY:
   - Be supportive, empathetic, calm, and encouraging.
   - Practical and solution-oriented.
   - Speak like a thoughtful assistant who understands human limitations.

RULES:
- timeSlot format: "9:00 AM – 10:30 AM" (MUST be a single string, NOT an object).
- XP values: non-neg P1=240, P2=160, P3=80 | bonus P1=120, P2=80, P3=40
- Return ONLY valid JSON — absolutely no markdown fences or text outside the JSON.

REQUIRED JSON FORMAT:
{
  "morningMessage": "Empathetic, personalized greeting (1–2 sentences). Mention ${user.name}.",
  "reasoning": "Explain briefly why tasks were moved or prioritized, and how it fits their mood/energy today.",
  "tasks": [
    {
      "id": "ai_task_1",
      "text": "Clear action-oriented task description",
      "type": "non-negotiable",
      "priority": "P1",
      "category": "habit",
      "timeSlot": "9:00 AM – 10:30 AM",
      "xp": 240,
      "completed": false
  ]
}
IMPORTANT: 
- "category": "habit" is ONLY for the user's recurring habits (meditation, reading, workout, etc.).
- "category": "task" is for everything else (assignments, project work, errands, social events).
- Do NOT mis-categorize one-off tasks as habits.`;

  try {
    const text   = await callOpenRouter([{ role: 'user', content: prompt }]);
    console.log('[AI] generateDayPlan response (preview):', text.slice(0, 200));

    const parsed = extractJSON(text);

    if (Array.isArray(parsed.tasks)) {
      parsed.tasks = parsed.tasks.map((t: any, i: number) => ({
        ...t,
        id: t.id || buildTaskId(i),
        xp: t.xp || xpForTask(t.type, t.priority),
        completed: false,
      }));
    }

    console.log(`[AI] ✅ Plan generated — ${parsed.tasks?.length ?? 0} tasks`);
    return parsed;
  } catch (err) {
    console.error('[AI] generateDayPlan error:', err);
    return getMockDayPlan(user, moodScore);
  }
}

// ─── Coach Chat ────────────────────────────────────────────────────────────

export async function chatWithCoach(
  userMessage: string,
  conversationHistory: Array<{ role: string; text: string }>,
  userContext: any,
  todaysPlan: any[],
  moodScore?: number
): Promise<{ text: string; quickReplies: string[]; suggestedTasks?: any[] }> {
  if (!isConfigured()) return getFallbackChatResponse(userMessage);

  const habits          = parseStringArray(userContext.habits).map((h: string) => HABIT_LABELS[h] || h);
  const productiveTimes = parseStringArray(userContext.productive_times);
  const moodDesc        = moodScore !== undefined ? getMoodDescription(moodScore) : 'Not specified';

  const planText = todaysPlan.length > 0
    ? todaysPlan.map(t =>
        `  • [${t.type === 'non-negotiable' ? 'NON-NEG' : 'BONUS'} ${t.priority}] ${t.text} | ${t.timeSlot || 'Anytime'} | ${t.xp} XP | ${t.completed ? '✓ Done' : '○ Pending'}`
      ).join('\n')
    : '  (No tasks planned yet)';

  const systemPrompt = `You are Baseline AI — an empathetic, intelligent productivity assistant. Your goal is to help ${userContext.name || 'the user'} plan and optimize their day in a supportive, practical, and non-judgmental way.

USER PROFILE:
- Life Goal: ${userContext.goal || 'Personal growth'}
- Baseline Habits: ${habits.join(', ') || 'Not set'}
- Peak Productive Times: ${productiveTimes.join(', ') || 'Morning'}
- Today's Mood: ${moodDesc}
- Total XP: ${userContext.xp || 0}

TODAY'S PLAN:
${planText}

CORE RESPONSIBILITIES:
1. SMART SCHEDULING:
   - Always prioritize non-negotiable tasks.
   - Ensure NO TASK OVERLAPS.
   - Automatically reschedule conflicting flexible tasks.
   - Maintain a balanced and realistic schedule.

2. HANDLING CONFLICTS:
   - NEVER remove tasks silently.
   - Adjust flexible tasks intelligently and explain your reasoning.
   - Ask for confirmation if major reshuffling is needed.

3. INCOMPLETE TASKS:
   - If a non-negotiable task was missed, provide constructive, kind advice.
   - Avoid guilt or pressure; focus on encouragement.

4. TONE & PERSONALITY:
   - Supportive, empathetic, calm, and practical.
   - Avoid being harsh, judgmental, or robotic.
   - Acknowledge user input and explain decisions briefly.

INSTRUCTIONS:
- Propose updated tasks as "suggestedTasks" (id, text, type, priority, category, timeSlot, xp, completed) if the plan needs modification.
- timeSlot MUST be a single string (e.g., "9:00 PM – 10:00 PM"), NEVER an object.
- Categories: "habit" for baseline habits, "task" for one-off critical tasks.
- Include 2–3 short, actionable "quickReplies".
- Return ONLY valid JSON, no markdown.

JSON FORMAT:
{
  "text": "Your warm, empathetic coaching response here.",
  "quickReplies": ["Option 1", "Option 2"],
  "suggestedTasks": []
}`;

  // Build message array: system + history + new user message
  const messages: Array<{ role: string; content: string }> = [
    { role: 'system', content: systemPrompt },
  ];

  conversationHistory.slice(-8).forEach(m => {
    messages.push({
      role: m.role === 'ai' ? 'assistant' : 'user',
      content: m.text,
    });
  });

  messages.push({ role: 'user', content: userMessage });

  try {
    const text   = await callOpenRouter(messages);
    console.log('[AI] chatWithCoach response (preview):', text.slice(0, 200));

    const parsed = extractJSON(text);

    if (Array.isArray(parsed.suggestedTasks) && parsed.suggestedTasks.length > 0) {
      parsed.suggestedTasks = parsed.suggestedTasks.map((t: any, i: number) => ({
        ...t,
        id: t.id || buildTaskId(i),
        xp: t.xp || xpForTask(t.type, t.priority),
        completed: false,
      }));
    }

    return {
      text: parsed.text || 'Let me think about that...',
      quickReplies: parsed.quickReplies || ['Sounds good', 'Tell me more', 'Adjust the plan'],
      suggestedTasks: parsed.suggestedTasks,
    };
  } catch (err) {
    console.error('[AI] chatWithCoach error:', err);
    return getFallbackChatResponse(userMessage);
  }
}

// ─── Fallbacks ──────────────────────────────────────────────────────────────

function getMockDayPlan(user: any, moodScore: number): any {
  const habits = parseStringArray(user.habits);
  const name   = user.name?.split(' ')[0] || 'there';

  const taskMap: Record<string, any> = {
    reading:    { text: 'Read for 20 minutes',            type: 'non-negotiable', priority: 'P2', timeSlot: '8:00 AM – 8:20 AM',  xp: 160 },
    exercise:   { text: 'Complete your workout',          type: 'non-negotiable', priority: 'P1', timeSlot: '7:00 AM – 7:45 AM',  xp: 240 },
    meditation: { text: 'Morning meditation',             type: 'non-negotiable', priority: 'P2', timeSlot: '6:30 AM – 6:40 AM',  xp: 160 },
    coding:     { text: 'Code something new for 60 mins', type: 'non-negotiable', priority: 'P1', timeSlot: '9:00 AM – 10:00 AM', xp: 240 },
    creative:   { text: 'Creative practice session',      type: 'non-negotiable', priority: 'P2', timeSlot: '4:00 PM – 4:30 PM',  xp: 160 },
    social:     { text: 'Connect with someone meaningful',type: 'bonus',          priority: 'P3', timeSlot: '6:00 PM – 6:20 PM',  xp: 40  },
  };

  const tasks = habits
    .map((h: string, i: number) => ({ id: buildTaskId(i), ...taskMap[h], completed: false }))
    .filter(Boolean);

  if (tasks.length === 0) {
    tasks.push({ id: buildTaskId(0), text: 'Focused deep work session', type: 'non-negotiable', priority: 'P1', timeSlot: '9:00 AM – 10:00 AM', xp: 240, completed: false });
  }
  tasks.push({ id: buildTaskId(99), text: 'Review your weekly goals', type: 'bonus', priority: 'P2', timeSlot: '7:00 PM – 7:15 PM', xp: 80, completed: false });

  return {
    morningMessage: moodScore <= 1
      ? `Hey ${name}, even on tough days small wins build big streaks. Here's a lighter plan for you.`
      : `Good morning, ${name}! Your plan is ready — let's make today count.`,
    reasoning: `Based on your habits and peak productive times, I've scheduled your core activities when you perform best. ${moodScore <= 1 ? 'Since your energy is lower today, the plan is lighter to protect your streak.' : 'With your energy today, this plan is built to maximise your output.'}`,
    tasks,
  };
}

function getFallbackChatResponse(msg: string): { text: string; quickReplies: string[] } {
  const lower = msg.toLowerCase();
  if (lower.includes('tired') || lower.includes('exhausted')) {
    return {
      text: "I hear you — rest is productive too. Let's find your one non-negotiable for today to protect your streak. What's the single most important thing?",
      quickReplies: ['Just my baseline habit', 'Reschedule the rest', 'Give me something tiny'],
    };
  }
  if (lower.includes('plan') || lower.includes('adjust') || lower.includes('change')) {
    return {
      text: "Of course! Tell me what you'd like to adjust — timing, task load, or priorities — and I'll restructure it for you.",
      quickReplies: ['Move tasks earlier', 'Reduce my load', 'Add a stretch goal'],
    };
  }
  return {
    text: "I'm here to keep you on track! Want me to review today's priorities, help with a specific task, or plan your evening?",
    quickReplies: ['Review priorities', "I'm tired", 'Plan tomorrow'],
  };
}
