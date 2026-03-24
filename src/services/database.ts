import * as SQLite from 'expo-sqlite';
import type { Meal, MealItem, NutritionData, DailyTotals } from '../types';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  db = await SQLite.openDatabaseAsync('dietapp.db');
  await initDatabase(db);
  return db;
}

async function initDatabase(database: SQLite.SQLiteDatabase): Promise<void> {
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS meals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      created_at TEXT NOT NULL,
      transcript TEXT NOT NULL,
      confidence TEXT NOT NULL DEFAULT 'high'
    );

    CREATE TABLE IF NOT EXISTS meal_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      meal_id INTEGER NOT NULL,
      food_name TEXT NOT NULL,
      quantity REAL NOT NULL,
      unit TEXT NOT NULL,
      calories REAL NOT NULL DEFAULT 0,
      protein_g REAL NOT NULL DEFAULT 0,
      fiber_g REAL NOT NULL DEFAULT 0,
      sugar_g REAL NOT NULL DEFAULT 0,
      FOREIGN KEY (meal_id) REFERENCES meals(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS food_cache (
      query TEXT PRIMARY KEY,
      calories REAL NOT NULL,
      protein_g REAL NOT NULL,
      fiber_g REAL NOT NULL,
      sugar_g REAL NOT NULL,
      cached_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_meals_date ON meals(date);
    CREATE INDEX IF NOT EXISTS idx_meal_items_meal_id ON meal_items(meal_id);
  `);
}

export async function saveMeal(
  transcript: string,
  items: MealItem[],
  confidence: 'high' | 'low'
): Promise<number> {
  const database = await getDatabase();
  const now = new Date().toISOString();
  const date = now.split('T')[0];

  const result = await database.runAsync(
    'INSERT INTO meals (date, created_at, transcript, confidence) VALUES (?, ?, ?, ?)',
    [date, now, transcript, confidence]
  );

  const mealId = result.lastInsertRowId;

  for (const item of items) {
    await database.runAsync(
      'INSERT INTO meal_items (meal_id, food_name, quantity, unit, calories, protein_g, fiber_g, sugar_g) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [mealId, item.food_name, item.quantity, item.unit, item.calories, item.protein_g, item.fiber_g, item.sugar_g]
    );
  }

  return mealId;
}

export async function getMealsByDate(date: string): Promise<Meal[]> {
  const database = await getDatabase();

  const meals = await database.getAllAsync<{
    id: number;
    date: string;
    created_at: string;
    transcript: string;
    confidence: 'high' | 'low';
  }>('SELECT * FROM meals WHERE date = ? ORDER BY created_at DESC', [date]);

  const result: Meal[] = [];

  for (const meal of meals) {
    const items = await database.getAllAsync<MealItem>(
      'SELECT * FROM meal_items WHERE meal_id = ?',
      [meal.id]
    );
    result.push({ ...meal, items });
  }

  return result;
}

export async function getDailyTotals(date: string): Promise<DailyTotals> {
  const database = await getDatabase();

  const row = await database.getFirstAsync<{
    meal_count: number;
    total_calories: number;
    total_protein: number;
    total_fiber: number;
    total_sugar: number;
  }>(
    `SELECT
      COUNT(DISTINCT m.id) as meal_count,
      COALESCE(SUM(mi.calories), 0) as total_calories,
      COALESCE(SUM(mi.protein_g), 0) as total_protein,
      COALESCE(SUM(mi.fiber_g), 0) as total_fiber,
      COALESCE(SUM(mi.sugar_g), 0) as total_sugar
    FROM meals m
    LEFT JOIN meal_items mi ON m.id = mi.meal_id
    WHERE m.date = ?`,
    [date]
  );

  return {
    date,
    meal_count: row?.meal_count ?? 0,
    calories: Math.round(row?.total_calories ?? 0),
    protein_g: Math.round((row?.total_protein ?? 0) * 10) / 10,
    fiber_g: Math.round((row?.total_fiber ?? 0) * 10) / 10,
    sugar_g: Math.round((row?.total_sugar ?? 0) * 10) / 10,
  };
}

export async function getWeeklyTotals(endDate: string): Promise<DailyTotals[]> {
  const end = new Date(endDate);
  const results: DailyTotals[] = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(end);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const totals = await getDailyTotals(dateStr);
    results.push(totals);
  }

  return results;
}

export async function deleteMeal(mealId: number): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM meal_items WHERE meal_id = ?', [mealId]);
  await database.runAsync('DELETE FROM meals WHERE id = ?', [mealId]);
}

export async function getCachedNutrition(query: string): Promise<NutritionData | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<NutritionData>(
    'SELECT calories, protein_g, fiber_g, sugar_g FROM food_cache WHERE query = ?',
    [query.toLowerCase()]
  );
  return row ?? null;
}

export async function cacheNutrition(query: string, data: NutritionData): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    'INSERT OR REPLACE INTO food_cache (query, calories, protein_g, fiber_g, sugar_g, cached_at) VALUES (?, ?, ?, ?, ?, ?)',
    [query.toLowerCase(), data.calories, data.protein_g, data.fiber_g, data.sugar_g, new Date().toISOString()]
  );
}
