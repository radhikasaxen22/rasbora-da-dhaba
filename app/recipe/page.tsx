'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowLeft, ChefHat } from 'lucide-react';
import { RecipeView } from '@/components/RecipeView';
import { getCurrentRecipe, getVisitorId, setCurrentRecipe } from '@/lib/client-storage';
import { generateLocalRecipe } from '@/lib/local-chef';
import type { GenerateResponse, Recipe, RecipeRequest } from '@/types/recipe';

const DEMO_REQUEST: RecipeRequest = {
  ingredients: ['aloo', 'pyaaz', 'bread'],
  taste: 'crispy',
  maxCookTimeMinutes: 20,
  diet: 'vegetarian',
  language: 'hinglish',
  restrictions: '',
  hostelMode: false,
  regenerate: false,
};

export default function RecipePage() {
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [request, setRequest] = useState<RecipeRequest>(DEMO_REQUEST);
  const [meta, setMeta] = useState<GenerateResponse | null>(null);
  const [regenerating, setRegenerating] = useState(false);

  useEffect(() => {
    const current = getCurrentRecipe();
    if (current) {
      setRecipe(current.recipe);
      setRequest(current.request);
    } else {
      const demo = generateLocalRecipe(DEMO_REQUEST);
      setRecipe(demo);
      setCurrentRecipe(demo, DEMO_REQUEST);
    }
  }, []);

  const regenerate = async () => {
    if (regenerating) return;
    setRegenerating(true);
    try {
      const response = await fetch('/api/generate-recipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-rdd-visitor': getVisitorId() },
        body: JSON.stringify({ ...request, regenerate: true }),
      });
      const data = (await response.json()) as GenerateResponse & { error?: string };
      if (!response.ok) throw new Error(data.error);
      setRecipe(data.recipe);
      setMeta(data);
      setCurrentRecipe(data.recipe, request);
    } catch {
      // Keep the current recipe visible.
    } finally {
      setRegenerating(false);
    }
  };

  return (
    <main id="main" className="min-h-screen bg-cream py-10 text-charcoal dark:bg-charcoal dark:text-cream sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="no-print mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/#generator"
            className="inline-flex items-center gap-2 rounded-xl border border-charcoal/15 px-4 py-2.5 text-sm font-bold hover:border-saffron dark:border-cream/15"
          >
            <ArrowLeft className="h-4 w-4" /> Naya recipe banao
          </Link>
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-saffron-deep dark:text-saffron">
            <ChefHat className="h-4 w-4" /> Rasbora Da Dhaba · Recipe Card
          </span>
        </div>

        {recipe ? (
          <RecipeView
            recipe={recipe}
            request={request}
            meta={meta}
            onRegenerate={regenerate}
            regenerating={regenerating}
            showFullPageLink={false}
          />
        ) : (
          <div className="flex min-h-[50vh] items-center justify-center">
            <p className="animate-pulse font-display text-2xl font-bold text-charcoal/50 dark:text-cream/50">
              Kadhai garam ho rahi hai...
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
