import React from 'react';
import { colors } from '../theme';
import type { AssetProps } from './AssetProps';

type Base = AssetProps & { children: React.ReactNode; fillMode?: boolean };

const IconSvg: React.FC<Base> = ({ color = 'currentColor', accent = colors.gold, size = 48, style, fillMode = false, children }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill={fillMode ? 'currentColor' : 'none'}
    stroke={fillMode ? 'none' : 'currentColor'}
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ color, ['--accent' as string]: accent, overflow: 'visible', ...style } as React.CSSProperties}
  >
    {children}
  </svg>
);

/* ---- line icons -------------------------------------------------------- */

export const IconClock: React.FC<AssetProps> = (p) => (
  <IconSvg {...p}>
    <circle data-layer="face" cx={24} cy={24} r={18} />
    <line data-layer="tick-12" x1={24} y1={6} x2={24} y2={10} />
    <line data-layer="tick-3" x1={42} y1={24} x2={38} y2={24} />
    <line data-layer="tick-6" x1={24} y1={42} x2={24} y2={38} />
    <line data-layer="tick-9" x1={6} y1={24} x2={10} y2={24} />
    <line data-layer="hand-hour" x1={24} y1={24} x2={24} y2={17} />
    <line data-layer="hand-minute" x1={24} y1={24} x2={33} y2={24} />
    <circle data-layer="pin" cx={24} cy={24} r={1.6} fill="currentColor" stroke="none" />
  </IconSvg>
);

export const IconGroceryBag: React.FC<AssetProps> = (p) => (
  <IconSvg {...p}>
    <path data-layer="body" d="M13 14 L11 42 L37 42 L35 14 Z" />
    <line data-layer="rim" x1={11} y1={14} x2={37} y2={14} />
    <path data-layer="handle-01" d="M16 14 Q20 6 24 14" />
    <path data-layer="handle-02" d="M24 14 Q28 6 32 14" />
  </IconSvg>
);

export const IconMealContainer: React.FC<AssetProps> = (p) => (
  <IconSvg {...p}>
    <rect data-layer="base" x={8} y={22} width={32} height={18} rx={3} />
    <line data-layer="divider" x1={24} y1={24} x2={24} y2={38} />
    <rect data-layer="lid" x={6} y={14} width={36} height={8} rx={3} />
  </IconSvg>
);

export const IconCookingPan: React.FC<AssetProps> = (p) => (
  <IconSvg {...p}>
    <path data-layer="body" d="M6 24 Q6 33 14 33 L26 33 Q34 33 34 24 Z" />
    <ellipse cx={20} cy={24} rx={14} ry={4.5} />
    <line data-layer="handle" x1={33} y1={23} x2={44} y2={16} />
  </IconSvg>
);

export const IconCar: React.FC<AssetProps> = (p) => (
  <IconSvg {...p}>
    <path data-layer="body" d="M7 31 L9 24 Q10 22 13 22 L31 22 Q34 22 36 25 L41 28 L41 31" />
    <path d="M7 31 L41 31" />
    <circle data-layer="wheel-front" cx={15} cy={33} r={4} />
    <circle data-layer="wheel-rear" cx={33} cy={33} r={4} />
  </IconSvg>
);

export const IconDeliveryBox: React.FC<AssetProps> = (p) => (
  <IconSvg {...p}>
    <rect data-layer="body" x={10} y={16} width={28} height={24} rx={2} />
    <path data-layer="flap-left" d="M10 16 L24 10 L24 16" />
    <path data-layer="flap-right" d="M38 16 L24 10 L24 16" />
    <line x1={24} y1={16} x2={24} y2={40} />
    <line data-layer="label" x1={18} y1={27} x2={30} y2={27} />
  </IconSvg>
);

export const IconFork: React.FC<AssetProps> = ({ color = colors.goldRich, ...p }) => (
  <IconSvg color={color} {...p}>
    <line data-layer="tine-01" x1={20} y1={8} x2={20} y2={18} />
    <line data-layer="tine-02" x1={24} y1={8} x2={24} y2={18} />
    <line data-layer="tine-03" x1={28} y1={8} x2={28} y2={18} />
    <path data-layer="yoke" d="M20 18 Q24 22 28 18" />
    <line data-layer="shaft" x1={24} y1={20} x2={24} y2={40} />
  </IconSvg>
);

export const IconShield: React.FC<AssetProps> = (p) => (
  <IconSvg {...p}>
    <path data-layer="outline" d="M12 11 L12 26 Q12 36 24 41 Q36 36 36 26 L36 11 Z" />
    <path data-layer="check" d="M18 24 L22 29 L30 20" />
  </IconSvg>
);

export const IconArrowUp: React.FC<AssetProps> = (p) => (
  <IconSvg {...p}>
    <line data-layer="shaft" x1={24} y1={40} x2={24} y2={12} />
    <path data-layer="head" d="M16 20 L24 12 L32 20" />
  </IconSvg>
);

export const IconArrowDown: React.FC<AssetProps> = (p) => (
  <IconSvg {...p}>
    <line data-layer="shaft" x1={24} y1={8} x2={24} y2={36} />
    <path data-layer="head" d="M16 28 L24 36 L32 28" />
  </IconSvg>
);

export const IconRefreshLoop: React.FC<AssetProps> = (p) => (
  <IconSvg {...p}>
    <path data-layer="arc" d="M37 15 A15 15 0 1 0 39 24" />
    <path data-layer="head" d="M31 13 L37 15 L36 9" />
  </IconSvg>
);

export const IconUmbrella: React.FC<AssetProps> = (p) => (
  <IconSvg {...p}>
    <path data-layer="canopy" d="M8 22 Q8 8 24 8 Q40 8 40 22 Q36 18 32 22 Q28 18 24 22 Q20 18 16 22 Q12 18 8 22 Z" />
    <line data-layer="rib-02" x1={24} y1={8} x2={24} y2={22} />
    <line data-layer="shaft" x1={24} y1={9} x2={24} y2={38} />
    <path data-layer="handle" d="M24 38 Q24 41 20 40" />
  </IconSvg>
);

export const IconCalendar: React.FC<AssetProps> = (p) => (
  <IconSvg {...p}>
    <rect data-layer="frame" x={8} y={10} width={32} height={30} rx={3} />
    <line x1={8} y1={18} x2={40} y2={18} />
    <line data-layer="ring-01" x1={16} y1={6} x2={16} y2={12} />
    <line data-layer="ring-02" x1={32} y1={6} x2={32} y2={12} />
    <line data-layer="gridline-01" x1={19} y1={18} x2={19} y2={40} />
    <line data-layer="gridline-02" x1={29} y1={18} x2={29} y2={40} />
    <line data-layer="gridline-03" x1={8} y1={29} x2={40} y2={29} />
  </IconSvg>
);

export const IconHouse: React.FC<AssetProps> = (p) => (
  <IconSvg {...p}>
    <path data-layer="roof" d="M8 24 L24 10 L40 24" />
    <path data-layer="body" d="M12 24 L12 40 L36 40 L36 24" />
    <path data-layer="door" d="M21 40 L21 33 Q21 30 24 30 Q27 30 27 33 L27 40" />
  </IconSvg>
);

export const IconPlateRing: React.FC<AssetProps> = (p) => (
  <IconSvg {...p}>
    <circle data-layer="outer" cx={24} cy={24} r={18} />
    <circle data-layer="inner" cx={24} cy={24} r={13} />
  </IconSvg>
);

export const IconWaterDrop: React.FC<AssetProps> = (p) => (
  <IconSvg {...p}>
    <path data-layer="body" d="M24 8 Q12 26 12 32 A12 12 0 0 0 36 32 Q36 26 24 8 Z" />
    <path data-layer="highlight" d="M19 32 A5 5 0 0 0 24 37" />
  </IconSvg>
);

export const IconHeartPulse: React.FC<AssetProps> = (p) => (
  <IconSvg {...p}>
    <path data-layer="heart" d="M24 40 Q8 28 8 18 A8 8 0 0 1 24 16 A8 8 0 0 1 40 18 Q40 28 24 40 Z" />
    <path data-layer="pulse-line" d="M14 24 L20 24 L23 18 L27 30 L30 24 L34 24" />
  </IconSvg>
);

export const IconKnife: React.FC<AssetProps> = (p) => (
  <IconSvg {...p}>
    <path data-layer="blade" d="M20 8 L28 8 L24 28 Z" />
    <line data-layer="handle" x1={24} y1={28} x2={24} y2={40} />
  </IconSvg>
);

/* ---- fill silhouettes (junk) ------------------------------------------ */

export const IconChipBag: React.FC<AssetProps> = (p) => (
  <IconSvg fillMode {...p}>
    <path data-layer="body" d="M18 10 L19 12 L17 14 L19 16 L18 18 L13 40 L35 40 L30 18 L29 16 L31 14 L29 12 L30 10 Z" />
  </IconSvg>
);

export const IconSodaCup: React.FC<AssetProps> = (p) => (
  <IconSvg fillMode {...p}>
    <path data-layer="body" d="M14 16 L34 16 L30 40 L18 40 Z" />
    <rect data-layer="lid" x={12} y={13} width={24} height={4} rx={2} />
    <path data-layer="straw" d="M24 14 L26 6 L29 7 L27 15 Z" />
  </IconSvg>
);

export const IconBurger: React.FC<AssetProps> = (p) => (
  <IconSvg fillMode {...p}>
    <path data-layer="bun-top" d="M8 20 A16 11 0 0 1 40 20 Z" />
    <rect data-layer="patty" x={8} y={22} width={32} height={6} rx={3} />
    <path data-layer="bun-bottom" d="M10 30 L38 30 L38 33 Q38 36 35 36 L13 36 Q10 36 10 33 Z" />
  </IconSvg>
);

export const IconDonut: React.FC<AssetProps> = (p) => (
  <IconSvg fillMode {...p}>
    <path data-layer="ring" fillRule="evenodd" d="M24 7 A17 17 0 1 1 24 41 A17 17 0 1 1 24 7 Z M24 17 A7 7 0 1 0 24 31 A7 7 0 1 0 24 17 Z" />
  </IconSvg>
);

/* ---- stroke produce silhouettes (default Plum) ------------------------- */

export const IconApple: React.FC<AssetProps> = ({ color = colors.plum, ...p }) => (
  <IconSvg color={color} {...p}>
    <path data-layer="body" d="M24 16 Q20 12 15 14 Q9 17 11 26 Q13 38 19 40 Q24 41 24 38 Q24 41 29 40 Q35 38 37 26 Q39 17 33 14 Q28 12 24 16 Z" />
    <line data-layer="stem" x1={24} y1={15} x2={25} y2={9} />
    <path data-layer="leaf" d="M25 11 Q30 8 31 8 Q30 12 25 12" />
  </IconSvg>
);

export const IconBanana: React.FC<AssetProps> = ({ color = colors.plum, ...p }) => (
  <IconSvg color={color} {...p}>
    <path data-layer="body" d="M16 12 Q15 28 30 36 Q40 40 40 33 Q28 32 22 20 Q19 14 18 12 Z" />
    <path data-layer="stem" d="M16 12 L15 9" />
  </IconSvg>
);

export const IconGrapeCluster: React.FC<AssetProps> = ({ color = colors.plum, ...p }) => (
  <IconSvg color={color} {...p}>
    <line data-layer="stem" x1={24} y1={15} x2={24} y2={10} />
    <path data-layer="leaf" d="M24 11 Q19 7 18 8 Q20 12 24 12" />
    <g data-layer="grapes">
      <circle data-layer="grape-01" cx={18} cy={20} r={4} />
      <circle data-layer="grape-02" cx={24} cy={18} r={4} />
      <circle data-layer="grape-03" cx={30} cy={20} r={4} />
      <circle data-layer="grape-04" cx={21} cy={26} r={4} />
      <circle data-layer="grape-05" cx={27} cy={26} r={4} />
      <circle data-layer="grape-06" cx={24} cy={32} r={4} />
    </g>
  </IconSvg>
);
