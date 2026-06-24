import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFrame, colors, GoldGlow } from '../ds';
import { kf, lin, breathe, wiggle } from '../anim';

// Marketing shapes orbit a child circle, tightening into a lock — captured by branding before awareness forms.

const CX = 960;
const CY = 520;
const CHILD_R = 44;

// Beat offsets (scene starts at 0 in local frame space)
const B0 = 0;           // aubergine field, child pulses
const B1 = 425;         // four shapes begin wide orbit
const B2 = 677;         // orbits tighten, spiral inward
const B3 = 1051;        // shapes lock around child, child dims
const B4 = 1217;        // padlock traces, star flares, infinity loop

// Four orbiting shapes: star, package rect, TV rect, capsule
const SHAPES = [
  { id: 'star',    color: colors.gold,       label: 'MASCOT',   phaseOffset: 0 },
  { id: 'package', color: colors.plum,       label: 'PACKAGE',  phaseOffset: Math.PI * 0.5 },
  { id: 'tv',      color: colors.plumSubtle, label: 'SCREEN',   phaseOffset: Math.PI },
  { id: 'capsule', color: colors.warning,    label: 'TOY',      phaseOffset: Math.PI * 1.5 },
] as const;

// Orbit radius: starts wide (340), spirals to locked (110)
function orbitRadius(f: number) {
  const wide = 340;
  const locked = 110;
  const tighten = kf(f, [B2, B3], [wide, locked]);
  const atLocked = kf(f, [B3, B3 + 20], [tighten, locked]);
  return f < B3 ? tighten : atLocked;
}

// Orbit speed: slow at B1, gently faster as they close in
function orbitSpeed(f: number) {
  return kf(f, [B1, B2, B3], [0.007, 0.012, 0.0]);
}

// Accumulated angle for each shape (phase-locked after B3)
function shapeAngle(f: number, phaseOffset: number) {
  if (f < B1) return phaseOffset;
  const orbitF = Math.max(0, f - B1);
  const speed = orbitSpeed(f);
  return phaseOffset + orbitF * speed * Math.PI * 2;
}

// Star path for 5-pointed star centered at 0,0
function starPath(r: number, inner: number) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const radius = i % 2 === 0 ? r : inner;
    pts.push(`${i === 0 ? 'M' : 'L'}${(Math.cos(angle) * radius).toFixed(2)},${(Math.sin(angle) * radius).toFixed(2)}`);
  }
  return pts.join(' ') + ' Z';
}

// Padlock path — traced around the cluster at B4
const LOCK_CX = CX;
const LOCK_CY = CY - 2;
const LOCK_W = 280;
const LOCK_H = 230;
const LOCK_SHACKLE_R = 68;

const lockBodyPath = `M${LOCK_CX - LOCK_W / 2} ${LOCK_CY - LOCK_H * 0.15} a16,16 0 0 1 16,-16 l${LOCK_W - 32},0 a16,16 0 0 1 16,16 l0,${LOCK_H * 0.85} a16,16 0 0 1 -16,16 l-${LOCK_W - 32},0 a16,16 0 0 1 -16,-16 Z`;
const lockShacklePath = `M${LOCK_CX - LOCK_SHACKLE_R} ${LOCK_CY - LOCK_H * 0.15} a${LOCK_SHACKLE_R},${LOCK_SHACKLE_R} 0 0 1 ${LOCK_SHACKLE_R * 2},0`;

// Infinity symbol path for "lifetime habit" moment
const INF_W = 100;
const INF_H = 44;
const INF_CX = CX + 6;
const INF_CY = CY - 178;
const infPath = `M${INF_CX},${INF_CY} C${INF_CX - INF_W * 0.35},${INF_CY - INF_H} ${INF_CX - INF_W},${INF_CY - INF_H} ${INF_CX - INF_W * 0.5},${INF_CY} C${INF_CX - INF_W * 0.15},${INF_CY + INF_H} ${INF_CX + INF_W * 0.15},${INF_CY + INF_H} ${INF_CX + INF_W * 0.5},${INF_CY} C${INF_CX + INF_W},${INF_CY - INF_H} ${INF_CX + INF_W},${INF_CY - INF_H} ${INF_CX + INF_W * 0.35},${INF_CY - INF_H * 0.5} C${INF_CX + INF_W * 0.15},${INF_CY} ${INF_CX},${INF_CY} ${INF_CX},${INF_CY}`;

export const Scene05_Targeting_Children: React.FC = () => {
  const f = useCurrentFrame();

  // --- child circle ---
  const childPulse = breathe(f, 90, 0.016);
  const childOp = kf(f, [B0, 18], [0, 1]);
  const childSc = kf(f, [B0, 24], [0.6, 1]) * childPulse;
  const childDim = kf(f, [B3, B3 + 40], [1, 0.42]);

  // --- background glow dims as enclosure forms ---
  const glowPeak = kf(f, [B0, B2, B3], [0.22, 0.28, 0.1]);

  // --- shapes appear staggered at B1 ---
  const shapeEntrances = [B1, B1 + 20, B1 + 38, B1 + 56];

  // --- orbit positions ---
  const shapePositions = SHAPES.map((s, i) => {
    const angle = shapeAngle(f, s.phaseOffset);
    const r = orbitRadius(f);
    const px = CX + Math.cos(angle) * r;
    const py = CY + Math.sin(angle) * r;
    const appear = shapeEntrances[i];
    const sc = kf(f, [appear, appear + 24], [0, 1]);
    const op = kf(f, [appear, appear + 18], [0, 1]);
    const bob = wiggle(f, 70 + i * 11, 3.5, s.phaseOffset);
    const shapePulse = breathe(f, 80 + i * 13, 0.014);
    return { px, py, sc, op, bob, shapePulse, ...s };
  });

  // --- lock traces at B4 ---
  const lockBodyDash = lin(f, [B4, B4 + 48], [1, 0]);
  const lockShackleDash = lin(f, [B4 + 12, B4 + 52], [1, 0]);
  const lockOp = kf(f, [B4, B4 + 20], [0, 1]);

  // --- star flare at B4 ---
  const starFlare = kf(f, [B4 + 30, B4 + 55, B4 + 90], [1, 2.4, 1]);
  const starFlareGlowOp = kf(f, [B4 + 30, B4 + 55, B4 + 90], [0, 0.9, 0]);

  // --- infinity loop at B4 ---
  const infDash = lin(f, [B4 + 20, B4 + 80], [1, 0]);
  const infOp = kf(f, [B4 + 20, B4 + 42, B4 + 120, B4 + 160], [0, 0.8, 0.8, 0]);

  // --- dot ring connecting shapes when locked ---
  const ringOp = kf(f, [B3, B3 + 40], [0, 0.55]);
  const ringR = kf(f, [B3, B3 + 30], [130, 110]);

  // --- subtitle label ---
  const label1Op = kf(f, [B1, B1 + 40], [0, 1]);
  const label2Op = kf(f, [B3, B3 + 40], [0, 1]);

  // --- exit fade ---
  const exitOp = kf(f, [1381, 1411], [1, 0]);

  return (
    <SceneFrame variant="dark" bleed>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0, opacity: exitOp }}
      >
        {/* Ambient background glow */}
        <GoldGlow cx={CX} cy={CY} rx={260} ry={220} mode="loop" peakOpacity={glowPeak} />

        {/* Subtle grid of dots — the unseen system */}
        {[...Array(9)].map((_, row) =>
          [...Array(15)].map((_, col) => {
            const gx = 120 + col * 120;
            const gy = 120 + row * 108;
            const dist = Math.sqrt((gx - CX) ** 2 + (gy - CY) ** 2);
            const dotOp = kf(f, [B0 + 20, B0 + 60], [0, 0.12]) * (1 - Math.min(1, dist / 600) * 0.6);
            return (
              <circle
                key={`dot-${row}-${col}`}
                cx={gx}
                cy={gy}
                r={2.5}
                fill={colors.plumSubtle}
                opacity={dotOp}
              />
            );
          })
        )}

        {/* Ring connector — appears at lock-in */}
        <circle
          cx={CX}
          cy={CY}
          r={ringR}
          fill="none"
          stroke={colors.plumSubtle}
          strokeWidth={3}
          strokeDasharray="6 18"
          strokeLinecap="round"
          opacity={ringOp}
        />

        {/* Orbiting shapes */}
        {shapePositions.map((s, i) => {
          const scaleVal = (i === 0 && f >= B4 + 30 ? starFlare : 1) * s.sc * s.shapePulse;
          return (
            <g
              key={s.id}
              transform={`translate(${s.px},${s.py + s.bob})`}
              style={{ opacity: s.op }}
            >
              <g
                style={{
                  transformBox: 'fill-box',
                  transformOrigin: '50% 50%',
                  transform: `scale(${scaleVal})`,
                }}
              >
                {/* Star shape */}
                {s.id === 'star' && (
                  <>
                    {f >= B4 + 30 && (
                      <ellipse cx={0} cy={0} rx={64} ry={64} fill={colors.gold} opacity={starFlareGlowOp * 0.4} />
                    )}
                    <path d={starPath(36, 15)} fill={colors.gold} opacity={0.95} />
                    <path d={starPath(28, 12)} fill={colors.goldLight} opacity={0.3} />
                  </>
                )}

                {/* Package rectangle */}
                {s.id === 'package' && (
                  <>
                    <rect x={-34} y={-24} width={68} height={48} rx={10} fill={colors.plum} />
                    <rect x={-34} y={-8} width={68} height={6} fill={colors.plumSubtle} opacity={0.6} />
                    <rect x={-20} y={-24} width={40} height={12} rx={6} fill={colors.plumSubtle} opacity={0.5} />
                  </>
                )}

                {/* TV rectangle */}
                {s.id === 'tv' && (() => {
                  const flash = 0.6 + Math.sin(f * 0.18) * 0.4;
                  return (
                    <>
                      <rect x={-38} y={-28} width={76} height={56} rx={8} fill={colors.plumSubtle} />
                      <rect x={-30} y={-20} width={60} height={38} rx={4} fill={colors.aubergineDeep} />
                      <rect x={-22} y={-14} width={44} height={26} rx={2} fill={colors.plumSubtle} opacity={flash * 0.5} />
                      <line x1={-8} y1={28} x2={8} y2={28} stroke={colors.plumSubtle} strokeWidth={3} strokeLinecap="round" />
                    </>
                  );
                })()}

                {/* Capsule shape */}
                {s.id === 'capsule' && (
                  <>
                    <rect x={-18} y={-36} width={36} height={72} rx={18} fill={colors.warning} opacity={0.9} />
                    <rect x={-18} y={-36} width={36} height={36} rx={18} fill={colors.goldRich} opacity={0.45} />
                    <line x1={-18} y1={0} x2={18} y2={0} stroke={colors.aubergine} strokeWidth={3} opacity={0.5} />
                  </>
                )}
              </g>
            </g>
          );
        })}

        {/* Child circle — center */}
        <g
          style={{
            transformBox: 'fill-box',
            transformOrigin: `${CX}px ${CY}px`,
            opacity: childOp * childDim,
            transform: `scale(${childSc})`,
          }}
        >
          <circle cx={CX} cy={CY} r={CHILD_R + 14} fill={colors.cream} opacity={0.1} />
          <circle cx={CX} cy={CY} r={CHILD_R} fill={colors.cream} />
          <circle cx={CX} cy={CY} r={CHILD_R * 0.45} fill={colors.creamMuted} opacity={0.6} />
        </g>

        {/* Padlock body + shackle — traced at B4 */}
        <g opacity={lockOp}>
          <path
            d={lockBodyPath}
            fill="none"
            stroke={colors.gold}
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={lockBodyDash}
          />
          <path
            d={lockShacklePath}
            fill="none"
            stroke={colors.gold}
            strokeWidth={4}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={lockShackleDash}
          />
        </g>

        {/* Infinity loop — LIFETIME HABIT */}
        <path
          d={infPath}
          fill="none"
          stroke={colors.gold}
          strokeWidth={3.5}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={infDash}
          opacity={infOp}
        />
      </svg>

      {/* Label: EARLY HABITS */}
      <div
        style={{
          position: 'absolute',
          left: CX - 160,
          top: CY + 88,
          width: 320,
          textAlign: 'center',
          fontFamily: `'DM Mono', monospace`,
          fontSize: 18,
          letterSpacing: 6,
          textTransform: 'uppercase',
          color: colors.plumSubtle,
          opacity: label1Op * exitOp,
        }}
      >
        Prime Target
      </div>

      {/* Label: CAPTURED */}
      <div
        style={{
          position: 'absolute',
          left: CX - 120,
          top: CY - 168,
          width: 240,
          textAlign: 'center',
          fontFamily: `'DM Mono', monospace`,
          fontSize: 20,
          letterSpacing: 8,
          textTransform: 'uppercase',
          color: colors.gold,
          opacity: label2Op * exitOp,
        }}
      >
        Lifetime
      </div>
    </SceneFrame>
  );
};
