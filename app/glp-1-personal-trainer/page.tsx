import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnnouncementBar from '@/components/AnnouncementBar';
import ConsultationForm from '@/components/ConsultationForm';
import { FX_AS_OF } from '@/lib/countries';
import { formatINR } from '@/lib/pricing';
import { abroadRows, liveSale, offerRows } from '@/lib/ptOffer';
import {
  ADJUSTMENTS, ADVISORY, GLP1_PUBLISHED, GLP1_URL, NHS_SEMAGLUTIDE, NHS_TIRZEPATIDE, TREX, TRIAL_ROWS, WEEK,
  glp1Faqs, proteinRows, solo36,
} from '@/lib/glp1Trainer';

// Package prices follow the running sale: re-render hourly.
export const revalidate = 3600;

const title = 'GLP-1 Personal Trainer: Live Online Strength Training';
const description =
  'Live 1-on-1 online strength training for people on Ozempic, Wegovy, Mounjaro or Zepbound: what a 2026 trial found on muscle, a sample week, protein and prices.';

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    'glp-1 personal trainer',
    'personal trainer for ozempic',
    'strength training on ozempic',
    'mounjaro muscle loss exercise',
    'wegovy workout plan',
    'online personal trainer weight loss injections',
    'protein on glp-1',
  ],
  openGraph: { title: `${title} | Coach Himanshu`, description, url: GLP1_URL, type: 'article' },
  twitter: { card: 'summary_large_image', title: `${title} | Coach Himanshu`, description },
  alternates: { canonical: GLP1_URL },
};

const WHATSAPP = `https://wa.me/917303484648?text=${encodeURIComponent('Hi Coach Himanshu! I take a weight-loss medicine and want to ask about live 1:1 strength training.')}`;
const th = 'px-4 py-3 text-left text-sm font-semibold text-gray-400';
const td = 'px-4 py-3 text-sm text-gray-200';
const link = 'text-brand-blue underline';

export default function Glp1TrainerPage() {
  const p = solo36();
  const faqs = glp1Faqs();
  const prices = abroadRows(offerRows(liveSale()));
  const answer = `If you take a GLP-1 weight-loss medicine, strength training about three times a week helps you keep more lean tissue and get stronger while the weight comes off. Coach Himanshu, a NASM-certified coach, trains you live over video, one-on-one, alongside your doctor's care. 36 sessions over 3 months cost ${formatINR(p.now)}, diet plan included.`;

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: title,
      description,
      url: GLP1_URL,
      datePublished: GLP1_PUBLISHED,
      dateModified: GLP1_PUBLISHED,
      author: { '@type': 'Person', '@id': 'https://coachhimanshu.com/#coach', name: 'Coach Himanshu', url: 'https://coachhimanshu.com/about' },
      publisher: { '@type': 'Organization', '@id': 'https://coachhimanshu.com/#organization', name: 'Coach Himanshu', url: 'https://coachhimanshu.com' },
      image: `${GLP1_URL}/opengraph-image`,
      citation: [TREX.url, ADVISORY.url, NHS_SEMAGLUTIDE, NHS_TIRZEPATIDE],
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#glp1-answer'] },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'Live 1:1 online strength training for people taking GLP-1 medicines',
      serviceType: 'Online Personal Training',
      url: GLP1_URL,
      areaServed: { '@type': 'Place', name: 'Worldwide' },
      provider: { '@type': 'Person', '@id': 'https://coachhimanshu.com/#coach', name: 'Coach Himanshu', url: 'https://coachhimanshu.com/about' },
      offers: {
        '@type': 'Offer',
        name: '36 live 1:1 sessions (3 months)',
        price: p.now,
        priceCurrency: 'INR',
        url: 'https://coachhimanshu.com/online-personal-trainer',
        availability: 'https://schema.org/InStock',
      },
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
        { '@type': 'ListItem', position: 3, name: 'Training on GLP-1 Medicines', item: GLP1_URL },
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

      <section className="px-4 pb-14 pt-32 md:pb-20 md:pt-40">
        <div className="mx-auto max-w-4xl text-center">
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap justify-center gap-2 text-sm text-gray-400">
            <Link href="/" className="hover:text-brand-blue">Home</Link>
            <span>/</span>
            <Link href="/online-personal-trainer" className="hover:text-brand-blue">Online Personal Trainer</Link>
            <span>/</span>
            <span className="text-gray-300">GLP-1 Medicines</span>
          </nav>
          <h1 className="text-balance text-4xl font-bold leading-tight tracking-tight text-white md:text-6xl">
            A personal trainer for when you&apos;re on a GLP-1 medicine
          </h1>
          <p id="glp1-answer" className="mx-auto mb-8 mt-5 max-w-2xl text-lg leading-relaxed text-gray-300">{answer}</p>
          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <a href="#enquiry" className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-brand-blue px-8 py-3 text-lg font-semibold text-snow hover:bg-brand-blue-dark">
              Book a free consultation
            </a>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-white/20 px-8 py-3 text-lg font-semibold text-white hover:bg-white/5">
              Ask on WhatsApp
            </a>
          </div>
          <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-gray-400">
            For people prescribed semaglutide (Ozempic, Wegovy) or tirzepatide (Mounjaro, Zepbound). We don&apos;t sell or
            advise on medicines and have no link with the companies that make them.
          </p>
        </div>
      </section>

      <section className="border-t border-white/[0.06] py-14 md:py-20">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="text-2xl font-bold text-white md:text-3xl">What strength training changed in a 40-week trial</h2>
          <p className="mt-3 leading-relaxed text-gray-400">
            120 adults aged 50 to 70 took tirzepatide. Half also did three supervised strength sessions a week. Both groups lost
            about the same weight, but the group that trained kept more lean tissue and got stronger.
          </p>
          <div className="mt-8 overflow-x-auto rounded-2xl border border-white/[0.08]" tabIndex={0} role="region" aria-label="Trial results">
            <table className="w-full">
              <thead className="border-b border-white/[0.08] bg-white/[0.03]">
                <tr>
                  <th scope="col" className={th}>Average change</th>
                  <th scope="col" className={`${th} text-right`}>Medicine only</th>
                  <th scope="col" className={`${th} text-right`}>With strength training</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {TRIAL_ROWS.map((r) => (
                  <tr key={r.measure}>
                    <th scope="row" className="px-4 py-3 text-left text-sm font-medium text-white">{r.measure}</th>
                    <td className={`${td} text-right tabular-nums`}>{r.alone}</td>
                    <td className={`${td} text-right font-semibold tabular-nums text-white`}>{r.withTraining}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-gray-400">
            Source: <a href={TREX.url} target="_blank" rel="noopener noreferrer" className={link}>{TREX.cite}</a>. These people trained
            in groups in a gym, not over video, and none had diabetes or heart disease, so your results may differ.
          </p>
        </div>
      </section>

      <section className="border-t border-white/[0.06] py-14 md:py-20">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-white md:text-3xl">A sample week</h2>
            <p className="mt-3 leading-relaxed text-gray-400">
              A <a href={ADVISORY.url} target="_blank" rel="noopener noreferrer" className={link}>2025 joint advisory</a> recommends
              strength training at least 3 times a week, plus at least 150 minutes of moderate activity. This week does both. If you
              are new to exercise, build up to it.
            </p>
            <dl className="mt-6 divide-y divide-white/[0.06]">
              {WEEK.map((w) => (
                <div key={w.day} className="flex gap-6 py-3">
                  <dt className="w-10 text-sm font-medium text-white">{w.day}</dt>
                  <dd className="text-sm text-gray-300">{w.focus}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white md:text-3xl">When the week doesn&apos;t go to plan</h2>
            <p className="mt-3 leading-relaxed text-gray-400">Your coach is live on the call, so the session can change with how you feel that day.</p>
            <dl className="mt-6 divide-y divide-white/[0.06]">
              {ADJUSTMENTS.map((a) => (
                <div key={a.title} className="py-4">
                  <dt className="font-semibold text-white">{a.title}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-gray-400">{a.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="border-t border-white/[0.06] py-14 md:py-20">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="text-2xl font-bold text-white md:text-3xl">Protein when you can&apos;t eat much</h2>
          <p className="mt-3 leading-relaxed text-gray-400">
            The same advisory gives 80 to 120 g of protein a day as a simple target. With a small appetite, portions like these help
            most. If you have kidney disease, ask your doctor how much protein is right for you.
          </p>
          <div className="mt-8 overflow-x-auto rounded-2xl border border-white/[0.08]" tabIndex={0} role="region" aria-label="Protein in small portions">
            <table className="w-full">
              <thead className="border-b border-white/[0.08] bg-white/[0.03]">
                <tr>
                  <th scope="col" className={th}>Food</th>
                  <th scope="col" className={th}>Portion</th>
                  <th scope="col" className={`${th} text-right`}>Protein</th>
                  <th scope="col" className={`${th} text-right`}>Calories</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {proteinRows().map((r) => (
                  <tr key={r.slug}>
                    <th scope="row" className="px-4 py-3 text-left text-sm font-medium text-white">{r.name}</th>
                    <td className={td}>{r.portion}</td>
                    <td className={`${td} whitespace-nowrap text-right font-semibold tabular-nums text-white`}>{r.protein} g</td>
                    <td className={`${td} text-right tabular-nums`}>{r.kcal}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-gray-400">
            Vegetarian or Jain? See <Link href="/vegetarian-personal-trainer" className={link}>protein from vegetarian food</Link>.
          </p>
        </div>
      </section>

      <section className="border-t border-white/[0.06] py-14 md:py-20">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-white md:text-3xl">What stays with your doctor</h2>
            <ul className="mt-6 list-disc space-y-3 pl-5 leading-relaxed text-gray-300 marker:text-gray-500">
              <li>Agreeing that you are ready to start exercise, and any limits.</li>
              <li>Your medicine, its dose, and when to stop. Your coach will never ask you to change it.</li>
              <li>Low blood sugar, which is more likely if you also take insulin or other diabetes medicines.</li>
              <li>Vomiting or diarrhoea that won&apos;t settle. It can dehydrate you, so skip training until you are better.</li>
            </ul>
            <div className="mt-6 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5">
              <h3 className="font-semibold text-white">Stop and get medical help now</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-300">
                If you have severe pain in your stomach or back that does not go away. It can be a sign of an inflamed pancreas, a
                serious side effect of these medicines.
              </p>
              <p className="mt-3 text-sm text-gray-400">
                Source: NHS on <a href={NHS_SEMAGLUTIDE} target="_blank" rel="noopener noreferrer" className={link}>semaglutide</a> and{' '}
                <a href={NHS_TIRZEPATIDE} target="_blank" rel="noopener noreferrer" className={link}>tirzepatide</a>
              </p>
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white md:text-3xl">What it costs in your currency</h2>
            <p className="mt-3 leading-relaxed text-gray-400">
              36 live sessions over 3 months, three a week, with a diet plan. Today&apos;s price, converted at {FX_AS_OF} rates.
            </p>
            <dl className="mt-6 divide-y divide-white/[0.06]">
              {prices.map((r) => (
                <div key={r.country.slug} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-3">
                  <dt className="text-sm font-medium text-white">{r.country.country}</dt>
                  <dd className="text-sm text-gray-300">
                    <span className="font-semibold text-white">{r.now}</span>, about {r.perSession} a session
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
          <h2 className="text-2xl font-bold text-white md:text-3xl">Questions about training on a GLP-1 medicine</h2>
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
          <h2 className="text-3xl font-bold text-white md:text-4xl">Start with a free consultation</h2>
          <p className="mb-8 mt-3 leading-relaxed text-gray-300">
            Tell us your goal, your training experience and your city. You can share details about your medicine with your coach in the consultation.
          </p>
          <ConsultationForm source="GLP-1 page" dialCode="+" whatsappHref={WHATSAPP} />
          <div className="mt-12 text-left">
            <h3 className="mb-3 text-sm font-semibold text-gray-400">Keep reading</h3>
            <div className="flex flex-wrap gap-x-6 text-sm [&>a]:inline-flex [&>a]:min-h-[44px] [&>a]:items-center [&>a]:text-brand-blue">
              <Link href="/online-personal-trainer">Live 1:1 personal training</Link>
              <Link href="/online-personal-trainer/for/weight-loss">Training for weight loss</Link>
              <Link href="/online-personal-trainer/for/diabetes">Training with diabetes</Link>
              <Link href="/personal-training-sessions-per-week">3 or 6 sessions a week?</Link>
              <Link href="/online-personal-trainer-time-zones">Session times by city</Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
