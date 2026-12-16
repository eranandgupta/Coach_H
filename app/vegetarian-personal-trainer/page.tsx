import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnnouncementBar from '@/components/AnnouncementBar';
import ConsultationForm from '@/components/ConsultationForm';
import { FX_AS_OF } from '@/lib/countries';
import { formatINR } from '@/lib/pricing';
import { offerActiveIST } from '@/lib/newYearPT';
import { LARGEST, SMALLEST, countryCostRows, pkgPerSession, pkgPrice } from '@/lib/ptCostWorld';
import {
  DAY_COVERS_KG,
  DAY_KCAL,
  DAY_PROTEIN,
  ISSN,
  PROTEIN_GROUPS,
  SAMPLE_DAY,
  TARGETS,
  VEG_UPDATED,
  VEG_URL,
  WHY_1ON1,
  vegFaqs,
  JAIN_POINTS,
} from '@/lib/vegTrainer';

// Prices follow the live 1:1 offer, which switches itself on by date: re-render hourly.
export const revalidate = 3600;

const title = 'Vegetarian & Jain Personal Trainer Online: Live 1:1 Training, High-Protein Diet';

export function generateMetadata(): Metadata {
  const active = offerActiveIST();
  const description = `Live 1-on-1 online personal training for vegetarians and Jains, in India or abroad: video sessions with form correction and a high-protein vegetarian diet plan. Sample day: ${DAY_PROTEIN} g protein with no eggs or powder. From ${formatINR(pkgPrice(SMALLEST, active))}.`;
  return {
    title,
    description,
    keywords: [
      'vegetarian personal trainer online',
      'vegetarian fitness coach',
      'vegetarian personal trainer',
      'vegetarian muscle gain diet',
      'indian vegetarian high protein diet',
      'vegetarian protein sources for muscle',
      'vegetarian bodybuilding coach online',
      'eggetarian diet plan gym',
      'jain diet plan for gym',
      'jain personal trainer online',
      'jain high protein diet',
    ],
    openGraph: { title: `${title} | Coach Himanshu`, description, url: VEG_URL, type: 'website', images: ['/opengraph-image'] },
    twitter: { card: 'summary_large_image', title: `${title} | Coach Himanshu`, description },
    alternates: { canonical: VEG_URL },
  };
}

const WHATSAPP = `https://wa.me/917303484648?text=${encodeURIComponent('Hi Coach Himanshu! I am vegetarian and want live 1:1 training with a high-protein diet plan.')}`;

const th = 'py-3 px-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-400';
const td = 'py-3 px-4 text-sm text-gray-200';

export default function VegetarianPersonalTrainerPage() {
  const active = offerActiveIST();
  const abroad = countryCostRows(active).slice(0, 6);
  const packageFrom = formatINR(pkgPrice(SMALLEST, active));
  const perSessionFrom = formatINR(pkgPerSession(LARGEST, active));
  const faqs = vegFaqs(perSessionFrom, packageFrom);

  const lede = `Coach Himanshu, a NASM-certified coach, trains vegetarians live on video, one-on-one, with a high-protein vegetarian diet plan built from Indian food and whatever your local supermarket sells. A day of paneer, dal, rajma, chana, soya and curd reaches about ${DAY_PROTEIN} g of protein with no eggs and no powder. Jain plans (no onion, garlic or root vegetables) too. Live 1:1 packages start at ${packageFrom}, in India or anywhere in the world.`;

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'Vegetarian Live 1:1 Online Personal Training',
      serviceType: 'Online Personal Training',
      url: VEG_URL,
      description: 'Live 1-on-1 online personal training with real-time form correction and a high-protein vegetarian, Jain, eggetarian or vegan diet plan, for clients in India and abroad.',
      areaServed: { '@type': 'Place', name: 'Worldwide' },
      availableLanguage: ['English', 'Hindi'],
      provider: { '@type': 'Person', '@id': 'https://coachhimanshu.com/#coach', name: 'Coach Himanshu', url: 'https://coachhimanshu.com/about' },
      offers: {
        '@type': 'Offer',
        price: pkgPrice(SMALLEST, active),
        priceCurrency: 'INR',
        url: 'https://coachhimanshu.com/online-personal-trainer',
        availability: 'https://schema.org/InStock',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      url: VEG_URL,
      dateModified: VEG_UPDATED,
      author: { '@id': 'https://coachhimanshu.com/#coach' },
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#veg-answer'] },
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
        { '@type': 'ListItem', position: 3, name: 'Vegetarian Personal Trainer', item: VEG_URL },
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
            <span className="text-brand-gold">Vegetarian &amp; Jain</span>
          </nav>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
            A personal trainer for{' '}
            <span className="bg-gradient-to-r from-brand-blue to-brand-gold bg-clip-text text-transparent">vegetarians</span>, live and online
          </h1>
          <p id="veg-answer" className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto mb-8 leading-relaxed">{lede}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
            <a href="#enquiry" className="inline-flex items-center justify-center px-8 py-4 bg-brand-blue hover:bg-brand-blue-dark text-white font-semibold rounded-xl transition-all duration-300 text-lg shadow-lg shadow-brand-blue/25">
              Get a Free Consultation
            </a>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center px-8 py-4 border border-white/20 hover:border-brand-gold text-white font-semibold rounded-xl transition-all duration-300 text-lg hover:bg-white/5">
              Chat on WhatsApp
            </a>
          </div>
          <p className="text-sm text-gray-500">Vegetarian · Jain · Eggetarian · Vegan · 60-minute live sessions · Worldwide</p>
        </div>
      </section>

      {/* Protein target */}
      <section className="py-14 md:py-20 border-y border-white/[0.06]" style={{ background: 'linear-gradient(180deg, rgba(201,166,70,0.03) 0%, rgb(var(--c-navy) / 1) 100%)' }}>
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-3">How much protein you need</h2>
          <p className="text-gray-400 text-center mb-8 max-w-3xl mx-auto">
            {ISSN.low}–{ISSN.high} g per kg of body weight a day for most people who exercise, vegetarian or not (
            <a href={ISSN.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">{ISSN.cite}</a>).
          </p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {TARGETS.map((t) => (
              <div key={t.kg} className="p-5 rounded-2xl border border-white/[0.06] bg-white/[0.02] text-center">
                <p className="text-sm text-gray-400 mb-1">{t.kg} kg</p>
                <p className="text-xl font-semibold text-white">{t.low}–{t.high} g</p>
                <p className="text-xs text-gray-500">protein a day</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Protein table */}
      <section className="py-14 md:py-20">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-3">Vegetarian protein, portion by portion</h2>
          <p className="text-gray-400 text-center mb-10 max-w-3xl mx-auto">
            Protein per 100 kcal shows how lean a source is: the higher, the more protein for the calories. Values from the
            Indian Nutrient Databank, IFCT 2017 and USDA, as used in the <Link href="/calorie-calculator" className="text-brand-blue hover:text-brand-gold underline">calorie calculator</Link>.
          </p>
          <div className="space-y-10">
            {PROTEIN_GROUPS.map((g) => (
              <div key={g.title}>
                <h3 className="text-lg font-semibold text-white mb-1">{g.title}</h3>
                <p className="text-sm text-gray-500 mb-4">{g.note}</p>
                <div className="overflow-x-auto rounded-2xl border border-white/[0.08]">
                  <table className="w-full min-w-[620px]">
                    <caption className="sr-only">{g.title}: protein and calories per portion</caption>
                    <thead className="bg-white/[0.03]">
                      <tr>
                        <th className={th}>Food</th>
                        <th className={th}>Portion</th>
                        <th className={`${th} text-right`}>Protein</th>
                        <th className={`${th} text-right`}>Calories</th>
                        <th className={`${th} text-right`}>Protein / 100 kcal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {g.rows.map((r) => (
                        <tr key={r.slug} className="border-t border-white/[0.06]">
                          <td className={`${td} font-medium text-white`}>{r.name}</td>
                          <td className={td}>{r.portion}</td>
                          <td className={`${td} text-right text-brand-gold`}>{r.protein} g</td>
                          <td className={`${td} text-right`}>{r.kcal}</td>
                          <td className={`${td} text-right`}>{r.per100kcal} g</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sample day */}
      <section className="py-14 md:py-20 border-y border-white/[0.06]" style={{ background: 'linear-gradient(180deg, rgba(23,95,255,0.03) 0%, rgb(var(--c-navy) / 1) 100%)' }}>
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-3">A {DAY_PROTEIN} g protein vegetarian day</h2>
          <p className="text-gray-400 text-center mb-8 max-w-3xl mx-auto">
            No eggs, no protein powder, about {DAY_KCAL.toLocaleString('en-IN')} kcal. Enough for someone
            up to about {DAY_COVERS_KG.atLow} kg at {ISSN.low} g/kg. Your coach sets your own portions and calories.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            {SAMPLE_DAY.map((m) => (
              <div key={m.meal} className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
                <div className="flex items-baseline justify-between mb-3">
                  <h3 className="text-lg font-semibold text-white">{m.meal}</h3>
                  <span className="text-sm text-brand-gold">{m.protein} g protein</span>
                </div>
                <ul className="space-y-2 text-sm">
                  {m.items.map((it) => (
                    <li key={it.label} className="flex justify-between gap-4">
                      <span className="text-gray-300">{it.label}</span>
                      <span className="text-gray-500 whitespace-nowrap">{it.protein} g · {it.kcal} kcal</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="text-center text-sm text-gray-500 mt-6">
            Full-day plans by calorie target: <Link href="/diet-plans" className="text-brand-blue hover:text-brand-gold underline">Indian vegetarian diet plans</Link>
          </p>
        </div>
      </section>

      {/* Jain */}
      <section id="jain" className="py-14 md:py-20">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-3">Jain diet plan with personal training</h2>
          <p className="text-gray-400 text-center mb-8 max-w-3xl mx-auto">
            High protein without onion, garlic or root vegetables, planned around your family&apos;s rules.
          </p>
          <ul className="space-y-3 text-gray-300 max-w-3xl mx-auto">
            {JAIN_POINTS.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="text-brand-blue flex-shrink-0">&#10003;</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Why 1:1 */}
      <section className="py-14 md:py-20">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-10">What live 1:1 coaching adds</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {WHY_1ON1.map((w) => (
              <div key={w.title} className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
                <h3 className="text-lg font-semibold text-white mb-2">{w.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{w.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Prices */}
      <section className="py-14 md:py-20 border-y border-white/[0.06]">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-3">Price, in India and abroad</h2>
          <p className="text-gray-400 text-center mb-8">
            {SMALLEST.sessions} live sessions for {packageFrom}; down to {perSessionFrom} a session on the {LARGEST.sessions}-session
            package. Local prices approximate at {FX_AS_OF} rates.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {abroad.map((a) => (
              <Link key={a.country.slug} href={`/online-fitness-coach/${a.country.slug}`} className="p-5 rounded-2xl border border-white/[0.06] bg-white/[0.02] hover:border-brand-gold transition-colors">
                <p className="text-sm text-gray-400 mb-1">{a.country.country}</p>
                <p className="text-xl font-semibold text-white">{a.start}</p>
                <p className="text-xs text-gray-500">{SMALLEST.sessions} sessions · from {a.perSessionLow} a session</p>
              </Link>
            ))}
          </div>
          <p className="text-center text-sm text-gray-500 mt-6">
            Every country: <Link href="/online-personal-trainer-cost" className="text-brand-blue hover:text-brand-gold underline">price per session in 20 currencies</Link>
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
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Start with a free consultation</h2>
          <p className="text-gray-300 mb-8">Tell us what you eat, your goal and your schedule. No payment needed.</p>
          <ConsultationForm source="Vegetarian live 1:1 personal trainer" dialCode="+" whatsappHref={WHATSAPP} />
          <div className="mt-12 text-left">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Keep reading</h3>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link href="/online-personal-trainer" className="text-brand-blue hover:text-brand-gold">Live 1:1 personal training</Link>
              <Link href="/online-personal-training-first-session" className="text-brand-blue hover:text-brand-gold">What to expect in your first session</Link>
              <Link href="/online-personal-trainer/for/muscle-gain" className="text-brand-blue hover:text-brand-gold">1:1 for muscle gain</Link>
              <Link href="/hindi-speaking-personal-trainer" className="text-brand-blue hover:text-brand-gold">Hindi-speaking trainer</Link>
              <Link href="/new-year-personal-trainer" className="text-brand-blue hover:text-brand-gold">New Year 1:1 training</Link>
              <Link href="/diet-plans" className="text-brand-blue hover:text-brand-gold">Diet plans</Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
