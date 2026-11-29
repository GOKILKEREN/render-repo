import React from 'react';
import {
  Barn, Beam, Broom, Cart, Chair, Cup, Doll, Drawings, EmptyHouse, Fence, Fog, GIRL, HARU, Hall, House, Knock, Lane,
  Lantern, Mats, Memory, Net, PaperVeil, Porch, Rain, Sack, Sandal, SARI, Table, VillageDefs, WatchPost, Well, Window as VillageWindow,
  WOMAN, WATCH, ELDER, extraLook, vT, V,
} from '../../engine';
import { Hero, Look, Pose, ShotProps, basePose, clamp, easeIn, easeInOut, easeOut, faceAt, kf, lerp, poseAt, rnd, walkPose, LEG_LEN } from '../../engine';

// 32 shots for "Secret Girl...": a village story told in ink-painted night, rain and lantern light. The girl is a
// real child, never a ghost: every sighting has a physical cause. No on-screen text anywhere.

const G = (scale: number, ground = 1500) => ground - LEG_LEN * scale;
const cast = (look: Look, pose: Partial<Pose>, shadow = 1, rim = 'rimR') => <Hero look={look} pose={{ ...basePose, ...pose } as Pose} shadow={shadow} rimId={rim} />;

const Silhouette: React.FC<{ x: number; y: number; s?: number; o?: number; flip?: number }> = ({ x, y, s = 1, o = 0.72, flip = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s * flip} ${s})`} opacity={o}>
    <circle cx={0} cy={-120} r={34} fill="#101418" />
    <path d="M -30 -92 Q 0 -108 30 -92 L 38 20 L -38 20 Z" fill="#101418" />
    <path d="M -26 20 L -34 90 M 26 20 L 34 90" stroke="#101418" strokeWidth={14} strokeLinecap="round" />
    <path d="M -28 -76 L -58 -20 M 28 -76 L 58 -20" stroke="#101418" strokeWidth={12} strokeLinecap="round" />
  </g>
);

const Bucket: React.FC<{ x: number; y: number; s?: number; water?: number }> = ({ x, y, s = 1, water = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -34 0 L 34 0 L 27 62 L -27 62 Z" fill="#5A4A3A" stroke={V.ink} strokeWidth={4} />
    <path d="M -34 0 Q 0 -16 34 0" stroke={V.paperShade} strokeWidth={4} fill="none" />
    <ellipse cx={0} cy={4} rx={30} ry={9} fill={water > 0.5 ? '#7FB0B0' : '#222'} stroke={V.ink} strokeWidth={3} />
    {water > 0.5 ? <ellipse cx={0} cy={1} rx={23} ry={6} fill="#B8DCD8" opacity={0.65} /> : null}
  </g>
);

const Blanket: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -90 0 Q -100 -40 -50 -54 Q 0 -66 54 -50 Q 100 -36 88 0 Q 50 20 0 18 Q -50 20 -90 0 Z" fill="#6A5A46" stroke={V.ink} strokeWidth={4} />
    <path d="M -68 -18 Q 0 -38 70 -16" stroke="#8A7A5E" strokeWidth={4} fill="none" />
    <path d="M -80 2 Q 0 16 80 0" stroke="#4A3E32" strokeWidth={4} fill="none" />
  </g>
);

const Scale: React.FC<{ x: number; y: number; s?: number; t?: number }> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -110 0 L 110 0" stroke={V.woodDark} strokeWidth={10} strokeLinecap="round" />
    <path d="M -80 0 L -80 -20 M 80 0 L 80 -20" stroke={V.woodDark} strokeWidth={8} />
    <ellipse cx={0} cy={-20} rx={96} ry={18} fill="#8A7A5E" stroke={V.ink} strokeWidth={4} />
    <ellipse cx={0} cy={-24} rx={82} ry={12} fill="#C9B894" />
    <path d="M -62 -28 Q -30 -38 0 -28 Q 34 -40 64 -26" stroke="#A08A62" strokeWidth={3} fill="none" opacity={0.8} />
    {/* small handprints in the rice dust */}
    {[-42, 4, 46].map((hx, i) => (
      <g key={i} transform={`translate(${hx} ${-30 + (i % 2) * 3}) rotate(${i * 8 - 8})`} opacity={0.55 + 0.1 * Math.sin(t / 12 + i)}>
        <ellipse cx={0} cy={0} rx={8} ry={11} fill="#8A6A3A" />
        {[-5, -1, 3, 7].map((fx) => <ellipse key={fx} cx={fx} cy={-12} rx={2} ry={5} fill="#8A6A3A" />)}
      </g>
    ))}
  </g>
);

const Bell: React.FC<{ x: number; y: number; s?: number; swing?: number }> = ({ x, y, s = 1, swing = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${swing})`}>
    <path d="M 0 0 L 0 -38" stroke={V.woodDark} strokeWidth={5} />
    <path d="M -26 -38 Q -24 -86 0 -96 Q 24 -86 26 -38 Z" fill="#B08A3E" stroke={V.ink} strokeWidth={4} />
    <path d="M -30 -38 L 30 -38" stroke={V.ink} strokeWidth={5} />
    <circle cx={0} cy={-30} r={6} fill="#6A4A1E" stroke={V.ink} strokeWidth={3} />
  </g>
);

// ---------- 1: the hook ----------
export const S01: React.FC<ShotProps> = ({ t }) => {
  const p = poseAt(t, [
    { f: 0, p: { x: 545, y: G(1.65, 1540), scale: 1.65, yaw: 0.25, expr: 'neutral', look: -0.4 } },
    { f: 136, p: { x: 560, y: G(1.65, 1540), scale: 1.65, yaw: 0.15, look: 0.2 }, ease: easeInOut },
  ]);
  return (
    <g transform={vT(540, 980, kf(t, [[0, 1.0], [136, 1.06]]))}>
      <VillageDefs />
      <Lane t={t} lights={0.8} brooms={1} />
      {cast(WATCH, { ...p, ...faceAt(t, [[0, 'neutral']]) }, 0.8)}
      <Knock x={330} y={1180} t={t - 18} n={3} s={1.1} o={0.75} />
      <Knock x={520} y={1100} t={t - 48} n={3} s={0.9} o={0.55} />
      <Knock x={720} y={1010} t={t - 78} n={3} s={0.7} o={0.4} />
      <Fog x={540} y={1500} t={t} n={4} o={0.08} s={1.6} />
    </g>
  );
};

// ---------- 2: the village at dawn ----------
export const S02: React.FC<ShotProps> = ({ t }) => {
  const w1 = walkPose(220 + t * 0.8, t * 0.55, 1560, 1.15, { expr: 'neutral' });
  const w2 = walkPose(880 - t * 0.5, t * 0.5 + 1, 1510, 1.0, { expr: 'happy' }, -1);
  return (
    <g transform={vT(540, 980, kf(t, [[0, 1.0], [136, 1.04]]))}>
      <VillageDefs />
      <Lane t={t} dawn={0.82} lights={0.25} warm={1} />
      <Mats x={200} y={1510} s={0.9} t={t} />
      <Fence x={650} y={1490} s={0.8} n={5} />
      <Well x={850} y={1410} s={0.55} full={0.8} rope={Math.sin(t / 20)} />
      {cast(WOMAN, w1, 0.7)}
      {cast(HARU, w2, 0.7, 'rimL')}
      <Lantern x={930} y={1450} s={0.6} lit={0.4} t={t} />
      <PaperVeil o={0.16} />
    </g>
  );
};

// ---------- 3: the rule ----------
export const S03: React.FC<ShotProps> = ({ t }) => {
  const p = poseAt(t, [
    { f: 0, p: { x: 500, y: G(2.7, 1600), scale: 2.7, yaw: 0.35, tilt: 4, armR: { a: 112, b: -16 }, handR: 'open', look: 0.6 } },
    { f: 40, p: { armR: { a: 124, b: -8 }, headTilt: -4 }, ease: easeOut },
    { f: 90, p: { armR: { a: 118, b: -12 }, headTilt: 2 }, ease: easeInOut },
  ]);
  return (
    <g transform={vT(540, 980, kf(t, [[0, 1.02], [128, 1.1]]))}>
      <VillageDefs />
      <Lane t={t} lights={0.5} />
      <Porch x={540} y={1520} s={1.35} lit={0.7} open={0.2} t={t} />
      {cast(HARU, { ...p, ...faceAt(t, [[0, 'worried'], [58, 'neutral']]) }, 0.8, 'rimL')}
      <Lantern x={680} y={1110} s={1.15} lit={1} t={t} post={false} />
      <Beam x={690} y={1090} tx={180} ty={1350} w={90} o={0.28} />
      <Fog x={500} y={1320} t={t} n={3} o={0.09} s={1.2} />
    </g>
  );
};

// ---------- 4: knock one, at the well ----------
export const S04: React.FC<ShotProps> = ({ t }) => {
  const p = poseAt(t, [
    { f: 0, p: { x: 720, y: G(1.8, 1570), scale: 1.8, yaw: 0.4, armR: { a: 76, b: -20 }, handR: 'open', look: 0.7, expr: 'neutral' } },
    { f: 70, p: { x: 735, y: G(1.8, 1570), scale: 1.8, tilt: -6, headTilt: -6, armR: { a: 88, b: -12 }, look: 0.9 }, ease: easeOut },
    { f: 150, p: { x: 745, y: G(1.8, 1570), scale: 1.8, tilt: -3, armR: { a: 82, b: -16 }, look: 0.6 }, ease: easeInOut },
  ]);
  return (
    <g transform={vT(540, 960, kf(t, [[0, 1.02], [160, 1.08]]))}>
      <VillageDefs />
      <Lane t={t} lights={0.6} />
      <Well x={430} y={1480} s={1.15} full={0.6} rope={Math.sin(t / 16) * 0.8} beam={0.25} />
      {cast(HARU, { ...p, ...faceAt(t, [[0, 'neutral'], [78, 'shock']]) }, 0.8)}
      <Beam x={760} y={1120} tx={250} ty={1280} w={95} o={0.5} />
      <Silhouette x={230} y={1350} s={0.72} o={0.62} />
      <Knock x={260} y={1280} t={t - 64} n={3} s={0.8} o={0.5} />
      <Fog x={460} y={1500} t={t} n={4} o={0.1} s={1.5} />
    </g>
  );
};

// ---------- 5: the sandal ----------
export const S05: React.FC<ShotProps> = ({ t }) => (
  <g transform={vT(540, 1050, kf(t, [[0, 1.05], [120, 1.16]]))}>
    <VillageDefs />
    <Lane t={t} lights={0.4} />
    <Well x={360} y={1120} s={1.45} full={1} rope={0.4} beam={0.2} />
    <ellipse cx={560} cy={1580} rx={420} ry={140} fill="#2A2620" />
    <ellipse cx={560} cy={1580} rx={300} ry={90} fill="#3A342A" opacity={0.8} />
    <Sandal x={520} y={1560} s={1.5} rot={-16} />
    <Sandal x={610} y={1590} s={1.3} rot={12} />
    <Bucket x={760} y={1430} s={1.2} water={1} />
    <Beam x={230} y={1080} tx={640} ty={1520} w={110} o={0.38} />
    <Fog x={540} y={1580} t={t} n={4} o={0.08} s={1.5} />
    <PaperVeil o={0.2} />
  </g>
);

// ---------- 6: nervous laughter ----------
export const S06: React.FC<ShotProps> = ({ t }) => {
  const a = poseAt(t, [
    { f: 0, p: { x: 380, y: G(1.7, 1560), scale: 1.7, yaw: 0.2, armL: { a: 30, b: 36 }, expr: 'happy' } },
    { f: 80, p: { x: 400, y: G(1.7, 1560), scale: 1.7, armL: { a: 46, b: 24 }, expr: 'worried' }, ease: easeInOut },
  ]);
  const b = poseAt(t, [
    { f: 0, p: { x: 690, y: G(1.65, 1550), scale: 1.65, yaw: -0.3, armR: { a: 66, b: 18 }, handR: 'point', expr: 'smug' } },
    { f: 60, p: { armR: { a: 78, b: 8 }, expr: 'neutral' }, ease: easeOut },
  ]);
  return (
    <g transform={vT(540, 980, kf(t, [[0, 1.02], [80, 1.08]]))}>
      <VillageDefs />
      <Lane t={t} lights={0.8} />
      <Porch x={540} y={1510} s={1.2} lit={0.8} open={0.1} t={t} />
      {cast(WATCH, { ...b, ...faceAt(t, [[0, 'smug'], [46, 'neutral']]) }, 0.8)}
      {cast(WOMAN, { ...a, ...faceAt(t, [[0, 'happy'], [56, 'worried']]) }, 0.8, 'rimL')}
      {cast(HARU, { x: 860, y: G(1.5, 1540), scale: 1.5, yaw: -0.1, expr: 'tired', armL: { a: 20, b: -10 } }, 0.7)}
      <Lantern x={300} y={1320} s={0.6} lit={0.9} t={t} post={false} />
      <PaperVeil o={0.18} />
    </g>
  );
};

// ---------- 7: the rice barn ----------
export const S07: React.FC<ShotProps> = ({ t }) => {
  const a = walkPose(300 + t * 0.7, t * 0.45, 1570, 1.5, { expr: 'worried' });
  const b = walkPose(780 - t * 0.4, t * 0.4 + 1.2, 1550, 1.45, { expr: 'worried' }, -1);
  return (
    <g transform={vT(540, 960, kf(t, [[0, 1.0], [184, 1.08]]))}>
      <VillageDefs />
      <Lane t={t} lights={0.55} />
      <Barn x={560} y={1490} s={1.12} open={0.85} lit={0.55} t={t} />
      {cast(WATCH, a, 0.7)}
      {cast(HARU, b, 0.7, 'rimL')}
      <Beam x={320} y={1160} tx={560} ty={1380} w={80} o={0.4} />
      <Beam x={800} y={1180} tx={620} ty={1400} w={70} o={0.3} flip={-1} />
      <Fog x={560} y={1500} t={t} n={4} o={0.1} s={1.6} />
    </g>
  );
};

// ---------- 8: one sack missing ----------
export const S08: React.FC<ShotProps> = ({ t }) => (
  <g transform={vT(540, 1000, kf(t, [[0, 1.05], [72, 1.2]]))}>
    <VillageDefs />
    <g filter="url(#vblur14)" opacity={0.7}>
      <Barn x={540} y={1450} s={1.2} open={1} lit={0.4} t={t} />
    </g>
    <Sack x={360} y={1410} s={2.1} lean={-4} />
    <Sack x={620} y={1430} s={2.0} lean={5} />
    <path d="M 470 1220 L 520 1520" stroke="#1A1512" strokeWidth={18} opacity={0.6} />
    <Scale x={540} y={1540} s={1.2} t={t} />
    <Beam x={220} y={980} tx={600} ty={1440} w={100} o={0.35} />
    <PaperVeil o={0.2} />
  </g>
);

// ---------- 9: the village meeting ----------
export const S09: React.FC<ShotProps> = ({ t }) => {
  const elder = poseAt(t, [
    { f: 0, p: { x: 340, y: G(1.5, 1480), scale: 1.5, yaw: 0.3, armR: { a: 92, b: -30 }, handR: 'open', expr: 'neutral' } },
    { f: 80, p: { armR: { a: 110, b: -20 }, headTilt: -5 }, ease: easeOut },
    { f: 160, p: { armR: { a: 96, b: -26 }, headTilt: 2 }, ease: easeInOut },
  ]);
  return (
    <g transform={vT(540, 960, kf(t, [[0, 1.0], [168, 1.05]]))}>
      <VillageDefs />
      <Hall x={540} y={1450} s={1.0} t={t} lamps={1} table={0.55} door={0.2} />
      {cast(ELDER, { ...elder, ...faceAt(t, [[0, 'neutral'], [70, 'worried']]) }, 0.8, 'rimL')}
      {cast(HARU, { x: 760, y: G(1.35, 1460), scale: 1.35, yaw: -0.35, expr: 'worried', armL: { a: 20, b: -12 } }, 0.7)}
      {cast(SARI, { x: 930, y: G(1.3, 1460), scale: 1.3, yaw: -0.3, expr: 'worried' }, 0.7, 'rimL')}
      {[0, 1, 2].map((i) => <React.Fragment key={i}>{cast(extraLook(i), { x: 170 + i * 110, y: G(1.15, 1480), scale: 1.15, yaw: 0.5, expr: 'neutral' }, 0.5)}</React.Fragment>)}
      <Fog x={540} y={1460} t={t} n={5} o={0.08} s={1.8} />
    </g>
  );
};

// ---------- 10: the trap ----------
export const S10: React.FC<ShotProps> = ({ t }) => {
  const p = poseAt(t, [
    { f: 0, p: { x: 330, y: G(1.7, 1520), scale: 1.7, yaw: 0.5, armR: { a: 96, b: -20 }, handR: 'open' } },
    { f: 70, p: { x: 360, y: G(1.7, 1520), scale: 1.7, armR: { a: 112, b: -10 }, tilt: -4 }, ease: easeOut },
  ]);
  return (
    <g transform={vT(540, 960, kf(t, [[0, 1.0], [136, 1.06]]))}>
      <VillageDefs />
      <Hall x={540} y={1450} s={1.0} t={t} lamps={0.9} net={0.85} door={0.7} />
      {cast(HARU, p, 0.8)}
      <Bell x={690} y={1240} s={1.2} swing={Math.sin(t / 6) * 8} />
      <rect x={760} y={1330} width={54} height={34} rx={4} fill={V.redDeep} stroke={V.ink} strokeWidth={4} />
      <path d="M 760 1344 L 814 1344" stroke="#C97A5E" strokeWidth={3} />
      {cast(WATCH, { x: 820, y: G(1.5, 1510), scale: 1.5, yaw: -0.5, armL: { a: 86, b: 10 }, handL: 'open', expr: 'worried' }, 0.7, 'rimL')}
      <path d="M 380 1580 Q 540 1540 700 1590 Q 620 1620 540 1600 Q 460 1620 380 1580 Z" fill="none" stroke="#C9B894" strokeWidth={7} opacity={0.8} />
      <Fog x={540} y={1500} t={t} n={4} o={0.08} s={1.6} />
    </g>
  );
};

// ---------- 11: the storm ----------
export const S11: React.FC<ShotProps> = ({ t }) => {
  const lamps = clamp(1 - t / 120);
  return (
    <g transform={vT(540, 960, kf(t, [[0, 1.0], [152, 1.06]]))}>
      <VillageDefs />
      <Hall x={540} y={1450} s={1.0} t={t} lamps={lamps} rain={0.9} table={0.35} door={0.8} />
      <Knock x={820} y={1200} t={t - 34} n={3} s={1.2} o={0.85} />
      {cast(SARI, { x: 300, y: G(1.35, 1480), scale: 1.35, yaw: 0.45, expr: 'worried', armL: { a: 36, b: 24 } }, 0.7, 'rimL')}
      {cast(HARU, { x: 730, y: G(1.4, 1480), scale: 1.4, yaw: -0.4, expr: 'shock', armR: { a: 64, b: 20 } }, 0.7)}
      {[0, 1].map((i) => <React.Fragment key={i}>{cast(extraLook(i + 1), { x: 470 + i * 120, y: G(1.2, 1500), scale: 1.2, yaw: 0.2, expr: 'worried' }, 0.5)}</React.Fragment>)}
      <Fog x={520} y={1300} t={t} n={5} o={0.16} s={1.5} />
      <Rain t={t} o={0.85} seed={12} />
      <PaperVeil o={0.26} />
    </g>
  );
};

// ---------- 12: the alarm ----------
export const S12: React.FC<ShotProps> = ({ t }) => {
  const p = poseAt(t, [
    { f: 0, p: { x: 430, y: G(1.7, 1520), scale: 1.7, yaw: 0.2, armR: { a: 92, b: -20 }, handR: 'point' } },
    { f: 20, p: { armR: { a: 112, b: -8 }, tilt: 6 }, ease: easeOut },
    { f: 60, p: { armR: { a: 96, b: -18 }, tilt: 2 }, ease: easeInOut },
  ]);
  return (
    <g transform={vT(540, 960, kf(t, [[0, 1.0], [104, 1.07]]))}>
      <VillageDefs />
      <Lane t={t} rain={0.85} lights={0.4} emptyEnd={0.5} />
      <WatchPost x={520} y={1500} s={1.2} t={t} lit={0.5} log={clamp(t / 10)} />
      {cast(WATCH, p, 0.8)}
      <Beam x={180} y={1280} tx={720} ty={1180} w={80} o={0.4} />
      <Beam x={900} y={1300} tx={430} ty={1160} w={70} o={0.35} flip={-1} />
      <Beam x={760} y={1220} tx={250} ty={1500} w={60} o={0.25} />
      <Knock x={520} y={1170} t={t - 20} n={3} s={1.0} o={0.6} />
      <Rain t={t} o={0.75} seed={19} />
      <PaperVeil o={0.2} />
    </g>
  );
};

// ---------- 13: the chase ----------
export const S13: React.FC<ShotProps> = ({ t }) => {
  const sx = 360 - t * 1.6;
  const haru = poseAt(t, [
    { f: 0, p: { x: 700, y: G(1.55, 1510), scale: 1.55, yaw: -0.4, armR: { a: 90, b: -20 }, expr: 'shock' } },
    { f: 24, p: { x: 680, y: G(1.55, 1510), scale: 1.55, tilt: -18, expr: 'shock' }, ease: easeOut },
    { f: 70, p: { x: 660, y: G(1.55, 1510), scale: 1.55, tilt: -28, expr: 'oops' }, ease: easeIn },
  ]);
  return (
    <g transform={vT(540, 960, kf(t, [[0, 1.03], [160, 1.12]]))}>
      <VillageDefs />
      <Lane t={t} rain={1} lights={0.45} emptyEnd={1} />
      <Beam x={160} y={1160} tx={520} ty={1400} w={90} o={0.4} />
      <Beam x={930} y={1180} tx={600} ty={1380} w={80} o={0.35} flip={-1} />
      <g filter="url(#vblur14)" opacity={0.62}>
        <Silhouette x={sx} y={1540} s={1.0} o={0.55} flip={-1} />
      </g>
      {cast(HARU, { ...haru, ...faceAt(t, [[0, 'shock'], [56, 'oops']]) }, 0.6)}
      <g transform={`translate(700 1120) rotate(${-18 + t * 0.4})`}>
        <Net x={0} y={0} w={300} h={190} o={0.9} />
      </g>
      <Bell x={560} y={1460} s={0.8} swing={30} />
      <Fog x={540} y={1450} t={t} n={5} o={0.12} s={1.7} />
      <Rain t={t} o={0.85} seed={23} />
      <PaperVeil o={0.24} />
    </g>
  );
};

// ---------- 14: the empty house ----------
export const S14: React.FC<ShotProps> = ({ t }) => {
  const sx = 300 + t * 1.1;
  return (
    <g transform={vT(540, 960, kf(t, [[0, 1.0], [104, 1.07]]))}>
      <VillageDefs />
      <Lane t={t} rain={0.6} lights={0.35} emptyEnd={1} />
      <g opacity={0.9}>
        {Array.from({ length: 8 }).map((_, i) => (
          <ellipse key={i} cx={500 + i * 18 + Math.sin(i) * 8} cy={1560 - i * 26} rx={12 - i * 0.6} ry={5} fill="#5A4A3A" opacity={0.5} />
        ))}
      </g>
      <g filter="url(#vblur24)" opacity={0.45}>
        <Silhouette x={sx} y={1560} s={0.9} o={0.38} />
      </g>
      <Beam x={160} y={1200} tx={620} ty={1420} w={90} o={0.35} />
      <Knock x={760} y={1180} t={t - 40} n={3} s={0.7} o={0.3} />
      <Rain t={t} o={0.55} seed={27} />
      <PaperVeil o={0.3} />
    </g>
  );
};

// ---------- 15: the search ----------
export const S15: React.FC<ShotProps> = ({ t }) => (
  <g transform={vT(540, 980, kf(t, [[0, 1.0], [88, 1.06]]))}>
    <VillageDefs />
    <EmptyHouse x={540} y={1430} s={1.05} t={t} dust={0.9} drawings={0.55} />
    {cast(HARU, { x: 330, y: G(1.5, 1500), scale: 1.5, yaw: 0.45, expr: 'worried', armR: { a: 92, b: -16 } }, 0.7)}
    {cast(WATCH, { x: 760, y: G(1.4, 1480), scale: 1.4, yaw: -0.4, expr: 'worried', armL: { a: 86, b: -10 } }, 0.7, 'rimL')}
    <Beam x={260} y={1160} tx={620} ty={1320} w={90} o={0.4} />
    <Beam x={850} y={1180} tx={420} ty={1260} w={80} o={0.35} flip={-1} />
    <Fog x={540} y={1480} t={t} n={4} o={0.08} s={1.5} />
  </g>
);

// ---------- 16: the drawings ----------
export const S16: React.FC<ShotProps> = ({ t }) => (
  <g transform={vT(540, 1040, kf(t, [[0, 1.05], [144, 1.14]]))}>
    <VillageDefs />
    <g filter="url(#vblur24)" opacity={0.55}>
      <EmptyHouse x={540} y={1430} s={1.1} t={t} dust={0.3} drawings={0.2} />
    </g>
    <Drawings x={540} y={1040} s={1.45} o={1} />
    <Beam x={200} y={900} tx={640} ty={1080} w={120} o={0.32} />
    <PaperVeil o={0.16} />
  </g>
);

// ---------- 17: the empty chair ----------
export const S17: React.FC<ShotProps> = ({ t }) => (
  <g transform={vT(540, 1050, kf(t, [[0, 1.05], [144, 1.2]]))}>
    <VillageDefs />
    <g filter="url(#vblur24)" opacity={0.45}>
      <EmptyHouse x={540} y={1430} s={1.1} t={t} dust={0.2} drawings={0.2} />
    </g>
    <Drawings x={540} y={1040} s={1.6} o={1} focus={1} />
    <Beam x={230} y={920} tx={620} ty={1060} w={110} o={0.4} />
    <PaperVeil o={0.14} />
  </g>
);

// ---------- 18: the girl behind the sacks ----------
export const S18: React.FC<ShotProps> = ({ t }) => {
  return (
    <g transform={vT(540, 1000, kf(t, [[0, 1.02], [128, 1.1]]))}>
      <VillageDefs />
      <EmptyHouse x={540} y={1430} s={1.15} t={t} dust={0.5} drawings={0.35} bed={1} sacks={1} />
      <g filter="url(#vblur14)" opacity={0.32}>
        <Silhouette x={560} y={1450} s={0.72} o={0.32} />
      </g>
      <Blanket x={560} y={1450} s={1.15} />
      <Doll x={650} y={1450} s={1.1} rot={12} />
      {cast(SARI, { x: 300, y: G(1.35, 1500), scale: 1.35, yaw: 0.5, expr: 'shock', armL: { a: 48, b: 20 } }, 0.6)}
      <Beam x={260} y={1100} tx={560} ty={1360} w={90} o={0.4} />
      <Fog x={540} y={1450} t={t} n={4} o={0.12} s={1.4} />
      <PaperVeil o={0.22} />
    </g>
  );
};

// ---------- 19: recognition ----------
export const S19: React.FC<ShotProps> = ({ t }) => {
  const p = poseAt(t, [
    { f: 0, p: { x: 420, y: G(2.8, 1600), scale: 2.8, yaw: 0.3, expr: 'neutral', headTilt: 2 } },
    { f: 60, p: { expr: 'shock', headTilt: -4, tilt: 3 }, ease: easeOut },
    { f: 120, p: { expr: 'worried', headTilt: 2, tilt: 0 }, ease: easeInOut },
    { f: 180, p: { expr: 'tired', headTilt: 6 }, ease: easeInOut },
  ]);
  return (
    <g transform={vT(540, 980, kf(t, [[0, 1.03], [185, 1.12]]))}>
      <VillageDefs />
      <g filter="url(#vblur14)" opacity={0.7}>
        <EmptyHouse x={540} y={1430} s={1.2} t={t} dust={0.4} drawings={0.6} bed={0.8} sacks={0.6} />
      </g>
      {cast(SARI, { ...p, ...faceAt(t, [[0, 'neutral'], [54, 'shock'], [110, 'worried'], [166, 'tired']]) }, 0.5, 'rimL')}
      <Chair x={720} y={1500} s={1.2} empty={0.7} />
      <Doll x={790} y={1450} s={0.8} rot={8} />
      <Beam x={220} y={980} tx={520} ty={1300} w={100} o={0.3} />
      <Fog x={540} y={1430} t={t} n={3} o={0.06} s={1.3} />
    </g>
  );
};

// ---------- 20: before the harvest ----------
export const S20: React.FC<ShotProps> = ({ t }) => (
  <g transform={vT(540, 960, kf(t, [[0, 1.0], [104, 1.06]]))}>
    <VillageDefs />
    <Lane t={t} dawn={0.5} lights={0.2} warm={1} />
    <Memory t={t} o={0.9} />
    <Cart x={720} y={1450} s={1.15} loaded={1} />
    <House x={300} y={1320} s={1.0} lit={0.4} />
    <VillageWindow x={300} y={1100} s={1.3} lit={0.8} t={t} />
    <path d="M 300 1160 q -8 -18 8 -26 q 16 8 8 26 Z" fill="#C79B72" opacity={0.8} />
    {[0, 1, 2].map((i) => <React.Fragment key={i}>{cast(extraLook(i), { x: 520 + i * 90, y: G(1.15, 1500), scale: 1.15, yaw: 0.2, expr: 'neutral' }, 0.4)}</React.Fragment>)}
    <Fog x={540} y={1450} t={t} n={4} o={0.1} s={1.6} />
    <PaperVeil o={0.12} />
  </g>
);

// ---------- 21: what she borrowed ----------
export const S21: React.FC<ShotProps> = ({ t }) => (
  <g transform={vT(540, 980, kf(t, [[0, 1.0], [112, 1.08]]))}>
    <VillageDefs />
    <rect x={-100} y={-100} width={1280} height={2120} fill="#17151C" />
    <g opacity={0.9}>
      <rect x={100} y={500} width={280} height={520} fill="#24221F" stroke="#5A4A3A" strokeWidth={4} />
      <rect x={400} y={500} width={280} height={520} fill="#24221F" stroke="#5A4A3A" strokeWidth={4} />
      <rect x={700} y={500} width={280} height={520} fill="#24221F" stroke="#5A4A3A" strokeWidth={4} />
      <Sack x={240} y={940} s={1.9} lean={-4} />
      <Bucket x={540} y={940} s={2.0} water={1} />
      <Blanket x={840} y={920} s={1.2} />
      <text x={240} y={1080} textAnchor="middle" fontFamily="Kalam" fontSize={0} fill={V.paper}>rice</text>
      <text x={540} y={1080} textAnchor="middle" fontFamily="Kalam" fontSize={0} fill={V.paper}>water</text>
      <text x={840} y={1080} textAnchor="middle" fontFamily="Kalam" fontSize={0} fill={V.paper}>warmth</text>
    </g>
    <Beam x={120} y={420} tx={840} ty={760} w={140} o={0.22} />
    <PaperVeil o={0.16} />
  </g>
);

// ---------- 22: the turn ----------
export const S22: React.FC<ShotProps> = ({ t }) => {
  const p = poseAt(t, [
    { f: 0, p: { x: 500, y: G(3.0, 1620), scale: 3.0, yaw: 0.15, expr: 'neutral', headTilt: 2 } },
    { f: 50, p: { yaw: 0.55, look: 0.8, headTilt: -2 }, ease: easeOut },
    { f: 88, p: { yaw: 0.5, look: 0.6, headTilt: 0 }, ease: easeInOut },
  ]);
  return (
    <g transform={vT(540, 980, kf(t, [[0, 1.04], [88, 1.13]]))}>
      <VillageDefs />
      <g filter="url(#vblur14)" opacity={0.6}>
        <Hall x={540} y={1450} s={1.05} t={t} lamps={0.5} table={0.3} door={0.4} />
      </g>
      {cast(SARI, { ...p, ...faceAt(t, [[0, 'neutral'], [46, 'worried'], [76, 'neutral']]) }, 0.5, 'rimL')}
      <Lantern x={820} y={1180} s={0.9} lit={0.6} t={t} post={false} />
      <Fog x={540} y={1400} t={t} n={3} o={0.06} s={1.4} />
    </g>
  );
};

// ---------- 23: set the table ----------
export const S23: React.FC<ShotProps> = ({ t }) => (
  <g transform={vT(540, 980, kf(t, [[0, 1.0], [112, 1.06]]))}>
    <VillageDefs />
    <Hall x={540} y={1450} s={1.05} t={t} lamps={1.1} net={clamp(0.8 - t / 70)} table={1} door={0.8} />
    {cast(HARU, { x: 280, y: G(1.5, 1510), scale: 1.5, yaw: 0.4, armL: { a: 70, b: 20 }, expr: 'neutral' }, 0.7)}
    {cast(SARI, { x: 780, y: G(1.45, 1510), scale: 1.45, yaw: -0.4, armR: { a: 72, b: 18 }, expr: 'neutral' }, 0.7, 'rimL')}
    {cast(WATCH, { x: 620, y: G(1.35, 1500), scale: 1.35, yaw: -0.2, armL: { a: 80, b: 10 }, expr: 'neutral' }, 0.6)}
    <Chair x={360} y={1540} s={0.9} empty={0.9} />
    <Chair x={720} y={1540} s={0.9} empty={0.9} />
    <Fog x={540} y={1450} t={t} n={4} o={0.08} s={1.6} />
  </g>
);

// ---------- 24: one extra chair ----------
export const S24: React.FC<ShotProps> = ({ t }) => (
  <g transform={vT(540, 1000, kf(t, [[0, 1.02], [88, 1.1]]))}>
    <VillageDefs />
    <Hall x={540} y={1450} s={1.1} t={t} lamps={1.2} table={1} door={0.9} />
    <Table x={540} y={1430} w={620} s={1.05} cloth={1} />
    <Chair x={720} y={1560} s={0.8} small={1} empty={1} />
    <Cup x={720} y={1370} s={1.15} steam={0.2} t={t} />
    <Lantern x={910} y={1260} s={0.95} lit={1} t={t} post={false} />
    <Cup x={430} y={1370} s={1.0} steam={0.15} t={t} />
    <Chair x={360} y={1560} s={0.9} empty={0.7} />
    <Fog x={540} y={1420} t={t} n={4} o={0.08} s={1.5} />
  </g>
);

// ---------- 25: the call ----------
export const S25: React.FC<ShotProps> = ({ t }) => {
  const stop = clamp((t - 58) / 18);
  const p = walkPose(lerp(300, 650, clamp(t / 58)), t * 0.6, 1560, 1.3, { expr: 'neutral' }, 1);
  return (
    <g transform={vT(540, 960, kf(t, [[0, 1.0], [96, 1.07]]))}>
      <VillageDefs />
      <Lane t={t} lights={1} emptyEnd={1} />
      {cast(SARI, { ...p, x: lerp(300, 650, clamp(t / 58)), y: G(1.3, 1560) - Math.abs(Math.cos(t * 0.6)) * 6, yaw: stop > 0.5 ? 0.4 : 1, ...faceAt(t, [[0, 'neutral'], [56, 'worried']]) }, 0.7, 'rimL')}
      <Lantern x={200} y={1430} s={0.9} lit={1} t={t} />
      <Lantern x={880} y={1410} s={0.9} lit={1} t={t} />
      <House x={760} y={1330} s={1.0} lit={0} empty />
      <path d="M 760 1390 L 760 1480" stroke="#050607" strokeWidth={36} opacity={0.9} />
      <Fog x={540} y={1500} t={t} n={4} o={0.09} s={1.6} />
      <PaperVeil o={0.16} />
    </g>
  );
};

// ---------- 26: the wait ----------
export const S26: React.FC<ShotProps> = ({ t }) => (
  <g transform={vT(540, 980, kf(t, [[0, 1.0], [120, 1.06]]))}>
    <VillageDefs />
    <Lane t={t} lights={0.85} emptyEnd={0.8} />
    <Table x={540} y={1540} w={760} s={1.3} cloth={1} />
    <Cup x={420} y={1460} s={1.4} steam={1} t={t} />
    <Cup x={600} y={1470} s={1.3} steam={0.8} t={t} />
    <Chair x={340} y={1650} s={1.0} empty={0.8} />
    <Chair x={740} y={1650} s={1.0} empty={0.8} />
    <Lantern x={180} y={1380} s={0.8} lit={0.9} t={t} />
    <Lantern x={900} y={1380} s={0.8} lit={0.9} t={t} />
    <Fog x={540} y={1500} t={t} n={5} o={0.12} s={1.8} />
    <PaperVeil o={0.16} />
  </g>
);

// ---------- 27: three knocks at the empty chair ----------
export const S27: React.FC<ShotProps> = ({ t }) => (
  <g transform={vT(540, 1050, kf(t, [[0, 1.05], [64, 1.18]]))}>
    <VillageDefs />
    <g filter="url(#vblur14)" opacity={0.55}>
      <Hall x={540} y={1450} s={1.1} t={t} lamps={0.7} table={1} door={0.6} />
    </g>
    <Table x={540} y={1510} w={620} s={1.2} cloth={1} />
    <Chair x={540} y={1580} s={1.25} small={1} empty={1} />
    <Cup x={540} y={1420} s={1.6} steam={0.2} t={t} />
    <Knock x={540} y={1430} t={t - 8} n={3} s={1.4} o={0.9} />
    <Fog x={540} y={1420} t={t} n={3} o={0.06} s={1.3} />
  </g>
);

// ---------- 28: you are late ----------
export const S28: React.FC<ShotProps> = ({ t }) => {
  const p = poseAt(t, [
    { f: 0, p: { x: 450, y: G(3.1, 1620), scale: 3.1, yaw: 0.25, expr: 'neutral', headTilt: 1 } },
    { f: 30, p: { expr: 'happy', headTilt: -2, tilt: 1 }, ease: easeOut },
    { f: 46, p: { expr: 'neutral', headTilt: 1 }, ease: easeInOut },
  ]);
  return (
    <g transform={vT(540, 980, kf(t, [[0, 1.04], [47, 1.1]]))}>
      <VillageDefs />
      <g filter="url(#vblur14)" opacity={0.5}>
        <Hall x={540} y={1450} s={1.1} t={t} lamps={0.9} table={1} door={0.5} />
      </g>
      {cast(SARI, { ...p, ...faceAt(t, [[0, 'neutral'], [26, 'happy'], [44, 'neutral']]) }, 0.5, 'rimL')}
      <Chair x={760} y={1510} s={1.0} small={1} empty={1} />
      <Cup x={760} y={1360} s={1.2} steam={0.15} t={t} />
      <Fog x={540} y={1400} t={t} n={3} o={0.06} s={1.3} />
    </g>
  );
};

// ---------- 29: the reveal ----------
export const S29: React.FC<ShotProps> = ({ t }) => {
  const climb = clamp((t - 20) / 55);
  const girl = poseAt(t, [
    { f: 0, p: { x: 540, y: G(0.9, 1560), scale: 0.9, yaw: 0.1, expr: 'worried', armL: { a: 20, b: 30 }, armR: { a: 20, b: 30 } } },
    { f: 20, p: { y: G(0.9, 1560) - 40 * easeOut(climb), scale: 0.9, expr: 'worried' }, ease: easeOut },
    { f: 80, p: { y: G(1.05, 1510), scale: 1.05, expr: 'happy', headTilt: 4 }, ease: easeInOut },
  ]);
  return (
    <g transform={vT(540, 1000, kf(t, [[0, 1.02], [120, 1.1]]))}>
      <VillageDefs />
      <Hall x={540} y={1450} s={1.1} t={t} lamps={1.25} table={1} door={0.5} />
      <Table x={540} y={1490} w={640} s={1.1} cloth={1} />
      <Beam x={540} y={1160} tx={540} ty={1420} w={150} o={0.16 + 0.2 * climb} />
      <PaperVeil o={0.14 * (1 - climb)} />
      <g transform={`translate(${540} ${1560}) rotate(${-6 * (1 - climb)})`}>
        <Chair x={0} y={0} s={1.05} small={1} empty={0.85} />
      </g>
      {cast(GIRL, { ...girl, ...faceAt(t, [[0, 'worried'], [66, 'happy']]) }, 0.3, 'rimL')}
      {cast(SARI, { x: 760, y: G(1.5, 1520), scale: 1.5, yaw: -0.4, expr: 'happy', armR: { a: 56, b: 24 } }, 0.6)}
      <Doll x={430} y={1480} s={0.9} rot={-10} />
      <Fog x={540} y={1440} t={t} n={3} o={0.06} s={1.4} />
    </g>
  );
};

// ---------- 30: the meal ----------
export const S30: React.FC<ShotProps> = ({ t }) => {
  const girl = poseAt(t, [
    { f: 0, p: { x: 540, y: G(1.05, 1480), scale: 1.05, yaw: 0.1, expr: 'happy', armL: { a: 40, b: 50 }, armR: { a: 34, b: 54 } } },
    { f: 50, p: { armL: { a: 62, b: 34 }, armR: { a: 50, b: 42 }, headTilt: 4 }, ease: easeInOut },
    { f: 100, p: { armL: { a: 36, b: 56 }, armR: { a: 42, b: 48 }, headTilt: -3 }, ease: easeInOut },
  ]);
  return (
    <g transform={vT(540, 980, kf(t, [[0, 1.0], [120, 1.06]]))}>
      <VillageDefs />
      <Hall x={540} y={1450} s={1.1} t={t} lamps={1.25} table={1} door={0.4} />
      <Table x={540} y={1500} w={760} s={1.15} cloth={1} />
      {cast(GIRL, { ...girl, ...faceAt(t, [[0, 'happy']]) }, 0.4, 'rimL')}
      {[0, 1, 2].map((i) => <React.Fragment key={i}>{cast(extraLook(i), { x: 250 + i * 260, y: G(1.25, 1520), scale: 1.25, yaw: i % 2 ? -0.4 : 0.4, expr: 'happy', armR: { a: 60, b: 30 } }, 0.5)}</React.Fragment>)}
      {cast(SARI, { x: 820, y: G(1.4, 1510), scale: 1.4, yaw: -0.4, expr: 'happy', armL: { a: 52, b: 30 } }, 0.5)}
      <Cup x={430} y={1420} s={1.1} steam={0.4} t={t} />
      <Cup x={640} y={1420} s={1.0} steam={0.3} t={t} />
      <Fog x={540} y={1430} t={t} n={4} o={0.07} s={1.5} />
    </g>
  );
};

// ---------- 31: who is missing ----------
export const S31: React.FC<ShotProps> = ({ t }) => (
  <g transform={vT(540, 980, kf(t, [[0, 1.04], [88, 1.0]]))}>
    <VillageDefs />
    <Hall x={540} y={1450} s={1.1} t={t} lamps={1.15} table={1} door={0.35} />
    <Table x={540} y={1510} w={780} s={1.12} cloth={1} />
    {[-280, -140, 0, 140, 280].map((x, i) => <React.Fragment key={i}>{cast(extraLook(i), { x: 540 + x, y: G(1.15, 1520), scale: 1.15, yaw: i % 2 ? -0.4 : 0.4, expr: i === 2 ? 'happy' : 'neutral' }, 0.45)}</React.Fragment>)}
    {cast(GIRL, { x: 540, y: G(1.0, 1490), scale: 1.0, yaw: 0.1, expr: 'happy', armL: { a: 34, b: 50 }, armR: { a: 34, b: 50 } }, 0.3, 'rimL')}
    {cast(SARI, { x: 830, y: G(1.35, 1510), scale: 1.35, yaw: -0.5, expr: 'happy' }, 0.45)}
    <Cup x={540} y={1420} s={1.1} steam={0.25} t={t} />
    <Cup x={330} y={1430} s={1.0} steam={0.2} t={t} />
    <Fog x={540} y={1430} t={t} n={4} o={0.07} s={1.5} />
  </g>
);

// ---------- 32: the last close-up ----------
export const S32: React.FC<ShotProps> = ({ t }) => {
  const p = poseAt(t, [
    { f: 0, p: { x: 520, y: G(3.0, 1620), scale: 3.0, yaw: 0.1, expr: 'happy', headTilt: 2, armL: { a: 40, b: 56 }, armR: { a: 38, b: 58 } } },
    { f: 60, p: { headTilt: -2, armL: { a: 48, b: 60 }, armR: { a: 46, b: 60 } }, ease: easeInOut },
    { f: 118, p: { headTilt: 2, armL: { a: 42, b: 58 }, armR: { a: 40, b: 60 } }, ease: easeInOut },
  ]);
  return (
    <g transform={vT(540, 980, kf(t, [[0, 1.02], [120, 1.12]]))}>
      <VillageDefs />
      <g filter="url(#vblur14)" opacity={0.5}>
        <Hall x={540} y={1450} s={1.1} t={t} lamps={1.1} table={1} door={0.4} />
      </g>
      {cast(GIRL, { ...p, ...faceAt(t, [[0, 'happy']]) }, 0.3, 'rimL')}
      <Doll x={700} y={1460} s={1.5} rot={-8} />
      <Cup x={360} y={1390} s={1.0} steam={0.2} t={t} />
      <Fog x={540} y={1400} t={t} n={3} o={0.06} s={1.3} />
    </g>
  );
};
