import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFrame, colors, GoldGlow } from '../ds';
import { kf, lin, breathe, wiggle, seeded } from '../anim';

// Split canvas: whole foods (fiber/water rings) vs stripped processed versions (hollow sugar cores).

const W = 1920;
const H = 1080;

// Layout constants
const DIVIDER_X = W / 2;
const ORANGE_Y = 310;
const POTATO_Y = 760;
const LEFT_CX = 480;
const RIGHT_CX = 1440;
const ORANGE_R = 160;
const POTATO_R = 130;

// Concentric ring colors for whole orange (outer → inner)
const RING_COLORS = [colors.plum, '#7A4F42', '#C08A3A', colors.goldRich, colors.gold];
const RING_RADII = [160, 130, 100, 70, 40];

// Dense dot grid for chip bag — deterministic
const CHIP_DOTS: { x: number; y: number; r: number }[] = Array.from({ length: 68 }, (_, i) => ({
  x: seeded(i * 3 + 1) * 190 - 95,
  y: seeded(i * 3 + 2) * 240 - 120,
  r: 3 + seeded(i * 3 + 3) * 5,
}));

export const Scene04_Whole_vs_Processed_Comparison: React.FC = () => {
  const f = useCurrentFrame();

  // ── Beat 0: f=0 — canvas divider + left orange appear
  const dividerProgress = lin(f, [0, 28], [0, 1]);
  const leftOrangeScale = kf(f, [4, 30], [0, 1]);
  const leftOrangeOp = kf(f, [4, 22], [0, 1]);

  // Concentric rings on left orange — stagger inward
  const ringOps = RING_RADII.map((_, i) => kf(f, [14 + i * 12, 32 + i * 12], [0, 1]));

  // ── Beat 1: f=101 — right orange appears, then rings strip away one by one
  const rightOrangeOp = kf(f, [101, 118], [0, 1]);
  const rightOrangeScale = kf(f, [101, 122], [0.7, 1]);

  // Each ring on right side strips away: outer first, then inward
  // Ring 0 (outermost) starts stripping at f=122, each 20f later
  const rightRingOps = RING_RADII.map((_, i) => {
    const stripStart = 122 + i * 22;
    return 1 - kf(f, [stripStart, stripStart + 18], [0, 1]);
  });
  // The sugar core (innermost dot) stays and glows
  const sugarCoreScale = kf(f, [210, 230], [1, 1.18]) * breathe(f, 90, 0.04);
  const sugarCoreOp = kf(f, [195, 216], [0.6, 1]);

  // ── Beat 2: f=202 — potato pair appears below
  const leftPotatoOp = kf(f, [202, 224], [0, 1]);
  const leftPotatoScale = kf(f, [202, 226], [0.6, 1]);
  const chipBagOp = kf(f, [218, 240], [0, 1]);
  const chipBagScale = kf(f, [218, 244], [0.5, 1]);

  // ── Beat 3: f=386 — labels appear
  const labelOp = kf(f, [386, 410], [0, 1]);
  const labelScale = kf(f, [386, 412], [0.8, 1]);

  // Arrow draw-on for labels
  const arrowDash = 1 - lin(f, [400, 430], [0, 1]);

  // ── Beat 4: f=581 — right stripped versions glow, left stays grounded
  const rightGlowOp = kf(f, [581, 606], [0, 0.45]);
  const leftDim = kf(f, [581, 606], [1, 0.82]);

  // Breathing on held elements
  const bOrangeL = breathe(f, 100, 0.014);
  const bOrangeR = breathe(f + 30, 88, 0.016);
  const bPotatoL = breathe(f + 15, 96, 0.013);
  const bChip = breathe(f + 45, 78, 0.018);

  // Subtle wiggle on stripped versions (restless/appealing)
  const chipWX = wiggle(f, 70, 2.5, 0.3);
  const rightOrangeWX = wiggle(f, 85, 1.8, 0.6);

  // Exit: fade+scale out in final 30 frames (frames 714–744)
  const exitOp = kf(f, [714, 744], [1, 0]);
  const exitScale = kf(f, [714, 744], [1, 0.96]);

  // ── Left header label "WHOLE" / Right header "PROCESSED"
  const headerOp = kf(f, [30, 52], [0, 1]);

  return (
    <SceneFrame variant="light" bleed>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1920 1080"
        style={{
          position: 'absolute',
          inset: 0,
          opacity: exitOp,
          transform: `scale(${exitScale})`,
          transformOrigin: '50% 50%',
          transformBox: 'fill-box',
        }}
      >
        {/* ── Background glow for right-side processed zone (beat 4) ── */}
        <GoldGlow cx={RIGHT_CX} cy={H / 2} rx={360} ry={460} mode="loop" peakOpacity={rightGlowOp} />

        {/* ── Right panel background tint ── */}
        <rect x={DIVIDER_X} y={0} width={W / 2} height={H} fill={colors.goldLight} opacity={0.28} />

        {/* ── Canvas divider ── */}
        <line
          x1={DIVIDER_X}
          y1={H * (1 - dividerProgress)}
          x2={DIVIDER_X}
          y2={H}
          stroke={colors.ink}
          strokeWidth={2.5}
          strokeLinecap="round"
          opacity={0.35}
        />
        {/* Top portion of divider */}
        <line
          x1={DIVIDER_X}
          y1={0}
          x2={DIVIDER_X}
          y2={H * (1 - dividerProgress)}
          stroke="none"
        />
        {/* Full divider once progress complete */}
        <line
          x1={DIVIDER_X}
          y1={0}
          x2={DIVIDER_X}
          y2={H * (1 - dividerProgress)}
          stroke={colors.ink}
          strokeWidth={2.5}
          strokeLinecap="round"
          opacity={dividerProgress * 0.35}
        />

        {/* ══════════════════════════════════════════
            ORANGE PAIR — top half
        ══════════════════════════════════════════ */}

        {/* ── LEFT orange: whole with concentric fiber/water rings ── */}
        <g
          transform={`translate(${LEFT_CX} ${ORANGE_Y})`}
          style={{ opacity: leftOrangeOp * leftDim }}
        >
          <g style={{ transformBox: 'fill-box', transformOrigin: '0 0', transform: `scale(${leftOrangeScale * bOrangeL})` }}>
            {/* Concentric rings, outermost first */}
            {RING_RADII.map((r, i) => (
              <circle
                key={i}
                r={r}
                fill={RING_COLORS[i]}
                opacity={ringOps[i] * (0.55 + i * 0.08)}
              />
            ))}
            {/* Center cream highlight */}
            <circle r={20} fill={colors.creamLight} opacity={ringOps[4] * 0.7} />
            {/* Fine fiber texture — radial lines */}
            {Array.from({ length: 12 }, (_, i) => {
              const angle = (i / 12) * Math.PI * 2;
              const x2 = Math.cos(angle) * 148;
              const y2 = Math.sin(angle) * 148;
              return (
                <line
                  key={i}
                  x1={0}
                  y1={0}
                  x2={x2}
                  y2={y2}
                  stroke={colors.creamMuted}
                  strokeWidth={1.2}
                  opacity={ringOps[1] * 0.25}
                />
              );
            })}
            {/* Outer stroke */}
            <circle r={ORANGE_R} fill="none" stroke={colors.ink} strokeWidth={3} opacity={leftOrangeOp * 0.5} />
          </g>
        </g>

        {/* ── RIGHT orange: stripped — rings disappear, sugar core exposed ── */}
        <g
          transform={`translate(${RIGHT_CX + rightOrangeWX} ${ORANGE_Y})`}
          style={{ opacity: rightOrangeOp }}
        >
          <g style={{ transformBox: 'fill-box', transformOrigin: '0 0', transform: `scale(${rightOrangeScale * bOrangeR})` }}>
            {/* Glow behind the stripped core */}
            <circle r={ORANGE_R + 20} fill={colors.gold} opacity={rightGlowOp * 0.22} />
            {/* Concentric rings that strip away */}
            {RING_RADII.map((r, i) => (
              <circle
                key={i}
                r={r}
                fill={RING_COLORS[i]}
                opacity={rightRingOps[i] * (0.55 + i * 0.08)}
              />
            ))}
            {/* Sugar core — bright gold dot that emerges */}
            <circle r={38} fill={colors.gold} opacity={sugarCoreOp} style={{ transform: `scale(${sugarCoreScale})`, transformBox: 'fill-box', transformOrigin: '0 0' }} />
            <circle r={22} fill={colors.goldLight} opacity={sugarCoreOp * 0.9} style={{ transform: `scale(${sugarCoreScale})`, transformBox: 'fill-box', transformOrigin: '0 0' }} />
            {/* Hollow outer ghost ring */}
            <circle r={ORANGE_R} fill="none" stroke={colors.goldRich} strokeWidth={2} strokeDasharray="6 10" opacity={rightOrangeOp * 0.45} />
          </g>
        </g>

        {/* ══════════════════════════════════════════
            POTATO PAIR — bottom half
        ══════════════════════════════════════════ */}

        {/* ── LEFT potato: whole, earthy rounded silhouette ── */}
        <g
          transform={`translate(${LEFT_CX} ${POTATO_Y})`}
          style={{ opacity: leftPotatoOp * leftDim }}
        >
          <g style={{ transformBox: 'fill-box', transformOrigin: '0 0', transform: `scale(${leftPotatoScale * bPotatoL})` }}>
            {/* Earthy potato shape — ellipse with organic asymmetry via path */}
            <ellipse rx={POTATO_R} ry={POTATO_R * 0.78} fill={colors.warning} opacity={0.72} />
            <ellipse rx={POTATO_R * 0.88} ry={POTATO_R * 0.66} fill={colors.goldRich} opacity={0.45} />
            {/* Surface texture dots */}
            {Array.from({ length: 8 }, (_, i) => {
              const angle = (i / 8) * Math.PI * 2;
              const px = Math.cos(angle) * 80;
              const py = Math.sin(angle) * 60;
              return <circle key={i} cx={px} cy={py} r={5} fill={colors.ink} opacity={0.18} />;
            })}
            <ellipse rx={POTATO_R} ry={POTATO_R * 0.78} fill="none" stroke={colors.ink} strokeWidth={3} opacity={0.45} />
          </g>
        </g>

        {/* ── RIGHT chip bag: jagged outline, dense compressed dots ── */}
        <g
          transform={`translate(${RIGHT_CX + chipWX} ${POTATO_Y})`}
          style={{ opacity: chipBagOp }}
        >
          <g style={{ transformBox: 'fill-box', transformOrigin: '0 0', transform: `scale(${chipBagScale * bChip})` }}>
            {/* Glow behind chip bag */}
            <ellipse rx={130} ry={155} fill={colors.gold} opacity={rightGlowOp * 0.18} />
            {/* Dense dot fill — compressed processing energy */}
            <clipPath id="chipbag-clip">
              <polygon points="
                0,-145
                80,-110
                95,-50
                80,80
                40,145
                0,120
                -40,145
                -80,80
                -95,-50
                -80,-110
              " />
            </clipPath>
            <g clipPath="url(#chipbag-clip)">
              {CHIP_DOTS.map((d, i) => (
                <circle
                  key={i}
                  cx={d.x}
                  cy={d.y}
                  r={d.r}
                  fill={colors.goldRich}
                  opacity={0.55 + rightGlowOp * 0.35}
                />
              ))}
            </g>
            {/* Jagged bag outline */}
            <polygon
              points="
                0,-145
                80,-110
                95,-50
                80,80
                40,145
                0,120
                -40,145
                -80,80
                -95,-50
                -80,-110
              "
              fill="none"
              stroke={colors.ink}
              strokeWidth={3.5}
              strokeLinejoin="round"
              opacity={0.7}
            />
            {/* Top seal line */}
            <line x1={-50} y1={-118} x2={50} y2={-118} stroke={colors.ink} strokeWidth={2} opacity={0.4} />
            {/* Bottom seal line */}
            <line x1={-30} y1={130} x2={30} y2={130} stroke={colors.ink} strokeWidth={2} opacity={0.4} />
          </g>
        </g>

        {/* ══════════════════════════════════════════
            LABELS — beat f=386
        ══════════════════════════════════════════ */}

        {/* FIBER + WATER — left column label */}
        <g
          transform={`translate(${LEFT_CX} ${ORANGE_Y + ORANGE_R + 58})`}
          style={{ opacity: labelOp, transform: `translate(${LEFT_CX}px, ${ORANGE_Y + ORANGE_R + 58}px) scale(${labelScale})`, transformBox: 'fill-box', transformOrigin: `${LEFT_CX}px ${ORANGE_Y + ORANGE_R + 58}px` }}
        >
          <text
            x={0}
            y={0}
            textAnchor="middle"
            fontFamily={`'DM Mono', monospace`}
            fontSize={22}
            letterSpacing={4}
            fill={colors.success}
            fontWeight={600}
          >
            FIBER + WATER
          </text>
        </g>

        {/* Arrow from label up to orange */}
        <g style={{ opacity: labelOp }}>
          <line
            x1={LEFT_CX}
            y1={ORANGE_Y + ORANGE_R + 48}
            x2={LEFT_CX}
            y2={ORANGE_Y + ORANGE_R + 10}
            stroke={colors.success}
            strokeWidth={2}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={arrowDash}
            opacity={0.7}
          />
          <polygon
            points={`${LEFT_CX},${ORANGE_Y + ORANGE_R + 6} ${LEFT_CX - 6},${ORANGE_Y + ORANGE_R + 16} ${LEFT_CX + 6},${ORANGE_Y + ORANGE_R + 16}`}
            fill={colors.success}
            opacity={kf(f, [415, 432], [0, 1]) * 0.8}
          />
        </g>

        {/* STRIPPED — right column label */}
        <g
          style={{
            opacity: labelOp,
            transform: `translate(${RIGHT_CX}px, ${ORANGE_Y + ORANGE_R + 58}px) scale(${labelScale})`,
            transformBox: 'fill-box',
            transformOrigin: `${RIGHT_CX}px ${ORANGE_Y + ORANGE_R + 58}px`,
          }}
        >
          <text
            x={0}
            y={0}
            textAnchor="middle"
            fontFamily={`'DM Mono', monospace`}
            fontSize={22}
            letterSpacing={4}
            fill={colors.danger}
            fontWeight={600}
          >
            STRIPPED
          </text>
        </g>

        {/* Arrow from stripped label up to right orange */}
        <g style={{ opacity: labelOp }}>
          <line
            x1={RIGHT_CX}
            y1={ORANGE_Y + ORANGE_R + 48}
            x2={RIGHT_CX}
            y2={ORANGE_Y + ORANGE_R + 10}
            stroke={colors.danger}
            strokeWidth={2}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={arrowDash}
            opacity={0.7}
          />
          <polygon
            points={`${RIGHT_CX},${ORANGE_Y + ORANGE_R + 6} ${RIGHT_CX - 6},${ORANGE_Y + ORANGE_R + 16} ${RIGHT_CX + 6},${ORANGE_Y + ORANGE_R + 16}`}
            fill={colors.danger}
            opacity={kf(f, [415, 432], [0, 1]) * 0.8}
          />
        </g>

        {/* ── Column header labels ── */}
        {/* WHOLE */}
        <text
          x={LEFT_CX}
          y={96}
          textAnchor="middle"
          fontFamily={`'DM Mono', monospace`}
          fontSize={28}
          letterSpacing={6}
          fill={colors.ink}
          opacity={headerOp * 0.55}
          fontWeight={400}
        >
          WHOLE
        </text>
        {/* PROCESSED */}
        <text
          x={RIGHT_CX}
          y={96}
          textAnchor="middle"
          fontFamily={`'DM Mono', monospace`}
          fontSize={28}
          letterSpacing={6}
          fill={colors.ink}
          opacity={headerOp * 0.55}
          fontWeight={400}
        >
          PROCESSED
        </text>

        {/* ── Horizontal separator between orange and potato rows ── */}
        <line
          x1={96}
          y1={H / 2}
          x2={W - 96}
          y2={H / 2}
          stroke={colors.creamMuted}
          strokeWidth={1.5}
          opacity={kf(f, [202, 230], [0, 0.5])}
          strokeDasharray="4 14"
        />
      </svg>
    </SceneFrame>
  );
};
