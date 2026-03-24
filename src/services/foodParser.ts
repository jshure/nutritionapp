import { OPENAI_API_URL, MAX_CLARIFICATION_ROUNDS } from '../utils/constants';
import { buildParserMessages } from '../utils/prompts';
import type { ParseResult } from '../types';

const API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY;

export async function parseFoodInput(
  transcript: string,
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>,
  clarificationRound: number
): Promise<ParseResult> {
  if (!API_KEY) {
    throw new Error('OpenAI API key not configured.');
  }

  const messages = buildParserMessages(transcript, conversationHistory, clarificationRound);

  // If we've hit max rounds, force the model to give a final answer
  if (clarificationRound >= MAX_CLARIFICATION_ROUNDS) {
    messages.push({
      role: 'system',
      content: 'This is the final round. You MUST set status to "clear" and make your best guess for any remaining ambiguities.',
    });
  }

  const response = await fetch(`${OPENAI_API_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages,
      response_format: { type: 'json_object' },
      temperature: 0.3,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`OpenAI API error: ${errorBody}`);
  }

  const data = await response.json();
  const content = data.choices[0]?.message?.content;

  if (!content) {
    throw new Error('No response from food parser');
  }

  const parsed: ParseResult = JSON.parse(content);

  // Safety: enforce max rounds on the client side too
  if (parsed.clarification_round >= MAX_CLARIFICATION_ROUNDS) {
    parsed.status = 'clear';
  }

  return parsed;
}
