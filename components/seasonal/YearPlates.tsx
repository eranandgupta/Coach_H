/**
 * Weight plates spelling 2026; the 6 rolls away and a 7 rolls in. The travel is one full turn
 * of the plate's edge (2 x pi x r), so it reads as rolling, not sliding.
 * Motion lives in seasonal.css, driven by `data-season` on an ancestor (still | wait | play).
 */
const R = 64;
const Y = 156;
const X = [70, 200, 330, 460];

const CONFETTI = Array.from({ length: 30 }, (_, i) => {
  const angle = (-170 + (160 * i) / 29) * (Math.PI / 180);
  const reach = 130 + ((i * 53) % 120);
  return {
    dx: Math.round(Math.cos(angle) * reach),
    dy: Math.round(Math.sin(angle) * reach * 0.7),
    spin: ((i * 97) % 540) - 270,
    color: ['#C9A646', '#175FFF', '#E8ECF3'][i % 3],
  };
});

function Plate({ x, digit, fill, edge, text }: { x: number; digit: string; fill: string; edge: string; text: string }) {
  return (
    <>
      <circle cx={x} cy={Y} r={R} fill={edge} />
      <circle cx={x} cy={Y} r={R - 5} fill={fill} />
      <circle cx={x} cy={Y} r={R - 14} fill="none" stroke={edge} strokeWidth="2" opacity="0.6" />
      <text x={x} y={Y + 24} textAnchor="middle" fontSize="68" fontWeight="800" fill={text}>{digit}</text>
    </>
  );
}

const BLUE = { fill: '#175FFF', edge: '#0F3FB0', text: '#FFFFFF' };
const SILVER = { fill: '#E8ECF3', edge: '#A9B3C6', text: '#0A0F1F' };
const GOLD = { fill: '#C9A646', edge: '#8F7427', text: '#0A0F1F' };
const SLATE = { fill: '#33466F', edge: '#1F2C4A', text: '#FFFFFF' };

export default function YearPlates() {
  return (
    <svg viewBox="0 0 530 250" className="mx-auto w-full max-w-[560px] overflow-visible" role="img" aria-label="Weight plates spelling 2027">
      <ellipse cx="265" cy="226" rx="262" ry="7" fill="#000" opacity="0.14" />
      <g className="sn-nudge">
        <Plate x={X[0]} digit="2" {...BLUE} />
        <Plate x={X[1]} digit="0" {...SILVER} />
        <Plate x={X[2]} digit="2" {...BLUE} />
      </g>
      <g className="sn-out"><g className="sn-out-spin"><Plate x={X[3]} digit="6" {...SLATE} /></g></g>
      <g className="sn-in"><g className="sn-in-spin"><Plate x={X[3]} digit="7" {...GOLD} /></g></g>
      <g aria-hidden>
        {CONFETTI.map((c, i) => (
          <rect
            key={i}
            className="sn-confetti"
            x={X[3] - 3}
            y={Y - R}
            width="7"
            height="12"
            rx="1"
            fill={c.color}
            style={{ '--dx': `${c.dx}px`, '--dy': `${c.dy}px`, '--spin': `${c.spin}deg` } as React.CSSProperties}
          />
        ))}
      </g>
    </svg>
  );
}
