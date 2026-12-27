import { createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { activeProvider, generateWithAi } from '@/lib/ai';
import { generateLocalRecipe } from '@/lib/local-chef';
import { normalizeRecipe } from '@/lib/recipe-schema';
import { getStore } from '@/lib/store';
import { LIMITS, requestCacheKey, validateRecipeRequest } from '@/lib/validation';
import type { ApiError, GenerateResponse, Recipe } from '@/types/recipe';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const HEADERS = {
  'Cache-Control': 'no-store, max-age=0',
  'X-Content-Type-Options': 'nosniff',
};

// Short in-instance circuit breaker: if the free upstream is rate-limited or broken,
// avoid burning quota on repeated identical requests while it recovers.
const FAILURE_HOLD_MS = 45_000;
const recentFailures = new Map<string, number>();

function markFailure(cacheKey: string): void {
  if (recentFailures.size > 200) recentFailures.clear();
  recentFailures.set(cacheKey, Date.now());
}

function recentlyFailed(cacheKey: string): boolean {
  const at = recentFailures.get(cacheKey);
  if (at === undefined) return false;
  if (Date.now() - at > FAILURE_HOLD_MS) {
    recentFailures.delete(cacheKey);
    return false;
  }
  return true;
}

function errorResponse(body: ApiError, status: number, extraHeaders: Record<string, string> = {}) {
  return NextResponse.json(body, { status, headers: { ...HEADERS, ...extraHeaders } });
}

function getDailyLimit(): number {
  const n = Number(process.env.DAILY_RECIPE_LIMIT);
  return Number.isFinite(n) && n >= 1 && n <= 500 ? Math.floor(n) : 15;
}

function getCooldown(): number {
  const raw = process.env.REQUEST_COOLDOWN_SECONDS;
  if (raw === undefined) return 4;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 && n <= 60 ? Math.floor(n) : 4;
}

function visitorKey(req: NextRequest): string {
  const clientId = req.headers.get('x-rdd-visitor');
  if (clientId && /^[a-zA-Z0-9_-]{8,80}$/.test(clientId)) {
    return createHash('sha256').update(`visitor:${clientId}`).digest('hex').slice(0, 32);
  }
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  const ua = req.headers.get('user-agent') ?? 'unknown';
  return createHash('sha256').update(`ip:${ip}|ua:${ua}`).digest('hex').slice(0, 32);
}

function utcDay(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function POST(req: NextRequest) {
  // Content-type and size guards
  const contentType = req.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    return errorResponse({ error: 'Please send JSON.', code: 'UNSUPPORTED_MEDIA_TYPE' }, 415);
  }
  const declaredLength = Number(req.headers.get('content-length') ?? '0');
  if (declaredLength > LIMITS.MAX_BODY_BYTES) {
    return errorResponse({ error: 'Request is too large.', code: 'PAYLOAD_TOO_LARGE' }, 413);
  }

  let rawBody: string;
  try {
    rawBody = await req.text();
  } catch {
    return errorResponse({ error: 'Could not read request body.', code: 'READ_FAILED' }, 400);
  }
  if (rawBody.length > LIMITS.MAX_BODY_BYTES || rawBody.trim().length === 0) {
    return errorResponse({ error: 'Request body is empty or too large.', code: 'INVALID_BODY' }, 400);
  }

  let json: unknown;
  try {
    json = JSON.parse(rawBody);
  } catch {
    return errorResponse({ error: 'Malformed JSON body.', code: 'MALFORMED_JSON' }, 400);
  }

  const validation = validateRecipeRequest(json);
  if (!validation.ok) {
    return errorResponse({ error: validation.error, code: validation.code }, 400);
  }
  const input = validation.data;
  const store = getStore();
  const dailyLimit = getDailyLimit();
  const key = visitorKey(req);
  const day = utcDay();

  let remainingToday: number | null = null;
  let resetAt: string | undefined;
  try {
    const quota = await store.consumeQuota(key, day, dailyLimit, getCooldown());
    remainingToday = quota.remaining;
    resetAt = quota.resetAt;
    if (!quota.allowed) {
      if (quota.reason === 'cooldown') {
        return errorResponse(
          {
            error: 'Thoda sa wait! Chef AI is still plating your last recipe. Try again in a few seconds.',
            code: 'COOLDOWN',
            remainingToday,
          },
          429,
          { 'Retry-After': '5', 'X-RateLimit-Remaining': String(remainingToday ?? 0) },
        );
      }
      return errorResponse(
        {
          error:
            'Aaj ka free recipe quota khatam ho gaya hai. Kal phir aayein, ya neeche "Offline Chef" se bina API banayein!',
          code: 'DAILY_LIMIT_REACHED',
          remainingToday: 0,
          resetAt,
        },
        429,
        { 'X-RateLimit-Remaining': '0' },
      );
    }
  } catch {
    // If the persistent store is temporarily unreachable, fail open rather than blocking users,
    // while keeping abuse bounded by the short cooldown on the next attempt.
    remainingToday = null;
  }

  const cacheKey = requestCacheKey(input);
  let recipe: Recipe | null = null;
  let cached = false;
  let provider = activeProvider();

  if (!input.regenerate) {
    try {
      const hit = (await store.getCached(cacheKey)) as Recipe | null;
      if (hit && typeof hit.recipeName === 'string' && Array.isArray(hit.instructions)) {
        recipe = hit;
        cached = true;
      }
    } catch {
      // Cache read failure never breaks generation.
    }
  }

  if (!recipe) {
    if (recentlyFailed(cacheKey) && !input.regenerate) {
      recipe = generateLocalRecipe(input);
      recipe.notice =
        'Chef AI kitchen is busy right now — yeh recipe hamare offline Dhaba book se hai. Baad mein dobara try karein!';
    } else {
      try {
        const attempt = await generateWithAi(input);
        provider = attempt.provider;
        recipe = normalizeRecipe(attempt.raw, input, 'ai');
        if (!input.regenerate) {
          await store.setCached(cacheKey, recipe).catch(() => undefined);
        }
      } catch (aiError) {
        // Graceful, documented fallback: never expose upstream errors or keys to the browser.
        console.error('[rdd] AI generation failed, using local Chef:', aiError instanceof Error ? aiError.message : aiError);
        markFailure(cacheKey);
        recipe = generateLocalRecipe(input);
        recipe.notice =
          'Chef AI kitchen is busy right now — yeh recipe hamare offline Dhaba book se hai. Baad mein dobara try karein!';
      }
    }
  }

  const payload: GenerateResponse = {
    recipe,
    remainingToday,
    dailyLimit,
    cached,
    provider: cached ? 'cache' : provider,
  };

  const quotaHeader = remainingToday === null ? undefined : String(remainingToday);
  return NextResponse.json(payload, {
    headers: {
      ...HEADERS,
      ...(quotaHeader ? { 'X-RateLimit-Remaining': quotaHeader } : {}),
    },
  });
}
