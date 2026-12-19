import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/middleware';
import { getLoyaltyPrices } from '@/lib/loyalty';

export const dynamic = 'force-dynamic';

/** Loyalty prices the signed-in client can pay in the running sale: { prices: { [planName]: INR } }. */
export async function GET(request: NextRequest) {
  const user = await getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    return NextResponse.json({ prices: await getLoyaltyPrices(user.userId) });
  } catch (error) {
    console.error('Loyalty prices error:', error);
    return NextResponse.json({ error: 'Failed to load loyalty prices' }, { status: 500 });
  }
}
