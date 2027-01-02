/** @type {import('next').NextConfig} */
const withPWA = require('next-pwa')({
  dest: 'public',
  register: false,
  skipWaiting: true,
  clientsClaim: true,
  // next-pwa otherwise caches the start URL (/dashboard) NetworkFirst under 'start-url',
  // ahead of every runtimeCaching rule: an old build's dashboard served on a slow
  // connection is exactly the stale-page crash the NetworkOnly page rule below prevents.
  cacheStartUrl: false,
  disable: process.env.NODE_ENV === 'development',
  buildExcludes: [
    /middleware-manifest\.json$/,
    /chunks\/.*$/,
    /css\/.*$/,
    /app-build-manifest\.json$/,
    /build-manifest\.json$/,
    /\/_next\/static\/.*$/,
  ],
  publicExcludes: [
    '!icons/**',
    '!logo.png',
    '!favicon.png',
    '!manifest.json',
    '!offline.html',
    // Never precache video. Workbox's precache route answers every request with
    // the full 200 body, but Safari/WebKit only plays <video> from 206 byte-range
    // responses — precached MP4s stall or never start in Safari. The runtime
    // `.mp4` route below (RangeRequestsPlugin) handles them correctly instead.
    '!*.mp4',
  ],
  fallbacks: {
    document: '/offline.html',
  },
  runtimeCaching: [
    {
      urlPattern: /^https:\/\/fonts\.(?:gstatic)\.com\/.*/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'google-fonts-webfonts',
        expiration: {
          maxEntries: 4,
          maxAgeSeconds: 365 * 24 * 60 * 60 // 365 days
        }
      }
    },
    {
      urlPattern: /^https:\/\/fonts\.(?:googleapis)\.com\/.*/i,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'google-fonts-stylesheets',
        expiration: {
          maxEntries: 4,
          maxAgeSeconds: 7 * 24 * 60 * 60 // 7 days
        }
      }
    },
    {
      urlPattern: /\.(?:eot|otf|ttc|ttf|woff|woff2|font.css)$/i,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'static-font-assets',
        expiration: {
          maxEntries: 4,
          maxAgeSeconds: 7 * 24 * 60 * 60 // 7 days
        }
      }
    },
    {
      urlPattern: /^https:\/\/ik\.imagekit\.io\/.*/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'imagekit-assets',
        expiration: {
          maxEntries: 128,
          maxAgeSeconds: 30 * 24 * 60 * 60 // 30 days
        }
      }
    },
    {
      urlPattern: /\.(?:jpg|jpeg|gif|png|svg|ico|webp)$/i,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'static-image-assets',
        expiration: {
          maxEntries: 64,
          maxAgeSeconds: 24 * 60 * 60 // 24 hours
        }
      }
    },
    {
      urlPattern: /\/_next\/image\?url=.+$/i,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'next-image',
        expiration: {
          maxEntries: 64,
          maxAgeSeconds: 24 * 60 * 60 // 24 hours
        }
      }
    },
    {
      urlPattern: /\.(?:mp3|wav|ogg)$/i,
      handler: 'CacheFirst',
      options: {
        rangeRequests: true,
        cacheName: 'static-audio-assets',
        expiration: {
          maxEntries: 32,
          maxAgeSeconds: 24 * 60 * 60 // 24 hours
        }
      }
    },
    {
      urlPattern: /\.(?:mp4)$/i,
      handler: 'CacheFirst',
      options: {
        rangeRequests: true,
        cacheName: 'static-video-assets',
        expiration: {
          maxEntries: 32,
          maxAgeSeconds: 24 * 60 * 60 // 24 hours
        }
      }
    },
    {
      // Build output is content-hashed and served `immutable`, so a cached copy can
      // never be stale. NetworkFirst here only added a network round trip plus a
      // Cache Storage write for every chunk on every page load.
      urlPattern: /\/_next\/static\/.+\.(?:js|css)$/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'next-static',
        expiration: {
          maxEntries: 128,
          maxAgeSeconds: 30 * 24 * 60 * 60 // 30 days
        }
      }
    },
    {
      urlPattern: /\.(?:js)$/i,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'static-js-assets',
        expiration: {
          maxEntries: 48,
          maxAgeSeconds: 24 * 60 * 60 // 24 hours
        },
        networkTimeoutSeconds: 5
      }
    },
    {
      urlPattern: /\.(?:css|less)$/i,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'static-style-assets',
        expiration: {
          maxEntries: 32,
          maxAgeSeconds: 24 * 60 * 60 // 24 hours
        },
        networkTimeoutSeconds: 5
      }
    },
    {
      urlPattern: /\/_next\/data\/.+\/.+\.json$/i,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'next-data',
        expiration: {
          maxEntries: 32,
          maxAgeSeconds: 24 * 60 * 60 // 24 hours
        },
        networkTimeoutSeconds: 5
      }
    },
    {
      // Authenticated, per-user data: never answer from the SW cache. A slow
      // network (>10s) used to fall back to a cached copy — stale subscriptions,
      // and data that outlived logout on a shared device.
      urlPattern: /\/api\/.*$/i,
      handler: 'NetworkOnly',
      method: 'GET',
      options: {}, // next-pwa reads options.* on every entry when fallbacks are on
    },
    {
      // Pages and React Server Component payloads always come from the network. A copy
      // cached by an older build points at JS chunks the new build no longer serves, which
      // crashed the installed app with "Application error: a client-side exception" after
      // a deploy on slow connections. Offline, documents still fall back to /offline.html.
      urlPattern: ({ request, url, sameOrigin }) =>
        sameOrigin &&
        !url.pathname.startsWith('/api/') &&
        (request.mode === 'navigate' || request.headers.get('RSC') === '1' || url.searchParams.has('_rsc')),
      handler: 'NetworkOnly',
      options: {},
    },
    {
      // Same-origin only. A bare /.*/ also captured every third-party request
      // (Cashfree checkout, analytics, video host), adding a 5s-timeout hop and
      // filling Cache Storage with padded opaque responses.
      urlPattern: ({ sameOrigin }) => sameOrigin,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'others',
        expiration: {
          maxEntries: 32,
          maxAgeSeconds: 60 * 60 // 1 hour
        },
        networkTimeoutSeconds: 5
      }
    }
  ]
});

const nextConfig = {
  // Keep ETags off. Next 13 stores the response status with every timed-refresh (ISR) page: if a
  // returning visitor's If-None-Match request triggers the refresh, the 304 it sent is cached and
  // everyone after gets an empty 304 (Safari downloads it as a file) until the next deploy.
  // Happened live to /online-personal-trainer and /new-year-personal-trainer, 27 Dec 2026.
  generateEtags: false,
  eslint: {
    ignoreDuringBuilds: true,
  },
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      'framer-motion',
      '@radix-ui/react-accordion',
      '@radix-ui/react-dialog',
      '@radix-ui/react-dropdown-menu',
      '@radix-ui/react-tabs',
      '@radix-ui/react-tooltip',
      'recharts',
    ],
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production' ? { exclude: ['error', 'warn'] } : false,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'ik.imagekit.io',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'screenpal.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'uxwing.com',
        pathname: '/**',
      },
    ],
  },
  async rewrites() {
    // Sitemap index (see app/sitemap-index.xml/route.ts); robots.txt points here.
    return [{ source: '/sitemap.xml', destination: '/sitemap-index.xml' }];
  },
  async redirects() {
    return [
      // Consolidate www → non-www so search engines index a single canonical host
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.coachhimanshu.com' }],
        destination: 'https://coachhimanshu.com/:path*',
        permanent: true,
      },
      // Food DB v6 merged the duplicate "brown-bread" entry into "bread-brown"
      { source: '/calories/brown-bread', destination: '/calories/bread-brown', permanent: true },
      // Addresses that articles link to but that never existed: send them to the real post
      ...[
        ['how-to-lose-weight-without-going-to-gym', 'how-to-lose-weight-without-going-to-the-gym'],
        ['how-much-protein-per-day-india', 'how-much-protein-per-day-indian-guide-to-muscle-fat-loss'],
        ['how-many-steps-per-day-to-lose-weight', 'how-many-steps-a-day-to-lose-weight-india-guide'],
        ['how-much-does-online-fitness-coach-cost-in-india', 'how-much-does-an-online-fitness-coach-cost-in-india'],
        ['best-time-to-workout-morning-vs-evening', 'best-time-to-work-out-morning-vs-evening-india-guide'],
        ['best-workout-schedule-for-working-professionals-india', 'best-workout-schedule-for-working-professionals-in-india'],
        ['indian-vegetarian-bodybuilding-complete-protein-workout-guide', 'indian-vegetarian-bodybuilding-complete-protein-and-workout-guide'],
        ['beginners-guide-to-protein-supplements-in-india', 'beginner-s-guide-to-protein-supplements-in-india'],
        ['pcos-weight-loss-diet-exercise-plan-indian-women', 'pcos-weight-loss-diet-exercise-plan-for-indian-women'],
        ['health-revolution-sale-july', 'from-awareness-to-action-the-health-revolution-sale-is-here'],
      ].map(([from, to]) => ({ source: `/blog/${from}`, destination: `/blog/${to}`, permanent: true })),
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      // /llms.txt and /llms-full.txt are now dynamic route handlers
      // (app/llms.txt/route.ts, app/llms-full.txt/route.ts) that set their own
      // Content-Type and Cache-Control from live data.
    ];
  },
  webpack: (config, { isServer }) => {
    // Disable following symlinks to avoid permission errors on Windows
    config.resolve.symlinks = false;
    // Reduce bundle size by not bundling moment locales if present
    if (!isServer) {
      config.resolve.fallback = { ...config.resolve.fallback, fs: false };
    }
    return config;
  },
};

module.exports = withPWA(nextConfig);
