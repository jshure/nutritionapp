export const OPENAI_API_URL = 'https://api.openai.com/v1';
export const USDA_API_URL = 'https://api.nal.usda.gov/fdc/v1';
export const MAX_CLARIFICATION_ROUNDS = 2;

export const NUTRIENT_IDS: Record<string, number> = {
  calories: 1008,
  protein_g: 1003,
  fiber_g: 1079,
  sugar_g: 2000,
};

export const NUTRIENT_NAMES: Record<string, string> = {
  calories: 'Calories',
  protein_g: 'Protein',
  fiber_g: 'Fiber',
  sugar_g: 'Sugar',
};
