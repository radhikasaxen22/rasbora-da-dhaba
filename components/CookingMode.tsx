'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Timer, X } from 'lucide-react';
import type { Recipe } from '@/types/recipe';

interface Props {
  recipe: Recipe;
  onClose: () => void;
}

export function CookingMode({ recipe, onClose }: Props) {
  const [stepIndex, setStepIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [running, setRunning] = useState(false);
  const [wakeLock, setWakeLock] = useState<WakeLockSentinel | null>(null);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setStepIndex((i) => Math.min(recipe.instructions.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setStepIndex((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, recipe.instructions.length]);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
    };
  }, [running]);

  useEffect(() => {
    let active = true;
    if (!('wakeLock' in navigator)) return;
    navigator.wakeLock
      .request('screen')
      .then((lock) => {
        if (!active) {
          lock.release().catch(() => undefined);
          return;
        }
        setWakeLock(lock);
      })
      .catch(() => undefined);
    return () => {
      active = false;
      wakeLock?.release().catch(() => undefined);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const total = recipe.instructions.length;
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div
      className="no-print fixed inset-0 z-[70] flex flex-col bg-charcoal text-cream"
      role="dialog"
      aria-modal="true"
      aria-label="Cooking mode"
    >
      <div className="flex items-center justify-between border-b border-cream/10 px-5 py-4 sm:px-8">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-saffron">COOKING MODE</p>
          <h2 className="truncate font-display text-xl font-bold sm:text-2xl">{recipe.recipeName}</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 rounded-xl border border-cream/15 px-3 py-2 text-sm font-semibold text-cream/80 hover:border-saffron hover:text-saffron"
        >
          <X className="h-4 w-4" /> Exit
        </button>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-1.5 px-5 py-4 sm:px-8">
        {recipe.instructions.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setStepIndex(i)}
            aria-label={`Go to step ${i + 1}`}
            className={`h-1.5 flex-1 rounded-full transition-all ${
              i <= stepIndex ? 'bg-saffron' : 'bg-cream/15'
            }`}
          />
        ))}
      </div>

      <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-5 pb-8 sm:px-8">
        <div className="w-full max-w-3xl">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-saffron font-display text-3xl font-extrabold text-charcoal shadow-saffron-glow">
              {stepIndex + 1}
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-cream/50">Step {stepIndex + 1} of {total}</p>
              <p className="text-sm text-saffron">{recipe.totalTimeMinutes} min total · {recipe.difficulty}</p>
            </div>
          </div>

          <p className="font-display text-2xl font-bold leading-relaxed text-cream sm:text-4xl sm:leading-[1.45]">
            {recipe.instructions[stepIndex]}
          </p>

          {/* Built-in timer */}
          <div className="mt-8 rounded-3xl border border-saffron/25 bg-charcoal-soft p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Timer className="h-6 w-6 text-saffron" />
                <span className="font-mono text-4xl font-bold tracking-tight text-cream sm:text-5xl">
                  {mm}:{ss}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setRunning((r) => !r)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-saffron px-4 py-2.5 text-sm font-bold text-charcoal hover:bg-saffron-glow"
                >
                  {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {running ? 'Pause' : 'Start'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    setSecondsLeft(300);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-cream/20 px-3 py-2.5 text-sm font-semibold text-cream/80 hover:border-saffron"
                >
                  <RotateCcw className="h-4 w-4" /> 5 min
                </button>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {[60, 180, 300, 600].map((secs) => (
                <button
                  key={secs}
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    setSecondsLeft(secs);
                  }}
                  className="rounded-full border border-cream/15 px-3 py-1 text-xs font-semibold text-cream/65 hover:border-saffron hover:text-saffron"
                >
                  {secs / 60} min
                </button>
              ))}
              <span className="ml-auto self-center text-[11px] text-cream/40">
                {wakeLock ? 'Screen awake ON' : 'Screen-awake supported browser par hi'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-cream/10 px-5 py-4 sm:px-8">
        <button
          type="button"
          onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
          disabled={stepIndex === 0}
          className="inline-flex items-center gap-2 rounded-xl border border-cream/20 px-4 py-3 text-sm font-bold text-cream disabled:opacity-30"
        >
          <ChevronLeft className="h-4 w-4" /> Previous
        </button>

        {stepIndex < total - 1 ? (
          <button
            type="button"
            onClick={() => setStepIndex((i) => i + 1)}
            className="inline-flex items-center gap-2 rounded-xl bg-saffron px-5 py-3 text-sm font-extrabold text-charcoal hover:bg-saffron-glow"
          >
            Next step <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-xl bg-dhaba-green px-5 py-3 text-sm font-extrabold text-white hover:bg-dhaba-green-light"
          >
            <Check className="h-4 w-4" /> Done · Serve hot!
          </button>
        )}
      </div>
    </div>
  );
}
