'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  ChefHat,
  Clock3,
  Copy,
  ExternalLink,
  Flame,
  Headphones,
  Info,
  Loader2,
  PartyPopper,
  Printer,
  RefreshCw,
  Share2,
  Users,
  Utensils,
  Zap,
} from 'lucide-react';
import { notifySavedChanged } from '@/components/SiteChrome';
import { CookingMode } from '@/components/CookingMode';
import { VoiceQuickMode } from '@/components/VoiceQuickMode';
import { playSuccessChime } from '@/lib/celebration';
import { saveRecipe } from '@/lib/client-storage';
import { recipeAsText, shareRecipe } from '@/lib/share-card';
import type { GenerateResponse, Recipe, RecipeRequest } from '@/types/recipe';

interface Props {
  recipe: Recipe;
  request: RecipeRequest;
  meta?: GenerateResponse | null;
  onRegenerate?: () => void;
  regenerating?: boolean;
  showFullPageLink?: boolean;
}

export function RecipeView({
  recipe,
  request,
  meta,
  onRegenerate,
  regenerating = false,
  showFullPageLink = true,
}: Props) {
  const [checkedIngredients, setCheckedIngredients] = useState<Set<number>>(new Set());
  const [checkedSteps, setCheckedSteps] = useState<Set<number>>(new Set());
  const [cookingOpen, setCookingOpen] = useState(false);
  const [voiceMode, setVoiceMode] = useState<'sound' | 'quick' | null>(null);
  const [askDismissed, setAskDismissed] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [celebrateOpen, setCelebrateOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [sharing, setSharing] = useState(false);

  const flash = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast((current) => (current === message ? null : current)), 3000);
  };

  const toggle = (set: Set<number>, setter: (s: Set<number>) => void, index: number) => {
    const next = new Set(set);
    if (next.has(index)) next.delete(index);
    else next.add(index);
    setter(next);
  };

  useEffect(() => {
    setAskDismissed(false);
    setConfirmOpen(false);
    setCelebrateOpen(false);
  }, [recipe]);

  const requestDone = () => setConfirmOpen(true);

  const confirmDone = () => {
    setConfirmOpen(false);
    setCelebrateOpen(true);
    setAskDismissed(true);
    playSuccessChime();
  };

  const handleSave = () => {
    saveRecipe(request, recipe);
    setSaved(true);
    notifySavedChanged();
    flash('Recipe save ho gayi! 📌 Header ka Saved tab mein dekhein.');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(recipeAsText(recipe));
      flash('Recipe copy ho gayi — WhatsApp pe paste karein!');
    } catch {
      flash('Clipboard available nahi hai; browser permissions check karein.');
    }
  };

  const handleShare = async () => {
    setSharing(true);
    try {
      const result = await shareRecipe(recipe);
      flash(
        result === 'shared'
          ? 'Recipe card share ho gaya!'
          : result === 'downloaded'
            ? 'Recipe card PNG download ho gaya — WhatsApp pe bhejein!'
            : 'Recipe text copy ho gaya — WhatsApp pe paste karein!',
      );
    } catch {
      flash('Share fail ho gaya; Copy ya Print use karein.');
    } finally {
      setSharing(false);
    }
  };

  return (
    <section id="printable-recipe" className="animate-rise space-y-6">
      {toast && (
        <div className="no-print fixed bottom-5 left-1/2 z-[80] -translate-x-1/2 rounded-2xl bg-charcoal px-5 py-3 text-sm font-semibold text-cream shadow-2xl dark:border dark:border-saffron/40" role="status">
          {toast}
        </div>
      )}

      {recipe.notice && (
        <div className="no-print flex items-start gap-3 rounded-2xl border border-turmeric/40 bg-turmeric/10 px-4 py-3 text-sm text-charcoal dark:text-cream">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-turmeric" />
          <span>{recipe.notice}</span>
        </div>
      )}

      {/* Chalkboard "Aaj ka Special" hero */}
      <div className="chalkboard relative overflow-hidden rounded-3xl border-[6px] border-[#8c6a3d] px-6 py-8 text-cream sm:px-10 sm:py-10">
        <div className="relative z-10 grid items-center gap-6 md:grid-cols-[1fr_240px]">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cream/25 bg-cream/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-saffron-glow">
              <span>✦</span> Aaj ka Special <span>✦</span>
            </div>
            <h2 className="font-display text-3xl font-extrabold leading-tight text-cream sm:text-5xl">
              {recipe.recipeName}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-cream/80 sm:text-base">
              {recipe.description}
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5 text-xs font-semibold sm:text-sm">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cream/10 px-3 py-1.5">
                <Clock3 className="h-4 w-4 text-saffron-glow" /> {recipe.totalTimeMinutes} min total
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cream/10 px-3 py-1.5">
                <Flame className="h-4 w-4 text-saffron-glow" /> {recipe.difficulty}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cream/10 px-3 py-1.5">
                <Users className="h-4 w-4 text-saffron-glow" /> Serves {recipe.servings}
              </span>
              {recipe.source === 'fallback' && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-saffron/20 px-3 py-1.5 text-saffron-glow">
                  Offline Chef
                </span>
              )}
            </div>
          </div>
          <div className="hidden md:block">
            <img
              src={recipe.image || '/images/thali.jpg'}
              alt={recipe.recipeName}
              className="aspect-square w-full rounded-2xl object-cover shadow-2xl ring-4 ring-saffron/40"
            />
          </div>
        </div>
        <div className="absolute bottom-3 right-4 z-10 rounded-full border border-cream/20 bg-cream/10 px-3 py-1 text-[10px] font-bold tracking-[0.18em] text-cream/75">
          Made by Radhika ✦
        </div>
        <div className="truck-art-border absolute bottom-0 left-0 right-0 opacity-70" />
      </div>

      {/* Mobile image */}
      <img
        src={recipe.image || '/images/thali.jpg'}
        alt={recipe.recipeName}
        className="aspect-[16/10] w-full rounded-3xl object-cover shadow-dhaba-card md:hidden"
      />

      {/* Action bar */}
      <div className="no-print flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCookingOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-dhaba-green px-4 py-2.5 text-sm font-bold text-white shadow-md hover:bg-dhaba-green-light"
        >
          <ChefHat className="h-4 w-4" /> Cooking Mode
        </button>
        <button
          type="button"
          onClick={() => setVoiceMode('sound')}
          className="inline-flex items-center gap-2 rounded-xl bg-saffron px-4 py-2.5 text-sm font-bold text-charcoal shadow-md hover:bg-saffron-glow"
        >
          <Headphones className="h-4 w-4" /> Sound Mode
        </button>
        <button
          type="button"
          onClick={() => setVoiceMode('quick')}
          className="inline-flex items-center gap-2 rounded-xl border border-saffron/50 bg-saffron/15 px-4 py-2.5 text-sm font-bold text-charcoal hover:bg-saffron/25 dark:text-cream"
        >
          <Zap className="h-4 w-4" /> Quick Mode
        </button>
        <button
          type="button"
          onClick={requestDone}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold shadow-md transition-colors ${
            celebrateOpen
              ? 'bg-dhaba-green/20 text-dhaba-green dark:text-saffron-glow'
              : 'bg-dhaba-green text-white hover:bg-dhaba-green-light'
          }`}
        >
          <PartyPopper className="h-4 w-4" /> {celebrateOpen ? 'Bana diya! 🎉' : 'Maine bana diya!'}
        </button>
        <button
          type="button"
          onClick={handleSave}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-colors ${
            saved
              ? 'border-dhaba-green bg-dhaba-green/10 text-dhaba-green dark:text-saffron-glow'
              : 'border-charcoal/15 bg-white/70 text-charcoal hover:border-saffron dark:border-cream/15 dark:bg-charcoal-soft dark:text-cream'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} /> {saved ? 'Saved' : 'Save'}
        </button>
        <button
          type="button"
          onClick={handleShare}
          disabled={sharing}
          className="inline-flex items-center gap-2 rounded-xl border border-saffron/50 bg-saffron/15 px-4 py-2.5 text-sm font-bold text-charcoal hover:bg-saffron/25 disabled:opacity-60 dark:text-cream"
        >
          <Share2 className="h-4 w-4" /> {sharing ? 'Making card...' : 'Share Card'}
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-xl border border-charcoal/15 bg-white/70 px-4 py-2.5 text-sm font-bold text-charcoal hover:border-saffron dark:border-cream/15 dark:bg-charcoal-soft dark:text-cream"
        >
          <Copy className="h-4 w-4" /> Copy
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl border border-charcoal/15 bg-white/70 px-4 py-2.5 text-sm font-bold text-charcoal hover:border-saffron dark:border-cream/15 dark:bg-charcoal-soft dark:text-cream"
        >
          <Printer className="h-4 w-4" /> Print
        </button>
        {onRegenerate && (
          <button
            type="button"
            onClick={onRegenerate}
            disabled={regenerating}
            className="inline-flex items-center gap-2 rounded-xl border border-chilli/40 bg-chilli/10 px-4 py-2.5 text-sm font-bold text-chilli hover:bg-chilli/20 disabled:opacity-60 dark:text-saffron-glow"
          >
            {regenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Regenerate
          </button>
        )}
        {showFullPageLink && (
          <Link
            href="/recipe"
            className="inline-flex items-center gap-2 rounded-xl border border-charcoal/15 bg-white/70 px-4 py-2.5 text-sm font-bold text-charcoal hover:border-saffron dark:border-cream/15 dark:bg-charcoal-soft dark:text-cream"
          >
            <ExternalLink className="h-4 w-4" /> Full page
          </Link>
        )}
      </div>

      {!askDismissed && !confirmOpen && !celebrateOpen && (
        <div className="no-print animate-rise flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-saffron/40 bg-saffron/10 px-5 py-3.5 text-charcoal dark:text-cream">
          <p className="text-sm font-bold">🍲 Recipe tayyar hai! Kya aapne ye banaya?</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={requestDone}
              className="rounded-xl bg-dhaba-green px-3.5 py-2 text-xs font-extrabold text-white hover:bg-dhaba-green-light"
            >
              Haan, bana diya! 🎉
            </button>
            <button
              type="button"
              onClick={() => setAskDismissed(true)}
              className="rounded-xl border border-charcoal/15 px-3.5 py-2 text-xs font-bold hover:border-saffron dark:border-cream/15"
            >
              Abhi nahi
            </button>
          </div>
        </div>
      )}

      {voiceMode && (
        <VoiceQuickMode
          key={voiceMode}
          recipe={recipe}
          language={request.language}
          initialMode={voiceMode}
          onDone={requestDone}
          onClose={() => setVoiceMode(null)}
        />
      )}

      {confirmOpen && (
        <div
          className="no-print fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Did you make the recipe?"
        >
          <div className="animate-rise w-full max-w-sm rounded-3xl border border-saffron/50 bg-cream p-6 text-center text-charcoal shadow-2xl dark:bg-charcoal-soft dark:text-cream">
            <div className="text-4xl">🍲</div>
            <h3 className="mt-3 font-display text-2xl font-extrabold">Did you make it?</h3>
            <p className="mt-2 text-sm text-charcoal/70 dark:text-cream/70">
              Kya aapne <strong>{recipe.recipeName}</strong> bana diya?
            </p>
            <div className="mt-6 flex flex-col gap-2">
              <button
                type="button"
                onClick={confirmDone}
                className="rounded-xl bg-dhaba-green px-4 py-3 text-sm font-extrabold text-white hover:bg-dhaba-green-light"
              >
                Haan, bana diya! 🎉
              </button>
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-xl border border-charcoal/15 px-4 py-2.5 text-sm font-bold hover:border-saffron dark:border-cream/15"
              >
                Abhi nahi, baad mein
              </button>
            </div>
          </div>
        </div>
      )}

      {celebrateOpen && (
        <div
          className="no-print fixed inset-0 z-[95] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Thank you for using Rasbora Da Dhaba"
        >
          <div className="animate-rise w-full max-w-md rounded-3xl border-2 border-saffron bg-gradient-to-b from-[#2a1b12] to-[#140e0a] p-8 text-center text-cream shadow-2xl">
            <div className="text-5xl">🎉🎊</div>
            <p className="mt-3 text-xs font-bold uppercase tracking-[0.28em] text-saffron-glow">POP POP!</p>
            <h3 className="mt-2 font-display text-3xl font-extrabold">Wah, kamaal ban gaya!</h3>
            <p className="mt-4 text-base leading-relaxed">Thank you for using me ❤️</p>
            <p className="mt-1 text-base leading-relaxed">Umeed hai aapko recipe pasand aayi hogi!</p>
            <p className="mt-5 text-xs font-bold tracking-[0.2em] text-cream/60">MADE BY RADHIKA ✦</p>
            <button
              type="button"
              onClick={() => setCelebrateOpen(false)}
              className="mt-6 w-full rounded-xl bg-saffron px-4 py-3 text-sm font-extrabold text-charcoal hover:bg-saffron-glow"
            >
              Maza aa gaya! 😋
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)]">
        {/* Order parchi ingredients */}
        <div className="parchi relative overflow-hidden rounded-2xl border border-[#c9a97a]/60 px-6 py-6 text-charcoal dark:text-cream">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-chilli">ORDER PARCHI</p>
              <h3 className="mt-1 font-display text-2xl font-bold">Ingredients</h3>
            </div>
            <span className="rotate-6 rounded-md border-2 border-chilli/60 px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider text-chilli">
              Fresh ✦
            </span>
          </div>

          <ul className="space-y-2.5">
            {recipe.ingredients.map((item, index) => (
              <li key={`${item.name}-${index}`}>
                <button
                  type="button"
                  onClick={() => toggle(checkedIngredients, setCheckedIngredients, index)}
                  className="flex w-full items-start gap-2.5 text-left text-sm"
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition-colors ${
                      checkedIngredients.has(index)
                        ? 'border-dhaba-green bg-dhaba-green text-white'
                        : 'border-charcoal/35 dark:border-cream/35'
                    }`}
                  >
                    {checkedIngredients.has(index) && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                  </span>
                  <span className={checkedIngredients.has(index) ? 'line-through opacity-50' : ''}>
                    <strong>{item.name}</strong>
                    {item.quantity ? <span className="text-charcoal/70 dark:text-cream/65"> — {item.quantity}</span> : null}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {recipe.missingOptionalIngredients.length > 0 && (
            <div className="mt-5 border-t border-dashed border-charcoal/25 pt-4 dark:border-cream/25">
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-chilli">
                Optional / Ghar mein nahi hai
              </p>
              <ul className="mt-2 space-y-1 text-xs text-charcoal/70 dark:text-cream/70">
                {recipe.missingOptionalIngredients.map((item, i) => (
                  <li key={i}>• {item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Numbered instructions */}
        <div className="rounded-3xl border border-charcoal/10 bg-white/75 p-6 shadow-dhaba-card dark:border-cream/10 dark:bg-charcoal-soft/85 sm:p-8">
          <div className="mb-5 flex items-center gap-2">
            <Utensils className="h-5 w-5 text-saffron-deep dark:text-saffron" />
            <h3 className="font-display text-2xl font-bold text-charcoal dark:text-cream">Banane ka tarika</h3>
          </div>

          <ol className="space-y-4">
            {recipe.instructions.map((step, index) => (
              <li key={index} className="flex items-start gap-3.5">
                <button
                  type="button"
                  onClick={() => toggle(checkedSteps, setCheckedSteps, index)}
                  aria-label={`Mark step ${index + 1} done`}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-display text-lg font-extrabold transition-colors ${
                    checkedSteps.has(index)
                      ? 'bg-dhaba-green text-white'
                      : 'bg-saffron/20 text-saffron-deep dark:text-saffron'
                  }`}
                >
                  {checkedSteps.has(index) ? <Check className="h-5 w-5" /> : index + 1}
                </button>
                <p
                  className={`pt-1 text-sm leading-relaxed sm:text-base ${
                    checkedSteps.has(index)
                      ? 'text-charcoal/45 line-through dark:text-cream/45'
                      : 'text-charcoal dark:text-cream/90'
                  }`}
                >
                  {step}
                </p>
              </li>
            ))}
          </ol>

          {(recipe.tips.length > 0 || recipe.substitutions.length > 0) && (
            <div className="mt-7 grid gap-4 border-t border-charcoal/10 pt-6 dark:border-cream/10 sm:grid-cols-2">
              {recipe.tips.length > 0 && (
                <div className="rounded-2xl bg-turmeric/10 p-4">
                  <h4 className="text-xs font-extrabold uppercase tracking-[0.2em] text-saffron-deep dark:text-turmeric">
                    Dhaba Tips
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-charcoal/80 dark:text-cream/75">
                    {recipe.tips.map((tip, i) => (
                      <li key={i}>• {tip}</li>
                    ))}
                  </ul>
                </div>
              )}
              {recipe.substitutions.length > 0 && (
                <div className="rounded-2xl bg-dhaba-green/10 p-4">
                  <h4 className="text-xs font-extrabold uppercase tracking-[0.2em] text-dhaba-green dark:text-dhaba-green-light">
                    Substitutions
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-charcoal/80 dark:text-cream/75">
                    {recipe.substitutions.map((sub, i) => (
                      <li key={i}>• {sub}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <p className="no-print text-center text-[11px] text-charcoal/50 dark:text-cream/45">
        ⚠️ Allergy &amp; food-safety reminder: Recipes are AI-generated suggestions. Check every ingredient label and
        cook to safe temperatures; for severe allergies, consult a professional.
      </p>

      {meta?.provider && (
        <p className="no-print text-center text-[10px] text-charcoal/35 dark:text-cream/35">
          Served by {meta.provider === 'cache' ? 'instant cache' : meta.provider}
          {meta.cached ? ' · cached' : ''}
        </p>
      )}

      {cookingOpen && <CookingMode recipe={recipe} onClose={() => setCookingOpen(false)} />}
    </section>
  );
}
