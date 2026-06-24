import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFrame, colors, fonts, fontStacks, GoldGlow } from '../ds';
import { kf, lin, breathe, wiggle, seeded, sec } from '../anim';

// Food desert topology: a city grid where processed-food density overwhelms fresh-food access,
// distance asymmetry and price disparity make equitable choice structurally impossible.

const COLS = 5;
const ROWS = 4;
const CELL = 172;
const GAP = 14;
const GRID_W = COLS * CELL + (COLS - 1) * GAP;
const GRID_H = ROWS * CELL + (ROWS - 1) * GAP;
const GRID_X = (1920 - GRID_W) / 2;
const GRID_Y = (1080 - GRID_H) / 2 - 20;

// Blocks that are FRESH-FOOD VOIDS (gray desert)
const VOID_BLOCKS = new Set([2, 7, 17]);

// Per-block draw-in stagger: top-left to bottom-right
const blockAppear = (idx: number) => sec(0) + idx * 8;

// Gold dot cluster positions per block (seeded)
const DOTS_PER_BLOCK = 9;
const getDot = (blockIdx: number, dotIdx: number) => {
  const bx = GRID_X + (blockIdx % COLS) * (CELL + GAP);
  const by = GRID_Y + Math.floor(blockIdx / COLS) * (CELL + GAP);
  const pad = 22;
  return {
    x: bx + pad + seeded(blockIdx * 31 + dotIdx * 7) * (CELL - pad * 2),
    y: by + pad + seeded(blockIdx * 17 + dotIdx * 13) * (CELL - pad * 2),
    r: 5 + seeded(blockIdx * 5 + dotIdx * 11) * 5,
  };
};

// Red path: bottom-left corner (block 15) → nearest gold block (block 16, 2 steps)
// Short straight path — 2 waypoints
const RED_PATH_PTS = [
  { col: 0, row: 3 }, // start: block 15, bottom-left
  { col: 1, row: 3 }, // step 1
  { col: 2, row: 3 }, // step 2 — block 17 is void so target is block 16
];

// Green path: bottom-left → void block 7 (col=2,row=1) — 14-step winding route
const GREEN_PATH_PTS = [
  { col: 0, row: 3 },
  { col: 0, row: 2 },
  { col: 1, row: 2 },
  { col: 1, row: 3 },
  { col: 2, row: 3 }, // detour down
  { col: 3, row: 3 },
  { col: 4, row: 3 },
  { col: 4, row: 2 },
  { col: 3, row: 2 },
  { col: 3, row: 1 },
  { col: 4, row: 1 },
  { col: 4, row: 0 },
  { col: 3, row: 0 },
  { col: 2, row: 0 },
  { col: 2, row: 1 }, // destination: void block 7
];

const blockCenter = (col: number, row: number) => ({
  x: GRID_X + col * (CELL + GAP) + CELL / 2,
  y: GRID_Y + row * (CELL + GAP) + CELL / 2,
});

const ptsToD = (pts: { col: number; row: number }[]) =>
  pts
    .map((p, i) => {
      const c = blockCenter(p.col, p.row);
      return `${i === 0 ? 'M' : 'L'}${c.x} ${c.y}`;
    })
    .join(' ');

const redD = ptsToD(RED_PATH_PTS);
const greenD = ptsToD(GREEN_PATH_PTS);

// Price tag drop positions
const redEnd = blockCenter(RED_PATH_PTS[RED_PATH_PTS.length - 1].col, RED_PATH_PTS[RED_PATH_PTS.length - 1].row);
const greenEnd = blockCenter(GREEN_PATH_PTS[GREEN_PATH_PTS.length - 1].col, GREEN_PATH_PTS[GREEN_PATH_PTS.length - 1].row);

export const Scene06_Food_Deserts_Low_Income_Communities: React.FC = () => {
  const f = useCurrentFrame();

  // --- BEAT 0 — grid assembles (f=0, 0s) ---
  const totalBlocks = COLS * ROWS;

  // --- BEAT 1 — gold dots fill most blocks; voids stay gray; X marks appear (f=264, 4.4s) ---
  const FILL_START = 264;

  // --- BEAT 2 — red + green paths trace (f=466, 7.76s) ---
  const PATH_START = 466;
  const redProgress = lin(f, [PATH_START, PATH_START + 60], [0, 1]);
  const greenProgress = lin(f, [PATH_START + 40, PATH_START + 200], [0, 1]);

  // --- BEAT 3 — price tags drop (f=799, 13.32s) ---
  const TAG_START = 799;
  const dollarDrop = kf(f, [TAG_START, TAG_START + 28], [0, 1]);
  const tripleDropDelay = 18;
  const tripleDrop = kf(f, [TAG_START + tripleDropDelay, TAG_START + tripleDropDelay + 28], [0, 1]);

  // --- BEAT 4 — FOOD DESERT label + gold pulse (f=1102, 18.36s) ---
  const LABEL_START = 1102;
  const labelOp = kf(f, [LABEL_START, LABEL_START + 36], [0, 1]);
  const pulseScale = 1 + kf(f, [LABEL_START + 10, LABEL_START + 30, LABEL_START + 50], [0, 0.045, 0]) * 1;

  // --- EXIT — fade out (final 30 frames of 1490) ---
  const EXIT_START = 1460;
  const sceneOp = kf(f, [EXIT_START, 1490], [1, 0]);

  // Void-block crossed-circle opacity
  const xOp = kf(f, [FILL_START + 30, FILL_START + 60], [0, 1]);

  // Path arrowhead breathing
  const arrowBreathe = breathe(f, 80, 0.015);

  return (
    <SceneFrame variant="light" bleed>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0, opacity: sceneOp }}
      >
        {/* Subtle background glow anchored to grid center */}
        <GoldGlow
          cx={960}
          cy={520}
          rx={560}
          ry={380}
          mode="loop"
          peakOpacity={kf(f, [FILL_START, FILL_START + 90], [0, 0.18])}
        />

        {/* ── GRID BLOCKS ── */}
        {Array.from({ length: totalBlocks }, (_, i) => {
          const col = i % COLS;
          const row = Math.floor(i / COLS);
          const bx = GRID_X + col * (CELL + GAP);
          const by = GRID_Y + row * (CELL + GAP);
          const appear = blockAppear(i);
          // Stroke draw-on: dashoffset goes 1→0
          const drawOn = lin(f, [appear, appear + 26], [1, 0]);
          const isVoid = VOID_BLOCKS.has(i);
          const fillOp = isVoid ? 0 : kf(f, [FILL_START + i * 4, FILL_START + i * 4 + 30], [0, 1]);
          const blockBreath = breathe(f, 100 + i * 3, 0.008);

          // Pulse for gold blocks on LABEL_START
          const pulseSc = isVoid ? 1 : pulseScale;
          const cx = bx + CELL / 2;
          const cy = by + CELL / 2;

          return (
            <g key={i}>
              {/* Block fill */}
              <rect
                x={bx}
                y={by}
                width={CELL}
                height={CELL}
                rx={8}
                fill={isVoid ? colors.creamMuted : colors.goldLight}
                opacity={fillOp}
                style={{
                  transformBox: 'fill-box',
                  transformOrigin: '50% 50%',
                  transform: `scale(${blockBreath * pulseSc})`,
                }}
              />
              {/* Block outline draws on */}
              <rect
                x={bx + 2}
                y={by + 2}
                width={CELL - 4}
                height={CELL - 4}
                rx={7}
                fill="none"
                stroke={isVoid ? colors.creamMuted : colors.plum}
                strokeWidth={2.5}
                strokeOpacity={isVoid ? 0.55 : 0.45}
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={drawOn}
              />

              {/* Gold density dots inside non-void blocks */}
              {!isVoid &&
                Array.from({ length: DOTS_PER_BLOCK }, (_, d) => {
                  const dot = getDot(i, d);
                  const dotAppear = FILL_START + i * 4 + d * 6;
                  const dotOp = kf(f, [dotAppear, dotAppear + 18], [0, 1]);
                  const dotBob = wiggle(f, 70 + d * 9, 1.5, i + d);
                  return (
                    <circle
                      key={d}
                      cx={dot.x}
                      cy={dot.y + dotBob}
                      r={dot.r}
                      fill={colors.goldRich}
                      opacity={dotOp * 0.72}
                    />
                  );
                })}

              {/* Void block: crossed-out circle */}
              {isVoid && (
                <g opacity={xOp} style={{ transformBox: 'fill-box', transformOrigin: '50% 50%', transform: `scale(${breathe(f, 90 + i, 0.01)})` }}>
                  <circle cx={cx} cy={cy} r={36} fill="none" stroke={colors.plumSubtle} strokeWidth={3} strokeOpacity={0.5} />
                  <line
                    x1={cx - 25}
                    y1={cy - 25}
                    x2={cx + 25}
                    y2={cy + 25}
                    stroke={colors.danger}
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeOpacity={0.85}
                  />
                  <line
                    x1={cx + 25}
                    y1={cy - 25}
                    x2={cx - 25}
                    y2={cy + 25}
                    stroke={colors.danger}
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeOpacity={0.85}
                  />
                </g>
              )}
            </g>
          );
        })}

        {/* ── RED PATH — short, straight (2 steps) ── */}
        <path
          d={redD}
          fill="none"
          stroke={colors.danger}
          strokeWidth={6}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - redProgress}
          opacity={redProgress > 0 ? 1 : 0}
        />
        {/* Red arrowhead at end */}
        {redProgress > 0.9 && (
          <circle
            cx={redEnd.x}
            cy={redEnd.y}
            r={12 * arrowBreathe}
            fill={colors.danger}
            opacity={kf(f, [PATH_START + 60, PATH_START + 75], [0, 1])}
          />
        )}

        {/* ── GREEN PATH — long, winding (14 steps) ── */}
        <path
          d={greenD}
          fill="none"
          stroke={colors.success}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="12 10"
          pathLength={1}
          strokeDashoffset={1 - greenProgress}
          opacity={greenProgress > 0 ? 0.85 : 0}
        />
        {greenProgress > 0.92 && (
          <circle
            cx={greenEnd.x}
            cy={greenEnd.y}
            r={12 * arrowBreathe}
            fill={colors.success}
            opacity={kf(f, [PATH_START + 220, PATH_START + 240], [0, 1]) * 0.85}
          />
        )}

        {/* ── PRICE TAG — $ on red path ── */}
        {dollarDrop > 0 && (() => {
          const midRed = blockCenter(RED_PATH_PTS[1].col, RED_PATH_PTS[1].row);
          const tagY = midRed.y - 56 - (1 - dollarDrop) * 40;
          const tagOp = kf(f, [TAG_START, TAG_START + 20], [0, 1]);
          return (
            <g opacity={tagOp}>
              <rect x={midRed.x - 34} y={tagY - 28} width={68} height={38} rx={8} fill={colors.cream} stroke={colors.danger} strokeWidth={2.5} />
              <line x1={midRed.x} y1={tagY + 10} x2={midRed.x} y2={tagY + 28} stroke={colors.danger} strokeWidth={2.5} strokeLinecap="round" />
              <text
                x={midRed.x}
                y={tagY - 2}
                textAnchor="middle"
                dominantBaseline="middle"
                fontFamily={fonts.mono + ', monospace'}
                fontSize={22}
                fontWeight={700}
                fill={colors.danger}
              >
                $
              </text>
            </g>
          );
        })()}

        {/* ── PRICE TAG — $$$ on green path ── */}
        {tripleDrop > 0 && (() => {
          const midGreen = blockCenter(GREEN_PATH_PTS[7].col, GREEN_PATH_PTS[7].row);
          const tagY = midGreen.y - 56 - (1 - tripleDrop) * 40;
          const tagOp = kf(f, [TAG_START + tripleDropDelay, TAG_START + tripleDropDelay + 20], [0, 1]);
          return (
            <g opacity={tagOp}>
              <rect x={midGreen.x - 50} y={tagY - 28} width={100} height={38} rx={8} fill={colors.cream} stroke={colors.success} strokeWidth={2.5} />
              <line x1={midGreen.x} y1={tagY + 10} x2={midGreen.x} y2={tagY + 28} stroke={colors.success} strokeWidth={2.5} strokeLinecap="round" />
              <text
                x={midGreen.x}
                y={tagY - 2}
                textAnchor="middle"
                dominantBaseline="middle"
                fontFamily={fonts.mono + ', monospace'}
                fontSize={22}
                fontWeight={700}
                fill={colors.success}
              >
                $$$
              </text>
            </g>
          );
        })()}

        {/* ── FOOD DESERT LABEL ── */}
        {VOID_BLOCKS.size > 0 &&
          Array.from(VOID_BLOCKS).map((blockIdx) => {
            const col = blockIdx % COLS;
            const row = Math.floor(blockIdx / COLS);
            const c = blockCenter(col, row);
            const labelBob = wiggle(f, 110, 2, blockIdx);
            return (
              <text
                key={blockIdx}
                x={c.x}
                y={c.y + 56 + labelBob}
                textAnchor="middle"
                dominantBaseline="middle"
                fontFamily={fonts.mono + ', monospace'}
                fontSize={15}
                fontWeight={700}
                letterSpacing={3}
                fill={colors.danger}
                opacity={labelOp * 0.92}
                style={{ textTransform: 'uppercase' }}
              >
                FOOD DESERT
              </text>
            );
          })}
      </svg>

      {/* ── SCENE TITLE — bottom-left corner ── */}
      <div
        style={{
          position: 'absolute',
          bottom: 80,
          left: 96,
          opacity: kf(f, [LABEL_START + 20, LABEL_START + 50], [0, 1]) * sceneOp,
          fontFamily: fontStacks.mono,
          fontSize: 20,
          letterSpacing: 5,
          textTransform: 'uppercase',
          color: colors.plumSubtle,
        }}
      >
        Food Desert
      </div>
    </SceneFrame>
  );
};

