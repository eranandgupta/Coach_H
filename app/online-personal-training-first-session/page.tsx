import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnnouncementBar from '@/components/AnnouncementBar';
import ConsultationForm from '@/components/ConsultationForm';
import { formatINR } from '@/lib/pricing';
import { offerActiveIST } from '@/lib/newYearPT';
import { LARGEST, SMALLEST, pkgPerSession, pkgPrice } from '@/lib/ptCostWorld';
import { EQUIPMENT, FIRST_SESSION_FAQS, FS_UPDATED, FS_URL, SESSION_FLOW, SETUP, STEPS } from '@/lib/firstSession';

// Prices follow the live 1:1 offer, which switches itself on by date: re-render hourly.
export const revalidate = 3600;

const title = 'Your First Online Personal Training Session: What to Expect & How to Set Up';

export const metadata: Metadata = {
  title,
  description:
    'What happens in a first live online personal training session, step by step from consultation to the end of the call, plus a camera and home setup checklist and the equipment you need (none to start).',
  keywords: [
    'first online personal training session',
    'what to expect online personal training',
    'how does online personal training work',
    'online personal training setup',
    'online personal training camera setup',
    'equipment needed for online personal training',
    'live online personal training session',
    'zoom personal training session',
  ],
  openGraph: { title: `${title} | Coach Himanshu`, url: FS_URL, type: 'article', images: ['/opengraph-image'] },
  twitter: { card: 'summary_large_image', title: `${title} | Coach Himanshu` },
  alternates: { canonical: FS_URL },
};

const WHATSAPP = `https://wa.me/917303484648?text=${encodeURIComponent('Hi Coach Himanshu! I want to book a free consultation for live 1:1 training.')}`;

export default function FirstSessionPage() {
  const active = offerActiveIST();
  const lede = `With Coach Himanshu, a NASM-certified coach, you start with a free WhatsApp consultation, enrol online, fill in a short assessment in the app, and join your first 60-minute live session from a link in your dashboard, usually within a day or two. In that session the coach goes over your assessment, warms you up and teaches the main movements at an easy weight, correcting your form on every rep. All you need is a phone on a stand and about 2 × 2 metres of floor.`;

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: 'How to start live online personal training',
      description: 'From a free consultation to your first live 1:1 session with Coach Himanshu.',
      totalTime: 'P2D',
      step: STEPS.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.title, text: s.body })),
      tool: SETUP.slice(0, 3).map((s) => ({ '@type': 'HowToTool', name: s.title })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      url: FS_URL,
      dateModified: FS_UPDATED,
      author: { '@id': 'https://coachhimanshu.com/#coach' },
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#fs-answer'] },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FIRST_SESSION_FAQS.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://coachhimanshu.com' },
        { '@type': 'ListItem', position: 2, name: 'Online Personal Trainer', item: 'https://coachhimanshu.com/online-personal-trainer' },
        { '@type': 'ListItem', position: 3, name: 'First Session', item: FS_URL },
      ],
    },
  ];

  const card = 'p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02]';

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
            <span className="text-brand-gold">First Session</span>
          </nav>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
            Your first{' '}
            <span className="bg-gradient-to-r from-brand-blue to-brand-gold bg-clip-text text-transparent">online personal training</span> session
          </h1>
          <p id="fs-answer" className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto mb-8 leading-relaxed">{lede}</p>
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

      {/* Steps */}
      <section className="py-14 md:py-20 border-y border-white/[0.06]" style={{ background: 'linear-gradient(180deg, rgba(23,95,255,0.03) 0%, rgb(var(--c-navy) / 1) 100%)' }}>
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-10">From enquiry to first session</h2>
          <ol className="space-y-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className={`${card} flex gap-4`}>
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-brand-blue/20 text-brand-blue font-semibold flex items-center justify-center">{i + 1}</span>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">{s.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* In the session */}
      <section className="py-14 md:py-20">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-3">Inside the 60 minutes</h2>
          <p className="text-gray-400 text-center mb-10">What the first live session covers.</p>
          <div className="grid md:grid-cols-2 gap-6">
            {SESSION_FLOW.map((s) => (
              <div key={s.title} className={card}>
                <h3 className="text-lg font-semibold text-white mb-2">{s.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Setup */}
      <section className="py-14 md:py-20 border-y border-white/[0.06]" style={{ background: 'linear-gradient(180deg, rgba(201,166,70,0.03) 0%, rgb(var(--c-navy) / 1) 100%)' }}>
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-3">Setup checklist</h2>
          <p className="text-gray-400 text-center mb-10">Five minutes before your first call.</p>
          <div className="grid md:grid-cols-2 gap-6">
            {SETUP.map((s) => (
              <div key={s.title} className={card}>
                <h3 className="text-lg font-semibold text-white mb-2">{s.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Equipment */}
      <section className="py-14 md:py-20">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-3">Equipment: none needed to start</h2>
          <p className="text-gray-400 text-center mb-10">Sessions are programmed around what you have.</p>
          <div className="grid md:grid-cols-3 gap-6">
            {EQUIPMENT.map((e) => (
              <div key={e.level} className={card}>
                <h3 className="text-lg font-semibold text-white mb-1">{e.level}</h3>
                <p className="text-sm text-brand-gold mb-3">{e.items}</p>
                <p className="text-gray-400 text-sm leading-relaxed">{e.note}</p>
              </div>
            ))}
          </div>
          <p className="text-center text-sm text-gray-500 mt-8">
            Live 1:1 packages start at {formatINR(pkgPrice(SMALLEST, active))} for {SMALLEST.sessions} sessions, down to {formatINR(pkgPerSession(LARGEST, active))} a session.{' '}
            <Link href="/online-personal-trainer" className="text-brand-blue hover:text-brand-gold underline">See packages</Link> ·{' '}
            <Link href="/online-personal-trainer-cost" className="text-brand-blue hover:text-brand-gold underline">prices in your currency</Link>
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-14 md:py-20 border-t border-white/[0.06]">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-10">Questions</h2>
          <div className="space-y-4">
            {FIRST_SESSION_FAQS.map((f) => (
              <div key={f.question} className={card}>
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
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Book your free consultation</h2>
          <p className="text-gray-300 mb-8">Your goal, schedule and equipment. No payment needed.</p>
          <ConsultationForm source="First session guide (live 1:1)" dialCode="+" whatsappHref={WHATSAPP} />
          <div className="mt-12 text-left">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Keep reading</h3>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link href="/online-personal-trainer" className="text-brand-blue hover:text-brand-gold">Live 1:1 personal training</Link>
              <Link href="/online-vs-in-person-personal-trainer" className="text-brand-blue hover:text-brand-gold">Online vs in-person trainer</Link>
              <Link href="/personal-training-offer" className="text-brand-blue hover:text-brand-gold">Current live 1:1 offer</Link>
              <Link href="/new-year-personal-trainer" className="text-brand-blue hover:text-brand-gold">New Year 1:1 training</Link>
              <Link href="/couples-personal-trainer" className="text-brand-blue hover:text-brand-gold">Couples trainer</Link>
              <Link href="/vegetarian-personal-trainer" className="text-brand-blue hover:text-brand-gold">Vegetarian &amp; Jain trainer</Link>
              <Link href="/hindi-speaking-personal-trainer" className="text-brand-blue hover:text-brand-gold">Hindi-speaking trainer</Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
