import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFrame, colors, fonts, GoldGlow } from '../ds';
import { kf, lin, breathe, wiggle, seeded } from '../anim';

// Fiber strands stripped, food softens, calories climb fast, brain signal never arrives.

const CX = 960;
const CY = 520;
const BLOCK_W = 340;
const BLOCK_H = 260;
const STRAND_COUNT = 18;

// Beat offsets relative to scene start (scene starts at 0s)
const B0 = 0;        // f=0   dark field + fiber block
const B1 = 130;      // f=130 blade sweep, strands vanish
const B2 = 425;      // f=425 block softens/rounds
const B3 = 655;      // f=655 calorie counter ticks up
const B4 = 924;      // f=924 brain signal pulses fail
const TOTAL = 1327;
const FADE_START = TOTAL - 40;

// Pulse positions for signal dots
const SIGNAL_PULSES = 4;

export const Scene03_Stripping_Satiety_Signals: React.FC = () => {
  const f = useCurrentFrame();

  // === SCENE FADE IN / OUT ===
  const sceneIn = kf(f, [0, 20], [0, 1]);
  const sceneOut = kf(f, [FADE_START, TOTAL], [1, 0]);
  const sceneOp = sceneIn * sceneOut;

  // === BLOCK ===
  const blockIn = kf(f, [B0, B0 + 30], [0, 1]);
  // Block shrinks and compresses after blade (loses fiber volume)
  const blockH = kf(f, [B1 + 30, B1 + 90], [BLOCK_H, BLOCK_H * 0.65]);
  const blockW = kf(f, [B1 + 30, B1 + 90], [BLOCK_W, BLOCK_W * 0.82]);
  // Block softens (rounds) at B2
  const blockRx = kf(f, [B2, B2 + 80], [6, 52]);
  // Block settles even smaller as calories compress it further
  const blockH2 = kf(f, [B3, B3 + 90], [blockH, blockH * 0.78]);
  const blockW2 = kf(f, [B3, B3 + 90], [blockW, blockW * 1.08]);
  const finalH = f >= B3 ? blockH2 : blockH;
  const finalW = f >= B3 ? blockW2 : blockW;

  // Breathing on the block
  const blockBreath = breathe(f, 100, 0.014);
  const blockWigY = wiggle(f, 110, 2.5, 0.1);

  // Block x/y position — shifts slightly at each phase
  const blockCX = CX + wiggle(f, 140, 3, 0.3);
  const blockCY = CY + blockWigY;

  // === FIBER STRANDS ===
  const strandOp = kf(f, [B0 + 10, B0 + 40], [0, 1]);
  // Strands dissolve per-strand with staggered kf inside the map below

  // === BLADE ===
  const bladeIn = kf(f, [B1, B1 + 8], [0, 1]);
  const bladeProg = lin(f, [B1, B1 + 70], [0, 1]);
  const bladeX = CX - BLOCK_W * 0.7 + bladeProg * BLOCK_W * 1.4;
  const bladeOp = kf(f, [B1, B1 + 8, B1 + 65, B1 + 90], [0, 1, 1, 0]);

  // === NO FIBER LABEL ===
  const noFiberOp = kf(f, [B1 + 60, B1 + 85], [0, 1]);
  const noFiberOut = kf(f, [B2 + 20, B2 + 50], [1, 0]);

  // === SOFT LABEL ===
  const softOp = kf(f, [B2 + 50, B2 + 80], [0, 1]);
  const softOut = kf(f, [B3 + 20, B3 + 50], [1, 0]);

  // Softening blur approximation — fake with rounded shapes, slight scale wobble
  const softScale = kf(f, [B2, B2 + 80], [1, 1.04]);

  // === CALORIE COUNTER ===
  const calOp = kf(f, [B3, B3 + 30], [0, 1]);
  const calOut = kf(f, [FADE_START - 20, FADE_START + 10], [1, 0]);
  const calCount = Math.round(lin(f, [B3, B3 + 240], [0, 500]));

  // Tiny mouth / eating dots that nibble at the block
  const nibbleCount = 5;
  const nibblePeriod = 36;

  // === BRAIN ===
  const brainOp = kf(f, [B4, B4 + 40], [0, 1]);
  const brainBreath = breathe(f, 130, 0.01);

  // Signal pulses — each travels from block toward brain and fades
  // Brain center: top-left area
  const BRAIN_X = 248;
  const BRAIN_Y = 200;
  // Food block center in SVG coords
  const FOOD_X = CX;
  const FOOD_Y = CY;

  // Path midpoint where signal dissolves
  const MID_X = (BRAIN_X + FOOD_X) * 0.5;
  const MID_Y = (BRAIN_Y + FOOD_Y) * 0.5;

  return (
    <SceneFrame variant="dark" bleed>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0, opacity: sceneOp }}
      >
        {/* Background deep glow */}
        <GoldGlow cx={CX} cy={CY} rx={320} ry={240} mode="loop" peakOpacity={0.12} />

        {/* === FOOD BLOCK === */}
        <g
          transform={`translate(${blockCX} ${blockCY})`}
          style={{ transformBox: 'fill-box', transformOrigin: '50% 50%', transform: `scale(${blockBreath * (f >= B2 ? softScale : 1)})` }}
          opacity={blockIn}
        >
          {/* Block body */}
          <rect
            x={-finalW / 2}
            y={-finalH / 2}
            width={finalW}
            height={finalH}
            rx={blockRx}
            fill={colors.aubergineDeep}
            stroke={colors.plumSubtle}
            strokeWidth={2.5}
          />
          {/* Block inner highlight (top edge — gives depth) */}
          <rect
            x={-finalW / 2 + 8}
            y={-finalH / 2 + 8}
            width={finalW - 16}
            height={12}
            rx={blockRx * 0.5}
            fill={colors.plum}
            opacity={0.35}
          />

          {/* FIBER STRANDS — vertical gold lines */}
          {Array.from({ length: STRAND_COUNT }).map((_, i) => {
            const t = i / (STRAND_COUNT - 1);
            const x = -finalW * 0.42 + t * finalW * 0.84;
            const jitter = (seeded(i * 3.7) - 0.5) * 6;
            const h = finalH * 0.72 + seeded(i * 1.3) * finalH * 0.1;
            const dissolvePhase = kf(
              f,
              [B1 + 10 + i * 2.5, B1 + 40 + i * 2],
              [1, 0]
            );
            return (
              <line
                key={i}
                x1={x + jitter}
                y1={-h / 2}
                x2={x + jitter}
                y2={h / 2}
                stroke={colors.gold}
                strokeWidth={1.8 + seeded(i * 2.1) * 1.2}
                strokeLinecap="round"
                opacity={strandOp * dissolvePhase}
              />
            );
          })}
        </g>

        {/* === BLADE === */}
        <g opacity={bladeOp}>
          {/* Blade body */}
          <rect
            x={bladeX - 6}
            y={CY - BLOCK_H * 0.75}
            width={12}
            height={BLOCK_H * 1.5}
            rx={2}
            fill={colors.cream}
            opacity={0.85}
          />
          {/* Blade glint */}
          <rect
            x={bladeX - 2}
            y={CY - BLOCK_H * 0.65}
            width={3}
            height={BLOCK_H * 1.3}
            rx={1}
            fill={colors.white}
            opacity={0.6}
          />
          {/* Slash mark trailing */}
          <line
            x1={bladeX - 28}
            y1={CY}
            x2={bladeX + 4}
            y2={CY}
            stroke={colors.gold}
            strokeWidth={1.5}
            opacity={0.5}
            strokeDasharray="4 6"
          />
        </g>

        {/* === CALORIE COUNTER === */}
        <g opacity={calOp * calOut}>
          {/* Counter backdrop */}
          <rect
            x={1520}
            y={820}
            width={300}
            height={90}
            rx={12}
            fill={colors.aubergineDeep}
            stroke={colors.plumSubtle}
            strokeWidth={1.5}
          />
          {/* Cal label */}
          <text
            x={1536}
            y={855}
            fill={colors.creamMuted}
            fontFamily={fonts.mono}
            fontSize={18}
            letterSpacing={3}
          >
            CALORIES
          </text>
          {/* Counter number */}
          <text
            x={1670}
            y={896}
            textAnchor="middle"
            fill={colors.gold}
            fontFamily={fonts.mono}
            fontSize={40}
            fontWeight={500}
            letterSpacing={2}
          >
            {calCount}
          </text>
          {/* Ticking up arrow */}
          <g transform={`translate(1790 875)`} opacity={calOp}>
            <line x1={0} y1={12} x2={0} y2={0} stroke={colors.gold} strokeWidth={2.5} strokeLinecap="round" />
            <polyline points="-5,5 0,0 5,5" fill="none" stroke={colors.gold} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>

        {/* Nibble dots — tiny animated orbs that eat the block */}
        {f >= B3 && Array.from({ length: nibbleCount }).map((_, i) => {
          const phase = (i / nibbleCount);
          const fLocal = (f - B3 + phase * nibblePeriod) % nibblePeriod;
          const prog = fLocal / nibblePeriod;
          const ang = phase * Math.PI * 2;
          const r = finalW * 0.4;
          const nx = CX + Math.cos(ang) * r * (1 - prog * 0.5);
          const ny = CY + Math.sin(ang) * r * (1 - prog * 0.5) * 0.5;
          const dotOp = prog < 0.5 ? prog * 2 : (1 - prog) * 2;
          return (
            <circle
              key={i}
              cx={nx}
              cy={ny}
              r={6 + seeded(i * 5) * 4}
              fill={colors.goldRich}
              opacity={dotOp * calOp * 0.7}
            />
          );
        })}

        {/* === BRAIN (top-left) === */}
        <g opacity={brainOp} transform={`translate(${BRAIN_X} ${BRAIN_Y})`}>
          <g style={{ transformBox: 'fill-box', transformOrigin: '50% 50%', transform: `scale(${brainBreath})` }}>
            {/* Brain outline — abstract bilateral lobe shape */}
            <path
              d="M0 12 Q-8 -8 -22 -14 Q-42 -20 -44 -2 Q-46 14 -34 22 Q-28 26 -22 24 Q-18 36 -6 38 L0 38 L6 38 Q18 36 22 24 Q28 26 34 22 Q46 14 44 -2 Q42 -20 22 -14 Q8 -8 0 12 Z"
              fill="none"
              stroke={colors.plumSubtle}
              strokeWidth={2.5}
              opacity={0.7}
            />
            {/* Brain midline */}
            <line x1={0} y1={12} x2={0} y2={38} stroke={colors.plumSubtle} strokeWidth={1.5} opacity={0.4} />
            {/* Left hemisphere fold */}
            <path
              d="M-28 0 Q-34 8 -28 16"
              fill="none"
              stroke={colors.plumSubtle}
              strokeWidth={1.5}
              opacity={0.35}
            />
            {/* Right hemisphere fold */}
            <path
              d="M28 0 Q34 8 28 16"
              fill="none"
              stroke={colors.plumSubtle}
              strokeWidth={1.5}
              opacity={0.35}
            />
            {/* Dark overlay — brain stays unlit/inactive */}
            <ellipse cx={0} cy={12} rx={52} ry={38} fill={colors.aubergineDeep} opacity={0.55} />
            {/* Brain label */}
          </g>
          <text
            x={0}
            y={72}
            textAnchor="middle"
            fill={colors.plumSubtle}
            fontFamily={fonts.mono}
            fontSize={17}
            letterSpacing={4}
          >
            NO SIGNAL
          </text>
        </g>

        {/* === SIGNAL PULSES — dotted lines from food to brain, dissolving midway === */}
        {f >= B4 && Array.from({ length: SIGNAL_PULSES }).map((_, i) => {
          const phaseFrac = i / SIGNAL_PULSES;
          const pPeriod = 80;
          const fLocal = (f - B4 + phaseFrac * pPeriod) % pPeriod;
          const prog = fLocal / pPeriod;
          // Each pulse travels from food center toward brain
          // but only to 55% of the way before fading
          const REACH = 0.55;
          const startX = FOOD_X;
          const startY = FOOD_Y - finalH * 0.5;
          const endX = BRAIN_X;
          const endY = BRAIN_Y;
          const px = startX + (endX - startX) * prog;
          const py = startY + (endY - startY) * prog;
          // opacity envelope: appear at start, peak at 35%, gone at REACH
          const dotOp = prog < 0.1
            ? prog / 0.1
            : prog < REACH - 0.05
            ? 1 - (prog - 0.1) / (REACH - 0.15)
            : 0;
          const pOpBrain = brainOp * kf(f, [B4, B4 + 50], [0, 1]);
          return (
            <g key={i} opacity={dotOp * pOpBrain}>
              <circle cx={px} cy={py} r={6} fill={colors.cream} opacity={0.22} />
              <circle cx={px} cy={py} r={3.5} fill={colors.cream} opacity={0.6} />
            </g>
          );
        })}

        {/* Signal path line — dashed, from food toward brain, fades */}
        {f >= B4 && (() => {
          const pathOp = kf(f, [B4, B4 + 50], [0, 1]);
          const totalLen = Math.hypot(BRAIN_X - FOOD_X, BRAIN_Y - (CY - finalH * 0.5));
          const dashLen = lin(f, [B4, B4 + 60], [0, totalLen * 0.55]);
          return (
            <line
              x1={FOOD_X}
              y1={CY - finalH * 0.5}
              x2={FOOD_X + (BRAIN_X - FOOD_X) * 0.55}
              y2={(CY - finalH * 0.5) + (BRAIN_Y - (CY - finalH * 0.5)) * 0.55}
              stroke={colors.creamMuted}
              strokeWidth={1.5}
              strokeDasharray="6 10"
              opacity={pathOp * 0.4}
              strokeLinecap="round"
            />
          );
        })()}
      </svg>

      {/* === TEXT LABELS (DOM layer for crisp rendering) === */}

      {/* NO FIBER label */}
      <div
        style={{
          position: 'absolute',
          left: CX - 110,
          top: CY + finalH * 0.5 + 32,
          opacity: noFiberOp * noFiberOut,
          fontFamily: fonts.mono,
          fontSize: 20,
          letterSpacing: 5,
          textTransform: 'uppercase' as const,
          color: colors.gold,
          transform: `translateX(${kf(f, [B1 + 60, B1 + 85], [12, 0])}px)`,
        }}
      >
        NO FIBER
      </div>

      {/* SOFT / NO CHEWING label */}
      <div
        style={{
          position: 'absolute',
          left: CX - 130,
          top: CY + finalH * 0.5 + 32,
          opacity: softOp * softOut,
          fontFamily: fonts.mono,
          fontSize: 20,
          letterSpacing: 5,
          textTransform: 'uppercase' as const,
          color: colors.creamMuted,
          transform: `translateX(${kf(f, [B2 + 50, B2 + 80], [12, 0])}px)`,
        }}
      >
        SOFT · NO CHEWING
      </div>
    </SceneFrame>
  );
};
