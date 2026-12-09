import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnnouncementBar from '@/components/AnnouncementBar';
import ConsultationForm from '@/components/ConsultationForm';
import {
  IFTAR_FOODS,
  IFTAR_ROWS,
  LIGHTER_IFTAR,
  RAMADAN,
  RAMADAN_FAQS,
  RAMADAN_SWEETS,
  RAMADAN_UPDATED,
  RAMADAN_UPDATED_LABEL,
  RAMADAN_URL,
  SUHOOR_FOODS,
  SWAPS,
  TRAINING_WINDOWS,
  TYPICAL_IFTAR,
  WEEKS,
  type RamadanRow,
} from '@/lib/ramadanFitness';

const WHATSAPP_CONSULT =
  'https://wa.me/917303484648?text=Hi%20Coach%20Himanshu!%20I%20read%20your%20Ramadan%20fitness%20plan%20and%20want%20a%20free%20consultation.';

const Y = RAMADAN.year;
const title = `Ramadan ${Y} Fitness Plan: When to Work Out, Iftar & Suhoor Calories`;
const description = `Ramadan ${Y} is expected to start on ${RAMADAN.startLabel}. Best time to work out while fasting, iftar times by city, calories in dates, samosas, haleem and biryani, a lighter iftar (${LIGHTER_IFTAR.kcal.toLocaleString('en-IN')} vs ${TYPICAL_IFTAR.kcal.toLocaleString('en-IN')} kcal) and a 4-week plan.`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    `ramadan ${Y}`,
    'ramadan workout plan',
    'best time to workout during ramadan',
    'exercise while fasting ramadan',
    'ramadan diet plan for weight loss',
    'iftar calories',
    'suhoor ideas high protein',
    'calories in dates',
    'how to lose weight in ramadan',
    'ramadan fitness plan',
  ],
  openGraph: { title: `${title} | Coach Himanshu`, description, url: RAMADAN_URL, type: 'article', images: ['/opengraph-image'] },
  twitter: { card: 'summary_large_image', title: `${title} | Coach Himanshu`, description },
  alternates: { canonical: RAMADAN_URL },
};

const th = 'py-3 px-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-400';
const td = 'py-3 px-4 text-sm text-gray-200';

function FoodTable({ rows, caption, protein }: { rows: RamadanRow[]; caption: string; protein?: boolean }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-xl border border-white/10">
      <table className="w-full min-w-[560px]">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-white/[0.03]">
          <tr>
            <th className={th}>Food</th>
            <th className={th}>Serving</th>
            <th className={th}>Calories</th>
            <th className={th}>Protein</th>
            <th className={th}>{protein ? 'Calories per 100 g' : 'Sugar'}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {rows.map((r) => (
            <tr key={`${r.slug}-${r.serving}`}>
              <td className={td}>
                <Link href={`/calories/${r.slug}`} className="font-medium text-white hover:text-brand-blue">
                  {r.name}
                </Link>
              </td>
              <td className={`${td} text-gray-400`}>{r.serving}</td>
              <td className={`${td} font-semibold text-white`}>{r.kcal} kcal</td>
              <td className={td}>{r.protein} g</td>
              <td className={td}>{protein ? `${r.per100} kcal` : `${r.sugar} g`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function IstCell({ time, night }: { time: string; night: boolean }) {
  return night ? (
    <span className="text-gray-500">
      {time} <span className="text-xs">(late night in India)</span>
    </span>
  ) : (
    <span>{time}</span>
  );
}

export default function RamadanFitnessPage() {
  const dubai = IFTAR_ROWS.find((r) => r.city === 'Dubai')!;

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${RAMADAN_URL}#article`,
    headline: title,
    description,
    url: RAMADAN_URL,
    inLanguage: 'en',
    datePublished: RAMADAN_UPDATED,
    dateModified: RAMADAN_UPDATED,
    isPartOf: { '@id': 'https://coachhimanshu.com/#website' },
    author: { '@type': 'Person', '@id': 'https://coachhimanshu.com/#coach', name: 'Coach Himanshu' },
    publisher: { '@id': 'https://coachhimanshu.com/#organization' },
    about: [
      { '@type': 'Thing', name: 'Ramadan' },
      { '@type': 'Thing', name: 'Exercise while fasting' },
      { '@type': 'Thing', name: 'Iftar' },
      { '@type': 'Thing', name: 'Suhoor' },
    ],
    speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#ramadan-answer'] },
  };

  const howToSchema = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: `How to stay fit during Ramadan ${Y}`,
    description: 'A 4-week training plan for the month of fasting.',
    step: WEEKS.map((w, i) => ({ '@type': 'HowToStep', position: i + 1, name: `${w.week}: ${w.focus}`, text: w.plan })),
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: RAMADAN_FAQS.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://coachhimanshu.com' },
      { '@type': 'ListItem', position: 2, name: 'Workout Plans', item: 'https://coachhimanshu.com/workout-plans' },
      { '@type': 'ListItem', position: 3, name: `Ramadan ${Y} Fitness Plan`, item: RAMADAN_URL },
    ],
  };

  return (
    <div className="min-h-screen bg-brand-navy">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <AnnouncementBar />
      <Navbar />

      {/* Answer first */}
      <section className="relative pt-28 pb-8 md:pt-36 md:pb-10">
        <div className="max-w-4xl mx-auto px-4">
          <nav className="mb-4 text-xs text-gray-500" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-gray-300">Home</Link>
            <span className="mx-1.5">/</span>
            <Link href="/workout-plans" className="hover:text-gray-300">Workout Plans</Link>
            <span className="mx-1.5">/</span>
            <span className="text-gray-400">Ramadan {Y}</span>
          </nav>
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight text-white">
            Ramadan {Y} Fitness Plan: <span className="text-emerald-300">Training and Eating While Fasting</span>
          </h1>
          <p className="mt-3 text-sm text-gray-500">
            Updated <time dateTime={RAMADAN_UPDATED}>{RAMADAN_UPDATED_LABEL}</time> · By Coach Himanshu, NASM certified ·
            Food figures from Indian and USDA food composition data
          </p>

          <div id="ramadan-answer" className="mt-6 rounded-2xl border border-emerald-400/25 bg-brand-navy-light p-5 md:p-6">
            <p className="text-gray-200 md:text-lg leading-relaxed">
              Ramadan {Y} is expected to begin on <strong className="text-white">{RAMADAN.startLabel}</strong>, with Eid
              al-Fitr on {RAMADAN.eidLabel} (subject to the moon sighting). The best time for strength training is{' '}
              <strong className="text-white">1.5–2 hours after iftar</strong>; keep anything before iftar light, like
              walking. Eat protein at both suhoor and iftar, drink water between iftar and suhoor, and go easy on fried
              snacks: a typical iftar spread comes to about{' '}
              <strong className="text-white">{TYPICAL_IFTAR.kcal.toLocaleString('en-IN')} kcal</strong>, a lighter one
              about <strong className="text-white">{LIGHTER_IFTAR.kcal.toLocaleString('en-IN')} kcal</strong>.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { value: RAMADAN.startLabel.replace(` ${Y}`, ''), label: `Expected first day of Ramadan ${Y}` },
              { value: 'After iftar', label: 'Best time for strength training' },
              { value: `${(TYPICAL_IFTAR.kcal - LIGHTER_IFTAR.kcal).toLocaleString('en-IN')} kcal`, label: 'Saved by a lighter iftar' },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-white/10 bg-brand-navy-light p-4">
                <div className="text-xl font-bold text-white">{s.value}</div>
                <div className="mt-1 text-xs text-gray-400">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* When to train */}
      <section className="pb-12">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white">When to work out during Ramadan</h2>
          <p className="mt-2 text-gray-400">
            Four windows work. Which one suits you depends on your evenings, your prayers and how you feel late in the fast.
          </p>
          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
            {TRAINING_WINDOWS.map((w) => (
              <div key={w.when} className="rounded-xl border border-white/10 bg-brand-navy-light p-5">
                <div className="font-semibold text-white">{w.when}</div>
                <div className="mt-1 text-xs font-medium uppercase tracking-wide text-emerald-300">{w.best}</div>
                <p className="mt-2 text-sm text-gray-300">{w.how}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Iftar times */}
      <section className="pb-12">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white">Iftar times and workout slots by city</h2>
          <p className="mt-2 max-w-3xl text-gray-400">
            Sunset on the first and last expected day of Ramadan {Y}, with a 45-minute session that ends about half an
            hour before iftar, and one about two hours after it, shown in your time and in India time for live sessions.
            Computed from each city&apos;s position; follow your local mosque timetable for the exact iftar time.
          </p>
          <div className="mt-4 overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full min-w-[820px]">
              <caption className="sr-only">Iftar times and workout slots during Ramadan {Y}</caption>
              <thead className="bg-white/[0.03]">
                <tr>
                  <th className={th}>City</th>
                  <th className={th}>Iftar, day 1</th>
                  <th className={th}>Iftar, last day</th>
                  <th className={th}>Before iftar (local / India)</th>
                  <th className={th}>After iftar (local / India)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {IFTAR_ROWS.map((r) => (
                  <tr key={r.city}>
                    <td className={td}>
                      {r.href ? (
                        <Link href={r.href} className="font-medium text-white hover:text-brand-blue">{r.city}</Link>
                      ) : (
                        <span className="font-medium text-white">{r.city}</span>
                      )}
                      <span className="block text-xs text-gray-500">{r.region}</span>
                    </td>
                    <td className={`${td} font-semibold text-white`}>{r.firstSunset}</td>
                    <td className={td}>{r.lastSunset}</td>
                    <td className={td}>
                      {r.preIftar}
                      {r.region !== 'India' && (
                        <span className="block text-xs text-gray-400">
                          <IstCell time={r.preIftarIst} night={r.preIftarNight} /> IST
                        </span>
                      )}
                    </td>
                    <td className={td}>
                      {r.postIftar}
                      {r.region !== 'India' && (
                        <span className="block text-xs text-gray-400">
                          <IstCell time={r.postIftarIst} night={r.postIftarNight} /> IST
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-gray-400">
            In Dubai, for example, a light session at {dubai.preIftar} ends before a {dubai.firstSunset} iftar, and a
            strength session at {dubai.postIftar} is {dubai.postIftarIst} in India. Slots marked late night in India can
            still be arranged: ask on WhatsApp.
          </p>
        </div>
      </section>

      {/* Iftar foods */}
      <section className="pb-12">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white">Iftar food calories</h2>
          <p className="mt-2 text-gray-400">
            From India and Pakistan to the Gulf, sorted from lightest to heaviest per serving. Lentil soup, kebabs and
            haleem bring protein; fried snacks and sharbat mostly bring calories.
          </p>
          <FoodTable rows={IFTAR_FOODS} caption="Calories in iftar foods" />

          <h3 className="mt-8 text-xl font-semibold text-white">Ramadan and Eid sweets</h3>
          <FoodTable rows={RAMADAN_SWEETS} caption="Calories in Ramadan and Eid sweets" />
        </div>
      </section>

      {/* Two iftars */}
      <section className="pb-12">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white">A typical iftar vs a lighter one</h2>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {[
              { name: 'Typical iftar evening', meal: TYPICAL_IFTAR, accent: 'border-white/10' },
              { name: 'Lighter iftar', meal: LIGHTER_IFTAR, accent: 'border-emerald-400/30' },
            ].map(({ name, meal, accent }) => (
              <div key={name} className={`rounded-2xl border ${accent} bg-brand-navy-light p-5`}>
                <h3 className="font-semibold text-white">{name}</h3>
                <ul className="mt-3 divide-y divide-white/5">
                  {meal.items.map((i) => (
                    <li key={i.label} className="flex items-baseline justify-between gap-4 py-2 text-sm">
                      <span className="text-gray-300">{i.label}</span>
                      <span className="font-semibold text-white">{i.kcal} kcal</span>
                    </li>
                  ))}
                  <li className="flex items-baseline justify-between gap-4 py-2">
                    <span className="font-semibold text-white">Total</span>
                    <span className="text-lg font-bold text-white">{meal.kcal.toLocaleString('en-IN')} kcal</span>
                  </li>
                </ul>
                <p className="mt-1 text-xs text-gray-400">{meal.protein} g protein</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-gray-400">
            The lighter iftar still starts with dates and keeps the foods people look forward to. It saves about{' '}
            {(TYPICAL_IFTAR.kcal - LIGHTER_IFTAR.kcal).toLocaleString('en-IN')} kcal a night with more protein, which
            over 30 nights is the difference between gaining weight in Ramadan and losing it. Find your own daily target
            with the <Link href="/tools/tdee-calculator" className="text-brand-blue hover:underline">TDEE calculator</Link>.
          </p>
        </div>
      </section>

      {/* Suhoor */}
      <section className="pb-12">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white">Suhoor: foods that keep you full</h2>
          <p className="mt-2 text-gray-400">
            Sorted by protein. Build suhoor from one or two protein foods, a slow carb and water, and skip very salty,
            fried or sugary food, which makes the afternoon thirstier.
          </p>
          <FoodTable rows={SUHOOR_FOODS} caption="Protein and calories in suhoor foods" protein />
          <p className="mt-4 text-sm text-gray-400">
            Example suhoor: 2 boiled eggs, 2 rotis or a bowl of oats, a katori of dahi and a banana, with two glasses of
            water. Check your daily protein with the{' '}
            <Link href="/tools/protein-calculator" className="text-brand-blue hover:underline">protein calculator</Link>.
          </p>
        </div>
      </section>

      {/* Swaps */}
      <section className="pb-12">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white">Easy Ramadan swaps</h2>
          <p className="mt-2 text-gray-400">
            Every swap is lighter per serving and no denser per 100 g, so you are not just eating a smaller portion of
            something heavier.
          </p>
          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
            {SWAPS.map((s) => (
              <div key={s.from.slug} className="rounded-xl border border-white/10 bg-brand-navy-light p-5">
                <div className="flex flex-wrap items-baseline gap-x-2 text-white">
                  <Link href={`/calories/${s.from.slug}`} className="font-semibold hover:text-brand-blue">{s.from.name}</Link>
                  <span className="text-gray-500">→</span>
                  <Link href={`/calories/${s.to.slug}`} className="font-semibold hover:text-brand-blue">{s.to.name}</Link>
                </div>
                <div className="mt-1 text-sm text-gray-400">
                  {s.from.serving}, {s.from.kcal} kcal → {s.to.serving}, {s.to.kcal} kcal ·{' '}
                  <span className="font-semibold text-emerald-400">saves {s.saves} kcal ({s.savesPct}%)</span>
                </div>
                <p className="mt-2 text-sm text-gray-300">{s.why}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4 weeks */}
      <section className="pb-12">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white">A 4-week Ramadan training plan</h2>
          <p className="mt-2 text-gray-400">
            The goal for the month is to keep your strength and habits, not to set records. Use any of the{' '}
            <Link href="/workout-plans" className="text-brand-blue hover:underline">free workout plans</Link> at lower
            volume, or the <Link href="/workout-plans/home-workout-plan-without-equipment" className="text-brand-blue hover:underline">home workout plan</Link>{' '}
            if the gym does not fit around iftar.
          </p>
          <ol className="mt-5 space-y-3">
            {WEEKS.map((w) => (
              <li key={w.week} className="rounded-xl border border-white/10 bg-brand-navy-light p-5">
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <span className="font-semibold text-white">{w.week}</span>
                  <span className="text-xs font-medium uppercase tracking-wide text-emerald-300">{w.focus}</span>
                </div>
                <p className="mt-2 text-sm text-gray-300">{w.plan}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Safety */}
      <section className="pb-12">
        <div className="max-w-4xl mx-auto px-4">
          <div className="rounded-2xl border border-amber-400/25 bg-amber-500/[0.04] p-5 md:p-6">
            <h2 className="text-xl md:text-2xl font-bold text-white">Check with your doctor first if</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-gray-300">
              <li>you have diabetes, especially type 1 or diabetes that is not well controlled</li>
              <li>you have a heart condition, high blood pressure or kidney disease, or take regular medication</li>
              <li>you are pregnant or breastfeeding</li>
            </ul>
            <p className="mt-3 text-sm text-gray-400">
              During any session, stop and break your fast if you feel dizzy, faint, confused or unwell. Vigorous
              exercise on an empty stomach can cause low blood sugar, which is why hard training belongs after iftar.
              Living with diabetes? See{' '}
              <Link href="/online-personal-trainer/for/diabetes" className="text-brand-blue hover:underline">personal training for diabetes</Link>.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="pb-12">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white">Ramadan fitness: common questions</h2>
          <div className="mt-5 space-y-3">
            {RAMADAN_FAQS.map((f) => (
              <details key={f.question} className="group rounded-xl border border-white/10 bg-brand-navy-light p-5">
                <summary className="cursor-pointer list-none font-semibold text-white">{f.question}</summary>
                <p className="mt-3 text-sm leading-relaxed text-gray-300">{f.answer}</p>
              </details>
            ))}
          </div>
          <p className="mt-5 text-sm text-gray-400">
            Look up any other food in the <Link href="/calories" className="text-brand-blue hover:underline">food calorie library</Link>,
            or see how coaching works from{' '}
            <Link href="/online-fitness-coach" className="text-brand-blue hover:underline">the Gulf, the UK and 20 other countries</Link>.
          </p>
        </div>
      </section>

      {/* Convert */}
      <section className="pb-16">
        <div className="max-w-3xl mx-auto px-4">
          <div className="rounded-2xl border border-brand-blue/20 bg-gradient-to-r from-brand-blue/10 to-brand-navy-light p-6 text-center">
            <h2 className="text-xl md:text-2xl font-bold text-white">Want a Ramadan plan built around your day?</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-gray-300">
              Coach Himanshu plans your training around iftar, taraweeh and suhoor, and your meals around the food your
              family actually cooks, with live 1-on-1 sessions at your local time. Start with a free consultation.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <a
                href={WHATSAPP_CONSULT}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-gradient-to-r from-brand-blue to-blue-500 px-6 py-3 font-semibold text-white shadow-lg shadow-brand-blue/25 hover:-translate-y-0.5 transition-transform"
              >
                Free consultation on WhatsApp
              </a>
              <Link href="/online-personal-trainer" className="rounded-xl border border-white/15 px-6 py-3 font-semibold text-white hover:bg-white/5 transition-colors">
                Live 1:1 coaching
              </Link>
            </div>
          </div>
          <div className="mt-8">
            <ConsultationForm source="Ramadan fitness plan" whatsappHref={WHATSAPP_CONSULT} />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
