'use client';

import { useState } from 'react';
import { Loader2, Pause, Play } from 'lucide-react';
import { toast } from 'sonner';
import { appConfirm } from '@/components/AppDialogs';
import { getMaxPauseDays, pauseDaysAccrued, subscriptionDisplayStatus } from '@/lib/planUtils';

export interface PausableSubscription {
  id: number;
  status: string;
  startDate: string;
  endDate: string;
  pausedAt?: string | null;
  pauseDaysUsed?: number | null;
  bonusSessions?: number | null;
  plan: { name: string; duration: number };
}

const days = (n: number) => `${n} day${n === 1 ? '' : 's'}`;

/**
 * Pause / Start for a client's running plan (coach and admin screens). When the plan can't be
 * paused it says why. Renders nothing for upcoming, expired or cancelled plans.
 */
export default function PlanPauseControl({
  sub,
  clientName,
  onDone,
  className = '',
}: {
  sub: PausableSubscription;
  clientName: string;
  onDone: () => void;
  className?: string;
}) {
  const [busy, setBusy] = useState(false);
  const status = subscriptionDisplayStatus(sub);
  if (status !== 'active' && status !== 'paused') return null;

  const paused = status === 'paused';
  const max = getMaxPauseDays(sub.plan.duration, sub.plan.name);
  const used = sub.pauseDaysUsed || 0;
  const canPause = !paused && max > 0 && used === 0;

  const run = async (e: React.MouseEvent) => {
    e.stopPropagation(); // the coach's client card opens on click
    const question = paused
      ? `Start ${clientName}'s plan again? The days paused will be added to the end date.`
      : `Pause ${clientName}'s plan for up to ${days(max)}? It starts again by itself after that. Each plan can be paused once.`;
    if (!(await appConfirm(question))) return;
    setBusy(true);
    try {
      const res = await fetch('/api/admin/subscriptions/pause', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ subscriptionId: sub.id, action: paused ? 'start' : 'pause' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not update the plan');
      toast.success(paused ? `Plan started. ${days(data.days)} added to the end date.` : `${clientName}'s plan is paused.`);
      onDone();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update the plan');
    } finally {
      setBusy(false);
    }
  };

  const note = paused
    ? `Paused, day ${pauseDaysAccrued(sub)} of ${max}`
    : canPause
      ? `Pause available, up to ${days(max)}`
      : max === 0
        ? 'No pause on this plan'
        : `Pause used (${days(used)}). Renewed plans get a new one.`;

  return (
    <div className={`flex min-w-0 items-center justify-between gap-3 ${className}`}>
      <span className={`text-xs ${paused ? 'text-amber-400' : 'text-gray-400'}`}>{note}</span>
      {(paused || canPause) && (
        <button
          type="button"
          onClick={run}
          disabled={busy}
          className={`hit inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
            paused
              ? 'border-brand-blue bg-brand-blue text-snow hover:bg-brand-blue-dark'
              : 'border-white/[0.08] bg-white/[0.04] text-gray-300 hover:border-white/[0.14] hover:bg-white/[0.08] hover:text-white'
          }`}
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : paused ? <Play className="h-3.5 w-3.5" aria-hidden /> : <Pause className="h-3.5 w-3.5" aria-hidden />}
          {paused ? 'Start plan' : 'Pause plan'}
        </button>
      )}
    </div>
  );
}
