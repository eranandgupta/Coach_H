import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnnouncementBar from '@/components/AnnouncementBar';
import ConsultationForm from '@/components/ConsultationForm';
import { FX_AS_OF } from '@/lib/countries';
import { NORCROSS, OSCARSSON, YEAR } from '@/lib/newYearFitness';
import { formatINR } from '@/lib/pricing';
import {
  COUPLE,
  GIFT_POINTS,
  NYPT_URL,
  NYPT_UPDATED,
  QUARTER,
  QUARTER_PLAN,
  SOLO,
  nyptFaqs,
  offerActiveIST,
  quarterAbroad,
  type PackageRow,
} from '@/lib/newYearPT';

// The live 1:1 offer switches itself on by date; re-render hourly so the page follows it.
export const revalidate = 3600;

const title = `New Year ${YEAR} Personal Trainer: Live 1:1 Online Training`;
export function generateMetadata(): Metadata {
  const active = offerActiveIST();
  const price = active && QUARTER.offerPrice ? QUARTER.offerPrice : QUARTER.price;
  const description = `Start your ${YEAR} fitness resolution with a coach on the call: live 1-on-1 video sessions, 3 a week from January to March, personalised Indian diet plan. 36 sessions for ${formatINR(price)}. Gift sessions for Christmas.`;
  return {
    title,
    description,
    keywords: [
      `new year ${YEAR} personal trainer`,
      'personal trainer new year resolution',
      'new year personal training',
      'online personal trainer january',
      '12 week personal training program',
      'gift personal training sessions',
      'christmas gift personal training',
      'live online personal trainer',
    ],
    openGraph: { title: `${title} | Coach Himanshu`, description, url: NYPT_URL, type: 'website', images: ['/opengraph-image'] },
    twitter: { card: 'summary_large_image', title: `${title} | Coach Himanshu`, description },
    alternates: { canonical: NYPT_URL },
  };
}

const WHATSAPP = `https://wa.me/917303484648?text=${encodeURIComponent(`Hi Coach Himanshu! I want to start live 1:1 training for New Year ${YEAR}.`)}`;
const WHATSAPP_GIFT = `https://wa.me/917303484648?text=${encodeURIComponent('Hi Coach Himanshu! I want to gift live 1:1 training sessions to someone.')}`;

const th = 'py-3 px-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-400';
const td = 'py-3 px-4 text-sm text-gray-200';

function Price({ row, active, perSession }: { row: PackageRow; active: boolean; perSession?: boolean }) {
  const regular = perSession ? row.perSession : row.price;
  const offer = perSession ? row.offerPerSession : row.offerPrice;
  if (active && offer) {
    return (
      <span className="whitespace-nowrap">
        <span className="text-gray-500 line-through mr-2">{formatINR(regular)}</span>
        <span className="text-brand-gold font-semibold">{formatINR(offer)}</span>
      </span>
    );
  }
  return <span className="whitespace-nowrap">{formatINR(regular)}</span>;
}

function PackageTable({ rows, active, caption }: { rows: PackageRow[]; active: boolean; caption: string }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-white/[0.08]">
      <table className="w-full min-w-[640px]">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-white/[0.03]">
          <tr>
            <th className={th}>Sessions</th>
            <th className={th}>Over</th>
            <th className={th}>Per week</th>
            <th className={`${th} text-right`}>Price</th>
            <th className={`${th} text-right`}>Per session</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} className={`border-t border-white/[0.06] ${r === QUARTER ? 'bg-brand-blue/[0.06]' : ''}`}>
              <td className={`${td} font-medium text-white`}>
                {r.sessions} live sessions{r === QUARTER && <span className="ml-2 text-xs text-brand-gold">Jan–Mar block</span>}
              </td>
              <td className={td}>{r.durationLabel}</td>
              <td className={td}>{r.perWeek}</td>
              <td className={`${td} text-right`}><Price row={r} active={active} /></td>
              <td className={`${td} text-right`}><Price row={r} active={active} perSession /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function NewYearPersonalTrainerPage() {
  const active = offerActiveIST();
  const faqs = nyptFaqs(active);
  const abroad = quarterAbroad(active);
  const qPrice = active && QUARTER.offerPrice ? QUARTER.offerPrice : QUARTER.price;
  const qPer = active && QUARTER.offerPerSession ? QUARTER.offerPerSession : QUARTER.perSession;

  const lede = `Coach Himanshu, a NASM-certified coach, trains clients live on video, one-on-one, with every rep watched and corrected. For a New Year ${YEAR} resolution the simplest plan is three 60-minute sessions a week from January to March: the 36-session package, ${formatINR(qPrice)} (about ${formatINR(qPer)} a session), with a personalised Indian diet plan and WhatsApp support. Train at home or in a gym, anywhere in the world.`;

  const offerLine = active
    ? 'The live 1:1 offer is on now: prices below already include it.'
    : null;

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: `New Year ${YEAR} Live 1:1 Personal Training`,
      serviceType: 'Online Personal Training',
      url: NYPT_URL,
      description: `Live 1-on-1 online personal training for New Year ${YEAR} resolutions: 60-minute video sessions with real-time form correction and a personalised Indian diet plan, worldwide.`,
      areaServed: { '@type': 'Place', name: 'Worldwide' },
      availableLanguage: ['English', 'Hindi'],
      provider: { '@type': 'Person', '@id': 'https://coachhimanshu.com/#coach', name: 'Coach Himanshu', url: 'https://coachhimanshu.com/about' },
      offers: SOLO.map((r) => ({
        '@type': 'Offer',
        name: `${r.sessions} live 1:1 sessions (${r.durationLabel})`,
        price: active && r.offerPrice ? r.offerPrice : r.price,
        priceCurrency: 'INR',
        url: 'https://coachhimanshu.com/online-personal-trainer',
        availability: 'https://schema.org/InStock',
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      url: NYPT_URL,
      dateModified: NYPT_UPDATED,
      author: { '@id': 'https://coachhimanshu.com/#coach' },
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#nypt-answer'] },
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
        { '@type': 'ListItem', position: 2, name: 'New Year Fitness Plan', item: 'https://coachhimanshu.com/new-year-fitness-plan' },
        { '@type': 'ListItem', position: 3, name: 'New Year Personal Trainer', item: NYPT_URL },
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
            <Link href="/new-year-fitness-plan" className="hover:text-brand-blue transition-colors">New Year Fitness Plan</Link>
            <span>/</span>
            <span className="text-brand-gold">Personal Trainer</span>
          </nav>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
            New Year {YEAR}, with a{' '}
            <span className="bg-gradient-to-r from-brand-blue to-brand-gold bg-clip-text text-transparent">personal trainer on the call</span>
          </h1>
          <p id="nypt-answer" className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto mb-6 leading-relaxed">{lede}</p>
          {offerLine && <p className="text-sm text-brand-gold mb-8">{offerLine}</p>}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
            <a href="#enquiry" className="inline-flex items-center justify-center px-8 py-4 bg-brand-blue hover:bg-brand-blue-dark text-white font-semibold rounded-xl transition-all duration-300 text-lg shadow-lg shadow-brand-blue/25">
              Get a Free Consultation
            </a>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center px-8 py-4 border border-white/20 hover:border-brand-gold text-white font-semibold rounded-xl transition-all duration-300 text-lg hover:bg-white/5">
              Chat on WhatsApp
            </a>
          </div>
          <p className="text-sm text-gray-500">60-minute live sessions · Indian diet plan · Home or gym · Worldwide</p>
        </div>
      </section>

      {/* Why a coach */}
      <section className="py-14 md:py-20 border-y border-white/[0.06]" style={{ background: 'linear-gradient(180deg, rgba(201,166,70,0.03) 0%, rgb(var(--c-navy) / 1) 100%)' }}>
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-6">Resolutions work better than you think, with structure</h2>
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
              <p className="text-3xl font-bold text-brand-gold mb-2">{NORCROSS.resolverSuccess}% vs {NORCROSS.nonResolverSuccess}%</p>
              <p className="text-gray-400 text-sm leading-relaxed">
                People who made a resolution and were still succeeding at six months, against people who wanted to change but
                made no resolution ({NORCROSS.resolvers} vs {NORCROSS.nonResolvers} people).{' '}
                <a href={NORCROSS.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">{NORCROSS.cite}</a>
              </p>
            </div>
            <div className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
              <p className="text-3xl font-bold text-brand-gold mb-2">{OSCARSSON.approach}% vs {OSCARSSON.avoidance}%</p>
              <p className="text-gray-400 text-sm leading-relaxed">
                Success after a year for &quot;do this&quot; goals against &quot;stop that&quot; goals ({OSCARSSON.n.toLocaleString('en-IN')} people).{' '}
                <a href={OSCARSSON.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">{OSCARSSON.cite}</a>
              </p>
            </div>
          </div>
          <p className="text-gray-300 leading-relaxed text-center max-w-3xl mx-auto">
            A live coach turns &quot;get fit this year&quot; into a &quot;do this&quot; goal with a date: three fixed sessions a week,
            someone expecting you, and a plan that changes when progress stalls.
          </p>
        </div>
      </section>

      {/* 12 weeks */}
      <section className="py-14 md:py-20">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-3">January to March: 36 live sessions, week by week</h2>
          <p className="text-gray-400 text-center mb-8">Three 60-minute sessions a week for 12 weeks, the {QUARTER.sessions}-session package.</p>
          <div className="space-y-4">
            {QUARTER_PLAN.map((p) => (
              <div key={p.weeks} className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                  <h3 className="text-lg font-semibold text-white">{p.weeks}</h3>
                  <span className="text-sm text-brand-gold">{p.sessions}</span>
                </div>
                <p className="text-gray-400 text-sm leading-relaxed">{p.focus}</p>
              </div>
            ))}
          </div>
          <p className="text-center text-sm text-gray-500 mt-6">
            Prefer to train on your own with a plan? See the free <Link href="/new-year-fitness-plan" className="text-brand-blue hover:text-brand-gold underline">New Year fitness plan</Link>.
          </p>
        </div>
      </section>

      {/* Packages */}
      <section className="py-14 md:py-20 border-y border-white/[0.06]" style={{ background: 'linear-gradient(180deg, rgba(23,95,255,0.03) 0%, rgb(var(--c-navy) / 1) 100%)' }}>
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-3">Live 1:1 packages</h2>
          <p className="text-gray-400 text-center mb-8">{offerLine ?? 'Every package includes a personalised Indian diet plan and WhatsApp support.'}</p>
          <PackageTable rows={SOLO} active={active} caption="Live 1:1 personal training packages and prices" />
          <h3 className="text-lg font-semibold text-white mt-10 mb-4 text-center">Training together? <Link href="/couples-personal-trainer" className="text-brand-blue hover:text-brand-gold underline">Couple packages</Link></h3>
          <PackageTable rows={COUPLE} active={active} caption="Live 1:1 couple training packages and prices" />
          <p className="text-center text-sm text-gray-500 mt-6">
            Full details: <Link href="/online-personal-trainer" className="text-brand-blue hover:text-brand-gold underline">live 1:1 personal training</Link> ·{' '}
            <Link href="/plans" className="text-brand-blue hover:text-brand-gold underline">all plans</Link>
          </p>
        </div>
      </section>

      {/* Gift */}
      <section id="gift" className="scroll-mt-20 py-14 md:py-20">
        <div className="max-w-4xl mx-auto px-4 grid md:grid-cols-5 gap-8 items-center">
          <div className="md:col-span-3">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">Gift live training this Christmas</h2>
            <p className="text-gray-300 leading-relaxed mb-6">
              For a partner, a parent in India or a friend abroad who keeps saying &quot;this year&quot;. Message on WhatsApp with
              who it is for; the package is set up in their name and they agree their own schedule with the coach.
            </p>
            <a href={WHATSAPP_GIFT} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center px-6 py-3 bg-brand-blue hover:bg-brand-blue-dark text-white font-semibold rounded-xl transition-all">
              Ask about gifting sessions
            </a>
          </div>
          <ul className="md:col-span-2 space-y-3 text-gray-300 text-sm">
            {GIFT_POINTS.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="text-brand-blue flex-shrink-0">&#10003;</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Abroad */}
      <section className="py-14 md:py-20 border-y border-white/[0.06]">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-3">Starting from abroad</h2>
          <p className="text-gray-400 text-center mb-8">
            The {QUARTER.sessions}-session January–March package in local money, approximate at {FX_AS_OF} rates. Charged in
            rupees by international card; sessions booked in your time zone.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {abroad.map((a) => (
              <Link key={a.country.slug} href={`/online-fitness-coach/${a.country.slug}`} className="p-5 rounded-2xl border border-white/[0.06] bg-white/[0.02] hover:border-brand-gold transition-colors">
                <p className="text-sm text-gray-400 mb-1">{a.country.country}</p>
                <p className="text-xl font-semibold text-white">{a.total}</p>
                <p className="text-xs text-gray-500">about {a.perSession} a session</p>
              </Link>
            ))}
          </div>
          <p className="text-center text-sm text-gray-500 mt-6">
            Every currency: <Link href="/online-fitness-coach/prices" className="text-brand-blue hover:text-brand-gold underline">world price list</Link> ·
            Training in Hindi: <Link href="/hindi-speaking-personal-trainer" className="text-brand-blue hover:text-brand-gold underline">Hindi-speaking trainer</Link>
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-14 md:py-20">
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
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Plan your January start</h2>
          <p className="text-gray-300 mb-8">Free consultation: your goal, schedule and the right package. No payment needed.</p>
          <ConsultationForm source={`New Year ${YEAR} live 1:1 personal trainer`} dialCode="+" whatsappHref={WHATSAPP} />
          <div className="mt-12 text-left">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Keep reading</h3>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link href="/new-year-fitness-plan" className="text-brand-blue hover:text-brand-gold">Free New Year fitness plan</Link>
              <Link href="/new-year-fitness-resolutions" className="text-brand-blue hover:text-brand-gold">20 fitness resolution ideas</Link>
              <Link href="/christmas-new-year-party-calories" className="text-brand-blue hover:text-brand-gold">Party food and drink calories</Link>
              <Link href="/online-personal-trainer" className="text-brand-blue hover:text-brand-gold">Live 1:1 personal training</Link>
              <Link href="/personal-training-sessions-per-week" className="text-brand-blue hover:text-brand-gold">3 or 6 sessions a week?</Link>
              <Link href="/online-personal-trainer-time-zones" className="text-brand-blue hover:text-brand-gold">Session times in your city</Link>
              <Link href="/personal-training-offer" className="text-brand-blue hover:text-brand-gold">Current live 1:1 offer</Link>
              <Link href="/online-personal-training-first-session" className="text-brand-blue hover:text-brand-gold">What to expect in your first session</Link>
              <Link href="/online-fitness-coach" className="text-brand-blue hover:text-brand-gold">Coaching by country</Link>
              <Link href="/online-personal-trainer-cost" className="text-brand-blue hover:text-brand-gold">Price per session by country</Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
