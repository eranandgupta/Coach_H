import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireActiveSubscription } from '@/lib/middleware';


export const dynamic = 'force-dynamic';
async function handler(request: NextRequest, context: any) {
  try {
    const { user } = context;

    // Get current date for filtering active workout plans
    const now = new Date();

    const workouts = await prisma.workoutPlan.findMany({
      where: {
        clientId: user.userId,
      },
      include: {
        coach: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        exercises: {
          orderBy: { order: 'asc' },
        },
      },
      orderBy: {
        startDate: 'desc',
      },
    });

    // Separate current and past workout plans
    // End dates are calendar days (the form's date input is saved as midnight UTC), so a
    // plan stays current through its whole last day wherever the client lives (the day is
    // over everywhere only once it has ended at UTC-12). Comparing the raw timestamp hid a
    // plan from 05:30 IST on its last day, and hid a plan that starts and ends today at once.
    const lastOpenDay = new Date(now.getTime() - 12 * 3600e3).toISOString().slice(0, 10);
    const isCurrent = (end: Date) => end.toISOString().slice(0, 10) >= lastOpenDay;
    const currentWorkouts = workouts.filter((w) => isCurrent(w.endDate));
    const pastWorkouts = workouts.filter((w) => !isCurrent(w.endDate));

    return NextResponse.json(
      {
        currentWorkouts,
        pastWorkouts,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get my workouts error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export const GET = requireActiveSubscription(handler);
