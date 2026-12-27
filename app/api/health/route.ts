import { NextResponse } from 'next/server';
import { activeProvider, isAiConfigured } from '@/lib/ai';
import { getStore } from '@/lib/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(
    {
      status: 'ok',
      service: 'Rasbora Da Dhaba API',
      timestamp: new Date().toISOString(),
      aiProvider: activeProvider(),
      aiAvailable: isAiConfigured(),
      rateLimitStore: getStore().kind,
      dailyLimit: Number(process.env.DAILY_RECIPE_LIMIT) || 15,
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
