import type React from 'react';
import { colors } from '../theme';

export type AssetProps = {
  color?: string;
  accent?: string;
  size?: number;
  startFrame?: number;
  style?: React.CSSProperties;
  className?: string;
};

export const defaultAccent = colors.gold;
