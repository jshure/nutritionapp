import React from 'react';
import { StyleSheet } from 'react-native';
import { Text, View } from '@/components/Themed';
import type { DailyTotals } from '../types';

interface NutritionSummaryProps {
  totals: DailyTotals;
}

export function NutritionSummary({ totals }: NutritionSummaryProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Today's Totals</Text>
      <View style={styles.row}>
        <SummaryItem label="Calories" value={totals.calories} unit="" color="#E74C3C" />
        <SummaryItem label="Protein" value={totals.protein_g} unit="g" color="#3498DB" />
        <SummaryItem label="Fiber" value={totals.fiber_g} unit="g" color="#2ECC71" />
        <SummaryItem label="Sugar" value={totals.sugar_g} unit="g" color="#E67E22" />
      </View>
      <Text style={styles.mealCount}>
        {totals.meal_count} meal{totals.meal_count !== 1 ? 's' : ''} logged
      </Text>
    </View>
  );
}

function SummaryItem({
  label,
  value,
  unit,
  color,
}: {
  label: string;
  value: number;
  unit: string;
  color: string;
}) {
  return (
    <View style={styles.item}>
      <Text style={[styles.value, { color }]}>
        {Math.round(value * 10) / 10}
        {unit}
      </Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.5,
    marginBottom: 12,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  item: {
    alignItems: 'center',
  },
  value: {
    fontSize: 22,
    fontWeight: '700',
  },
  label: {
    fontSize: 12,
    opacity: 0.5,
    marginTop: 4,
  },
  mealCount: {
    fontSize: 12,
    opacity: 0.4,
    textAlign: 'center',
    marginTop: 12,
  },
});
