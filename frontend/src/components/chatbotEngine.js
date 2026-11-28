import chatbotData from "./chatbot.json";

export const WELCOME = chatbotData.welcome;
export const QUICK_REPLIES = chatbotData.quickReplies;

const normalize = (s) => ` ${String(s).toLowerCase().replace(/[^a-z0-9₱ ]+/g, " ").replace(/\s+/g, " ")} `;

// Returns { text, actions } for the best matching intent.
// Each intent is scored by how many of its patterns appear as whole words/phrases.
export function getBotReply(userInput) {
  const input = normalize(userInput);
  let best = null;
  let bestScore = 0;

  for (const intent of chatbotData.intents) {
    let score = 0;
    for (const pattern of intent.patterns || []) {
      if (input.includes(normalize(pattern))) score += pattern.includes(" ") ? 2 : 1;
    }
    // Greetings/thanks only win when nothing more specific matched
    if (score > 0 && ["greeting", "thanks"].includes(intent.tag)) score -= 0.5;
    if (score > bestScore) {
      best = intent;
      bestScore = score;
    }
  }

  if (!best) return { text: chatbotData.fallback, actions: [] };
  return { text: best.response, actions: best.actions || [] };
}
