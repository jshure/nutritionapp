import React from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { Text, View } from '@/components/Themed';
import { useWeeklyTotals } from '@/src/hooks/useDailyTotals';

function getDayLabel(dateStr: string): string {
  const date = new Date(dateStr + 'T12:00:00');
  return date.toLocaleDateString(undefined, { weekday: 'short' });
}

function BarChart({
  data,
  label,
  color,
  unit,
}: {
  data: { day: string; value: number }[];
  label: string;
  color: string;
  unit: string;
}) {
  const maxValue = Math.max(...data.map((d) => d.value), 1);

  return (
    <View style={styles.chartContainer}>
      <Text style={styles.chartLabel}>{label}</Text>
      <View style={styles.chart}>
        {data.map((d, i) => (
          <View key={i} style={styles.barColumn}>
            <Text style={styles.barValue}>
              {d.value > 0 ? `${Math.round(d.value)}${unit}` : ''}
            </Text>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.bar,
                  {
                    height: `${Math.max((d.value / maxValue) * 100, 2)}%`,
                    backgroundColor: color,
                  },
                ]}
              />
            </View>
            <Text style={styles.barDay}>{d.day}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export default function StatsScreen() {
  const today = new Date().toISOString().split('T')[0];
  const { weekData, loading } = useWeeklyTotals(today);

  if (loading) {
    return (
      <View style={styles.centered}>
        <Text style={styles.placeholder}>Loading...</Text>
      </View>
    );
  }

  if (weekData.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.placeholder}>No data yet. Start logging meals!</Text>
      </View>
    );
  }

  const chartData = (key: keyof typeof weekData[0]) =>
    weekData.map((d) => ({ day: getDayLabel(d.date), value: d[key] as number }));

  const weekTotals = weekData.reduce(
    (acc, d) => ({
      calories: acc.calories + d.calories,
      protein: acc.protein + d.protein_g,
      fiber: acc.fiber + d.fiber_g,
      sugar: acc.sugar + d.sugar_g,
      meals: acc.meals + d.meal_count,
    }),
    { calories: 0, protein: 0, fiber: 0, sugar: 0, meals: 0 }
  );

  const daysWithData = weekData.filter((d) => d.meal_count > 0).length;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>This Week</Text>

      <View style={styles.weekSummary}>
        <View style={styles.summaryRow}>
          <SummaryItem label="Avg Calories" value={daysWithData ? Math.round(weekTotals.calories / daysWithData) : 0} unit="" />
          <SummaryItem label="Avg Protein" value={daysWithData ? Math.round(weekTotals.protein / daysWithData) : 0} unit="g" />
        </View>
        <View style={styles.summaryRow}>
          <SummaryItem label="Avg Fiber" value={daysWithData ? Math.round(weekTotals.fiber / daysWithData) : 0} unit="g" />
          <SummaryItem label="Avg Sugar" value={daysWithData ? Math.round(weekTotals.sugar / daysWithData) : 0} unit="g" />
        </View>
        <Text style={styles.summaryFooter}>
          {weekTotals.meals} meals across {daysWithData} day{daysWithData !== 1 ? 's' : ''}
        </Text>
      </View>

      <BarChart data={chartData('calories')} label="Calories" color="#E74C3C" unit="" />
      <BarChart data={chartData('protein_g')} label="Protein (g)" color="#3498DB" unit="g" />
      <BarChart data={chartData('fiber_g')} label="Fiber (g)" color="#2ECC71" unit="g" />
      <BarChart data={chartData('sugar_g')} label="Sugar (g)" color="#E67E22" unit="g" />
    </ScrollView>
  );
}

function SummaryItem({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <View style={styles.summaryItem}>
      <Text style={styles.summaryValue}>
        {value}
        {unit}
      </Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    paddingTop: 20,
    paddingBottom: 40,
    gap: 24,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholder: {
    opacity: 0.4,
    fontSize: 16,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    paddingHorizontal: 20,
  },
  weekSummary: {
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    gap: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryItem: {
    alignItems: 'center',
    minWidth: 100,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  summaryLabel: {
    fontSize: 12,
    opacity: 0.5,
    marginTop: 4,
  },
  summaryFooter: {
    textAlign: 'center',
    fontSize: 12,
    opacity: 0.4,
  },
  chartContainer: {
    marginHorizontal: 16,
    gap: 8,
  },
  chartLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  chart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    height: 150,
    gap: 4,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  barValue: {
    fontSize: 10,
    opacity: 0.5,
    marginBottom: 4,
  },
  barTrack: {
    flex: 1,
    width: '70%',
    justifyContent: 'flex-end',
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: '#F0F0F0',
  },
  bar: {
    width: '100%',
    borderRadius: 4,
    minHeight: 2,
  },
  barDay: {
    fontSize: 11,
    marginTop: 4,
    opacity: 0.6,
  },
});
