import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireCoachOrAdmin } from '@/lib/middleware';
import { pausePlan, resumePlan } from '@/lib/subscriptionService';

export const dynamic = 'force-dynamic';

// POST { subscriptionId, action: 'pause' | 'start' }: coach or admin pauses / starts a client's plan
async function postHandler(request: NextRequest, _context: any) {
  try {
    const body = await request.json().catch(() => ({}));
    const subscriptionId = Number(body.subscriptionId);
    const { action } = body;
    if (!Number.isInteger(subscriptionId) || subscriptionId <= 0 || (action !== 'pause' && action !== 'start')) {
      return NextResponse.json({ error: 'Subscription ID and action (pause or start) are required' }, { status: 400 });
    }

    const row = await prisma.userSubscription.findUnique({ where: { id: subscriptionId }, select: { userId: true } });
    if (!row) return NextResponse.json({ error: 'Subscription not found' }, { status: 404 });

    const r = await (action === 'pause' ? pausePlan : resumePlan)(prisma, row.userId, { subscriptionId });
    if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.status });
    return NextResponse.json({ subscription: r.subscription, days: r.days });
  } catch (error) {
    console.error('Staff pause/start error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export const POST = requireCoachOrAdmin(postHandler);
