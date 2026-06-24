import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFrame, colors, fonts, GoldGlow } from '../ds';
import { kf, lin, breathe, wiggle, seeded } from '../anim';

// Corporate world-map: existing customers as gold dots, then the blank "OPPORTUNITY" of millions of teenagers — chilling reframe.

const CX = 960;
const CY = 520;

// Simplified flat world-map silhouette as abstract SVG paths (continents approximated geometrically)
const CONTINENTS: { d: string; id: string }[] = [
  // North America
  {
    id: 'na',
    d: 'M 200 200 L 340 160 L 420 180 L 440 240 L 480 260 L 500 320 L 460 380 L 400 420 L 340 440 L 280 460 L 220 420 L 180 360 L 160 300 L 180 240 Z',
  },
  // South America
  {
    id: 'sa',
    d: 'M 360 480 L 420 460 L 460 500 L 480 560 L 500 640 L 480 720 L 440 760 L 400 740 L 360 700 L 340 640 L 320 560 L 340 500 Z',
  },
  // Europe
  {
    id: 'eu',
    d: 'M 820 160 L 900 140 L 960 160 L 980 200 L 960 240 L 920 260 L 880 260 L 840 240 L 810 210 Z',
  },
  // Africa
  {
    id: 'af',
    d: 'M 860 280 L 940 260 L 1000 280 L 1040 340 L 1060 420 L 1060 520 L 1040 600 L 1000 660 L 940 680 L 880 660 L 840 600 L 820 520 L 820 420 L 840 340 Z',
  },
  // Asia
  {
    id: 'as',
    d: 'M 1020 140 L 1200 120 L 1380 140 L 1500 180 L 1560 240 L 1560 320 L 1500 380 L 1400 420 L 1280 440 L 1160 420 L 1060 380 L 1000 320 L 980 240 L 1000 180 Z',
  },
  // Oceania
  {
    id: 'oc',
    d: 'M 1380 520 L 1460 500 L 1520 520 L 1540 580 L 1520 640 L 1460 660 L 1380 640 L 1350 580 Z',
  },
];

// Existing customer dots — scattered across all continents
const CUSTOMER_DOTS: { x: number; y: number; seed: number }[] = Array.from({ length: 72 }, (_, i) => {
  const rx = seeded(i * 3.1 + 0.5);
  const ry = seeded(i * 7.3 + 1.2);
  // Distribute across continent bounding boxes
  const region = i % 6;
  const bounds = [
    { x: 200, y: 200, w: 300, h: 260 }, // NA
    { x: 340, y: 460, w: 160, h: 300 }, // SA
    { x: 810, y: 140, w: 170, h: 120 }, // EU
    { x: 820, y: 260, w: 240, h: 420 }, // AF
    { x: 980, y: 120, w: 580, h: 320 }, // AS
    { x: 1350, y: 500, w: 190, h: 160 }, // OC
  ];
  const b = bounds[region];
  return { x: b.x + rx * b.w, y: b.y + ry * b.h, seed: i };
});

// Opportunity hollow dots — concentrated in Asia (the "unmarked territory")
const OPPORTUNITY_DOTS: { x: number; y: number; seed: number }[] = Array.from({ length: 55 }, (_, i) => {
  const rx = seeded(i * 5.7 + 2.3);
  const ry = seeded(i * 2.9 + 4.1);
  return {
    x: 1020 + rx * 500,
    y: 140 + ry * 280,
    seed: i + 200,
  };
});

// Opportunity region ellipse center
const OPP_CX = 1280;
const OPP_CY = 290;

export const Scene10_Coca_Cola_Growth_Opportunity: React.FC = () => {
  const f = useCurrentFrame();

  // === BEAT 0: Map + existing dots ===
  const mapOp = kf(f, [0, 20], [0, 1]);
  const mapScale = kf(f, [0, 28], [0.94, 1]);

  // Existing dot stagger — each dot fades in with a small offset
  const dotBaseAppear = 18;

  // === BEAT f=110: Opportunity region pulses in ===
  const oppRegionOp = kf(f, [110, 135], [0, 1]);
  const oppRegionScale = kf(f, [110, 130], [0.85, 1]);
  // Pulse breathing on the opportunity region
  const oppPulse = breathe(f, 70, 0.035);

  // Hollow dots fade in with the region
  const hollowDotsOp = kf(f, [110, 150], [0, 1]);

  // Hundreds of millions label
  const millionsOp = kf(f, [128, 150], [0, 1]);
  const millionsY = kf(f, [128, 148], [18, 0]);

  // === BEAT f=200: Corporate label card drops in ===
  const cardY = kf(f, [200, 222], [-120, 0]);
  const cardOp = kf(f, [200, 215], [0, 1]);

  // === BEAT f=290: Hollow circles fill in (conquest animation) ===
  // Each hollow dot fills sequentially — fill progress per dot
  const conquestStart = 290;
  const conquestDuration = 70; // total spread across all dots

  // === BEAT f=380: TEENAGERS label fades in — danger red ===
  const teenOp = kf(f, [380, 405], [0, 1]);
  const teenScale = kf(f, [380, 400], [1.15, 1]);
  const teenWiggle = wiggle(f, 48, 1.5, 0.3);

  // === EXIT: fade/scale out final 30 frames (414-444) ===
  const exitOp = kf(f, [414, 444], [1, 0]);
  const exitScale = kf(f, [414, 444], [1, 0.96]);

  // Map breathe
  const mapBreathe = breathe(f, 110, 0.008);

  return (
    <SceneFrame variant="light" bleed>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0, opacity: exitOp, transform: `scale(${exitScale})`, transformOrigin: '960px 540px' }}
      >
        {/* Background glow behind opportunity zone */}
        <GoldGlow cx={OPP_CX} cy={OPP_CY} rx={320} ry={200} mode="loop" peakOpacity={0.22} />

        {/* World map continents */}
        <g
          style={{
            opacity: mapOp,
            transform: `scale(${mapScale * mapBreathe})`,
            transformOrigin: `${CX}px ${CY}px`,
            transformBox: 'fill-box',
          }}
        >
          {CONTINENTS.map((c) => (
            <path
              key={c.id}
              d={c.d}
              fill={colors.ink}
              opacity={0.13}
              stroke={colors.ink}
              strokeWidth={1.5}
              strokeLinejoin="round"
            />
          ))}
        </g>

        {/* Existing customer dots — filled gold */}
        {CUSTOMER_DOTS.map((dot, i) => {
          const appear = dotBaseAppear + i * 2.2;
          const dotOp = kf(f, [appear, appear + 12], [0, 1]) * exitOp;
          const dotScale = kf(f, [appear, appear + 10], [0, 1]);
          const db = breathe(f, 90 + seeded(dot.seed) * 40, 0.018);
          return (
            <g key={i} transform={`translate(${dot.x} ${dot.y})`}>
              <g
                style={{
                  transformBox: 'fill-box',
                  transformOrigin: '50% 50%',
                  transform: `scale(${dotScale * db})`,
                  opacity: dotOp,
                }}
              >
                <circle r={7} fill={colors.goldRich} />
                <circle r={12} fill={colors.gold} opacity={0.25} />
              </g>
            </g>
          );
        })}

        {/* Opportunity region ellipse — pulsing gold overlay */}
        <g
          style={{
            opacity: oppRegionOp,
            transform: `scale(${oppRegionScale * oppPulse})`,
            transformOrigin: `${OPP_CX}px ${OPP_CY}px`,
            transformBox: 'fill-box',
          }}
        >
          <ellipse
            cx={OPP_CX}
            cy={OPP_CY}
            rx={310}
            ry={195}
            fill={colors.gold}
            opacity={0.14}
          />
          <ellipse
            cx={OPP_CX}
            cy={OPP_CY}
            rx={310}
            ry={195}
            fill="none"
            stroke={colors.goldRich}
            strokeWidth={3}
            strokeDasharray="12 8"
            opacity={0.7}
          />
        </g>

        {/* Opportunity hollow dots — hollow circles (absent customers) */}
        {OPPORTUNITY_DOTS.map((dot, i) => {
          const dotOp = hollowDotsOp * exitOp;

          // Conquest fill — sequential fill progress per dot
          const dotConquestStart = conquestStart + i * (conquestDuration / OPPORTUNITY_DOTS.length) * 1.6;
          const fillProg = kf(f, [dotConquestStart, dotConquestStart + 18], [0, 1]);
          const isFilled = f >= dotConquestStart + 9;
          const db = breathe(f, 80 + seeded(dot.seed) * 35, 0.022);

          return (
            <g key={i} transform={`translate(${dot.x} ${dot.y})`}>
              <g
                style={{
                  transformBox: 'fill-box',
                  transformOrigin: '50% 50%',
                  transform: `scale(${db})`,
                  opacity: dotOp,
                }}
              >
                {/* Hollow base */}
                <circle r={7} fill="none" stroke={colors.goldRich} strokeWidth={2} opacity={1 - fillProg} />
                {/* Fill conquest */}
                {fillProg > 0 && (
                  <>
                    <circle r={7 * fillProg} fill={colors.goldRich} />
                    <circle r={12 * fillProg} fill={colors.gold} opacity={0.25} />
                  </>
                )}
              </g>
            </g>
          );
        })}

        {/* HUNDREDS OF MILLIONS label near opportunity zone */}
        <g
          style={{
            opacity: millionsOp * exitOp,
            transform: `translateY(${millionsY}px)`,
          }}
        >
          <text
            x={OPP_CX}
            y={OPP_CY - 220}
            textAnchor="middle"
            fontFamily={`'${fonts.mono}', monospace`}
            fontSize={22}
            letterSpacing={5}
            fill={colors.goldRich}
            textDecoration="none"
          >
            HUNDREDS OF MILLIONS
          </text>
        </g>

        {/* Corporate label card — OPPORTUNITY */}
        <g
          style={{
            opacity: cardOp * exitOp,
            transform: `translateY(${cardY}px)`,
          }}
        >
          {/* Card background */}
          <rect
            x={CX - 310}
            y={820}
            width={620}
            height={110}
            rx={6}
            fill={colors.ink}
          />
          <rect
            x={CX - 310}
            y={820}
            width={620}
            height={110}
            rx={6}
            fill="none"
            stroke={colors.goldRich}
            strokeWidth={2}
            opacity={0.6}
          />
          {/* Left accent bar */}
          <rect x={CX - 310} y={820} width={8} height={110} rx={3} fill={colors.goldRich} />
          <text
            x={CX}
            y={893}
            textAnchor="middle"
            fontFamily={`'${fonts.headline}', sans-serif`}
            fontWeight={800}
            fontSize={56}
            letterSpacing={10}
            fill={colors.gold}
          >
            OPPORTUNITY
          </text>
        </g>

        {/* TEENAGERS recontextualization — danger red */}
        <g
          style={{
            opacity: teenOp * exitOp,
            transform: `scale(${teenScale}) translateY(${teenWiggle}px)`,
            transformOrigin: `${OPP_CX}px ${OPP_CY + 240}px`,
            transformBox: 'fill-box',
          }}
        >
          <text
            x={OPP_CX}
            y={OPP_CY + 240}
            textAnchor="middle"
            fontFamily={`'${fonts.headline}', sans-serif`}
            fontWeight={800}
            fontSize={42}
            letterSpacing={8}
            fill={colors.danger}
          >
            TEENAGERS
          </text>
          {/* Underline */}
          <line
            x1={OPP_CX - 180}
            y1={OPP_CY + 252}
            x2={OPP_CX + 180}
            y2={OPP_CY + 252}
            stroke={colors.danger}
            strokeWidth={3}
            strokeLinecap="round"
            opacity={0.6}
          />
        </g>
      </svg>
    </SceneFrame>
  );
};
