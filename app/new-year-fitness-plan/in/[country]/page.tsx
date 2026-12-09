import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnnouncementBar from '@/components/AnnouncementBar';
import ConsultationForm from '@/components/ConsultationForm';
import NewYearGoalCalculator from '@/components/NewYearGoalCalculator';
import { ApproachTable, CheckpointTable, NyFaqList, PhaseList } from '@/components/NewYearSections';
import { NY_BASE, NY_UPDATED, YEAR, checkpoints, dietLinks } from '@/lib/newYearFitness';
import { ABROAD_COUNTRIES, abroadPage, abroadUrl, bare, globalCityUrl, newYearAbroadIssues, plainName } from '@/lib/newYearAbroad';
import { FX_AS_OF } from '@/lib/countries';

export function generateStaticParams() {
  const issues = newYearAbroadIssues();
  if (issues.length) throw new Error(`New Year country pages failed checks:\n${issues.join('\n')}`);
  return ABROAD_COUNTRIES.map((c) => ({ country: c.slug }));
}

export function generateMetadata({ params }: { params: { country: string } }): Metadata {
  const p = abroadPage(params.country);
  if (!p) return {};
  const n = bare(p.c);
  const title = `New Year Fitness Plan for Indians in ${p.c.name} (${YEAR})`;
  const description = `A 12-week New Year plan for Indians in ${p.c.name}: Indian diet from local groceries, workouts that suit January there, live coaching on your time. From ${p.prices[0].local}.`;
  const url = abroadUrl(p.c);
  return {
    title,
    description,
    keywords: [`new year fitness plan ${n.toLowerCase()}`, `indian fitness coach ${n.toLowerCase()}`, `online fitness coach for indians in ${n.toLowerCase()}`, `indian diet plan ${n.toLowerCase()}`, `weight loss ${n.toLowerCase()} ${YEAR}`],
    openGraph: { title: `${title} | Coach Himanshu`, description, url, type: 'article', images: ['/opengraph-image'] },
    twitter: { card: 'summary_large_image', title: `${title} | Coach Himanshu`, description },
    alternates: { canonical: url },
  };
}

export default function NewYearCountryPage({ params }: { params: { country: string } }) {
  const p = abroadPage(params.country);
  if (!p) notFound();
  const { c, copy } = p;
  const n = c.name;
  const short = bare(c);
  const url = abroadUrl(c);
  const cp = checkpoints();
  const diet = dietLinks([1800, 2000]);
  const wa = `https://wa.me/917303484648?text=${encodeURIComponent(`Hi Coach Himanshu! I live in ${short} and want a New Year ${YEAR} fitness plan.`)}`;
  const others = ABROAD_COUNTRIES.filter((x) => x.slug !== c.slug);

  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: `New Year Fitness Plan for Indians in ${n} (${YEAR})`,
    url,
    inLanguage: c.hreflang,
    dateModified: NY_UPDATED,
    isPartOf: { '@id': 'https://coachhimanshu.com/#website' },
    author: { '@type': 'Person', '@id': 'https://coachhimanshu.com/#coach', name: 'Coach Himanshu' },
    publisher: { '@id': 'https://coachhimanshu.com/#organization' },
    about: { '@type': 'ExercisePlan', name: `12-week New Year fitness plan for Indians in ${n}`, activityFrequency: '3 to 4 strength sessions per week plus a daily step target' },
    spatialCoverage: { '@type': 'Country', name: c.country },
    citation: ['https://doi.org/10.1002/jclp.1151', 'https://doi.org/10.1371/journal.pone.0234097'],
    speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#ny-answer'] },
  };
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: p.faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
  };
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://coachhimanshu.com' },
      { '@type': 'ListItem', position: 2, name: 'New Year Fitness Plan', item: NY_BASE },
      { '@type': 'ListItem', position: 3, name: short, item: url },
    ],
  };

  return (
    <div className="min-h-screen bg-brand-navy">
      {[article, faqSchema, breadcrumb].map((s, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }} />
      ))}
      <AnnouncementBar />
      <Navbar />

      <section className="pt-28 pb-10 md:pt-36">
        <div className="mx-auto max-w-4xl px-4">
          <nav className="mb-4 text-xs text-gray-500" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-gray-300">Home</Link>
            <span className="mx-1.5">/</span>
            <Link href="/new-year-fitness-plan" className="hover:text-gray-300">New Year Fitness Plan</Link>
            <span className="mx-1.5">/</span>
            <span className="text-gray-400">{short}</span>
          </nav>
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight text-white">
            New Year Fitness Plan for Indians in {n}, <span className="text-brand-blue">{YEAR}</span>
          </h1>
          <p className="mt-3 text-sm text-gray-500">By Coach Himanshu, NASM certified · Online coaching in {n}</p>
          <p id="ny-answer" className="mt-6 text-gray-200 md:text-lg leading-relaxed">
            In {n}, {copy.january}. A plan that lasts trains three or four days a week, sets a daily step target
            and keeps an Indian diet you can cook from local groceries. At 0.5–1 kg a week that is about{' '}
            <strong className="text-white">{cp[2].range} from 1 January to 31 March</strong>. Personalised coaching for 12 weeks costs about{' '}
            <strong className="text-white">{p.prices[0].local}</strong>, with live sessions booked on your local time.
          </p>
        </div>
      </section>

      <section className="border-y border-white/[0.06] py-16">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="mb-8 text-2xl md:text-3xl font-bold text-white">January in {n}: How the Plan Adapts</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {copy.points.map((f) => (
              <div key={f.title} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
                <h3 className="mb-2 font-semibold text-white">{f.title}</h3>
                <p className="text-sm leading-relaxed text-gray-400">{f.text}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm leading-relaxed text-gray-400">{c.angle}</p>
          {p.ramadan && (
            <p className="mt-3 text-sm leading-relaxed text-gray-400">
              Ramadan {YEAR} is expected to begin {p.ramadan}. If you fast, or your office hours change, the plan moves training to after iftar and adjusts meals
              for the month. See the <Link href="/ramadan-fitness-plan" className="text-brand-blue hover:underline">Ramadan {YEAR} fitness plan</Link> for iftar times and workout slots.
            </p>
          )}
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="mb-6 text-2xl md:text-3xl font-bold text-white">Your 12 Weeks</h2>
          <PhaseList workout={p.workout} diet={diet} />
        </div>
      </section>

      <section className="border-y border-white/[0.06] py-16">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="mb-2 text-2xl md:text-3xl font-bold text-white">Is Your Goal Realistic?</h2>
          <p className="mb-6 text-gray-400">Enter your weight, your goal and your date, in kg or lb.</p>
          <NewYearGoalCalculator year={YEAR} />
          <div className="mt-8">
            <CheckpointTable />
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="mb-2 text-2xl md:text-3xl font-bold text-white">Coaching Prices in {c.currencyCode}</h2>
          <p className="mb-6 text-gray-400">
            Charged in rupees on an international card. Approximate {c.currencyCode} at {FX_AS_OF} rates; your bank converts at its own rate.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            {p.prices.map((x) => (
              <div key={x.name} className="rounded-2xl border border-white/10 bg-brand-navy-light/60 p-6">
                <div className="text-xs font-semibold uppercase tracking-wide text-brand-gold">{x.label}</div>
                <div className="mt-1 text-lg font-bold text-white">{x.name}</div>
                <div className="mt-1 text-2xl font-extrabold text-white">≈ {x.local}</div>
                <div className="mt-1 text-sm text-gray-400">{x.inr} · {x.detail}</div>
              </div>
            ))}
          </div>
          {p.slots.length > 0 && p.city && (
            <div className="mt-10">
              <h3 className="mb-2 text-xl font-bold text-white">Live Sessions on {plainName(p.city)} Time</h3>
              <p className="mb-4 text-sm text-gray-400">{p.gapSentence}</p>
              <div className="overflow-x-auto rounded-xl border border-white/10">
                <table className="w-full min-w-[420px]">
                  <thead>
                    <tr>
                      {[`Your time in ${plainName(p.city)}`, 'India time', ...(p.slots[0].istSummer ? ['India time (daylight saving)'] : [])].map((h) => (
                        <th key={h} className="py-2.5 px-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {p.slots.map((s) => (
                      <tr key={s.local}>
                        <td className="py-3 px-4 text-sm text-white">{s.local}</td>
                        <td className="py-3 px-4 text-sm text-gray-300">{s.ist}</td>
                        {s.istSummer && <td className="py-3 px-4 text-sm text-gray-300">{s.istSummer}</td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="border-y border-white/[0.06] py-16">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="mb-2 text-2xl md:text-3xl font-bold text-white">Write Your Resolution as Something to Do</h2>
          <p className="mb-6 text-gray-400">
            In a 2020 study of 1,066 people, resolutions worded as actions succeeded more often than ones worded as bans.{' '}
            <Link href="/new-year-fitness-plan" className="text-brand-blue hover:underline">The research</Link>.
          </p>
          <ApproachTable />
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="mb-8 text-center text-2xl md:text-3xl font-bold text-white">New Year Plan in {n}: FAQs</h2>
          <NyFaqList faqs={p.faqs} />
          <p className="mt-8 text-center text-sm text-gray-400">
            <Link href={`/online-fitness-coach/${c.slug}`} className="text-brand-blue hover:underline">Online fitness coach in {n}</Link>
            {p.cities.map((city) => (
              <span key={city.slug}>
                {' · '}
                <Link href={globalCityUrl(city).replace('https://coachhimanshu.com', '')} className="text-brand-blue hover:underline">{plainName(city)}</Link>
              </span>
            ))}
            {' · '}
            <Link href="/new-year-fitness-plan/nri" className="text-brand-blue hover:underline">New Year plan for NRIs</Link>
            {' · '}
            <Link href="/new-year-fitness-plan/restart" className="text-brand-blue hover:underline">Restart plan</Link>
          </p>
          <p className="mt-4 text-center text-xs text-gray-500">
            Other countries:{' '}
            {others.map((o, i) => (
              <span key={o.slug}>
                <Link href={`/new-year-fitness-plan/in/${o.slug}`} className="hover:text-gray-300">{bare(o)}</Link>
                {i < others.length - 1 ? ' · ' : ''}
              </span>
            ))}
          </p>
          <p className="mt-6 text-xs text-gray-500">
            General guidance for healthy adults. If you have a medical condition, are pregnant or have not exercised in a long time, check with your doctor first.
          </p>
        </div>
      </section>

      <section id="consultation" className="border-t border-white/[0.06] py-16 scroll-mt-24">
        <div className="mx-auto max-w-2xl px-4">
          <h2 className="mb-2 text-center text-2xl md:text-3xl font-bold text-white">Start {YEAR} With a Coach in {n}</h2>
          <p className="mb-8 text-center text-gray-400">Free consultation at a time that suits you. Tell us your goal and get a 12-week plan before you pay anything.</p>
          <ConsultationForm source={`New Year: ${c.country}`} dialCode={c.dialCode} placeName={c.name} whatsappHref={wa} />
        </div>
      </section>

      <Footer />

      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-white/[0.08] bg-brand-navy/95 p-3 backdrop-blur">
        <a href="#consultation" className="flex w-full items-center justify-center rounded-xl bg-brand-blue py-3.5 font-bold text-white hover:bg-brand-blue-dark">
          Get My {YEAR} Plan
        </a>
      </div>
    </div>
  );
}
