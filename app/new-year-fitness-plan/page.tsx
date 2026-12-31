import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnnouncementBar from '@/components/AnnouncementBar';
import ConsultationForm from '@/components/ConsultationForm';
import NewYearGoalCalculator from '@/components/NewYearGoalCalculator';
import { ApproachTable, CheckpointTable, NyFaqList, PhaseList, PlanPicks, ResearchBlock } from '@/components/NewYearSections';
import { ABROAD_COUNTRIES, bare } from '@/lib/newYearAbroad';
import { NY_AUDIENCES, NY_BASE, NY_UPDATED, YEAR, checkpoints, dietLinks, hubFaqs, workoutLink } from '@/lib/newYearFitness';

const cp = checkpoints();
const title = `New Year Fitness Plan ${YEAR}: 12-Week Plan + Goal Calculator`;
const description = `A free 12-week New Year fitness plan for ${YEAR}, with an Indian diet, gym or home workouts and a calculator for your goal date. Realistic loss: ${cp[2].range} by 31 March.`;
const WHATSAPP = `https://wa.me/917303484648?text=${encodeURIComponent(`Hi Coach Himanshu! I want a New Year ${YEAR} fitness plan built for me.`)}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [`new year fitness plan ${YEAR}`, 'new year resolution fitness', 'new year weight loss plan', `fitness resolution ${YEAR}`, '90 day fitness plan', 'how much weight can i lose by march'],
  openGraph: { title: `${title} | Coach Himanshu`, description, url: NY_BASE, type: 'article', images: ['/opengraph-image'] },
  twitter: { card: 'summary_large_image', title: `${title} | Coach Himanshu`, description },
  alternates: { canonical: NY_BASE },
};

export default function NewYearHub() {
  const faqs = hubFaqs();
  const workout = ['beginner-gym-workout-plan', 'fat-loss-workout-plan', 'home-workout-plan-without-equipment'].map(workoutLink).filter(Boolean) as { href: string; label: string }[];
  const diet = dietLinks([1500, 1800]);

  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${NY_BASE}#article`,
    headline: title,
    url: NY_BASE,
    inLanguage: 'en',
    dateModified: NY_UPDATED,
    isPartOf: { '@id': 'https://coachhimanshu.com/#website' },
    author: { '@type': 'Person', '@id': 'https://coachhimanshu.com/#coach', name: 'Coach Himanshu' },
    publisher: { '@id': 'https://coachhimanshu.com/#organization' },
    about: { '@type': 'ExercisePlan', name: `12-week New Year fitness plan ${YEAR}`, activityFrequency: '3 to 4 strength sessions per week plus daily walking' },
    citation: ['https://doi.org/10.1002/jclp.1151', 'https://doi.org/10.1371/journal.pone.0234097'],
    speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#ny-answer'] },
  };
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
  };
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://coachhimanshu.com' },
      { '@type': 'ListItem', position: 2, name: 'New Year Fitness Plan', item: NY_BASE },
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
            <span className="text-gray-400">New Year Fitness Plan</span>
          </nav>
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight text-white">
            New Year Fitness Plan {YEAR}: <span className="text-brand-blue">12 Weeks That Outlast January</span>
          </h1>
          <p className="mt-3 text-sm text-gray-500">By Coach Himanshu, NASM certified · Free plan and calculator</p>
          <p id="ny-answer" className="mt-6 text-gray-200 md:text-lg leading-relaxed">
            A New Year fitness plan works when it starts small, is written as actions rather than bans, and runs for 12 weeks instead of one burst in January.
            Train three or four days a week, walk daily, eat protein at every meal and aim for 0.5–1 kg a week: that is about{' '}
            <strong className="text-white">{cp[2].range} from 1 January to 31 March</strong>.
          </p>
        </div>
      </section>

      <section className="pb-16">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="mb-2 text-2xl md:text-3xl font-bold text-white">Is Your Goal Realistic?</h2>
          <p className="mb-6 text-gray-400">Enter your weight, your goal and your date.</p>
          <NewYearGoalCalculator year={YEAR} />
        </div>
      </section>

      <section className="border-y border-white/[0.06] py-16">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="mb-6 text-2xl md:text-3xl font-bold text-white">The 12-Week Plan</h2>
          <PhaseList workout={workout} diet={diet} />
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="mb-2 text-2xl md:text-3xl font-bold text-white">What Research Says About Resolutions</h2>
          <p className="mb-6 text-gray-400">Two studies that followed people after they made New Year resolutions.</p>
          <ResearchBlock />
          <h3 className="mt-10 mb-4 text-xl font-bold text-white">Write Your Resolution as Something to Do</h3>
          <ApproachTable />
          <p className="mt-6 text-gray-300">
            Need an idea? See <Link href="/new-year-fitness-resolutions" className="text-brand-blue underline">20 fitness resolutions and write yours in one sentence</Link>.
          </p>
        </div>
      </section>

      <section className="border-y border-white/[0.06] py-16">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="mb-6 text-2xl md:text-3xl font-bold text-white">How Much Can You Lose by When?</h2>
          <CheckpointTable />
          <Link
            href="/christmas-new-year-party-calories"
            className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 hover:border-brand-blue/40"
          >
            <span>
              <span className="block font-semibold text-white">Parties before 1 January?</span>
              <span className="block text-xs text-gray-400">Calories in plum cake, pegs, beer and party starters, with lighter swaps</span>
            </span>
            <span className="text-brand-blue" aria-hidden>→</span>
          </Link>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="mb-6 text-center text-2xl md:text-3xl font-bold text-white">Pick the Plan for You</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {NY_AUDIENCES.map((a) => (
              <Link key={a.slug} href={`/new-year-fitness-plan/${a.slug}`} className="rounded-2xl border border-white/10 p-5 hover:border-brand-blue/50 transition-colors">
                <div className="font-semibold text-white">{a.navLabel}</div>
                <p className="mt-1 text-sm text-gray-400 line-clamp-3">{a.intro}</p>
              </Link>
            ))}
          </div>
          <h3 className="mt-10 mb-4 text-center text-lg font-semibold text-white">Living Abroad? Your Country&apos;s Plan</h3>
          <div className="flex flex-wrap justify-center gap-2">
            {ABROAD_COUNTRIES.map((c) => (
              <Link key={c.slug} href={`/new-year-fitness-plan/in/${c.slug}`} className="rounded-full border border-white/10 px-3 py-1.5 text-sm text-gray-300 hover:border-brand-blue/50 hover:text-white">
                {bare(c)}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-white/[0.06] py-16">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="mb-2 text-2xl md:text-3xl font-bold text-white">Want It Built and Coached?</h2>
          <p className="mb-6 text-gray-400">A coach turns the template into your plan and adjusts it every week, so January becomes March.</p>
          <PlanPicks />
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="mb-8 text-center text-2xl md:text-3xl font-bold text-white">New Year Fitness FAQs</h2>
          <NyFaqList faqs={faqs} />
          <p className="mt-6 text-xs text-gray-500">
            General guidance for healthy adults. If you have a medical condition, are pregnant or have not exercised in a long time, check with your doctor first.
          </p>
        </div>
      </section>

      <section id="consultation" className="border-t border-white/[0.06] py-16 scroll-mt-24">
        <div className="mx-auto max-w-2xl px-4">
          <h2 className="mb-2 text-center text-2xl md:text-3xl font-bold text-white">Start {YEAR} With a Coach</h2>
          <p className="mb-8 text-center text-gray-400">Free consultation. Tell us your goal and get a 12-week plan for it before you pay anything.</p>
          <ConsultationForm source="New Year fitness plan hub" whatsappHref={WHATSAPP} />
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
