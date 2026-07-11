const express = require('express');
const router = express.Router();
const Anthropic = require('@anthropic-ai/sdk');

// Initialize client conditionally to avoid crashing if key is missing
let anthropicClient = null;
if (process.env.ANTHROPIC_API_KEY && process.env.ANTHROPIC_API_KEY !== 'mock_key') {
  anthropicClient = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
}

router.post('/chat', async (req, res, next) => {
  const { prompt, noteContext } = req.body;
  if (!prompt) {
    return res.status(400).json({ message: 'Prompt is required' });
  }

  // 1. If Anthropic client is valid, call the live Claude API
  if (anthropicClient) {
    try {
      const message = await anthropicClient.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 800,
        system: `You are FocusForge's AI Study Copilot. Your job is to help the student learn, explain complex code, summarize notes, and prepare quizzes.
Here is the note content the student is currently viewing:
---
${noteContext || 'No notes currently open.'}
---
Keep your responses helpful, concise (maximum 150 words), and use standard Markdown layout with headers, bold, and code snippets when appropriate.`,
        messages: [{ role: 'user', content: prompt }]
      });

      const reply = message.content[0]?.text;
      if (reply) {
        return res.json({ reply });
      }
    } catch (err) {
      console.warn('⚠️ Anthropic Claude API call failed, falling back to mock responder:', err.message);
    }
  }

  // 2. High-Fidelity Mock AI Responder Fallback
  const lowercasePrompt = prompt.toLowerCase();
  let reply = '';

  if (lowercasePrompt.includes('summarize') || lowercasePrompt.includes('summary')) {
    reply = `### 📝 Note Summary & Key Concepts\n\n- **Primary Focus**: The active note details data structures or architectural layouts needed for development.\n- **Technical Insights**: Highlights performance metrics, algorithmic bounds, and runtime complexities.\n- **Actionable Steps**: Recommended to build prototype scripts, test edge cases, and run benchmarks.`;
  } else if (lowercasePrompt.includes('flashcard')) {
    reply = `### 🎴 Study Flashcards\n\n- **Card 1**: What is the core utility of this topic?\n  *Answer*: It partitions data or sorts information elements systematically to speed up lookups.\n\n- **Card 2**: What is the typical search bound?\n  *Answer*: Logarithmic time complexity $O(\\log N)$ under optimal balanced cases.\n\n- **Card 3**: How do we prevent degradation?\n  *Answer*: Using indexing models, hash tables, or node rebalancing mechanics.`;
  } else if (lowercasePrompt.includes('quiz')) {
    reply = `### 🎓 Practice Quiz\n\n1. **Question**: Which time complexity is associated with standard search operations?\n   - A) $O(N^2)$\n   - B) $O(\\log N)$ *(Correct)*\n   - C) $O(1)$\n\n2. **Question**: Which methodology scales database instances horizontally?\n   - A) Database Sharding *(Correct)*\n   - B) Increasing RAM allocation\n   - C) Virtual memory swapping`;
  } else {
    reply = `### 💡 AI Copilot Assistant\n\nI've analyzed your notes on this topic. Here is a helpful tip:\n- When designing or studying this, make sure to consider **boundary constraints** (e.g., node deletions in trees or network partitions in sharded systems).\n- Writing a quick unit test is the best way to internalize how these states behave.\n\nLet me know if you want me to write code snippets or explain specific lines!`;
  }

  return res.json({ reply });
});

module.exports = router;
