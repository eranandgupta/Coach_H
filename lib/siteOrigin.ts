import type { NextRequest } from 'next/server';

/** Public origin of the site: SITE_URL when configured, else the request's own origin. */
export function siteOrigin(request: NextRequest): string {
  const configured = process.env.SITE_URL?.trim().replace(/\/+$/, '');
  return configured || request.nextUrl.origin;
}
