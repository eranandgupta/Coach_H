import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnnouncementBar from '@/components/AnnouncementBar';
import ConsultationForm from '@/components/ConsultationForm';
import { COUNTRIES, FX_AS_OF, localPrice } from '@/lib/countries';
import { formatINR } from '@/lib/pricing';
import { COUPLE, SOLO, offerActiveIST } from '@/lib/newYearPT';
import {
  COMPARE_CHECKLIST,
  COUPLE_LARGEST,
  INCLUDED,
  LARGEST,
  PTCOST_UPDATED,
  PTCOST_URL,
  SMALLEST,
  costFaqs,
  countryCostRows,
  pkgPerSession,
  pkgPrice,
} from '@/lib/ptCostWorld';

// Prices follow the live 1:1 offer, which switches itself on by date: re-render hourly.
export const revalidate = 3600;

const title = 'Online Personal Trainer Cost in the USA, UK, Canada, Australia & UAE';

export function generateMetadata(): Metadata {
  const active = offerActiveIST();
  const usa = COUNTRIES.find((c) => c.slug === 'usa')!;
  const uk = COUNTRIES.find((c) => c.slug === 'uk')!;
  const description = `How much a live 1-on-1 online personal trainer costs in ${COUNTRIES.length} countries: from about ${localPrice(pkgPerSession(LARGEST, active), usa)} a 60-minute session in the USA and ${localPrice(pkgPerSession(LARGEST, active), uk)} in the UK, diet plan and WhatsApp support included. Same price worldwide.`;
  return {
    title,
    description,
    keywords: [
      'online personal trainer cost',
      'how much does an online personal trainer cost',
      'online personal training prices',
      'personal trainer cost per session',
      'online personal trainer cost usa',
      'online personal trainer cost uk',
      'virtual personal trainer cost',
      'affordable online personal trainer',
    ],
    openGraph: { title: `${title} | Coach Himanshu`, description, url: PTCOST_URL, type: 'website', images: ['/opengraph-image'] },
    twitter: { card: 'summary_large_image', title: `${title} | Coach Himanshu`, description },
    alternates: { canonical: PTCOST_URL },
  };
}

const WHATSAPP = `https://wa.me/917303484648?text=${encodeURIComponent('Hi Coach Himanshu! I want to know the price of live 1:1 online training in my country.')}`;

const th = 'py-3 px-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-400';
const td = 'py-3 px-4 text-sm text-gray-200';

export default function OnlinePersonalTrainerCostPage() {
  const active = offerActiveIST();
  const rows = countryCostRows(active);
  const faqs = costFaqs(active);
  const usa = rows[0];
  const uk = rows[1];

  const lede = `Live 1-on-1 online personal training with Coach Himanshu, a NASM-certified coach, costs about ${usa.perSessionLow}–${usa.perSessionHigh} per 60-minute session in the USA and ${uk.perSessionLow}–${uk.perSessionHigh} in the UK. Packages start at ${formatINR(pkgPrice(SMALLEST, active))} for ${SMALLEST.sessions} sessions, the same price in every country, with a personalised diet plan and WhatsApp support included.`;

  const offerLine = active
    ? 'The live 1:1 offer is on now: every price below already includes it.'
    : null;

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'Live 1:1 Online Personal Training',
      serviceType: 'Online Personal Training',
      url: PTCOST_URL,
      description: 'Live 1-on-1 online personal training on video with real-time form correction, a personalised diet plan and WhatsApp support, for clients in any country.',
      areaServed: { '@type': 'Place', name: 'Worldwide' },
      availableLanguage: ['English', 'Hindi'],
      provider: { '@type': 'Person', '@id': 'https://coachhimanshu.com/#coach', name: 'Coach Himanshu', url: 'https://coachhimanshu.com/about' },
      offers: {
        '@type': 'AggregateOffer',
        priceCurrency: 'INR',
        lowPrice: pkgPrice(SMALLEST, active),
        highPrice: Math.max(...SOLO.map((r) => pkgPrice(r, active))),
        offerCount: SOLO.length,
        url: 'https://coachhimanshu.com/online-personal-trainer',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      url: PTCOST_URL,
      dateModified: PTCOST_UPDATED,
      author: { '@id': 'https://coachhimanshu.com/#coach' },
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#cost-answer'] },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://coachhimanshu.com' },
        { '@type': 'ListItem', position: 2, name: 'Online Personal Trainer', item: 'https://coachhimanshu.com/online-personal-trainer' },
        { '@type': 'ListItem', position: 3, name: 'Cost Worldwide', item: PTCOST_URL },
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

      {/* Hero */}
      <section className="relative pt-28 pb-14 md:pt-36 md:pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-brand-blue/10 via-transparent to-transparent" />
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <nav className="flex flex-wrap justify-center items-center gap-2 text-sm text-gray-400 mb-8">
            <Link href="/" className="hover:text-brand-blue transition-colors">Home</Link>
            <span>/</span>
            <Link href="/online-personal-trainer" className="hover:text-brand-blue transition-colors">Online Personal Trainer</Link>
            <span>/</span>
            <span className="text-brand-gold">Cost Worldwide</span>
          </nav>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
            How much does an{' '}
            <span className="bg-gradient-to-r from-brand-blue to-brand-gold bg-clip-text text-transparent">online personal trainer</span> cost?
          </h1>
          <p id="cost-answer" className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto mb-6 leading-relaxed">{lede}</p>
          {offerLine && <p className="text-sm text-brand-gold mb-8">{offerLine}</p>}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
            <a href="#prices" className="inline-flex items-center justify-center px-8 py-4 bg-brand-blue hover:bg-brand-blue-dark text-white font-semibold rounded-xl transition-all duration-300 text-lg shadow-lg shadow-brand-blue/25">
              Find your country
            </a>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center px-8 py-4 border border-white/20 hover:border-brand-gold text-white font-semibold rounded-xl transition-all duration-300 text-lg hover:bg-white/5">
              Chat on WhatsApp
            </a>
          </div>
          <p className="text-sm text-gray-500">60-minute live sessions · Diet plan included · Same price in every country</p>
        </div>
      </section>

      {/* Country table */}
      <section id="prices" className="py-14 md:py-20 border-y border-white/[0.06]" style={{ background: 'linear-gradient(180deg, rgba(23,95,255,0.03) 0%, rgb(var(--c-navy) / 1) 100%)' }}>
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-3">Price per session in {rows.length} countries</h2>
          <p className="text-gray-400 text-center mb-8 max-w-3xl mx-auto">
            Approximate local prices at {FX_AS_OF} exchange rates. You pay in rupees by international card, so the exact amount
            depends on your bank&apos;s rate. The more sessions you book, the lower the price per session.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-white/[0.08]">
            <table className="w-full min-w-[720px]">
              <caption className="sr-only">Live 1:1 online personal training price per session by country</caption>
              <thead className="bg-white/[0.03]">
                <tr>
                  <th className={th}>Country</th>
                  <th className={`${th} text-right`}>{SMALLEST.sessions} sessions</th>
                  <th className={`${th} text-right`}>Per session ({SMALLEST.sessions})</th>
                  <th className={`${th} text-right`}>Per session ({LARGEST.sessions})</th>
                  <th className={`${th} text-right`}>Couple, per person</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.country.slug} className="border-t border-white/[0.06]">
                    <td className={`${td} font-medium`}>
                      <Link href={`/online-fitness-coach/${r.country.slug}`} className="text-white hover:text-brand-gold">{r.country.country}</Link>
                    </td>
                    <td className={`${td} text-right whitespace-nowrap`}>{r.start}</td>
                    <td className={`${td} text-right whitespace-nowrap`}>{r.perSessionHigh}</td>
                    <td className={`${td} text-right whitespace-nowrap text-brand-gold`}>{r.perSessionLow}</td>
                    <td className={`${td} text-right whitespace-nowrap`}>{r.couplePerPerson}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-center text-sm text-gray-500 mt-4">
            Couple column: the {COUPLE_LARGEST.sessions}-session couple package, two people training together on one call (<Link href="/couples-personal-trainer" className="text-brand-blue hover:text-brand-gold underline">how couple training works</Link>).
            Living somewhere else? The price is the same: {formatINR(pkgPrice(SMALLEST, active))} for {SMALLEST.sessions} sessions.
          </p>
        </div>
      </section>

      {/* Packages in INR */}
      <section className="py-14 md:py-20">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-8">Every package, in rupees</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {[{ label: 'Solo', list: SOLO }, { label: 'Couple', list: COUPLE }].map((g) => (
              <div key={g.label} className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
                <h3 className="text-lg font-semibold text-white mb-4">{g.label}</h3>
                <ul className="space-y-3">
                  {g.list.map((r) => (
                    <li key={r.key} className="flex justify-between gap-4 text-sm">
                      <span className="text-gray-300">{r.sessions} sessions · {r.durationLabel}</span>
                      <span className="text-white whitespace-nowrap">
                        {formatINR(pkgPrice(r, active))} <span className="text-gray-500">({formatINR(pkgPerSession(r, active))}/session)</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Included */}
      <section className="py-14 md:py-20 border-y border-white/[0.06]">
        <div className="max-w-4xl mx-auto px-4 grid md:grid-cols-2 gap-10">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">What the price includes</h2>
            <ul className="space-y-3 text-gray-300">
              {INCLUDED.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="text-brand-blue flex-shrink-0">&#10003;</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">Comparing with a local quote</h2>
            <div className="space-y-4">
              {COMPARE_CHECKLIST.map((c) => (
                <div key={c.q}>
                  <h3 className="font-semibold text-white">{c.q}</h3>
                  <p className="text-sm text-gray-400 leading-relaxed">{c.why}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-14 md:py-20">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-10">Questions about cost</h2>
          <div className="space-y-4">
            {faqs.map((f) => (
              <div key={f.question} className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
                <h3 className="text-lg font-semibold text-white mb-3">{f.question}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{f.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enquiry */}
      <section id="enquiry" className="py-14 md:py-20 border-t border-white/[0.06]" style={{ background: 'linear-gradient(180deg, rgba(23,95,255,0.06) 0%, rgb(var(--c-navy) / 1) 100%)' }}>
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Get your price and a free consultation</h2>
          <p className="text-gray-300 mb-8">Tell us your country, goal and schedule. No payment needed.</p>
          <ConsultationForm source="Online personal trainer cost (worldwide)" dialCode="+" whatsappHref={WHATSAPP} />
          <div className="mt-12 text-left">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Keep reading</h3>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link href="/online-personal-trainer" className="text-brand-blue hover:text-brand-gold">Live 1:1 personal training</Link>
              <Link href="/online-vs-in-person-personal-trainer" className="text-brand-blue hover:text-brand-gold">Online vs in-person trainer</Link>
              <Link href="/personal-training-offer" className="text-brand-blue hover:text-brand-gold">Current live 1:1 offer</Link>
              <Link href="/online-personal-training-first-session" className="text-brand-blue hover:text-brand-gold">What to expect in your first session</Link>
              <Link href="/new-year-personal-trainer" className="text-brand-blue hover:text-brand-gold">New Year 1:1 training</Link>
              <Link href="/hindi-speaking-personal-trainer" className="text-brand-blue hover:text-brand-gold">Hindi-speaking trainer</Link>
              <Link href="/vegetarian-personal-trainer" className="text-brand-blue hover:text-brand-gold">Vegetarian trainer</Link>
              <Link href="/online-fitness-coach/prices" className="text-brand-blue hover:text-brand-gold">All plans in six currencies</Link>
              <Link href="/personal-trainer-cost-india" className="text-brand-blue hover:text-brand-gold">Personal trainer cost in India</Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
