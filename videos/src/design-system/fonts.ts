import { loadFont as loadHeadline } from '@remotion/google-fonts/PlusJakartaSans';
import { loadFont as loadMono } from '@remotion/google-fonts/DMMono';
import { loadFont as loadBody } from '@remotion/google-fonts/Inter';

// Single coordinated load point for the whole library. Weights/subsets are pinned
// to the design system's actual usage to keep font network requests minimal.
const headline = loadHeadline('normal', { weights: ['700'], subsets: ['latin'] });
const mono = loadMono('normal', { weights: ['500'], subsets: ['latin'] });
const body = loadBody('normal', { weights: ['400', '500'], subsets: ['latin'] });

export const fonts = {
  headline: headline.fontFamily,
  mono: mono.fontFamily,
  body: body.fontFamily,
} as const;
