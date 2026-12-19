import { prisma } from '@/lib/prisma';
import { loyaltyPricesFor, salesAnywhere } from '@/lib/pricing';

/**
 * Loyalty prices (plan name -> INR) this client can pay right now, or {} when no loyalty sale is
 * running or they have no qualifying plan. Qualifying = bought before the sale's cut-off (IST) and
 * active, paused or expired; cancelled plans and plans bought during the sale don't count.
 */
export async function getLoyaltyPrices(userId: number, now: Date = new Date()): Promise<Record<string, number>> {
  const loyalty = salesAnywhere(now).find((s) => s.loyalty)?.loyalty;
  if (!loyalty) return {};
  const rows = await prisma.userSubscription.findMany({
    where: {
      userId,
      status: { in: ['active', 'paused', 'expired'] },
      createdAt: { lt: new Date(`${loyalty.boughtBefore}T00:00:00+05:30`) },
    },
    select: { plan: { select: { name: true } } },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  });
  return loyaltyPricesFor(loyalty, rows.map((r) => r.plan.name));
}
