'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ChefHat,
  Clock3,
  Flame,
  Loader2,
  Plus,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { AvailabilityShelf } from '@/components/AvailabilityShelf';
import { Kadhai } from '@/components/Kadhai';
import { MasalaDabba } from '@/components/MasalaDabba';
import { QuickAddShelf } from '@/components/QuickAddShelf';
import { getPantry, getVisitorId, setCurrentRecipe, setPantry } from '@/lib/client-storage';
import { DIET_OPTIONS, LANGUAGE_OPTIONS, LOADING_MESSAGES, TIME_OPTIONS, type RecipePreset } from '@/lib/site-data';
import type { Diet, GenerateResponse, Language, Recipe, RecipeRequest, Taste } from '@/types/recipe';

interface Props {
  onRecipe: (recipe: Recipe, request: RecipeRequest, meta: GenerateResponse) => void;
  initialRequest?: RecipeRequest | null;
  scrollToResult?: boolean;
}

export function GeneratorForm({ onRecipe, initialRequest, scrollToResult = true }: Props) {
  const [ingredients, setIngredients] = useState<string[]>(initialRequest?.ingredients ?? []);
  const [unavailable, setUnavailable] = useState<string[]>(initialRequest?.unavailableIngredients ?? []);
  const [pantryLoaded, setPantryLoaded] = useState(false);
  const [draft, setDraft] = useState('');
  const [taste, setTaste] = useState<Taste>(initialRequest?.taste ?? 'spicy');
  const [maxCookTimeMinutes, setMaxCookTimeMinutes] = useState(initialRequest?.maxCookTimeMinutes ?? 20);
  const [diet, setDiet] = useState<Diet>(initialRequest?.diet ?? 'any');
  const [language, setLanguage] = useState<Language>(initialRequest?.language ?? 'hinglish');
  const [restrictions, setRestrictions] = useState(initialRequest?.restrictions ?? '');
  const [hostelMode, setHostelMode] = useState(initialRequest?.hostelMode ?? false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [remainingToday, setRemainingToday] = useState<number | null>(null);
  const [dailyLimit, setDailyLimit] = useState<number | null>(null);

  useEffect(() => {
    const pantry = getPantry();
    if (!initialRequest) {
      if (pantry.available.length > 0) setIngredients(pantry.available);
      if (pantry.unavailable.length > 0) setUnavailable(pantry.unavailable);
    }
    setPantryLoaded(true);
  }, [initialRequest]);

  useEffect(() => {
    if (pantryLoaded) setPantry({ available: ingredients, unavailable });
  }, [ingredients, unavailable, pantryLoaded]);

  const runGenerate = useCallback(async (request: RecipeRequest) => {
    setLoading(true);
    setError(null);
    setIngredients(request.ingredients);
    setUnavailable(request.unavailableIngredients ?? []);
    setTaste(request.taste);
    setMaxCookTimeMinutes(request.maxCookTimeMinutes);
    setDiet(request.diet);
    setLanguage(request.language);
    setRestrictions(request.restrictions);
    setHostelMode(request.hostelMode);
    setDraft('');

    try {
      const response = await fetch('/api/generate-recipe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-rdd-visitor': getVisitorId(),
        },
        body: JSON.stringify(request),
      });

      const data = (await response.json()) as GenerateResponse & { error?: string; code?: string; remainingToday?: number | null };
      if (!response.ok) {
        if (typeof data.remainingToday === 'number') setRemainingToday(data.remainingToday);
        throw new Error(data.error || 'Kuch gadbad ho gayi, thoda baad try karein.');
      }

      setRemainingToday(data.remainingToday);
      setDailyLimit(data.dailyLimit);
      setCurrentRecipe(data.recipe, request);
      onRecipe(data.recipe, request, data);
      if (scrollToResult) {
        window.setTimeout(() => {
          document.getElementById('recipe-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error — internet check karein aur dobara try karein.');
    } finally {
      setLoading(false);
    }
  }, [onRecipe, scrollToResult]);

  useEffect(() => {
    const onSelectTaste = (event: Event) => {
      const value = (event as CustomEvent<Taste>).detail;
      if (value) {
        setTaste(value);
        document.getElementById('generator')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    window.addEventListener('rdd:select-taste', onSelectTaste);
    return () => window.removeEventListener('rdd:select-taste', onSelectTaste);
  }, []);

  useEffect(() => {
    const onPreset = (event: Event) => {
      const value = (event as CustomEvent<RecipePreset>).detail;
      if (!value || !Array.isArray(value.ingredients) || value.ingredients.length === 0) return;
      document.getElementById('generator')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      void runGenerate({ ...value, regenerate: true });
    };
    window.addEventListener('rdd:preset', onPreset);
    return () => window.removeEventListener('rdd:preset', onPreset);
  }, [runGenerate]);

  useEffect(() => {
    if (!loading) return;
    let i = 0;
    setLoadingMessage(LOADING_MESSAGES[0]);
    const timer = window.setInterval(() => {
      i = (i + 1) % LOADING_MESSAGES.length;
      setLoadingMessage(LOADING_MESSAGES[i]);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [loading]);

  const addIngredient = (raw: string) => {
    const cleaned = raw.replace(/[<>]/g, '').trim().slice(0, 40);
    if (cleaned.length < 2) return;
    setIngredients((prev) => {
      if (prev.length >= 15) return prev;
      if (prev.some((item) => item.toLocaleLowerCase() === cleaned.toLocaleLowerCase())) return prev;
      return [...prev, cleaned];
    });
    setDraft('');
    setError(null);
  };

  const toggleIngredient = (name: string) => {
    const key = name.toLocaleLowerCase();
    const isUnavailable = unavailable.some((item) => item.toLocaleLowerCase() === key);
    if (isUnavailable) {
      setUnavailable((prev) => prev.filter((item) => item.toLocaleLowerCase() !== key));
    }
    setIngredients((prev) =>
      prev.some((item) => item.toLocaleLowerCase() === key)
        ? prev.filter((item) => item.toLocaleLowerCase() !== key)
        : prev.length < 15
          ? [...prev, name]
          : prev,
    );
    setError(null);
  };

  const setAvailability = (name: string, state: 'available' | 'unavailable' | 'unknown') => {
    const key = name.toLocaleLowerCase();
    setUnavailable((prev) => {
      const without = prev.filter((item) => item.toLocaleLowerCase() !== key);
      return state === 'unavailable' && without.length < 15 ? [...without, name] : without;
    });
    if (state === 'available') {
      setIngredients((prev) =>
        prev.some((item) => item.toLocaleLowerCase() === key)
          ? prev
          : prev.length < 15
            ? [...prev, name]
            : prev,
      );
    } else if (state === 'unknown') {
      setIngredients((prev) => prev.filter((item) => item.toLocaleLowerCase() !== key));
    } else {
      setIngredients((prev) => prev.filter((item) => item.toLocaleLowerCase() !== key));
    }
    setError(null);
  };

  const addCustomAvailability = (name: string, state: 'available' | 'unavailable') => {
    const cleaned = name.replace(/[<>]/g, '').trim().slice(0, 40);
    if (cleaned.length < 2) return;
    setAvailability(cleaned, state);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addIngredient(draft);
    } else if (e.key === 'Backspace' && draft === '' && ingredients.length > 0) {
      setIngredients((prev) => prev.slice(0, -1));
    }
  };

  const generate = async (regenerate = false) => {
    if (ingredients.length === 0 && !draft.trim()) {
      setError('Pehle kam se kam ek ingredient add karein — shelf se tap karein ya type karein.');
      return;
    }
    const finalIngredients = [...ingredients];
    if (draft.trim().length >= 2 && !finalIngredients.some((i) => i.toLocaleLowerCase() === draft.trim().toLocaleLowerCase())) {
      finalIngredients.push(draft.trim().slice(0, 40));
    }
    if (finalIngredients.length === 0) {
      setError('Ingredient naam kam se kam 2 letters ka hona chahiye.');
      return;
    }

    const unavailableKeys = new Set(unavailable.map((item) => item.toLocaleLowerCase()));
    if (finalIngredients.every((item) => unavailableKeys.has(item.toLocaleLowerCase()))) {
      setError('Sabhi ingredients unavailable mark hue hain — kam se kam ek item available batayein.');
      return;
    }

    const request: RecipeRequest = {
      ingredients: finalIngredients,
      unavailableIngredients: unavailable,
      taste,
      maxCookTimeMinutes,
      diet,
      language,
      restrictions: restrictions.trim(),
      hostelMode,
      regenerate,
    };

    await runGenerate({ ...request, ingredients: finalIngredients });
  };

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-10">
      {/* LEFT: Masala Dabba */}
      <div className="order-2 flex flex-col items-center rounded-3xl border border-charcoal/10 bg-gradient-to-b from-cream-deep/70 to-cream p-6 shadow-dhaba-card dark:border-cream/10 dark:from-charcoal-soft dark:to-charcoal lg:order-1 lg:sticky lg:top-24">
        <MasalaDabba value={taste} onChange={setTaste} />
        <div className="mt-6 w-full rounded-2xl border border-saffron/25 bg-saffron/10 px-4 py-3 text-center text-xs leading-relaxed text-charcoal/75 dark:text-cream/70">
          <span className="font-bold text-saffron-deep dark:text-saffron">Dhaba Tip:</span> Har bowl ek alag swaad hai.
          Surprise Me chunne par Chef AI aapke ingredients ka sabse mazedaar combo banayega.
        </div>
      </div>

      {/* RIGHT: Shelf + Kadhai + Controls */}
      <div className="order-1 space-y-6 lg:order-2">
        <div className="rounded-3xl border border-charcoal/10 bg-white/75 p-5 shadow-dhaba-card backdrop-blur dark:border-cream/10 dark:bg-charcoal-soft/85 sm:p-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-charcoal/55 dark:text-cream/55">
                STEP 2 · WHAT IS IN YOUR KITCHEN?
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold text-charcoal dark:text-cream sm:text-3xl">
                Ingredients daaliye
              </h3>
            </div>
            <span className="rounded-full bg-cream-deep px-3 py-1 text-xs font-semibold text-charcoal dark:bg-cream/10 dark:text-cream/80">
              {ingredients.length}/15 added
            </span>
          </div>

          <QuickAddShelf ingredients={ingredients} unavailable={unavailable} onToggle={toggleIngredient} />

          <div className="mt-5">
            <AvailabilityShelf
              available={ingredients}
              unavailable={unavailable}
              onSetAvailability={setAvailability}
              onAddCustom={addCustomAvailability}
            />
          </div>

          <div className="mt-5">
            <label htmlFor="ingredient-input" className="sr-only">
              Add an ingredient
            </label>
            <div className="flex gap-2">
              <input
                id="ingredient-input"
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type aur Enter dabayein: aloo, bread, paneer..."
                maxLength={40}
                disabled={ingredients.length >= 15}
                className="min-w-0 flex-1 rounded-xl border border-charcoal/15 bg-cream/70 px-4 py-3 text-sm text-charcoal placeholder:text-charcoal/40 focus:border-saffron focus:outline-none focus:ring-2 focus:ring-saffron/30 disabled:opacity-60 dark:border-cream/15 dark:bg-charcoal dark:text-cream dark:placeholder:text-cream/35"
              />
              <button
                type="button"
                onClick={() => addIngredient(draft)}
                disabled={ingredients.length >= 15 || draft.trim().length < 2}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-chocolate px-4 py-3 text-sm font-semibold text-cream transition-colors hover:bg-charcoal disabled:opacity-40 dark:bg-saffron dark:text-charcoal dark:hover:bg-saffron-glow"
                aria-label="Add ingredient"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Add</span>
              </button>
            </div>

            {ingredients.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {ingredients.map((item) => (
                  <span
                    key={item}
                    className="animate-pop inline-flex items-center gap-1.5 rounded-full border border-saffron/40 bg-saffron/15 py-1 pl-3 pr-1.5 text-xs font-semibold text-charcoal dark:bg-saffron/20 dark:text-cream"
                  >
                    {item}
                    <button
                      type="button"
                      onClick={() => setIngredients((prev) => prev.filter((x) => x !== item))}
                      className="rounded-full p-0.5 text-charcoal/60 hover:bg-saffron/30 hover:text-chilli dark:text-cream/70"
                      aria-label={`Remove ${item}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Kadhai + loading theatre */}
        <div className="relative overflow-hidden rounded-3xl border border-saffron/25 bg-gradient-to-b from-[#2a1b12] via-[#1d140e] to-[#140e0a] px-5 pb-5 pt-2 grain">
          <Kadhai
            ingredients={ingredients}
            cooking={loading}
            statusText={loading ? loadingMessage : undefined}
          />
        </div>

        {/* Settings card */}
        <div className="rounded-3xl border border-charcoal/10 bg-white/75 p-5 shadow-dhaba-card dark:border-cream/10 dark:bg-charcoal-soft/85 sm:p-7">
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-charcoal/55 dark:text-cream/55">
            STEP 3 · BAQI DETAILS
          </p>

          <div className="mt-5 space-y-6">
            {/* Max cook time */}
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-bold text-charcoal dark:text-cream">
                <Clock3 className="h-4 w-4 text-saffron-deep dark:text-saffron" />
                Kitne time mein banana hai?
              </div>
              <div className="flex flex-wrap gap-2">
                {TIME_OPTIONS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setMaxCookTimeMinutes(mins)}
                    aria-pressed={maxCookTimeMinutes === mins}
                    className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                      maxCookTimeMinutes === mins
                        ? 'bg-chilli text-white shadow-[0_6px_18px_-6px_rgba(200,66,43,0.8)] dark:bg-saffron dark:text-charcoal'
                        : 'border border-charcoal/15 bg-cream/60 text-charcoal/75 hover:border-saffron dark:border-cream/15 dark:bg-charcoal dark:text-cream/75'
                    }`}
                  >
                    {mins} min
                  </button>
                ))}
              </div>
            </div>

            {/* Diet */}
            <div>
              <div className="mb-2 text-sm font-bold text-charcoal dark:text-cream">Diet</div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {DIET_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setDiet(option.id)}
                    aria-pressed={diet === option.id}
                    className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition-all sm:text-sm ${
                      diet === option.id
                        ? 'bg-dhaba-green text-white shadow-[0_6px_18px_-6px_rgba(31,92,60,0.8)]'
                        : 'border border-charcoal/15 bg-cream/60 text-charcoal/75 hover:border-dhaba-green dark:border-cream/15 dark:bg-charcoal dark:text-cream/75'
                    }`}
                  >
                    <span>{option.emoji}</span>
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Language */}
            <div>
              <div className="mb-2 text-sm font-bold text-charcoal dark:text-cream">Recipe ki bhasha</div>
              <div className="grid grid-cols-3 gap-2">
                {LANGUAGE_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setLanguage(option.id)}
                    aria-pressed={language === option.id}
                    className={`rounded-xl px-3 py-2.5 text-center transition-all ${
                      language === option.id
                        ? 'bg-charcoal text-cream shadow-md dark:bg-cream dark:text-charcoal'
                        : 'border border-charcoal/15 bg-cream/60 text-charcoal/75 hover:border-saffron dark:border-cream/15 dark:bg-charcoal dark:text-cream/75'
                    }`}
                  >
                    <span className="block text-sm font-bold">{option.label}</span>
                    <span className="block text-[10px] opacity-70">{option.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Restrictions */}
            <div>
              <label htmlFor="restrictions" className="mb-2 flex items-center gap-2 text-sm font-bold text-charcoal dark:text-cream">
                <ShieldAlert className="h-4 w-4 text-chilli" />
                Allergies / Skip karna hai? <span className="font-normal text-charcoal/50 dark:text-cream/50">(optional)</span>
              </label>
              <input
                id="restrictions"
                type="text"
                value={restrictions}
                onChange={(e) => setRestrictions(e.target.value)}
                maxLength={150}
                placeholder="e.g. no dairy, no onion garlic, nut allergy"
                className="w-full rounded-xl border border-charcoal/15 bg-cream/70 px-4 py-3 text-sm text-charcoal placeholder:text-charcoal/40 focus:border-saffron focus:outline-none focus:ring-2 focus:ring-saffron/30 dark:border-cream/15 dark:bg-charcoal dark:text-cream dark:placeholder:text-cream/35"
              />
              <p className="mt-1.5 text-[11px] text-charcoal/55 dark:text-cream/50">
                ⚠️ Allergy self-check: AI recipes are suggestions, not medical advice. Ingredients aur labels khud verify karein.
              </p>
            </div>

            {/* Hostel mode toggle */}
            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-saffron/30 bg-saffron/10 px-4 py-3.5">
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-saffron/25 text-saffron-deep dark:text-saffron">
                  <Flame className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm font-bold text-charcoal dark:text-cream">Hostel Mode</span>
                  <span className="block text-xs text-charcoal/60 dark:text-cream/55">
                    Kettle / 1 induction · minimal utensils · budget friendly
                  </span>
                </span>
              </span>
              <input
                type="checkbox"
                checked={hostelMode}
                onChange={(e) => setHostelMode(e.target.checked)}
                className="peer sr-only"
              />
              <span className="relative h-7 w-12 shrink-0 rounded-full bg-charcoal/25 transition-colors peer-checked:bg-dhaba-green">
                <span className="absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
              </span>
            </label>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-chilli/35 bg-chilli/10 px-4 py-3 text-sm font-medium text-chilli-deep dark:text-chilli"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => generate(false)}
            disabled={loading}
            className={`cta-shimmer group relative mt-6 flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-r from-saffron-deep via-saffron to-saffron-glow px-6 py-4 text-base font-extrabold text-charcoal shadow-saffron-glow transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:cursor-wait disabled:opacity-80 sm:text-lg ${
              loading ? 'animate-shimmer' : ''
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Chef AI bana raha hai...
              </>
            ) : (
              <>
                <ChefHat className="h-5 w-5 transition-transform group-hover:-rotate-6" />
                Generate Recipe
                <Sparkles className="h-5 w-5" />
              </>
            )}
          </button>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-charcoal/55 dark:text-cream/50">
            <span>✨ 100% free · No login · Instant Indian recipes</span>
            {remainingToday !== null && (
              <span>
                Aaj baaki: <strong className="text-dhaba-green dark:text-saffron">{remainingToday}</strong>
                {dailyLimit !== null ? ` / ${dailyLimit}` : ''} recipes
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
