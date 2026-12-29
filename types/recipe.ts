export type Taste =
  | 'spicy'
  | 'sweet'
  | 'tangy'
  | 'savory'
  | 'crispy'
  | 'creamy'
  | 'chatpata'
  | 'surprise';

export type Diet = 'vegetarian' | 'vegan' | 'non-vegetarian' | 'any';

export type Language = 'english' | 'hindi' | 'hinglish';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface RecipeIngredient {
  name: string;
  quantity: string;
  available: boolean;
}

export interface RecipeRequest {
  ingredients: string[];
  unavailableIngredients?: string[];
  dishIdea?: string;
  taste: Taste;
  maxCookTimeMinutes: number;
  diet: Diet;
  language: Language;
  restrictions: string;
  hostelMode: boolean;
  regenerate: boolean;
}

export interface Recipe {
  recipeName: string;
  description: string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  totalTimeMinutes: number;
  servings: number;
  difficulty: Difficulty;
  ingredients: RecipeIngredient[];
  missingOptionalIngredients: string[];
  instructions: string[];
  tips: string[];
  substitutions: string[];
  image?: string;
  source?: 'ai' | 'fallback';
  notice?: string;
  generatedAt?: string;
}

export interface GenerateResponse {
  recipe: Recipe;
  remainingToday: number | null;
  dailyLimit: number | null;
  cached: boolean;
  provider: string;
}

export interface ApiError {
  error: string;
  code?: string;
  remainingToday?: number | null;
  resetAt?: string;
}
