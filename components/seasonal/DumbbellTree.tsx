/**
 * Christmas tree built from hex dumbbells seen end-on, heaviest at the bottom, on a kettlebell.
 * Motion lives in seasonal.css, driven by `data-season` on an ancestor (still | wait | play).
 */
const R = 44;
const W = Math.sqrt(3) * R;
const CX = 250;
const TOP = 122;
const n = (v: number) => Math.round(v * 10) / 10;

const hex = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 90);
    return `${n(cx + r * Math.cos(a))},${n(cy + r * Math.sin(a))}`;
  }).join(' ');

const GREENS = ['#1F7A4D', '#1A6B43', '#238757'];
const ROWS = [5, 10, 15, 20, 25].map((kg, row) => {
  const cy = TOP + row * R * 1.5;
  const left = CX - (row * W) / 2;
  const cells = Array.from({ length: row + 1 }, (_, i) => ({ cx: left + i * W, cy, fill: GREENS[(row + i * 2) % 3] }));
  // The wire follows the zigzag under each row, with a bulb at every low point.
  const wire = cells
    .map((c, i) => `${i ? 'L' : 'M'}${n(c.cx - W / 2)} ${n(cy + R / 2)}L${n(c.cx)} ${n(cy + R)}`)
    .join('') + `L${n(cells[row].cx + W / 2)} ${n(cy + R / 2)}`;
  return { kg, cells, wire };
});
const BULBS = ['#FFD66B', '#FFFFFF', '#E5484D'];

export default function DumbbellTree() {
  return (
    <svg
      viewBox="0 0 500 520"
      className="mx-auto w-full max-w-[400px] overflow-visible lg:max-w-[460px]"
      role="img"
      aria-label="A Christmas tree made of stacked dumbbells with lights and a gold star, standing on a kettlebell"
    >
      <defs>
        <radialGradient id="sn-star-glow">
          <stop offset="0.3" stopColor="#FFD66B" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFD66B" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={CX} cy="506" rx="120" ry="8" fill="#000" opacity="0.16" />

      <g className="sn-base">
        <path d="M222 450c-6-34 6-46 28-46s34 12 28 46" fill="none" stroke="#51617F" strokeWidth="13" />
        <path d="M250 430c34 0 54 20 54 44 0 14-7 25-16 32h-76c-9-7-16-18-16-32 0-24 20-44 54-44z" fill="#51617F" />
        <circle cx={CX} cy="472" r="17" fill="none" stroke="#7E8FB0" strokeWidth="2" />
      </g>

      {ROWS.map((row, r) => (
        <g key={row.kg} className="sn-row" style={{ animationDelay: `${0.25 + (4 - r) * 0.16}s` }}>
          {row.cells.map((c, i) => (
            <g key={i}>
              <polygon points={hex(c.cx, c.cy, R - 2)} fill="#0F4A2E" stroke="#0F4A2E" strokeWidth="3" strokeLinejoin="round" />
              <polygon points={hex(c.cx, c.cy - 2, R - 7)} fill={c.fill} stroke={c.fill} strokeWidth="5" strokeLinejoin="round" />
              <text x={n(c.cx)} y={n(c.cy + 6)} textAnchor="middle" fontSize="22" fontWeight="800" fill="#FFFFFF">{row.kg}</text>
            </g>
          ))}
        </g>
      ))}

      {ROWS.map((row, r) => (
        <g key={row.kg}>
          <path className="sn-wire" pathLength={1} d={row.wire} fill="none" stroke="#D9B65A" strokeWidth="2.5" strokeLinejoin="round" style={{ animationDelay: `${1.35 + r * 0.12}s` }} />
          {row.cells.map((c, i) => (
            <g key={i} className="sn-bulb" style={{ animationDelay: `${1.6 + r * 0.12 + i * 0.05}s` }}>
              <circle className="sn-glow" cx={n(c.cx)} cy={n(c.cy + R + 3)} r="13" fill={BULBS[(r + i) % 3]} opacity="0.22" style={{ animationDelay: `${((r * 5 + i * 3) % 7) * 0.4}s` }} />
              <circle cx={n(c.cx)} cy={n(c.cy + R + 3)} r="5.5" fill={BULBS[(r + i) % 3]} stroke="#8F7427" strokeWidth="1" />
            </g>
          ))}
        </g>
      ))}

      <g className="sn-star">
        <circle className="sn-glow" cx={CX} cy="46" r="62" fill="url(#sn-star-glow)" opacity="0.3" />
        <path d="M250 12l10.6 21.5 23.7 3.4-17.2 16.7 4.1 23.6L250 66.1l-21.2 11.1 4.1-23.6-17.2-16.7 23.7-3.4z" fill="#F2C14E" stroke="#B98A1E" strokeWidth="2" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
