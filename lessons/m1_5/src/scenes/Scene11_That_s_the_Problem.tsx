import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFrame, colors, GoldGlow } from '../ds';
import { kf, breathe, wiggle, seeded, sec } from '../anim';

// Lone figure besieged by closing corporate shapes — the daily pressure of designed addiction.

const CX = 960;
const CY = 560;

const FIGURE_APPEAR = 0;
const SHAPES_SLIDE = sec(0.94);   // f=56
const RING_FORM   = sec(2.44);    // f=146
const PULSE_START = sec(3.94);    // f=236
const DAILY_SHOW  = sec(3.94);    // f=236
const DAILY_HIDE  = sec(4.46);    // f=268
const FADE_START  = 280;

// 8 corporate shapes evenly around the ring — circles, squares, hexagons alternating
const NUM_SHAPES = 8;
type ShapeKind = 'circle' | 'square' | 'hexagon';
const SHAPE_KINDS: ShapeKind[] = ['circle', 'square', 'hexagon', 'circle', 'square', 'hexagon', 'circle', 'square'];
const SHAPE_COLORS = [
  colors.gold, colors.plum, colors.gold, colors.plumSubtle,
  colors.goldRich, colors.plum, colors.gold, colors.plumSubtle,
];

const FAR_RADIUS = 620;   // start distance from center
const NEAR_RADIUS = 230;  // ring radius when formed

const hexPoints = (cx: number, cy: number, r: number) => {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (i * 60 - 30) * (Math.PI / 180);
    return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
  }).join(' ');
};

export const Scene11_That_s_the_Problem: React.FC = () => {
  const f = useCurrentFrame();

  // ── Global fade-out ──
  const globalOp = kf(f, [FADE_START, 310], [1, 0]);

  // ── Background glow pulse ──
  const glowPulse = kf(f, [PULSE_START, PULSE_START + 18, PULSE_START + 36], [0.22, 0.42, 0.22]);

  // ── Figure ──
  const figureOp  = kf(f, [FIGURE_APPEAR, FIGURE_APPEAR + 18], [0, 1]);
  const figureScl = kf(f, [FIGURE_APPEAR, FIGURE_APPEAR + 24], [0.6, 1]) * breathe(f, 100, 0.009);

  // ── Corporate shapes ──
  const shapes = Array.from({ length: NUM_SHAPES }, (_, i) => {
    const angle = (i / NUM_SHAPES) * Math.PI * 2 - Math.PI / 2;
    const stagger = i * 4; // stagger slide
    const slideStart = SHAPES_SLIDE + stagger;
    const slideEnd   = RING_FORM + stagger;

    const farX = CX + Math.cos(angle) * FAR_RADIUS;
    const farY = CY + Math.sin(angle) * FAR_RADIUS;
    const nearX = CX + Math.cos(angle) * NEAR_RADIUS;
    const nearY = CY + Math.sin(angle) * NEAR_RADIUS;

    const tx = kf(f, [slideStart, slideEnd], [farX, nearX]);
    const ty = kf(f, [slideStart, slideEnd], [farY, nearY]);
    const opacity = kf(f, [slideStart, slideStart + 20], [0, 0.92]);

    // per-shape breathe with phase offset
    const phase = seeded(i + 7);
    const sc = breathe(f, 80 + i * 5, 0.018) * kf(f, [slideStart, slideStart + 20], [0.5, 1]);

    // pulse beat at f=236
    const pulseSc = kf(f, [PULSE_START, PULSE_START + 10, PULSE_START + 22], [1, 1.22, 1]);

    const rotBase = seeded(i + 13) * 40 - 20;
    const rot = rotBase + wiggle(f, 120 + i * 7, 3, phase);

    return {
      angle,
      tx, ty,
      opacity,
      sc: sc * pulseSc,
      rot,
      kind: SHAPE_KINDS[i],
      color: SHAPE_COLORS[i],
    };
  });

  // ── DAILY label ──
  const dailyOp   = kf(f, [DAILY_SHOW, DAILY_SHOW + 10, DAILY_HIDE, DAILY_HIDE + 14], [0, 1, 1, 0]);
  const dailyScl  = kf(f, [DAILY_SHOW, DAILY_SHOW + 14], [0.82, 1]);

  // ── Ring connector arcs opacity ──
  const ringOp = kf(f, [RING_FORM, RING_FORM + 40], [0, 0.18]);

  return (
    <SceneFrame variant="dark" bleed>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0 }}
        opacity={globalOp}
      >
        {/* ── Ambient background glow ── */}
        <GoldGlow cx={CX} cy={CY} rx={300} ry={240} mode="loop" peakOpacity={glowPulse} />

        {/* ── Faint ring indicator ── */}
        <circle
          cx={CX} cy={CY} r={NEAR_RADIUS}
          fill="none"
          stroke={colors.plumSubtle}
          strokeWidth={1.5}
          strokeDasharray="4 18"
          strokeLinecap="round"
          opacity={ringOp}
        />

        {/* ── Corporate shapes ── */}
        {shapes.map((s, i) => (
          <g
            key={i}
            transform={`translate(${s.tx} ${s.ty})`}
            opacity={s.opacity}
          >
            <g
              style={{
                transformBox: 'fill-box',
                transformOrigin: '50% 50%',
                transform: `scale(${s.sc}) rotate(${s.rot}deg)`,
              }}
            >
              {s.kind === 'circle' && (
                <>
                  <circle cx={0} cy={0} r={38} fill={s.color} opacity={0.15} />
                  <circle cx={0} cy={0} r={38} fill="none" stroke={s.color} strokeWidth={3} opacity={0.9} />
                </>
              )}
              {s.kind === 'square' && (
                <>
                  <rect x={-34} y={-34} width={68} height={68} rx={6} fill={s.color} opacity={0.15} />
                  <rect x={-34} y={-34} width={68} height={68} rx={6} fill="none" stroke={s.color} strokeWidth={3} opacity={0.9} />
                </>
              )}
              {s.kind === 'hexagon' && (
                <>
                  <polygon points={hexPoints(0, 0, 38)} fill={s.color} opacity={0.15} />
                  <polygon points={hexPoints(0, 0, 38)} fill="none" stroke={s.color} strokeWidth={3} opacity={0.9} />
                </>
              )}
            </g>
          </g>
        ))}

        {/* ── Human figure silhouette (cream) ── */}
        <g
          transform={`translate(${CX} ${CY})`}
          opacity={figureOp}
          style={{
            transformBox: 'fill-box',
            transformOrigin: '50% 50%',
          }}
        >
          <g
            style={{
              transformBox: 'fill-box',
              transformOrigin: '50% 50%',
              transform: `scale(${figureScl})`,
            }}
          >
            {/* Head */}
            <circle cx={0} cy={-88} r={22} fill={colors.cream} />
            {/* Body */}
            <rect x={-18} y={-64} width={36} height={54} rx={10} fill={colors.cream} />
            {/* Left arm */}
            <rect
              x={-42} y={-62}
              width={16} height={44}
              rx={7}
              fill={colors.cream}
              transform="rotate(-8 -42 -62)"
            />
            {/* Right arm */}
            <rect
              x={26} y={-62}
              width={16} height={44}
              rx={7}
              fill={colors.cream}
              transform="rotate(8 26 -62)"
            />
            {/* Left leg */}
            <rect
              x={-16} y={-12}
              width={14} height={52}
              rx={6}
              fill={colors.cream}
              transform="rotate(-4 -16 -12)"
            />
            {/* Right leg */}
            <rect
              x={2} y={-12}
              width={14} height={52}
              rx={6}
              fill={colors.cream}
              transform="rotate(4 2 -12)"
            />
          </g>
        </g>

        {/* ── DAILY label ── */}
        <g
          transform={`translate(${CX} ${CY - 160})`}
          opacity={dailyOp}
          style={{
            transformBox: 'fill-box',
            transformOrigin: '50% 50%',
            transform: `scale(${dailyScl})`,
          }}
        >
          <text
            x={0} y={0}
            textAnchor="middle"
            fontFamily={`'DM Mono', monospace`}
            fontSize={28}
            fontWeight={500}
            letterSpacing={8}
            fill={colors.warning}
            style={{ textTransform: 'uppercase' } as React.CSSProperties}
          >
            DAILY
          </text>
        </g>
      </svg>
    </SceneFrame>
  );
};
