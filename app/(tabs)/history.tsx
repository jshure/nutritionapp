import React, { useState } from 'react';
import { StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Text, View } from '@/components/Themed';
import { MealCard } from '@/src/components/MealCard';
import { NutritionSummary } from '@/src/components/NutritionSummary';
import { useMeals } from '@/src/hooks/useMeals';
import { useDailyTotals } from '@/src/hooks/useDailyTotals';

function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T12:00:00');
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export default function HistoryScreen() {
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const { meals, loading, removeMeal } = useMeals(selectedDate);
  const { totals } = useDailyTotals(selectedDate);

  // Generate last 7 days
  const days: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }

  const handleDelete = (mealId: number) => {
    Alert.alert('Delete Meal', 'Are you sure you want to delete this meal?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => removeMeal(mealId) },
    ]);
  };

  const isToday = selectedDate === new Date().toISOString().split('T')[0];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.dateScroller}
        contentContainerStyle={styles.dateRow}
      >
        {days.map((date) => (
          <TouchableOpacity
            key={date}
            style={[
              styles.dateChip,
              selectedDate === date && styles.dateChipActive,
            ]}
            onPress={() => setSelectedDate(date)}
          >
            <Text
              style={[
                styles.dateChipText,
                selectedDate === date && styles.dateChipTextActive,
              ]}
            >
              {date === new Date().toISOString().split('T')[0]
                ? 'Today'
                : formatDate(date)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <NutritionSummary totals={{ ...totals, date: selectedDate }} />

      {loading ? (
        <Text style={styles.placeholder}>Loading...</Text>
      ) : meals.length === 0 ? (
        <Text style={styles.placeholder}>
          {isToday ? 'No meals logged today yet' : 'No meals logged on this day'}
        </Text>
      ) : (
        <View style={styles.mealList}>
          {meals.map((meal) => (
            <MealCard key={meal.id} meal={meal} onDelete={handleDelete} />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    paddingTop: 12,
    paddingBottom: 40,
    gap: 12,
  },
  dateScroller: {
    maxHeight: 50,
  },
  dateRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
  },
  dateChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
  },
  dateChipActive: {
    backgroundColor: '#4A90D9',
  },
  dateChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  dateChipTextActive: {
    color: '#FFF',
  },
  placeholder: {
    textAlign: 'center',
    opacity: 0.4,
    fontSize: 16,
    marginTop: 40,
  },
  mealList: {
    gap: 4,
  },
});
