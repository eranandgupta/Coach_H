import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnnouncementBar from '@/components/AnnouncementBar';
import ConsultationForm from '@/components/ConsultationForm';
import { FX_AS_OF } from '@/lib/countries';
import { formatINR, type SaleDefinition } from '@/lib/pricing';
import { OFFER_UPDATED, OFFER_URL, abroadRows, liveSale, offerRows, saleName, type OfferRow } from '@/lib/ptOffer';

// The running sale changes by date (Anniversary Fest → standing live 1:1 offer): re-render hourly.
export const revalidate = 3600;

const title = 'Online Personal Training Offer: Live 1:1 Sale Prices';

function summary(sale: SaleDefinition | null, rows: OfferRow[]) {
  const maxPct = Math.max(...rows.map((r) => r.pct));
  const solo36 = rows.find((r) => !r.row.couple && r.row.sessions === 36)!;
  const until = sale?.endDate ? ` until ${sale.endDate}` : '';
  return { maxPct, solo36, until };
}

function faqs(sale: SaleDefinition | null, rows: OfferRow[]) {
  const { maxPct, solo36, until } = summary(sale, rows);
  const couple72 = rows.find((r) => r.row.couple && r.row.sessions === 72)!;
  const list: { question: string; answer: string }[] = [];
  if (sale) {
    list.push({
      question: 'Is there a discount on online personal training right now?',
      answer: `Yes. ${saleName(sale)} is on${until}: live 1-on-1 packages with Coach Himanshu are up to ${maxPct}% off. The 36-session package is ${formatINR(solo36.now)} instead of ${formatINR(solo36.regular)}, about ${formatINR(solo36.perSession)} a session.`,
    });
    list.push({
      question: 'When does the offer end?',
      answer: sale.endDate
        ? `${saleName(sale)} prices apply until ${sale.endDate} (India date). The prices on this page update automatically when it ends.`
        : 'No end date has been announced. The prices on this page update automatically if the offer changes.',
    });
  } else {
    list.push({
      question: 'Is there a discount on online personal training right now?',
      answer: `Not at the moment. Live 1-on-1 packages are at regular prices, from ${formatINR(rows.find((r) => !r.row.couple && r.row.sessions === 12)!.regular)} for 12 sessions. This page shows the next offer as soon as it starts.`,
    });
  }
  list.push({
    question: 'Are couple packages included in the offer?',
    answer: sale
      ? `Yes. For example, 72 live sessions for two are ${formatINR(couple72.now)} instead of ${formatINR(couple72.regular)}, about ${formatINR(Math.round(couple72.perSession / 2))} per person per session.`
      : `Couple packages are at regular prices right now: 72 live sessions for two cost ${formatINR(couple72.regular)}.`,
  });
  if (sale?.noCoupons) {
    list.push({
      question: 'Can I use a promo code with the offer?',
      answer: `Usually not. A promo code comes off ${saleName(sale)} prices only if Coach Himanshu gave you one that works during sales.`,
    });
  }
  if (sale?.loyalty) {
    list.push({
      question: 'I have trained with Coach Himanshu before. Is there anything extra?',
      answer: `Yes. Clients who bought a plan before ${new Date(`${sale.loyalty.boughtBefore}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })} get loyalty prices on some upgrades and renewals, including moving up to a 36- or 72-session live package. Log in to see your price.`,
    });
  }
  list.push({
    question: 'Does the offer apply if I live outside India?',
    answer: 'Yes. Everyone pays the same rupee price by card, including international cards, and sessions are booked in your own time zone.',
  });
  return list;
}

export function generateMetadata(): Metadata {
  const sale = liveSale();
  const rows = offerRows(sale);
  const { maxPct, solo36, until } = summary(sale, rows);
  const description = sale
    ? `${saleName(sale)}${until}: live 1-on-1 online personal training up to ${maxPct}% off. 36 sessions for ${formatINR(solo36.now)} (was ${formatINR(solo36.regular)}), solo and couple packages, worldwide.`
    : `Live 1-on-1 online personal training prices with Coach Himanshu: 36 sessions for ${formatINR(solo36.regular)}. Check here for the next offer.`;
  return {
    title,
    description,
    keywords: [
      'online personal training offer',
      'personal trainer discount',
      'personal training sale',
      'online personal trainer deal',
      'new year personal training offer',
      'live 1:1 training discount',
      'personal training packages discount',
    ],
    openGraph: { title: `${title} | Coach Himanshu`, description, url: OFFER_URL, type: 'website', images: ['/opengraph-image'] },
    twitter: { card: 'summary_large_image', title: `${title} | Coach Himanshu`, description },
    alternates: { canonical: OFFER_URL },
  };
}

const WHATSAPP = `https://wa.me/917303484648?text=${encodeURIComponent('Hi Coach Himanshu! I want to know about the live 1:1 training offer.')}`;
const th = 'py-3 px-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-400';
const td = 'py-3 px-4 text-sm text-gray-200';

function OfferTable({ rows, sale, caption }: { rows: OfferRow[]; sale: SaleDefinition | null; caption: string }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-white/[0.08]">
      <table className="w-full min-w-[680px]">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-white/[0.03]">
          <tr>
            <th className={th}>Sessions</th>
            <th className={th}>Over</th>
            <th className={`${th} text-right`}>{sale ? 'Offer price' : 'Price'}</th>
            {sale && <th className={`${th} text-right`}>You save</th>}
            <th className={`${th} text-right`}>Per session</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.row.key} className="border-t border-white/[0.06]">
              <td className={`${td} font-medium text-white`}>{r.row.sessions} live sessions</td>
              <td className={td}>{r.row.durationLabel} · {r.row.perWeek} a week</td>
              <td className={`${td} text-right whitespace-nowrap`}>
                {r.save > 0 && <span className="text-gray-500 line-through mr-2">{formatINR(r.regular)}</span>}
                <span className={r.save > 0 ? 'text-brand-gold font-semibold' : ''}>{formatINR(r.now)}</span>
              </td>
              {sale && <td className={`${td} text-right whitespace-nowrap`}>{r.save > 0 ? `${formatINR(r.save)} (${r.pct}%)` : '—'}</td>}
              <td className={`${td} text-right whitespace-nowrap`}>{formatINR(r.perSession)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function PersonalTrainingOfferPage() {
  const sale = liveSale();
  const rows = offerRows(sale);
  const solo = rows.filter((r) => !r.row.couple);
  const couple = rows.filter((r) => r.row.couple);
  const abroad = abroadRows(rows);
  const list = faqs(sale, rows);
  const { maxPct, solo36, until } = summary(sale, rows);

  const lede = sale
    ? `${saleName(sale)} is on${until}. Live 1-on-1 online personal training with Coach Himanshu, a NASM-certified coach, is up to ${maxPct}% off: 36 sessions for ${formatINR(solo36.now)} instead of ${formatINR(solo36.regular)}, about ${formatINR(solo36.perSession)} a 60-minute session, with a personalised diet plan and WhatsApp support. Solo and couple packages, anywhere in the world.`
    : `No live 1:1 offer is running right now. Live 1-on-1 online personal training with Coach Himanshu is ${formatINR(solo36.regular)} for 36 sessions, about ${formatINR(solo36.perSession)} a session. This page shows the next offer as soon as it starts.`;

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'Live 1:1 Online Personal Training',
      serviceType: 'Online Personal Training',
      url: OFFER_URL,
      areaServed: { '@type': 'Place', name: 'Worldwide' },
      provider: { '@type': 'Person', '@id': 'https://coachhimanshu.com/#coach', name: 'Coach Himanshu', url: 'https://coachhimanshu.com/about' },
      offers: rows.map((r) => ({
        '@type': 'Offer',
        name: `${r.row.couple ? 'Couple · ' : ''}${r.row.sessions} live 1:1 sessions (${r.row.durationLabel})`,
        price: r.now,
        priceCurrency: 'INR',
        ...(sale?.endsOn && r.save > 0 ? { priceValidUntil: sale.endsOn } : {}),
        url: 'https://coachhimanshu.com/online-personal-trainer',
        availability: 'https://schema.org/InStock',
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      url: OFFER_URL,
      dateModified: OFFER_UPDATED,
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#offer-answer'] },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: list.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://coachhimanshu.com' },
        { '@type': 'ListItem', position: 2, name: 'Online Personal Trainer', item: 'https://coachhimanshu.com/online-personal-trainer' },
        { '@type': 'ListItem', position: 3, name: 'Offer', item: OFFER_URL },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-brand-navy">
      {schema.map((s, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }} />
      ))}
      <AnnouncementBar />
      <Navbar />

      <section className="relative pt-28 pb-14 md:pt-36 md:pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-brand-blue/10 via-transparent to-transparent" />
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <nav className="flex flex-wrap justify-center items-center gap-2 text-sm text-gray-400 mb-8">
            <Link href="/" className="hover:text-brand-blue transition-colors">Home</Link>
            <span>/</span>
            <Link href="/online-personal-trainer" className="hover:text-brand-blue transition-colors">Online Personal Trainer</Link>
            <span>/</span>
            <span className="text-brand-gold">Offer</span>
          </nav>
          {sale && <p className="text-sm font-semibold tracking-wide text-brand-gold mb-4">{saleName(sale)}{sale.endDate ? ` · until ${sale.endDate}` : ''}</p>}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
            {sale ? (
              <>Live 1:1 personal training,{' '}<span className="bg-gradient-to-r from-brand-blue to-brand-gold bg-clip-text text-transparent">up to {maxPct}% off</span></>
            ) : (
              <>Live 1:1 personal training{' '}<span className="bg-gradient-to-r from-brand-blue to-brand-gold bg-clip-text text-transparent">prices</span></>
            )}
          </h1>
          <p id="offer-answer" className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto mb-8 leading-relaxed">{lede}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="#enquiry" className="inline-flex items-center justify-center px-8 py-4 bg-brand-blue hover:bg-brand-blue-dark text-white font-semibold rounded-xl transition-all duration-300 text-lg shadow-lg shadow-brand-blue/25">
              Get a Free Consultation
            </a>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center px-8 py-4 border border-white/20 hover:border-brand-gold text-white font-semibold rounded-xl transition-all duration-300 text-lg hover:bg-white/5">
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20 border-y border-white/[0.06]" style={{ background: 'linear-gradient(180deg, rgba(201,166,70,0.03) 0%, rgb(var(--c-navy) / 1) 100%)' }}>
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-3">Solo packages</h2>
          <p className="text-gray-400 text-center mb-8">60-minute live video sessions, diet plan and WhatsApp support included.</p>
          <OfferTable rows={solo} sale={sale} caption="Live 1:1 solo packages: offer prices" />
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mt-14 mb-3">Couple packages</h2>
          <p className="text-gray-400 text-center mb-8">Prices for two people sharing one session. <Link href="/couples-personal-trainer" className="text-brand-blue hover:text-brand-gold underline">How couple training works</Link></p>
          <OfferTable rows={couple} sale={sale} caption="Live 1:1 couple packages: offer prices" />
          {sale?.noCoupons && <p className="text-center text-sm text-gray-500 mt-6">Only promo codes marked by Coach Himanshu as working during sales can be added to these prices.</p>}
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-3">36 sessions, in your currency</h2>
          <p className="text-gray-400 text-center mb-8">Approximate at {FX_AS_OF} rates. Charged in rupees by international card.</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {abroad.map((a) => (
              <Link key={a.country.slug} href={`/online-fitness-coach/${a.country.slug}`} className="p-5 rounded-2xl border border-white/[0.06] bg-white/[0.02] hover:border-brand-gold transition-colors">
                <p className="text-sm text-gray-400 mb-1">{a.country.country}</p>
                <p className="text-xl font-semibold text-white">
                  {a.regular !== a.now && <span className="text-sm text-gray-500 line-through mr-2">{a.regular}</span>}
                  {a.now}
                </p>
                <p className="text-xs text-gray-500">about {a.perSession} a session</p>
              </Link>
            ))}
          </div>
          <p className="text-center text-sm text-gray-500 mt-6">
            Every country: <Link href="/online-personal-trainer-cost" className="text-brand-blue hover:text-brand-gold underline">price per session in 20 currencies</Link>
          </p>
        </div>
      </section>

      <section className="py-14 md:py-20 border-t border-white/[0.06]">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-10">Questions about the offer</h2>
          <div className="space-y-4">
            {list.map((f) => (
              <div key={f.question} className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
                <h3 className="text-lg font-semibold text-white mb-3">{f.question}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{f.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="enquiry" className="py-14 md:py-20 border-t border-white/[0.06]" style={{ background: 'linear-gradient(180deg, rgba(23,95,255,0.06) 0%, rgb(var(--c-navy) / 1) 100%)' }}>
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ask before you buy</h2>
          <p className="text-gray-300 mb-8">Free consultation: your goal, schedule and the right package. No payment needed.</p>
          <ConsultationForm source="Live 1:1 offer page" dialCode="+" whatsappHref={WHATSAPP} />
          <div className="mt-12 text-left">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Keep reading</h3>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link href="/online-personal-trainer" className="text-brand-blue hover:text-brand-gold">Live 1:1 personal training</Link>
              <Link href="/personal-training-sessions-per-week" className="text-brand-blue hover:text-brand-gold">3 or 6 sessions a week?</Link>
              <Link href="/online-personal-trainer-time-zones" className="text-brand-blue hover:text-brand-gold">Session times in your city</Link>
              <Link href="/online-vs-in-person-personal-trainer" className="text-brand-blue hover:text-brand-gold">Online vs in-person trainer</Link>
              <Link href="/online-personal-training-first-session" className="text-brand-blue hover:text-brand-gold">What to expect in your first session</Link>
              <Link href="/new-year-personal-trainer" className="text-brand-blue hover:text-brand-gold">New Year 1:1 training</Link>
              <Link href="/couples-personal-trainer" className="text-brand-blue hover:text-brand-gold">Couples trainer</Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
