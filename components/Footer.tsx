import Image from 'next/image';
import { Instagram, Youtube, Mail, Phone, Facebook, Twitter, ArrowRight, ClipboardCheck, ShieldCheck } from 'lucide-react';
import FooterLinks, { type FooterGroup } from '@/components/FooterLinks';
import { WHATSAPP_ASSESSMENT } from '@/lib/whatsapp';

// Every internal link matters for crawl depth / SEO: regroup, don't drop. Keep groups under ~10 links
// so the columns stay even.
const GROUPS: FooterGroup[] = [
  {
    title: 'Coaching plans',
    links: [
      { href: '/plans', label: 'Plans & Pricing' },
      { href: '/fitness-coaching-for/women', label: 'Coaching for Women' },
      { href: '/fitness-coaching-for/men', label: 'Coaching for Men' },
      { href: '/fitness-coaching-for/family', label: 'Couple & Family' },
      { href: '/fitness-coaching-for/seniors', label: 'Coaching for Seniors' },
      { href: '/fitness-coaching-for/working-professionals', label: 'For Working Professionals' },
      { href: '/new-year-fitness-plan', label: 'New Year Fitness Plan' },
      { href: '/new-year-fitness-resolutions', label: 'Fitness Resolutions' },
      { href: '/wedding-fitness-plan', label: 'Wedding Fitness Plan' },
    ],
  },
  {
    title: 'Live 1:1 training',
    links: [
      { href: '/online-personal-trainer', label: '1:1 Personal Training' },
      { href: '/personal-training-offer', label: 'Live 1:1 Offer' },
      { href: '/couples-personal-trainer', label: 'Couples Trainer' },
      { href: '/hindi-speaking-personal-trainer', label: 'Hindi-Speaking Trainer' },
      { href: '/vegetarian-personal-trainer', label: 'Vegetarian & Jain Trainer' },
      { href: '/glp-1-personal-trainer', label: 'Training on GLP-1 Medicines' },
      { href: '/new-year-personal-trainer', label: 'New Year 1:1 Trainer' },
    ],
  },
  {
    title: 'Costs and guides',
    links: [
      { href: '/personal-trainer-cost-india', label: 'Personal Trainer Cost' },
      { href: '/online-personal-trainer-cost', label: 'Trainer Cost Worldwide' },
      { href: '/online-fitness-coach/prices', label: 'Prices in Your Currency' },
      { href: '/online-personal-training-first-session', label: 'Your First Session' },
      { href: '/online-personal-trainer-time-zones', label: 'Session Times by City' },
      { href: '/personal-training-sessions-per-week', label: 'Sessions per Week' },
      { href: '/online-vs-in-person-personal-trainer', label: 'Online vs In-Person Trainer' },
    ],
  },
  {
    title: 'Free tools and food',
    links: [
      { href: '/tools', label: 'Fitness Calculators' },
      { href: '/calorie-calculator', label: 'Calorie Calculator' },
      { href: '/calories', label: 'Food Calorie Chart' },
      { href: '/diet-plans', label: 'Indian Diet Plans' },
      { href: '/workout-plans', label: 'Free Workout Plans' },
      { href: '/exercises', label: 'Exercise Library' },
      { href: '/christmas-new-year-party-calories', label: 'Party Food & Drink Calories' },
      { href: '/diwali-sweets-calories', label: 'Diwali Sweets Calories' },
      { href: '/ramadan-fitness-plan', label: 'Ramadan Fitness Plan' },
    ],
  },
  {
    title: 'Coach Himanshu',
    links: [
      { href: '/about', label: 'About Coach Himanshu' },
      { href: '/blog', label: 'Blog' },
      // /assessment is the post-signup form for logged-in clients; visitors chat on WhatsApp instead.
      { href: WHATSAPP_ASSESSMENT, label: 'Free Assessment' },
      { href: '/dashboard', label: 'Member Dashboard' },
      { href: '/contact', label: 'Contact' },
    ],
  },
];

const LEGAL = [
  { href: '/privacy-policy', label: 'Privacy Policy' },
  { href: '/terms-of-service', label: 'Terms of Service' },
  { href: '/refund-policy', label: 'Refund Policy' },
  { href: '/cancellation-policy', label: 'Cancellation' },
  { href: '/disclaimer', label: 'Disclaimer' },
];

const SOCIALS = [
  { href: 'https://www.instagram.com/coachhimanshusquad_', label: 'Instagram', icon: Instagram },
  { href: 'https://www.youtube.com/@CoachHimanshuKataria', label: 'YouTube', icon: Youtube },
  { href: 'https://www.facebook.com/CouchHimanshuSquad/', label: 'Facebook', icon: Facebook },
  { href: 'https://x.com/coach_himanshu_', label: 'X', icon: Twitter },
];

export default function Footer() {
  return (
    <footer className="relative border-t border-white/[0.06] bg-brand-navy-dark">
      <div className="max-w-7xl mx-auto px-4 md:px-6 pt-10 md:pt-16 pb-8">
        {/* CTA */}
        <div className="dash-hero theme-dark relative overflow-hidden rounded-3xl px-5 py-6 md:px-10 md:py-9 mb-10 md:mb-14 flex flex-col md:flex-row md:items-center gap-5 md:gap-8">
          <div aria-hidden className="dash-hero-bloom pointer-events-none absolute -top-24 -right-10 w-80 h-80 rounded-full blur-3xl" />
          <div className="relative flex-1 min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/60">Start today</p>
            <h2 className="mt-1 text-2xl md:text-3xl font-bold text-white tracking-tight">Ready to start your transformation?</h2>
            <p className="mt-1.5 text-sm text-white/70 max-w-xl">
              Personalised workout and diet plans from an NASM certified coach — delivered online, anywhere.
            </p>
          </div>
          <div className="relative flex flex-col sm:flex-row gap-2.5 shrink-0">
            <a
              href="/plans"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-snow text-ink text-sm font-semibold shadow-lg shadow-black/20 hover:bg-white/90 transition-colors"
            >
              View Plans <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={WHATSAPP_ASSESSMENT}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/10 ring-1 ring-white/20 text-white text-sm font-semibold hover:bg-white/15 transition-colors"
            >
              <ClipboardCheck className="w-4 h-4" /> Free Assessment
            </a>
          </div>
        </div>

        {/* Brand and contact */}
        <div className="mb-8 flex flex-col gap-6 md:mb-10 md:flex-row md:items-end md:justify-between md:gap-10">
          <div>
            <a href="/" aria-label="Coach Himanshu — Home" className="inline-block">
              <Image
                src="https://ik.imagekit.io/oeagl0l4x/public/logo.png?tr=w-200,q-80,f-auto"
                alt="Coach Himanshu"
                width={110}
                height={110}
                className="theme-logo object-cover w-[110px] h-[58px] -ml-1"
              />
            </a>
            <p className="mt-3 text-sm text-gray-400 leading-relaxed max-w-md">
              NASM Certified Bodybuilding Coach &amp; Fitness Educator with 6+ professional diplomas. Making fitness
              guidance affordable, accessible and science-backed.
            </p>
          </div>

          <div className="flex flex-col gap-3 md:shrink-0 md:items-end">
            <div className="flex flex-col sm:flex-row sm:gap-6">
              <a href="mailto:info@coachhimanshu.com" className="inline-flex min-h-[44px] w-fit items-center gap-2.5 text-[15px] text-gray-300 transition-colors hover:text-white">
                <Mail className="h-[18px] w-[18px] text-brand-blue" aria-hidden />
                info@coachhimanshu.com
              </a>
              <a href="tel:+917303484648" className="inline-flex min-h-[44px] w-fit items-center gap-2.5 text-[15px] text-gray-300 transition-colors hover:text-white">
                <Phone className="h-[18px] w-[18px] text-brand-blue" aria-hidden />
                +91 73034 84648
              </a>
            </div>
            <div className="flex gap-2">
              {SOCIALS.map(({ href, label, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.05] text-gray-400 ring-1 ring-white/[0.08] transition-colors hover:bg-brand-blue hover:text-white hover:ring-brand-blue"
                >
                  <Icon className="h-[18px] w-[18px]" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <FooterLinks groups={GROUPS} />

        {/* Bottom bar. Right padding keeps the last line clear of the floating WhatsApp button. */}
        <div className="flex flex-col gap-4 pt-6 md:border-t md:border-white/[0.08] md:pr-20 lg:flex-row lg:items-center lg:justify-between 2xl:pr-0">
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5 md:gap-x-6">
            {LEGAL.map((l) => (
              <a key={l.href} href={l.href} className="inline-flex min-h-[44px] items-center text-[13px] text-gray-400 transition-colors hover:text-white md:min-h-[32px]">
                {l.label}
              </a>
            ))}
          </nav>
          <div className="flex flex-col gap-2 pr-20 text-xs text-gray-500 md:flex-row md:gap-6 md:pr-0">
            <p className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden />
              NASM certified · Secure payments via Cashfree and PayGlocal
            </p>
            <p>&copy; {new Date().getFullYear()} Coach Himanshu. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
