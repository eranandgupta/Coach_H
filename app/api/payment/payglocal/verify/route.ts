import { NextRequest, NextResponse } from 'next/server';
import { fulfilPayglocalOrder } from '@/lib/payglocalOrders';

export const dynamic = 'force-dynamic';

/** Called by /payment/return. Same response shape as /api/payment/verify. */
export async function POST(request: NextRequest) {
  try {
    const { orderId } = await request.json();
    if (!orderId || typeof orderId !== 'string') {
      return NextResponse.json({ error: 'Missing order ID' }, { status: 400 });
    }
    const result = await fulfilPayglocalOrder(orderId, 'verify');
    switch (result.state) {
      case 'paid':
        return NextResponse.json({
          success: true,
          message: result.loginEmailFailed
            ? 'Payment successful and your plan is active, but we could not email your login. Please message us on WhatsApp at +91 7303484648 and we will send it.'
            : result.isNewUser
            ? 'Payment successful! Check your email for login credentials.'
            : 'Payment successful! Your plan is active.',
        });
      case 'pending':
        return NextResponse.json(
          { pending: true, error: 'Your payment is still being confirmed. If it went through, your plan will be activated and emailed to you. Please do not pay again.' },
          { status: 409 }
        );
      case 'failed':
        return NextResponse.json(
          { notPaid: true, error: 'The payment was declined or cancelled. Please try again or use the other payment option.' },
          { status: 400 }
        );
      case 'activation-delayed':
        return NextResponse.json(
          { pending: true, error: 'Your payment was received, but activation is delayed. We have been alerted. Please do not pay again.' },
          { status: 500 }
        );
      default:
        return NextResponse.json({ error: 'We could not find this order.' }, { status: 404 });
    }
  } catch (error: any) {
    console.error('PayGlocal verify error:', error?.body || error);
    return NextResponse.json(
      { pending: true, error: 'We could not confirm your payment just now. If money was taken, your plan will still be activated. Please do not pay again.' },
      { status: 502 }
    );
  }
}
