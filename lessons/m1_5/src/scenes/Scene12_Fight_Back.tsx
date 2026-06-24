import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { SceneFrame, colors, fonts, GoldGlow, IconShield } from '../ds';
import { kf, lin, breathe, wiggle, sec } from '../anim';

// "Knowing this and fighting back" — knowledge ignites from within; a shield traces; corporate geometry shatters outward; open space returns.

const CX = 960;
const CY = 500;

// Human silhouette as a compact abstract shape — head circle + tapered body trapezoid
const HEAD_CY = 330;
const HEAD_R = 72;
const BODY_TOP_Y = HEAD_CY + HEAD_R + 8;
const BODY_BOT_Y = BODY_TOP_Y + 240;
const BODY_HW_TOP = 88;
const BODY_HW_BOT = 130;

// Surrounding corporate geometry — 6 hard-edged rectangles orbiting the figure
const CORP_RECTS = [
  { bx: -360, by: -180, w: 120, h: 56, rot: 12 },
  { bx: 200,  by: -220, w: 160, h: 48, rot: -8 },
  { bx: 280,  by:  80,  w: 100, h: 64, rot: 20 },
  { bx: -320, by:  120, w: 140, h: 52, rot: -15 },
  { bx: -80,  by: -310, w: 180, h: 44, rot: 5 },
  { bx:  60,  by:  260, w: 130, h: 50, rot: -10 },
];

// Beat start frames (scene starts at 0)
const B0  = 0;            // silhouette transitions to gold
const B1  = sec(0.78);    // f=47 — shield traces in
const B2  = sec(1.78);    // f=107 — corporate shapes crack outward
const B3  = sec(2.78);    // f=167 — canvas opens, KNOWING fades in

export const Scene12_Fight_Back: React.FC = () => {
  const f = useCurrentFrame();

  // ── Background warmth bloom ──────────────────────────────────────────────
  const bgWarm = kf(f, [B0, B0 + 40], [0, 1]);

  // ── Silhouette: cream → gold ignition ───────────────────────────────────
  const figScale = kf(f, [B0, B0 + 22], [0.88, 1]) * breathe(f, 110, 0.010);
  const figOp    = kf(f, [B0, B0 + 18], [0, 1]);
  // color blend: 0 = cream fill → 1 = gold fill
  const igniteProg = kf(f, [B0 + 4, B0 + 44], [0, 1]);
  // We fake the blend by overlapping a gold layer with increasing opacity
  const goldFigOp  = igniteProg;

  // Inner glow pulses out from the figure
  const innerGlowOp = kf(f, [B0 + 10, B0 + 50], [0, 0.55]);

  // ── Shield draw-on ───────────────────────────────────────────────────────
  const shieldOp    = kf(f, [B1, B1 + 18], [0, 1]);
  const shieldScale = kf(f, [B1, B1 + 24], [0.5, 1]) * breathe(f, 90, 0.014);
  const shieldWigY  = wiggle(f, 80, 3, 0.2);

  // ── Expansion rings ──────────────────────────────────────────────────────
  // Three rings expand outward from figure center, staggered 18 frames apart
  const rings = [0, 18, 36].map((offset) => {
    const rStart = B2 + offset;
    const rScale = kf(f, [rStart, rStart + 70], [0.05, 2.2]);
    const rOp    = kf(f, [rStart, rStart + 20, rStart + 60, rStart + 80], [0, 0.55, 0.35, 0]);
    return { rScale, rOp };
  });

  // ── Corporate rect repulsion ─────────────────────────────────────────────
  // Each rect blasts outward + fades from B2
  const corpProps = CORP_RECTS.map((r, i) => {
    const delay   = i * 8;
    const blast   = kf(f, [B2 + delay, B2 + delay + 55], [0, 1]);
    const opacity = kf(f, [B2 + delay, B2 + delay + 30, B2 + delay + 55], [1, 0.7, 0]);
    // crack/skew also
    const skew    = kf(f, [B2 + delay, B2 + delay + 55], [0, 22]);
    return { blast, opacity, skew };
  });

  // ── Open space / canvas reveal ───────────────────────────────────────────
  const openOp = kf(f, [B3, B3 + 28], [0, 1]);

  // Figure scale-up at B3: stands taller in open space
  const figOpenScale = kf(f, [B3, B3 + 30], [1, 1.06]);

  // KNOWING label
  const knowingOp = kf(f, [B3 + 14, B3 + 40], [0, 1]);
  const knowingY  = kf(f, [B3 + 14, B3 + 40], [12, 0]);

  // Ambient breathing on the open-space figure
  const figFinal = figScale * figOpenScale * breathe(f, 100, 0.011);

  // Shield continues to breathe throughout
  const shieldY = 492 + shieldWigY;

  // ── Silhouette path data ──────────────────────────────────────────────────
  const bodyPath = [
    `M${CX - BODY_HW_TOP} ${BODY_TOP_Y}`,
    `L${CX + BODY_HW_TOP} ${BODY_TOP_Y}`,
    `L${CX + BODY_HW_BOT} ${BODY_BOT_Y}`,
    `L${CX - BODY_HW_BOT} ${BODY_BOT_Y}`,
    'Z',
  ].join(' ');

  // ── Decorative radiating lines at B3 (knowledge expanding) ───────────────
  const lineAngles = [0, 45, 90, 135, 180, 225, 270, 315];
  const rayLen     = kf(f, [B3 + 4, B3 + 36], [0, 220]);
  const rayOp      = kf(f, [B3 + 4, B3 + 20, B3 + 55, B3 + 70], [0, 0.6, 0.5, 0]);

  return (
    <SceneFrame variant="light" bleed>
      {/* Warm background bloom */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 900px 600px at ${CX}px ${CY}px, #FFF5D6 0%, transparent 75%)`, opacity: bgWarm }} />

      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>

        {/* Inner glow behind figure */}
        <GoldGlow cx={CX} cy={CY + 20} rx={160} ry={180} mode="loop" peakOpacity={innerGlowOp} />

        {/* Expansion rings emanating from figure at B2 */}
        {rings.map(({ rScale, rOp }, i) => (
          <ellipse
            key={`ring-${i}`}
            cx={CX}
            cy={CY + 10}
            rx={200}
            ry={220}
            fill="none"
            stroke={colors.gold}
            strokeWidth={i === 0 ? 6 : 4}
            opacity={rOp}
            style={{
              transformBox: 'view-box',
              transformOrigin: `${CX}px ${CY + 10}px`,
              transform: `scale(${rScale})`,
            }}
          />
        ))}

        {/* Corporate geometry — repelled outward at B2 */}
        <g>
          {CORP_RECTS.map((r, i) => {
            const { blast, opacity, skew } = corpProps[i];
            const pushX = CX + r.bx + (r.bx / Math.abs(r.bx || 1)) * blast * 260;
            const pushY = CY + r.by + (r.by / Math.abs(r.by || 1)) * blast * 200;
            return (
              <g
                key={`corp-${i}`}
                transform={`translate(${pushX} ${pushY}) rotate(${r.rot + skew})`}
                style={{ opacity }}
              >
                <rect
                  x={-r.w / 2}
                  y={-r.h / 2}
                  width={r.w}
                  height={r.h}
                  rx={4}
                  fill="none"
                  stroke={colors.plumSubtle}
                  strokeWidth={4}
                />
                {/* Crack line through rect */}
                <line
                  x1={-r.w / 2 + 10}
                  y1={r.h / 4}
                  x2={r.w / 2 - 10}
                  y2={-r.h / 4}
                  stroke={colors.plumSubtle}
                  strokeWidth={2}
                  strokeLinecap="round"
                  opacity={kf(f, [B2 + i * 8, B2 + i * 8 + 20], [0, 0.8])}
                />
              </g>
            );
          })}
        </g>

        {/* Knowledge rays at B3 */}
        {lineAngles.map((angle, i) => {
          const rad = (angle * Math.PI) / 180;
          const x1  = CX + Math.cos(rad) * 160;
          const y1  = CY + Math.sin(rad) * 160;
          const x2  = CX + Math.cos(rad) * (160 + rayLen);
          const y2  = CY + Math.sin(rad) * (160 + rayLen);
          return (
            <line
              key={`ray-${i}`}
              x1={x1} y1={y1} x2={x2} y2={y2}
              stroke={colors.gold}
              strokeWidth={i % 2 === 0 ? 5 : 3}
              strokeLinecap="round"
              opacity={rayOp * (i % 2 === 0 ? 0.7 : 0.45)}
            />
          );
        })}

        {/* Human silhouette — cream base layer */}
        <g
          style={{
            transformBox: 'view-box',
            transformOrigin: `${CX}px ${CY}px`,
            transform: `scale(${figFinal})`,
            opacity: figOp,
          }}
        >
          <circle cx={CX} cy={HEAD_CY} r={HEAD_R} fill={colors.cream} stroke={colors.ink} strokeWidth={5} />
          <path d={bodyPath} fill={colors.cream} stroke={colors.ink} strokeWidth={5} strokeLinejoin="round" />
        </g>

        {/* Gold overlay — ignition from within */}
        <g
          style={{
            transformBox: 'view-box',
            transformOrigin: `${CX}px ${CY}px`,
            transform: `scale(${figFinal})`,
            opacity: figOp * goldFigOp,
          }}
        >
          <circle cx={CX} cy={HEAD_CY} r={HEAD_R} fill={colors.gold} stroke={colors.goldRich} strokeWidth={5} />
          <path d={bodyPath} fill={colors.gold} stroke={colors.goldRich} strokeWidth={5} strokeLinejoin="round" />
        </g>

        {/* Outer GoldGlow aura at open stage */}
        <GoldGlow cx={CX} cy={CY + 20} rx={260} ry={280} mode="loop" peakOpacity={openOp * 0.32} />

      </svg>

      {/* Shield icon — floats in front of figure */}
      <div
        style={{
          position: 'absolute',
          left: CX - 52,
          top: shieldY - 52,
          opacity: shieldOp,
          transform: `scale(${shieldScale})`,
          transformOrigin: '50% 50%',
        }}
      >
        <IconShield size={104} color={colors.cream} />
      </div>

      {/* KNOWING label */}
      <div
        style={{
          position: 'absolute',
          bottom: 176,
          width: '100%',
          textAlign: 'center',
          fontFamily: `${fonts.mono}, monospace`,
          fontSize: 32,
          letterSpacing: 10,
          textTransform: 'uppercase' as const,
          color: colors.goldRich,
          opacity: knowingOp,
          transform: `translateY(${knowingY}px)`,
        }}
      >
        KNOWING
      </div>
    </SceneFrame>
  );
};
