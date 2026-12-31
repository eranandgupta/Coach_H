import { ImageResponse } from 'next/server';
import { targetYear } from '@/lib/newYearFitness';

export const runtime = 'edge';
export const alt = "New Year's fitness resolutions you can keep, by Coach Himanshu";
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#0A0F1F', padding: '72px 80px' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: 84, fontWeight: 800, color: 'white', lineHeight: 1.05 }}>Fitness resolutions</span>
          <span style={{ fontSize: 84, fontWeight: 800, color: 'white', lineHeight: 1.05 }}>you can keep in {String(targetYear())}</span>
        </div>
        <div style={{ display: 'flex', background: '#175FFF', borderRadius: 24, padding: '30px 36px' }}>
          <span style={{ fontSize: 36, color: 'white', lineHeight: 1.35 }}>
            I will do a 30-minute strength workout on Monday, Wednesday and Friday at 7:00 am.
          </span>
        </div>
        <span style={{ fontSize: 28, color: '#C3CAD9' }}>Write yours at coachhimanshu.com</span>
      </div>
    ),
    { ...size }
  );
}
