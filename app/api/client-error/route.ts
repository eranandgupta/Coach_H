import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Receives crash reports from components/AppErrorScreen.tsx and writes them to the
// server log (Hostinger: hPanel → Node.js → logs). No personal data beyond the page URL
// and user agent; fields are length-capped.
export async function POST(req: Request) {
  try {
    const text = (await req.text()).slice(0, 4000);
    const b = JSON.parse(text);
    const s = (v: unknown, n: number) => String(v ?? '').slice(0, n);
    console.error('[client-error]', JSON.stringify({
      name: s(b.name, 80),
      message: s(b.message, 500),
      digest: s(b.digest, 40),
      url: s(b.url, 300),
      ua: s(b.ua, 300),
      stack: s(b.stack, 1500),
    }));
  } catch {}
  return new NextResponse(null, { status: 204 });
}
