import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFrame, colors, GoldGlow, fonts } from '../ds';
import { kf, lin, breathe, wiggle, sec, seeded } from '../anim';

// A balance scale tips under dollar weight — funded research buries the truth about sugar.
export const Scene07_Industry_Funded_Science: React.FC = () => {
  const f = useCurrentFrame();

  // ── Scene timestamps (local frames) ──────────────────────────────────────
  const T_SCALE   = 0;
  const T_COIN    = 161;
  const T_DOCS    = 490;
  const T_SUGAR   = 629;
  const T_SHIFT   = 941;
  const T_EXIT    = 1487;

  // ── Fulcrum & beam ───────────────────────────────────────────────────────
  const scaleEnterOp = kf(f, [T_SCALE, T_SCALE + 30], [0, 1]);
  const scaleEnterSc = kf(f, [T_SCALE, T_SCALE + 40], [0.85, 1]);

  // Tilt: starts at 0°, tips right when coin lands, sinks further with docs
  const coinTilt  = kf(f, [T_COIN, T_COIN + 35], [0, 22]);
  const docTilt   = kf(f, [T_DOCS, T_DOCS + 80], [0, 8]);
  const tiltAngle = coinTilt + docTilt;
  const beamBreath = breathe(f, 120, 0.006);

  // ── Beam geometry ────────────────────────────────────────────────────────
  const BX = 960;
  const BY = 460;
  const BEAM_W = 520;
  const ARM    = BEAM_W / 2;

  // Pans hang on strings; left rises, right drops
  const tiltRad  = (tiltAngle * Math.PI) / 180;
  const leftX    = BX - ARM * Math.cos(tiltRad);
  const leftY    = BY - ARM * Math.sin(tiltRad);
  const rightX   = BX + ARM * Math.cos(tiltRad);
  const rightY   = BY + ARM * Math.sin(tiltRad);
  const PAN_DROP = 120;
  const leftPanX  = leftX;
  const leftPanY  = leftY + PAN_DROP;
  const rightPanX = rightX;
  const rightPanY = rightY + PAN_DROP;

  // ── Coin ─────────────────────────────────────────────────────────────────
  const coinFallY = kf(f, [T_COIN, T_COIN + 28], [-80, 0]);
  const coinOp    = kf(f, [T_COIN, T_COIN + 10], [0, 1]);
  const coinBounce = kf(f, [T_COIN + 28, T_COIN + 38, T_COIN + 48], [0, -12, 0]);
  const coinBreath = breathe(f, 100, 0.015);

  // ── Documents ────────────────────────────────────────────────────────────
  const docCount = 9;
  const docs = Array.from({ length: docCount }, (_, i) => {
    const delay = T_DOCS + i * 22;
    const ox = (seeded(i * 3 + 1) - 0.5) * 80;
    const oy = (seeded(i * 3 + 2) - 0.5) * 28;
    const rot = (seeded(i * 3 + 3) - 0.5) * 22;
    const op = kf(f, [delay, delay + 14], [0, 1]);
    const dropY = kf(f, [delay, delay + 18], [-60, 0]);
    const sc = kf(f, [delay, delay + 14], [0.6, 1]);
    return { ox, oy, rot, op, dropY, sc };
  });

  // ── Sugar cube ───────────────────────────────────────────────────────────
  const sugarOp = kf(f, [T_SUGAR, T_SUGAR + 24], [0, 1]);
  const sugarSc = kf(f, [T_SUGAR, T_SUGAR + 24], [0.5, 1]) * breathe(f, 110, 0.014);

  // ── Spotlight ────────────────────────────────────────────────────────────
  // Spotlight enters at T_SUGAR, illuminating right pan (funded docs)
  // Then shifts to running figure at T_SHIFT
  const spotEnterOp = kf(f, [T_SUGAR + 20, T_SUGAR + 50], [0, 0.82]);
  // At T_SHIFT, the spotlight drifts further right to settle on activity icon
  const spotShiftX = kf(f, [T_SHIFT, T_SHIFT + 70], [0, 90]);
  const spotShiftY = kf(f, [T_SHIFT, T_SHIFT + 70], [0, 30]);
  const spotCX = rightPanX + spotShiftX;
  const spotCY = rightPanY - 60 + spotShiftY;
  const spotBeam1X1 = spotCX - 140;
  const spotBeam1X2 = spotCX + 140;
  const spotOriginX = spotCX + wiggle(f, 180, 6);

  // ── Activity icon (running figure) ───────────────────────────────────────
  const runnerOp = kf(f, [T_SHIFT + 10, T_SHIFT + 40], [0, 1]);
  const runnerSc = kf(f, [T_SHIFT + 10, T_SHIFT + 40], [0.4, 1]) * breathe(f, 88, 0.018);

  // ── Fulcrum crack ────────────────────────────────────────────────────────
  const crackOp = kf(f, [T_SHIFT + 30, T_SHIFT + 60], [0, 1]);

  // ── Sugar dims in shadow ─────────────────────────────────────────────────
  const sugarDim = kf(f, [T_SUGAR + 60, T_SHIFT + 50], [1, 0.3]);

  // ── Exit ─────────────────────────────────────────────────────────────────
  const exitOp = kf(f, [T_EXIT, T_EXIT + 30], [1, 0]);
  const exitSc = kf(f, [T_EXIT, T_EXIT + 30], [1, 0.94]);

  // ── String paths ─────────────────────────────────────────────────────────
  const stringLeft  = `M${leftX} ${leftY} L${leftPanX} ${leftPanY - 28}`;
  const stringRight = `M${rightX} ${rightY} L${rightPanX} ${rightPanY - 28}`;

  // ── Beam path ────────────────────────────────────────────────────────────
  const beamX1 = BX - ARM;
  const beamY1 = BY;
  const beamX2 = BX + ARM;
  const beamY2 = BY;

  // ── Label fade-in ────────────────────────────────────────────────────────
  const labelFundedOp = kf(f, [T_DOCS + 40, T_DOCS + 70], [0, 1]);
  const labelSugarOp  = kf(f, [T_SUGAR + 20, T_SUGAR + 50], [0, 1]);

  return (
    <SceneFrame variant="dark" bleed>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0 }}
      >
        {/* Ambient glow beneath scales */}
        <GoldGlow
          cx={BX}
          cy={BY + 160}
          rx={420}
          ry={200}
          mode="loop"
          peakOpacity={0.14}
        />

        {/* ── Spotlight cone (SVG radialGradient mask) ─────────────────── */}
        <defs>
          <radialGradient id="spot-grad" cx="50%" cy="10%" r="60%" fx="50%" fy="10%">
            <stop offset="0%"   stopColor={colors.goldLight} stopOpacity="0.22" />
            <stop offset="60%"  stopColor={colors.gold}      stopOpacity="0.06" />
            <stop offset="100%" stopColor={colors.gold}      stopOpacity="0" />
          </radialGradient>
          <radialGradient id="sugar-shadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%"   stopColor={colors.aubergineDeep} stopOpacity="0" />
            <stop offset="100%" stopColor={colors.aubergineDeep} stopOpacity="0.7" />
          </radialGradient>
        </defs>

        {/* Spotlight cone polygon */}
        <polygon
          points={`${spotOriginX},200 ${spotBeam1X1},${rightPanY + 20} ${spotBeam1X2},${rightPanY + 20}`}
          fill="url(#spot-grad)"
          opacity={spotEnterOp}
        />

        {/* ── Main scale group ──────────────────────────────────────────── */}
        <g
          style={{
            opacity: scaleEnterOp * exitOp,
            transformBox: 'fill-box',
            transformOrigin: `${BX}px ${BY}px`,
            transform: `scale(${scaleEnterSc * exitSc}) rotate(0deg)`,
          }}
        >
          {/* Fulcrum pedestal */}
          <rect
            x={BX - 6}
            y={BY + 2}
            width={12}
            height={160}
            rx={4}
            fill={colors.plum}
          />
          <polygon
            points={`${BX - 40},${BY + 162} ${BX + 40},${BY + 162} ${BX + 10},${BY + 2} ${BX - 10},${BY + 2}`}
            fill={colors.plum}
          />
          {/* Base */}
          <rect
            x={BX - 70}
            y={BY + 158}
            width={140}
            height={14}
            rx={5}
            fill={colors.plumSubtle}
          />

          {/* Fulcrum crack — appears at T_SHIFT */}
          <line
            x1={BX - 2}
            y1={BY + 40}
            x2={BX + 16}
            y2={BY + 80}
            stroke={colors.danger}
            strokeWidth={2.5}
            strokeLinecap="round"
            opacity={crackOp}
          />
          <line
            x1={BX + 16}
            y1={BY + 80}
            x2={BX + 4}
            y2={BY + 120}
            stroke={colors.danger}
            strokeWidth={1.5}
            strokeLinecap="round"
            opacity={crackOp * 0.6}
          />

          {/* ── Beam (rotates around BX,BY) ────────────────────────────── */}
          <g
            style={{
              transformBox: 'fill-box',
              transformOrigin: `${BX}px ${BY}px`,
              transform: `rotate(${tiltAngle}deg) scale(${beamBreath})`,
            }}
          >
            {/* Beam rod */}
            <line
              x1={beamX1}
              y1={beamY1}
              x2={beamX2}
              y2={beamY2}
              stroke={colors.cream}
              strokeWidth={7}
              strokeLinecap="round"
            />
            {/* Pivot dot */}
            <circle cx={BX} cy={BY} r={10} fill={colors.gold} />

            {/* ── Left pan strings + pan ────────────────────────────────── */}
            <line
              x1={beamX1}
              y1={beamY1}
              x2={beamX1}
              y2={beamY1 + PAN_DROP - 28}
              stroke={colors.creamMuted}
              strokeWidth={2}
              opacity={0.6}
            />
            {/* Left pan dish */}
            <ellipse
              cx={beamX1}
              cy={beamY1 + PAN_DROP}
              rx={64}
              ry={14}
              fill="none"
              stroke={colors.cream}
              strokeWidth={5}
            />
            <path
              d={`M${beamX1 - 64} ${beamY1 + PAN_DROP} Q${beamX1} ${beamY1 + PAN_DROP + 22} ${beamX1 + 64} ${beamY1 + PAN_DROP}`}
              fill={colors.plumSubtle}
              opacity={0.4}
            />

            {/* ── Right pan strings + pan ───────────────────────────────── */}
            <line
              x1={beamX2}
              y1={beamY2}
              x2={beamX2}
              y2={beamY2 + PAN_DROP - 28}
              stroke={colors.creamMuted}
              strokeWidth={2}
              opacity={0.6}
            />
            {/* Right pan dish */}
            <ellipse
              cx={beamX2}
              cy={beamY2 + PAN_DROP}
              rx={64}
              ry={14}
              fill="none"
              stroke={colors.cream}
              strokeWidth={5}
            />
            <path
              d={`M${beamX2 - 64} ${beamY2 + PAN_DROP} Q${beamX2} ${beamY2 + PAN_DROP + 22} ${beamX2 + 64} ${beamY2 + PAN_DROP}`}
              fill={colors.plumSubtle}
              opacity={0.4}
            />

            {/* ── Sugar cube (left pan) ──────────────────────────────────── */}
            <g
              style={{
                transformBox: 'fill-box',
                transformOrigin: `${beamX1}px ${beamY1 + PAN_DROP - 28}px`,
                transform: `scale(${sugarSc})`,
                opacity: sugarOp * sugarDim,
              }}
            >
              {/* Cube body */}
              <rect
                x={beamX1 - 18}
                y={beamY1 + PAN_DROP - 54}
                width={36}
                height={36}
                rx={3}
                fill={colors.creamLight}
                stroke={colors.creamMuted}
                strokeWidth={2}
              />
              {/* Cube top face */}
              <path
                d={`M${beamX1 - 18} ${beamY1 + PAN_DROP - 54} L${beamX1 - 8} ${beamY1 + PAN_DROP - 68} L${beamX1 + 28} ${beamY1 + PAN_DROP - 68} L${beamX1 + 18} ${beamY1 + PAN_DROP - 54} Z`}
                fill={colors.cream}
                stroke={colors.creamMuted}
                strokeWidth={2}
              />
              {/* Cube right face */}
              <path
                d={`M${beamX1 + 18} ${beamY1 + PAN_DROP - 54} L${beamX1 + 28} ${beamY1 + PAN_DROP - 68} L${beamX1 + 28} ${beamY1 + PAN_DROP - 32} L${beamX1 + 18} ${beamY1 + PAN_DROP - 18} Z`}
                fill={colors.creamMuted}
                stroke={colors.creamMuted}
                strokeWidth={1}
              />
              {/* Cube dotted grid (sugar texture) */}
              {[0, 1, 2].map((row) =>
                [0, 1, 2].map((col) => (
                  <circle
                    key={`dot-${row}-${col}`}
                    cx={beamX1 - 11 + col * 11}
                    cy={beamY1 + PAN_DROP - 46 + row * 11}
                    r={1.5}
                    fill={colors.creamMuted}
                    opacity={0.7}
                  />
                ))
              )}
            </g>

            {/* ── Gold coin (right pan) ──────────────────────────────────── */}
            <g
              style={{
                transformBox: 'fill-box',
                transformOrigin: `${beamX2}px ${beamY2 + PAN_DROP}px`,
                transform: `scale(${coinBreath})`,
                opacity: coinOp,
              }}
            >
              <g transform={`translate(0 ${coinFallY + coinBounce})`}>
                {/* Coin outer ring */}
                <circle
                  cx={beamX2}
                  cy={beamY2 + PAN_DROP - 44}
                  r={28}
                  fill={colors.goldRich}
                  stroke={colors.gold}
                  strokeWidth={3}
                />
                {/* Coin inner ring */}
                <circle
                  cx={beamX2}
                  cy={beamY2 + PAN_DROP - 44}
                  r={22}
                  fill="none"
                  stroke={colors.goldLight}
                  strokeWidth={1.5}
                  opacity={0.6}
                />
                {/* Dollar sign */}
                <text
                  x={beamX2}
                  y={beamY2 + PAN_DROP - 36}
                  textAnchor="middle"
                  fontFamily={`'Plus Jakarta Sans', sans-serif`}
                  fontWeight={800}
                  fontSize={26}
                  fill={colors.goldLight}
                >
                  $
                </text>
              </g>
            </g>

            {/* ── Research document stack (right pan) ───────────────────── */}
            {docs.map((d, i) => (
              <g
                key={i}
                style={{
                  transformBox: 'fill-box',
                  transformOrigin: `${beamX2}px ${beamY2 + PAN_DROP - 10}px`,
                  transform: `translate(${d.ox}px, ${d.dropY}px) rotate(${d.rot}deg) scale(${d.sc})`,
                  opacity: d.op,
                }}
              >
                {/* Document rect */}
                <rect
                  x={beamX2 - 22 + d.ox * 0.3}
                  y={beamY2 + PAN_DROP - 76 - i * 7 + d.oy * 0.3}
                  width={44}
                  height={32}
                  rx={2}
                  fill={colors.creamLight}
                  stroke={colors.creamMuted}
                  strokeWidth={1}
                />
                {/* Document lines */}
                {[0, 1, 2].map((l) => (
                  <line
                    key={l}
                    x1={beamX2 - 14 + d.ox * 0.3}
                    y1={beamY2 + PAN_DROP - 70 + l * 7 - i * 7 + d.oy * 0.3}
                    x2={beamX2 + 14 + d.ox * 0.3}
                    y2={beamY2 + PAN_DROP - 70 + l * 7 - i * 7 + d.oy * 0.3}
                    stroke={colors.creamMuted}
                    strokeWidth={1.2}
                    opacity={0.6}
                  />
                ))}
              </g>
            ))}

            {/* ── Activity / runner icon on right pan (T_SHIFT) ─────────── */}
            <g
              style={{
                transformBox: 'fill-box',
                transformOrigin: `${beamX2 + 30}px ${beamY2 + PAN_DROP - 80}px`,
                transform: `scale(${runnerSc})`,
                opacity: runnerOp,
              }}
            >
              {/* Stylised running figure */}
              {/* Head */}
              <circle
                cx={beamX2 + 36}
                cy={beamY2 + PAN_DROP - 130}
                r={10}
                fill="none"
                stroke={colors.gold}
                strokeWidth={3}
              />
              {/* Body */}
              <line
                x1={beamX2 + 36}
                y1={beamY2 + PAN_DROP - 120}
                x2={beamX2 + 34}
                y2={beamY2 + PAN_DROP - 96}
                stroke={colors.gold}
                strokeWidth={3}
                strokeLinecap="round"
              />
              {/* Arms */}
              <line
                x1={beamX2 + 18}
                y1={beamY2 + PAN_DROP - 114}
                x2={beamX2 + 52}
                y2={beamY2 + PAN_DROP - 108}
                stroke={colors.gold}
                strokeWidth={3}
                strokeLinecap="round"
              />
              {/* Legs */}
              <line
                x1={beamX2 + 34}
                y1={beamY2 + PAN_DROP - 96}
                x2={beamX2 + 18}
                y2={beamY2 + PAN_DROP - 76}
                stroke={colors.gold}
                strokeWidth={3}
                strokeLinecap="round"
              />
              <line
                x1={beamX2 + 34}
                y1={beamY2 + PAN_DROP - 96}
                x2={beamX2 + 52}
                y2={beamY2 + PAN_DROP - 80}
                stroke={colors.gold}
                strokeWidth={3}
                strokeLinecap="round"
              />
              {/* Motion lines */}
              {[0, 1, 2].map((ml) => (
                <line
                  key={ml}
                  x1={beamX2 - 4 - ml * 10}
                  y1={beamY2 + PAN_DROP - 112 + ml * 6}
                  x2={beamX2 - 14 - ml * 10}
                  y2={beamY2 + PAN_DROP - 108 + ml * 6}
                  stroke={colors.gold}
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  opacity={0.5}
                />
              ))}
            </g>
          </g>
        </g>

        {/* ── Shadow overlay on left (sugar) side ────────────────────────── */}
        <rect
          x={0}
          y={0}
          width={BX - 100}
          height={1080}
          fill={colors.aubergineDeep}
          opacity={kf(f, [T_SUGAR + 40, T_SHIFT + 60], [0, 0.55]) * exitOp}
        />
      </svg>

      {/* ── Text labels (HTML overlay) ───────────────────────────────────── */}
      {/* "FUNDED RESEARCH" label below right pan */}
      <div
        style={{
          position: 'absolute',
          left: 960 + 260 - 130,
          top: 680,
          width: 260,
          textAlign: 'center',
          opacity: labelFundedOp * exitOp,
          fontFamily: `'DM Mono', monospace`,
          fontSize: 18,
          letterSpacing: 4,
          textTransform: 'uppercase',
          color: colors.goldRich,
        }}
      >
        FUNDED RESEARCH
      </div>

      {/* "SUGAR" label below left pan — dims into shadow */}
      <div
        style={{
          position: 'absolute',
          left: 960 - 260 - 80,
          top: 680,
          width: 160,
          textAlign: 'center',
          opacity: labelSugarOp * sugarDim * exitOp,
          fontFamily: `'DM Mono', monospace`,
          fontSize: 18,
          letterSpacing: 4,
          textTransform: 'uppercase',
          color: colors.creamMuted,
        }}
      >
        SUGAR
      </div>
    </SceneFrame>
  );
};
