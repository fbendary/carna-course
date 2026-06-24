import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFrame, colors, GoldGlow } from '../ds';
import { kf, breathe, wiggle, seeded } from '../anim';

// Potato (stillness) vs chip tower (endless cascade) — satiety signals vs none.

const CX = 960;
const CY = 540;

// Chip polygon: jagged 8-point silhouette centred at 0,0, radius ~110
const chipPoints = (r: number, jitter: number, seed: number): string => {
  const n = 9;
  return Array.from({ length: n }, (_, i) => {
    const base = (i / n) * Math.PI * 2 - Math.PI / 2;
    const r2 = r + seeded(seed + i) * jitter - jitter * 0.5;
    return `${r2 * Math.cos(base)},${r2 * Math.sin(base)}`;
  }).join(' ');
};

// Potato oval outline (cream, soft)
const POTATO_CX = 560;
const POTATO_CY = 560;
const POTATO_RX = 150;
const POTATO_RY = 105;

// Chip stack: 7 clones rising from base
const CHIP_CX = 1340;
const CHIP_BASE_CY = 600;
const CHIP_STACK_N = 7;
const CHIP_SPACING = 95;

// Fragment dots for cascade
const FRAG_COUNT = 18;
const fragments = Array.from({ length: FRAG_COUNT }, (_, i) => ({
  x: CHIP_CX + (seeded(i * 3.1) - 0.5) * 340,
  seedY: seeded(i * 7.3),
  size: 6 + seeded(i * 5.7) * 18,
  rotSeed: seeded(i * 2.9),
  delaySeed: seeded(i * 4.1),
}));

export const Scene01_Hook_Chips_vs_Potatoes: React.FC = () => {
  const f = useCurrentFrame();

  // ── Potato ──────────────────────────────────────────────────────────────────
  const potatoOp    = kf(f, [0, 28], [0, 1]);
  const potatoScale = kf(f, [0, 32], [0.7, 1]) * breathe(f, 110, 0.009);

  // subtle bump highlight inside oval (inner glow)
  const highlightOp = kf(f, [18, 48], [0, 0.35]);

  // ── Chip base (right) ───────────────────────────────────────────────────────
  const chipOp      = kf(f, [90, 116], [0, 1]);
  const chipScale   = kf(f, [90, 116], [0.5, 1]);
  // High-freq vibration on chip base — always alive
  const chipWigX    = wiggle(f, 7, 3.5, 0.0);
  const chipWigY    = wiggle(f, 11, 2.0, 0.3);
  const chipWigRot  = wiggle(f, 9, 4.0, 0.7);

  // ── Stack builds (f=214) ────────────────────────────────────────────────────
  const stackProgress = kf(f, [214, 310], [0, 1]);

  // ── Overflow fragments raining (f=300) ──────────────────────────────────────
  const rainOp = kf(f, [300, 330], [0, 1]);

  // ── Potato stays: extra stillness visual — a faint ring settles under it ──
  const ringOp = kf(f, [180, 240], [0, 0.22]);
  const ringScale = kf(f, [180, 240], [0.6, 1]);

  // ── Final dim (f=360) + question mark pulse ──────────────────────────────────
  const finalDim   = kf(f, [360, 390], [1, 0.55]);
  const qmarkOp    = kf(f, [360, 378, 393, 398], [0, 0.7, 0.45, 0]);
  const qmarkScale = kf(f, [360, 378], [0.85, 1]);

  // Scene fade-out tail
  const sceneOp = kf(f, [370, 398], [1, 0]);

  return (
    <SceneFrame variant="dark" bleed>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
      >
        <g style={{ opacity: sceneOp }}>

          {/* ── BACKGROUND GLOWS ────────────────────────────────────────────── */}
          <GoldGlow cx={CHIP_CX} cy={CHIP_BASE_CY} rx={220} ry={140} mode="loop" peakOpacity={0.18} />
          <GoldGlow cx={POTATO_CX} cy={POTATO_CY} rx={160} ry={110} mode="static" peakOpacity={0.10} />

          {/* ── POTATO GROUP ─────────────────────────────────────────────────── */}
          <g
            transform={`translate(${POTATO_CX} ${POTATO_CY})`}
            style={{ opacity: potatoOp * finalDim }}
          >
            {/* Grounding ring — appears after stack begins */}
            <ellipse
              rx={POTATO_RX * 1.5 * ringScale}
              ry={22 * ringScale}
              cy={POTATO_RY + 18}
              fill="none"
              stroke={colors.creamMuted}
              strokeWidth={2}
              opacity={ringOp}
              strokeDasharray="6 14"
            />

            {/* Main potato body */}
            <g style={{ transform: `scale(${potatoScale})`, transformBox: 'fill-box', transformOrigin: '50% 50%' }}>
              {/* shadow */}
              <ellipse rx={POTATO_RX - 10} ry={POTATO_RY - 10} cx={8} cy={12} fill={colors.aubergineDeep} opacity={0.5} />
              {/* body */}
              <ellipse rx={POTATO_RX} ry={POTATO_RY} fill={colors.creamMuted} />
              {/* highlight */}
              <ellipse
                rx={POTATO_RX * 0.55}
                ry={POTATO_RY * 0.4}
                cx={-28}
                cy={-22}
                fill={colors.cream}
                opacity={highlightOp}
              />
              {/* bump texture (3 small circles) */}
              {[
                { cx: 40, cy: 20, r: 8 },
                { cx: -50, cy: 30, r: 6 },
                { cx: 10, cy: -40, r: 5 },
              ].map((b, i) => (
                <circle key={i} cx={b.cx} cy={b.cy} r={b.r} fill={colors.aubergineDeep} opacity={0.12 * highlightOp / 0.35} />
              ))}
            </g>
          </g>

          {/* ── CHIP STACK GROUP ─────────────────────────────────────────────── */}
          <g style={{ opacity: finalDim }}>
            {/* Base chip (f=90) */}
            <g
              transform={`translate(${CHIP_CX + chipWigX} ${CHIP_BASE_CY + chipWigY}) rotate(${chipWigRot})`}
              style={{ opacity: chipOp }}
            >
              <g style={{ transform: `scale(${chipScale})`, transformBox: 'fill-box', transformOrigin: '50% 50%' }}>
                <polygon
                  points={chipPoints(108, 44, 1)}
                  fill={colors.gold}
                  opacity={0.92}
                />
                <polygon
                  points={chipPoints(76, 28, 10)}
                  fill={colors.goldRich}
                  opacity={0.6}
                />
              </g>
            </g>

            {/* Stack clones (f=214→310) */}
            {Array.from({ length: CHIP_STACK_N }, (_, i) => {
              const cloneOp = kf(f, [
                214 + i * 12,
                214 + i * 12 + 20,
              ], [0, 1]) * stackProgress;
              const cloneY = CHIP_BASE_CY - (i + 1) * CHIP_SPACING;
              const rot = (seeded(i * 3.7) - 0.5) * 28;
              const sc = 0.82 + seeded(i * 2.1) * 0.22;
              const dx = (seeded(i * 6.3) - 0.5) * 40;
              // Each clone also vibrates with slight offset
              const cWigX = wiggle(f, 7 + i, 2.5, seeded(i));
              const cWigY = wiggle(f, 11 + i, 1.5, seeded(i + 1));
              const cBreath = breathe(f, 80 + i * 7, 0.015);
              return (
                <g
                  key={i}
                  transform={`translate(${CHIP_CX + dx + cWigX} ${cloneY + cWigY}) rotate(${rot})`}
                  style={{ opacity: cloneOp }}
                >
                  <g style={{ transform: `scale(${sc * cBreath})`, transformBox: 'fill-box', transformOrigin: '50% 50%' }}>
                    <polygon
                      points={chipPoints(108, 44, i + 20)}
                      fill={colors.gold}
                      opacity={0.78 - i * 0.04}
                    />
                    <polygon
                      points={chipPoints(68, 24, i + 40)}
                      fill={colors.goldLight}
                      opacity={0.25}
                    />
                  </g>
                </g>
              );
            })}
          </g>

          {/* ── RAINING FRAGMENTS (f=300) ─────────────────────────────────────── */}
          {fragments.map((fr, i) => {
            const delay = fr.delaySeed * 40;
            const localF = Math.max(0, f - 300 - delay);
            const fallY = localF * (2.2 + fr.seedY * 2.8);
            const startY = -80 - fr.seedY * 200;
            const rot = localF * (fr.rotSeed * 4 - 2);
            const fragOp = kf(f, [300 + delay, 320 + delay], [0, 0.72]) *
              kf(f, [360, 398], [1, 0]);
            return (
              <g
                key={i}
                transform={`translate(${fr.x} ${startY + fallY}) rotate(${rot})`}
                style={{ opacity: fragOp * rainOp }}
              >
                <polygon
                  points={chipPoints(fr.size, fr.size * 0.4, i + 60)}
                  fill={colors.gold}
                  opacity={0.65}
                />
              </g>
            );
          })}

          {/* ── QUESTION MARK OUTLINE around chip tower (f=360) ─────────────── */}
          <g
            transform={`translate(${CHIP_CX} ${CHIP_BASE_CY - CHIP_STACK_N * CHIP_SPACING * 0.5 - 20})`}
            style={{ opacity: qmarkOp }}
          >
            <g style={{ transform: `scale(${qmarkScale})`, transformBox: 'fill-box', transformOrigin: '50% 50%' }}>
              <text
                x={0}
                y={0}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={320}
                fontFamily="'Plus Jakarta Sans', sans-serif"
                fontWeight={700}
                fill="none"
                stroke={colors.gold}
                strokeWidth={4}
                opacity={1}
              >
                ?
              </text>
            </g>
          </g>

          {/* ── DIVIDER LINE between the two sides ──────────────────────────── */}
          <line
            x1={CX}
            y1={200}
            x2={CX}
            y2={900}
            stroke={colors.plumSubtle}
            strokeWidth={2}
            strokeDasharray="4 20"
            opacity={kf(f, [60, 120], [0, 0.3]) * finalDim}
          />

        </g>
      </svg>
    </SceneFrame>
  );
};
