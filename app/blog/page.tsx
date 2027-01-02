import type { Metadata } from 'next';
import BlogList, { type BlogPost } from '@/components/BlogList';
import { prisma } from '@/lib/prisma';

// The article list is in the HTML so search engines can follow every link. Publishing a post
// refreshes this page at once (app/api/blog/route.ts); the timer is the backstop.
export const revalidate = 3600;

async function getPosts(): Promise<BlogPost[] | null> {
  try {
    const posts = await prisma.blogPost.findMany({
      where: { published: true },
      select: { id: true, title: true, slug: true, excerpt: true, coverImage: true, readTime: true, publishedAt: true },
      orderBy: { createdAt: 'desc' },
    });
    return posts.map((p) => ({ ...p, publishedAt: p.publishedAt?.toISOString() ?? null }));
  } catch (error) {
    // A build must not fail when the database is unreachable: the browser loads the list instead.
    // After that, throw, so Next keeps serving the last good page.
    if (process.env.NEXT_PHASE === 'phase-production-build') return null;
    throw error;
  }
}

export const metadata: Metadata = {
  title: 'Fitness Blog - Expert Tips, Workouts & Nutrition Advice',
  description:
    'Read expert fitness articles by Coach Himanshu. Science-backed workout tips, nutrition advice, diet plans, and inspiring transformation stories to fuel your fitness journey.',
  openGraph: {
    title: 'Fitness Blog - Expert Tips & Nutrition Advice | Coach Himanshu',
    description:
      'Science-backed workout tips, nutrition advice, and inspiring transformation stories from NASM Certified Coach Himanshu.',
    url: 'https://coachhimanshu.com/blog',
  },
  alternates: {
    canonical: 'https://coachhimanshu.com/blog',
  },
};

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://coachhimanshu.com' },
              { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://coachhimanshu.com/blog' },
            ],
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Blog',
            name: 'Coach Himanshu Fitness Blog',
            description: 'Expert fitness articles covering workouts, nutrition, diet plans, injury prevention, and transformation stories by NASM Certified Coach Himanshu.',
            url: 'https://coachhimanshu.com/blog',
            publisher: {
              '@type': 'Organization',
              name: 'Coach Himanshu',
              url: 'https://coachhimanshu.com',
              logo: { '@type': 'ImageObject', url: 'https://coachhimanshu.com/favicon.png' },
            },
            author: {
              '@type': 'Person',
              name: 'Coach Himanshu',
              url: 'https://coachhimanshu.com/about',
              jobTitle: 'NASM Certified Fitness Coach',
            },
            about: [
              { '@type': 'Thing', name: 'Fitness Training' },
              { '@type': 'Thing', name: 'Nutrition' },
              { '@type': 'Thing', name: 'Weight Loss' },
              { '@type': 'Thing', name: 'Muscle Building' },
              { '@type': 'Thing', name: 'Home Workouts' },
              { '@type': 'Thing', name: 'Indian Diet Plans' },
              { '@type': 'Thing', name: 'Rehabilitation' },
            ],
            inLanguage: 'en',
            isAccessibleForFree: true,
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'Fitness Blog - Expert Tips, Workouts & Nutrition Advice',
            description:
              'Read expert fitness articles by Coach Himanshu. Science-backed workout tips, nutrition advice, diet plans, and inspiring transformation stories.',
            url: 'https://coachhimanshu.com/blog',
            isPartOf: {
              '@type': 'WebSite',
              name: 'Coach Himanshu',
              url: 'https://coachhimanshu.com',
            },
            about: {
              '@type': 'Thing',
              name: 'Fitness & Health Education',
            },
            audience: {
              '@type': 'Audience',
              audienceType: 'Fitness enthusiasts, beginners, athletes, health-conscious individuals',
            },
            creator: {
              '@type': 'Person',
              name: 'Coach Himanshu',
              url: 'https://coachhimanshu.com/about',
            },
            inLanguage: 'en',
            ...(posts && {
              mainEntity: {
                '@type': 'ItemList',
                numberOfItems: posts.length,
                itemListElement: posts.map((p, i) => ({
                  '@type': 'ListItem',
                  position: i + 1,
                  name: p.title,
                  url: `https://coachhimanshu.com/blog/${p.slug}`,
                })),
              },
            }),
          }),
        }}
      />
      <BlogList initialPosts={posts} />
    </>
  );
}
