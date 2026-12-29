'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Bookmark,
  ChefHat,
  Clock3,
  Flame,
  Globe2,
  Heart,
  ShieldCheck,
  Sparkles,
  Star,
  UtensilsCrossed,
} from 'lucide-react';
import { GeneratorForm } from '@/components/GeneratorForm';
import { RecipeView } from '@/components/RecipeView';
import { Reveal } from '@/components/Reveal';
import {
  dailyDateLabel,
  rotateForDay,
  timeBasedGreeting,
  CRAVING_CATEGORIES,
  TRENDING_RECIPES,
  type RecipePreset,
} from '@/lib/site-data';
import type { GenerateResponse, Recipe, RecipeRequest } from '@/types/recipe';

export default function HomePage() {
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [request, setRequest] = useState<RecipeRequest | null>(null);
  const [meta, setMeta] = useState<GenerateResponse | null>(null);
  const [regenerating, setRegenerating] = useState(false);
  const [greeting, setGreeting] = useState(() => timeBasedGreeting(12));
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    setToday(new Date());
    const timer = window.setInterval(() => setToday(new Date()), 60 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  const dailyCravings = useMemo(() => rotateForDay(CRAVING_CATEGORIES, today ?? undefined, 1), [today]);
  const dailyClassics = useMemo(() => rotateForDay(TRENDING_RECIPES, today ?? undefined, 0), [today]);

  // Set the real local-time greeting after hydration to avoid SSR/client mismatch.
  useState(() => {
    if (typeof window !== 'undefined') {
      // eslint-disable-next-line react-hooks/exhaustive-deps
      queueMicrotask(() => setGreeting(timeBasedGreeting()));
    }
    return null;
  });

  const handleRecipe = (nextRecipe: Recipe, nextRequest: RecipeRequest, nextMeta: GenerateResponse) => {
    setRecipe(nextRecipe);
    setRequest(nextRequest);
    setMeta(nextMeta);
  };

  const regenerate = async () => {
    if (!request || regenerating) return;
    setRegenerating(true);
    try {
      const { getVisitorId } = await import('@/lib/client-storage');
      const response = await fetch('/api/generate-recipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-rdd-visitor': getVisitorId() },
        body: JSON.stringify({ ...request, regenerate: true }),
      });
      const data = (await response.json()) as GenerateResponse & { error?: string };
      if (!response.ok) throw new Error(data.error || 'Regenerate fail ho gaya.');
      setRecipe(data.recipe);
      setMeta(data);
      const { setCurrentRecipe } = await import('@/lib/client-storage');
      setCurrentRecipe(data.recipe, request);
    } catch {
      // Keep the existing recipe on screen; the user can retry from the form.
    } finally {
      setRegenerating(false);
    }
  };

  const pickCraving = (preset: RecipePreset) => {
    window.dispatchEvent(new CustomEvent('rdd:preset', { detail: preset }));
  };

  return (
    <main id="main">
      {/* CINEMATIC HERO */}
      <section className="grain relative flex min-h-[90vh] items-center overflow-hidden bg-charcoal text-cream">
        <img
          src="/images/hero-feast.jpg"
          alt="A lavish spread of Indian food"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-charcoal/80 via-charcoal/55 to-charcoal" />
        <div className="absolute -left-32 top-20 h-96 w-96 rounded-full bg-saffron/15 blur-[120px]" />
        <div className="absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-chilli/15 blur-[110px]" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-saffron/40 bg-charcoal/70 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-saffron-glow backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" /> Free AI Dhaba · No login · No credit card
            </div>

            <h1 className="mt-6 font-display text-5xl font-extrabold leading-[1.06] tracking-tight text-cream sm:text-6xl lg:text-7xl">
              Bhook lagi hai?{' '}
              <span className="italic text-saffron">Chef AI</span> se poochho.
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-cream/85 sm:text-xl">
              Ghar mein jo hai, usi se kuch delicious banayein!{' '}
              <span className="font-semibold text-saffron-glow">{greeting.line}</span> {greeting.sub}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#generator"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-saffron-deep via-saffron to-saffron-glow px-7 py-4 text-base font-extrabold text-charcoal shadow-saffron-glow transition-transform hover:scale-[1.02]"
              >
                <ChefHat className="h-5 w-5" /> Recipe Banao
                <ArrowDown className="h-4 w-4" />
              </a>
              <a
                href="#how"
                className="inline-flex items-center gap-2 rounded-2xl border border-cream/25 bg-cream/5 px-6 py-4 text-sm font-bold text-cream backdrop-blur transition-colors hover:border-saffron hover:text-saffron"
              >
                Kaise kaam karta hai? <ArrowRight className="h-4 w-4" />
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold text-cream/70">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-saffron" /> 100% Free</span>
              <span className="inline-flex items-center gap-1.5"><Globe2 className="h-4 w-4 text-saffron" /> English · हिन्दी · Hinglish</span>
              <span className="inline-flex items-center gap-1.5"><Flame className="h-4 w-4 text-saffron" /> Hostel Mode</span>
              <span className="inline-flex items-center gap-1.5"><Heart className="h-4 w-4 text-saffron" /> No account needed</span>
            </div>
          </div>
        </div>

        <div className="truck-art-border absolute bottom-0 left-0 right-0" />
      </section>

      {/* GENERATOR */}
      <section id="generator" className="scroll-mt-20 bg-cream py-16 text-charcoal dark:bg-charcoal dark:text-cream sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mb-10 text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-saffron-deep dark:text-saffron">
                YOUR KITCHEN · OUR DHABA
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold sm:text-5xl">
                Aaj kya <span className="italic text-saffron-deep dark:text-saffron">banayein?</span>
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm text-charcoal/70 dark:text-cream/65 sm:text-base">
                Masala Dabba se swaad chuno, shelf se ingredients tap karein, aur Kadhai garam hone dein.
                Chef AI 20 seconds mein ek fresh recipe bana dega.
              </p>
            </div>
          </Reveal>

          <GeneratorForm onRecipe={handleRecipe} scrollToResult />
        </div>
      </section>

      {/* RECIPE RESULT */}
      {recipe && request && (
        <section
          id="recipe-result"
          className="scroll-mt-20 border-y-4 border-saffron/40 bg-cream-deep/60 py-14 text-charcoal dark:bg-charcoal-soft/50 dark:text-cream sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mb-6 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.25em] text-dhaba-green dark:text-saffron">
              <Star className="h-4 w-4 fill-current" /> Fresh from the Kadhai
            </div>
            <RecipeView
              recipe={recipe}
              request={request}
              meta={meta}
              onRegenerate={regenerate}
              regenerating={regenerating}
            />
          </div>
        </section>
      )}

      {/* CRAVING CATEGORIES */}
      <section id="cravings" className="scroll-mt-20 bg-charcoal py-16 text-cream sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-saffron">MOOD-BASED CRAVINGS</p>
                <h2 className="mt-2 font-display text-3xl font-extrabold sm:text-5xl">Aaj ka mood kaisa hai?</h2>
              </div>
              <p className="max-w-sm text-sm text-cream/60">
                Kisi bhi card par tap karein — Chef AI us swaad ki recipe turant bana dega.
              </p>
            </div>
          </Reveal>

          <div className="rail -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-5">
            {dailyCravings.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => pickCraving(cat.preset)}
                className="group relative h-72 w-60 shrink-0 snap-start overflow-hidden rounded-3xl text-left shadow-dhaba-card transition-transform hover:-translate-y-1 sm:h-80 sm:w-auto"
              >
                <img src={cat.image} alt={cat.title} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/35 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <span className="inline-block rounded-full bg-saffron/90 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-charcoal">
                    {cat.badge}
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-bold text-cream">{cat.title}</h3>
                  <p className="mt-0.5 text-xs text-cream/70">{cat.subtitle}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* TRENDING / RECIPE OF THE DAY */}
      <section className="bg-cream py-16 text-charcoal dark:bg-charcoal dark:text-cream sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-saffron-deep dark:text-saffron">
                  AAJ KA SPECIAL · DHABA FAVOURITES
                </p>
                <h2 className="mt-2 font-display text-3xl font-extrabold sm:text-5xl">Dhaba ke classic</h2>
              </div>
              <span className="rounded-full border border-saffron/50 bg-saffron/10 px-4 py-2 text-xs font-bold text-saffron-deep dark:border-saffron/40 dark:text-saffron">
                ⭐ Aaj ka Special{today ? ` · ${dailyDateLabel(today)}` : ''} · har roz naya ✨
              </span>
            </div>
          </Reveal>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {dailyClassics.map((item, idx) => (
              <button
                key={item.title}
                type="button"
                onClick={() => pickCraving(item.preset)}
                className={`group overflow-hidden rounded-3xl border bg-white text-left shadow-dhaba-card transition-transform hover:-translate-y-1 dark:bg-charcoal-soft ${
                  idx === 0
                    ? 'border-saffron/60 ring-2 ring-saffron/25 dark:border-saffron/50'
                    : 'border-charcoal/10 dark:border-cream/10'
                }`}
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <img src={item.image} alt={item.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <span className="absolute left-3 top-3 rounded-full bg-charcoal/85 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-saffron-glow backdrop-blur">
                    {idx === 0 ? '⭐ Aaj ka Special' : item.tag}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-xl font-bold">{item.title}</h3>
                  <div className="mt-2 flex items-center gap-4 text-xs font-medium text-charcoal/60 dark:text-cream/60">
                    <span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" /> {item.time}</span>
                    <span className="inline-flex items-center gap-1"><Flame className="h-3.5 w-3.5" /> {item.difficulty}</span>
                  </div>
                  <p className="mt-3 text-xs font-extrabold text-saffron-deep dark:text-saffron">
                    Tap to cook &amp; open recipe <ArrowRight className="ml-1 inline h-3.5 w-3.5" />
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="scroll-mt-20 bg-charcoal grain relative py-16 text-cream sm:py-20">
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mb-12 text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-saffron">THREE SIMPLE STEPS</p>
              <h2 className="mt-2 font-display text-3xl font-extrabold sm:text-5xl">
                Fridge se plate tak, <span className="italic text-saffron">3 minute mein</span>
              </h2>
            </div>
          </Reveal>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                icon: UtensilsCrossed,
                title: 'Masala Dabba & Shelf',
                text: 'Apna swaad chuno aur fridge mein jo hai woh tap karein. Type bhi kar sakte hain.',
              },
              {
                step: '02',
                icon: Sparkles,
                title: 'Chef AI cooks',
                text: 'AI aapke time, diet, bhasha aur allergies ka dhyaan rakhkar ek fresh recipe likhta hai.',
              },
              {
                step: '03',
                icon: Bookmark,
                title: 'Cook, save & share',
                text: 'Cooking Mode chalaayein, timers use karein, recipe save karein ya WhatsApp card bhejein.',
              },
            ].map((item) => (
              <Reveal key={item.step}>
                <div className="h-full rounded-3xl border border-cream/10 bg-cream/5 p-7 backdrop-blur-sm">
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-saffron text-charcoal shadow-saffron-glow">
                      <item.icon className="h-6 w-6" />
                    </span>
                    <span className="font-display text-4xl font-extrabold text-cream/10">{item.step}</span>
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-bold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-cream/65">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <div className="truck-art-border absolute bottom-0 left-0 right-0 opacity-70" />
      </section>

      {/* FOOTER */}
      <footer className="bg-[#100c09] py-12 text-cream/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div>
              <p className="font-display text-2xl font-extrabold text-cream">
                RASBORA <span className="text-saffron">DA DHABA</span>
              </p>
              <p className="mt-1 text-sm">Ghar ke ingredients, dhaba wala swaad. Bina login, bina kharcha.</p>
            </div>
            <div className="flex flex-wrap gap-5 text-sm">
              <Link href="/#generator" className="hover:text-saffron">Generate</Link>
              <Link href="/#cravings" className="hover:text-saffron">Cravings</Link>
              <Link href="/recipe" className="hover:text-saffron">Latest recipe</Link>
              <a href="https://github.com/radhikasaxen22/rasbora-da-dhaba" target="_blank" rel="noopener noreferrer" className="hover:text-saffron">
                GitHub
              </a>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-cream/10 pt-6 text-xs text-cream/45">
            <span>© {new Date().getFullYear()} Rasbora Da Dhaba · Made by Radhika ✦ · Built with Next.js + free AI</span>
            <span>Umeed hai aapko har recipe achi lagi hoogi ❤️ · AI recipes are suggestions, not medical advice.</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
