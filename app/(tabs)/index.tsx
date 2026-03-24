import React from 'react';
import { StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, View } from '@/components/Themed';
import { VoiceButton } from '@/src/components/VoiceButton';
import { ClarificationChat } from '@/src/components/ClarificationChat';
import { MealCard } from '@/src/components/MealCard';
import { NutritionSummary } from '@/src/components/NutritionSummary';
import { useVoiceInput } from '@/src/hooks/useVoiceInput';
import { useMeals } from '@/src/hooks/useMeals';
import { useDailyTotals } from '@/src/hooks/useDailyTotals';

export default function LogMealScreen() {
  const today = new Date().toISOString().split('T')[0];
  const { state, transcript, clarificationQuestion, items, error, startVoice, stopVoice, submitClarification, reset } =
    useVoiceInput();
  const { meals, refresh: refreshMeals } = useMeals(today);
  const { totals, refresh: refreshTotals } = useDailyTotals(today);

  const handleStart = async () => {
    await startVoice();
  };

  const handleStop = async () => {
    await stopVoice();
    // Refresh data after meal is logged
    setTimeout(() => {
      refreshMeals();
      refreshTotals();
    }, 500);
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.flex} contentContainerStyle={styles.content}>
        <View style={styles.voiceSection}>
          <Text style={styles.heading}>What did you eat?</Text>
          <VoiceButton state={state} onStart={handleStart} onStop={handleStop} />

          {transcript ? (
            <Text style={styles.transcript}>"{transcript}"</Text>
          ) : null}

          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>

        {state === 'clarifying' && clarificationQuestion ? (
          <ClarificationChat question={clarificationQuestion} onSubmit={submitClarification} />
        ) : null}

        {state === 'done' && items.length > 0 ? (
          <View style={styles.resultSection}>
            <Text style={styles.resultTitle}>Logged!</Text>
            <MealCard
              meal={{
                transcript,
                created_at: new Date().toISOString(),
                date: today,
                confidence: 'high',
                items,
              }}
            />
            <View style={styles.newMealButton}>
              <Text style={styles.newMealText} onPress={reset}>
                Log another meal
              </Text>
            </View>
          </View>
        ) : null}

        <NutritionSummary totals={totals} />

        {meals.length > 0 ? (
          <View style={styles.recentSection}>
            <Text style={styles.sectionTitle}>Today's Meals</Text>
            {meals.map((meal) => (
              <MealCard key={meal.id} meal={meal} />
            ))}
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    paddingTop: 20,
    paddingBottom: 40,
    gap: 16,
  },
  voiceSection: {
    alignItems: 'center',
    paddingHorizontal: 20,
    gap: 16,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  transcript: {
    fontSize: 15,
    fontStyle: 'italic',
    opacity: 0.6,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  error: {
    fontSize: 14,
    color: '#E74C3C',
    textAlign: 'center',
  },
  resultSection: {
    alignItems: 'center',
    gap: 8,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2ECC71',
  },
  newMealButton: {
    marginTop: 8,
  },
  newMealText: {
    color: '#4A90D9',
    fontSize: 15,
    fontWeight: '600',
  },
  recentSection: {
    gap: 4,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    paddingHorizontal: 20,
    marginBottom: 4,
    opacity: 0.7,
  },
});
