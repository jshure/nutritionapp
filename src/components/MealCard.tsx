import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Text, View } from '@/components/Themed';
import type { Meal } from '../types';

interface MealCardProps {
  meal: Meal;
  onDelete?: (mealId: number) => void;
}

export function MealCard({ meal, onDelete }: MealCardProps) {
  const totalCalories = meal.items.reduce((sum, item) => sum + item.calories, 0);
  const totalProtein = meal.items.reduce((sum, item) => sum + item.protein_g, 0);
  const totalFiber = meal.items.reduce((sum, item) => sum + item.fiber_g, 0);
  const totalSugar = meal.items.reduce((sum, item) => sum + item.sugar_g, 0);

  const time = new Date(meal.created_at).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.time}>{time}</Text>
        {meal.confidence === 'low' && <Text style={styles.lowConfidence}>~estimated</Text>}
        {onDelete && meal.id && (
          <TouchableOpacity onPress={() => onDelete(meal.id!)}>
            <Text style={styles.deleteText}>Delete</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.transcript} numberOfLines={2}>
        "{meal.transcript}"
      </Text>

      <View style={styles.itemList}>
        {meal.items.map((item, index) => (
          <View key={index} style={styles.itemRow}>
            <Text style={styles.itemName}>
              {item.quantity} {item.unit} {item.food_name}
            </Text>
            <Text style={styles.itemCalories}>{item.calories} cal</Text>
          </View>
        ))}
      </View>

      <View style={styles.totalsRow}>
        <NutrientBadge label="Cal" value={totalCalories} unit="" />
        <NutrientBadge label="Protein" value={totalProtein} unit="g" />
        <NutrientBadge label="Fiber" value={totalFiber} unit="g" />
        <NutrientBadge label="Sugar" value={totalSugar} unit="g" />
      </View>
    </View>
  );
}

function NutrientBadge({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeValue}>
        {Math.round(value * 10) / 10}
        {unit}
      </Text>
      <Text style={styles.badgeLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  time: {
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.6,
  },
  lowConfidence: {
    fontSize: 12,
    color: '#E67E22',
    fontStyle: 'italic',
  },
  deleteText: {
    fontSize: 13,
    color: '#E74C3C',
    marginLeft: 'auto',
  },
  transcript: {
    fontSize: 14,
    fontStyle: 'italic',
    opacity: 0.5,
    marginBottom: 10,
  },
  itemList: {
    gap: 4,
    marginBottom: 12,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemName: {
    fontSize: 15,
    flex: 1,
  },
  itemCalories: {
    fontSize: 14,
    fontWeight: '500',
    opacity: 0.7,
  },
  totalsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#EEE',
  },
  badge: {
    alignItems: 'center',
  },
  badgeValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  badgeLabel: {
    fontSize: 11,
    opacity: 0.5,
    marginTop: 2,
  },
});
