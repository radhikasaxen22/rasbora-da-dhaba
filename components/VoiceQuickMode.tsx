'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Headphones,
  PartyPopper,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
  Zap,
} from 'lucide-react';
import type { Language, Recipe } from '@/types/recipe';

interface Props {
  recipe: Recipe;
  language: Language;
  initialMode: 'sound' | 'quick';
  onDone: () => void;
  onClose: () => void;
}

function pickVoice(lang: Language): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const wanted = lang === 'english' ? 'en' : 'hi';
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang.toLowerCase() === (lang === 'english' ? 'en-in' : 'hi-in')) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(wanted)) ??
    null
  );
}

export function VoiceQuickMode({ recipe, language, initialMode, onDone, onClose }: Props) {
  const [mode, setMode] = useState<'sound' | 'quick'>(initialMode);
  const [step, setStep] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [rate, setRate] = useState(1);
  const [supported, setSupported] = useState(true);
  const stepRef = useRef(0);
  const rateRef = useRef(1);
  const cancelledRef = useRef(false);
  const speechRef = useRef<SpeechSynthesis | null>(null);

  const stopSpeech = useCallback(() => {
    cancelledRef.current = true;
    speechRef.current?.cancel();
    setSpeaking(false);
    setPaused(false);
  }, []);

  const speak = useCallback(
    (text: string, onEnd?: () => void) => {
      const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
      if (!synth) {
        setSupported(false);
        return;
      }
      speechRef.current = synth;
      cancelledRef.current = false;
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const voice = pickVoice(language);
      if (voice) utterance.voice = voice;
      utterance.lang = voice?.lang ?? (language === 'english' ? 'en-IN' : 'hi-IN');
      utterance.rate = rateRef.current;
      utterance.onend = () => {
        if (!cancelledRef.current) onEnd?.();
      };
      utterance.onerror = () => {
        if (!cancelledRef.current) {
          setSpeaking(false);
          setPaused(false);
        }
      };
      setSpeaking(true);
      setPaused(false);
      synth.speak(utterance);
    },
    [language],
  );

  const readStep = useCallback(
    (index: number, withIntro = false) => {
      if (index < 0 || index >= recipe.instructions.length) {
        stopSpeech();
        return;
      }
      stepRef.current = index;
      setStep(index);
      const prefix = withIntro
        ? `${recipe.recipeName}. Total time ${recipe.totalTimeMinutes} minutes. Chalte hain! `
        : `Step ${index + 1}. `;
      speak(`${prefix}${recipe.instructions[index]}`, () => {
        if (index + 1 < recipe.instructions.length) {
          readStep(index + 1);
        } else {
          speak('Recipe tayyar hai! Garam-garam khaayein.');
        }
      });
    },
    [recipe, speak, stopSpeech],
  );

  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      speechRef.current?.cancel();
    };
  }, []);

  useEffect(() => {
    if (mode === 'sound' && supported) {
      const timer = window.setTimeout(() => readStep(stepRef.current, stepRef.current === 0), 120);
      return () => window.clearTimeout(timer);
    }
    stopSpeech();
  }, [mode, supported, readStep, stopSpeech]);

  const togglePause = () => {
    const synth = speechRef.current;
    if (!synth) return;
    if (paused) {
      synth.resume();
      setPaused(false);
    } else {
      synth.pause();
      setPaused(true);
    }
  };

  const switchMode = (next: 'sound' | 'quick') => {
    stopSpeech();
    setMode(next);
  };

  const changeRate = () => {
    const next = rate === 1 ? 0.8 : 1;
    setRate(next);
    rateRef.current = next;
    if (mode === 'sound') readStep(stepRef.current);
  };

  const readIngredients = () => {
    const list = recipe.ingredients.map((i) => `${i.name}, ${i.quantity}`).join('. ');
    speak(`Ingredients: ${list}.`);
  };

  const total = recipe.instructions.length;
  const current = recipe.instructions[step] ?? '';

  return (
    <div className="no-print rounded-3xl border-2 border-saffron/60 bg-gradient-to-b from-[#2a1b12] via-[#1d140e] to-[#140e0a] p-5 text-cream shadow-2xl sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-saffron-glow">
            HANDS-FREE KITCHEN
          </p>
          <h3 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
            {mode === 'sound' ? '🎧 Sound Mode' : '⚡ Quick Mode'}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => switchMode('quick')}
            aria-pressed={mode === 'quick'}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold ${
              mode === 'quick' ? 'bg-saffron text-charcoal' : 'bg-cream/10 text-cream/80 hover:bg-cream/20'
            }`}
          >
            <Zap className="h-3.5 w-3.5" /> Quick
          </button>
          <button
            type="button"
            onClick={() => switchMode('sound')}
            aria-pressed={mode === 'sound'}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold ${
              mode === 'sound' ? 'bg-saffron text-charcoal' : 'bg-cream/10 text-cream/80 hover:bg-cream/20'
            }`}
          >
            <Headphones className="h-3.5 w-3.5" /> Listen
          </button>
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              onClose();
            }}
            className="rounded-xl bg-cream/10 px-3 py-2 text-xs font-bold text-cream/80 hover:bg-cream/20"
          >
            Close
          </button>
        </div>
      </div>

      {!supported && (
        <div className="mt-4 rounded-xl border border-chilli/50 bg-chilli/20 px-4 py-3 text-sm">
          Aapke browser mein voice reading available nahi hai. Quick Mode mein bada text padh sakte hain, ya Chrome try karein.
        </div>
      )}

      <div className="mt-5 rounded-2xl border border-cream/15 bg-cream/5 p-4 sm:p-6">
        <div className="mb-3 flex items-center justify-between text-xs font-bold text-saffron-glow">
          <span>STEP {step + 1} OF {total}</span>
          <span className="flex items-center gap-1.5">
            {mode === 'sound' && (speaking || paused) ? (
              <>{paused ? '⏸ Paused' : '🔊 Reading aloud'}</>
            ) : (
              <>{recipe.totalTimeMinutes} min · {recipe.servings} servings</>
            )}
          </span>
        </div>

        <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-cream/15">
          <div
            className="h-full rounded-full bg-saffron transition-all"
            style={{ width: `${Math.round(((step + 1) / Math.max(1, total)) * 100)}%` }}
          />
        </div>

        <p aria-live="polite" className="font-display text-xl font-bold leading-relaxed sm:text-3xl">
          {current}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => (mode === 'sound' ? (speaking ? togglePause() : readStep(stepRef.current)) : switchMode('sound'))}
            className="inline-flex items-center gap-2 rounded-xl bg-saffron px-4 py-2.5 text-sm font-extrabold text-charcoal hover:bg-saffron-glow"
          >
            {mode === 'sound' && speaking ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {mode === 'sound' ? (speaking ? (paused ? 'Resume' : 'Pause') : 'Play') : 'Listen'}
          </button>
          <button
            type="button"
            onClick={() => readStep(Math.max(0, step - 1))}
            disabled={step === 0}
            aria-label="Previous step"
            className="inline-flex items-center gap-1 rounded-xl bg-cream/10 px-3 py-2.5 text-sm font-bold disabled:opacity-40 hover:bg-cream/20"
          >
            <ChevronLeft className="h-4 w-4" /> Prev
          </button>
          <button
            type="button"
            onClick={() => readStep(Math.min(total - 1, step + 1))}
            disabled={step >= total - 1}
            aria-label="Next step"
            className="inline-flex items-center gap-1 rounded-xl bg-cream/10 px-3 py-2.5 text-sm font-bold disabled:opacity-40 hover:bg-cream/20"
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => readStep(step)}
            aria-label="Repeat step"
            className="inline-flex items-center gap-1 rounded-xl bg-cream/10 px-3 py-2.5 text-sm font-bold hover:bg-cream/20"
          >
            <RotateCcw className="h-4 w-4" /> Repeat
          </button>
          <button
            type="button"
            onClick={changeRate}
            className="inline-flex items-center gap-1 rounded-xl bg-cream/10 px-3 py-2.5 text-sm font-bold hover:bg-cream/20"
          >
            {rate === 1 ? '1x' : '0.8x Slow'}
          </button>
          <button
            type="button"
            onClick={readIngredients}
            className="inline-flex items-center gap-1 rounded-xl bg-cream/10 px-3 py-2.5 text-sm font-bold hover:bg-cream/20"
          >
            <Volume2 className="h-4 w-4" /> Ingredients
          </button>
          <button
            type="button"
            onClick={stopSpeech}
            className="inline-flex items-center gap-1 rounded-xl bg-chilli/25 px-3 py-2.5 text-sm font-bold text-cream hover:bg-chilli/40"
          >
            <Square className="h-3.5 w-3.5" /> Stop
          </button>
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              onDone();
            }}
            className="inline-flex items-center gap-1 rounded-xl bg-dhaba-green px-3 py-2.5 text-sm font-extrabold text-white hover:bg-dhaba-green-light"
          >
            <PartyPopper className="h-4 w-4" /> Maine bana diya!
          </button>
        </div>
      </div>

      <p className="mt-3 text-right text-[10px] font-bold tracking-[0.2em] text-cream/50">
        MADE BY RADHIKA ✦ · THANK YOU FOR USING RASBORA DA DHABA
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {recipe.ingredients.map((item, index) => (
          <span key={`${item.name}-${index}`} className="rounded-full bg-cream/10 px-3 py-1 text-xs font-semibold text-cream/90">
            {item.name} · {item.quantity}
          </span>
        ))}
      </div>

      {mode === 'quick' && (
        <ol className="mt-5 space-y-2.5">
          {recipe.instructions.map((instruction, index) => (
            <li key={index}>
              <button
                type="button"
                onClick={() => {
                  stepRef.current = index;
                  setStep(index);
                }}
                className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                  index === step ? 'bg-saffron/20 text-cream' : 'bg-cream/5 text-cream/75 hover:bg-cream/10'
                }`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-saffron text-xs font-extrabold text-charcoal">
                  {index + 1}
                </span>
                <span>{instruction}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
