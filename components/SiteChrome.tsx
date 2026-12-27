'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Bookmark, Clock, Moon, Sun, Trash2, UtensilsCrossed, X } from 'lucide-react';
import { getSavedRecipes, removeSavedRecipe, setCurrentRecipe, type SavedRecipe } from '@/lib/client-storage';

export const SAVED_CHANGED_EVENT = 'rdd:saved-changed';

export function notifySavedChanged() {
  window.dispatchEvent(new Event(SAVED_CHANGED_EVENT));
}

export function SiteChrome() {
  const [dark, setDark] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [saved, setSaved] = useState<SavedRecipe[]>([]);

  useEffect(() => {
    const stored = window.localStorage.getItem('rdd:theme');
    const preferDark = stored === 'dark' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches);
    setDark(preferDark);
    document.documentElement.classList.toggle('dark', preferDark);
  }, []);

  useEffect(() => {
    const refresh = () => setSaved(getSavedRecipes());
    refresh();
    window.addEventListener(SAVED_CHANGED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(SAVED_CHANGED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      window.localStorage.setItem('rdd:theme', next ? 'dark' : 'light');
    } catch {
      // ignore
    }
  };

  const openSaved = (item: SavedRecipe) => {
    setCurrentRecipe(item.recipe, item.request);
    setDrawerOpen(false);
    window.location.href = '/recipe';
  };

  return (
    <>
      <header className="no-print sticky top-0 z-40 border-b border-saffron/20 bg-charcoal/95 backdrop-blur-md dark:border-cream/10">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="group flex items-center gap-2.5" aria-label="Rasbora Da Dhaba home">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-saffron to-saffron-deep text-charcoal shadow-saffron-glow transition-transform group-hover:rotate-6">
              <UtensilsCrossed className="h-5 w-5" strokeWidth={2.4} />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-lg font-extrabold tracking-tight text-cream sm:text-xl">
                RASBORA <span className="text-saffron">DA DHABA</span>
              </span>
              <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/55">
                Ghar ka swaad · Chef AI
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-cream/75 md:flex">
            <Link href="/#generator" className="transition-colors hover:text-saffron">
              Generate
            </Link>
            <Link href="/#cravings" className="transition-colors hover:text-saffron">
              Cravings
            </Link>
            <Link href="/#how" className="transition-colors hover:text-saffron">
              How it works
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="relative inline-flex items-center gap-1.5 rounded-xl border border-cream/15 bg-cream/5 px-3 py-2 text-xs font-semibold text-cream transition-colors hover:border-saffron/60 hover:text-saffron sm:text-sm"
              aria-label={`Saved recipes (${saved.length})`}
            >
              <Bookmark className="h-4 w-4" />
              <span className="hidden sm:inline">Saved</span>
              {saved.length > 0 && (
                <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-saffron px-1 text-[10px] font-bold text-charcoal">
                  {saved.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-cream/15 bg-cream/5 text-cream/80 transition-colors hover:border-saffron/60 hover:text-saffron"
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={dark ? 'Light mode' : 'Dark mode'}
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <a
              href="https://github.com/radhikasaxen22/rasbora-da-dhaba"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden rounded-xl border border-saffron/40 px-3 py-2 text-xs font-semibold text-saffron transition-colors hover:bg-saffron hover:text-charcoal lg:inline-flex"
            >
              GitHub
            </a>
          </div>
        </div>
      </header>

      {drawerOpen && (
        <div className="no-print fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Saved recipes">
          <button
            type="button"
            className="absolute inset-0 cursor-default"
            aria-label="Close saved recipes"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative flex h-full w-full max-w-md flex-col bg-cream text-charcoal shadow-2xl dark:bg-charcoal-soft dark:text-cream">
            <div className="flex items-center justify-between border-b border-charcoal/10 px-5 py-4 dark:border-cream/10">
              <div>
                <h2 className="font-display text-2xl font-bold">Saved Recipes</h2>
                <p className="text-xs text-charcoal/60 dark:text-cream/55">Sirf aapke browser mein, koi account nahi.</p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg p-2 text-charcoal/60 hover:bg-charcoal/5 dark:text-cream/60 dark:hover:bg-cream/10"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {saved.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <Bookmark className="mb-3 h-10 w-10 text-saffron/50" />
                  <p className="font-display text-xl font-semibold">Abhi kuch save nahi hua</p>
                  <p className="mt-1 max-w-xs text-sm text-charcoal/60 dark:text-cream/55">
                    Recipe bana kar <strong>Save</strong> dabayein — woh yahin aa jayegi.
                  </p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {saved.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center gap-3 rounded-2xl border border-charcoal/10 bg-white/70 p-3 dark:border-cream/10 dark:bg-charcoal/60"
                    >
                      <button type="button" onClick={() => openSaved(item)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                        <img
                          src={item.recipe.image || '/images/thali.jpg'}
                          alt=""
                          className="h-14 w-14 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-display text-base font-bold">{item.recipe.recipeName}</p>
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-charcoal/55 dark:text-cream/55">
                            <Clock className="h-3 w-3" /> {item.recipe.totalTimeMinutes} min · {item.recipe.difficulty}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          removeSavedRecipe(item.id);
                          notifySavedChanged();
                        }}
                        className="rounded-lg p-2 text-chilli/70 hover:bg-chilli/10 hover:text-chilli"
                        aria-label={`Delete ${item.recipe.recipeName}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-t border-charcoal/10 px-5 py-3 text-center text-[11px] text-charcoal/50 dark:border-cream/10 dark:text-cream/45">
              Data browser ke localStorage mein rehta hai · clear karne par delete ho jayega
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
