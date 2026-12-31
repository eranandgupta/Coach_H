'use client';

import { Check } from 'lucide-react';

export type Gateway = 'cashfree' | 'payglocal';

const CASHFREE = { id: 'cashfree' as Gateway, title: 'Cashfree', note: 'UPI, cards, net banking and wallets' };
const PAYGLOCAL = {
  id: 'payglocal' as Gateway,
  title: 'International card (PayGlocal)',
  note: 'For cards issued outside India. Opens a secure payment page.',
};

/** True for a number with a non-Indian country code. Bare 10-digit numbers are Indian. */
export function isInternationalPhone(phone: string | null | undefined): boolean {
  const raw = (phone || '').trim();
  return raw.startsWith('+') && !raw.startsWith('+91');
}

export default function GatewayPicker({
  value,
  onChange,
  disabled,
  international,
}: {
  /** Client is outside India: PayGlocal is listed first. Otherwise it sits behind a small link. */
  international: boolean;
  value: Gateway;
  onChange: (gateway: Gateway) => void;
  disabled?: boolean;
}) {
  if (!international && value === 'cashfree') {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={() => onChange('payglocal')}
        className="text-sm text-brand-blue hover:underline disabled:opacity-50"
      >
        Paying with a card issued outside India?
      </button>
    );
  }

  return (
    <fieldset disabled={disabled} className="space-y-2">
      <legend className="text-white font-semibold text-sm mb-2">Payment method</legend>
      {(international ? [PAYGLOCAL, CASHFREE] : [CASHFREE, PAYGLOCAL]).map((o) => {
        const active = o.id === value;
        return (
          <label
            key={o.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-brand-blue ${
              active ? 'border-brand-blue bg-brand-blue/10' : 'border-white/10 bg-white/[0.02] hover:border-white/20'
            }`}
          >
            <input
              type="radio"
              name="payment-gateway"
              value={o.id}
              checked={active}
              onChange={() => onChange(o.id)}
              className="sr-only"
            />
            <span
              aria-hidden
              className={`w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0 ${
                active ? 'border-brand-blue bg-brand-blue' : 'border-white/30'
              }`}
            >
              {active && <Check size={11} className="text-white" />}
            </span>
            <span>
              <span className="block text-sm font-medium text-white">{o.title}</span>
              <span className="block text-xs text-gray-400">{o.note}</span>
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
