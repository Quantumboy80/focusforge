const Anthropic = require('@anthropic-ai/sdk');
 
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
 
// ─── Constants ───────────────────────────────────────────────────────────────
const MODEL = 'claude-sonnet-4-20250514';
const MAX_TOKENS = 1024;
 
// Max characters of session history we send. At ~4 chars/token, 3000 chars ≈
// 750 tokens — leaves plenty of room for the system prompt + response.
const MAX_HISTORY_CHARS = 3000;
 
// ─── System prompt ────────────────────────────────────────────────────────────
const PLANNER_SYSTEM_PROMPT = `You are FocusForge's AI study planner. Your job is to generate a concise, realistic daily study plan for a student based on their active goals and recent study history.
 
Rules:
- Return ONLY valid JSON. No markdown, no explanation, no preamble.
- Generate exactly 2–4 tasks. Never more, never fewer.
- Each task must link to one of the user's goals (use the goal _id exactly as given).
- estimatedMins must be between 20 and 90.
- The rationale field must be ONE sentence explaining why this specific plan fits today.
- If the user has been avoiding a topic (low session count vs goal weight), prioritise it.
- If yesterday's completion was < 50%, make today lighter (smaller estimatedMins totals).
- If the user just hit a 7-day streak, add one slightly harder task as a challenge.
 
JSON schema to return:
{
  "tasks": [
    {
      "title": "string — specific and actionable, e.g. 'Solve 3 medium graph BFS problems on LeetCode'",
      "goalId": "string — MongoDB ObjectId of the related goal",
      "topic": "string — subtopic, e.g. 'BFS / DFS', 'React hooks', 'OS scheduling'",
      "estimatedMins": number,
      "difficulty": "easy" | "medium" | "hard",
      "resourceHint": "string — one free URL or resource name, e.g. 'LeetCode #200, #133' or 'CS50 Week 4 lecture'"
    }
  ],
  "rationale": "string — one sentence personalised reason for this plan",
  "totalMins": number
}`;
 
// ─── Helpers ──────────────────────────────────────────────────────────────────
 
/**
 * Trim session history to avoid blowing the context window.
 * We summarise older sessions and keep recent ones verbatim.
 */
function buildHistorySummary(recentSessions, streakData) {
  if (!recentSessions.length) return 'No study sessions recorded yet. This is their first plan.';
 
  // Keep last 7 sessions, summarise the rest
  const sessions = recentSessions.slice(0, 7);
  const lines = sessions.map((s) => {
    const date = new Date(s.startedAt).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' });
    return `- ${date}: studied "${s.topic || s.goalTitle}" for ${s.durationMins}min (mood: ${s.mood}/5)`;
  });
 
  const summary = lines.join('\n');
  const truncated = summary.length > MAX_HISTORY_CHARS
    ? summary.slice(0, MAX_HISTORY_CHARS) + '...'
    : summary;
 
  return `Current streak: ${streakData.currentStreak} days (longest: ${streakData.longestStreak})
Recent sessions (newest first):
${truncated}`;
}
 
/**
 * Build the user-facing prompt with all context.
 */
function buildUserPrompt({ user, goals, recentSessions, streakData, yesterdayCompletion, todayDate }) {
  const goalsText = goals.map((g) => (
    `- Goal ID: ${g._id}
  Title: "${g.title}" (${g.category})
  Topics: ${g.topics.join(', ') || 'general'}
  Daily target: ${g.dailyMinutes} minutes
  Target date: ${new Date(g.targetDate).toLocaleDateString('en-IN')}`
  )).join('\n\n');
 
  const history = buildHistorySummary(recentSessions, streakData);
 
  return `Generate a study plan for ${user.name || 'this student'} for ${todayDate}.
 
ACTIVE GOALS:
${goalsText}
 
STUDY HISTORY:
${history}
 
Yesterday's plan completion: ${yesterdayCompletion !== null ? yesterdayCompletion + '%' : 'No plan existed'}
 
Generate the JSON plan now.`;
}
 
// ─── Main exported function ───────────────────────────────────────────────────
 
/**
 * Generate a personalised daily study plan via Claude API.
 *
 * @param {object} context
 * @param {object} context.user              - { _id, name }
 * @param {object[]} context.goals           - active Goal documents
 * @param {object[]} context.recentSessions  - last N StudySession documents
 * @param {object} context.streakData        - Streak document
 * @param {number|null} context.yesterdayCompletion - 0–100 or null
 * @param {string} context.todayDate         - "YYYY-MM-DD"
 *
 * @returns {Promise<{ tasks, rationale, totalMins }>}
 */
async function generateDailyPlan(context) {
  const userPrompt = buildUserPrompt(context);
 
  let raw;
  try {
    const message = await client.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system: PLANNER_SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userPrompt }],
    });
 
    raw = message.content[0]?.text;
    if (!raw) throw new Error('Empty response from Claude API');
  } catch (err) {
    // Surface the error with context so the worker can decide whether to retry
    err.message = `Claude API call failed: ${err.message}`;
    throw err;
  }
 
  // ── Parse + validate JSON ──────────────────────────────────────────────────
  let parsed;
  try {
    // Strip accidental markdown fences if the model misbehaves
    const cleaned = raw.replace(/```json|```/g, '').trim();
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error(`Claude returned non-JSON response: ${raw.slice(0, 200)}`);
  }
 
  // Basic shape validation — fail loudly so the worker retries
  if (!Array.isArray(parsed.tasks) || parsed.tasks.length < 2) {
    throw new Error(`Invalid plan shape: expected 2–4 tasks, got ${parsed.tasks?.length}`);
  }
 
  // Clamp estimatedMins to safe range in case the model drifts
  parsed.tasks = parsed.tasks.map((t) => ({
    ...t,
    estimatedMins: Math.min(Math.max(t.estimatedMins || 30, 20), 90),
    done: false,
  }));
 
  parsed.totalMins = parsed.tasks.reduce((sum, t) => sum + t.estimatedMins, 0);
 
  return parsed;
}
 
/**
 * Generate a short evening AI reflection (called separately, not queued).
 *
 * @param {{ userName, tasksCompleted, totalMins, mood, goalTitles }} data
 * @returns {Promise<string>} — one or two sentence insight
 */
async function generateEveningReflection({ userName, tasksCompleted, totalMins, mood, goalTitles }) {
  const prompt = `A student named ${userName} just finished their study session.
Tasks completed: ${tasksCompleted}
Total study time: ${totalMins} minutes
Self-rated mood: ${mood}/5
Goals they worked on: ${goalTitles.join(', ')}
 
Write ONE or TWO sentences of genuine, personalised encouragement or honest advice. 
Be specific — reference their goals or time. Don't be generic. Return plain text only.`;
 
  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 150,
    messages: [{ role: 'user', content: prompt }],
  });
 
  return message.content[0]?.text?.trim() || 'Great session — keep the momentum going tomorrow.';
}
 
/**
 * Generate weekly digest insights (called by the digest worker).
 *
 * @param {{ userName, weekStats, goalBreakdown }} data
 * @returns {Promise<{ insight: string, weakAreas: string[] }>}
 */
async function generateWeeklyInsight({ userName, weekStats, goalBreakdown }) {
  const prompt = `Generate a weekly study insight for ${userName}.
 
Week stats:
- Total minutes studied: ${weekStats.totalMins}
- Tasks completed: ${weekStats.tasksCompleted} / ${weekStats.tasksTotal}
- Average mood: ${weekStats.avgMood.toFixed(1)}/5
- Days active: ${weekStats.daysActive}/7
 
Goal breakdown (time spent per goal):
${goalBreakdown.map((g) => `- ${g.title}: ${g.mins} minutes`).join('\n')}
 
Return ONLY valid JSON:
{
  "insight": "2–3 sentence personalised weekly summary with one specific observation",
  "weakAreas": ["array", "of", "1–3 topic strings that got less attention than they should"]
}`;
 
  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 300,
    messages: [{ role: 'user', content: prompt }],
  });
 
  const raw = message.content[0]?.text || '{}';
  try {
    const cleaned = raw.replace(/```json|```/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return { insight: raw.trim(), weakAreas: [] };
  }
}
 
module.exports = { generateDailyPlan, generateEveningReflection, generateWeeklyInsight };
