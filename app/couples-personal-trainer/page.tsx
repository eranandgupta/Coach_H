import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnnouncementBar from '@/components/AnnouncementBar';
import ConsultationForm from '@/components/ConsultationForm';
import { FX_AS_OF } from '@/lib/countries';
import { formatINR } from '@/lib/pricing';
import { OFFER_STARTS_LABEL, offerActiveIST } from '@/lib/newYearPT';
import {
  COUPLE_UPDATED,
  COUPLE_URL,
  HOW_IT_WORKS,
  WHY_TOGETHER,
  coupleAbroad,
  coupleFaqs,
  coupleRows,
} from '@/lib/coupleTrainer';

// Prices follow the live 1:1 offer, which switches itself on by date: re-render hourly.
export const revalidate = 3600;

const title = 'Couples Personal Trainer Online: Live 1:1 Training for Two';

export function generateMetadata(): Metadata {
  const rows = coupleRows(offerActiveIST());
  const small = rows.reduce((a, b) => (a.couple.sessions < b.couple.sessions ? a : b));
  const large = rows.reduce((a, b) => (a.couple.sessions > b.couple.sessions ? a : b));
  const description = `Train together with a live online personal trainer: one video session for both of you, each with your own diet plan. ${small.couple.sessions} sessions for two from ${formatINR(small.price)}, about ${formatINR(large.perPerson)} per person per session. Worldwide.`;
  return {
    title,
    description,
    keywords: [
      'couples personal trainer online',
      'couple personal training',
      'personal trainer for couples',
      'couple workout trainer',
      'train with partner online',
      'partner personal training price',
      'husband wife fitness coach online',
      'online couple fitness program',
    ],
    openGraph: { title: `${title} | Coach Himanshu`, description, url: COUPLE_URL, type: 'website', images: ['/opengraph-image'] },
    twitter: { card: 'summary_large_image', title: `${title} | Coach Himanshu`, description },
    alternates: { canonical: COUPLE_URL },
  };
}

const WHATSAPP = `https://wa.me/917303484648?text=${encodeURIComponent('Hi Coach Himanshu! My partner and I want live 1:1 couple training.')}`;

const th = 'py-3 px-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-400';
const td = 'py-3 px-4 text-sm text-gray-200';

export default function CouplesPersonalTrainerPage() {
  const active = offerActiveIST();
  const rows = coupleRows(active);
  const abroad = coupleAbroad(active);
  const faqs = coupleFaqs(active);
  const small = rows.reduce((a, b) => (a.couple.sessions < b.couple.sessions ? a : b));
  const large = rows.reduce((a, b) => (a.couple.sessions > b.couple.sessions ? a : b));
  const lowPct = Math.min(...rows.map((r) => r.savePct));
  const highPct = Math.max(...rows.map((r) => r.savePct));

  const lede = `Coach Himanshu, a NASM-certified coach, trains couples live on one video call: you share a 60-minute session, the coach corrects each of you, and each partner gets their own diet plan. ${small.couple.sessions} sessions for two cost ${formatINR(small.price)}, down to about ${formatINR(large.perPerson)} per person per session, ${lowPct}–${highPct}% less than two separate live packages. At home or in a gym, anywhere in the world.`;

  const offerLine = active
    ? 'The live 1:1 offer is on now: every price below already includes it.'
    : small.couple.offerPrice && OFFER_STARTS_LABEL
      ? `Prices drop on ${OFFER_STARTS_LABEL}, when the live 1:1 offer starts.`
      : null;

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'Live 1:1 Couple Personal Training (Online)',
      serviceType: 'Online Personal Training',
      url: COUPLE_URL,
      description: 'Live online personal training for two people in one shared 60-minute video session, with form correction for each partner and a separate diet plan for each.',
      areaServed: { '@type': 'Place', name: 'Worldwide' },
      availableLanguage: ['English', 'Hindi'],
      provider: { '@type': 'Person', '@id': 'https://coachhimanshu.com/#coach', name: 'Coach Himanshu', url: 'https://coachhimanshu.com/about' },
      offers: rows.map((r) => ({
        '@type': 'Offer',
        name: `${r.couple.sessions} live couple sessions (${r.couple.durationLabel})`,
        price: r.price,
        priceCurrency: 'INR',
        url: 'https://coachhimanshu.com/online-personal-trainer',
        availability: 'https://schema.org/InStock',
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      url: COUPLE_URL,
      dateModified: COUPLE_UPDATED,
      author: { '@id': 'https://coachhimanshu.com/#coach' },
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#couple-answer'] },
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
        { '@type': 'ListItem', position: 3, name: 'Couples', item: COUPLE_URL },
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
            <span className="text-brand-gold">Couples</span>
          </nav>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
            A personal trainer{' '}
            <span className="bg-gradient-to-r from-brand-blue to-brand-gold bg-clip-text text-transparent">for the two of you</span>
          </h1>
          <p id="couple-answer" className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto mb-6 leading-relaxed">{lede}</p>
          {offerLine && <p className="text-sm text-brand-gold mb-8">{offerLine}</p>}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
            <a href="#enquiry" className="inline-flex items-center justify-center px-8 py-4 bg-brand-blue hover:bg-brand-blue-dark text-white font-semibold rounded-xl transition-all duration-300 text-lg shadow-lg shadow-brand-blue/25">
              Get a Free Consultation
            </a>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center px-8 py-4 border border-white/20 hover:border-brand-gold text-white font-semibold rounded-xl transition-all duration-300 text-lg hover:bg-white/5">
              Chat on WhatsApp
            </a>
          </div>
          <p className="text-sm text-gray-500">One shared 60-minute session · Two diet plans · Home or gym · Worldwide</p>
        </div>
      </section>

      {/* How it works */}
      <section className="py-14 md:py-20 border-y border-white/[0.06]" style={{ background: 'linear-gradient(180deg, rgba(201,166,70,0.03) 0%, rgb(var(--c-navy) / 1) 100%)' }}>
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-10">How a couple session works</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {HOW_IT_WORKS.map((w) => (
              <div key={w.title} className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
                <h3 className="text-lg font-semibold text-white mb-2">{w.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{w.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Packages */}
      <section className="py-14 md:py-20">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-3">Couple packages and what you save</h2>
          <p className="text-gray-400 text-center mb-8">Prices are for two people. &quot;Two solo&quot; is what two separate live 1:1 packages would cost.</p>
          <div className="overflow-x-auto rounded-2xl border border-white/[0.08]">
            <table className="w-full min-w-[760px]">
              <caption className="sr-only">Live 1:1 couple training packages compared with two solo packages</caption>
              <thead className="bg-white/[0.03]">
                <tr>
                  <th className={th}>Sessions</th>
                  <th className={th}>Over</th>
                  <th className={`${th} text-right`}>For two</th>
                  <th className={`${th} text-right`}>Per person / session</th>
                  <th className={`${th} text-right`}>Two solo</th>
                  <th className={`${th} text-right`}>You save</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.couple.key} className="border-t border-white/[0.06]">
                    <td className={`${td} font-medium text-white`}>{r.couple.sessions} live sessions</td>
                    <td className={td}>{r.couple.durationLabel} · {r.couple.perWeek} a week</td>
                    <td className={`${td} text-right whitespace-nowrap`}>{formatINR(r.price)}</td>
                    <td className={`${td} text-right whitespace-nowrap`}>{formatINR(r.perPerson)}</td>
                    <td className={`${td} text-right whitespace-nowrap text-gray-500 line-through`}>{formatINR(r.twoSolo)}</td>
                    <td className={`${td} text-right whitespace-nowrap text-brand-gold`}>{formatINR(r.save)} ({r.savePct}%)</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-center text-sm text-gray-500 mt-6">
            Solo prices: <Link href="/online-personal-trainer" className="text-brand-blue hover:text-brand-gold underline">live 1:1 personal training</Link> ·{' '}
            <Link href="/personal-trainer-cost-india" className="text-brand-blue hover:text-brand-gold underline">every plan compared</Link>
          </p>
        </div>
      </section>

      {/* Why together */}
      <section className="py-14 md:py-20 border-y border-white/[0.06]">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-8">Why train together</h2>
          <ul className="space-y-3 text-gray-300">
            {WHY_TOGETHER.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="text-brand-blue flex-shrink-0">&#10003;</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="text-center text-sm text-gray-500 mt-8">
            Getting married? See the <Link href="/wedding-fitness-plan/couple" className="text-brand-blue hover:text-brand-gold underline">couple wedding fitness plan</Link>.
          </p>
        </div>
      </section>

      {/* Abroad */}
      <section className="py-14 md:py-20">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-3">Couples living abroad</h2>
          <p className="text-gray-400 text-center mb-8">
            Approximate at {FX_AS_OF} rates. Charged in rupees by international card; sessions booked in your time zone.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {abroad.map((a) => (
              <Link key={a.country.slug} href={`/online-fitness-coach/${a.country.slug}`} className="p-5 rounded-2xl border border-white/[0.06] bg-white/[0.02] hover:border-brand-gold transition-colors">
                <p className="text-sm text-gray-400 mb-1">{a.country.country}</p>
                <p className="text-xl font-semibold text-white">{a.start}</p>
                <p className="text-xs text-gray-500">{a.startSessions} sessions for two · from {a.perPersonLow} per person</p>
              </Link>
            ))}
          </div>
          <p className="text-center text-sm text-gray-500 mt-6">
            Every currency: <Link href="/online-personal-trainer-cost" className="text-brand-blue hover:text-brand-gold underline">price per session in 20 countries</Link>
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-14 md:py-20 border-t border-white/[0.06]">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-10">Questions</h2>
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
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Start together with a free consultation</h2>
          <p className="text-gray-300 mb-8">Tell us both goals and when you can train. No payment needed.</p>
          <ConsultationForm source="Couples live 1:1 personal trainer" dialCode="+" whatsappHref={WHATSAPP} />
          <div className="mt-12 text-left">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Keep reading</h3>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link href="/online-personal-trainer" className="text-brand-blue hover:text-brand-gold">Live 1:1 personal training</Link>
              <Link href="/online-personal-training-first-session" className="text-brand-blue hover:text-brand-gold">What to expect in your first session</Link>
              <Link href="/new-year-personal-trainer" className="text-brand-blue hover:text-brand-gold">New Year 1:1 training</Link>
              <Link href="/vegetarian-personal-trainer" className="text-brand-blue hover:text-brand-gold">Vegetarian &amp; Jain trainer</Link>
              <Link href="/hindi-speaking-personal-trainer" className="text-brand-blue hover:text-brand-gold">Hindi-speaking trainer</Link>
              <Link href="/online-personal-trainer-cost" className="text-brand-blue hover:text-brand-gold">Cost worldwide</Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
