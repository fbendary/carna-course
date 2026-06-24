import React from 'react';
import { AbsoluteFill } from 'remotion';
import { colors, fontStacks } from '../theme';
import { fonts } from '../fonts';

type StageProps = {
  children?: React.ReactNode;
  background?: string;
};

export const Stage: React.FC<StageProps> = ({ children, background = colors.cream }) => {
  return (
    <AbsoluteFill
      style={{
        background,
        fontFamily: `${fonts.body}, ${fontStacks.body}`,
        WebkitFontSmoothing: 'antialiased',
        textRendering: 'geometricPrecision',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
