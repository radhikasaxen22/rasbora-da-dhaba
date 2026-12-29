import type { Diet, Language, RecipeRequest, Taste } from '@/types/recipe';

export const TASTES: Taste[] = [
  'spicy',
  'sweet',
  'tangy',
  'savory',
  'crispy',
  'creamy',
  'chatpata',
  'surprise',
];
export const DIETS: Diet[] = ['vegetarian', 'vegan', 'non-vegetarian', 'any'];
export const LANGUAGES: Language[] = ['english', 'hindi', 'hinglish'];

export const LIMITS = {
  MAX_INGREDIENTS: 15,
  MAX_UNAVAILABLE: 15,
  MIN_INGREDIENT_LENGTH: 2,
  MAX_INGREDIENT_LENGTH: 40,
  MAX_RESTRICTIONS_LENGTH: 150,
  MAX_DISH_IDEA_LENGTH: 80,
  MIN_TIME: 5,
  MAX_TIME: 120,
  MAX_BODY_BYTES: 8_192,
} as const;

export type ValidationResult =
  | { ok: true; data: import('@/types/recipe').RecipeRequest }
  | { ok: false; error: string; code?: string };

function cleanText(raw: string, maxLen: number): string {
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

/** Allows letters (Latin + Devanagari), digits, spaces and common culinary punctuation. */
function sanitizeIngredient(raw: string): string {
  return cleanText(raw, LIMITS.MAX_INGREDIENT_LENGTH)
    .replace(/[^\p{L}\p{N}\s,/'&().-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function isOneOf<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value);
}

export function validateRecipeRequest(body: unknown): ValidationResult {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Please send a valid JSON request.', code: 'INVALID_BODY' };
  }

  const input = body as Record<string, unknown>;

  if (!Array.isArray(input.ingredients)) {
    return { ok: false, error: 'Please add at least one ingredient.', code: 'INVALID_INGREDIENTS' };
  }
  if (input.ingredients.length > LIMITS.MAX_INGREDIENTS) {
    return {
      ok: false,
      error: `Please use at most ${LIMITS.MAX_INGREDIENTS} ingredients.`,
      code: 'TOO_MANY_INGREDIENTS',
    };
  }

  const seen = new Set<string>();
  const ingredients: string[] = [];
  for (const item of input.ingredients) {
    if (typeof item !== 'string') continue;
    const cleaned = sanitizeIngredient(item);
    if (cleaned.length < LIMITS.MIN_INGREDIENT_LENGTH) continue;
    const key = cleaned.toLocaleLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    ingredients.push(cleaned);
  }

  if (ingredients.length === 0) {
    return {
      ok: false,
      error: 'Tell us at least one ingredient you have at home (2+ characters).',
      code: 'EMPTY_INGREDIENTS',
    };
  }

  const unavailableSeen = new Set<string>();
  const unavailableIngredients: string[] = [];
  if (Array.isArray(input.unavailableIngredients)) {
    for (const item of input.unavailableIngredients.slice(0, LIMITS.MAX_UNAVAILABLE)) {
      if (typeof item !== 'string') continue;
      const cleaned = sanitizeIngredient(item);
      if (cleaned.length < LIMITS.MIN_INGREDIENT_LENGTH) continue;
      const key = cleaned.toLocaleLowerCase();
      if (unavailableSeen.has(key)) continue;
      unavailableSeen.add(key);
      unavailableIngredients.push(cleaned);
    }
  }

  const availableIngredients = ingredients.filter(
    (item) => !unavailableSeen.has(item.toLocaleLowerCase()),
  );
  if (availableIngredients.length === 0) {
    return {
      ok: false,
      error: 'Sabhi ingredients unavailable mark hue hain — kam se kam ek item available batayein.',
      code: 'NO_AVAILABLE_INGREDIENTS',
    };
  }

  const taste: Taste = isOneOf(input.taste, TASTES) ? input.taste : 'surprise';
  const diet: Diet = isOneOf(input.diet, DIETS) ? input.diet : 'any';
  const language: Language = isOneOf(input.language, LANGUAGES) ? input.language : 'hinglish';

  const rawTime = Number(input.maxCookTimeMinutes);
  const maxCookTimeMinutes =
    Number.isFinite(rawTime) && rawTime >= LIMITS.MIN_TIME && rawTime <= LIMITS.MAX_TIME
      ? Math.round(rawTime)
      : 30;

  const restrictions =
    typeof input.restrictions === 'string'
      ? cleanText(input.restrictions, LIMITS.MAX_RESTRICTIONS_LENGTH)
      : '';
  const dishIdea =
    typeof input.dishIdea === 'string' ? cleanText(input.dishIdea, LIMITS.MAX_DISH_IDEA_LENGTH) : '';

  return {
    ok: true,
    data: {
      ingredients: availableIngredients,
      unavailableIngredients,
      ...(dishIdea ? { dishIdea } : {}),
      taste,
      maxCookTimeMinutes,
      diet,
      language,
      restrictions,
      hostelMode: input.hostelMode === true,
      regenerate: input.regenerate === true,
    },
  };
}

/** Stable key for caching identical requests (excludes regeneration & visitor identity). */
export function requestCacheKey(req: RecipeRequest): string {
  return JSON.stringify({
    i: [...req.ingredients].map((s) => s.toLocaleLowerCase()).sort(),
    u: [...(req.unavailableIngredients ?? [])].map((s) => s.toLocaleLowerCase()).sort(),
    t: req.taste,
    m: req.maxCookTimeMinutes,
    d: req.diet,
    l: req.language,
    p: (req.dishIdea ?? '').toLocaleLowerCase(),
    r: req.restrictions.toLocaleLowerCase(),
    h: req.hostelMode,
  });
}
