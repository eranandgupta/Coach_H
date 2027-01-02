import { ImageResponse } from 'next/server';

export const runtime = 'edge';
export const alt = 'Strength training on a GLP-1 medicine, live with Coach Himanshu';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#0A0F1F', padding: '72px 80px' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: 84, fontWeight: 800, color: 'white', lineHeight: 1.05 }}>On a GLP-1 medicine?</span>
          <span style={{ fontSize: 84, fontWeight: 800, color: 'white', lineHeight: 1.05 }}>Keep your strength.</span>
        </div>
        <div style={{ display: 'flex', background: '#175FFF', borderRadius: 24, padding: '30px 36px' }}>
          <span style={{ fontSize: 36, color: 'white', lineHeight: 1.35 }}>
            Live 1-on-1 strength training over video, three times a week, alongside your doctor&apos;s care.
          </span>
        </div>
        <span style={{ fontSize: 28, color: '#C3CAD9' }}>coachhimanshu.com</span>
      </div>
    ),
    { ...size }
  );
}
