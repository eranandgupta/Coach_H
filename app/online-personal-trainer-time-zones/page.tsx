import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnnouncementBar from '@/components/AnnouncementBar';
import ConsultationForm from '@/components/ConsultationForm';
import SessionTimeFinder from '@/components/SessionTimeFinder';
import { FX_AS_OF } from '@/lib/countries';
import { abroadRows, liveSale, offerRows } from '@/lib/ptOffer';
import { TZ_UPDATED, TZ_URL, clockChanges, tzFaqs, tzRows, tzYear } from '@/lib/ptTimeZones';

// Prices follow the running sale: re-render hourly.
export const revalidate = 3600;

const title = 'Online Personal Trainer in Your Time Zone: Times by City';
const description =
  'Train live 1-on-1 by video from the USA, UK, Canada, UAE, Australia or anywhere. See your session time in India for 24 cities, clock changes and local prices, then ask for a slot.';

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    'online personal trainer time zone',
    'online personal trainer worldwide',
    'international online personal trainer',
    'online personal trainer USA from India',
    'live online personal training UK',
    'online personal trainer Australia',
    'personal trainer video call any country',
  ],
  openGraph: { title: `${title} | Coach Himanshu`, description, url: TZ_URL, type: 'website', images: ['/opengraph-image'] },
  twitter: { card: 'summary_large_image', title: `${title} | Coach Himanshu`, description },
  alternates: { canonical: TZ_URL },
};

const WHATSAPP = `https://wa.me/917303484648?text=${encodeURIComponent('Hi Coach Himanshu! I live outside India and want live 1-on-1 training. Which times are open?')}`;

const answer =
  'Yes, you can train live with Coach Himanshu from any country. Each session is a 60-minute 1-on-1 video call, booked in your local time and held in English or Hindi. You agree the time in a free consultation before paying.';

export default function TimeZonesPage() {
  const year = tzYear();
  const rows = tzRows(year);
  const faqs = tzFaqs(year);
  const changes = clockChanges(year);
  const prices = abroadRows(offerRows(liveSale()));

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'Live 1:1 online personal training, worldwide',
      serviceType: 'Online personal training',
      description: answer,
      url: TZ_URL,
      provider: { '@type': 'Person', '@id': 'https://coachhimanshu.com/#coach', name: 'Coach Himanshu', url: 'https://coachhimanshu.com/about' },
      areaServed: Array.from(new Set(rows.map((r) => r.country))).map((name) => ({ '@type': 'Country', name })),
      availableChannel: { '@type': 'ServiceChannel', serviceUrl: TZ_URL, availableLanguage: ['English', 'Hindi'] },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      url: TZ_URL,
      dateModified: TZ_UPDATED,
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#tz-answer'] },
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
        { '@type': 'ListItem', position: 3, name: 'Session Times by City', item: TZ_URL },
      ],
    },
  ];

  const th = 'py-3 px-4 text-left text-[13px] font-semibold text-gray-400 whitespace-nowrap';
  const td = 'py-3 px-4 text-sm text-gray-300 whitespace-nowrap';

  return (
    <div className="min-h-screen bg-brand-navy">
      {schema.map((s, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }} />
      ))}
      <AnnouncementBar />
      <Navbar />

      <section className="px-4 pb-14 pt-32 md:pb-20 md:pt-40">
        <div className="mx-auto max-w-4xl text-center">
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap justify-center gap-2 text-sm text-gray-400">
            <Link href="/" className="hover:text-brand-blue">Home</Link>
            <span>/</span>
            <Link href="/online-personal-trainer" className="hover:text-brand-blue">Online Personal Trainer</Link>
            <span>/</span>
            <span className="text-gray-300">Session Times by City</span>
          </nav>
          <h1 className="text-balance text-4xl font-bold leading-tight tracking-tight text-white md:text-6xl">
            An online personal trainer in your time zone
          </h1>
          <p id="tz-answer" className="mx-auto mb-10 mt-5 max-w-2xl text-lg leading-relaxed text-gray-300">{answer}</p>
          <SessionTimeFinder places={rows.map(({ name, timeZone }) => ({ name, timeZone }))} />
        </div>
      </section>

      <section className="border-t border-white/[0.06] py-14 md:py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-2xl font-bold text-white md:text-3xl">Your time and India time, {year}</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-gray-400">
            Where a city changes its clocks, the first time is its winter and the second is its summer. The last column shows
            which of your hours are between 6 am and 10 pm in India. It is a guide, not a list of open slots.
          </p>
          <div className="mt-8 overflow-x-auto rounded-2xl border border-white/[0.08]" tabIndex={0} role="region" aria-label="Session times by city">
            <table className="w-full min-w-[900px]">
              <thead className="border-b border-white/[0.08] bg-white/[0.03]">
                <tr>
                  <th scope="col" className={th}>City</th>
                  <th scope="col" className={th}>India is</th>
                  <th scope="col" className={th}>Your 7 am in India</th>
                  <th scope="col" className={th}>Your 7 pm in India</th>
                  <th scope="col" className={th}>Your hours during India&apos;s day</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {rows.map((r) => (
                  <tr key={r.name}>
                    <th scope="row" className="whitespace-nowrap px-4 py-3 text-left text-sm font-semibold">
                      <Link href={r.href} className="text-white hover:text-brand-blue">{r.name}</Link>
                      <span className="block text-xs font-normal text-gray-500">{r.country}</span>
                    </th>
                    {[r.gap, r.morning, r.evening, r.overlap].map((v, i) => (
                      <td key={i} className={td}>{v.split(' / ').map((x) => <span key={x} className="block">{x}</span>)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="border-t border-white/[0.06] py-14 md:py-20">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-white md:text-3xl">When the clocks change in {year}</h2>
            <p className="mt-3 leading-relaxed text-gray-400">
              India keeps the same time all year, so the gap moves by an hour on these dates. Agree with your coach whether to
              keep your usual local time.
            </p>
            <dl className="mt-6 divide-y divide-white/[0.06]">
              {changes.map((c) => (
                <div key={c.place} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-3">
                  <dt className="text-sm font-medium text-white">{c.place}</dt>
                  <dd className="text-sm text-gray-300">{c.dates.join(' and ')}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white md:text-3xl">What it costs in your currency</h2>
            <p className="mt-3 leading-relaxed text-gray-400">
              36 live sessions over 3 months, three a week, with a diet plan. Today&apos;s price, converted at {FX_AS_OF} rates.
            </p>
            <dl className="mt-6 divide-y divide-white/[0.06]">
              {prices.map((p) => (
                <div key={p.country.slug} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-3">
                  <dt className="text-sm font-medium text-white">{p.country.country}</dt>
                  <dd className="text-sm text-gray-300">
                    <span className="font-semibold text-white">{p.now}</span>, about {p.perSession} a session
                  </dd>
                </div>
              ))}
            </dl>
            <Link href="/online-personal-trainer-cost" className="mt-5 inline-flex min-h-[44px] items-center text-sm text-brand-blue underline">
              Prices for all 20 countries
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-white/[0.06] py-14 md:py-20">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="text-2xl font-bold text-white md:text-3xl">Questions from clients abroad</h2>
          <div className="mt-6 divide-y divide-white/[0.08]">
            {faqs.map((f) => (
              <div key={f.question} className="py-6">
                <h3 className="text-lg font-semibold text-white">{f.question}</h3>
                <p className="mt-2 leading-relaxed text-gray-400">{f.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="enquiry" className="scroll-mt-24 border-t border-white/[0.06] py-14 md:py-20">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-3xl font-bold text-white md:text-4xl">Tell us when you can train</h2>
          <p className="mb-8 mt-3 leading-relaxed text-gray-300">Add your city and the times that suit you in the last box.</p>
          <ConsultationForm source="Time zones page" dialCode="+" whatsappHref={WHATSAPP} />
          <div className="mt-12 text-left">
            <h3 className="mb-3 text-sm font-semibold text-gray-400">Keep reading</h3>
            <div className="flex flex-wrap gap-x-6 text-sm [&>a]:inline-flex [&>a]:min-h-[44px] [&>a]:items-center [&>a]:text-brand-blue">
              <Link href="/online-personal-trainer">Live 1:1 personal training</Link>
              <Link href="/online-personal-training-first-session">What to expect in your first session</Link>
              <Link href="/new-year-fitness-resolutions">New Year&apos;s fitness resolutions</Link>
              <Link href="/online-vs-in-person-personal-trainer">Online vs in-person trainer</Link>
              <Link href="/hindi-speaking-personal-trainer">Training in Hindi</Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
