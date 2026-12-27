'use client';

import { QUICK_ADD_SHELF } from '@/lib/site-data';

interface Props {
  ingredients: string[];
  cooking: boolean;
  statusText?: string;
}

function emojiFor(name: string): string {
  const found = QUICK_ADD_SHELF.find((item) =>
    name.toLocaleLowerCase().includes(item.label.toLocaleLowerCase()),
  );
  return found?.emoji ?? '🥣';
}

export function Kadhai({ ingredients, cooking, statusText }: Props) {
  const shown = ingredients.slice(-6);

  return (
    <div className="relative mx-auto flex w-full max-w-md flex-col items-center pt-10" aria-live="polite">
      {/* Steam wisps while cooking */}
      {cooking && (
        <div className="pointer-events-none absolute -top-1 left-1/2 z-20 flex -translate-x-1/2 gap-6">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="animate-steam block h-10 w-3 rounded-full bg-gradient-to-t from-cream/60 to-transparent blur-[3px]"
              style={{ animationDelay: `${i * 0.55}s` }}
            />
          ))}
        </div>
      )}

      {/* Ingredient chips dropping in */}
      <div className="relative z-20 flex h-12 items-end justify-center gap-1.5">
        {shown.map((item, index) => (
          <span
            key={`${item}-${index}`}
            className="animate-drop inline-flex h-9 w-9 items-center justify-center rounded-full border border-saffron/40 bg-cream text-lg shadow-md sm:h-10 sm:w-10"
            title={item}
            style={{ animationDelay: `${index * 90}ms` }}
          >
            {emojiFor(item)}
          </span>
        ))}
      </div>

      {/* The kadhai itself */}
      <div className={`relative -mt-3 ${cooking ? 'animate-sizzle' : ''}`}>
        <svg viewBox="0 0 320 150" className="h-[132px] w-[280px] drop-shadow-[0_18px_24px_rgba(0,0,0,0.55)] sm:h-[148px] sm:w-[320px]" role="img" aria-label="Cooking kadhai">
          <defs>
            <linearGradient id="kadhaiBody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4a3629" />
              <stop offset="45%" stopColor="#241912" />
              <stop offset="100%" stopColor="#110c09" />
            </linearGradient>
            <linearGradient id="kadhaiRim" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#8f6c48" />
              <stop offset="50%" stopColor="#e3c396" />
              <stop offset="100%" stopColor="#8f6c48" />
            </linearGradient>
            <radialGradient id="fireGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFB347" stopOpacity="0.9" />
              <stop offset="55%" stopColor="#F28C28" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#C8422B" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Fire glow under the kadhai */}
          {cooking && <ellipse cx="160" cy="126" rx="112" ry="22" fill="url(#fireGlow)" />}

          {/* Handles */}
          <path d="M36 58 C14 52 10 70 36 76" fill="none" stroke="#c7a16d" strokeWidth="8" strokeLinecap="round" />
          <path d="M284 58 C306 52 310 70 284 76" fill="none" stroke="#c7a16d" strokeWidth="8" strokeLinecap="round" />

          {/* Wok bowl */}
          <path d="M30 52 Q160 152 290 52 Z" fill="url(#kadhaiBody)" />
          <ellipse cx="160" cy="52" rx="130" ry="26" fill="#1a120d" stroke="url(#kadhaiRim)" strokeWidth="6" />
          <ellipse cx="160" cy="52" rx="118" ry="19" fill={cooking ? '#7a3214' : '#2a1d15'} />

          {/* Sizzling oil/spice surface */}
          {cooking ? (
            <g>
              <ellipse cx="160" cy="52" rx="96" ry="14" fill="#F28C28" opacity="0.55" />
              {[110, 140, 168, 196, 220].map((x, i) => (
                <circle key={x} cx={x} cy={48 + (i % 2) * 7} r={2.5 + (i % 3)} fill="#FFB347" opacity="0.85" />
              ))}
            </g>
          ) : (
            <ellipse cx="160" cy="52" rx="94" ry="13" fill="#3a291d" opacity="0.7" />
          )}

          {/* Rim highlight */}
          <path d="M52 44 Q160 20 268 44" fill="none" stroke="#f5dfb6" strokeWidth="2" opacity="0.5" />
        </svg>
      </div>

      <p className="mt-1 text-center text-xs font-medium text-charcoal/60 dark:text-cream/60">
        {statusText ?? (cooking ? 'Kadhai garam hai… Chef AI masala mila raha hai!' : 'Ingredients kadhai mein daalo aur Generate dabao')}
      </p>
    </div>
  );
}
