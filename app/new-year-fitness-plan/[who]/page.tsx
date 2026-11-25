import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnnouncementBar from '@/components/AnnouncementBar';
import ConsultationForm from '@/components/ConsultationForm';
import NewYearGoalCalculator from '@/components/NewYearGoalCalculator';
import { ApproachTable, CheckpointTable, NyFaqList, PhaseList, PlanPicks, ResearchBlock } from '@/components/NewYearSections';
import { NY_AUDIENCES, NY_BASE, NY_UPDATED, YEAR, dietLinks, getNyAudience, newYearIssues, workoutLink } from '@/lib/newYearFitness';
import { getGoalBySlug } from '@/lib/ptGoals';
import { ABROAD_COUNTRIES, bare } from '@/lib/newYearAbroad';

export function generateStaticParams() {
  const issues = newYearIssues();
  if (issues.length) throw new Error(`New Year pages failed checks:\n${issues.join('\n')}`);
  return NY_AUDIENCES.map((a) => ({ who: a.slug }));
}

export function generateMetadata({ params }: { params: { who: string } }): Metadata {
  const a = getNyAudience(params.who);
  if (!a) return {};
  const url = `${NY_BASE}/${a.slug}`;
  return {
    title: a.metaTitle,
    description: a.metaDescription,
    keywords: a.keywords,
    openGraph: { title: `${a.metaTitle} | Coach Himanshu`, description: a.metaDescription, url, type: 'article', images: ['/opengraph-image'] },
    twitter: { card: 'summary_large_image', title: `${a.metaTitle} | Coach Himanshu`, description: a.metaDescription },
    alternates: { canonical: url },
  };
}

export default function NewYearAudiencePage({ params }: { params: { who: string } }) {
  const a = getNyAudience(params.who);
  if (!a) notFound();
  const url = `${NY_BASE}/${a.slug}`;
  const restart = a.slug === 'restart';
  const workout = a.workoutPlans.map(workoutLink).filter(Boolean) as { href: string; label: string }[];
  const diet = dietLinks(a.dietKcal);
  const goal = getGoalBySlug(a.coachingGoal)!;
  const siblings = NY_AUDIENCES.filter((x) => x.slug !== a.slug);
  const wa = `https://wa.me/917303484648?text=${encodeURIComponent(`Hi Coach Himanshu! I want help with my ${a.navLabel.toLowerCase()}.`)}`;

  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: `${a.h1} ${a.h1Accent}`,
    url,
    inLanguage: 'en',
    dateModified: NY_UPDATED,
    isPartOf: { '@id': 'https://coachhimanshu.com/#website' },
    author: { '@type': 'Person', '@id': 'https://coachhimanshu.com/#coach', name: 'Coach Himanshu' },
    publisher: { '@id': 'https://coachhimanshu.com/#organization' },
    audience: { '@type': 'Audience', audienceType: a.name },
    citation: ['https://doi.org/10.1002/jclp.1151', 'https://doi.org/10.1371/journal.pone.0234097'],
    speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#ny-answer'] },
  };
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: a.faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
  };
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://coachhimanshu.com' },
      { '@type': 'ListItem', position: 2, name: 'New Year Fitness Plan', item: NY_BASE },
      { '@type': 'ListItem', position: 3, name: a.navLabel, item: url },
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
            <span className="text-gray-400">{a.name}</span>
          </nav>
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight text-white">
            {a.h1} <span className="text-brand-blue">{a.h1Accent}</span>
          </h1>
          <p className="mt-3 text-sm text-gray-500">By Coach Himanshu, NASM certified · {YEAR} plan</p>
          <p className="mt-6 text-gray-300 md:text-lg leading-relaxed">{a.intro}</p>
          <div id="ny-answer" className="mt-6 rounded-2xl border border-white/[0.08] bg-brand-navy-light/60 p-5 md:p-6">
            <p className="font-semibold text-white">{a.faqs[0].question}</p>
            <p className="mt-2 text-gray-300 leading-relaxed">{a.faqs[0].answer}</p>
          </div>
        </div>
      </section>

      <section className="border-y border-white/[0.06] py-16">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="mb-8 text-2xl md:text-3xl font-bold text-white">{restart ? 'The Restart Plan' : 'What This Plan Focuses On'}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {a.focus.map((f) => (
              <div key={f.title} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
                <h3 className="mb-2 font-semibold text-white">{f.title}</h3>
                <p className="text-sm leading-relaxed text-gray-400">{f.text}</p>
              </div>
            ))}
          </div>
          {a.slug === 'nri' && (
            <div className="mt-8">
              <h3 className="mb-3 font-semibold text-white">Plans for your country</h3>
              <div className="flex flex-wrap gap-2">
                {ABROAD_COUNTRIES.map((c) => (
                  <Link key={c.slug} href={`/new-year-fitness-plan/in/${c.slug}`} className="rounded-full border border-white/10 px-3 py-1.5 text-sm text-gray-300 hover:border-brand-blue/50 hover:text-white">
                    {bare(c)}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="mb-6 text-2xl md:text-3xl font-bold text-white">{restart ? 'After the Restart: the 12-Week Plan' : 'Your 12 Weeks'}</h2>
          <PhaseList workout={workout} diet={diet} />
        </div>
      </section>

      <section className="border-y border-white/[0.06] py-16">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="mb-2 text-2xl md:text-3xl font-bold text-white">Is Your Goal Realistic?</h2>
          <p className="mb-6 text-gray-400">Enter your weight, your goal and your date.</p>
          <NewYearGoalCalculator year={YEAR} />
          <div className="mt-8">
            <CheckpointTable />
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="mb-6 text-2xl md:text-3xl font-bold text-white">Make the Resolution Stick</h2>
          <ResearchBlock />
          <div className="mt-8">
            <ApproachTable />
          </div>
        </div>
      </section>

      <section className="border-y border-white/[0.06] py-16">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="mb-2 text-2xl md:text-3xl font-bold text-white">Want a Coach to Keep You on Track?</h2>
          <p className="mb-6 text-gray-400">
            Weekly check-ins are what carry a plan past January.{' '}
            <Link href={`/online-personal-trainer/for/${goal.slug}`} className="text-brand-blue hover:underline">
              Live 1-on-1 training for {goal.name.toLowerCase()}
            </Link>
            .
          </p>
          <PlanPicks />
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="mb-8 text-center text-2xl md:text-3xl font-bold text-white">{a.navLabel}: FAQs</h2>
          <NyFaqList faqs={a.faqs} />
          <p className="mt-8 text-center text-sm text-gray-400">
            {[...a.related, { href: '/new-year-fitness-plan', label: `New Year fitness plan ${YEAR}` }].map((r) => (
              <span key={r.href}>
                <Link href={r.href} className="text-brand-blue hover:underline">{r.label}</Link>
                {' · '}
              </span>
            ))}
            {siblings.map((s, i) => (
              <span key={s.slug}>
                <Link href={`/new-year-fitness-plan/${s.slug}`} className="text-brand-blue hover:underline">{s.navLabel}</Link>
                {i < siblings.length - 1 ? ' · ' : ''}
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
          <h2 className="mb-2 text-center text-2xl md:text-3xl font-bold text-white">{restart ? 'Restart With a Coach' : `Start ${YEAR} With a Coach`}</h2>
          <p className="mb-8 text-center text-gray-400">Free consultation. Tell us your goal and get a plan for it before you pay anything.</p>
          <ConsultationForm source={`New Year: ${a.navLabel}`} whatsappHref={wa} />
        </div>
      </section>

      <Footer />

      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-white/[0.08] bg-brand-navy/95 p-3 backdrop-blur">
        <a href="#consultation" className="flex w-full items-center justify-center rounded-xl bg-brand-blue py-3.5 font-bold text-white hover:bg-brand-blue-dark">
          {restart ? 'Restart With a Coach' : `Get My ${YEAR} Plan`}
        </a>
      </div>
    </div>
  );
}
