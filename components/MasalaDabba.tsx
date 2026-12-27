'use client';

import { TASTE_OPTIONS } from '@/lib/site-data';
import type { Taste } from '@/types/recipe';

const POSITIONS = [
  { left: 50, top: 16 },
  { left: 74, top: 26 },
  { left: 84, top: 50 },
  { left: 74, top: 74 },
  { left: 50, top: 84 },
  { left: 26, top: 74 },
  { left: 16, top: 50 },
  { left: 26, top: 26 },
];

interface Props {
  value: Taste;
  onChange: (taste: Taste) => void;
}

export function MasalaDabba({ value, onChange }: Props) {
  const active = TASTE_OPTIONS.find((t) => t.id === value) ?? TASTE_OPTIONS[7];

  return (
    <div className="flex flex-col items-center">
      <div className="mb-3 text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-charcoal/55 dark:text-cream/55">
          STEP 1 · CHUNO APNA SWAAD
        </p>
        <h3 className="mt-1 font-display text-xl font-bold text-charcoal dark:text-cream sm:text-2xl">
          Masala Dabba
        </h3>
      </div>

      <div
        role="radiogroup"
        aria-label="Choose tasteprofile"
        className="spice-tin relative aspect-square w-[286px] rounded-full p-2 shadow-[0_22px_50px_-18px_rgba(23,18,14,0.65)] sm:w-[330px]"
      >
        <div className="relative h-full w-full rounded-full border-[6px] border-[#8c6a3d]/40 bg-gradient-to-br from-[#241b14] to-[#140f0b] shadow-[inset_0_4px_20px_rgba(0,0,0,0.7)]">
          {/* Inner brass rim */}
          <div className="pointer-events-none absolute inset-[7%] rounded-full border border-saffron/40" />

          {TASTE_OPTIONS.map((taste, index) => {
            const selected = taste.id === value;
            const pos = POSITIONS[index];
            return (
              <button
                key={taste.id}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={`${taste.label} (${taste.hindi}) — ${taste.description}`}
                title={`${taste.label} · ${taste.hindi}`}
                onClick={() => onChange(taste.id)}
                style={{
                  left: `${pos.left}%`,
                  top: `${pos.top}%`,
                  boxShadow: selected
                    ? `0 0 0 3px #F28C28, 0 0 24px 6px ${taste.glow}, 0 12px 20px -6px rgba(0,0,0,0.8)`
                    : 'inset 0 3px 8px rgba(0,0,0,0.55), 0 2px 6px rgba(0,0,0,0.5)',
                  background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.22), transparent 55%), ${taste.color}`,
                }}
                className={`absolute flex h-[19%] w-[19%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#e9cfa2]/55 text-lg transition-all duration-300 sm:text-xl ${
                  selected ? 'z-20 scale-[1.18] -translate-y-[58%]' : 'z-10 hover:scale-110 hover:border-saffron'
                }`}
              >
                <span className="drop-shadow-sm">{taste.emoji}</span>
              </button>
            );
          })}

          {/* Center of the dabba */}
          <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex h-[34%] w-[34%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 border-saffron/50 bg-gradient-to-br from-[#2e1f16] to-[#17120e] px-2 text-center shadow-[inset_0_2px_12px_rgba(0,0,0,0.7)]">
            <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-saffron/80 sm:text-[10px]">
              Selected
            </span>
            <span className="mt-0.5 font-display text-sm font-extrabold leading-tight text-cream sm:text-base">
              {active.label}
            </span>
            <span className="mt-0.5 font-devanagari text-[11px] text-cream/60">{active.hindi}</span>
          </div>
        </div>
      </div>

      {/* Label pills for clarity and keyboard/mobile users */}
      <div className="mt-5 flex flex-wrap justify-center gap-1.5">
        {TASTE_OPTIONS.map((taste) => {
          const selected = taste.id === value;
          return (
            <button
              key={taste.id}
              type="button"
              onClick={() => onChange(taste.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                selected
                  ? 'bg-saffron text-charcoal shadow-[0_4px_14px_rgba(242,140,40,0.45)]'
                  : 'border border-charcoal/15 bg-white/60 text-charcoal/70 hover:border-saffron/60 dark:border-cream/15 dark:bg-cream/5 dark:text-cream/70'
              }`}
            >
              {taste.emoji} {taste.label}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-center text-xs text-charcoal/55 dark:text-cream/50">
        {active.emoji} {active.description} · koi bhi bowl tap karein
      </p>
    </div>
  );
}
