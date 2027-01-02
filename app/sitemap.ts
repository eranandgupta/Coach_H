import { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';
import { getAllCitySlugs } from '@/lib/cities';
import { getAllCountrySlugs } from '@/lib/countries';
import { GLOBAL_CITIES, globalCityUrl } from '@/lib/globalCities';
import { getAllAudienceSlugs } from '@/lib/audiences';
import { getAllGoalSlugs } from '@/lib/ptGoals';
import { getAllFoodSlugs } from '@/lib/foodPages';
import { getAllListSlugs } from '@/lib/foodLists';
import { getAllPairSlugs } from '@/lib/foodCompare';
import { getAllToolSlugs } from '@/lib/fitnessTools';
import { DIET_PLANS } from '@/lib/dietPlans';
import { WORKOUT_PLANS } from '@/lib/workoutPlans';
import { NY_AUDIENCES } from '@/lib/newYearFitness';
import { ABROAD_COUNTRIES } from '@/lib/newYearAbroad';
import { EXERCISE_KEYS, MUSCLE_PAGES, MUSCLE_SLUG, exerciseSlug } from '@/lib/exerciseGuides';
import { WEDDING_AUDIENCES } from '@/lib/weddingFitness';

const baseUrl = 'https://coachhimanshu.com';

// ─────────────────────────────────────────────────────────────────────────────
// Sitemap Index Architecture (like Apple, Google, Amazon)
//
// Generates a sitemap index with multiple sub-sitemaps organized by content:
//   /sitemap/0.xml  → Core pages (home, about, assessment, etc.)
//   /sitemap/1.xml  → Blog content (listing + all 64+ articles)
//   /sitemap/2.xml  → Location pages (15 city-specific SEO pages)
//   /sitemap/3.xml  → Legal & policy pages
//   /sitemap/4.xml  → Resources & feeds (calculators, knowledge, FAQ, RSS)
//   /sitemap/7.xml  → Food calorie pages (/calories + one page per food)
// ─────────────────────────────────────────────────────────────────────────────

export async function generateSitemaps() {
  return [
    { id: 0 }, // Core pages
    { id: 1 }, // Blog content
    { id: 2 }, // Location/city pages
    { id: 3 }, // Legal & policy pages
    { id: 4 }, // Resources, feeds & discovery
    { id: 5 }, // International / country pages
    { id: 6 }, // Live 1:1 personal-trainer city pages
    { id: 7 }, // Food calorie pages
  ];
}

export default async function sitemap({
  id,
}: {
  id: number;
}): Promise<MetadataRoute.Sitemap> {
  switch (id) {
    case 0:
      return getCorePages();
    case 1:
      return await getBlogPages();
    case 2:
      return getLocationPages();
    case 3:
      return getLegalPages();
    case 4:
      return getResourcePages();
    case 5:
      return getInternationalPages();
    case 6:
      return getPersonalTrainerCityPages();
    case 7:
      return getFoodCaloriePages();
    default:
      return [];
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Sitemap 0: Core Pages — highest priority, the main conversion funnel
// ─────────────────────────────────────────────────────────────────────────────
function getCorePages(): MetadataRoute.Sitemap {
  const now = new Date();

  const audiencePages: MetadataRoute.Sitemap = getAllAudienceSlugs().map((slug) => ({
    url: `${baseUrl}/fitness-coaching-for/${slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.9,
  }));

  return [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/plans`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      // Flagship conversion page for the highest-value offer (live 1:1 training).
      url: `${baseUrl}/online-personal-trainer`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.95,
    },
    {
      // Pricing guide: high commercial-intent "personal trainer cost in India" query.
      url: `${baseUrl}/personal-trainer-cost-india`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    // New Year resolution season (hub + audience pages incl. restart).
    {
      url: `${baseUrl}/new-year-fitness-plan`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    ...NY_AUDIENCES.map((a) => ({
      url: `${baseUrl}/new-year-fitness-plan/${a.slug}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.85,
    })),
    ...ABROAD_COUNTRIES.map((c) => ({
      url: `${baseUrl}/new-year-fitness-plan/in/${c.slug}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    // Wedding-season landing pages (hub + bride / groom / couple).
    {
      url: `${baseUrl}/wedding-fitness-plan`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    ...WEDDING_AUDIENCES.map((a) => ({
      url: `${baseUrl}/wedding-fitness-plan/${a.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.85,
    })),
    {
      url: `${baseUrl}/assessment`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    ...audiencePages,
    {
      url: `${baseUrl}/fit-bharat-mission`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
  ];
}

// ─────────────────────────────────────────────────────────────────────────────
// Sitemap 1: Blog Content — dynamic, fetched from database
// Includes the blog listing page + all individual blog posts
// ─────────────────────────────────────────────────────────────────────────────
async function getBlogPages(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  let blogPosts: { slug: string; updatedAt: Date; publishedAt: Date | null }[] = [];
  try {
    blogPosts = await prisma.blogPost.findMany({
      where: { published: true },
      select: { slug: true, updatedAt: true, publishedAt: true },
      orderBy: { publishedAt: 'desc' },
    });
  } catch {
    // If DB is unavailable, return just the listing page
  }

  const blogListingPage: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/blog`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
  ];

  const blogPostPages: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: post.updatedAt,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  return [...blogListingPage, ...blogPostPages];
}

// ─────────────────────────────────────────────────────────────────────────────
// Sitemap 2: Location Pages — programmatic city-specific SEO pages
// Targets "fitness coach in {city}" queries across India
// ─────────────────────────────────────────────────────────────────────────────
function getLocationPages(): MetadataRoute.Sitemap {
  const now = new Date();
  const citySlugs = getAllCitySlugs();

  const hubPage: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/fitness-coach`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
  ];

  const cityPages: MetadataRoute.Sitemap = citySlugs.map((slug) => ({
    url: `${baseUrl}/fitness-coach/${slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  return [...hubPage, ...cityPages];
}

// ─────────────────────────────────────────────────────────────────────────────
// Sitemap 3: Legal & Policy Pages — low priority, rarely change
// ─────────────────────────────────────────────────────────────────────────────
function getLegalPages(): MetadataRoute.Sitemap {
  const now = new Date();
  const legalPages = [
    'privacy-policy',
    'terms-of-service',
    'refund-policy',
    'cancellation-policy',
    'disclaimer',
  ];

  return legalPages.map((page) => ({
    url: `${baseUrl}/${page}`,
    lastModified: now,
    changeFrequency: 'yearly' as const,
    priority: 0.3,
  }));
}

// ─────────────────────────────────────────────────────────────────────────────
// Sitemap 4: Resources, Feeds & Discovery — knowledge hub, FAQ, feeds
// Includes machine-readable discovery files for AI crawlers
// ─────────────────────────────────────────────────────────────────────────────
function getResourcePages(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    {
      url: `${baseUrl}/calorie-calculator`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tools`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    // Free fitness calculators (BMI, TDEE, protein, macros…) — one page per tool
    ...getAllToolSlugs().map((slug) => ({
      url: `${baseUrl}/tools/${slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    // Indian diet plans by calorie target — hub + one page per plan
    {
      url: `${baseUrl}/diet-plans`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    ...DIET_PLANS.map((p) => ({
      url: `${baseUrl}/diet-plans/${p.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    // Free workout plans — hub + one page per plan
    {
      url: `${baseUrl}/workout-plans`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    ...WORKOUT_PLANS.map((p) => ({
      url: `${baseUrl}/workout-plans/${p.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    // Exercise library — hub, one page per muscle, one how-to page per exercise
    {
      url: `${baseUrl}/exercises`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    ...MUSCLE_PAGES.map((m) => ({
      url: `${baseUrl}/exercises/muscle/${MUSCLE_SLUG[m]}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...EXERCISE_KEYS.map((k) => ({
      url: `${baseUrl}/exercises/${exerciseSlug(k)}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.75,
    })),
    // Seasonal: Ramadan fitness plan (iftar times, iftar/suhoor calories, training windows)
    {
      url: `${baseUrl}/ramadan-fitness-plan`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    // Seasonal: Christmas & New Year party food and drinks calorie guide
    {
      url: `${baseUrl}/christmas-new-year-party-calories`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    // Seasonal: Diwali sweets & snacks calorie guide
    {
      url: `${baseUrl}/diwali-sweets-calories`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/knowledge`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/faq`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/feed.xml`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.5,
    },
  ];
}

// ─────────────────────────────────────────────────────────────────────────────
// Sitemap 5: International Pages — programmatic country landing pages
// Targets "online Indian fitness coach in {country}" / NRI queries worldwide
// ─────────────────────────────────────────────────────────────────────────────
function getInternationalPages(): MetadataRoute.Sitemap {
  const now = new Date();
  const countrySlugs = getAllCountrySlugs();

  const hubPage: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/online-fitness-coach`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
  ];

  const countryPages: MetadataRoute.Sitemap = countrySlugs.map((slug) => ({
    url: `${baseUrl}/online-fitness-coach/${slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  // City pages under each country ("Indian fitness coach in Dubai").
  const cityPages: MetadataRoute.Sitemap = GLOBAL_CITIES.map((city) => ({
    url: globalCityUrl(city),
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.75,
  }));

  // Every plan in every currency (prices from lib/pricing.ts).
  const pricesPage: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/online-fitness-coach/prices`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 },
    // New Year live 1:1 personal trainer (Christmas gift + Jan–Mar block)
    { url: `${baseUrl}/new-year-personal-trainer`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/new-year-fitness-resolutions`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/online-personal-trainer-cost`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/vegetarian-personal-trainer`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/glp-1-personal-trainer`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/couples-personal-trainer`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/online-personal-training-first-session`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/personal-training-offer`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/online-vs-in-person-personal-trainer`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/personal-training-sessions-per-week`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/online-personal-trainer-time-zones`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    // Live 1:1 in Hindi/English/Hinglish, worldwide + booking for parents in India
    { url: `${baseUrl}/hindi-speaking-personal-trainer`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
  ];

  return [...hubPage, ...pricesPage, ...countryPages, ...cityPages];
}

// ─────────────────────────────────────────────────────────────────────────────
// Sitemap 6: Live 1:1 Personal-Trainer City Pages — programmatic pages targeting
// "online personal trainer in {city}" (the highest-value, one-to-one offer).
// ─────────────────────────────────────────────────────────────────────────────
function getPersonalTrainerCityPages(): MetadataRoute.Sitemap {
  const now = new Date();

  const cityPages: MetadataRoute.Sitemap = getAllCitySlugs().map((slug) => ({
    url: `${baseUrl}/online-personal-trainer/${slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.85,
  }));

  const goalPages: MetadataRoute.Sitemap = getAllGoalSlugs().map((slug) => ({
    url: `${baseUrl}/online-personal-trainer/for/${slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.85,
  }));

  return [...cityPages, ...goalPages];
}

// ─────────────────────────────────────────────────────────────────────────────
// Sitemap 7: Food calorie pages — "calories in {food}" answer pages from lib/foods.ts
// ─────────────────────────────────────────────────────────────────────────────
function getFoodCaloriePages(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${baseUrl}/calories`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/calories/compare`, lastModified: now, changeFrequency: 'monthly', priority: 0.75 },
    ...getAllPairSlugs().map((slug) => ({
      url: `${baseUrl}/calories/compare/${slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    ...getAllListSlugs().map((slug) => ({
      url: `${baseUrl}/calories/lists/${slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.75,
    })),
    ...getAllFoodSlugs().map((slug) => ({
      url: `${baseUrl}/calories/${slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ];
}
