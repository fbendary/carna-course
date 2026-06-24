import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFrame, colors, fonts, GoldGlow } from '../ds';
import { kf, lin, breathe, wiggle, sec } from '../anim';

// Radar/spider chart grows outward — a maximised gold polygon traps the eye: the bliss point.

const CX = 960;
const CY = 530;
const AXIS_LEN = 340;

// Four axes at 45° diagonals: top-left, top-right, bottom-right, bottom-left
const AXES = [
  { angle: -135, label: 'SUGAR',   labelDX: -88, labelDY: -28 },
  { angle:  -45, label: 'FAT',     labelDX:  18, labelDY: -28 },
  { angle:   45, label: 'SALT',    labelDX:  18, labelDY:  24 },
  { angle:  135, label: 'TEXTURE', labelDX: -108, labelDY:  24 },
];

// Tip of each axis at 90% of AXIS_LEN — the bliss-point polygon vertices
const FILL_RATIO = 0.90;

function axisEnd(angle: number, ratio = 1) {
  const rad = (angle * Math.PI) / 180;
  return { x: CX + Math.cos(rad) * AXIS_LEN * ratio, y: CY + Math.sin(rad) * AXIS_LEN * ratio };
}

function polyPoints(ratio: number) {
  return AXES.map((a) => {
    const p = axisEnd(a.angle, ratio);
    return `${p.x},${p.y}`;
  }).join(' ');
}

// Scene beat frames (transcript-synced, sceneStart = 0)
// f=0   center dot / axes shoot
// f=91  labels appear
// f=406 polygon traces in
// f=566 polygon pulses + BLISS POINT text
// f=742 cursor icon loops
// Total: 934 frames

export const Scene02_Bliss_Point_Engineering: React.FC = () => {
  const f = useCurrentFrame();

  // ── Background dot ──────────────────────────────────────────────────
  const dotScale  = kf(f, [0, 18], [0, 1]);
  const dotBreath = breathe(f, 120, 0.018);

  // ── Axes shoot outward ───────────────────────────────────────────────
  // Each axis shoots with 14-frame stagger between them
  const axisRatios = AXES.map((_, i) => {
    const start = 6 + i * 14;
    return kf(f, [start, start + 30], [0, 1]);
  });

  // ── Labels fade in at f=91 ───────────────────────────────────────────
  const labelOp = kf(f, [91, 110], [0, 1]);

  // ── Polygon traces itself in (f=406–506) ─────────────────────────────
  // We animate pathLength / strokeDashoffset to draw on the perimeter
  // then fill fades in behind it
  const polyPerim = AXIS_LEN * FILL_RATIO * 4 * Math.SQRT2 * 0.5; // approx — use pathLength=1
  const polyDash   = lin(f, [406, 506], [1, 0]);   // strokeDashoffset 1→0 (draws on)
  const polyFillOp = kf(f, [460, 540], [0, 0.18]);

  // ── Glow behind polygon ───────────────────────────────────────────────
  const glowOp = kf(f, [430, 560], [0, 1]);

  // ── Pulse: scale breathes after f=566 ────────────────────────────────
  // 2-second period = 120 frames
  const pulseActive = f >= 566;
  const pulseScale  = pulseActive
    ? 1 + Math.sin(((f - 566) / 120) * Math.PI * 2) * 0.032
    : 1.0;

  // ── BLISS POINT text ──────────────────────────────────────────────────
  const bpOp    = kf(f, [566, 596], [0, 1]);
  const bpScale = kf(f, [566, 596], [0.82, 1]) * (pulseActive ? breathe(f, 120, 0.012) : 1);

  // ── Cursor icon (f=742) ───────────────────────────────────────────────
  // Cursor starts at polygon edge (top-left tip), loops inward and back
  const cursorActive = f >= 742;
  const cursorPhase  = cursorActive ? (f - 742) % 90 : 0;
  // reach out → pull in → reset
  const cursorT   = 0; // base (unused placeholder)
  const pullT     = cursorActive ? (Math.sin(((f - 742) / 90) * Math.PI * 2) * 0.5 + 0.5) : 0;
  // Cursor sits at the SUGAR tip and pulls inward along the axis
  const cursorTipX = axisEnd(-135, FILL_RATIO).x;
  const cursorTipY = axisEnd(-135, FILL_RATIO).y;
  const inwardX    = CX + (cursorTipX - CX) * 0.55;
  const inwardY    = CY + (cursorTipY - CY) * 0.55;
  const cursorX    = cursorTipX + (inwardX - cursorTipX) * pullT;
  const cursorY    = cursorTipY + (inwardY - cursorTipY) * pullT;
  const cursorOp   = kf(f, [742, 760], [0, 1]);

  // ── Exit fade (last 30 frames of 934) ────────────────────────────────
  const exitOp = kf(f, [904, 934], [1, 0]);

  return (
    <SceneFrame variant="light" bleed>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0, opacity: exitOp }}
      >
        {/* ── ambient gold glow at centre ──────────────────────────────── */}
        <g style={{ opacity: glowOp }}>
          <GoldGlow cx={CX} cy={CY} rx={280} ry={280} mode="loop" peakOpacity={0.35} />
        </g>

        {/* ── axis grid lines ──────────────────────────────────────────── */}
        {AXES.map((ax, i) => {
          const tip = axisEnd(ax.angle, axisRatios[i]);
          return (
            <g key={i}>
              {/* tick marks along axis */}
              {[0.33, 0.66, 1.0].map((t) => {
                const tp = axisEnd(ax.angle, t * axisRatios[i]);
                const tickOp = kf(f, [6 + i * 14 + 20, 6 + i * 14 + 36], [0, 0.22]);
                const perpX = -Math.sin((ax.angle * Math.PI) / 180) * 7;
                const perpY =  Math.cos((ax.angle * Math.PI) / 180) * 7;
                return (
                  <line
                    key={t}
                    x1={tp.x - perpX} y1={tp.y - perpY}
                    x2={tp.x + perpX} y2={tp.y + perpY}
                    stroke={colors.creamMuted}
                    strokeWidth={1.5}
                    opacity={tickOp}
                  />
                );
              })}
              {/* main axis line */}
              <line
                x1={CX} y1={CY}
                x2={tip.x} y2={tip.y}
                stroke={colors.creamMuted}
                strokeWidth={2}
                strokeLinecap="round"
              />
              {/* axis tip dot */}
              <circle
                cx={tip.x} cy={tip.y} r={5}
                fill={colors.creamMuted}
                opacity={axisRatios[i]}
              />
            </g>
          );
        })}

        {/* ── bliss-point polygon fill ─────────────────────────────────── */}
        <g style={{
          transformBox: 'fill-box',
          transformOrigin: `${CX}px ${CY}px`,
          transform: `scale(${pulseScale})`,
        }}>
          {/* fill layer */}
          <polygon
            points={polyPoints(FILL_RATIO)}
            fill={colors.gold}
            opacity={polyFillOp}
          />
          {/* stroke draw-on layer */}
          <polygon
            points={polyPoints(FILL_RATIO)}
            fill="none"
            stroke={colors.goldRich}
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={polyDash}
            opacity={kf(f, [406, 430], [0, 1])}
          />
          {/* inner glow ring */}
          <polygon
            points={polyPoints(FILL_RATIO * 0.78)}
            fill="none"
            stroke={colors.gold}
            strokeWidth={1}
            opacity={kf(f, [520, 580], [0, 0.3]) * (pulseActive ? 0.5 + 0.5 * Math.sin(((f - 566) / 120) * Math.PI * 2) : 1)}
          />
        </g>

        {/* ── centre origin dot ────────────────────────────────────────── */}
        <circle
          cx={CX} cy={CY} r={7}
          fill={colors.ink}
          opacity={kf(f, [0, 12], [0, 1])}
          style={{
            transformBox: 'fill-box',
            transformOrigin: '50% 50%',
            transform: `scale(${dotScale * dotBreath})`,
          }}
        />

        {/* ── cursor icon at polygon edge ───────────────────────────────── */}
        {cursorActive && (
          <g
            transform={`translate(${cursorX} ${cursorY})`}
            opacity={cursorOp}
            style={{ filter: 'drop-shadow(0 2px 6px rgba(251,222,156,0.5))' }}
          >
            {/* hand cursor SVG — drawn inline */}
            <g transform="translate(-14, -14) scale(1.1)">
              {/* palm */}
              <path
                d="M10 22 L10 10 Q10 8 12 8 Q14 8 14 10 L14 18 Q15 17 17 17 Q19 17 19 19 L19 20 Q20 19 22 19 Q24 19 24 21 L24 28 Q24 34 18 34 L13 34 Q10 34 10 30 Z"
                fill={colors.ink}
                opacity={0.85}
                stroke="none"
              />
              {/* index finger extended */}
              <rect x={11.5} y={4} width={3} height={8} rx={1.5} fill={colors.ink} opacity={0.85} />
            </g>
            {/* gold sparkle at cursor tip */}
            <circle r={3} cx={-2} cy={-10} fill={colors.gold} opacity={0.9 * (0.5 + 0.5 * Math.sin(((f - 742) / 45) * Math.PI * 2))} />
          </g>
        )}
      </svg>

      {/* ── axis labels (HTML overlay for precise font rendering) ───────── */}
      {AXES.map((ax, i) => {
        const tip = axisEnd(ax.angle, 1.0);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: tip.x + ax.labelDX,
              top:  tip.y + ax.labelDY,
              opacity: labelOp,
              fontFamily: `'DM Mono', monospace`,
              fontSize: 22,
              fontWeight: 500,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: colors.ink,
              whiteSpace: 'nowrap',
              transform: `translateY(${wiggle(f, 200, 1.5, i * 0.25)}px)`,
            }}
          >
            {ax.label}
          </div>
        );
      })}

      {/* ── BLISS POINT headline ─────────────────────────────────────────── */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: CY - 40,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          opacity: bpOp,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            fontFamily: `'Plus Jakarta Sans', sans-serif`,
            fontWeight: 800,
            fontSize: 72,
            letterSpacing: '-0.02em',
            color: colors.goldRich,
            textAlign: 'center',
            transform: `scale(${bpScale})`,
            transformOrigin: '50% 50%',
            textShadow: `0 0 40px ${colors.gold}88, 0 0 80px ${colors.gold}44`,
          }}
        >
          BLISS POINT
        </div>
      </div>
    </SceneFrame>
  );
};
