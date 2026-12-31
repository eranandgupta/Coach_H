import crypto from 'crypto';
import { prisma } from './prisma';
import { hashPassword } from './auth';
import { sendCredentialsEmail, sendPaymentFulfilmentAlert, sendPaymentReceiptEmail } from './email';
import { getPayglocalStatus, initiatePayglocalPayment, payglocalSetting } from './payglocal';
import { getSaleBonusDays } from './sale';
import { createOrRenewSubscription, isDuplicatePaymentError, runPaymentTransaction } from './subscriptionService';

const GATEWAY = 'payglocal';

interface OrderDetails {
  name: string;
  phone: string;
  goal: string;
  notes: string;
  partner2Name: string;
  partner2Whatsapp: string;
  partner2Email: string;
  partner2Goal: string;
  promoCode: string;
  termsVersion: string;
  termsAcceptedAt: string;
  checkoutIp: string;
}

/** Saves the order, then opens a PayGlocal hosted checkout for it. */
export async function createPayglocalOrder(input: {
  plan: { id: number; name: string };
  amount: number;
  email: string;
  origin: string;
  details: OrderDetails;
}): Promise<{ orderId: string; redirectUrl: string }> {
  const { plan, amount, email, origin, details } = input;
  // PayGlocal allows letters and digits only.
  const orderId = `CHG${Date.now()}${crypto.randomBytes(8).toString('hex')}`;

  // Saved first: if this fails, the client never reaches a page that can take money.
  await prisma.paymentOrder.create({
    data: { id: orderId, gateway: GATEWAY, planId: plan.id, email, amount, details: JSON.stringify(details) },
  });

  const [firstName, ...rest] = (details.name || email.split('@')[0]).split(/\s+/);
  const res = await initiatePayglocalPayment({
    merchantTxnId: orderId,
    paymentData: {
      totalAmount: amount.toFixed(2),
      txnCurrency: 'INR',
      billingData: { firstName, ...(rest.length ? { lastName: rest.join(' ') } : {}), emailId: email },
    },
    merchantCallbackURL: `${origin}/api/payment/payglocal/callback?order_id=${orderId}`,
  });
  const redirectUrl = res.data?.redirectUrl;
  if (!res.gid || !redirectUrl) throw new Error(`PayGlocal initiate returned no checkout link (${res.status})`);

  await prisma.paymentOrder.update({ where: { id: orderId }, data: { gatewayRef: res.gid } });
  return { orderId, redirectUrl };
}

export type FulfilResult =
  | { state: 'paid'; isNewUser: boolean; alreadyProcessed: boolean; loginEmailFailed?: boolean }
  | { state: 'pending' | 'failed' | 'not-found' | 'activation-delayed' };

// The docs name SENT_FOR_CAPTURE as the only success. Only these are treated as final failures;
// anything unrecognised stays pending, so it is checked again instead of being written off.
const FAILED = new Set(['ISSUER_DECLINE', 'CUSTOMER_CANCELLED', 'ABANDONED', 'GENERAL_DECLINE']);

// No look-alike characters (0/O, 1/l/I): clients sometimes type this from another screen.
const PASSWORD_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
const newPassword = () =>
  Array.from({ length: 10 }, () => PASSWORD_CHARS[crypto.randomInt(PASSWORD_CHARS.length)]).join('');

function buildNotes(d: OrderDetails): string | null {
  const partner = [
    ['Name', d.partner2Name],
    ['WhatsApp', d.partner2Whatsapp],
    ['Email', d.partner2Email],
    ['Goal', d.partner2Goal],
  ].filter(([, v]) => v);
  const partnerText =
    d.partner2Name || d.partner2Whatsapp || d.partner2Email
      ? ['Partner 2 (Couple plan):', ...partner.map(([k, v]) => `  ${k}: ${v}`)].join('\n')
      : '';
  return [d.notes, partnerText].filter(Boolean).join('\n\n') || null;
}

/**
 * Asks PayGlocal what happened to an order and activates the plan if it was paid. The return page,
 * the webhook and the daily cron all call this, in any order and any number of times. Callers only
 * supply an order id: nothing they send about the payment itself is trusted.
 */
export async function fulfilPayglocalOrder(orderId: string, source: 'verify' | 'webhook'): Promise<FulfilResult> {
  const order = await prisma.paymentOrder.findUnique({ where: { id: orderId } });
  if (!order || order.gateway !== GATEWAY || !order.gatewayRef) return { state: 'not-found' };
  if (order.status === 'paid') return { state: 'paid', isNewUser: false, alreadyProcessed: true };

  const payment = await getPayglocalStatus(order.gatewayRef);
  if (payment.status !== 'SENT_FOR_CAPTURE') {
    if (!FAILED.has(payment.status)) return { state: 'pending' };
    await prisma.paymentOrder.updateMany({ where: { id: orderId, status: 'pending' }, data: { status: 'failed' } });
    return { state: 'failed' };
  }
  const echoedId = payment.data?.merchantTxnId;
  if (echoedId && echoedId !== orderId) {
    throw new Error(`PayGlocal ${order.gatewayRef} belongs to ${echoedId}, not ${orderId}`);
  }

  const details: OrderDetails = JSON.parse(order.details);
  const paymentId = order.gatewayRef;
  const paidAmount = Number(order.amount);
  const { email } = order;
  const name = details.name || email.split('@')[0];

  let isNewUser = false;
  let password: string | null = null;
  let subscription: { startDate: Date; endDate: Date };
  let planName = '';
  try {
    // The client has paid, so honour the plan even if it was deactivated after checkout.
    const plan = await prisma.subscriptionPlan.findUnique({ where: { id: order.planId } });
    if (!plan) throw new Error(`Plan ${order.planId} not found`);
    planName = plan.name;

    // bcrypt is slow, so hash before the transaction rather than inside its timeout.
    let hashedPass: string | null = null;
    if (!(await prisma.user.findUnique({ where: { email }, select: { id: true } }))) {
      password = newPassword();
      hashedPass = await hashPassword(password);
    }

    subscription = await runPaymentTransaction(async (tx) => {
      isNewUser = false;
      let user = await tx.user.findUnique({ where: { email } });
      if (!user) {
        if (!hashedPass) throw new Error('User removed during checkout, retry');
        user = await tx.user.create({
          data: { name, email, phone: details.phone || null, password: hashedPass, role: 'user' },
        });
        isNewUser = true;
      }
      const created = await createOrRenewSubscription(
        {
          userId: user.id,
          plan,
          duration: plan.duration + getSaleBonusDays(plan.name, plan.duration),
          paymentMode: GATEWAY,
          transactionId: paymentId,
          razorpayOrderId: orderId, // legacy column names: they hold any gateway's ids
          razorpayPaymentId: paymentId,
          paidAmount,
          customerGoal: details.goal || null,
          customerNotes: buildNotes(details),
        },
        tx
      );
      return created.subscription;
    });
  } catch (err: any) {
    // Only a real subscription for this payment counts as done: P2002 can also be two new
    // sign-ups racing on the same email.
    if (
      isDuplicatePaymentError(err) &&
      (await prisma.userSubscription.findFirst({ where: { razorpayPaymentId: paymentId }, select: { id: true } }))
    ) {
      await prisma.paymentOrder.update({ where: { id: orderId }, data: { status: 'paid' } });
      return { state: 'paid', isNewUser: false, alreadyProcessed: true };
    }
    console.error('PayGlocal: fulfilment failed', orderId, err);
    await sendPaymentFulfilmentAlert({
      source, gateway: 'PayGlocal', paymentId, orderId, customerEmail: email, customerName: name,
      planId: order.planId, amount: paidAmount, error: String(err?.message || err),
    });
    return { state: 'activation-delayed' };
  }

  // The plan is active from here on. Nothing below may turn that into an error.
  const nonFatal = (what: string) => (err: unknown) => console.error(`PayGlocal: ${what} failed (non-fatal)`, orderId, err);
  await prisma.paymentOrder.update({ where: { id: orderId }, data: { status: 'paid' } }).catch(nonFatal('order update'));
  let loginEmailFailed = false;
  if (details.promoCode) {
    await prisma.promoCode
      .updateMany({ where: { code: details.promoCode }, data: { currentUses: { increment: 1 } } })
      .catch(nonFatal('promo count'));
  }
  if (isNewUser && password) {
    // The password exists only in this email, so try harder than for the receipt.
    loginEmailFailed = true;
    for (let attempt = 1; attempt <= 3 && loginEmailFailed; attempt++) {
      if (attempt > 1) await new Promise((r) => setTimeout(r, 1500));
      await sendCredentialsEmail({ clientName: name, clientEmail: email, password }).then(
        () => { loginEmailFailed = false; },
        nonFatal(`credentials email attempt ${attempt}`)
      );
    }
    if (loginEmailFailed) {
      await sendPaymentFulfilmentAlert({
        source, gateway: 'PayGlocal', paymentId, orderId, customerEmail: email, customerName: name,
        planId: order.planId, amount: paidAmount,
        error: 'The plan IS active, but the login email could not be sent. Set a new password for this client and send it to them.',
      });
    }
  }
  await sendPaymentReceiptEmail({
    gateway: 'PayGlocal',
    clientName: name,
    clientEmail: email,
    paymentId,
    orderId,
    planName,
    paidAmount,
    startDate: new Date(subscription.startDate).toISOString(),
    endDate: new Date(subscription.endDate).toISOString(),
    goal: details.goal || null,
    termsVersion: details.termsVersion || null,
    termsAcceptedAt: details.termsAcceptedAt || null,
    checkoutIp: details.checkoutIp || null,
  }).catch(nonFatal('receipt email'));

  return { state: 'paid', isNewUser, alreadyProcessed: false, loginEmailFailed };
}

/** Re-checks recent unfinished orders. Run by the reconcile cron. */
export async function settlePendingPayglocalOrders() {
  if (!payglocalSetting('PAYGLOCAL_MERCHANT_ID')) return null; // not set up on this server
  const orders = await prisma.paymentOrder.findMany({
    where: {
      gateway: GATEWAY,
      status: 'pending',
      gatewayRef: { not: null },
      // Leave the last 15 minutes alone: the client may still be typing their card number.
      createdAt: { gte: new Date(Date.now() - 7 * 86_400_000), lte: new Date(Date.now() - 15 * 60_000) },
    },
    select: { id: true },
    orderBy: { createdAt: 'desc' },
    take: 25,
  });
  const counts: Record<string, number> = {};
  for (const { id } of orders) {
    const state = await fulfilPayglocalOrder(id, 'webhook').then((r) => r.state, (err) => {
      console.error('PayGlocal: settle failed', id, err);
      return 'error';
    });
    counts[state] = (counts[state] || 0) + 1;
  }
  return counts;
}
