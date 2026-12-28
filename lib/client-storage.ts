import type { Recipe, RecipeRequest } from '@/types/recipe';

const VISITOR_KEY = 'rdd:visitor';
const SAVED_KEY = 'rdd:saved-recipes';
const CURRENT_KEY = 'rdd:current-recipe';
const PANTRY_KEY = 'rdd:pantry';

export interface SavedRecipe {
  id: string;
  savedAt: string;
  request: RecipeRequest;
  recipe: Recipe;
}

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage may be disabled in private mode; ignore.
  }
}

export function getVisitorId(): string {
  let id = safeGet(VISITOR_KEY);
  if (!id || !/^[a-zA-Z0-9_-]{8,80}$/.test(id)) {
    id =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `visitor-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
    safeSet(VISITOR_KEY, id);
  }
  return id;
}

export function getSavedRecipes(): SavedRecipe[] {
  try {
    const raw = safeGet(SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedRecipe[]) : [];
  } catch {
    return [];
  }
}

export function saveRecipe(request: RecipeRequest, recipe: Recipe): SavedRecipe[] {
  const items = getSavedRecipes();
  const entry: SavedRecipe = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    savedAt: new Date().toISOString(),
    request,
    recipe,
  };
  const next = [entry, ...items].slice(0, 30);
  safeSet(SAVED_KEY, JSON.stringify(next));
  return next;
}

export function removeSavedRecipe(id: string): SavedRecipe[] {
  const next = getSavedRecipes().filter((item) => item.id !== id);
  safeSet(SAVED_KEY, JSON.stringify(next));
  return next;
}

export function setCurrentRecipe(recipe: Recipe, request: RecipeRequest): void {
  safeSet(CURRENT_KEY, JSON.stringify({ recipe, request, at: Date.now() }));
}

export function getCurrentRecipe(): { recipe: Recipe; request: RecipeRequest } | null {
  try {
    const raw = safeGet(CURRENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { recipe?: Recipe; request?: RecipeRequest };
    return parsed.recipe && parsed.request ? { recipe: parsed.recipe, request: parsed.request } : null;
  } catch {
    return null;
  }
}

export interface PantryState {
  available: string[];
  unavailable: string[];
}

export function getPantry(): PantryState {
  try {
    const raw = safeGet(PANTRY_KEY);
    if (!raw) return { available: [], unavailable: [] };
    const parsed = JSON.parse(raw) as Partial<PantryState>;
    return {
      available: Array.isArray(parsed.available) ? parsed.available.filter((x): x is string => typeof x === 'string').slice(0, 15) : [],
      unavailable: Array.isArray(parsed.unavailable) ? parsed.unavailable.filter((x): x is string => typeof x === 'string').slice(0, 15) : [],
    };
  } catch {
    return { available: [], unavailable: [] };
  }
}

export function setPantry(pantry: PantryState): void {
  safeSet(PANTRY_KEY, JSON.stringify(pantry));
}
