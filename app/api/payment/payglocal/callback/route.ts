import { NextRequest, NextResponse } from 'next/server';
import { siteOrigin } from '@/lib/siteOrigin';

export const dynamic = 'force-dynamic';

/**
 * PayGlocal sends the client's browser here (form POST) after checkout, paid or not. The posted
 * result is ignored on purpose: the return page has our server ask PayGlocal directly.
 */
function handle(request: NextRequest) {
  const orderId = request.nextUrl.searchParams.get('order_id') || '';
  // 303 turns the POST into a normal page load.
  return NextResponse.redirect(`${siteOrigin(request)}/payment/return?order_id=${encodeURIComponent(orderId)}`, 303);
}

export { handle as GET, handle as POST };
