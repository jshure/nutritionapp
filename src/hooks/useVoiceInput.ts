import { useState, useCallback, useRef } from 'react';
import { startRecording, stopRecording } from '../services/audio';
import { transcribeAudio } from '../services/whisper';
import { parseFoodInput } from '../services/foodParser';
import { lookupNutrition } from '../services/nutrition';
import { saveMeal } from '../services/database';
import type { VoiceInputState, MealItem, ParseResult } from '../types';

interface UseVoiceInputReturn {
  state: VoiceInputState;
  transcript: string;
  clarificationQuestion: string;
  items: MealItem[];
  error: string | null;
  startVoice: () => Promise<void>;
  stopVoice: () => Promise<void>;
  submitClarification: (answer: string) => Promise<void>;
  reset: () => void;
}

export function useVoiceInput(): UseVoiceInputReturn {
  const [state, setState] = useState<VoiceInputState>('idle');
  const [transcript, setTranscript] = useState('');
  const [clarificationQuestion, setClarificationQuestion] = useState('');
  const [items, setItems] = useState<MealItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const conversationHistory = useRef<Array<{ role: 'user' | 'assistant'; content: string }>>([]);
  const clarificationRound = useRef(0);
  const currentTranscript = useRef('');

  const reset = useCallback(() => {
    setState('idle');
    setTranscript('');
    setClarificationQuestion('');
    setItems([]);
    setError(null);
    conversationHistory.current = [];
    clarificationRound.current = 0;
    currentTranscript.current = '';
  }, []);

  const handleParseResult = useCallback(async (result: ParseResult) => {
    if (result.status === 'needs_clarification' && result.question) {
      conversationHistory.current.push({
        role: 'assistant',
        content: JSON.stringify(result),
      });
      setClarificationQuestion(result.question);
      setState('clarifying');
      return;
    }

    // Status is clear — look up nutrition
    setState('looking_up');
    try {
      const confidence = clarificationRound.current >= 2 ? 'low' : 'high';
      const mealItems = await lookupNutrition(result.items);
      await saveMeal(currentTranscript.current, mealItems, confidence);
      setItems(mealItems);
      setState('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to look up nutrition');
      setState('error');
    }
  }, []);

  const startVoice = useCallback(async () => {
    try {
      reset();
      setState('recording');
      await startRecording();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start recording');
      setState('error');
    }
  }, [reset]);

  const stopVoice = useCallback(async () => {
    try {
      setState('transcribing');
      const audioUri = await stopRecording();

      const text = await transcribeAudio(audioUri);
      setTranscript(text);
      currentTranscript.current = text;

      setState('parsing');
      const result = await parseFoodInput(text, [], 0);
      await handleParseResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process recording');
      setState('error');
    }
  }, [handleParseResult]);

  const submitClarification = useCallback(
    async (answer: string) => {
      try {
        setState('parsing');
        clarificationRound.current += 1;

        conversationHistory.current.push({
          role: 'user',
          content: answer,
        });

        const result = await parseFoodInput(
          currentTranscript.current,
          conversationHistory.current,
          clarificationRound.current
        );
        await handleParseResult(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to process clarification');
        setState('error');
      }
    },
    [handleParseResult]
  );

  return {
    state,
    transcript,
    clarificationQuestion,
    items,
    error,
    startVoice,
    stopVoice,
    submitClarification,
    reset,
  };
}
