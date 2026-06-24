import React from 'react';
import { useId } from 'react';
import { goldGlowStops } from '../theme';
import { usePulse } from '../motion';

type GoldGlowProps = {
  cx?: number;
  cy?: number;
  rx?: number;
  ry?: number;
  startFrame?: number;
  mode?: 'flash' | 'loop';
  peakOpacity?: number;
};

// The single sanctioned gradient in the whole library — a radial-gradient ellipse,
// never a blur filter. Animated by opacity + scale only (via usePulse).
export const GoldGlow: React.FC<GoldGlowProps> = ({
  cx = 300,
  cy = 300,
  rx = 260,
  ry = 260,
  startFrame = 0,
  mode = 'loop',
  peakOpacity = 0.9,
}) => {
  const uid = useId().replace(/:/g, '');
  const pulse = usePulse({ startFrame, mode, peakOpacity });
  return (
    <g style={{ transformBox: 'fill-box', transformOrigin: '50% 50%', opacity: pulse.opacity, transform: pulse.transform }}>
      <defs>
        <radialGradient id={`gold-glow-${uid}`}>
          {goldGlowStops.map((s) => (
            <stop key={s.offset} offset={s.offset} stopColor={s.color} stopOpacity={s.opacity} />
          ))}
        </radialGradient>
      </defs>
      <ellipse data-layer="glow" data-role="pulse" cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#gold-glow-${uid})`} />
    </g>
  );
};
