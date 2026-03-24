import { useState, useEffect, useCallback } from 'react';
import { getMealsByDate, deleteMeal } from '../services/database';
import type { Meal } from '../types';

export function useMeals(date: string) {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getMealsByDate(date);
      setMeals(data);
    } catch {
      setMeals([]);
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const removeMeal = useCallback(
    async (mealId: number) => {
      await deleteMeal(mealId);
      await refresh();
    },
    [refresh]
  );

  return { meals, loading, refresh, removeMeal };
}
