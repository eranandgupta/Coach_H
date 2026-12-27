import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/middleware';
import { pausePlan, resumePlan } from '@/lib/subscriptionService';

export const dynamic = 'force-dynamic';

const plural = (n: number) => `${n} day${n !== 1 ? 's' : ''}`;

// POST: a client pauses their own running plan
async function handlePause(_request: NextRequest, context: any) {
  try {
    const r = await pausePlan(prisma, context.user.userId);
    if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.status });
    return NextResponse.json({
      message: 'Subscription paused successfully',
      subscription: r.subscription,
      maxPauseDays: r.days,
    });
  } catch (error) {
    console.error('Error pausing subscription:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT: a client resumes their own paused plan
async function handleResume(_request: NextRequest, context: any) {
  try {
    const r = await resumePlan(prisma, context.user.userId);
    if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.status });
    return NextResponse.json({
      message: `Subscription resumed! Your plan has been extended by ${plural(r.days)}.`,
      subscription: r.subscription,
      daysPaused: r.days,
    });
  } catch (error) {
    console.error('Error resuming subscription:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export const POST = requireAuth(handlePause);
export const PUT = requireAuth(handleResume);
