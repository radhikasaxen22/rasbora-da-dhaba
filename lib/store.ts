import { createClient } from '@supabase/supabase-js';

export interface QuotaResult {
  allowed: boolean;
  reason: 'ok' | 'daily' | 'cooldown';
  remaining: number | null;
  resetAt?: string;
}

export interface Store {
  kind: 'supabase' | 'upstash' | 'memory';
  consumeQuota(key: string, day: string, limit: number, cooldownSeconds: number): Promise<QuotaResult>;
  getCached(cacheKey: string): Promise<unknown | null>;
  setCached(cacheKey: string, value: unknown): Promise<void>;
}

const CACHE_TTL_SECONDS = 60 * 60 * 24;

function supabaseClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function upstashConfig() {
  const url = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL)?.trim();
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN)?.trim();
  return url && token ? { url, token } : null;
}

async function upstashCommand<T>(cmd: unknown[]): Promise<T | null> {
  const cfg = upstashConfig();
  if (!cfg) return null;
  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(cmd),
    signal: AbortSignal.timeout(6_000),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Upstash HTTP ${res.status}`);
  const body = (await res.json()) as { result?: T; error?: string };
  if (body.error) throw new Error(body.error);
  return body.result ?? null;
}

const QUOTA_LUA = `
local key = KEYS[1]
local day = ARGV[1]
local limit = tonumber(ARGV[2])
local cooldown = tonumber(ARGV[3])
local now = tonumber(ARGV[4])
local data = redis.call('HMGET', key, 'day', 'count', 'last')
local d = data[1] or ''
local c = tonumber(data[2]) or 0
local last = tonumber(data[3]) or 0
if d ~= day then c = 0 end
if c >= limit then return cjson.encode({allowed=false, reason='daily', remaining=0}) end
if cooldown > 0 and (now - last) < cooldown then return cjson.encode({allowed=false, reason='cooldown', remaining=limit-c}) end
c = c + 1
redis.call('HSET', key, 'day', day, 'count', c, 'last', now)
redis.call('EXPIRE', key, 172800)
return cjson.encode({allowed=true, reason='ok', remaining=limit-c})
`;

const memoryQuota = new Map<string, { day: string; count: number; lastMs: number }>();
const memoryCache = new Map<string, { value: unknown; expiresAt: number }>();

const memoryStore: Store = {
  kind: 'memory',
  async consumeQuota(key, day, limit, cooldownSeconds) {
    const now = Date.now();
    const row = memoryQuota.get(key);
    if (!row || row.day !== day) {
      memoryQuota.set(key, { day, count: 1, lastMs: now });
      return { allowed: true, reason: 'ok', remaining: Math.max(0, limit - 1) };
    }
    if (row.count >= limit) {
      return { allowed: false, reason: 'daily', remaining: 0, resetAt: `${day}T23:59:59Z` };
    }
    if (cooldownSeconds > 0 && (now - row.lastMs) / 1000 < cooldownSeconds) {
      return { allowed: false, reason: 'cooldown', remaining: Math.max(0, limit - row.count) };
    }
    row.count += 1;
    row.lastMs = now;
    return { allowed: true, reason: 'ok', remaining: Math.max(0, limit - row.count) };
  },
  async getCached(cacheKey) {
    const hit = memoryCache.get(cacheKey);
    if (!hit) return null;
    if (hit.expiresAt < Date.now()) {
      memoryCache.delete(cacheKey);
      return null;
    }
    return hit.value;
  },
  async setCached(cacheKey, value) {
    if (memoryCache.size > 300) memoryCache.clear();
    memoryCache.set(cacheKey, { value, expiresAt: Date.now() + CACHE_TTL_SECONDS * 1000 });
  },
};

const supabaseStore: Store = {
  kind: 'supabase',
  async consumeQuota(key, day, limit, cooldownSeconds) {
    const sb = supabaseClient();
    if (!sb) throw new Error('Supabase not configured');
    const { data, error } = await sb.rpc('consume_recipe_quota', {
      p_key: key,
      p_day: day,
      p_daily_limit: limit,
      p_cooldown_seconds: cooldownSeconds,
    });
    if (error) throw new Error(error.message);
    const row = data as { allowed: boolean; reason: 'ok' | 'daily' | 'cooldown'; remaining: number; reset_at?: string };
    return {
      allowed: Boolean(row.allowed),
      reason: row.reason ?? 'ok',
      remaining: typeof row.remaining === 'number' ? row.remaining : null,
      resetAt: row.reset_at,
    };
  },
  async getCached(cacheKey) {
    const sb = supabaseClient();
    if (!sb) return null;
    const cutoff = new Date(Date.now() - CACHE_TTL_SECONDS * 1000).toISOString();
    const { data, error } = await sb
      .from('recipe_cache')
      .select('recipe')
      .eq('cache_key', cacheKey)
      .gt('created_at', cutoff)
      .maybeSingle();
    if (error || !data) return null;
    return data.recipe;
  },
  async setCached(cacheKey, value) {
    const sb = supabaseClient();
    if (!sb) return;
    await sb.from('recipe_cache').upsert({ cache_key: cacheKey, recipe: value });
  },
};

const upstashStore: Store = {
  kind: 'upstash',
  async consumeQuota(key, day, limit, cooldownSeconds) {
    const result = await upstashCommand<string>([
      'EVAL',
      QUOTA_LUA,
      '1',
      `rdd:quota:${key}`,
      day,
      String(limit),
      String(cooldownSeconds),
      String(Math.floor(Date.now() / 1000)),
    ]);
    if (!result) throw new Error('Empty Upstash quota response');
    const parsed = JSON.parse(result) as QuotaResult;
    if (parsed.reason === 'daily') parsed.resetAt = `${day}T23:59:59Z`;
    return parsed;
  },
  async getCached(cacheKey) {
    const raw = await upstashCommand<string | null>(['GET', `rdd:cache:${cacheKey}`]);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },
  async setCached(cacheKey, value) {
    await upstashCommand(['SET', `rdd:cache:${cacheKey}`, JSON.stringify(value), 'EX', String(CACHE_TTL_SECONDS)]);
  },
};

let selected: Store | null = null;

export function getStore(): Store {
  if (selected) return selected;
  if (supabaseClient()) selected = supabaseStore;
  else if (upstashConfig()) selected = upstashStore;
  else selected = memoryStore;
  return selected;
}
