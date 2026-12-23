'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface FooterGroup {
  title: string;
  links: { href: string; label: string }[];
}

/**
 * Footer link groups: open columns from `md` up, tap-to-open rows on phones.
 * Closed groups are hidden with CSS only, so every link stays in the HTML for crawlers.
 */
export default function FooterLinks({ groups }: { groups: FooterGroup[] }) {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="border-t border-white/[0.08] md:grid md:grid-cols-3 md:gap-x-8 md:gap-y-10 md:py-12 lg:grid-cols-5">
      {groups.map((g, i) => {
        const isOpen = open === g.title;
        const id = `footer-group-${i}`;
        return (
          <nav key={g.title} aria-label={g.title} className="border-b border-white/[0.08] md:border-0">
            <h3 className="hidden text-sm font-semibold text-white md:mb-4 md:block">{g.title}</h3>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={id}
              onClick={() => setOpen(isOpen ? null : g.title)}
              className="flex min-h-[52px] w-full items-center justify-between text-left text-[15px] font-semibold text-white md:hidden"
            >
              {g.title}
              <ChevronDown aria-hidden className={`h-5 w-5 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            <ul id={id} className={`${isOpen ? 'block' : 'hidden'} pb-3 md:block md:space-y-3 md:pb-0`}>
              {g.links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="flex min-h-[44px] items-center text-[15px] text-gray-300 transition-colors hover:text-brand-blue md:inline md:min-h-0 md:text-sm"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        );
      })}
    </div>
  );
}
