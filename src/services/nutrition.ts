import { USDA_API_URL, NUTRIENT_IDS } from '../utils/constants';
import type { FoodItem, NutritionData, MealItem } from '../types';
import { getCachedNutrition, cacheNutrition } from './database';

const API_KEY = process.env.EXPO_PUBLIC_USDA_API_KEY;

interface USDANutrient {
  nutrientId: number;
  value: number;
}

interface USDAFood {
  fdcId: number;
  description: string;
  foodNutrients: USDANutrient[];
  servingSize?: number;
  servingSizeUnit?: string;
}

function extractNutrients(food: USDAFood): NutritionData {
  const nutrients = food.foodNutrients;

  const get = (id: number): number => {
    const n = nutrients.find((n) => n.nutrientId === id);
    return n?.value ?? 0;
  };

  return {
    calories: get(NUTRIENT_IDS.calories),
    protein_g: get(NUTRIENT_IDS.protein_g),
    fiber_g: get(NUTRIENT_IDS.fiber_g),
    sugar_g: get(NUTRIENT_IDS.sugar_g),
  };
}

// USDA values are per 100g. Scale to the user's quantity.
function scaleNutrients(base: NutritionData, quantity: number, unit: string): NutritionData {
  // Rough unit-to-gram conversions for common units
  const gramEquivalents: Record<string, number> = {
    g: 1,
    gram: 1,
    grams: 1,
    oz: 28.35,
    ounce: 28.35,
    ounces: 28.35,
    cup: 240,
    cups: 240,
    tbsp: 15,
    tablespoon: 15,
    tablespoons: 15,
    tsp: 5,
    teaspoon: 5,
    teaspoons: 5,
    piece: 100,
    pieces: 100,
    slice: 30,
    slices: 30,
    serving: 100,
    servings: 100,
    bowl: 300,
    plate: 300,
    handful: 30,
    medium: 150,
    large: 200,
    small: 100,
  };

  const grams = gramEquivalents[unit.toLowerCase()] ?? 100;
  const totalGrams = quantity * grams;
  const scale = totalGrams / 100;

  return {
    calories: Math.round(base.calories * scale),
    protein_g: Math.round(base.protein_g * scale * 10) / 10,
    fiber_g: Math.round(base.fiber_g * scale * 10) / 10,
    sugar_g: Math.round(base.sugar_g * scale * 10) / 10,
  };
}

async function lookupFood(query: string): Promise<NutritionData> {
  // Check cache first
  const cached = await getCachedNutrition(query);
  if (cached) return cached;

  if (!API_KEY) {
    throw new Error('USDA API key not configured. Set EXPO_PUBLIC_USDA_API_KEY in your .env file.');
  }

  const url = `${USDA_API_URL}/foods/search?query=${encodeURIComponent(query)}&pageSize=1&api_key=${API_KEY}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`USDA API error: ${response.status}`);
  }

  const data = await response.json();
  const foods: USDAFood[] = data.foods;

  if (!foods || foods.length === 0) {
    return { calories: 0, protein_g: 0, fiber_g: 0, sugar_g: 0 };
  }

  const nutrition = extractNutrients(foods[0]);

  // Cache the per-100g values
  await cacheNutrition(query, nutrition);

  return nutrition;
}

export async function lookupNutrition(items: FoodItem[]): Promise<MealItem[]> {
  const results: MealItem[] = [];

  for (const item of items) {
    const basePer100g = await lookupFood(item.food);
    const scaled = scaleNutrients(basePer100g, item.quantity, item.unit);

    results.push({
      ...item,
      ...scaled,
      food_name: item.food,
    });
  }

  return results;
}
