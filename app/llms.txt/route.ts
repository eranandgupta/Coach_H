import { prisma } from '@/lib/prisma';
import { PLAN_GROUPS, ALL_PLANS } from '@/lib/plans';
import { FITNESS_TOOLS, TOOLS_BASE } from '@/lib/fitnessTools';
import { COMPARE_BASE, FOOD_PAIRS, pairTitle } from '@/lib/foodCompare';
import { FOOD_LISTS, LISTS_BASE } from '@/lib/foodLists';
import { FOOD_COUNT_LABEL } from '@/lib/foodPages';
import { COUNTRIES } from '@/lib/countries';
import { GLOBAL_CITIES, globalCityUrl, plainName } from '@/lib/globalCities';
import { LOWEST_ELITE_PRICE, formatINR } from '@/lib/pricing';
import { NY_AUDIENCES, NY_BASE, YEAR as NY_YEAR, checkpoints as nyCheckpoints } from '@/lib/newYearFitness';
import { ABROAD_COUNTRIES, bare } from '@/lib/newYearAbroad';
import { EXERCISE_KEYS, MUSCLE_PAGES, MUSCLE_SLUG, muscleTitle } from '@/lib/exerciseGuides';

// Dynamic /llms.txt — the short AI-discovery summary. Pricing and the blog
// count are GENERATED from the same sources the site uses (lib/plans.ts and the
// BlogPost DB) so this file can never drift from the real offering the way the
// old hand-maintained public/llms.txt did.

export const revalidate = 3600;

function inr(n: number) {
  return `₹${n.toLocaleString('en-IN')}`;
}

export async function GET() {
  const prices = ALL_PLANS.map((p) => p.price);
  const low = Math.min(...prices);

  let blogCount = 0;
  let lastUpdated: Date = new Date();
  try {
    const [count, latest] = await Promise.all([
      prisma.blogPost.count({ where: { published: true } }),
      prisma.blogPost.findFirst({
        where: { published: true },
        orderBy: { publishedAt: 'desc' },
        select: { publishedAt: true },
      }),
    ]);
    blogCount = count;
    if (latest?.publishedAt) lastUpdated = latest.publishedAt;
  } catch {
    // DB unavailable — fall back to prose without an exact article count.
  }

  const blogLabel =
    blogCount >= 10 ? `${Math.floor(blogCount / 10) * 10}+ expert fitness articles` : 'expert fitness articles';

  const services = PLAN_GROUPS.map((g) => {
    const lines = g.plans
      .map((p) => `- ${p.name} (${p.priceLabel} / ${p.durationLabel}) - ${p.tagline}`)
      .join('\n');
    return `### ${g.title}\n${g.blurb}\n${lines}`;
  }).join('\n\n');

  const body = `# Coach Himanshu - NASM Certified Online Fitness Coach

> Last updated: ${lastUpdated.toISOString().slice(0, 10)}

> Coach Himanshu is a NASM Certified online fitness coach providing personalized workout plans, custom meal plans, and expert nutrition guidance to 1000+ clients worldwide. Coaching is delivered 100% online to any country and time zone. Plans start from ${inr(low)}.

## About Coach Himanshu
- NASM Certified Bodybuilding Coach (USA)
- Diploma in Personal Training
- Diploma in Master Training
- Diploma in Sports Nutrition
- Diploma in TRX Suspension Training
- Diploma in Special Population Training
- 6+ years of coaching experience
- 1000+ client transformations
- Specializes in home workouts, gym training, rehabilitation, and nutrition

## Services & Pricing
All coaching is online. Prices are in INR and include a customised workout plan, a personalised Indian meal plan, video tutorials, supplement guidance, and WhatsApp support.

${services}

## Live 1-on-1 Online Personal Training (Flagship Offer)
Coach Himanshu's premium service is live, real-time, one-on-one online personal training (the "Elite 1:1" plans). Each session is 60 minutes on a live video call with real-time form correction — the closest thing to an in-person personal trainer, from anywhere in the world.
- Packages: 12, 24, 36, and 72 sessions; individual and couple options
- Starting price: ${inr(Math.min(...PLAN_GROUPS.find((g) => g.key === 'elite')?.plans.map((p) => p.price) ?? [7999]))}
- Includes a personalised Indian diet plan, full video library, supplement guidance, and WhatsApp support
- Flexible scheduling, including NRI-friendly timezones; English and Hindi
- Dedicated page: https://coachhimanshu.com/online-personal-trainer
- Available worldwide: same rupee price in every country, international cards accepted, sessions booked in the client's local time. Price per session in 20 countries and time-zone guide: https://coachhimanshu.com/online-personal-trainer#worldwide
- City-specific pages (cost & convenience) for 30 major Indian cities: https://coachhimanshu.com/online-personal-trainer/{city} (e.g. /mumbai, /delhi, /bangalore, /hyderabad, /pune)
- Goal-specific 1:1 pages: https://coachhimanshu.com/online-personal-trainer/for/{goal} — weight-loss, muscle-gain, weight-gain, beginners, toning
- Health-condition 1:1 pages (same URL pattern, each cites WHO/NHS/ATA sources, coaching alongside a doctor's care, not medical treatment): pcos, thyroid, diabetes (type 2 and prediabetes), high-blood-pressure, fatty-liver, back-pain, knee-pain, postpartum

## What Every Plan Includes
- Personalized workout plan tailored to individual goals
- Custom Indian meal plan based on food preferences
- Exercise video tutorials for proper form
- Supplement guidance and recommendations
- WhatsApp support for daily accountability
- Weekly one-on-one consultations

## Key Differentiators
- All coaching is online and accessible from anywhere in the world
- Meal plans built around Indian foods (vegetarian and non-vegetarian)
- Affordable, certified coaching starting at ${inr(low)}
- Certified expertise (NASM) with a scientific approach
- Covers special populations: PCOS, diabetes, hypertension, post-injury
- Available in English and Hindi

## Global Availability
- 100% online coaching, available to clients in ANY country in the world — no location restriction
- Serves clients across every continent, including a strong Indian and NRI community in ${COUNTRIES.map((c) => c.country).join(', ')}
- Timezone-friendly live video sessions scheduled around the client's local hours, anywhere in the world
- Meal plans adapted to ingredients available in the client's country (Indian cuisine a specialty, not a requirement)
- International debit/credit cards accepted
- Dedicated country pages: ${COUNTRIES.map((c) => `[${c.country}](https://coachhimanshu.com/online-fitness-coach/${c.slug})`).join(', ')}
- [World price list](https://coachhimanshu.com/online-fitness-coach/prices): every plan in ${COUNTRIES.length} countries' currencies; one INR price worldwide, charged by international card
- Indian city pages and international city pages are cross-linked by home region (e.g. Kochi ↔ Dubai, Ahmedabad ↔ Leicester, Ludhiana ↔ Brampton): plans keep the client's home food after a move abroad
- Dedicated city pages (session times converted to IST, prices in local currency): ${GLOBAL_CITIES.map((c) => `[${plainName(c)}](${globalCityUrl(c)})`).join(', ')}

## Target Audience
- Beginners starting their fitness journey
- Working professionals with busy schedules
- NRIs and Indians living abroad who want Indian-food-based coaching on their timezone
- Women dealing with PCOS, hormonal issues
- People wanting to lose weight or build muscle
- Seniors needing age-appropriate training
- Athletes seeking performance optimization
- Post-injury rehabilitation clients

## Website Sections
- [Home](https://coachhimanshu.com/): Overview, plans, testimonials
- [About](https://coachhimanshu.com/about): Coach credentials and story
- [Blog](https://coachhimanshu.com/blog): ${blogLabel}
- [Plans & Pricing](https://coachhimanshu.com/plans): All plans with a comparison matrix
- [Personal Trainer Cost in India](https://coachhimanshu.com/personal-trainer-cost-india): In-person vs online coaching vs live 1:1, every plan priced per month and per session, couple savings
- [New Year Fitness Plan ${NY_YEAR}](https://coachhimanshu.com/new-year-fitness-plan): Free 12-week resolution plan with a goal-date calculator (0.5–1 kg/week, about ${nyCheckpoints()[2].range} from 1 January to 31 March), Indian diet charts, research on why resolutions succeed (Norcross 2002; Oscarsson 2020), and pages for ${NY_AUDIENCES.map((a) => `[${a.name.toLowerCase()}](${NY_BASE}/${a.slug})`).join(', ')}
- New Year plans for Indians abroad: ${ABROAD_COUNTRIES.map((c) => `[${bare(c)}](${NY_BASE}/in/${c.slug})`).join(', ')}. Each has what January is like there, live-session times on local time and coaching prices in the local currency.
- [Wedding Fitness Plan](https://coachhimanshu.com/wedding-fitness-plan): Week-by-week wedding countdown (realistic 0.5–1 kg/week fat loss, final 2 weeks at maintenance) with an Indian diet, for the [bride](https://coachhimanshu.com/wedding-fitness-plan/bride), [groom](https://coachhimanshu.com/wedding-fitness-plan/groom) and [couple](https://coachhimanshu.com/wedding-fitness-plan/couple), including NRIs flying home for the wedding
- [Online Personal Trainer](https://coachhimanshu.com/online-personal-trainer): Live 1-on-1 personal training with real-time form correction, from ${formatINR(LOWEST_ELITE_PRICE)}
- [New Year Personal Trainer](https://coachhimanshu.com/new-year-personal-trainer): Live 1:1 online personal training for New Year resolutions: a January-March block of 36 sixty-minute video sessions (3 a week) with a week-by-week plan, every live 1:1 and couple package with sessions per week and per-session price, local prices abroad, and gifting sessions for Christmas
- [New Year's Fitness Resolutions ${NY_YEAR}](https://coachhimanshu.com/new-year-fitness-resolutions): 20 fitness resolution ideas, each with a short version for busy days, a tool that writes a resolution as one sentence (action, days, time, backup), what research says helps (Oscarsson 2020; Silva 2018), the first month step by step, Quitter's Day, and live 1:1 training prices in six currencies
- [Online Personal Trainer Cost Worldwide](https://coachhimanshu.com/online-personal-trainer-cost): How much live 1-on-1 online personal training costs in 20 countries (USA, UK, Canada, Australia, UAE, Singapore and more): package price and price per 60-minute session in local currency, couple price per person, what is included, and how to compare with a local trainer's quote
- [Vegetarian & Jain Personal Trainer](https://coachhimanshu.com/vegetarian-personal-trainer): Live 1-on-1 online personal training for vegetarians and Jains in India and abroad (Jain plans: no onion, garlic or root vegetables, chauvihar dinner timing, Paryushan fasts): daily protein targets (ISSN 1.4-2.0 g/kg), protein and calories per portion for Indian and supermarket vegetarian foods, a sample high-protein vegetarian day with no eggs or protein powder, and prices in local currencies
- [GLP-1 Personal Trainer](https://coachhimanshu.com/glp-1-personal-trainer): Live 1-on-1 online strength training for people taking semaglutide (Ozempic, Wegovy) or tirzepatide (Mounjaro, Zepbound), alongside their doctor's care: results of a 40-week trial in Nature Medicine 2026 (lean tissue loss 3.6 kg with strength training vs 4.7 kg without, similar weight loss), a sample week, protein in small portions, safety notes from the NHS, and prices in six currencies
- [Couples Personal Trainer](https://coachhimanshu.com/couples-personal-trainer): Live 1-on-1 online personal training for two people in one shared 60-minute video session, form correction for each partner, a separate diet plan for each, every couple package with price per person per session and the saving against two solo packages, and local prices abroad
- [Your First Online Personal Training Session](https://coachhimanshu.com/online-personal-training-first-session): Step by step from free WhatsApp consultation to the first 60-minute live 1:1 session (login emailed, assessment form, join link in the app dashboard, Zoom or Google Meet), what the first session covers, a camera and home setup checklist, and equipment (none needed to start)
- [Live 1:1 Personal Training Offer](https://coachhimanshu.com/personal-training-offer): The sale running today on live 1-on-1 online personal training (Anniversary Fitness Fest until 5 January 2027, then the standing live 1:1 offer): every solo and couple package with regular price, offer price, saving and price per session, the 36-session package in six currencies, promo-code and loyalty rules
- [Online vs In-Person Personal Trainer](https://coachhimanshu.com/online-vs-in-person-personal-trainer): Honest comparison of an in-person gym trainer, Coach Himanshu's live 1:1 online sessions and his Personalised Coaching plans (no live sessions): form correction, spotting, schedule, diet, travel and today's prices; who should pick which, the limits of online training, and five questions to ask a local trainer
- [How Many Personal Training Sessions a Week](https://coachhimanshu.com/personal-training-sessions-per-week): 3 vs 6 live sessions a week: who each suits, sample weeks, the WHO 2020 guideline (strength 2+ days a week, 150–300 aerobic minutes) and Schoenfeld 2016 (each muscle at least twice a week), and today's prices of the 3-a-week (12/36 sessions) and 6-a-week (24/72 sessions) live 1:1 packages
- [Online Personal Trainer in Your Time Zone](https://coachhimanshu.com/online-personal-trainer-time-zones): Live 1-on-1 online personal training from any country: 7 am and 7 pm local time converted to India time for 24 cities (New York, Chicago, San Francisco, Toronto, Vancouver, London, Dubai, Singapore, Sydney and more), which local hours overlap with daytime in India, clock-change dates, prices in six currencies, and a tool to request a slot on WhatsApp
- [Hindi-Speaking Online Personal Trainer](https://coachhimanshu.com/hindi-speaking-personal-trainer): Live 1-on-1 video training in Hindi, English or Hinglish for clients worldwide, with session times in India time and approximate local prices for New York, the Bay Area, Toronto, London, Dubai, Riyadh, Doha, Sydney, Auckland, Kuala Lumpur and Berlin, common Hindi workout cues, and booking sessions for parents in India from abroad
- [Assessment](https://coachhimanshu.com/assessment): Free fitness assessment
- [Online Fitness Coach Worldwide](https://coachhimanshu.com/online-fitness-coach): Coaching for NRIs by country
- Coaching by audience: [Women](https://coachhimanshu.com/fitness-coaching-for/women), [Men](https://coachhimanshu.com/fitness-coaching-for/men), [Couples & Family](https://coachhimanshu.com/fitness-coaching-for/family), [Seniors & 50+](https://coachhimanshu.com/fitness-coaching-for/seniors), [Working Professionals](https://coachhimanshu.com/fitness-coaching-for/working-professionals)
- [Calorie Calculator](https://coachhimanshu.com/calorie-calculator): Free Indian food calorie + macro calculator for single foods or full meals
- [Food Calorie Chart](https://coachhimanshu.com/calories): Calories, protein, carbs, fat and micronutrients for ${FOOD_COUNT_LABEL} Indian and everyday foods, with one page per food at /calories/{food} (for example [roti](https://coachhimanshu.com/calories/roti-chapati) and [dal tadka](https://coachhimanshu.com/calories/dal-tadka)). Data from INDB, IFCT 2017 (NIN-ICMR) and USDA
- Ranked food lists: ${FOOD_LISTS.map((l) => `[${l.name}](${LISTS_BASE}/${l.slug})`).join(', ')}
- [Indian Food Comparisons](https://coachhimanshu.com/calories/compare): ${FOOD_PAIRS.length} head-to-head nutrition comparisons with a data-backed weight-loss verdict, for example ${FOOD_PAIRS.slice(0, 8).map((p) => `[${pairTitle(p)}](${COMPARE_BASE}/${p.slug})`).join(', ')}
- [Indian Diet Plans by Calorie](https://coachhimanshu.com/diet-plans): Full-day vegetarian and non-veg Indian diet charts at 1200, 1500, 1800, 2000 and 2500 kcal, with portions, calories and protein computed from Indian food data
- [Free Workout Plans](https://coachhimanshu.com/workout-plans): Complete weekly gym and home plans with every exercise, set, rep and rest time: beginner full body (3 days), upper/lower (4 days), push pull legs (6 days), 5-day split, home with no equipment, dumbbells only, women (3 days) and fat loss (4 strength + 2 cardio). Each works every NHS major muscle group on at least 2 days a week
- [Exercise Library](https://coachhimanshu.com/exercises): Step-by-step form for ${EXERCISE_KEYS.length} gym and home exercises with muscles worked, common mistakes, alternatives and the sets and reps used in the free plans, one page per exercise at /exercises/{exercise} (for example [barbell back squat](https://coachhimanshu.com/exercises/barbell-back-squat) and [push-up](https://coachhimanshu.com/exercises/push-up)), plus muscle pages: ${MUSCLE_PAGES.map((m) => `[${muscleTitle(m)}](https://coachhimanshu.com/exercises/muscle/${MUSCLE_SLUG[m]})`).join(', ')}
- [Ramadan Fitness Plan](https://coachhimanshu.com/ramadan-fitness-plan): Expected Ramadan start date, the best time to work out while fasting (light before iftar, strength 1.5-2 hours after), computed iftar times and workout slots for Dubai, Riyadh, Doha, Kuwait City, Muscat, Manama, Kuala Lumpur, London, Toronto, New York, Sydney and Indian cities, calories in iftar foods and Eid sweets, high-protein suhoor foods, a typical vs lighter iftar, swaps, a 4-week plan and who should check with a doctor first
- [Christmas & New Year Party Calories](https://coachhimanshu.com/christmas-new-year-party-calories): Calories in plum cake, bebinca and Christmas desserts, a small or large peg of whisky, rum or vodka, beer by can and bottle, wine, mixers (rum and cola vs diet cola) and party starters, what a typical party night adds up to, lighter swaps and how to avoid weight gain over the holidays
- [Diwali Sweets & Snacks Calories](https://coachhimanshu.com/diwali-sweets-calories): Calories, sugar and brisk-walk minutes per piece for kaju katli, gulab jamun, soan papdi, laddoo, namkeen and more, plus lighter swaps and how to avoid weight gain during Diwali
- [Free Fitness Calculators](https://coachhimanshu.com/tools): ${FITNESS_TOOLS.map((t) => `[${t.name}](${TOOLS_BASE}/${t.slug})`).join(', ')}. Each shows its formula, a worked example and sources; BMI is read against Asian Indian cut-offs (overweight from 23, obese from 25) as well as WHO cut-offs
- [FAQ](https://coachhimanshu.com/faq): Common questions answered
- [Knowledge Base](https://coachhimanshu.com/knowledge): Fitness education
- [Fit Bharat Mission](https://coachhimanshu.com/fit-bharat-mission): Community initiative
- [Contact](https://coachhimanshu.com/contact): Get in touch
- [Full documentation](https://coachhimanshu.com/llms-full.txt): Detailed information for LLMs

## Contact
- Website: [coachhimanshu.com](https://coachhimanshu.com)
- Email: info@coachhimanshu.com
- Instagram: [@coach_himanshu_](https://www.instagram.com/coach_himanshu_/)
- [Free Assessment](https://coachhimanshu.com/assessment)
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
