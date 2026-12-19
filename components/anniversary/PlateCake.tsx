/**
 * The sale's picture: a birthday cake built from weight plates. 25, 20, 15 and 10 are real plate
 * sizes and also the sale's discounts, so the heaviest plate is the longest plan.
 * Motion lives in anniversary.css, driven by `data-fest` on an ancestor (still | wait | play).
 */
const PLATES = [
  { off: 25, label: '12 months', w: 440, y: 344, fill: '#175FFF', edge: '#0F3FB0', text: '#FFFFFF' },
  { off: 20, label: '6 months', w: 370, y: 270, fill: '#C9A646', edge: '#8F7427', text: '#0A0F1F' },
  { off: 15, label: '3 months', w: 300, y: 196, fill: '#E8ECF3', edge: '#A9B3C6', text: '#0A0F1F' },
  { off: 10, label: '1 month', w: 230, y: 122, fill: '#33466F', edge: '#1F2C4A', text: '#FFFFFF' },
];

// Fixed positions, so server and browser render the same confetti.
const CONFETTI = Array.from({ length: 34 }, (_, i) => {
  const angle = (-165 + (150 * i) / 33) * (Math.PI / 180);
  const reach = 150 + ((i * 53) % 110);
  return {
    dx: Math.round(Math.cos(angle) * reach),
    dy: Math.round(Math.sin(angle) * reach * 0.55),
    spin: ((i * 97) % 540) - 270,
    delay: 1.75 + ((i * 7) % 10) / 60,
    color: ['#C9A646', '#175FFF', '#E8ECF3'][i % 3],
    round: i % 4 === 0,
  };
});

export default function PlateCake() {
  return (
    <svg
      viewBox="0 0 500 440"
      className="mx-auto w-full max-w-[520px] overflow-visible"
      role="img"
      aria-label="A birthday cake made of weight plates: 25% off 12 months, 20% off 6 months, 15% off 3 months, 10% off 1 month"
    >
      <ellipse cx="250" cy="424" rx="232" ry="10" fill="#000" opacity="0.14" />

      {/* Candle: the bar's sleeve, with a flame */}
      <g className="fest-candle">
        <rect x="241" y="62" width="18" height="64" rx="4" fill="#C9A646" />
        <path d="M241 80l18-9M241 97l18-9M241 114l18-9" stroke="#8F7427" strokeWidth="3" />
      </g>
      <g className="fest-flame">
        <circle cx="250" cy="38" r="34" fill="#FFC861" opacity="0.18" className="fest-glow" />
        <path d="M250 10c10 14 16 21 16 31a16 16 0 0 1-32 0c0-10 6-17 16-31z" fill="#FFB02E" />
        <path d="M250 30c5 7 8 10 8 15a8 8 0 0 1-16 0c0-5 3-8 8-15z" fill="#FFF1C9" />
      </g>

      {PLATES.map((p, i) => {
        const x = 250 - p.w / 2;
        return (
          <g key={p.off} className="fest-plate" style={{ animationDelay: `${i * 0.28}s` }}>
            <rect x={x} y={p.y} width={p.w} height="72" rx="14" fill={p.edge} />
            <rect x={x} y={p.y} width={p.w} height="62" rx="14" fill={p.fill} />
            <rect x={x + 10} y={p.y + 8} width={p.w - 20} height="46" rx="9" fill="none" stroke={p.edge} strokeWidth="1.5" opacity="0.55" />
            <text x={x + 24} y={p.y + 41} fill={p.text} fontSize="28" fontWeight="800">{p.off}% off</text>
            <text x={x + p.w - 24} y={p.y + 38} textAnchor="end" fill={p.text} fontSize="16" fontWeight="600">{p.label}</text>
          </g>
        );
      })}

      <g aria-hidden>
        {CONFETTI.map((c, i) => (
          <rect
            key={i}
            className="fest-confetti"
            x="246"
            y="60"
            width={c.round ? 8 : 6}
            height={c.round ? 8 : 13}
            rx={c.round ? 4 : 1}
            fill={c.color}
            style={{ '--dx': `${c.dx}px`, '--dy': `${c.dy}px`, '--spin': `${c.spin}deg`, animationDelay: `${c.delay}s` } as React.CSSProperties}
          />
        ))}
      </g>
    </svg>
  );
}
