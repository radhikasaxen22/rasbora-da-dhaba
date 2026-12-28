import { SYSTEM_PROMPT, buildUserPrompt } from '@/lib/ai-prompt';
import { extractJsonObject } from '@/lib/recipe-schema';
import type { RecipeRequest } from '@/types/recipe';

export type ProviderName = 'gemini' | 'pollinations';

const GEMINI_TIMEOUT_MS = 18_000;
const POLLINATIONS_TIMEOUT_MS = 28_000;

function getModel(): string {
  return process.env.AI_MODEL?.trim() || 'gemini-3.5-flash-lite';
}

export function activeProvider(): ProviderName {
  const configured = process.env.AI_PROVIDER?.trim().toLowerCase();
  if (configured === 'pollinations' || configured === 'gemini') return configured;
  return process.env.AI_API_KEY ? 'gemini' : 'pollinations';
}

export function isAiConfigured(): boolean {
  // Pollinations anonymous tier works with no key; Gemini requires AI_API_KEY.
  return activeProvider() === 'pollinations' || Boolean(process.env.AI_API_KEY);
}

async function callGemini(req: RecipeRequest): Promise<unknown> {
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) throw new Error('AI_API_KEY is not configured.');
  const model = getModel();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: 'user', parts: [{ text: buildUserPrompt(req) }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.65,
        maxOutputTokens: 1800,
      },
    }),
    signal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Gemini HTTP ${response.status}`);
  }
  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> }; finishReason?: string }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
  if (!text.trim()) throw new Error('Gemini returned an empty response.');
  return extractJsonObject(text);
}

async function callPollinations(req: RecipeRequest, temperature = 0.45): Promise<unknown> {
  const response = await fetch('https://text.pollinations.ai/openai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'openai',
      temperature,
      max_tokens: 1800,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: buildUserPrompt(req) },
      ],
    }),
    signal: AbortSignal.timeout(POLLINATIONS_TIMEOUT_MS),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Pollinations HTTP ${response.status}`);
  }
  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = data.choices?.[0]?.message?.content?.trim() ?? '';
  if (!text) throw new Error('Pollinations returned an empty response.');
  return extractJsonObject(text);
}

export interface AiAttempt {
  raw: unknown;
  provider: ProviderName;
}

export async function generateWithAi(req: RecipeRequest): Promise<AiAttempt> {
  const provider = activeProvider();
  const maxAttempts = provider === 'gemini' ? 3 : 2;
  // Free-tier models occasionally emit malformed JSON or hit 503 spikes; retry with short backoff.
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const raw =
        provider === 'gemini'
          ? await callGemini(req)
          : await callPollinations(req, attempt === 0 ? 0.45 : 0.2);
      return { raw, provider };
    } catch (error) {
      if (attempt === maxAttempts - 1) throw error;
      console.warn(`[rdd] ${provider} attempt ${attempt + 1} failed, retrying:`, error instanceof Error ? error.message : error);
      await new Promise((resolve) => setTimeout(resolve, attempt === 0 ? 500 : 1400));
    }
  }
  throw new Error('Unreachable');
}
