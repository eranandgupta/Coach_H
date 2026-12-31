import { NextRequest, NextResponse } from 'next/server';
import { fulfilPayglocalOrder } from '@/lib/payglocalOrders';

export const dynamic = 'force-dynamic';

/**
 * Activates the plan when a client pays but closes the browser before returning.
 * PayGlocal support must set this URL on the MID (merchant.support@payglocal.in):
 *   https://coachhimanshu.com/api/payment/payglocal/webhook
 * Their webhooks are unsigned, so this is only a nudge: we take the order id and ask PayGlocal.
 */
export async function POST(request: NextRequest) {
  const event = await request.json().catch(() => null);
  const orderId = event?.merchantTxnId;
  if (!orderId || typeof orderId !== 'string') {
    return NextResponse.json({ error: 'Missing merchantTxnId' }, { status: 400 });
  }
  try {
    const result = await fulfilPayglocalOrder(orderId, 'webhook');
    if (result.state === 'activation-delayed') {
      return NextResponse.json({ error: 'Fulfilment failed' }, { status: 500 });
    }
    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('PayGlocal webhook error:', orderId, error?.body || error);
    return NextResponse.json({ error: 'Could not check payment' }, { status: 502 });
  }
}
