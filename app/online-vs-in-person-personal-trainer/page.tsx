import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnnouncementBar from '@/components/AnnouncementBar';
import ConsultationForm from '@/components/ConsultationForm';
import { formatINR } from '@/lib/pricing';
import { ASK_LOCAL, CHOOSE, CMP_UPDATED, CMP_URL, LIMITS, compareFaqs, comparePrices, compareRows } from '@/lib/ptCompare';

// Live 1:1 and plan prices follow the running sale: re-render hourly.
export const revalidate = 3600;

const title = 'Online vs In-Person Personal Trainer: Which Should You Choose?';

export function generateMetadata(): Metadata {
  const p = comparePrices();
  const description = `Online vs in-person personal trainer, compared honestly: form correction, spotting, schedule, diet and price. Live 1:1 online sessions from ${formatINR(p.live12.perSession)} a session, or a coached plan from ${formatINR(p.kickstart)} a month.`;
  return {
    title,
    description,
    keywords: [
      'online vs in person personal trainer',
      'online personal trainer vs gym trainer',
      'is online personal training worth it',
      'is online personal training effective',
      'online personal training pros and cons',
      'personal trainer or online plan',
      'virtual personal trainer vs in person',
    ],
    openGraph: { title: `${title} | Coach Himanshu`, description, url: CMP_URL, type: 'article', images: ['/opengraph-image'] },
    twitter: { card: 'summary_large_image', title: `${title} | Coach Himanshu`, description },
    alternates: { canonical: CMP_URL },
  };
}

const WHATSAPP = `https://wa.me/917303484648?text=${encodeURIComponent('Hi Coach Himanshu! I am deciding between online and in-person training. Can you help me choose?')}`;
const th = 'py-3 px-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-400 align-bottom';
const td = 'py-3 px-4 text-sm text-gray-300 align-top leading-relaxed';

export default function OnlineVsInPersonPage() {
  const p = comparePrices();
  const rows = compareRows();
  const faqs = compareFaqs();

  const answer = `Choose an in-person trainer if you need someone to spot heavy lifts or give hands-on cues. Otherwise live online 1:1 training gives you the same core coaching, a coach watching every rep and correcting your form in real time, from home or any gym, in your time zone. With Coach Himanshu, a NASM-certified coach, live sessions are ${formatINR(p.live12.now)} for 12 sixty-minute sessions with a diet plan included. If you already lift with good form and train on your own, a Personalised Coaching plan from ${formatINR(p.kickstart)} a month may be enough.`;

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: title,
      url: CMP_URL,
      dateModified: CMP_UPDATED,
      datePublished: CMP_UPDATED,
      author: { '@type': 'Person', '@id': 'https://coachhimanshu.com/#coach', name: 'Coach Himanshu', url: 'https://coachhimanshu.com/about' },
      publisher: { '@type': 'Organization', name: 'Coach Himanshu', url: 'https://coachhimanshu.com' },
      image: 'https://coachhimanshu.com/opengraph-image',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      url: CMP_URL,
      dateModified: CMP_UPDATED,
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#compare-answer'] },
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
        { '@type': 'ListItem', position: 3, name: 'Online vs In-Person', item: CMP_URL },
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
            <span className="text-brand-gold">Online vs In-Person</span>
          </nav>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
            Online vs in-person{' '}
            <span className="bg-gradient-to-r from-brand-blue to-brand-gold bg-clip-text text-transparent">personal trainer</span>
          </h1>
          <p id="compare-answer" className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto mb-8 leading-relaxed">{answer}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="#enquiry" className="inline-flex items-center justify-center px-8 py-4 bg-brand-blue hover:bg-brand-blue-dark text-white font-semibold rounded-xl transition-all duration-300 text-lg shadow-lg shadow-brand-blue/25">
              Help me choose
            </a>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center px-8 py-4 border border-white/20 hover:border-brand-gold text-white font-semibold rounded-xl transition-all duration-300 text-lg hover:bg-white/5">
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20 border-y border-white/[0.06]">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-3">Side by side</h2>
          <p className="text-gray-400 text-center mb-8">Three ways to train with a coach. Prices are today&apos;s, in rupees, for any country.</p>
          <div className="overflow-x-auto rounded-2xl border border-white/[0.08]">
            <table className="w-full min-w-[820px]">
              <caption className="sr-only">Online vs in-person personal trainer compared</caption>
              <thead className="bg-white/[0.03]">
                <tr>
                  <th className={th} scope="col"><span className="sr-only">Topic</span></th>
                  <th className={th} scope="col">In-person trainer</th>
                  <th className={`${th} text-brand-gold`} scope="col">Live 1:1 online<br /><span className="normal-case font-normal text-gray-500">Coach Himanshu</span></th>
                  <th className={th} scope="col">Personalised Coaching plan<br /><span className="normal-case font-normal text-gray-500">Coach Himanshu, no live sessions</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.topic} className="border-t border-white/[0.06]">
                    <th scope="row" className={`${td} text-left font-medium text-white w-44`}>{r.topic}</th>
                    <td className={td}>{r.inPerson}</td>
                    <td className={`${td} text-gray-100 bg-brand-blue/[0.04]`}>{r.live}</td>
                    <td className={td}>{r.plan}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-center text-sm text-gray-500 mt-6">
            Every live package and offer: <Link href="/personal-training-offer" className="text-brand-blue hover:text-brand-gold underline">live 1:1 prices today</Link>
            {' · '}
            <Link href="/plans" className="text-brand-blue hover:text-brand-gold underline">all plans</Link>
          </p>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-10">Which one fits you</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {CHOOSE.map((c) => (
              <div key={c.title} className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
                <h3 className="text-lg font-semibold text-white mb-4">{c.title}</h3>
                <ul className="space-y-3">
                  {c.points.map((pt) => (
                    <li key={pt} className="flex gap-3 text-sm text-gray-400 leading-relaxed">
                      <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-brand-gold" aria-hidden="true" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20 border-t border-white/[0.06]">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-3">What online training cannot do, and what to do about it</h2>
          <p className="text-gray-400 text-center mb-10">Know the limits before you buy.</p>
          <div className="grid sm:grid-cols-2 gap-4">
            {LIMITS.map((l) => (
              <div key={l.title} className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
                <h3 className="text-base font-semibold text-white mb-2">{l.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{l.body}</p>
              </div>
            ))}
          </div>
          <p className="text-center text-sm text-gray-500 mt-6">
            Camera, space and kit checklist: <Link href="/online-personal-training-first-session" className="text-brand-blue hover:text-brand-gold underline">your first online session</Link>
          </p>
        </div>
      </section>

      <section className="py-14 md:py-20 border-t border-white/[0.06]">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-3">Comparing with a trainer near you?</h2>
          <p className="text-gray-400 text-center mb-8">Ask these five questions, then compare the price per session like for like.</p>
          <ol className="space-y-3">
            {ASK_LOCAL.map((q, i) => (
              <li key={q} className="flex gap-4 p-4 rounded-xl border border-white/[0.06] bg-white/[0.02] text-sm text-gray-300">
                <span className="font-semibold text-brand-gold">{i + 1}</span>
                <span>{q}</span>
              </li>
            ))}
          </ol>
          <p className="text-center text-sm text-gray-500 mt-6">
            Live 1:1 price per session in 20 currencies: <Link href="/online-personal-trainer-cost" className="text-brand-blue hover:text-brand-gold underline">online personal trainer cost</Link>
          </p>
        </div>
      </section>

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

      <section id="enquiry" className="py-14 md:py-20 border-t border-white/[0.06]" style={{ background: 'linear-gradient(180deg, rgba(23,95,255,0.06) 0%, rgb(var(--c-navy) / 1) 100%)' }}>
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Not sure which one?</h2>
          <p className="text-gray-300 mb-8">Tell Coach Himanshu your goal, schedule and equipment in a free consultation and ask which option suits you. No payment needed.</p>
          <ConsultationForm source="Online vs in-person page" dialCode="+" whatsappHref={WHATSAPP} />
          <div className="mt-12 text-left">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Keep reading</h3>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link href="/online-personal-trainer" className="text-brand-blue hover:text-brand-gold">Live 1:1 personal training</Link>
              <Link href="/personal-training-sessions-per-week" className="text-brand-blue hover:text-brand-gold">3 or 6 sessions a week?</Link>
              <Link href="/online-personal-trainer-time-zones" className="text-brand-blue hover:text-brand-gold">Session times in your city</Link>
              <Link href="/personal-training-offer" className="text-brand-blue hover:text-brand-gold">Current live 1:1 offer</Link>
              <Link href="/online-personal-training-first-session" className="text-brand-blue hover:text-brand-gold">What to expect in your first session</Link>
              <Link href="/couples-personal-trainer" className="text-brand-blue hover:text-brand-gold">Couples trainer</Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
