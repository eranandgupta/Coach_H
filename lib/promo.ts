import { prisma } from './prisma';
import { salesAnywhere } from './pricing';

export type PromoEvaluation =
  | {
      ok: true;
      promoCode: { code: string; discountType: string; discountValue: number; description: string | null };
      discountAmount: number;
      finalAmount: number;
    }
  | { ok: false; error: string; status: number };

const round2 = (n: number) => Math.round(n * 100) / 100;

/** How a code is stored: upper case, no spaces anywhere (pasted codes often carry a stray space). */
export function normalizePromoCode(code: string): string {
  return String(code).toUpperCase().replace(/\s+/g, '');
}

// "Works during sales" is one SiteSetting row per allowed code; no row means blocked in sales.
const SALE_KEY = 'promo_sale:';

/** Ids of the promo codes the coach allowed on top of sale prices. */
export async function promoIdsInSales(): Promise<Set<number>> {
  const rows = await prisma.siteSetting.findMany({ where: { key: { startsWith: SALE_KEY } }, select: { key: true } });
  return new Set(rows.map((r) => Number(r.key.slice(SALE_KEY.length))));
}

export async function setPromoWorksInSales(id: number, on: boolean): Promise<void> {
  const key = `${SALE_KEY}${id}`;
  if (on) await prisma.siteSetting.upsert({ where: { key }, update: {}, create: { key, value: 'true' } });
  else await prisma.siteSetting.deleteMany({ where: { key } });
}

/** Looser key for matching: look-alike characters (O/0, I/1/L) count as the same. */
function promoMatchKey(code: string): string {
  return normalizePromoCode(code).replace(/0/g, 'O').replace(/[1L]/g, 'I');
}

/**
 * Find a promo code the way a customer types it. Exact match first; otherwise compare
 * spaces-stripped, look-alike-folded keys, which also finds older codes saved with a
 * stray space. Only used when the exact lookup misses, and the table is small.
 */
export async function findPromoCode(code: string) {
  const wanted = normalizePromoCode(code);
  if (!wanted) return null;
  const exact = await prisma.promoCode.findUnique({ where: { code: wanted } });
  if (exact) return exact;
  const key = promoMatchKey(wanted);
  const all = await prisma.promoCode.findMany({ select: { id: true, code: true } });
  const hit = all.find((p) => promoMatchKey(p.code) === key);
  return hit ? prisma.promoCode.findUnique({ where: { id: hit.id } }) : null;
}

/**
 * Plan names compared loosely: case, extra spaces and a trailing "Plan" are ignored. The admin
 * promo form lists "Home Workout Plan", "Couple Strength Plan" and "Couple Mastery Plan", while the
 * plans themselves are named "Home Workout", "Couple Strength" and "Couple Mastery", so an exact
 * match rejected every code limited to those plans.
 */
export function samePlanName(a: string, b: string): boolean {
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim().replace(/\s+plan$/, '');
  return norm(a) === norm(b);
}

/** Discount a promo gives on `amount`, capped at the amount itself. */
export function promoDiscount(discountType: string, discountValue: number, amount: number): number {
  let discount = 0;
  if (discountType === 'percentage') discount = (amount * discountValue) / 100;
  else if (discountType === 'fixed') discount = discountValue;
  return Math.min(discount, amount);
}

/**
 * Single source of truth for "is this promo code valid for this cart, and what does it take
 * off?". Used by /api/promo-codes/validate (to show the discount) and by
 * /api/payment/create-order (to verify the amount the browser asks us to charge).
 */
export async function evaluatePromoCode(params: {
  code: string;
  cartTotal: number;
  planName?: string | null;
  userId?: number | null;
}): Promise<PromoEvaluation> {
  const { code, cartTotal, planName, userId } = params;

  const promoCode = await findPromoCode(code);

  if (!promoCode) return { ok: false, error: 'Invalid promo code', status: 404 };
  if (!promoCode.isActive) return { ok: false, error: 'This promo code is no longer active', status: 400 };
  const exclusive = salesAnywhere().find((s) => s.noCoupons);
  if (exclusive && !(await promoIdsInSales()).has(promoCode.id)) {
    return {
      ok: false,
      error: `This code can't be used with the sale price. It works again after ${exclusive.endDate ?? 'the sale'}.`,
      status: 400,
    };
  }
  if (promoCode.expiryDate && new Date(promoCode.expiryDate) < new Date()) {
    return { ok: false, error: 'This promo code has expired', status: 400 };
  }
  if (promoCode.maxUses && promoCode.currentUses >= promoCode.maxUses) {
    return { ok: false, error: 'This promo code has reached its usage limit', status: 400 };
  }
  if (promoCode.minPurchaseAmount && cartTotal < Number(promoCode.minPurchaseAmount)) {
    return { ok: false, error: `Minimum purchase amount of ₹${promoCode.minPurchaseAmount} required`, status: 400 };
  }
  if (promoCode.targetUserId && userId !== promoCode.targetUserId) {
    return {
      ok: false,
      error: userId
        ? 'This promo code is not available for your account'
        : 'This code was made for one client. Log in to your account first, then enter it again.',
      status: 400,
    };
  }

  if (promoCode.applicablePlans && planName) {
    try {
      const applicablePlans = JSON.parse(promoCode.applicablePlans);
      if (Array.isArray(applicablePlans) && applicablePlans.length > 0) {
        const isApplicable = applicablePlans.some(
          (plan: unknown) => typeof plan === 'string' && samePlanName(plan, planName)
        );
        if (!isApplicable) {
          return { ok: false, error: `This promo code is only valid for: ${applicablePlans.join(', ')}`, status: 400 };
        }
      }
    } catch (error) {
      console.error('Error parsing applicablePlans:', error);
      // If parsing fails, allow the promo code to be used
    }
  }

  const discountValue = Number(promoCode.discountValue);
  const discountAmount = promoDiscount(promoCode.discountType, discountValue, cartTotal);

  return {
    ok: true,
    promoCode: {
      code: promoCode.code,
      discountType: promoCode.discountType,
      discountValue,
      description: promoCode.description,
    },
    discountAmount: round2(discountAmount),
    finalAmount: round2(cartTotal - discountAmount),
  };
}
