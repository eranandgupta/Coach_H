import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnnouncementBar from '@/components/AnnouncementBar';
import ConsultationForm from '@/components/ConsultationForm';
import {
  ALCOHOL_KCAL_PER_G,
  DESSERTS,
  DRINKS,
  FACTS,
  MIXER_ML,
  MIXES,
  PARTY_FAQS,
  PARTY_NIGHT,
  PARTY_UPDATED,
  PARTY_UPDATED_LABEL,
  PARTY_URL,
  STARTERS,
  SWAPS,
  WALK_KG,
  type PartyRow,
} from '@/lib/partyGuide';

const WHATSAPP_CONSULT =
  'https://wa.me/917303484648?text=Hi%20Coach%20Himanshu!%20I%20read%20your%20Christmas%20and%20New%20Year%20party%20calories%20guide%20and%20want%20a%20free%20consultation.';

const title = 'Christmas & New Year Party Calories: Plum Cake, Drinks & Starters';
const description = `Calories in party food and drinks: plum cake ${FACTS.plumCake.kcal} kcal a slice, a large peg ${FACTS.largePeg.kcal}, a beer bottle ${FACTS.beerBottle.kcal}, rum and cola ${FACTS.rumCola.kcal}. A typical party night is about ${PARTY_NIGHT.total.toLocaleString('en-IN')} kcal. Lighter swaps inside.`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    'christmas food calories',
    'plum cake calories',
    'new year party calories',
    'calories in a peg of whisky',
    'beer calories',
    'rum and coke calories',
    'how to avoid weight gain during christmas',
    'alcohol calories chart',
    'party food calories',
  ],
  openGraph: { title: `${title} | Coach Himanshu`, description, url: PARTY_URL, type: 'article', images: ['/opengraph-image'] },
  twitter: { card: 'summary_large_image', title: `${title} | Coach Himanshu`, description },
  alternates: { canonical: PARTY_URL },
};

const th = 'py-3 px-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-400';
const td = 'py-3 px-4 text-sm text-gray-200';

function FoodTable({ rows, caption, showProtein }: { rows: PartyRow[]; caption: string; showProtein?: boolean }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-xl border border-white/10">
      <table className="w-full min-w-[560px]">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-white/[0.03]">
          <tr>
            <th className={th}>Food or drink</th>
            <th className={th}>Serving</th>
            <th className={th}>Calories</th>
            <th className={th}>{showProtein ? 'Protein' : 'Sugar'}</th>
            <th className={th}>Brisk walk to burn</th>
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
              <td className={td}>{showProtein ? r.protein : r.sugar} g</td>
              <td className={td}>~{r.walkMin} min</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function PartyCaloriesPage() {
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${PARTY_URL}#article`,
    headline: title,
    description,
    url: PARTY_URL,
    inLanguage: 'en',
    datePublished: PARTY_UPDATED,
    dateModified: PARTY_UPDATED,
    isPartOf: { '@id': 'https://coachhimanshu.com/#website' },
    author: { '@type': 'Person', '@id': 'https://coachhimanshu.com/#coach', name: 'Coach Himanshu' },
    publisher: { '@id': 'https://coachhimanshu.com/#organization' },
    about: [
      { '@type': 'Thing', name: 'Christmas food' },
      { '@type': 'Thing', name: 'Alcohol calories' },
      { '@type': 'Thing', name: 'Calories' },
    ],
    speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#party-answer'] },
    mainEntity: {
      '@type': 'ItemList',
      name: 'Calories in Christmas and New Year party drinks',
      itemListElement: DRINKS.map((r, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: `${r.name}: ${r.kcal} kcal per ${r.serving}`,
        url: `https://coachhimanshu.com/calories/${r.slug}`,
      })),
    },
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: PARTY_FAQS.map((f) => ({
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
      { '@type': 'ListItem', position: 2, name: 'Food Calories', item: 'https://coachhimanshu.com/calories' },
      { '@type': 'ListItem', position: 3, name: 'Christmas & New Year Party Calories', item: PARTY_URL },
    ],
  };

  return (
    <div className="min-h-screen bg-brand-navy">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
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
            <Link href="/calories" className="hover:text-gray-300">Food Calories</Link>
            <span className="mx-1.5">/</span>
            <span className="text-gray-400">Christmas &amp; New Year Party</span>
          </nav>
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight text-white">
            Calories in <span className="text-emerald-300">Christmas &amp; New Year</span> Party Food and Drinks
          </h1>
          <p className="mt-3 text-sm text-gray-500">
            Updated <time dateTime={PARTY_UPDATED}>{PARTY_UPDATED_LABEL}</time> · By Coach Himanshu, NASM certified ·
            Figures from Indian and USDA food composition data
          </p>

          <div id="party-answer" className="mt-6 rounded-2xl border border-emerald-400/25 bg-brand-navy-light p-5 md:p-6">
            <p className="text-gray-200 md:text-lg leading-relaxed">
              A slice of plum cake has about <strong className="text-white">{FACTS.plumCake.kcal} kcal</strong>. A large peg
              (60 ml) of whisky, rum or vodka has about <strong className="text-white">{FACTS.largePeg.kcal} kcal</strong>,
              or <strong className="text-white">{FACTS.rumCola.kcal} kcal</strong> with regular cola. A 650 ml bottle of beer
              is about <strong className="text-white">{FACTS.beerBottle.kcal} kcal</strong>. A typical party night of three
              drinks, starters and dessert adds up to about{' '}
              <strong className="text-white">{PARTY_NIGHT.total.toLocaleString('en-IN')} kcal</strong>, close to a full
              day&apos;s calories for many adults.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { value: `${FACTS.plumCake.kcal} kcal`, label: 'One slice of plum cake' },
              { value: `${FACTS.largePeg.kcal} kcal`, label: 'One large peg (60 ml), no mixer' },
              { value: `${PARTY_NIGHT.total.toLocaleString('en-IN')} kcal`, label: 'A typical party night' },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-white/10 bg-brand-navy-light p-4">
                <div className="text-xl font-bold text-white">{s.value}</div>
                <div className="mt-1 text-xs text-gray-400">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Drinks */}
      <section className="pb-12">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white">Drinks: calories per peg, glass and bottle</h2>
          <p className="mt-2 text-gray-400">
            Sorted from lightest to heaviest. Spirits are at 40% alcohol. Brisk-walk minutes are for a {WALK_KG} kg adult at
            about 4.3 kcal a minute.
          </p>
          <FoodTable rows={DRINKS} caption="Calories in party drinks" />

          <h3 className="mt-8 text-xl font-semibold text-white">Your mixer matters as much as your peg</h3>
          <p className="mt-2 text-gray-400">A large peg (60 ml) with {MIXER_ML} ml of mixer:</p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {MIXES.map((m) => (
              <div key={m.name} className="rounded-xl border border-white/10 bg-brand-navy-light p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold text-white">{m.name}</span>
                  <span className="font-bold text-white">{m.kcal} kcal</span>
                </div>
                <div className="mt-1 text-xs text-gray-400">
                  {m.sugar} g sugar · ~{m.walkMin} min brisk walk
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-gray-400">
            <strong className="text-gray-200">Where the calories come from.</strong> Pure alcohol has about{' '}
            {ALCOHOL_KCAL_PER_G} kcal per gram, almost as much as fat, so a peg has calories even with no sugar at all.
            Soda, water and diet cola add nothing; regular cola, juice and sweet cocktail mixes add sugar on top.
          </p>
        </div>
      </section>

      {/* Desserts */}
      <section className="pb-12">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white">Christmas cakes and desserts</h2>
          <p className="mt-2 text-gray-400">
            Plum cake is the lightest cake here at {FACTS.plumCake.kcal} kcal a slice. Cream and frosted cakes are heavier:
            a slice of black forest is about {FACTS.blackForest.kcal} kcal. Goan bebinca is rich at{' '}
            {FACTS.bebinca.kcal} kcal for a small slice.
          </p>
          <FoodTable rows={DESSERTS} caption="Calories in Christmas cakes and desserts" />
        </div>
      </section>

      {/* Starters */}
      <section className="pb-12">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white">Party starters and snacks</h2>
          <p className="mt-2 text-gray-400">
            Starters arrive with every drink, so they add up fast. Grilled tikka and kebabs give you protein; fried
            snacks and nachos are mostly oil and refined carbs.
          </p>
          <FoodTable rows={STARTERS} caption="Calories and protein in party starters" showProtein />
        </div>
      </section>

      {/* Party night */}
      <section className="pb-12">
        <div className="max-w-4xl mx-auto px-4">
          <div className="rounded-2xl border border-white/10 bg-brand-navy-light p-5 md:p-6">
            <h2 className="text-xl md:text-2xl font-bold text-white">What one party night adds up to</h2>
            <ul className="mt-4 divide-y divide-white/5">
              {PARTY_NIGHT.items.map((i) => (
                <li key={i.label} className="flex items-baseline justify-between gap-4 py-2 text-sm">
                  <span className="text-gray-300">{i.label}</span>
                  <span className="font-semibold text-white">{i.kcal} kcal</span>
                </li>
              ))}
              <li className="flex items-baseline justify-between gap-4 py-2">
                <span className="font-semibold text-white">Total</span>
                <span className="text-lg font-bold text-white">{PARTY_NIGHT.total.toLocaleString('en-IN')} kcal</span>
              </li>
            </ul>
            <p className="mt-3 text-sm text-gray-400">
              The drinks are {PARTY_NIGHT.drinksPct}% of it. Walking it off would take about{' '}
              {Math.round(PARTY_NIGHT.walkMin / 60)} hours, which is why it is easier to plan the evening than to burn it
              off afterwards. Find your own daily number with the{' '}
              <Link href="/tools/tdee-calculator" className="text-brand-blue hover:underline">TDEE calculator</Link>.
            </p>
          </div>
        </div>
      </section>

      {/* Swaps */}
      <section className="pb-12">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white">Lighter swaps that still feel like a party</h2>
          <p className="mt-2 text-gray-400">
            Every swap here is lighter per serving and no denser per 100 g, so you are not just eating a smaller portion
            of something heavier.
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
                  {s.from.kcal} → {s.to.kcal} kcal per serving ·{' '}
                  <span className="font-semibold text-emerald-400">saves {s.saves} kcal ({s.savesPct}%)</span>
                </div>
                <p className="mt-2 text-sm text-gray-300">{s.why}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Plan */}
      <section className="pb-12">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white">How to enjoy the party season without gaining weight</h2>
          <ol className="mt-4 space-y-3 text-gray-300">
            <li>
              <strong className="text-white">Eat a proper meal before you go.</strong> Protein and vegetables at home make
              it much easier to say no to the third plate of starters. Check your needs with the{' '}
              <Link href="/tools/protein-calculator" className="text-brand-blue hover:underline">protein calculator</Link>.
            </li>
            <li>
              <strong className="text-white">Decide your drinks in advance.</strong> Pick a number before the party, and
              drink a glass of water between drinks. Soda or diet cola as the mixer saves about{' '}
              {FACTS.rumCola.kcal - FACTS.rumDietCola.kcal} kcal a drink.
            </li>
            <li>
              <strong className="text-white">Grilled over fried.</strong> Tikka and kebabs fill you up with protein;
              nachos, fries and chips are easy to keep eating.
            </li>
            <li>
              <strong className="text-white">One dessert you really want.</strong> A slice of plum cake is{' '}
              {FACTS.plumCake.kcal} kcal. Skip the desserts you eat only because they are on the table.
            </li>
            <li>
              <strong className="text-white">Keep training through the holidays.</strong> Two or three short sessions a
              week keep the habit alive, so January is a continuation, not a restart. Try a{' '}
              <Link href="/workout-plans" className="text-brand-blue hover:underline">free workout plan</Link>.
            </li>
            <li>
              <strong className="text-white">The morning after.</strong> Weight that jumps after a party is often largely
              water and salt. Drink water, eat normally, walk, and it usually settles within a few days.
            </li>
          </ol>
          <Link
            href="/new-year-fitness-plan"
            className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-emerald-400/25 bg-emerald-500/[0.05] p-4 hover:border-emerald-400/50"
          >
            <span>
              <span className="block font-semibold text-white">Starting fresh on 1 January?</span>
              <span className="block text-xs text-gray-400">The free 12-week New Year fitness plan, with a goal calculator</span>
            </span>
            <span className="text-emerald-300" aria-hidden>→</span>
          </Link>
          <p className="mt-5 text-sm text-gray-400">
            Look up anything else in the <Link href="/calories" className="text-brand-blue hover:underline">food calorie library</Link>,
            or see <Link href="/diwali-sweets-calories" className="text-brand-blue hover:underline">Diwali sweets calories</Link>.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="pb-12">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white">Party calories: common questions</h2>
          <div className="mt-5 space-y-3">
            {PARTY_FAQS.map((f) => (
              <details key={f.question} className="group rounded-xl border border-white/10 bg-brand-navy-light p-5">
                <summary className="cursor-pointer list-none font-semibold text-white">{f.question}</summary>
                <p className="mt-3 text-sm leading-relaxed text-gray-300">{f.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Convert */}
      <section className="pb-16">
        <div className="max-w-3xl mx-auto px-4">
          <div className="rounded-2xl border border-brand-blue/20 bg-gradient-to-r from-brand-blue/10 to-brand-navy-light p-6 text-center">
            <h2 className="text-xl md:text-2xl font-bold text-white">Want a plan that already includes the parties?</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-gray-300">
              Coach Himanshu builds plans around your real December, then gets you moving in January with live 1-on-1
              sessions. Tell him your goal in a free consultation.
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
              <Link href="/new-year-personal-trainer" className="rounded-xl border border-white/15 px-6 py-3 font-semibold text-white hover:bg-white/5 transition-colors">
                Start January with a 1:1 coach
              </Link>
            </div>
          </div>
          <div className="mt-8">
            <ConsultationForm source="Christmas & New Year party calories guide" whatsappHref={WHATSAPP_CONSULT} />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
