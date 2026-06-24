import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFrame, colors, GoldGlow } from '../ds';
import { kf, lin, breathe, wiggle, seeded, sec } from '../anim';

// Gold paint obscures the true cause — lean washing mirrors greenwashing: industry funds research that buries the real culprit.

const CX = 960;
const CY = 520;
const HEX_R = 120; // circumradius of each hex
const HEX_GAP = 8;
const STEP = HEX_R * Math.sqrt(3) + HEX_GAP;

function hexPoints(cx: number, cy: number, r: number): string {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 30);
    return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
  }).join(' ');
}

// 7-cell honeycomb: 6 outer + 1 center
const hexCells: Array<{ cx: number; cy: number; label: string; appear: number; isCenter?: boolean }> = [
  // top
  { cx: CX, cy: CY - STEP, label: 'EXERCISE', appear: 0 },
  // top-right
  { cx: CX + STEP * 0.866, cy: CY - STEP * 0.5, label: 'GENETICS', appear: 14 },
  // bottom-right
  { cx: CX + STEP * 0.866, cy: CY + STEP * 0.5, label: 'STRESS', appear: 28 },
  // bottom
  { cx: CX, cy: CY + STEP, label: 'METABOLISM', appear: 42 },
  // bottom-left
  { cx: CX - STEP * 0.866, cy: CY + STEP * 0.5, label: 'LIFESTYLE', appear: 56 },
  // top-left
  { cx: CX - STEP * 0.866, cy: CY - STEP * 0.5, label: 'PORTIONS', appear: 70 },
  // center — the hidden truth
  { cx: CX, cy: CY, label: 'EXCESS\nCALORIES', appear: 84, isCenter: true },
];

// Beat times relative to scene start (scene starts at 0s in local frame)
// f=0: cells draw in
// f=158 (2.64s): paintbrush sweeps center
// f=382 (6.36s): camouflage + leaves drift
// f=578 (9.64s): GREENWASHING → LEAN WASHING text morphs in bg→fg
// f=818 (13.64s): hairline crack appears
// final 30 frames: fade out

const BEAT_PAINT = 158;
const BEAT_LEAVES = 382;
const BEAT_WORDS = 578;
const BEAT_CRACK = 818;
const TOTAL = 1092;

// Leaf confetti — 24 leaves with seeded positions
const LEAVES = Array.from({ length: 24 }, (_, i) => ({
  x: 300 + seeded(i * 7.13) * 1320,
  startY: -60 - seeded(i * 3.77) * 80,
  endY: 1140 + seeded(i * 5.31) * 60,
  size: 18 + seeded(i * 11.9) * 22,
  rot: seeded(i * 2.41) * 360,
  rotEnd: seeded(i * 2.41) * 360 + 180 * (seeded(i) > 0.5 ? 1 : -1),
  delay: seeded(i * 1.73) * 180,
  phase: seeded(i * 4.59),
}));

export const Scene08_Lean_Washing: React.FC = () => {
  const f = useCurrentFrame();

  // ── HONEYCOMB CELLS ──────────────────────────────────────────────────────
  const cellEntrances = hexCells.map((cell) => ({
    sc: kf(f, [cell.appear, cell.appear + 22], [0, 1]),
    op: kf(f, [cell.appear, cell.appear + 18], [0, 1]),
  }));

  // Overall hex grid breathe
  const gridBreathe = breathe(f, 110, 0.008);

  // ── GOLD PAINT SWEEP ─────────────────────────────────────────────────────
  // Brush stroke reveals from left to right across center cell
  const paintProgress = kf(f, [BEAT_PAINT, BEAT_PAINT + 48], [0, 1]);
  const paintClipX = -HEX_R * 1.4 + paintProgress * HEX_R * 2.8;
  const centerCell = hexCells[6];

  // After BEAT_LEAVES the center cell fill blends to match surrounding cells
  const camouflageBlend = kf(f, [BEAT_LEAVES, BEAT_LEAVES + 90], [0, 1]);

  // Label on center cell fades out under paint
  const centerLabelOp = kf(f, [BEAT_PAINT + 12, BEAT_PAINT + 42], [1, 0]);

  // ── LEAVES CONFETTI ───────────────────────────────────────────────────────
  const leavesGlobalOp = kf(f, [BEAT_LEAVES, BEAT_LEAVES + 40], [0, 1]);

  // ── WORDS MORPH ──────────────────────────────────────────────────────────
  const bgWordOp = kf(f, [BEAT_WORDS, BEAT_WORDS + 40, BEAT_WORDS + 100, BEAT_WORDS + 160], [0, 0.07, 0.07, 0]);
  const bgWordSc = kf(f, [BEAT_WORDS, BEAT_WORDS + 60], [1.18, 1]);
  const fgWordOp = kf(f, [BEAT_WORDS + 80, BEAT_WORDS + 120], [0, 1]);
  const fgWordSc = kf(f, [BEAT_WORDS + 80, BEAT_WORDS + 140], [0.88, 1]) * breathe(f, 90, 0.009);
  const leanWashY = kf(f, [BEAT_WORDS + 80, BEAT_WORDS + 130], [18, 0]);

  // ── HAIRLINE CRACK ────────────────────────────────────────────────────────
  const crackOp = kf(f, [BEAT_CRACK, BEAT_CRACK + 60], [0, 1]);
  const crackLen = lin(f, [BEAT_CRACK, BEAT_CRACK + 80], [0, 1]);
  const truthGlowOp = kf(f, [BEAT_CRACK + 30, BEAT_CRACK + 80, BEAT_CRACK + 160, BEAT_CRACK + 220], [0, 0.4, 0.3, 0]);

  // ── SCENE EXIT ────────────────────────────────────────────────────────────
  const sceneOp = kf(f, [TOTAL - 30, TOTAL], [1, 0]);
  const sceneSc = kf(f, [TOTAL - 30, TOTAL], [1, 0.97]);

  // Center cell fill: gold during paint, then camouflage to surrounding color
  const surroundingFill = '#EDE4D4'; // slightly darker cream — outer hex tint
  // Lerp between gold and surrounding
  const cr = (a: number, b: number) => Math.round(a + (b - a) * camouflageBlend);
  // gold #FBDE9C  →  surrounding #EDE4D4
  const centerFill = paintProgress > 0.01
    ? `rgb(${cr(251, 237)},${cr(222, 228)},${cr(156, 212)})`
    : colors.cream;

  return (
    <SceneFrame variant="light" bleed>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0, opacity: sceneOp, transform: `scale(${sceneSc})`, transformOrigin: '50% 50%' }}
      >
        {/* Ambient glow */}
        <GoldGlow cx={CX} cy={CY} rx={320} ry={280} mode="loop" peakOpacity={0.18} />

        {/* ── HONEYCOMB ────────────────────────────────────────────── */}
        <g style={{ transformOrigin: `${CX}px ${CY}px`, transform: `scale(${gridBreathe})` }}>
          {/* Outer 6 cells */}
          {hexCells.slice(0, 6).map((cell, i) => {
            const { sc, op } = cellEntrances[i];
            return (
              <g key={i} style={{ transformOrigin: `${cell.cx}px ${cell.cy}px`, transform: `scale(${sc})`, opacity: op }}>
                <polygon
                  points={hexPoints(cell.cx, cell.cy, HEX_R)}
                  fill={surroundingFill}
                  stroke={colors.creamMuted}
                  strokeWidth={2.5}
                />
              </g>
            );
          })}

          {/* Center cell — painted over */}
          {(() => {
            const { sc, op } = cellEntrances[6];
            return (
              <g style={{ transformOrigin: `${centerCell.cx}px ${centerCell.cy}px`, transform: `scale(${sc})`, opacity: op }}>
                {/* Base cell */}
                <polygon
                  points={hexPoints(centerCell.cx, centerCell.cy, HEX_R)}
                  fill={centerFill}
                  stroke={colors.creamMuted}
                  strokeWidth={2.5}
                />
                {/* Gold paint layer — clipped brush stroke */}
                {paintProgress > 0 && (
                  <clipPath id="paint-clip">
                    <rect
                      x={centerCell.cx - HEX_R * 1.5 - 2}
                      y={centerCell.cy - HEX_R * 1.5}
                      width={Math.max(0, HEX_R * 3 * paintProgress + 4)}
                      height={HEX_R * 3}
                    />
                  </clipPath>
                )}
                {paintProgress > 0 && camouflageBlend < 0.999 && (
                  <polygon
                    points={hexPoints(centerCell.cx, centerCell.cy, HEX_R - 1)}
                    fill={colors.gold}
                    opacity={1 - camouflageBlend}
                    clipPath="url(#paint-clip)"
                  />
                )}
                {/* Truth glow peeking through crack */}
                {f >= BEAT_CRACK && (
                  <ellipse
                    cx={centerCell.cx}
                    cy={centerCell.cy}
                    rx={40}
                    ry={18}
                    fill={colors.goldRich}
                    opacity={truthGlowOp}
                    style={{ filter: 'blur(6px)' } as React.CSSProperties}
                  />
                )}
              </g>
            );
          })()}
        </g>

        {/* ── CELL LABELS ────────────────────────────────────────── */}
        {hexCells.slice(0, 6).map((cell, i) => {
          const { op } = cellEntrances[i];
          return (
            <text
              key={i}
              x={cell.cx}
              y={cell.cy + 6}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={colors.plumSubtle}
              fontFamily="'DM Mono', monospace"
              fontSize={19}
              letterSpacing={2.5}
              fontWeight={500}
              opacity={op}
            >
              {cell.label}
            </text>
          );
        })}

        {/* Center label — fades under paint */}
        {(() => {
          const { op } = cellEntrances[6];
          const combinedOp = Math.min(op, centerLabelOp);
          return (
            <text
              x={centerCell.cx}
              y={centerCell.cy}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={colors.plum}
              fontFamily="'DM Mono', monospace"
              fontSize={17}
              letterSpacing={1.5}
              fontWeight={700}
              opacity={combinedOp}
            >
              <tspan x={centerCell.cx} dy="-10">EXCESS</tspan>
              <tspan x={centerCell.cx} dy="22">CALORIES</tspan>
            </text>
          );
        })()}

        {/* ── PAINTBRUSH STROKE MARK ──────────────────────────────── */}
        {paintProgress > 0 && paintProgress < 1 && (
          <rect
            x={centerCell.cx - HEX_R * 1.4 + paintProgress * HEX_R * 2.8 - 18}
            y={centerCell.cy - HEX_R * 0.9}
            width={18}
            height={HEX_R * 1.8}
            rx={9}
            fill={colors.goldRich}
            opacity={0.55}
          />
        )}

        {/* ── LEAF CONFETTI ───────────────────────────────────────── */}
        <g opacity={leavesGlobalOp}>
          {LEAVES.map((leaf, i) => {
            const localF = Math.max(0, f - BEAT_LEAVES - leaf.delay);
            const duration = 360 + seeded(i * 6.1) * 180;
            const t = Math.min(localF / duration, 1);
            const yt = leaf.startY + (leaf.endY - leaf.startY) * t;
            const xt = leaf.x + wiggle(f, 70 + i * 3, 18, leaf.phase);
            const rot = leaf.rot + (leaf.rotEnd - leaf.rot) * t;
            if (localF < 0 || t >= 1) return null;
            return (
              <g
                key={i}
                transform={`translate(${xt},${yt}) rotate(${rot})`}
                opacity={t > 0.85 ? 1 - (t - 0.85) / 0.15 : 1}
              >
                {/* Simple leaf shape */}
                <path
                  d={`M0,-${leaf.size * 0.5} Q${leaf.size * 0.45},0 0,${leaf.size * 0.5} Q-${leaf.size * 0.45},0 0,-${leaf.size * 0.5} Z`}
                  fill={colors.success}
                  opacity={0.75}
                />
                <line
                  x1={0} y1={-leaf.size * 0.42}
                  x2={0} y2={leaf.size * 0.42}
                  stroke={colors.cream}
                  strokeWidth={1.2}
                  opacity={0.5}
                />
              </g>
            );
          })}
        </g>

        {/* ── GREENWASHING background word ────────────────────────── */}
        <text
          x={CX}
          y={200}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={colors.plum}
          fontFamily="'Plus Jakarta Sans', sans-serif"
          fontSize={148}
          fontWeight={800}
          letterSpacing={-3}
          opacity={bgWordOp}
          style={{ transformOrigin: `${CX}px 200px`, transform: `scale(${bgWordSc})` }}
        >
          GREENWASHING
        </text>

        {/* ── HAIRLINE CRACK ──────────────────────────────────────── */}
        {f >= BEAT_CRACK && (
          <g opacity={crackOp}>
            <line
              x1={centerCell.cx - 2}
              y1={centerCell.cy - HEX_R * crackLen * 0.72}
              x2={centerCell.cx + 4}
              y2={centerCell.cy + HEX_R * crackLen * 0.68}
              stroke={colors.goldRich}
              strokeWidth={1.5}
              strokeLinecap="round"
            />
            <line
              x1={centerCell.cx + 4}
              y1={centerCell.cy + HEX_R * crackLen * 0.2}
              x2={centerCell.cx - 8}
              y2={centerCell.cy + HEX_R * crackLen * 0.55}
              stroke={colors.goldRich}
              strokeWidth={1}
              strokeLinecap="round"
              opacity={0.6}
            />
          </g>
        )}
      </svg>

      {/* ── LEAN WASHING foreground text ─────────────────────────── */}
      {f >= BEAT_WORDS + 80 && (
        <div
          style={{
            position: 'absolute',
            bottom: 148,
            left: 0,
            right: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
            opacity: fgWordOp,
            transform: `scale(${fgWordSc}) translateY(${leanWashY}px)`,
            transformOrigin: '50% 100%',
          }}
        >
          <div
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontWeight: 800,
              fontSize: 88,
              color: colors.ink,
              letterSpacing: '-0.025em',
              lineHeight: 1,
            }}
          >
            LEAN WASHING
          </div>
          <svg width={600} height={6} style={{ overflow: 'visible' }}>
            <line
              x1={0} y1={3} x2={600} y2={3}
              stroke={colors.goldRich}
              strokeWidth={5}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1 - lin(f, [BEAT_WORDS + 90, BEAT_WORDS + 150], [0, 1])}
            />
          </svg>
        </div>
      )}
    </SceneFrame>
  );
};
