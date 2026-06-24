import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFrame, colors, fonts, GoldGlow, IconArrowUp, IconTrendingUp } from '../ds';
import { kf, lin, breathe, wiggle, seeded, sec } from '../anim';

// Cold chart machine: axes anchor the world, a gold line climbs forever, humans fuel it, SHAREHOLDERS crowns the exit, infinity tiles the void.

const W = 1920;
const H = 1080;

// Chart geometry
const CHART_LEFT = 260;
const CHART_RIGHT = 1620;
const CHART_BOTTOM = 820;
const CHART_TOP = 140;
const CHART_W = CHART_RIGHT - CHART_LEFT;
const CHART_H = CHART_BOTTOM - CHART_TOP;

// Trend line: starts bottom-left of chart, climbs steeply and exits top-right
const LINE_START_X = CHART_LEFT;
const LINE_START_Y = CHART_BOTTOM;
const LINE_END_X = W + 80;
const LINE_END_Y = -120;
const LINE_LEN = Math.hypot(LINE_END_X - LINE_START_X, LINE_END_Y - LINE_START_Y);

// Quarter tick positions along x-axis
const quarters = ['Q1', 'Q2', 'Q3', 'Q4'];
const qPositions = quarters.map((_, i) => CHART_LEFT + (CHART_W / 4) * (i + 1));

// Silhouette rows: 5 cols × 4 rows of tiny human shapes below baseline
const SILHOUETTE_ROWS = 4;
const SILHOUETTE_COLS = 7;
const SIL_Y_START = CHART_BOTTOM + 36;
const SIL_SPACING_X = 110;
const SIL_SPACING_Y = 52;
const SIL_START_X = CHART_LEFT + 60;

// Infinity tile grid: ~8 cols × 5 rows
const INF_COLS = 9;
const INF_ROWS = 6;

// Heartbeat pulse helper — a sharp 0→1→0 spike every `period` frames
const pulse = (f: number, period: number, width: number) => {
  const phase = ((f % period) / period) * Math.PI * 2;
  const raw = Math.exp(-Math.pow(Math.sin(phase / 2), 2) * 18);
  return raw;
};

export const Scene09_It_s_Just_Business: React.FC = () => {
  const f = useCurrentFrame();
  const TOTAL = 996;

  // ─── Beat 0 (f=0): Aubergine field. XY axes appear. Quarter ticks appear.
  const axisOp = kf(f, [0, 18], [0, 1]);
  const axisXDraw = lin(f, [4, 52], [0, 1]);   // X axis draws left→right
  const axisYDraw = lin(f, [8, 56], [0, 1]);   // Y axis draws bottom→top
  const ticksOp = kf(f, [52, 90], [0, 1]);
  const labelOp = kf(f, [70, 110], [0, 1]);

  // ─── Beat f=122: Gold trend line draws itself
  const lineProgress = lin(f, [122, 340], [0, 1]);
  const lineOp = kf(f, [122, 144], [0, 1]);

  // ─── Beat f=288: Silhouette icons appear, arrows feed upward
  const silhouettesEnterBase = 288;
  const arrowOp = kf(f, [silhouettesEnterBase + 40, silhouettesEnterBase + 80], [0, 1]);

  // ─── Beat f=523: SHAREHOLDERS label appears, line pulses
  const shareholdersOp = kf(f, [523, 556], [0, 1]);
  const shareholdersY = kf(f, [523, 556], [-24, 0]);
  const pulseAmt = f >= 523 ? pulse(f - 523, 64, 8) : 0;
  const lineGlow = 1 + pulseAmt * 2.2;
  const lineStrokeW = 4 + pulseAmt * 8;

  // ─── Beat f=746: Infinity tile background fades in, silhouettes shrink
  const infOp = kf(f, [746, 820], [0, 0.18]);
  const silShrink = kf(f, [746, 860], [1, 0.62]);

  // ─── Exit: final 30 frames
  const exitOp = kf(f, [TOTAL - 30, TOTAL], [1, 0]);
  const exitScale = kf(f, [TOTAL - 30, TOTAL], [1, 0.96]);

  // Living breathe for held elements
  const breatheChart = breathe(f, 110, 0.008);
  const breatheShareholders = breathe(f, 90, 0.014);
  const breatheGlow = breathe(f, 75, 0.04);

  // Axis line lengths (clipped by draw progress)
  const xAxisLen = axisXDraw * CHART_W;
  const yAxisLen = axisYDraw * CHART_H;

  // Trend line dash-draw
  const lineDashOffset = (1 - lineProgress) * LINE_LEN;

  // Arrow wiggle for feeding motion
  const arrowBounce = wiggle(f, 22, 5, 0);

  return (
    <SceneFrame variant="dark" bleed>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1920 1080"
        style={{
          position: 'absolute',
          inset: 0,
          transform: `scale(${exitScale})`,
          transformOrigin: '50% 50%',
          opacity: exitOp,
        }}
      >
        {/* ── LAYER 0: Ambient glow behind chart centre ── */}
        <GoldGlow cx={960} cy={500} rx={420} ry={320} mode="loop" peakOpacity={0.12 * breatheGlow} />

        {/* ── LAYER 1: Infinity tile background (beat f=746) ── */}
        <g opacity={infOp}>
          {Array.from({ length: INF_ROWS }, (_, row) =>
            Array.from({ length: INF_COLS }, (_, col) => {
              const ix = 100 + col * (W / INF_COLS);
              const iy = 60 + row * (H / INF_ROWS);
              const phase = seeded(col * 7 + row * 3);
              const tileBreath = 1 + Math.sin((f / 120 + phase * Math.PI * 2) * Math.PI * 2) * 0.06;
              return (
                <text
                  key={`inf-${row}-${col}`}
                  x={ix}
                  y={iy}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={44}
                  fontFamily={`'DM Mono', monospace`}
                  fill={colors.plum}
                  style={{ transform: `scale(${tileBreath})`, transformOrigin: `${ix}px ${iy}px` }}
                >
                  ∞
                </text>
              );
            })
          )}
        </g>

        {/* ── LAYER 2: Chart axes ── */}
        <g opacity={axisOp} style={{ transform: `scale(${breatheChart})`, transformOrigin: `${CHART_LEFT}px ${CHART_BOTTOM}px` }}>
          {/* X axis */}
          <line
            x1={CHART_LEFT}
            y1={CHART_BOTTOM}
            x2={CHART_LEFT + xAxisLen}
            y2={CHART_BOTTOM}
            stroke={colors.creamMuted}
            strokeWidth={2.5}
            strokeLinecap="round"
            opacity={0.55}
          />
          {/* Y axis */}
          <line
            x1={CHART_LEFT}
            y1={CHART_BOTTOM}
            x2={CHART_LEFT}
            y2={CHART_BOTTOM - yAxisLen}
            stroke={colors.creamMuted}
            strokeWidth={2.5}
            strokeLinecap="round"
            opacity={0.55}
          />
          {/* Axis labels */}
          <text
            x={CHART_LEFT + CHART_W / 2}
            y={CHART_BOTTOM + 78}
            textAnchor="middle"
            fontFamily={`'DM Mono', monospace`}
            fontSize={20}
            letterSpacing={5}
            fill={colors.creamMuted}
            opacity={labelOp * 0.7}
            style={{ textTransform: 'uppercase' }}
          >
            TIME
          </text>
          <text
            x={CHART_LEFT - 64}
            y={CHART_TOP + CHART_H / 2}
            textAnchor="middle"
            fontFamily={`'DM Mono', monospace`}
            fontSize={20}
            letterSpacing={5}
            fill={colors.creamMuted}
            opacity={labelOp * 0.7}
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', textTransform: 'uppercase' }}
          >
            GROWTH
          </text>
          {/* Quarter tick marks */}
          {qPositions.map((qx, i) => {
            const tickStart = 52 + i * 12;
            const tickOp = f < tickStart ? 0 : kf(f, [tickStart, tickStart + 20], [0, 1]);
            return (
              <g key={i} opacity={tickOp}>
                <line
                  x1={qx}
                  y1={CHART_BOTTOM}
                  x2={qx}
                  y2={CHART_BOTTOM + 18}
                  stroke={colors.creamMuted}
                  strokeWidth={2}
                  opacity={0.5}
                />
                <text
                  x={qx}
                  y={CHART_BOTTOM + 42}
                  textAnchor="middle"
                  fontFamily={`'DM Mono', monospace`}
                  fontSize={22}
                  letterSpacing={2}
                  fill={colors.creamMuted}
                  opacity={0.65}
                >
                  {quarters[i]}
                </text>
                {/* Vertical grid guide */}
                <line
                  x1={qx}
                  y1={CHART_TOP}
                  x2={qx}
                  y2={CHART_BOTTOM}
                  stroke={colors.plumSubtle}
                  strokeWidth={1}
                  strokeDasharray="4 14"
                  opacity={0.22}
                />
              </g>
            );
          })}
          {/* Horizontal grid guides */}
          {[0.25, 0.5, 0.75].map((frac, i) => {
            const gy = CHART_BOTTOM - CHART_H * frac;
            const hgOp = kf(f, [60 + i * 10, 90 + i * 10], [0, 1]);
            return (
              <line
                key={i}
                x1={CHART_LEFT}
                y1={gy}
                x2={CHART_RIGHT}
                y2={gy}
                stroke={colors.plumSubtle}
                strokeWidth={1}
                strokeDasharray="4 18"
                opacity={0.22 * hgOp}
              />
            );
          })}
        </g>

        {/* ── LAYER 3: Gold trend line (beat f=122) ── */}
        <g opacity={lineOp}>
          {/* Glow under line */}
          <line
            x1={LINE_START_X}
            y1={LINE_START_Y}
            x2={LINE_END_X}
            y2={LINE_END_Y}
            stroke={colors.gold}
            strokeWidth={lineStrokeW * 4}
            strokeLinecap="round"
            opacity={0.08 * lineGlow}
            pathLength={1}
            strokeDasharray={`${lineProgress} ${1 - lineProgress}`}
            strokeDashoffset={0}
          />
          {/* Main trend line */}
          <line
            x1={LINE_START_X}
            y1={LINE_START_Y}
            x2={LINE_END_X}
            y2={LINE_END_Y}
            stroke={colors.gold}
            strokeWidth={lineStrokeW}
            strokeLinecap="round"
            pathLength={LINE_LEN}
            strokeDasharray={`${LINE_LEN} ${LINE_LEN}`}
            strokeDashoffset={lineDashOffset}
          />
          {/* Arrowhead at end of drawn portion */}
          {lineProgress > 0.05 && (() => {
            const t = Math.min(lineProgress, 0.88);
            const px = LINE_START_X + (LINE_END_X - LINE_START_X) * t;
            const py = LINE_START_Y + (LINE_END_Y - LINE_START_Y) * t;
            const arrowOp2 = kf(f, [200, 230], [0, 1]);
            return (
              <g opacity={arrowOp2} transform={`translate(${px} ${py}) rotate(-52)`}>
                <polygon
                  points="0,-18 10,10 -10,10"
                  fill={colors.gold}
                  style={{
                    transform: `scale(${1 + pulseAmt * 0.3})`,
                    transformOrigin: '0px 0px',
                  }}
                />
              </g>
            );
          })()}
        </g>

        {/* ── LAYER 4: Human silhouettes below baseline (beat f=288) ── */}
        {Array.from({ length: SILHOUETTE_ROWS }, (_, row) =>
          Array.from({ length: SILHOUETTE_COLS }, (_, col) => {
            const idx = row * SILHOUETTE_COLS + col;
            const appear = silhouettesEnterBase + idx * 8;
            const silOp = kf(f, [appear, appear + 18], [0, 1]);
            const sx = SIL_START_X + col * SIL_SPACING_X;
            const sy = SIL_Y_START + row * SIL_SPACING_Y;
            const silScale = silShrink * breathe(f, 80 + idx * 3, 0.015);
            const jitter = wiggle(f, 55 + idx * 2, 2, idx * 0.4);
            return (
              <g
                key={`sil-${idx}`}
                transform={`translate(${sx + jitter} ${sy})`}
                opacity={silOp * (f > 746 ? 0.55 : 0.85)}
              >
                <g style={{ transform: `scale(${silScale * 0.38})`, transformOrigin: '0px 0px' }}>
                  {/* Simplified human silhouette: head + body */}
                  <circle cy={-54} r={14} fill={colors.cream} />
                  <path d="M-16 -38 Q0 -28 16 -38 L22 0 L-22 0 Z" fill={colors.cream} />
                  <line x1={-22} y1={-20} x2={-34} y2={8} stroke={colors.cream} strokeWidth={7} strokeLinecap="round" />
                  <line x1={22} y1={-20} x2={34} y2={8} stroke={colors.cream} strokeWidth={7} strokeLinecap="round" />
                  <line x1={-10} y1={0} x2={-14} y2={36} stroke={colors.cream} strokeWidth={7} strokeLinecap="round" />
                  <line x1={10} y1={0} x2={14} y2={36} stroke={colors.cream} strokeWidth={7} strokeLinecap="round" />
                </g>
              </g>
            );
          })
        )}

        {/* ── LAYER 5: Upward arrows from silhouettes (beat f=288+40) ── */}
        {Array.from({ length: SILHOUETTE_COLS }, (_, col) => {
          const ax = SIL_START_X + col * SIL_SPACING_X;
          const dashOff = lin(f, [silhouettesEnterBase + 40, silhouettesEnterBase + 140], [1, 0]);
          const arrLen = 60 + seeded(col * 1.3) * 30;
          const bounce = arrowBounce + wiggle(f, 28 + col * 4, 3, col * 0.6);
          return (
            <g key={`arr-${col}`} opacity={arrowOp} transform={`translate(${ax} ${CHART_BOTTOM + 6 + bounce})`}>
              <line
                x1={0} y1={0} x2={0} y2={-arrLen}
                stroke={colors.goldRich}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeDasharray={`${arrLen} ${arrLen}`}
                strokeDashoffset={dashOff * arrLen}
                opacity={0.7}
              />
              <polygon
                points="0,-6 5,4 -5,4"
                fill={colors.goldRich}
                transform={`translate(0 ${-arrLen})`}
                opacity={0.8}
              />
            </g>
          );
        })}

        {/* ── LAYER 6: SHAREHOLDERS label (beat f=523) ── */}
        <g
          opacity={shareholdersOp}
          transform={`translate(${1480} ${112 + shareholdersY})`}
          style={{ transform: `translate(1480px, ${112 + shareholdersY}px) scale(${breatheShareholders})`, transformOrigin: '0px 0px' }}
        >
          <rect
            x={-12}
            y={-32}
            width={370}
            height={52}
            rx={4}
            fill={colors.aubergineDeep}
            opacity={0.7}
          />
          <text
            x={0}
            y={8}
            fontFamily={`'DM Mono', monospace`}
            fontSize={30}
            letterSpacing={6}
            fill={colors.gold}
            opacity={1}
          >
            SHAREHOLDERS
          </text>
          {/* Pulse indicator dot */}
          <circle
            cx={-28}
            cy={-8}
            r={7 + pulseAmt * 5}
            fill={colors.gold}
            opacity={0.6 + pulseAmt * 0.4}
          />
        </g>

        {/* ── Corner accent: cold mechanical border lines ── */}
        <rect
          x={48}
          y={48}
          width={W - 96}
          height={H - 96}
          fill="none"
          stroke={colors.plumSubtle}
          strokeWidth={1}
          opacity={kf(f, [0, 40], [0, 0.3])}
        />

        {/* ── Fiscal quarter clock dots at bottom ── */}
        {Array.from({ length: 12 }, (_, i) => {
          const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
          const cx = W / 2;
          const cy = H - 80;
          const cr = 52;
          const dotX = cx + Math.cos(angle) * cr;
          const dotY = cy + Math.sin(angle) * cr;
          const dotActive = f > 60 && (Math.floor(((f - 60) / 30)) % 12) === i;
          const dotOp = kf(f, [60 + i * 4, 80 + i * 4], [0, 1]);
          return (
            <circle
              key={`clk-${i}`}
              cx={dotX}
              cy={dotY}
              r={dotActive ? 5 : 3}
              fill={dotActive ? colors.gold : colors.plumSubtle}
              opacity={dotOp * (dotActive ? 1 : 0.45)}
            />
          );
        })}
        {/* Clock hand */}
        {f > 60 && (() => {
          const clockAngle = ((f - 60) / 240) * Math.PI * 2 - Math.PI / 2;
          const cx = W / 2;
          const cy = H - 80;
          const handOp = kf(f, [60, 90], [0, 0.5]);
          return (
            <line
              x1={cx}
              y1={cy}
              x2={cx + Math.cos(clockAngle) * 44}
              y2={cy + Math.sin(clockAngle) * 44}
              stroke={colors.gold}
              strokeWidth={2}
              strokeLinecap="round"
              opacity={handOp}
            />
          );
        })()}
      </svg>

      {/* ── GROWTH label (vertical, DOM layer for font rendering) ── */}
      <div
        style={{
          position: 'absolute',
          left: CHART_LEFT - 90,
          top: CHART_TOP + CHART_H / 2,
          opacity: labelOp * 0.65,
          fontFamily: `'DM Mono', monospace`,
          fontSize: 18,
          letterSpacing: 6,
          color: colors.creamMuted,
          textTransform: 'uppercase',
          transform: 'translateY(-50%) rotate(-90deg)',
          transformOrigin: '50% 50%',
          whiteSpace: 'nowrap',
        }}
      >
        GROWTH
      </div>
    </SceneFrame>
  );
};
