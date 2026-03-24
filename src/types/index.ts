export interface FoodItem {
  food: string;
  quantity: number;
  unit: string;
}

export interface NutritionData {
  calories: number;
  protein_g: number;
  fiber_g: number;
  sugar_g: number;
}

export interface MealItem extends FoodItem, NutritionData {
  id?: number;
  meal_id?: number;
  food_name: string;
}

export interface Meal {
  id?: number;
  date: string;
  created_at: string;
  transcript: string;
  confidence: 'high' | 'low';
  items: MealItem[];
}

export interface ParseResult {
  status: 'clear' | 'needs_clarification';
  items: FoodItem[];
  question?: string;
  clarification_round: number;
}

export type VoiceInputState =
  | 'idle'
  | 'recording'
  | 'transcribing'
  | 'parsing'
  | 'clarifying'
  | 'looking_up'
  | 'done'
  | 'error';

export interface DailyTotals extends NutritionData {
  date: string;
  meal_count: number;
}
