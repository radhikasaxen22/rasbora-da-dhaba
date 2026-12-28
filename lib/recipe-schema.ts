import type { Difficulty, Recipe, RecipeIngredient, RecipeRequest } from '@/types/recipe';

const ALLERGEN_KEYWORDS: Record<string, string[]> = {
  dairy: ['milk', 'doodh', 'paneer', 'cheese', 'butter', 'cream', 'curd', 'yogurt', 'ghee', 'dahi', 'मिल्क', 'पनीर', 'दूध', 'घी', 'दही'],
  lactose: ['milk', 'doodh', 'paneer', 'cheese', 'butter', 'cream', 'curd', 'yogurt', 'ghee', 'dahi'],
  gluten: ['wheat', 'bread', 'roti', 'naan', 'maggi', 'noodle', 'atta', 'flour', 'gehu', 'गेहूँ', 'रोटी'],
  wheat: ['wheat', 'bread', 'roti', 'naan', 'maggi', 'noodle', 'atta', 'flour'],
  egg: ['egg', 'anda', 'अंडा'],
  nut: ['peanut', 'cashew', 'almond', 'walnut', 'nut', 'moongfali', 'मूँगफली'],
  peanut: ['peanut', 'moongfali', 'मूँगफली'],
  soy: ['soy', 'soya', 'tofu'],
  onion: ['onion', 'pyaaz', 'pyaz', 'प्याज़'],
  garlic: ['garlic', 'lahsun', 'लहसुन'],
  chilli: ['chilli', 'chili', 'mirch', 'मिर्च'],
  spicy: ['chilli', 'chili', 'mirch', 'मिर्च'],
};

function isAllergenConflict(name: string, restrictions: string): boolean {
  const lowerRestrictions = restrictions.toLowerCase();
  const lowerName = name.toLowerCase();
  for (const [key, words] of Object.entries(ALLERGEN_KEYWORDS)) {
    if (!lowerRestrictions.includes(key)) continue;
    if (words.some((w) => lowerName.includes(w))) return true;
  }
  return false;
}

function repairJson(text: string): string {
  // Remove trailing commas before } or ]
  let cleaned = text.replace(/,\s*([}\]])/g, '$1');
  // Escape raw control characters that leaked inside JSON strings
  cleaned = cleaned.replace(/("(?:\\.|[^"\\])*")/g, (match) =>
    match.replace(/[\n\r\t]/g, (ch) => (ch === '\n' ? '\\n' : ch === '\r' ? '\\r' : '\\t')),
  );
  // If the model truncated the object, close open strings/arrays/objects
  const stack: string[] = [];
  let inString = false;
  let escaped = false;
  for (const ch of cleaned) {
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\' && inString) {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === '{' || ch === '[') stack.push(ch === '{' ? '}' : ']');
    else if (ch === '}' || ch === ']') stack.pop();
  }
  if (inString) cleaned += '"';
  while (stack.length) cleaned += stack.pop();
  return cleaned;
}

export function extractJsonObject(raw: string): unknown {
  const withoutFences = raw.replace(/```(?:json)?/gi, '').trim();
  const start = withoutFences.indexOf('{');
  if (start === -1) throw new Error('AI response did not contain a JSON object.');
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < withoutFences.length; i++) {
    const ch = withoutFences[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\' && inString) {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        const candidate = withoutFences.slice(start, i + 1);
        try {
          return JSON.parse(candidate);
        } catch {
          return JSON.parse(repairJson(candidate));
        }
      }
    }
  }
  return JSON.parse(repairJson(withoutFences.slice(start)));
}

function str(value: unknown, max = 400): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function num(value: unknown, fallback: number, min: number, max: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function strArray(value: unknown, maxItems: number, maxLen = 400): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((v) => str(v, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function pickRecipeImage(recipeName: string, ingredients: string[]): string | undefined {
  const hay = `${recipeName} ${ingredients.join(' ')}`.toLowerCase();
  const match: Array<[RegExp, string]> = [
    [/biryani|pulao|dum|rice/i, '/images/biryani.jpg'],
    [/maggi|noodle|chowmein|hakka/i, '/images/masala-maggi.jpg'],
    [/paneer|butter masala|tikka masala|shahi/i, '/images/butter-paneer.jpg'],
    [/tikki|samosa|aloo|potato|bhaji|pakora/i, '/images/aloo-tikki.jpg'],
    [/chaat|pani puri|golgappa|chutney/i, '/images/chaat.jpg'],
    [/dosa|idli|vada|sambar|chutney/i, '/images/dosa.jpg'],
    [/bread|toast|sandwich/i, '/images/naan-curry.jpg'],
    [/thali|dal|curry|sabzi|karahi|roti|naan/i, '/images/curry-rice.jpg'],
    [/cake|dessert|sweet|kheer|halwa|chocolate/i, '/images/dessert.jpg'],
    [/chai|tea|kulhad/i, '/images/chai.jpg'],
    [/egg|bhurji|omelette/i, '/images/feast-spread.jpg'],
  ];
  for (const [re, url] of match) {
    if (re.test(hay)) return url;
  }
  return undefined;
}

/**
 * Validates and normalizes untrusted AI JSON into a safe, displayable Recipe.
 * Throws if the payload cannot be rescued into a real recipe.
 */
export function normalizeRecipe(raw: unknown, req: RecipeRequest, source: 'ai' | 'fallback'): Recipe {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('AI returned a non-object response.');
  }
  const obj = raw as Record<string, unknown>;
  const recipeName = str(obj.recipeName, 120);
  const instructions = strArray(obj.instructions, 10, 500);
  if (!recipeName || instructions.length === 0) {
    throw new Error('AI response is missing a recipe name or instructions.');
  }

  const rawIngredients: RecipeIngredient[] = Array.isArray(obj.ingredients)
    ? obj.ingredients.slice(0, 20).map((item) => {
        const it = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
        return {
          name: str(it.name, 80),
          quantity: str(it.quantity, 60) || 'as needed',
          available: it.available !== false,
        };
      }).filter((i) => i.name)
    : [];

  const allOptional = strArray(obj.missingOptionalIngredients, 8, 120);
  const unavailable = (req.unavailableIngredients ?? []).map((s) => s.toLocaleLowerCase());
  const isUnavailable = (name: string) => {
    const lower = name.toLocaleLowerCase();
    return unavailable.some((u) => {
      const escaped = u.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}s?([^\\p{L}\\p{N}]|$)`, 'u').test(lower);
    });
  };

  // Ingredients flagged unavailable are moved to missingOptionalIngredients so we never
  // pretend the user has something they did not provide.
  const ingredients: RecipeIngredient[] = [];
  const missingOptionalIngredients: string[] = [...allOptional];
  for (const ing of rawIngredients) {
    if (!ing.available || isUnavailable(ing.name)) {
      const label = ing.quantity && ing.quantity !== 'as needed' ? `${ing.name} (${ing.quantity})` : ing.name;
      if (!missingOptionalIngredients.some((m) => m.toLowerCase().includes(ing.name.toLowerCase()))) {
        missingOptionalIngredients.push(label);
      }
      continue;
    }
    if (isAllergenConflict(ing.name, req.restrictions)) {
      if (!missingOptionalIngredients.some((m) => m.toLowerCase().includes('allergy'))) {
        missingOptionalIngredients.push(`Skipped "${ing.name}" because it may conflict with your stated restriction`);
      }
      continue;
    }
    ingredients.push(ing);
  }

  if (ingredients.length === 0) {
    ingredients.push(
      ...req.ingredients.slice(0, 6).map((name) => ({ name, quantity: 'as needed', available: true })),
    );
  }

  for (const name of req.unavailableIngredients ?? []) {
    if (!missingOptionalIngredients.some((m) => m.toLocaleLowerCase().includes(name.toLocaleLowerCase()))) {
      missingOptionalIngredients.push(`Nahi hai: ${name}`);
    }
  }

  // Safety net: strip any instruction mentioning a restricted allergen or an explicitly unavailable item.
  const safeInstructions = instructions.filter(
    (step) => !isAllergenConflict(step, req.restrictions) && !isUnavailable(step),
  );
  if (safeInstructions.length === 0) {
    throw new Error('No safe instructions remained after filtering.');
  }

  const rawSubstitutions = strArray(obj.substitutions, 5, 200).filter(
    (s) => !isAllergenConflict(s, req.restrictions) && !isUnavailable(s),
  );
  const missingSafe = missingOptionalIngredients
    .filter((m) => !isAllergenConflict(m, req.restrictions))
    .slice(0, 8);

  const prepTimeMinutes = num(obj.prepTimeMinutes, 5, 0, 90);
  const cookTimeMinutes = Math.min(
    num(obj.cookTimeMinutes, Math.max(5, req.maxCookTimeMinutes - prepTimeMinutes), 1, 110),
    Math.max(1, req.maxCookTimeMinutes - prepTimeMinutes),
  );
  const totalTimeMinutes = prepTimeMinutes + cookTimeMinutes;
  const difficultyRaw = str(obj.difficulty, 12).toLowerCase();
  const difficulty: Difficulty =
    difficultyRaw === 'hard' ? 'Hard' : difficultyRaw === 'medium' ? 'Medium' : 'Easy';

  return {
    recipeName,
    description: str(obj.description, 300) || 'A quick, delicious recipe made with what you already have.',
    prepTimeMinutes,
    cookTimeMinutes,
    totalTimeMinutes,
    servings: num(obj.servings, 2, 1, 6),
    difficulty,
    ingredients,
    missingOptionalIngredients: missingSafe,
    instructions: safeInstructions,
    tips: strArray(obj.tips, 4, 260),
    substitutions: rawSubstitutions,
    image: pickRecipeImage(recipeName, ingredients.map((i) => i.name)),
    source,
    generatedAt: new Date().toISOString(),
  };
}
