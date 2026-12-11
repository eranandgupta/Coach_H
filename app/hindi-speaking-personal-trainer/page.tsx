import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnnouncementBar from '@/components/AnnouncementBar';
import ConsultationForm from '@/components/ConsultationForm';
import { FX_AS_OF } from '@/lib/countries';
import { getEliteOfferRange } from '@/lib/personalTraining';
import { LOWEST_ELITE_PRICE, LOWEST_PLAN_PRICE, formatINR } from '@/lib/pricing';
import { CUES, HINDI_FAQS, HINDI_TRAINER_URL, WHY_LANGUAGE, WORLD_ROWS } from '@/lib/hindiTrainer';

const usa = WORLD_ROWS[0];
const uk = WORLD_ROWS.find((r) => r.country.slug === 'uk')!;
const uae = WORLD_ROWS.find((r) => r.country.slug === 'uae')!;

const title = 'Hindi-Speaking Online Personal Trainer: Live 1:1, Worldwide';
const description = `Live 1-on-1 video personal training in Hindi, English or Hinglish with NASM-certified Coach Himanshu. Indian diet plans, sessions on your local time in the USA, UK, Canada, Gulf and Australia. From ≈ ${usa.perSession} (${uk.perSession}, ${uae.perSession}) a session.`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    'hindi speaking personal trainer',
    'hindi speaking personal trainer online',
    'indian personal trainer online',
    'desi personal trainer',
    'hindi fitness coach',
    'online personal trainer in hindi',
    'indian fitness coach abroad',
    'personal trainer for parents in india',
    'हिंदी में ऑनलाइन पर्सनल ट्रेनर',
    'ऑनलाइन फिटनेस कोच',
  ],
  openGraph: { title: `${title} | Coach Himanshu`, description, url: HINDI_TRAINER_URL, type: 'website', images: ['/opengraph-image'] },
  twitter: { card: 'summary_large_image', title: `${title} | Coach Himanshu`, description },
  alternates: { canonical: HINDI_TRAINER_URL },
};

const WHATSAPP = `https://wa.me/917303484648?text=${encodeURIComponent('Namaste Coach Himanshu! I want a free consultation for live 1:1 training in Hindi.')}`;
const WHATSAPP_PARENTS = `https://wa.me/917303484648?text=${encodeURIComponent('Namaste Coach Himanshu! I want to book live 1:1 sessions for my parent.')}`;

const th = 'py-3 px-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-400';
const td = 'py-3 px-4 text-sm text-gray-200';

export default function HindiSpeakingTrainerPage() {
  const elite = getEliteOfferRange();

  const lede = `Yes. Coach Himanshu, a NASM-certified Indian fitness coach, runs live 1-on-1 video personal training in Hindi, English or Hinglish for clients anywhere in the world. Each session is 60 minutes with real-time form correction, plus a personalised Indian diet plan. Sessions are booked in your local time and cost from about ${usa.perSession} in the USA, ${uk.perSession} in the UK or ${uae.perSession} in the UAE on the largest package.`;

  const faqs = [
    {
      question: 'Is there a Hindi-speaking online personal trainer?',
      answer: `Yes. Coach Himanshu is a NASM-certified fitness coach who coaches in Hindi, English or Hinglish. Live 1-on-1 sessions are 60 minutes over video call with real-time form correction, and every Elite plan includes a personalised Indian diet plan and WhatsApp support. Packages start at ${formatINR(LOWEST_ELITE_PRICE)} for 12 sessions.`,
    },
    {
      question: 'Can I get an Indian personal trainer online if I live in the USA, UK, Canada or the Gulf?',
      answer: `Yes. Sessions are booked in your local time. ${usa.gapSentence} ${uk.gapSentence} ${uae.gapSentence} Payment is in Indian rupees by international card; the largest live 1:1 package works out to about ${usa.perSession} a session in the USA or ${uk.perSession} in the UK (approximate, ${FX_AS_OF} rates).`,
    },
    {
      question: 'Can I book Hindi-speaking training sessions for my parents in India?',
      answer: 'Yes. You can pay from abroad by international card and the sessions are for your parent at home in India, in Hindi. Training for older adults is joint-friendly and progresses slowly, and anyone with high blood pressure, diabetes, heart disease or joint pain should get their doctor\'s go-ahead first. You can also join the call or get updates on WhatsApp.',
    },
    {
      question: 'Do I need a gym for live sessions?',
      answer: 'No. Sessions are planned around what you have: a full gym, a building gym, a pair of dumbbells or just bodyweight in your living room. The coach watches every rep on camera.',
    },
    {
      question: 'Will the diet plan have Indian food?',
      answer: 'Yes. Plans are built around dal, roti, rice, sabzi, paneer, curd, eggs, chicken and fish, with portions set for your goal and swaps for what your local supermarket or Indian grocer stocks. Vegetarian, eggetarian, non-vegetarian and vegan versions are available.',
    },
    {
      question: 'Is there a cheaper option than live sessions?',
      answer: `Yes. Recorded coaching, with a personalised workout and Indian diet plan plus weekly one-on-one video check-ins, starts at ${formatINR(LOWEST_PLAN_PRICE)} a month (about ${usa.monthly} in the USA). Live 1:1 adds a coach on the call for every session.`,
    },
  ];

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'Hindi-Speaking Online Personal Trainer',
      serviceType: 'Online Personal Training',
      url: HINDI_TRAINER_URL,
      description: 'Live 1-on-1 video personal training in Hindi, English or Hinglish, with personalised Indian diet plans, for clients worldwide and for parents in India booked by family abroad.',
      areaServed: { '@type': 'Place', name: 'Worldwide' },
      availableLanguage: [
        { '@type': 'Language', name: 'Hindi', alternateName: 'hi' },
        { '@type': 'Language', name: 'English', alternateName: 'en' },
      ],
      provider: { '@type': 'Person', '@id': 'https://coachhimanshu.com/#coach', name: 'Coach Himanshu', url: 'https://coachhimanshu.com/about' },
      offers: {
        '@type': 'AggregateOffer',
        priceCurrency: 'INR',
        lowPrice: elite.low,
        highPrice: elite.high,
        offerCount: elite.count,
        url: 'https://coachhimanshu.com/online-personal-trainer',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      url: HINDI_TRAINER_URL,
      inLanguage: ['en', 'hi'],
      dateModified: '2026-12-11',
      author: { '@id': 'https://coachhimanshu.com/#coach' },
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#hindi-answer'] },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [...faqs, ...HINDI_FAQS].map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://coachhimanshu.com' },
        { '@type': 'ListItem', position: 2, name: 'Online Personal Trainer', item: 'https://coachhimanshu.com/online-personal-trainer' },
        { '@type': 'ListItem', position: 3, name: 'Hindi-Speaking Trainer', item: HINDI_TRAINER_URL },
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
            <span className="text-brand-gold">Hindi-Speaking Trainer</span>
          </nav>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight">
            Hindi-Speaking{' '}
            <span className="bg-gradient-to-r from-brand-blue to-brand-gold bg-clip-text text-transparent">Online Personal Trainer</span>
          </h1>
          <p lang="hi" className="text-xl text-gray-300 mb-6">हिंदी में लाइव 1-ऑन-1 पर्सनल ट्रेनिंग, दुनिया में कहीं से भी</p>

          <p id="hindi-answer" className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto mb-8 leading-relaxed">
            {lede}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
            <a href="#enquiry" className="inline-flex items-center justify-center px-8 py-4 bg-brand-blue hover:bg-brand-blue-dark text-white font-semibold rounded-xl transition-all duration-300 text-lg shadow-lg shadow-brand-blue/25">
              Get a Free Consultation
            </a>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center px-8 py-4 border border-white/20 hover:border-brand-gold text-white font-semibold rounded-xl transition-all duration-300 text-lg hover:bg-white/5">
              Chat on WhatsApp
            </a>
          </div>
          <p className="text-sm text-gray-500">Hindi · English · Hinglish · 60-minute live sessions · International cards accepted</p>
        </div>
      </section>

      {/* Why language */}
      <section className="py-14 md:py-20 border-y border-white/[0.06]" style={{ background: 'linear-gradient(180deg, rgba(201,166,70,0.03) 0%, rgb(var(--c-navy) / 1) 100%)' }}>
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-10">Why train in the language you think in</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {WHY_LANGUAGE.map((w) => (
              <div key={w.title} className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
                <h3 className="text-lg font-semibold text-white mb-2">{w.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{w.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cues */}
      <section className="py-14 md:py-20">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-3">What a Hindi session sounds like</h2>
          <p className="text-gray-400 text-center mb-8">Ten cues you will hear on almost every live call, and what they mean.</p>
          <div className="overflow-x-auto rounded-2xl border border-white/[0.08]">
            <table className="w-full min-w-[640px]">
              <caption className="sr-only">Hindi and Hinglish workout cues with English meaning</caption>
              <thead className="bg-white/[0.03]">
                <tr>
                  <th className={th}>Cue</th>
                  <th className={th}>हिंदी</th>
                  <th className={th}>Meaning</th>
                  <th className={th}>When</th>
                </tr>
              </thead>
              <tbody>
                {CUES.map((c) => (
                  <tr key={c.hinglish} className="border-t border-white/[0.06]">
                    <td className={`${td} font-medium text-white`}>{c.hinglish}</td>
                    <td className={td} lang="hi">{c.devanagari}</td>
                    <td className={td}>{c.english}</td>
                    <td className={`${td} text-gray-400`}>{c.when}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-center text-sm text-gray-500 mt-4">
            Form for each movement, step by step: <Link href="/exercises" className="text-brand-blue hover:text-brand-gold underline">exercise library</Link>.
          </p>
        </div>
      </section>

      {/* World times + prices */}
      <section className="py-14 md:py-20 border-y border-white/[0.06]" style={{ background: 'linear-gradient(180deg, rgba(23,95,255,0.03) 0%, rgb(var(--c-navy) / 1) 100%)' }}>
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-3">Session times and prices where you live</h2>
          <p className="text-gray-400 text-center mb-8 max-w-3xl mx-auto">
            You book in your local time. India time is shown for winter; during daylight saving it moves one hour.
            Prices are charged in Indian rupees by international card and shown here approximately at {FX_AS_OF} rates.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-white/[0.08]">
            <table className="w-full min-w-[760px]">
              <caption className="sr-only">Live session times in India time and approximate local prices by city</caption>
              <thead className="bg-white/[0.03]">
                <tr>
                  <th className={th}>City</th>
                  <th className={th}>Your 7 am is</th>
                  <th className={th}>Your 7 pm is</th>
                  <th className={`${th} text-right`}>Live 1:1 from</th>
                  <th className={`${th} text-right`}>Coaching from</th>
                </tr>
              </thead>
              <tbody>
                {WORLD_ROWS.map((r) => (
                  <tr key={r.url} className="border-t border-white/[0.06]">
                    <td className={`${td} font-medium`}>
                      <Link href={r.url} className="text-white hover:text-brand-gold">{r.place}</Link>
                    </td>
                    <td className={td}>{r.morning.ist} IST</td>
                    <td className={td}>{r.evening.ist} IST</td>
                    <td className={`${td} text-right text-brand-gold whitespace-nowrap`}>{r.perSession}/session</td>
                    <td className={`${td} text-right whitespace-nowrap`}>{r.monthly}/month</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-center text-sm text-gray-500 mt-6">
            Every currency: <Link href="/online-fitness-coach/prices" className="text-brand-blue hover:text-brand-gold underline">world price list</Link>.
            All 20 countries: <Link href="/online-fitness-coach" className="text-brand-blue hover:text-brand-gold underline">online fitness coach worldwide</Link>.
            Package details: <Link href="/online-personal-trainer" className="text-brand-blue hover:text-brand-gold underline">live 1:1 personal training</Link>.
          </p>
        </div>
      </section>

      {/* Parents */}
      <section className="py-14 md:py-20">
        <div className="max-w-4xl mx-auto px-4 grid md:grid-cols-5 gap-8 items-center">
          <div className="md:col-span-3">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">Book sessions for your parents in India</h2>
            <p className="text-gray-300 leading-relaxed mb-4">
              Living abroad and worried that mum or dad has stopped moving? You pay from wherever you are, and your parent
              trains at home in India, in Hindi, with a coach watching every movement on video. Sessions are joint-friendly,
              start gently and focus on strength, balance and everyday ease.
            </p>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              If your parent has high blood pressure, diabetes, heart disease or joint pain, get their doctor&apos;s go-ahead first.
              You can join the call from abroad or get progress updates on WhatsApp.
            </p>
            <div className="flex flex-wrap gap-4">
              <a href={WHATSAPP_PARENTS} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center px-6 py-3 bg-brand-blue hover:bg-brand-blue-dark text-white font-semibold rounded-xl transition-all">
                Ask about sessions for a parent
              </a>
              <Link href="/fitness-coaching-for/seniors" className="inline-flex items-center px-6 py-3 border border-white/20 hover:border-brand-gold text-white rounded-xl">
                Coaching for 50+
              </Link>
            </div>
          </div>
          <ul className="md:col-span-2 space-y-3 text-gray-300 text-sm">
            {[
              'Live 60-minute sessions at home, no gym needed',
              'Instructions in Hindi, at their pace',
              'Indian meal plan around the food they already eat',
              'You pay by international card from abroad',
            ].map((item) => (
              <li key={item} className="flex gap-2">
                <span className="text-brand-blue flex-shrink-0">&#10003;</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Hindi section */}
      <section lang="hi" className="py-14 md:py-20 border-y border-white/[0.06]">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-4">हिंदी में ऑनलाइन पर्सनल ट्रेनर</h2>
          <p className="text-gray-300 leading-relaxed text-center mb-10">
            कोच हिमांशु के साथ लाइव 1-ऑन-1 वीडियो ट्रेनिंग हिंदी में करें। हर सेशन 60 मिनट का होता है, कोच हर रेप देखकर
            फ़ॉर्म ठीक करते हैं, और डाइट प्लान घर के भारतीय खाने पर बनता है। आप दुनिया में कहीं भी हों, सेशन आपके लोकल टाइम पर होते हैं।
          </p>
          <div className="space-y-4">
            {HINDI_FAQS.map((f) => (
              <div key={f.question} className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
                <h3 className="text-lg font-semibold text-white mb-3">{f.question}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{f.answer}</p>
              </div>
            ))}
          </div>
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
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Free consultation, in Hindi or English</h2>
          <p className="text-gray-300 mb-8">Tell us your goal and the times that suit you. No payment needed.</p>
          <ConsultationForm source="Hindi-speaking personal trainer (worldwide)" dialCode="+" whatsappHref={WHATSAPP} />
          <div className="mt-12 text-left">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Keep reading</h3>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link href="/online-personal-trainer" className="text-brand-blue hover:text-brand-gold">Live 1:1 personal training</Link>
              <Link href="/online-fitness-coach" className="text-brand-blue hover:text-brand-gold">Coaching by country</Link>
              <Link href="/new-year-fitness-plan" className="text-brand-blue hover:text-brand-gold">New Year fitness plan</Link>
              <Link href="/diet-plans" className="text-brand-blue hover:text-brand-gold">Indian diet plans by calorie</Link>
              <Link href="/fitness-coaching-for/seniors" className="text-brand-blue hover:text-brand-gold">Coaching for seniors and 50+</Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
