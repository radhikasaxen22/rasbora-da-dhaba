import { NextResponse } from 'next/server';
import { activeProvider, isAiConfigured } from '@/lib/ai';
import { getStore } from '@/lib/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function getDailyLimit(): number {
  const n = Number(process.env.DAILY_RECIPE_LIMIT);
  return Number.isFinite(n) && n >= 1 && n <= 500 ? Math.floor(n) : 15;
}

export async function GET() {
  return NextResponse.json(
    {
      status: 'ok',
      service: 'Rasbora Da Dhaba API',
      timestamp: new Date().toISOString(),
      aiProvider: activeProvider(),
      aiAvailable: isAiConfigured(),
      rateLimitStore: getStore().kind,
      dailyLimit: getDailyLimit(),
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
