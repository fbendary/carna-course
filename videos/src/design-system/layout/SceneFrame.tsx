import React from 'react';
import { AbsoluteFill } from 'remotion';
import { SAFE_MARGIN, sceneBackground, sceneForeground, fontStacks } from '../theme';
import type { SceneVariant } from '../theme';
import { fonts } from '../fonts';

type SceneFrameProps = {
  children?: React.ReactNode;
  variant?: SceneVariant;
  /** When true, content fills the exact 1920x1080 canvas (no safe-area padding). */
  bleed?: boolean;
  /** Placeholder label shown until real scene content is added. */
  name?: string;
};

export const SceneFrame: React.FC<SceneFrameProps> = ({ children, variant = 'light', bleed = false, name }) => {
  return (
    <AbsoluteFill style={{ background: sceneBackground[variant], color: sceneForeground[variant] }}>
      <AbsoluteFill style={{ padding: bleed ? 0 : SAFE_MARGIN }}>{children}</AbsoluteFill>
      {name ? (
        <AbsoluteFill
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: `${fonts.mono}, ${fontStacks.mono}`,
            fontSize: 40,
            letterSpacing: 4,
            textTransform: 'uppercase',
            opacity: 0.18,
            pointerEvents: 'none',
          }}
        >
          {name}
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
