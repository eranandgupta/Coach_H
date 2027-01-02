import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnnouncementBar from '@/components/AnnouncementBar';
import ConsultationForm from '@/components/ConsultationForm';
import { formatINR } from '@/lib/pricing';
import { EVIDENCE, FREQ_UPDATED, FREQ_URL, freqFaqs, freqOptions, freqPackages } from '@/lib/ptFrequency';

// Package prices follow the running sale: re-render hourly.
export const revalidate = 3600;

const title = 'How Many Personal Training Sessions a Week? 3 vs 6, Explained';

export function generateMetadata(): Metadata {
  const p = freqPackages();
  const description = `Most people need 3 personal training sessions a week; 6 suits experienced lifters or tight deadlines. What the WHO and research say, sample weeks, and live 1:1 prices from ${formatINR(p.three[0].now)} a month.`;
  return {
    title,
    description,
    keywords: [
      'how many personal training sessions per week',
      'how often should i see a personal trainer',
      'personal trainer 3 times a week',
      'personal training 6 days a week',
      'how many sessions with a personal trainer',
      'personal trainer frequency',
    ],
    openGraph: { title: `${title} | Coach Himanshu`, description, url: FREQ_URL, type: 'article', images: ['/opengraph-image'] },
    twitter: { card: 'summary_large_image', title: `${title} | Coach Himanshu`, description },
    alternates: { canonical: FREQ_URL },
  };
}

const WHATSAPP = `https://wa.me/917303484648?text=${encodeURIComponent('Hi Coach Himanshu! Should I train 3 or 6 times a week with you?')}`;

export default function SessionsPerWeekPage() {
  const options = freqOptions();
  const faqs = freqFaqs();
  const p = freqPackages();

  const answer = `For most people, 3 personal training sessions a week is enough: three full-body sessions train every muscle group three times a week, above the WHO minimum of 2 strength days. Choose 6 a week if you already train and want faster progress on muscle or strength, or want a coach on every training day. With Coach Himanshu, a NASM-certified coach, live 1:1 training is ${formatINR(p.three[0].now)} a month at 3 a week and ${formatINR(p.six[0].now)} a month at 6 a week, with a diet plan included.`;

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: title,
      url: FREQ_URL,
      datePublished: FREQ_UPDATED,
      dateModified: FREQ_UPDATED,
      author: { '@type': 'Person', '@id': 'https://coachhimanshu.com/#coach', name: 'Coach Himanshu', url: 'https://coachhimanshu.com/about' },
      publisher: { '@type': 'Organization', name: 'Coach Himanshu', url: 'https://coachhimanshu.com' },
      image: 'https://coachhimanshu.com/opengraph-image',
      citation: EVIDENCE.map((e) => e.href),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      url: FREQ_URL,
      dateModified: FREQ_UPDATED,
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#freq-answer'] },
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
        { '@type': 'ListItem', position: 3, name: 'Sessions per Week', item: FREQ_URL },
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
            <span className="text-brand-gold">Sessions per Week</span>
          </nav>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
            How many personal training sessions{' '}
            <span className="bg-gradient-to-r from-brand-blue to-brand-gold bg-clip-text text-transparent">a week?</span>
          </h1>
          <p id="freq-answer" className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto mb-8 leading-relaxed">{answer}</p>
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
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-10">3 a week or 6 a week</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {options.map((o) => (
              <div key={o.perWeek} className="p-6 md:p-8 rounded-2xl border border-white/[0.06] bg-white/[0.02] flex flex-col">
                <h3 className="text-2xl font-bold text-white mb-4">{o.perWeek}</h3>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Suits</p>
                <ul className="space-y-2 mb-6">
                  {o.suits.map((s) => (
                    <li key={s} className="flex gap-3 text-sm text-gray-300 leading-relaxed">
                      <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-brand-gold" aria-hidden="true" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">A sample week</p>
                <table className="w-full mb-6">
                  <caption className="sr-only">Sample week, {o.perWeek}</caption>
                  <tbody>
                    {o.week.map((w) => (
                      <tr key={w.day} className="border-t border-white/[0.06]">
                        <th scope="row" className="py-2 pr-4 text-left text-sm font-medium text-white w-14">{w.day}</th>
                        <td className={`py-2 text-sm ${w.focus.includes('live') ? 'text-gray-200' : 'text-gray-500'}`}>{w.focus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Live 1:1 packages</p>
                <div className="mt-auto space-y-2">
                  {o.pkgs.map((r) => (
                    <div key={r.row.key} className="flex items-baseline justify-between gap-4 text-sm">
                      <span className="text-gray-300">{r.row.sessions} sessions · {r.row.durationLabel}</span>
                      <span className="whitespace-nowrap">
                        {r.save > 0 && <span className="text-gray-500 line-through mr-2">{formatINR(r.regular)}</span>}
                        <span className="text-white font-semibold">{formatINR(r.now)}</span>
                        <span className="text-gray-500"> · {formatINR(r.perSession)}/session</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="text-center text-sm text-gray-500 mt-6">
            Sample weeks show one common way to split the sessions; your coach plans yours around your goal, schedule and equipment.{' '}
            <Link href="/personal-training-offer" className="text-brand-blue hover:text-brand-gold underline">All packages and today&apos;s offer</Link>
          </p>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-3">What the evidence says</h2>
          <p className="text-gray-400 text-center mb-8">Two sources behind the advice on this page.</p>
          <div className="space-y-4">
            {EVIDENCE.map((e) => (
              <div key={e.href} className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
                <p className="text-gray-200 leading-relaxed mb-2">{e.claim}</p>
                <a href={e.href} target="_blank" rel="noopener noreferrer" className="text-sm text-brand-blue hover:text-brand-gold underline">{e.source}</a>
              </div>
            ))}
          </div>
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
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Not sure: 3 or 6?</h2>
          <p className="text-gray-300 mb-8">Tell Coach Himanshu your goal, experience and schedule in a free consultation and ask which suits you. No payment needed.</p>
          <ConsultationForm source="Sessions per week page" dialCode="+" whatsappHref={WHATSAPP} />
          <div className="mt-12 text-left">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Keep reading</h3>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link href="/online-personal-trainer" className="text-brand-blue hover:text-brand-gold">Live 1:1 personal training</Link>
              <Link href="/online-vs-in-person-personal-trainer" className="text-brand-blue hover:text-brand-gold">Online vs in-person trainer</Link>
              <Link href="/online-personal-training-first-session" className="text-brand-blue hover:text-brand-gold">What to expect in your first session</Link>
              <Link href="/online-personal-trainer-cost" className="text-brand-blue hover:text-brand-gold">Cost in your currency</Link>
              <Link href="/glp-1-personal-trainer" className="text-brand-blue hover:text-brand-gold">Training on a GLP-1 medicine</Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
