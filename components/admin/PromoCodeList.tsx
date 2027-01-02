'use client';

import { useState } from 'react';
import { Tag, Trash2 } from 'lucide-react';

export interface PromoCode {
  id: number;
  code: string;
  discountType: string;
  discountValue: string;
  maxUses: number | null;
  currentUses: number;
  expiryDate: string | null;
  isActive: boolean;
  worksInSales: boolean;
  description: string | null;
  applicablePlans: string | null;
  targetUser: { id: number; name: string | null; email: string } | null;
  createdAt: string;
}

const authHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('token') ?? ''}`,
});

const planList = (json: string) => {
  try {
    return (JSON.parse(json) as string[]).join(', ');
  } catch {
    return json;
  }
};

const day = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });

/** Promo codes with their sale switch and delete button. Used by the admin and coach dashboards. */
export default function PromoCodeList({ promoCodes, onChanged }: { promoCodes: PromoCode[]; onChanged: () => void }) {
  const [busyId, setBusyId] = useState<number | null>(null);

  const send = async (id: number, url: string, init: RequestInit, failure: string) => {
    setBusyId(id);
    try {
      const res = await fetch(url, { ...init, headers: authHeaders() });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || failure);
      onChanged();
    } catch (error) {
      alert(error instanceof Error ? error.message : failure);
    } finally {
      setBusyId(null);
    }
  };

  const toggleSales = (promo: PromoCode) =>
    send(
      promo.id,
      '/api/admin/promo-codes',
      { method: 'PATCH', body: JSON.stringify({ id: promo.id, worksInSales: !promo.worksInSales }) },
      'Could not change this promo code'
    );

  const remove = (promo: PromoCode) => {
    if (!confirm(`Delete promo code ${promo.code}?`)) return;
    send(promo.id, `/api/admin/promo-codes?id=${promo.id}`, { method: 'DELETE' }, 'Failed to delete promo code');
  };

  if (promoCodes.length === 0) {
    return (
      <div className="py-12 text-center">
        <Tag className="mx-auto mb-4 h-12 w-12 text-gray-600" />
        <p className="text-gray-400">No promo codes yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {promoCodes.map((promo) => (
        <div key={promo.id} className="rounded-xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <span className="break-all font-mono text-lg font-bold text-brand-blue">{promo.code}</span>
                {!promo.isActive && (
                  <span className="rounded-full border border-gray-500/30 bg-gray-500/20 px-2 py-0.5 text-xs text-gray-400">Inactive</span>
                )}
                {promo.targetUser && (
                  <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-gray-300">
                    Only for {promo.targetUser.name || promo.targetUser.email}
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-400">
                {promo.discountType === 'percentage' ? `${Number(promo.discountValue)}% off` : `₹${Number(promo.discountValue).toLocaleString('en-IN')} off`}
                {promo.description && `, ${promo.description}`}
              </p>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                <span>Used {promo.currentUses} of {promo.maxUses || 'unlimited'}</span>
                {promo.expiryDate && <span>Expires {day(promo.expiryDate)}</span>}
                {promo.applicablePlans && promo.applicablePlans !== '[]' && <span>Plans: {planList(promo.applicablePlans)}</span>}
              </div>
              <label className="mt-2 inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-gray-300">
                <input
                  type="checkbox"
                  checked={promo.worksInSales}
                  disabled={busyId === promo.id}
                  onChange={() => toggleSales(promo)}
                  className="h-5 w-5 accent-brand-blue"
                />
                Works during sales
              </label>
            </div>
            <button
              type="button"
              onClick={() => remove(promo)}
              disabled={busyId === promo.id}
              aria-label={`Delete promo code ${promo.code}`}
              className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg border border-red-500/30 bg-red-500/20 text-red-400 hover:bg-red-500/30 disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
