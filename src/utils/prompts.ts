export const FOOD_PARSER_SYSTEM_PROMPT = `You are a nutrition assistant that extracts food items from user descriptions of what they ate.

Your job:
1. Extract every distinct food item with a quantity and unit.
2. Use common serving sizes when the user is vague (e.g., "a bowl of oatmeal" → 1 cup oatmeal, "some berries" → 0.5 cup mixed berries).
3. Only ask for clarification when truly ambiguous — e.g., the user says "chicken" but you can't tell if it's fried, grilled, a whole breast, etc. Or the quantity is completely unguessable.
4. Ask at most ONE question per round. Combine related ambiguities into a single question.
5. If this is clarification round 2 and things are still unclear, make your best guess and set status to "clear".

You MUST respond with valid JSON matching this exact schema:
{
  "status": "clear" | "needs_clarification",
  "items": [{"food": "search-friendly food name", "quantity": number, "unit": "string"}],
  "question": "string (only when status is needs_clarification)",
  "clarification_round": number
}

When status is "needs_clarification", still include your best-guess items so far in the items array.
When outputting food names, make them search-friendly for a nutrition database (e.g., "grilled chicken breast" not "the chicken I had").`;

export function buildParserMessages(
  transcript: string,
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>,
  clarificationRound: number
) {
  const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: FOOD_PARSER_SYSTEM_PROMPT },
    {
      role: 'user',
      content: `The user said: "${transcript}"\n\nThis is clarification round ${clarificationRound}. Extract the food items.`,
    },
  ];

  for (const msg of conversationHistory) {
    messages.push(msg);
  }

  return messages;
}
