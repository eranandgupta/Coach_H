'use client';

import { useEffect, useRef } from 'react';

type Flake = { x: number; y: number; r: number; speed: number; sway: number; phase: number };

/** Light snowfall inside a positioned parent. Runs only while on screen; off for reduced motion. */
export default function Snow({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];
    const resize = () => {
      const nw = canvas.clientWidth;
      const nh = canvas.clientHeight;
      if (nw === w && nh === h) return;
      // Phones change the height as the address bar hides; only re-scatter when the width changes.
      const scatter = nw !== w;
      w = nw;
      h = nh;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (scatter) {
        flakes = Array.from({ length: Math.min(80, Math.round((w * h) / 9000)) }, () => {
          const depth = Math.random();
          return {
            x: Math.random() * w,
            y: Math.random() * h,
            r: 1 + depth * 2.2,
            speed: 16 + depth * 30, // nearer flakes are bigger and fall faster
            sway: 6 + Math.random() * 14,
            phase: Math.random() * Math.PI * 2,
          };
        });
      }
    };
    resize();

    let raf = 0;
    let last = 0;
    const frame = (t: number) => {
      const dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
      last = t;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = document.documentElement.classList.contains('light') ? '#86A3DC' : '#FFFFFF';
      for (const f of flakes) {
        f.y += f.speed * dt;
        if (f.y > h + 4) {
          f.y = -4;
          f.x = Math.random() * w;
        }
        ctx.globalAlpha = 0.25 + f.r * 0.16;
        ctx.beginPath();
        ctx.arc(f.x + Math.sin(t / 1600 + f.phase) * f.sway, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };

    // rAF already pauses in hidden tabs; the observer stops it once the hero is scrolled away.
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (entry.isIntersecting) raf = requestAnimationFrame(frame);
    });
    observer.observe(canvas);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
