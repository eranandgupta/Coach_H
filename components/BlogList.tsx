'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnnouncementBar from '@/components/AnnouncementBar';
import { Calendar, Clock, User, ArrowRight, Loader2, Search } from 'lucide-react';

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImage: string | null;
  readTime: number | null;
  publishedAt: string | null;
}

export default function BlogList({ initialPosts }: { initialPosts: BlogPost[] | null }) {
  // No useSearchParams here: on a static page it drops everything up to the Suspense boundary
  // from the HTML, and search engines got a spinner with no article links.
  const [posts, setPosts] = useState<BlogPost[]>(initialPosts ?? []);
  const [loading, setLoading] = useState(!initialPosts);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('q') || '';
    setSearchInput(q);
    setSearchQuery(q);
  }, []);

  // Only when the page was built without the database.
  useEffect(() => {
    if (initialPosts) return;
    fetch('/api/blog')
      .then((r) => (r.ok ? r.json() : []))
      .then(setPosts)
      .catch((error) => console.error('Error fetching posts:', error))
      .finally(() => setLoading(false));
  }, [initialPosts]);

  // Filter and update the address 300ms after the visitor stops typing.
  useEffect(() => {
    if (searchInput === searchQuery) return;
    const timer = setTimeout(() => {
      setSearchQuery(searchInput);
      const url = new URL(window.location.href);
      if (searchInput) url.searchParams.set('q', searchInput);
      else url.searchParams.delete('q');
      window.history.replaceState(window.history.state, '', url);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, searchQuery]);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'Asia/Kolkata', // same date on the server and in every browser
    });
  };

  const filteredPosts = searchQuery
    ? posts.filter((post) => {
        const q = searchQuery.toLowerCase();
        return (
          post.title.toLowerCase().includes(q) ||
          (post.excerpt && post.excerpt.toLowerCase().includes(q))
        );
      })
    : posts;

  return (
    <div className="min-h-screen bg-brand-navy">
      <AnnouncementBar />
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-28 md:pt-36 pb-10 md:pb-20 px-3 md:px-6 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-brand-blue/10 to-transparent pointer-events-none" />
        <div className="absolute top-20 right-10 w-96 h-96 bg-brand-blue/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-brand-gold/5 rounded-full blur-3xl" />

        <div
          className="max-w-4xl mx-auto text-center relative z-10"
        >
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold mb-4 md:mb-6 text-white">
            Fitness <span className="bg-gradient-to-r from-brand-blue to-brand-gold bg-clip-text text-transparent">Insights</span>
          </h1>
          <p className="text-base md:text-xl text-gray-400 max-w-2xl mx-auto px-2">
            Expert advice, science-backed tips, and inspiring stories to fuel your fitness journey
          </p>

          {/* Search Bar */}
          <div className="relative max-w-xl mx-auto mt-8">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search articles..."
              aria-label="Search articles"
              className="w-full bg-brand-navy-light border border-white/10 text-white placeholder-gray-500 rounded-xl px-4 py-3 pl-12 focus:outline-none focus:border-brand-blue/50 transition-colors"
            />
          </div>
        </div>
      </section>

      {/* Blog Posts Grid */}
      <section className="py-6 md:py-12 px-3 md:px-6 max-w-7xl mx-auto">
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-8 h-8 text-brand-blue animate-spin" />
          </div>
        ) : posts.length === 0 ? (
          <div
            className="text-center py-20"
          >
            <p className="text-gray-400 text-lg">No blog posts yet. Check back soon!</p>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div
            className="text-center py-20"
          >
            <p className="text-gray-400 text-lg">
              No results found for &ldquo;{searchQuery}&rdquo;
            </p>
          </div>
        ) : (
          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8"
          >
            {filteredPosts.map((post) => (
              <article
                key={post.id}
                className="group"
              >
                <Link href={`/blog/${post.slug}`}>
                  <div className="bg-brand-navy-light border border-brand-navy-light/50 rounded-lg md:rounded-2xl overflow-hidden hover:border-brand-blue/50 transition-all duration-300 h-full flex flex-col">
                    {/* Cover Image */}
                    {post.coverImage ? (
                      <div className="relative h-44 md:h-56 overflow-hidden bg-gradient-to-br from-brand-blue/20 to-brand-gold/20">
                        <img
                          src={post.coverImage}
                          alt={post.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    ) : (
                      <div className="relative h-44 md:h-56 bg-gradient-to-br from-brand-blue/20 to-brand-gold/20 flex items-center justify-center">
                        <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-brand-blue to-brand-gold rounded-xl md:rounded-2xl flex items-center justify-center">
                          <User className="w-8 h-8 md:w-10 md:h-10 text-white" />
                        </div>
                      </div>
                    )}

                    {/* Content */}
                    <div className="p-3 md:p-6 flex-1 flex flex-col">
                      {/* Meta Info */}
                      <div className="flex items-center gap-3 md:gap-4 text-xs md:text-sm text-gray-400 mb-3 md:mb-4">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(post.publishedAt)}</span>
                        </div>
                        {post.readTime && (
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>{post.readTime} min read</span>
                          </div>
                        )}
                      </div>

                      {/* Title */}
                      <h2 className="text-lg md:text-xl font-bold text-white mb-2 md:mb-3 group-hover:text-brand-blue transition-colors line-clamp-2">
                        {post.title}
                      </h2>

                      {/* Excerpt */}
                      {post.excerpt && (
                        <p className="text-gray-400 text-sm md:text-base mb-4 md:mb-6 line-clamp-3 flex-1">
                          {post.excerpt}
                        </p>
                      )}

                      {/* Read More */}
                      <div className="flex items-center text-brand-blue font-semibold group-hover:gap-3 gap-2 transition-all">
                        <span>Read More</span>
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
}
