import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/middleware';
import { payglocalAvailableTo } from '@/lib/payglocal';

export const dynamic = 'force-dynamic';

/** Which optional gateways the checkout should offer this visitor. Cashfree is always there. */
export async function GET(request: NextRequest) {
  return NextResponse.json({ payglocal: payglocalAvailableTo(await getAuthUser(request)) });
}
