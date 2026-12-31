import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnnouncementBar from '@/components/AnnouncementBar';
import ConsultationForm from '@/components/ConsultationForm';
import ResolutionBuilder from '@/components/ResolutionBuilder';
import { FX_AS_OF } from '@/lib/countries';
import { OSCARSSON, YEAR } from '@/lib/newYearFitness';
import { WHO_URL } from '@/lib/ptFrequency';
import { abroadRows, liveSale, offerRows } from '@/lib/ptOffer';
import { GOALS, IDEAS, IDEA_COUNT, JANUARY, RES_PUBLISHED, RES_URL, SILVA, quitters, resolutionFaqs } from '@/lib/resolutions';

// Prices follow the running sale: re-render hourly.
export const revalidate = 3600;

const title = `${IDEA_COUNT} New Year Fitness Resolutions for ${YEAR}`;
const description = `${IDEA_COUNT} fitness resolution ideas for ${YEAR}, each with a short version for busy days. Write yours in one sentence and train live with a coach from any country.`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    `fitness resolutions ${YEAR}`,
    `new year's resolution ideas ${YEAR}`,
    "new year's fitness resolutions",
    "how to keep a new year's resolution",
    `quitter's day ${YEAR}`,
    'fitness goals for the new year',
    'online personal trainer new year resolution',
  ],
  openGraph: { title: `${title} | Coach Himanshu`, description, url: RES_URL, type: 'article' },
  twitter: { card: 'summary_large_image', title: `${title} | Coach Himanshu`, description },
  alternates: { canonical: RES_URL },
};

const WHATSAPP = `https://wa.me/917303484648?text=${encodeURIComponent(`Hi Coach Himanshu! I want help keeping my ${YEAR} fitness resolution. I live in `)}`;

const answer = `A good fitness resolution for ${YEAR} names what you will do, on which days and at what time. For most beginners that means two or three strength workouts a week plus walking, with a 10-minute version ready for busy days.`;

export default function ResolutionsPage() {
  const faqs = resolutionFaqs();
  const prices = abroadRows(offerRows(liveSale()));

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: title,
      description,
      url: RES_URL,
      mainEntityOfPage: RES_URL,
      image: `${RES_URL}/opengraph-image`,
      inLanguage: 'en',
      datePublished: RES_PUBLISHED,
      dateModified: RES_PUBLISHED,
      author: { '@type': 'Person', '@id': 'https://coachhimanshu.com/#coach', name: 'Coach Himanshu', url: 'https://coachhimanshu.com/about' },
      publisher: { '@type': 'Organization', name: 'Coach Himanshu', url: 'https://coachhimanshu.com' },
      citation: [OSCARSSON.url, SILVA.url, WHO_URL],
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#resolution-answer'] },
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
        { '@type': 'ListItem', position: 2, name: 'New Year Fitness Plan', item: 'https://coachhimanshu.com/new-year-fitness-plan' },
        { '@type': 'ListItem', position: 3, name: 'Fitness Resolutions', item: RES_URL },
      ],
    },
  ];

  const h2 = 'text-balance text-2xl font-bold text-white md:text-3xl';
  const band = 'border-t border-white/[0.06] py-14 md:py-20';
  const inline = 'text-brand-blue underline';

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
            <Link href="/new-year-fitness-plan" className="hover:text-brand-blue">New Year Fitness Plan</Link>
            <span>/</span>
            <span className="text-gray-300">Resolutions</span>
          </nav>
          <h1 className="text-balance text-4xl font-bold leading-tight tracking-tight text-white md:text-6xl">
            New Year&apos;s fitness resolutions you can keep in {YEAR}
          </h1>
          <p id="resolution-answer" className="mx-auto mb-10 mt-5 max-w-2xl text-lg leading-relaxed text-gray-300">{answer}</p>
          <ResolutionBuilder goals={GOALS} year={YEAR} url={RES_URL} />
        </div>
      </section>

      <section className={band}>
        <div className="mx-auto max-w-6xl px-4">
          <h2 className={h2}>{IDEA_COUNT} fitness resolution ideas for {YEAR}</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-gray-400">
            Pick one. The second line is the short version, for days when you have no time or energy.
          </p>
          <div className="mt-10 space-y-12">
            {IDEAS.map((g) => (
              <div key={g.title} className="grid gap-x-10 gap-y-4 lg:grid-cols-[220px_1fr]">
                <div>
                  <h3 className="text-xl font-bold text-white">{g.title}</h3>
                  <Link href={g.link.href} className="mt-1 inline-flex min-h-[44px] items-center text-sm text-brand-blue underline">{g.link.label}</Link>
                </div>
                <ul className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
                  {g.items.map((it) => (
                    <li key={it.text}>
                      <p className="font-semibold leading-snug text-white">{it.text}</p>
                      <p className="mt-1 text-[15px] leading-relaxed text-gray-400">Busy day: {it.busy.charAt(0).toLowerCase() + it.busy.slice(1)}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={band}>
        <div className="mx-auto max-w-3xl px-4">
          <h2 className={h2}>What helps people keep a resolution</h2>
          <div className="mt-8 space-y-8 leading-relaxed text-gray-300">
            <div>
              <h3 className="mb-2 text-lg font-semibold text-white">Choose something to do, not something to stop</h3>
              <p>
                A study of {OSCARSSON.n.toLocaleString('en-US')} people compared the two. After a year, {OSCARSSON.approach}% of those with a
                &quot;do this&quot; goal said they were successful, against {OSCARSSON.avoidance}% of those trying to avoid something (
                <a href={OSCARSSON.url} target="_blank" rel="noopener noreferrer" className={inline}>{OSCARSSON.cite}</a>).
              </p>
            </div>
            <div>
              <h3 className="mb-2 text-lg font-semibold text-white">Get some support</h3>
              <p>
                The same study split people into three groups. The group given some support did better than the comparison
                group, and better than the group given extended support. A friend who asks, or a coach who expects you, may be enough.
              </p>
            </div>
            <div>
              <h3 className="mb-2 text-lg font-semibold text-white">Decide now what you will do after a missed day</h3>
              <p>
                In a review of {SILVA.trials} trials, plans in the form &quot;if this happens, I will do that&quot; led to a small rise in
                physical activity among people who were reminded of their plan (
                <a href={SILVA.url} target="_blank" rel="noopener noreferrer" className={inline}>{SILVA.cite}</a>).
                That is why the sentence above ends with a backup.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className={band}>
        <div className="mx-auto grid max-w-6xl gap-12 px-4 lg:grid-cols-2">
          <div>
            <h2 className={h2}>Your first month</h2>
            <dl className="mt-6 divide-y divide-white/[0.06]">
              {JANUARY.map((j) => (
                <div key={j.when} className="py-4">
                  <dt className="font-semibold text-white">{j.when}</dt>
                  <dd className="mt-1 leading-relaxed text-gray-400">{j.what}</dd>
                </div>
              ))}
            </dl>
            {quitters && (
              <p className="mt-4 leading-relaxed text-gray-300">
                Strava calls <a href={quitters.url} target="_blank" rel="noopener noreferrer" className={inline}>{quitters.date}</a> Quitter&apos;s
                Day, when people are most likely to break a new routine. Put your next workout in the calendar for the 13th before you get there.
              </p>
            )}
          </div>
          <div>
            <h2 className={h2}>Train live with a coach, from any country</h2>
            <p className="mt-3 leading-relaxed text-gray-400">
              Coach Himanshu is a NASM-certified trainer. He trains you one-on-one by video, three times a week, in English or
              Hindi, and corrects your form as you move. Today&apos;s price for 36 sessions over 3 months, converted at {FX_AS_OF} rates:
            </p>
            <dl className="mt-6 divide-y divide-white/[0.06]">
              {prices.map((p) => (
                <div key={p.country.slug} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-3">
                  <dt className="text-sm font-medium text-white">{p.country.country}</dt>
                  <dd className="text-sm text-gray-300"><span className="font-semibold text-white">{p.now}</span>, about {p.perSession} a session</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-[13px] text-gray-400">Charged in Indian rupees. Your bank sets the final rate.</p>
            <div className="mt-3 flex flex-wrap gap-x-6 text-sm [&>a]:inline-flex [&>a]:min-h-[44px] [&>a]:items-center [&>a]:text-brand-blue [&>a]:underline">
              <Link href="/new-year-personal-trainer">See the 12-week live plan</Link>
              <Link href="/online-personal-trainer-time-zones">Session times in your city</Link>
              <Link href="/online-personal-trainer-cost">Prices for all 20 countries</Link>
            </div>
          </div>
        </div>
      </section>

      <section className={band}>
        <div className="mx-auto max-w-3xl px-4">
          <h2 className={h2}>Questions about fitness resolutions</h2>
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

      <section id="enquiry" className={`scroll-mt-24 ${band}`}>
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-balance text-3xl font-bold text-white md:text-4xl">Tell the coach your resolution</h2>
          <p className="mb-8 mt-3 leading-relaxed text-gray-300">
            The consultation is free. Add your country and your resolution in the last box.
          </p>
          <ConsultationForm source={`New Year fitness resolutions ${YEAR}`} dialCode="+" whatsappHref={WHATSAPP} />
          <div className="mt-12 text-left">
            <h3 className="mb-3 text-sm font-semibold text-gray-400">Keep reading</h3>
            <div className="flex flex-wrap gap-x-6 text-sm [&>a]:inline-flex [&>a]:min-h-[44px] [&>a]:items-center [&>a]:text-brand-blue">
              <Link href="/new-year-fitness-plan">Free 12-week New Year plan</Link>
              <Link href="/online-personal-training-first-session">Your first live session</Link>
              <Link href="/personal-training-sessions-per-week">3 or 6 sessions a week?</Link>
              <Link href="/online-vs-in-person-personal-trainer">Online vs in-person trainer</Link>
              <Link href="/personal-training-offer">Current live 1:1 offer</Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
