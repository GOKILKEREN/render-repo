import React from 'react';
import { clamp, easeIn, easeInOut, easeOut, kf, lerp, rnd } from '../anim';
import { Hero, Look, Pose, basePose, faceAt, poseAt, walkPose, LEG_LEN } from '../rig';
import { NightSky, Stars, Moon, DuskSky, Sun } from '../kit';
import { Glow, LightVeil } from '../light';

// The village set: a vertical, ink-painted storybook world. Everything is drawn in code, in a 1080 x 1920
// frame, with the same rule as the rest of the studio: each shot is a pure function of its own clock.

export const V = {
  nightTop: '#0A1220',
  nightMid: '#122638',
  nightLow: '#28464C',
  moon: '#F6E7BE',
  moonShade: '#D8C9A4',
  ground: '#2A2520',
  lane: '#3B332B',
  laneLight: '#5A4A3B',
  wood: '#5B4038',
  woodLight: '#7A5747',
  woodDark: '#33241F',
  paper: '#E7D9BC',
  paperShade: '#C9B894',
  rice: '#D9C9A3',
  amber: '#FFB45E',
  amberDeep: '#D9772E',
  teal: '#2F6E69',
  tealDeep: '#1E4A48',
  yellow: '#E9C46A',
  yellowDeep: '#C9962E',
  red: '#A94A3A',
  redDeep: '#7A2F27',
  ink: '#17151C',
  fog: '#A8C0C8',
  rain: '#9FB8C8',
  skin: '#E8C9A0',
  skinDeep: '#C79B72',
  cloth: '#3C4A54',
  clothLight: '#586A72',
};

export const vT = (cx: number, cy: number, s: number) => `translate(540 960) scale(${s}) translate(${-cx} ${-cy})`;

export const VillageDefs: React.FC = () => (
  <defs>
    <linearGradient id="vskyNight" x1="0" y1="-300" x2="0" y2="1250" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stopColor={V.nightTop} />
      <stop offset="55%" stopColor={V.nightMid} />
      <stop offset="100%" stopColor={V.nightLow} />
    </linearGradient>
    <linearGradient id="vskyDawn" x1="0" y1="-300" x2="0" y2="1250" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stopColor="#263B55" />
      <stop offset="52%" stopColor="#8A6A5C" />
      <stop offset="100%" stopColor="#E6A45E" />
    </linearGradient>
    <radialGradient id="vlamp">
      <stop offset="0%" stopColor="#FFF2C9" stopOpacity={1} />
      <stop offset="22%" stopColor={V.amber} stopOpacity={0.75} />
      <stop offset="100%" stopColor={V.amberDeep} stopOpacity={0} />
    </radialGradient>
    <linearGradient id="vbeam" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor="#FFF4C9" stopOpacity={0.8} />
      <stop offset="45%" stopColor="#FFE2A0" stopOpacity={0.28} />
      <stop offset="100%" stopColor="#FFE2A0" stopOpacity={0} />
    </linearGradient>
    <linearGradient id="vrain" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={V.rain} stopOpacity={0} />
      <stop offset="100%" stopColor={V.rain} stopOpacity={0.7} />
    </linearGradient>
    <filter id="vpaper" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves={3} seed={9} result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.32 -0.12" result="a" />
      <feComposite in="a" in2="SourceGraphic" operator="in" />
    </filter>
    <filter id="vsoft" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation={6} />
    </filter>
    <filter id="vblur14" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation={14} />
    </filter>
    <filter id="vblur24" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation={24} />
    </filter>
    <linearGradient id="vfadeBottom" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#000" stopOpacity={0} />
      <stop offset="100%" stopColor="#000" stopOpacity={0.68} />
    </linearGradient>
    <linearGradient id="vfadeTop" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#000" stopOpacity={0.55} />
      <stop offset="100%" stopColor="#000" stopOpacity={0} />
    </linearGradient>
  </defs>
);

/** Paper grain and a soft vertical vignette, laid over a set before the actors. */
export const PaperVeil: React.FC<{ o?: number }> = ({ o = 0.22 }) => (
  <g pointerEvents="none">
    <rect x={-100} y={-100} width={1280} height={2120} fill="#000" filter="url(#vpaper)" opacity={o} />
    <rect x={-100} y={-100} width={1280} height={400} fill="url(#vfadeTop)" />
    <rect x={-100} y={1500} width={1280} height={520} fill="url(#vfadeBottom)" />
  </g>
);

export const Sky: React.FC<{ t: number; dawn?: number; moon?: boolean; rain?: number }> = ({ t, dawn = 0, moon = true, rain = 0 }) => (
  <g>
    {dawn > 0 ? <rect x={-200} y={-300} width={1480} height={1600} fill="url(#vskyDawn)" opacity={dawn} /> : null}
    <rect x={-200} y={-300} width={1480} height={1600} fill="url(#vskyNight)" opacity={1 - dawn} />
    {moon ? (
      <g opacity={0.9 - 0.35 * dawn}>
        <Moon x={820} y={250} r={62} bloom={0.75} />
        <Stars seed={14} x0={-40} y0={-40} w={1160} h={620} t={t} n={52} o={0.65 - 0.3 * dawn} />
      </g>
    ) : null}
    {/* soft cloud bands */}
    {[0, 1, 2, 3].map((i) => (
      <path
        key={i}
        d={`M ${-180 + i * 290 + Math.sin(t / 90 + i) * 18} ${300 + i * 78} q 130 -44 260 0 q 120 -28 230 8 l 0 34 q -190 26 -490 0 Z`}
        fill="#0B1424"
        opacity={0.28 - i * 0.04}
      />
    ))}
    {rain > 0 ? <Rain t={t} o={rain} /> : null}
  </g>
);

export const Rain: React.FC<{ t: number; o?: number; seed?: number }> = ({ t, o = 0.55, seed = 4 }) => (
  <g opacity={o} pointerEvents="none">
    {Array.from({ length: 110 }).map((_, i) => {
      const sp = 28 + rnd(seed, i) * 28;
      const x = ((rnd(seed + 1, i) * 1320 + t * 5.5) % 1320) - 120;
      const y = ((rnd(seed + 2, i) * 2200 + t * sp) % 2300) - 160;
      const len = 30 + rnd(seed + 3, i) * 42;
      return <path key={i} d={`M ${x} ${y} L ${x - 13} ${y + len}`} stroke={V.rain} strokeWidth={1.4 + rnd(seed + 4, i) * 1.8} opacity={0.22 + rnd(seed + 5, i) * 0.5} strokeLinecap="round" />;
    })}
    <rect x={-100} y={-100} width={1280} height={2120} fill={V.rain} opacity={0.035} />
  </g>
);

export const Hill: React.FC<{ y: number; color?: string; flip?: boolean }> = ({ y, color = '#0C1822', flip }) => (
  <path d={flip ? `M -120 ${y} Q 160 ${y - 130} 430 ${y - 40} Q 720 ${y + 60} 1200 ${y - 90} L 1200 1500 L -120 1500 Z` : `M -120 ${y} Q 200 ${y - 80} 500 ${y - 150} Q 820 ${y - 40} 1200 ${y - 60} L 1200 1500 L -120 1500 Z`} fill={color} />
);

export const House: React.FC<{ x: number; y: number; s?: number; lit?: number; empty?: boolean; flip?: number }> = ({ x, y, s = 1, lit = 0.5, empty = false, flip = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s * flip} ${s})`}>
    <path d="M -92 0 L -92 -118 L 0 -196 L 92 -118 L 92 0 Z" fill={empty ? '#171A1D' : '#2A2C2C'} stroke={V.ink} strokeWidth={4} />
    <path d="M -108 -112 L 0 -210 L 108 -112 L 92 -104 L 0 -190 L -92 -104 Z" fill={empty ? '#0E1012' : '#3C302A'} stroke={V.ink} strokeWidth={4} />
    <rect x={-24} y={-112} width={48} height={112} fill={empty ? '#080A0C' : '#1C1714'} stroke={V.ink} strokeWidth={3} />
    <rect x={-68} y={-150} width={28} height={30} fill={empty ? '#101216' : '#2A1C16'} stroke={V.ink} strokeWidth={3} />
    <rect x={40} y={-150} width={28} height={30} fill={empty ? '#101216' : '#2A1C16'} stroke={V.ink} strokeWidth={3} />
    {lit > 0 && !empty ? (
      <g opacity={lit}>
        <rect x={-64} y={-146} width={20} height={22} fill={V.amber} />
        <rect x={44} y={-146} width={20} height={22} fill={V.amber} />
        <Glow x={-54} y={-136} r={62} o={0.35 * lit} />
        <Glow x={54} y={-136} r={62} o={0.35 * lit} />
      </g>
    ) : null}
    <path d="M -98 0 L 98 0 L 118 22 L -118 22 Z" fill={empty ? '#141416' : '#3A3029'} stroke={V.ink} strokeWidth={3} />
    {empty ? <path d="M -24 -112 L 24 -112" stroke="#2A2E31" strokeWidth={5} opacity={0.7} /> : null}
  </g>
);

export const Lantern: React.FC<{ x: number; y: number; s?: number; lit?: number; t?: number; post?: boolean }> = ({ x, y, s = 1, lit = 1, t = 0, post = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {post ? <path d="M 0 0 L 0 -150" stroke={V.ink} strokeWidth={12} strokeLinecap="round" /> : null}
    <path d="M -18 -150 L 18 -150 L 12 -118 L -12 -118 Z" fill={V.woodDark} stroke={V.ink} strokeWidth={4} />
    <path d="M -12 -146 L 12 -146 L 9 -122 L -9 -122 Z" fill={lit > 0.15 ? '#FFD98F' : '#4A4238'} opacity={0.95} />
    <path d="M -18 -118 L 18 -118 L 14 -110 L -14 -110 Z" fill={V.woodDark} stroke={V.ink} strokeWidth={3} />
    {lit > 0.15 ? (
      <g opacity={lit}>
        <Glow x={0} y={-134} r={105} o={0.7} />
        <path d="M -10 -140 Q 0 -132 10 -140 Q 4 -120 0 -118 Q -4 -120 -10 -140 Z" fill="#FFF3C4" opacity={0.9 + 0.1 * Math.sin(t / 7)} />
      </g>
    ) : null}
  </g>
);

export const Beam: React.FC<{ x: number; y: number; tx: number; ty: number; w?: number; o?: number; flip?: number }> = ({ x, y, tx, ty, w = 120, o = 0.5, flip = 1 }) => {
  const dx = tx - x;
  const dy = ty - y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * w;
  const ny = (dx / len) * w;
  return (
    <g opacity={o} style={{ mixBlendMode: 'screen' }}>
      <path d={`M ${x} ${y} L ${tx + nx * flip} ${ty + ny * flip} L ${tx - nx * flip} ${ty - ny * flip} Z`} fill="url(#vbeam)" />
      <circle cx={x} cy={y} r={26} fill="#FFF4C9" opacity={0.8} />
      <circle cx={x} cy={y} r={60} fill="#FFE2A0" opacity={0.18} />
    </g>
  );
};

export const Knock: React.FC<{ x: number; y: number; t: number; n?: number; s?: number; o?: number }> = ({ x, y, t, n = 3, s = 1, o = 0.65 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {Array.from({ length: n }).map((_, i) => {
      const p = clamp((t - i * 5) / 26);
      if (p <= 0 || p >= 1) return null;
      return <ellipse key={i} cx={0} cy={0} rx={18 + p * 90} ry={8 + p * 34} fill="none" stroke="#FFE7B0" strokeWidth={3.5 * (1 - p)} opacity={1 - p} />;
    })}
    {[0, 1, 2].map((i) => {
      const p = clamp((t - 8 - i * 4) / 18);
      return p > 0 && p < 1 ? <circle key={`d${i}`} cx={(i - 1) * 18} cy={-p * 26} r={2.4} fill="#FFE7B0" opacity={1 - p} /> : null;
    })}
  </g>
);

export const Broom: React.FC<{ x: number; y: number; s?: number; lean?: number }> = ({ x, y, s = 1, lean = -12 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${lean})`}>
    <path d="M 0 0 L 0 -150" stroke={V.woodLight} strokeWidth={8} strokeLinecap="round" />
    <path d="M -20 0 L 20 0 L 14 52 L -14 52 Z" fill="#8A6A3A" stroke={V.ink} strokeWidth={3} />
    {Array.from({ length: 7 }).map((_, i) => (
      <path key={i} d={`M ${-18 + i * 6} 6 L ${-23 + i * 6} 54`} stroke="#C9A25E" strokeWidth={2.5} />
    ))}
  </g>
);

export const Sack: React.FC<{ x: number; y: number; s?: number; lean?: number; o?: number }> = ({ x, y, s = 1, lean = 0, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${lean})`} opacity={o}>
    <path d="M -38 0 Q -46 -58 -24 -88 L -14 -108 Q 0 -116 14 -108 L 24 -88 Q 46 -58 38 0 Q 0 10 -38 0 Z" fill={V.paperShade} stroke={V.ink} strokeWidth={4} />
    <path d="M -14 -108 Q 0 -96 14 -108" stroke={V.woodDark} strokeWidth={5} fill="none" />
    <path d="M -24 -50 Q 0 -40 24 -50" stroke="#B09A72" strokeWidth={3} fill="none" opacity={0.7} />
  </g>
);

export const Cup: React.FC<{ x: number; y: number; s?: number; steam?: number; t?: number }> = ({ x, y, s = 1, steam = 0, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -16 0 L 16 0 L 12 -30 L -12 -30 Z" fill="#E8DDC4" stroke={V.ink} strokeWidth={3} />
    <path d="M 12 -24 Q 28 -24 26 -12 Q 24 0 12 -4" stroke={V.ink} strokeWidth={4} fill="none" />
    {steam > 0
      ? [0, 1].map((i) => (
          <path key={i} d={`M ${-6 + i * 12} -34 q ${-7 + Math.sin(t / 9 + i) * 5} -16 ${Math.sin(t / 7 + i) * 4} -34 q ${7 + Math.sin(t / 8 + i) * 5} -18 ${Math.sin(t / 6 + i) * 6} -36`} stroke="#FFF3D0" strokeWidth={4} fill="none" opacity={0.22 + 0.16 * steam} strokeLinecap="round" />
        ))
      : null}
  </g>
);

export const Chair: React.FC<{ x: number; y: number; s?: number; small?: number; empty?: number; flip?: number }> = ({ x, y, s = 1, small = 0, empty = 1, flip = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s * (1 - small * 0.3) * flip} ${s})`} opacity={empty}>
    <path d="M -24 0 L -24 -56 L 24 -56 L 24 0" stroke={V.woodDark} strokeWidth={8} fill="none" strokeLinecap="round" />
    <path d="M -24 -56 L -24 -150 M 24 -56 L 24 -150 M -24 -150 L 24 -150 M -24 -120 L 24 -120" stroke={V.woodDark} strokeWidth={8} strokeLinecap="round" />
    <rect x={-30} y={-62} width={60} height={12} rx={5} fill={V.wood} stroke={V.ink} strokeWidth={3} />
    <path d="M -24 0 L -28 36 M 24 0 L 28 36" stroke={V.woodDark} strokeWidth={7} strokeLinecap="round" />
  </g>
);

export const Table: React.FC<{ x: number; y: number; w?: number; s?: number; cloth?: number }> = ({ x, y, w = 560, s = 1, cloth = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M ${-w / 2} 0 L ${w / 2} 0 L ${w / 2 + 18} -26 L ${-w / 2 - 18} -26 Z`} fill={V.wood} stroke={V.ink} strokeWidth={4} />
    <rect x={-w / 2 - 10} y={-26} width={w + 20} height={22} fill={V.woodLight} stroke={V.ink} strokeWidth={3} />
    <path d={`M ${-w / 2 + 16} 0 L ${-w / 2 + 10} 180 M ${w / 2 - 16} 0 L ${w / 2 - 10} 180`} stroke={V.woodDark} strokeWidth={14} strokeLinecap="round" />
    {cloth > 0 ? <path d={`M ${-w / 2 - 4} -24 L ${w / 2 + 4} -24 L ${w / 2 + 10} 62 L ${-w / 2 - 10} 62 Z`} fill="#D7C7A6" opacity={0.85 * cloth} /> : null}
  </g>
);

export const Doll: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
    <circle cx={0} cy={-34} r={14} fill={V.paper} stroke={V.ink} strokeWidth={3} />
    <path d="M -12 -48 Q 0 -62 12 -48" stroke={V.woodDark} strokeWidth={4} fill="none" />
    <path d="M -13 -20 L 13 -20 L 18 20 L -18 20 Z" fill={V.red} stroke={V.ink} strokeWidth={3} />
    <path d="M -13 -10 L -28 10 M 13 -10 L 28 10 M -8 20 L -12 40 M 8 20 L 12 40" stroke={V.ink} strokeWidth={4} strokeLinecap="round" />
    <circle cx={-4} cy={-35} r={1.8} fill={V.ink} />
    <circle cx={4} cy={-35} r={1.8} fill={V.ink} />
  </g>
);

export const Sandal: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
    <ellipse cx={0} cy={0} rx={34} ry={13} fill="#C9A25E" stroke={V.ink} strokeWidth={3} />
    <path d="M -18 -6 Q 0 -28 18 -6" stroke={V.redDeep} strokeWidth={5} fill="none" />
    <path d="M -22 6 Q 0 12 22 6" stroke="#8A6A3A" strokeWidth={2.5} fill="none" />
  </g>
);

export const Fog: React.FC<{ x: number; y: number; t: number; n?: number; o?: number; s?: number }> = ({ x, y, t, n = 3, o = 0.18, s = 1 }) => (
  <g opacity={o} filter="url(#vsoft)">
    {Array.from({ length: n }).map((_, i) => (
      <ellipse key={i} cx={x + (i - (n - 1) / 2) * 20 + Math.sin(t / 18 + i) * 10} cy={y - i * 18 - Math.abs(Math.sin(t / 20 + i)) * 8} rx={(16 + i * 5) * s} ry={(9 + i * 3) * s} fill="#EAF4F4" />
    ))}
  </g>
);

export const Well: React.FC<{ x: number; y: number; s?: number; full?: number; rope?: number; beam?: number }> = ({ x, y, s = 1, full = 1, rope = 0, beam = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={150} ry={48} fill="#1A1A1A" opacity={0.5} />
    <path d="M -130 0 L -112 -130 L 112 -130 L 130 0 Z" fill="#4A4A46" stroke={V.ink} strokeWidth={5} />
    <path d="M -130 0 Q 0 34 130 0 L 112 -130 Q 0 -104 -112 -130 Z" fill="#2E2E2C" stroke={V.ink} strokeWidth={5} />
    <ellipse cx={0} cy={-130} rx={112} ry={30} fill="#0A0C0E" stroke={V.ink} strokeWidth={4} />
    <path d="M -112 -130 L -112 -310 M 112 -130 L 112 -310 M -112 -310 L 112 -310" stroke={V.woodDark} strokeWidth={14} strokeLinecap="round" />
    <path d="M -136 -310 L 136 -310 L 100 -352 L -100 -352 Z" fill="#3A2A22" stroke={V.ink} strokeWidth={4} />
    <path d="M -80 -310 L -80 -210" stroke={V.paperShade} strokeWidth={3} opacity={0.6} />
    <g transform={`translate(0 ${-210 + rope * 70})`}>
      <path d="M -30 0 L 30 0 L 24 42 L -24 42 Z" fill="#6A5A46" stroke={V.ink} strokeWidth={4} />
      <ellipse cx={0} cy={2} rx={30} ry={9} fill={full > 0.5 ? '#7FB0B0' : '#2A2A2A'} stroke={V.ink} strokeWidth={3} />
      {full > 0.5 ? <ellipse cx={0} cy={-2} rx={24} ry={7} fill="#A8D0CE" opacity={0.7} /> : null}
    </g>
    <path d={`M -30 -210 L 0 ${-170 + rope * 70} L 30 -210`} stroke={V.paperShade} strokeWidth={3} fill="none" opacity={0.65} />
    {beam > 0 ? <Beam x={-190} y={-300} tx={60} ty={-110} w={70} o={beam} /> : null}
  </g>
);

export const Barn: React.FC<{ x: number; y: number; s?: number; open?: number; lit?: number; t?: number }> = ({ x, y, s = 1, open = 1, lit = 0.6, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -220 0 L -220 -230 L 0 -360 L 220 -230 L 220 0 Z" fill="#2A211D" stroke={V.ink} strokeWidth={6} />
    <path d="M -250 -220 L 0 -380 L 250 -220 L 220 -206 L 0 -344 L -220 -206 Z" fill="#4A3528" stroke={V.ink} strokeWidth={5} />
    <path d="M -220 -60 L 220 -60 M -220 -120 L 220 -120 M -220 -180 L 220 -180" stroke="#1C1512" strokeWidth={5} opacity={0.7} />
    <path d="M -70 0 L -70 -210 L 70 -210 L 70 0 Z" fill={open > 0.5 ? '#070809' : '#2A211D'} stroke={V.ink} strokeWidth={5} />
    <g transform={`rotate(${-open * 58} -70 -210)`}>
      <path d="M -70 0 L -70 -210 L 0 -210 L 0 0 Z" fill="#3A2A22" stroke={V.ink} strokeWidth={5} />
      <path d="M -58 -10 L -58 -200 M -12 -10 L -12 -200" stroke="#241A16" strokeWidth={4} />
    </g>
    <g opacity={lit}>
      <Glow x={0} y={-120} r={230} o={0.35} />
      <path d="M -60 0 L -60 -200 L 60 -200 L 60 0 Z" fill={V.amber} opacity={0.12} />
    </g>
    <path d="M -260 0 L 260 0 L 290 34 L -290 34 Z" fill="#2A211D" stroke={V.ink} strokeWidth={5} />
    {Array.from({ length: 6 }).map((_, i) => (
      <Sack key={i} x={-160 + i * 64} y={-12 - (i % 2) * 8} s={0.52} lean={(i % 2 ? 4 : -3)} />
    ))}
    <path d="M -190 -300 L -160 -320 M 190 -300 L 160 -320" stroke="#C9A25E" strokeWidth={3} opacity={0.4} />
    <path d="M -120 -280 Q 0 -310 120 -280" stroke="#C9A25E" strokeWidth={2.5} fill="none" opacity={0.3} />
    <Fog x={0} y={-30} t={t} n={4} o={0.08} s={1.4} />
  </g>
);

export const Hall: React.FC<{ x: number; y: number; s?: number; t?: number; lamps?: number; rain?: number; net?: number; table?: number; door?: number }> = ({ x, y, s = 1, t = 0, lamps = 1, rain = 0, net = 0, table = 0, door = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-520} y={-700} width={1040} height={760} fill="#211C18" />
    <rect x={-540} y={-720} width={1080} height={36} fill="#3A2A22" />
    <path d="M -520 -700 L 520 -700 L 620 60 L -620 60 Z" fill="#2A241F" />
    <path d="M -520 60 L 520 60 L 620 420 L -620 420 Z" fill="#3A3028" />
    {Array.from({ length: 8 }).map((_, i) => (
      <path key={i} d={`M ${-500 + i * 142} -700 L ${-560 + i * 160} 60`} stroke="#1B1714" strokeWidth={4} opacity={0.55} />
    ))}
    <path d="M -520 -700 L -520 60 M 520 -700 L 520 60" stroke="#15110F" strokeWidth={10} />
    {[-420, -140, 140, 420].map((lx, i) => (
      <Lantern key={i} x={lx} y={-540} s={0.62} lit={clamp(lamps - i * 0.18)} t={t} post={false} />
    ))}
    <g opacity={0.18}>
      {[-420, -140, 140, 420].map((lx, i) => <rect key={i} x={lx - 90} y={-470} width={180} height={470} fill="url(#vbeam)" />)}
    </g>
    {net > 0 ? <Net x={-330} y={-80} w={660} h={260} o={net} /> : null}
    {door > 0 ? (
      <g transform={`translate(${420} ${-80}) rotate(${-door * 50})`}>
        <rect x={-120} y={-260} width={240} height={300} fill="#3A2A22" stroke={V.ink} strokeWidth={5} />
        <path d="M -90 -230 L 90 -230 M -90 -180 L 90 -180" stroke="#241A16" strokeWidth={4} />
      </g>
    ) : null}
    {table > 0 ? (
      <g>
        <Table x={0} y={120} w={720} s={0.95} cloth={1} />
        {[-300, -180, -60, 60, 180, 300].map((cx, i) => (
          <Chair key={i} x={cx} y={190} s={0.8} empty={0.8} />
        ))}
      </g>
    ) : null}
    {rain > 0 ? <Rain t={t} o={rain * 0.5} seed={8} /> : null}
    <Fog x={0} y={80} t={t} n={5} o={0.08} s={1.8} />
  </g>
);

export const Net: React.FC<{ x: number; y: number; w?: number; h?: number; o?: number; s?: number }> = ({ x, y, w = 400, h = 220, o = 1, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {Array.from({ length: 7 }).map((_, i) => (
      <path key={`v${i}`} d={`M ${-w / 2 + (i * w) / 6} ${-h / 2} Q ${-w / 2 + (i * w) / 6 + 16} 0 ${-w / 2 + (i * w) / 6} ${h / 2}`} stroke="#C9B894" strokeWidth={2.4} fill="none" />
    ))}
    {Array.from({ length: 5 }).map((_, i) => (
      <path key={`h${i}`} d={`M ${-w / 2} ${-h / 2 + (i * h) / 4} Q 0 ${-h / 2 + (i * h) / 4 + 22} ${w / 2} ${-h / 2 + (i * h) / 4}`} stroke="#C9B894" strokeWidth={2.4} fill="none" />
    ))}
    {Array.from({ length: 10 }).map((_, i) => (
      <circle key={`k${i}`} cx={-w / 2 + rnd(3, i) * w} cy={-h / 2 + rnd(4, i) * h} r={3} fill="#E7D9BC" opacity={0.6} />
    ))}
  </g>
);

export const EmptyHouse: React.FC<{ x: number; y: number; s?: number; t?: number; dust?: number; drawings?: number; bed?: number; sacks?: number }> = ({ x, y, s = 1, t = 0, dust = 0.4, drawings = 0, bed = 0, sacks = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-460} y={-620} width={920} height={720} fill="#181A1C" />
    <path d="M -460 -620 L 460 -620 L 520 100 L -520 100 Z" fill="#24221F" />
    <path d="M -460 100 L 460 100 L 520 420 L -520 420 Z" fill="#2E2822" />
    <path d="M -460 -620 L -460 100 M 460 -620 L 460 100" stroke="#101112" strokeWidth={10} />
    <path d="M -460 -620 L 460 -620" stroke="#0B0C0D" strokeWidth={12} />
    {Array.from({ length: 7 }).map((_, i) => (
      <path key={i} d={`M ${-430 + i * 142} -620 L ${-480 + i * 160} 100`} stroke="#1C1B19" strokeWidth={3} opacity={0.5} />
    ))}
    {/* window with grey daylight */}
    <rect x={-350} y={-500} width={210} height={230} fill="#2A3540" stroke={V.ink} strokeWidth={6} />
    <path d="M -245 -500 L -245 -270 M -350 -385 L -140 -385" stroke={V.ink} strokeWidth={6} />
    <rect x={-344} y={-494} width={198} height={218} fill="#5C6C72" opacity={0.25} />
    {/* small table */}
    <Table x={-40} y={40} w={330} s={0.8} />
    <Chair x={-210} y={80} s={0.7} empty={0.85} />
    {/* drawings on the back wall */}
    {drawings > 0 ? <Drawings x={-330} y={-430} s={0.9} o={drawings} /> : null}
    {/* bed behind sacks */}
    {bed > 0 ? (
      <g opacity={bed}>
        <rect x={180} y={-30} width={260} height={130} rx={10} fill="#3A3028" stroke={V.ink} strokeWidth={4} />
        <path d="M 180 -10 Q 310 -80 440 -10 L 440 40 L 180 40 Z" fill="#6A5A46" />
        <path d="M 200 20 Q 310 -20 420 20 L 420 70 L 200 70 Z" fill="#8A7A5E" />
        <Doll x={250} y={-10} s={0.7} rot={-12} />
      </g>
    ) : null}
    {sacks > 0 ? (
      <g opacity={sacks}>
        {[0, 1, 2, 3].map((i) => <Sack key={i} x={140 + i * 46} y={180} s={0.9} lean={i % 2 ? 5 : -4} />)}
      </g>
    ) : null}
    {dust > 0 ? (
      <g opacity={dust} style={{ mixBlendMode: 'screen' }}>
        {Array.from({ length: 44 }).map((_, i) => (
          <circle key={i} cx={-430 + ((rnd(4, i) * 860 + t * 0.3) % 860)} cy={-560 + ((rnd(5, i) * 600 + Math.sin(t / 30 + i) * 20) % 600)} r={1.2 + rnd(6, i) * 2.2} fill="#E7D9BC" opacity={0.2 + rnd(7, i) * 0.5} />
        ))}
      </g>
    ) : null}
    <Fog x={0} y={160} t={t} n={4} o={0.07} s={1.5} />
  </g>
);

export const Drawings: React.FC<{ x: number; y: number; s?: number; o?: number; focus?: number }> = ({ x, y, s = 1, o = 1, focus = 0 }) => {
  const papers = [
    [-210, -40, -6], [-70, -80, 3], [80, -35, -3], [210, -80, 5], [-150, 110, 4], [0, 90, -5], [160, 120, 2],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      {papers.map(([px, py, rot], i) => (
        <g key={i} transform={`translate(${px} ${py}) rotate(${rot})`} opacity={focus && i !== 2 ? 0.55 : 1}>
          <rect x={-72} y={-58} width={144} height={116} fill={V.paper} stroke="#B09A72" strokeWidth={2} />
          <path d="M -54 40 L 54 40" stroke="#8A6A3A" strokeWidth={2} opacity={0.4} />
          <circle cx={-20} cy={10} r={9} fill="none" stroke={i % 3 ? V.teal : V.red} strokeWidth={4} />
          <path d="M -20 19 L -20 40 M -34 26 L -6 26 M -20 40 L -32 54 M -20 40 L -8 54" stroke={i % 3 ? V.teal : V.red} strokeWidth={3.5} strokeLinecap="round" />
          <path d="M 18 20 L 18 42 M 10 28 L 26 28 M 18 42 L 10 56 M 18 42 L 26 56" stroke={V.amberDeep} strokeWidth={3.5} strokeLinecap="round" />
          <rect x={30} y={12} width={16} height={20} fill="none" stroke={V.woodDark} strokeWidth={2} />
          <path d="M 30 12 L 38 4 L 46 12" stroke={V.woodDark} strokeWidth={2} fill="none" />
        </g>
      ))}
      {focus ? (
        <g transform="translate(80 -35) rotate(-3)">
          <rect x={-84} y={-68} width={168} height={136} fill={V.paper} stroke="#8A6A3A" strokeWidth={4} />
          <circle cx={-28} cy={-4} r={12} fill="none" stroke={V.red} strokeWidth={4} />
          <path d="M -28 8 L -28 36 M -46 18 L -10 18 M -28 36 L -42 58 M -28 36 L -14 58" stroke={V.red} strokeWidth={4} strokeLinecap="round" />
          <path d="M 18 36 L 18 62 M 6 44 L 30 44 M 18 62 L 6 78 M 18 62 L 30 78" stroke={V.teal} strokeWidth={4} strokeLinecap="round" />
          <rect x={38} y={30} width={26} height={32} fill="none" stroke={V.woodDark} strokeWidth={3} />
          <path d="M 38 30 L 51 18 L 64 30" stroke={V.woodDark} strokeWidth={3} fill="none" />
          {/* the empty chair and a crayon clock with no hands, no letters */}
          <g transform="translate(10 92)">
            <path d="M -18 0 L -18 -26 M 18 0 L 18 -26 M -18 -26 L 18 -26" stroke={V.amberDeep} strokeWidth={4} strokeLinecap="round" />
            <circle cx={0} cy={-40} r={14} fill="none" stroke={V.amberDeep} strokeWidth={4} />
          </g>
        </g>
      ) : null}
    </g>
  );
};

export const Memory: React.FC<{ t: number; o?: number }> = ({ t, o = 1 }) => (
  <g opacity={o}>
    <rect x={-100} y={-100} width={1280} height={2120} fill="#E3B46A" opacity={0.12} />
    <rect x={-100} y={-100} width={1280} height={2120} fill="url(#vpaper)" opacity={0.25} />
    {Array.from({ length: 26 }).map((_, i) => (
      <circle key={i} cx={rnd(12, i) * 1080} cy={rnd(13, i) * 1920} r={2 + rnd(14, i) * 4} fill="#FFF2C9" opacity={0.12 + 0.2 * Math.sin(t / 14 + i)} />
    ))}
  </g>
);

// ---------- the cast ----------
export const HARU: Look = {
  skin: '#C79B72', skinShade: '#A87E5A', hand: '#C79B72', jacket: '#2E4A52', jacketShade: '#223840',
  accent: '#A94A3A', limb: '#2A3A40', line: '#101418', shoe: '#3A2A22', face: '#17151C', hair: '#3A2E28', extra: 'cap',
};
export const SARI: Look = {
  skin: '#D8AE84', skinShade: '#B98A64', hand: '#D8AE84', jacket: '#6A3E38', jacketShade: '#4E2C28',
  accent: '#D9A85E', limb: '#3A3030', line: '#17151C', shoe: '#3A2A22', face: '#17151C', hair: '#2E201C', extra: 'kerchief',
};
export const GIRL: Look = {
  skin: '#E3B98C', skinShade: '#C99A70', hand: '#E3B98C', jacket: '#E9C46A', jacketShade: '#C9962E',
  accent: '#F6EFE3', limb: '#E3B98C', line: '#17151C', shoe: '#A94A3A', face: '#17151C', hair: '#2E201C', extra: 'bunches',
};
export const WATCH: Look = {
  skin: '#B9825C', skinShade: '#966444', hand: '#B9825C', jacket: '#3C4A54', jacketShade: '#2A353C',
  accent: '#D9A85E', limb: '#2A353C', line: '#101418', shoe: '#2A211D', face: '#17151C', hair: '#1E1714', extra: 'cap',
};
export const ELDER: Look = {
  skin: '#C79B72', skinShade: '#A87E5A', hand: '#C79B72', jacket: '#3A3A40', jacketShade: '#2A2A30',
  accent: '#8A5A3A', limb: '#2A2A30', line: '#101418', shoe: '#1A1A1E', face: '#17151C', hair: '#B8B0A0', extra: 'suit',
};
export const WOMAN: Look = {
  skin: '#D8AE84', skinShade: '#B98A64', hand: '#D8AE84', jacket: '#4A5A4A', jacketShade: '#364436',
  accent: '#D9A85E', limb: '#364436', line: '#17151C', shoe: '#3A2A22', face: '#17151C', hair: '#2E201C', extra: 'bob',
};

/** A tiny helper for the many small background villagers: same rig, quieter colour. */
export const extraLook = (i: number): Look => {
  const palettes = [
    { jacket: '#4A4A52', jacketShade: '#34343A', accent: '#A94A3A' },
    { jacket: '#4A5A4A', jacketShade: '#364436', accent: '#D9A85E' },
    { jacket: '#5A4A3A', jacketShade: '#42362A', accent: '#2F6E69' },
  ];
  const p = palettes[i % palettes.length];
  return { ...WOMAN, ...p, skin: i % 2 ? '#C79B72' : '#D8AE84', skinShade: i % 2 ? '#A87E5A' : '#B98A64' };
};

export const Lane: React.FC<{ t: number; dawn?: number; rain?: number; lights?: number; brooms?: number; emptyEnd?: number; warm?: number }> = ({
  t, dawn = 0, rain = 0, lights = 1, brooms = 0, emptyEnd = 0, warm = 0,
}) => (
  <g>
    <Sky t={t} dawn={dawn} rain={rain} />
    <Hill y={790} color="#0B1A22" />
    <Hill y={860} color="#0E2026" flip />
    {/* far houses along the lane */}
    {[-1, 0, 1, 2, 3].map((i) => (
      <House key={`f${i}`} x={120 + i * 210} y={890} s={0.5 + (i % 2) * 0.08} lit={0.25 + 0.2 * lights} flip={i % 2 ? -1 : 1} empty={emptyEnd > 0 && i === 4} />
    ))}
    {/* the lane: a widening path from the far village to the camera */}
    <path d="M 420 820 L 660 820 L 1120 1920 L -40 1920 Z" fill={V.lane} />
    <path d="M 450 830 L 630 830 L 960 1920 L 120 1920 Z" fill="#4A4034" opacity={0.55} />
    {Array.from({ length: 16 }).map((_, i) => {
      const y = 880 + i * 70;
      const p = (y - 820) / 1100;
      const w = 40 + p * 220;
      return <path key={i} d={`M ${540 - w} ${y} Q 540 ${y + 18} ${540 + w} ${y}`} stroke="#2A2520" strokeWidth={2 + p * 4} fill="none" opacity={0.5} />;
    })}
    {/* near houses, left and right, cropped by the frame */}
    <g transform="translate(-40 0)">
      <House x={120} y={1470} s={1.25} lit={0.7 * lights} />
      <Lantern x={250} y={1440} s={0.95} lit={lights} t={t} />
      {brooms > 0 ? <Broom x={310} y={1465} s={1.2} lean={-8} /> : null}
    </g>
    <g transform="translate(40 0)">
      <House x={960} y={1430} s={1.35} lit={0.55 * lights} flip={-1} />
      <Lantern x={820} y={1420} s={0.9} lit={lights * 0.9} t={t} />
      {brooms > 0 ? <Broom x={760} y={1440} s={1.15} lean={10} /> : null}
    </g>
    {/* the empty house at the end of the lane */}
    {emptyEnd > 0 ? (
      <g transform={`translate(${760} ${860}) scale(${0.8})`} opacity={emptyEnd}>
        <House x={0} y={0} s={1.4} lit={0} empty />
        <path d="M -34 -40 L 34 -40 L 26 40 L -26 40 Z" fill="#050607" stroke={V.ink} strokeWidth={4} />
        <path d="M 24 -40 L 62 -14 L 56 32 L 26 40 Z" fill="#1A1A1A" stroke={V.ink} strokeWidth={4} opacity={0.8} />
      </g>
    ) : null}
    {/* foreground grass and stones */}
    {Array.from({ length: 22 }).map((_, i) => (
      <path key={`g${i}`} d={`M ${-30 + rnd(20, i) * 1160} 1900 q ${-12 + rnd(21, i) * 24} -60 ${rnd(22, i) * 30} -110`} stroke="#18241E" strokeWidth={4 + rnd(23, i) * 4} fill="none" opacity={0.7} />
    ))}
    {warm > 0 ? <rect x={-100} y={-100} width={1280} height={2120} fill="#E3A45E" opacity={0.08 * warm} /> : null}
    <PaperVeil o={0.18} />
  </g>
);

export const Porch: React.FC<{ x: number; y: number; s?: number; lit?: number; open?: number; t?: number }> = ({ x, y, s = 1, lit = 0.7, open = 0, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -260 0 L 260 0 L 320 90 L -320 90 Z" fill="#3A3028" stroke={V.ink} strokeWidth={5} />
    <path d="M -240 -360 L 240 -360 L 240 0 L -240 0 Z" fill="#2A241F" stroke={V.ink} strokeWidth={5} />
    <path d="M -260 -360 L 260 -360 L 300 -410 L -300 -410 Z" fill="#4A3528" stroke={V.ink} strokeWidth={5} />
    <path d="M -120 0 L -120 -300 L 120 -300 L 120 0 Z" fill={open > 0.4 ? '#08090A' : '#1A1512'} stroke={V.ink} strokeWidth={5} />
    <g transform={`rotate(${-open * 55} -120 -300)`}>
      <path d="M -120 0 L -120 -300 L 0 -300 L 0 0 Z" fill="#3A2A22" stroke={V.ink} strokeWidth={5} />
      <circle cx={-24} cy={-150} r={7} fill="#C9A25E" />
    </g>
    <Lantern x={-190} y={-220} s={0.62} lit={lit} t={t} post={false} />
    <path d="M -260 0 L 260 0" stroke="#6A5A46" strokeWidth={7} />
    {lit > 0.1 ? <Glow x={0} y={-160} r={220} o={0.18 * lit} /> : null}
  </g>
);

export const Mats: React.FC<{ x: number; y: number; s?: number; t?: number }> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${i * 190} 0) rotate(${i * 3 - 3})`}>
        <ellipse cx={0} cy={0} rx={120} ry={42} fill="#B8A276" opacity={0.9} />
        <ellipse cx={0} cy={-6} rx={112} ry={36} fill={V.rice} />
        {Array.from({ length: 18 }).map((_, k) => (
          <path key={k} d={`M ${-90 + (k % 9) * 22} ${-20 + Math.floor(k / 9) * 18} l 8 4`} stroke="#C9B27E" strokeWidth={2.4} opacity={0.7} />
        ))}
      </g>
    ))}
  </g>
);

export const Fence: React.FC<{ x: number; y: number; s?: number; n?: number }> = ({ x, y, s = 1, n = 6 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({ length: n }).map((_, i) => (
      <g key={i} transform={`translate(${i * 62} 0)`}>
        <path d="M 0 0 L 0 -90" stroke={V.woodDark} strokeWidth={9} strokeLinecap="round" />
        <path d="M 0 -78 L 0 -96" stroke={V.woodDark} strokeWidth={5} strokeLinecap="round" />
      </g>
    ))}
    <path d={`M 0 -30 L ${(n - 1) * 62} -30 M 0 -64 L ${(n - 1) * 62} -64`} stroke={V.woodDark} strokeWidth={8} />
  </g>
);

export const WatchPost: React.FC<{ x: number; y: number; s?: number; t?: number; lit?: number; log?: number }> = ({ x, y, s = 1, t = 0, lit = 0.8, log = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -180 0 L 180 0 L 220 60 L -220 60 Z" fill="#2A211D" stroke={V.ink} strokeWidth={5} />
    <path d="M -160 -260 L 160 -260 L 160 0 L -160 0 Z" fill="#1C1A17" stroke={V.ink} strokeWidth={5} />
    <path d="M -190 -260 L 190 -260 L 230 -310 L -230 -310 Z" fill="#3A2A22" stroke={V.ink} strokeWidth={5} />
    <path d="M -110 0 L -110 -210 L 110 -210 L 110 0 Z" fill="#070809" />
    <g transform="translate(0 -40)">
      <ellipse cx={0} cy={0} rx={110} ry={30} fill="#4A3528" stroke={V.ink} strokeWidth={5} />
      <ellipse cx={0} cy={-16} rx={86} ry={20} fill="#1A1410" />
      <path d="M -70 -16 L 70 -16" stroke="#6A5A46" strokeWidth={5} opacity={0.6} />
      <g transform={`rotate(${log * -18} 80 -16)`}>
        <path d="M 80 -16 L 190 -16" stroke="#8A6A3A" strokeWidth={9} strokeLinecap="round" />
      </g>
    </g>
    <Lantern x={-150} y={-220} s={0.6} lit={lit} t={t} post={false} />
    {lit > 0.1 ? <Glow x={0} y={-150} r={240} o={0.18 * lit} /> : null}
  </g>
);

export const Cart: React.FC<{ x: number; y: number; s?: number; loaded?: number }> = ({ x, y, s = 1, loaded = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -140 0 L 140 0 L 120 60 L -120 60 Z" fill="#4A3528" stroke={V.ink} strokeWidth={5} />
    <circle cx={-100} cy={60} r={34} fill="none" stroke={V.woodDark} strokeWidth={10} />
    <circle cx={100} cy={60} r={34} fill="none" stroke={V.woodDark} strokeWidth={10} />
    <path d="M 130 20 L 230 40" stroke={V.woodDark} strokeWidth={9} strokeLinecap="round" />
    {loaded > 0 ? (
      <g opacity={loaded}>
        <Sack x={-60} y={-10} s={0.8} lean={-6} />
        <Sack x={10} y={-4} s={0.75} lean={5} />
        <Sack x={70} y={-8} s={0.7} lean={-3} />
      </g>
    ) : null}
  </g>
);

export const Window: React.FC<{ x: number; y: number; s?: number; lit?: number; t?: number }> = ({ x, y, s = 1, lit = 0.5, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-60} y={-80} width={120} height={140} fill={lit > 0.2 ? '#F2C98A' : '#1A1A1A'} stroke={V.ink} strokeWidth={5} />
    <path d="M 0 -80 L 0 60 M -60 -10 L 60 -10" stroke={V.ink} strokeWidth={5} />
    {lit > 0.2 ? <Glow x={0} y={-10} r={130} o={0.3 * lit} /> : null}
  </g>
);
