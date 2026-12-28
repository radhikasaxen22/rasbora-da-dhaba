'use client';

import { Check, X } from 'lucide-react';
import { QUICK_ADD_SHELF } from '@/lib/site-data';

interface Props {
  ingredients: string[];
  unavailable?: string[];
  onToggle: (name: string) => void;
}

export function QuickAddShelf({ ingredients, unavailable = [], onToggle }: Props) {
  const lowered = ingredients.map((item) => item.trim().toLocaleLowerCase());
  const loweredUnavailable = unavailable.map((item) => item.trim().toLocaleLowerCase());

  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-charcoal/55 dark:text-cream/55">
          STEP 2 · KITCHEN SHELF
        </p>
        <span className="text-xs text-charcoal/50 dark:text-cream/50">Tap to add / remove</span>
      </div>

      <div className="rounded-2xl border border-[#9a6b3b]/30 bg-gradient-to-b from-[#b8844e] via-[#9c6a3a] to-[#7d522b] p-3 shadow-[inset_0_2px_6px_rgba(255,255,255,0.25),0_14px_28px_-14px_rgba(23,18,14,0.6)]">
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {QUICK_ADD_SHELF.map((item) => {
            const key = item.label.toLocaleLowerCase();
            const active = lowered.includes(key);
            const out = loweredUnavailable.includes(key);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => onToggle(item.label)}
                aria-pressed={active}
                title={out ? 'Nahi hai — tap to make available' : undefined}
                className={`group relative flex flex-col items-center justify-center rounded-xl px-1 py-2.5 transition-all duration-200 ${
                  out
                    ? 'bg-chilli/15 opacity-75 ring-1 ring-chilli/50'
                    : active
                      ? 'bg-cream shadow-[0_0_0_2px_#F28C28,0_8px_18px_-6px_rgba(0,0,0,0.5)] -translate-y-0.5'
                      : 'bg-cream/90 hover:bg-white hover:-translate-y-0.5'
                }`}
              >
                <span className="text-2xl leading-none transition-transform group-hover:scale-110 sm:text-[26px]">
                  {item.emoji}
                </span>
                <span className={`mt-1.5 text-[11px] font-bold text-charcoal ${out ? 'line-through decoration-chilli' : ''}`}>
                  {item.label}
                </span>
                {active && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-dhaba-green text-white shadow">
                    <Check className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                )}
                {out && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-chilli text-white shadow">
                    <X className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {/* Shelf edge */}
        <div className="mt-2 h-1.5 rounded-full bg-[#5c3a1c]/70 shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]" />
      </div>
    </div>
  );
}
