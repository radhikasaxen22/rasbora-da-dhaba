'use client';

import { useState } from 'react';
import { Check, PackageCheck, X } from 'lucide-react';
import { QUICK_ADD_SHELF } from '@/lib/site-data';

interface Props {
  available: string[];
  unavailable: string[];
  onSetAvailability: (name: string, state: 'available' | 'unavailable' | 'unknown') => void;
  onAddCustom: (name: string, state: 'available' | 'unavailable') => void;
}

export function AvailabilityShelf({ available, unavailable, onSetAvailability, onAddCustom }: Props) {
  const [draft, setDraft] = useState('');
  const lowerAvailable = available.map((s) => s.trim().toLocaleLowerCase());
  const lowerUnavailable = unavailable.map((s) => s.trim().toLocaleLowerCase());
  const shelfLabels = QUICK_ADD_SHELF.map((item) => item.label.toLocaleLowerCase());
  const customUnavailable = unavailable.filter((item) => !shelfLabels.includes(item.toLocaleLowerCase()));

  const addCustom = (state: 'available' | 'unavailable') => {
    const cleaned = draft.replace(/[<>]/g, '').trim().slice(0, 40);
    if (cleaned.length < 2) return;
    onAddCustom(cleaned, state);
    setDraft('');
  };

  return (
    <div className="rounded-2xl border border-charcoal/10 bg-cream/60 p-4 dark:border-cream/10 dark:bg-charcoal/70">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-charcoal/55 dark:text-cream/55">
            STEP 2A · AVAILABILITY CHECK
          </p>
          <h4 className="mt-1 flex items-center gap-1.5 font-display text-lg font-bold text-charcoal dark:text-cream">
            <PackageCheck className="h-4 w-4 text-dhaba-green" />
            Aapke paas kya hai?
          </h4>
        </div>
        <span className="rounded-full bg-white/80 px-3 py-1 text-[11px] font-semibold text-charcoal dark:bg-cream/10 dark:text-cream/80">
          ✅ {available.length} hai · 🚫 {unavailable.length} nahi hai
        </span>
      </div>

      <p className="mb-3 text-xs text-charcoal/65 dark:text-cream/60">
        Har item ke neeche <strong className="text-dhaba-green">✓ Haan hai</strong> ya{' '}
        <strong className="text-chilli">✗ Nahi hai</strong> tap karein. Chef AI sirf available cheezon se recipe banayega.
      </p>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {QUICK_ADD_SHELF.map((item) => {
          const key = item.label.toLocaleLowerCase();
          const isAvailable = lowerAvailable.includes(key);
          const isUnavailable = lowerUnavailable.includes(key);
          return (
            <div
              key={item.label}
              className={`flex items-center justify-between gap-1 rounded-xl border px-2 py-2 transition-colors ${
                isAvailable
                  ? 'border-dhaba-green/60 bg-dhaba-green/10'
                  : isUnavailable
                    ? 'border-chilli/50 bg-chilli/10'
                    : 'border-charcoal/10 bg-white/70 dark:border-cream/10 dark:bg-charcoal'
              }`}
            >
              <span className="flex min-w-0 items-center gap-1 text-xs font-bold text-charcoal dark:text-cream">
                <span aria-hidden="true">{item.emoji}</span>
                <span className="truncate">{item.label}</span>
              </span>
              <span className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => onSetAvailability(item.label, isAvailable ? 'unknown' : 'available')}
                  aria-pressed={isAvailable}
                  aria-label={`${item.label} available`}
                  title="Haan, hai"
                  className={`flex h-6 w-6 items-center justify-center rounded-lg transition-colors ${
                    isAvailable
                      ? 'bg-dhaba-green text-white shadow-sm'
                      : 'bg-charcoal/5 text-charcoal/50 hover:bg-dhaba-green/20 hover:text-dhaba-green dark:bg-cream/10 dark:text-cream/50'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </button>
                <button
                  type="button"
                  onClick={() => onSetAvailability(item.label, isUnavailable ? 'unknown' : 'unavailable')}
                  aria-pressed={isUnavailable}
                  aria-label={`${item.label} not available`}
                  title="Nahi hai"
                  className={`flex h-6 w-6 items-center justify-center rounded-lg transition-colors ${
                    isUnavailable
                      ? 'bg-chilli text-white shadow-sm'
                      : 'bg-charcoal/5 text-charcoal/50 hover:bg-chilli/20 hover:text-chilli dark:bg-cream/10 dark:text-cream/50'
                  }`}
                >
                  <X className="h-3.5 w-3.5" strokeWidth={3} />
                </button>
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addCustom('available');
            }
          }}
          placeholder="Aur koi item: dal, chawal, bread..."
          maxLength={40}
          aria-label="Another kitchen item"
          className="min-w-0 flex-1 rounded-xl border border-charcoal/15 bg-white/80 px-3 py-2 text-xs text-charcoal placeholder:text-charcoal/40 focus:border-saffron focus:outline-none focus:ring-2 focus:ring-saffron/30 dark:border-cream/15 dark:bg-charcoal dark:text-cream dark:placeholder:text-cream/35"
        />
        <button
          type="button"
          onClick={() => addCustom('available')}
          disabled={draft.trim().length < 2}
          className="inline-flex items-center gap-1 rounded-xl bg-dhaba-green px-3 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          <Check className="h-3.5 w-3.5" /> Hai
        </button>
        <button
          type="button"
          onClick={() => addCustom('unavailable')}
          disabled={draft.trim().length < 2}
          className="inline-flex items-center gap-1 rounded-xl bg-chilli px-3 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          <X className="h-3.5 w-3.5" /> Nahi hai
        </button>
      </div>

      {customUnavailable.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {customUnavailable.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-1 rounded-full border border-chilli/40 bg-chilli/10 py-0.5 pl-2.5 pr-1 text-[11px] font-semibold text-chilli"
            >
              Nahi hai: {item}
              <button
                type="button"
                onClick={() => onSetAvailability(item, 'unknown')}
                aria-label={`Remove ${item} from unavailable`}
                className="rounded-full p-0.5 hover:bg-chilli/20"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
