import { PACKAGES, offerActiveIST } from '@/lib/newYearPT';
import { LOWEST_ELITE_PRICE, formatINR } from '@/lib/pricing';

// Live 1:1 prices with the running sale applied, for the statically built 1:1 pages. Pages that
// use these need `export const revalidate = 3600`, because a sale starts and ends by date.

/** What the cheapest live 1:1 package costs today, e.g. "₹10,199". */
export function eliteFromLabel(): string {
  const prices = offerActiveIST()
    ? PACKAGES.filter((p) => !p.couple).map((p) => p.offerPrice ?? p.price)
    : [LOWEST_ELITE_PRICE];
  return formatINR(Math.min(...prices));
}

/** Package price; when a sale is on, the regular price is struck through beside it. */
export default function ElitePrice({ price }: { price: number }) {
  const pkg = PACKAGES.find((p) => !p.couple && p.price === price);
  const offer = offerActiveIST() ? pkg?.offerPrice : null;
  const sessions = pkg?.sessions;
  const now = offer ?? price;
  return (
    <div className="mb-1">
      <div className="flex flex-wrap items-baseline gap-x-2">
        <span className="text-3xl font-black text-brand-gold">{formatINR(now)}</span>
        {offer ? <s className="text-base text-gray-500">{formatINR(price)}</s> : null}
      </div>
      {sessions ? <div className="text-sm text-gray-300">about {formatINR(now / sessions)} a session</div> : null}
    </div>
  );
}
