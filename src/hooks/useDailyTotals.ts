import { useState, useEffect, useCallback } from 'react';
import { getDailyTotals, getWeeklyTotals } from '../services/database';
import type { DailyTotals } from '../types';

export function useDailyTotals(date: string) {
  const [totals, setTotals] = useState<DailyTotals>({
    date,
    meal_count: 0,
    calories: 0,
    protein_g: 0,
    fiber_g: 0,
    sugar_g: 0,
  });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getDailyTotals(date);
      setTotals(data);
    } catch {
      // keep defaults
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { totals, loading, refresh };
}

export function useWeeklyTotals(endDate: string) {
  const [weekData, setWeekData] = useState<DailyTotals[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getWeeklyTotals(endDate);
      setWeekData(data);
    } catch {
      setWeekData([]);
    } finally {
      setLoading(false);
    }
  }, [endDate]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { weekData, loading, refresh };
}
